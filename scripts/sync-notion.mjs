import fs from 'node:fs/promises';

const TOKEN = process.env.NOTION_TOKEN;
const DATA_SOURCE_ID = process.env.NOTION_DATA_SOURCE_ID;
const API_VERSION = '2026-12-01';

if (!TOKEN || !DATA_SOURCE_ID) {
  throw new Error('Missing NOTION_TOKEN or NOTION_DATA_SOURCE_ID');
}

// Notion's published API limit is approximately 3 requests/second.
// Keep a small gap between requests and retry transient rate-limit/server errors.
let lastRequestAt = 0;
async function notion(path, options = {}, attempt = 0) {
  const elapsed = Date.now() - lastRequestAt;
  if (elapsed < 350) {
    await new Promise(resolve => setTimeout(resolve, 350 - elapsed));
  }

  lastRequestAt = Date.now();
  const response = await fetch('https://api.notion.com/v1' + path, {
    ...options,
    headers: {
      Authorization: 'Bearer ' + TOKEN,
      'Notion-Version': API_VERSION,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  if ((response.status === 429 || response.status >= 500) && attempt < 5) {
    const retryAfter = Number(response.headers.get('retry-after'));
    const backoff = Number.isFinite(retryAfter) && retryAfter > 0
      ? retryAfter * 1000
      : Math.min(1000 * (2 ** attempt), 16000);
    await new Promise(resolve => setTimeout(resolve, backoff));
    return notion(path, options, attempt + 1);
  }

  const payload = await response.json();
  if (!response.ok) {
    throw new Error('Notion API ' + response.status + ': ' + JSON.stringify(payload));
  }
  return payload;
}

// Notion rich-text fields are arrays, but some block/property shapes expose
// a single object or null. Normalize all supported forms before reading.
const richText = (items = []) => {
  if (typeof items === 'string') return items;
  if (!Array.isArray(items)) {
    if (items && typeof items === 'object') {
      return items.plain_text ?? items.text?.content ?? '';
    }
    return '';
  }
  return items.map(item => {
    if (typeof item === 'string') return item;
    return item?.plain_text ?? item?.text?.content ?? '';
  }).join('');
};

const propText = (property) => {
  if (!property) return '';
  if (property.type === 'title' || property.type === 'rich_text') {
    return richText(property[property.type]);
  }
  if (property.type === 'select') return property.select?.name ?? '';
  if (property.type === 'multi_select') {
    return (property.multi_select ?? []).map(item => item.name).join(', ');
  }
  if (property.type === 'url') return property.url ?? '';
  if (property.type === 'date') return property.date?.start ?? '';
  return '';
};

async function getAllPages() {
  const pages = [];
  let cursor;

  do {
    const result = await notion('/data_sources/' + DATA_SOURCE_ID + '/query', {
      method: 'POST',
      body: JSON.stringify({
        page_size: 100,
        ...(cursor ? { start_cursor: cursor } : {})
      })
    });
    pages.push(...(Array.isArray(result.results) ? result.results : []));
    cursor = result.has_more ? result.next_cursor : undefined;
  } while (cursor);

  return pages;
}

async function getBlockContent(blockId) {
  const lines = [];
  const images = [];
  let cursor;

  do {
    const query = cursor
      ? '&start_cursor=' + encodeURIComponent(cursor)
      : '';
    const result = await notion(
      '/blocks/' + blockId + '/children?page_size=100' + query
    );

    for (const block of result.results ?? []) {
      const type = block.type;
      const value = block[type] ?? {};

      // Preserve image blocks as real image records instead of silently
      // dropping them and leaving only their neighbouring source captions.
      if (type === 'image') {
        const url = value.external?.url || value.file?.url || value.url;
        if (url) {
          images.push({
            url,
            caption: richText(value.caption ?? []),
            blockId: block.id
          });
        }
      }

      const blockText = richText(value.rich_text ?? value.title ?? []);

      if (type === 'heading_1' || type === 'heading_2' || type === 'heading_3') {
        lines.push('\\n' + blockText + '\\n');
      } else if (type === 'bulleted_list_item') {
        lines.push('• ' + blockText);
      } else if (type === 'numbered_list_item') {
        lines.push('– ' + blockText);
      } else if (type === 'to_do') {
        lines.push((value.checked ? '☑ ' : '□ ') + blockText);
      } else if (type === 'quote' || type === 'callout' || type === 'code') {
        lines.push(blockText);
      } else if (type === 'divider') {
        lines.push('────────');
      } else if (blockText) {
        lines.push(blockText);
      }

      if (block.has_children) {
        const nested = await getBlockContent(block.id);
        if (nested.text) {
          lines.push(nested.text.split('\\n').map(line => '  ' + line).join('\\n'));
        }
        images.push(...nested.images);
      }
    }

    cursor = result.has_more ? result.next_cursor : undefined;
  } while (cursor);

  return {
    text: lines.join('\\n').replace(/\\n{3,}/g, '\\n\\n').trim(),
    images
  };
}

async function cacheImages(images, pageId) {
  const cached = [];
  await fs.mkdir('assets/notion-images', { recursive: true });

  for (let index = 0; index < images.length; index++) {
    const image = images[index];
    try {
      // Wikimedia and other image hosts throttle anonymous bursts. Identify
      // the site cache client and retry rate-limited responses with backoff.
      let response;
      for (let attempt = 0; attempt < 4; attempt++) {
        response = await fetch(image.url, {
          redirect: 'follow',
          headers: {
            'User-Agent': 'TheCuriousMind/1.0 (public reading-room image cache)',
            'Accept': 'image/avif,image/webp,image/png,image/jpeg,image/svg+xml,*/*;q=0.8'
          }
        });
        if (response.status !== 429 && response.status < 500) break;
        const retryAfter = Number(response.headers.get('retry-after'));
        const delay = retryAfter > 0 ? retryAfter * 1000 : 1500 * (attempt + 1);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
      if (!response || !response.ok) {
        console.warn('Skipping image download (' + (response?.status ?? 'no response') + '): ' + image.url);
        continue;
      }
      const contentType = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      if (!contentType.startsWith('image/')) {
        console.warn('Skipping non-image content: ' + image.url);
        continue;
      }
      const buffer = Buffer.from(await response.arrayBuffer());
      if (!buffer.length || buffer.length > 5 * 1024 * 1024) {
        console.warn('Skipping empty or oversized image: ' + image.url);
        continue;
      }
      const ext = contentType === 'image/jpeg' ? 'jpg'
        : contentType === 'image/svg+xml' ? 'svg'
        : contentType === 'image/webp' ? 'webp'
        : contentType === 'image/gif' ? 'gif'
        : contentType === 'image/png' ? 'png' : 'img';
      const safePage = pageId.replaceAll('-', '').slice(0, 12);
      const filename = safePage + '-' + String(index + 1).padStart(2, '0') + '.' + ext;
      await fs.writeFile('assets/notion-images/' + filename, buffer);
      cached.push({
        src: 'assets/notion-images/' + filename,
        caption: image.caption || '',
        blockId: image.blockId
      });
    } catch (error) {
      console.warn('Could not cache image ' + image.url + ': ' + error.message);
    }
  }
  return cached;
}

const pageStubs = await getAllPages();
const entries = [];

for (const stub of pageStubs) {
  // In API version 2026-12-01, data-source query responses contain only title.
  // Retrieve each page to obtain the complete property values.
  const page = await notion('/pages/' + stub.id);
  const properties = page.properties ?? {};
  const title = propText(properties.Title) || propText(properties.Name) || 'Untitled entry';
  const pageContent = await getBlockContent(page.id);
  const body = pageContent.text;
  const images = await cacheImages(pageContent.images, page.id);

  entries.push({
    id: page.id,
    title,
    topics: propText(properties.Topics),
    sourceType: propText(properties['Source type']),
    status: propText(properties.Status),
    dateAdded: propText(properties['Date added']),
    sourceUrl: propText(properties['Source URL']),
    notionUrl: 'https://www.notion.so/' + page.id.replaceAll('-', ''),
    aiSynthesis: propText(properties['AI synthesis']),
    openQuestions: propText(properties['Open questions']),
    myPosition: propText(properties['My position']),
    body,
    images
  });
}

entries.sort((a, b) =>
  (b.dateAdded || '').localeCompare(a.dateAdded || '') ||
  a.title.localeCompare(b.title)
);

await fs.mkdir('data', { recursive: true });
await fs.writeFile(
  'data/entries.json',
  JSON.stringify({
    syncedAt: new Date().toISOString(),
    count: entries.length,
    entries
  }, null, 2) + '\n'
);

console.log('Synced ' + entries.length + ' Notion entries.');
