import fs from 'node:fs/promises';

const TOKEN = process.env.NOTION_TOKEN;
const CHAPTER_DATA_SOURCE_ID = process.env.NOTION_CHAPTER_DATA_SOURCE_ID;
const RESEARCH_DATA_SOURCE_ID = process.env.NOTION_RESEARCH_DATA_SOURCE_ID;
const API_VERSION = '2026-12-01';

if (!TOKEN || !CHAPTER_DATA_SOURCE_ID || !RESEARCH_DATA_SOURCE_ID) {
  throw new Error('Missing NOTION_TOKEN, NOTION_CHAPTER_DATA_SOURCE_ID or NOTION_RESEARCH_DATA_SOURCE_ID');
}

let lastRequestAt = 0;
async function notion(path, options = {}, attempt = 0) {
  const elapsed = Date.now() - lastRequestAt;
  if (elapsed < 350) await new Promise(resolve => setTimeout(resolve, 350 - elapsed));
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
    const backoff = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : Math.min(1000 * (2 ** attempt), 16000);
    await new Promise(resolve => setTimeout(resolve, backoff));
    return notion(path, options, attempt + 1);
  }
  const payload = await response.json();
  if (!response.ok) throw new Error('Notion API ' + response.status + ': ' + JSON.stringify(payload));
  return payload;
}

const richText = (items = []) => {
  if (typeof items === 'string') return items;
  if (!Array.isArray(items)) {
    if (items && typeof items === 'object') return items.plain_text ?? items.text?.content ?? '';
    return '';
  }
  return items.map(item => typeof item === 'string' ? item : item?.plain_text ?? item?.text?.content ?? '').join('');
};
const propText = property => {
  if (!property) return '';
  if (property.type === 'title' || property.type === 'rich_text') return richText(property[property.type]);
  if (property.type === 'select') return property.select?.name ?? '';
  if (property.type === 'multi_select') return (property.multi_select ?? []).map(item => item.name);
  if (property.type === 'url') return property.url ?? '';
  if (property.type === 'date') return property.date?.start ?? '';
  return '';
};
const isPublished = properties => {
  const value = properties?.Published;
  // Notion API versions and connector row responses represent checkbox values differently.
  return value === true || value?.checkbox === true || value?.value === true || value === '__YES__';
};

async function getAllPages(dataSourceId) {
  const pages = [];
  let cursor;
  do {
    const result = await notion('/data_sources/' + dataSourceId + '/query', {
      method: 'POST',
      body: JSON.stringify({ page_size: 100, ...(cursor ? { start_cursor: cursor } : {}) })
    });
    pages.push(...(Array.isArray(result.results) ? result.results : []));
    cursor = result.has_more ? result.next_cursor : undefined;
  } while (cursor);
  return pages;
}
async function getBlockText(blockId) {
  const lines = [];
  let cursor;
  do {
    const query = cursor ? '&start_cursor=' + encodeURIComponent(cursor) : '';
    const result = await notion('/blocks/' + blockId + '/children?page_size=100' + query);
    for (const block of result.results ?? []) {
      const value = block[block.type] ?? {};
      const content = richText(value.rich_text ?? value.title ?? []);
      if (block.type.startsWith('heading_')) lines.push('\n' + content + '\n');
      else if (block.type === 'bulleted_list_item') lines.push('• ' + content);
      else if (block.type === 'numbered_list_item') lines.push('– ' + content);
      else if (block.type === 'to_do') lines.push((value.checked ? '☑ ' : '□ ') + content);
      else if (block.type === 'divider') lines.push('────────');
      else if (content) lines.push(content);
      if (block.has_children) {
        const nested = await getBlockText(block.id);
        if (nested) lines.push(nested.split('\n').map(line => '  ' + line).join('\n'));
      }
    }
    cursor = result.has_more ? result.next_cursor : undefined;
  } while (cursor);
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
async function getPublishedPages(dataSourceId, titleProperty) {
  const stubs = await getAllPages(dataSourceId);
  console.log('Data source ' + dataSourceId + ': received ' + stubs.length + ' page rows.');
  if (stubs[0]) {
    console.log('First row property keys: ' + Object.keys(stubs[0].properties ?? {}).join(', '));
    console.log('First row Published property: ' + JSON.stringify(stubs[0].properties?.Published));
  }
  const published = [];
  for (const stub of stubs) {
    // Data-source query results may omit non-title properties. Retrieve the full page
    // before evaluating Published; otherwise a published row looks like an unpublished one.
    const page = await notion('/pages/' + stub.id);
    const properties = page.properties ?? stub.properties ?? {};
    const title = propText(properties[titleProperty]) || propText(stub.properties?.[titleProperty]) || 'Untitled';
    if (!isPublished(properties)) {
      console.log('Skipping ' + title + '; Published=' + JSON.stringify(properties.Published));
      continue;
    }
    published.push({
      id: page.id,
      title,
      body: await getBlockText(page.id),
      notionUrl: 'https://www.notion.so/' + page.id.replaceAll('-', ''),
      properties
    });
  }
  return published;
}

const [chapterPages, researchPages] = await Promise.all([
  getPublishedPages(CHAPTER_DATA_SOURCE_ID, 'Name'),
  getPublishedPages(RESEARCH_DATA_SOURCE_ID, 'Title')
]);
const chapters = chapterPages.map(({ properties, ...page }) => page);
const entries = researchPages.map(page => ({
  id: page.id,
  title: page.title,
  topics: propText(page.properties.Topics),
  sourceType: propText(page.properties['Source type']),
  status: propText(page.properties.Status),
  dateAdded: propText(page.properties['Date added']),
  sourceUrl: propText(page.properties['Source URL']),
  notionUrl: page.notionUrl,
  aiSynthesis: propText(page.properties['AI synthesis']),
  openQuestions: propText(page.properties['Open questions']),
  myPosition: propText(page.properties['My position']),
  body: page.body
}));
entries.sort((a, b) => (b.dateAdded || '').localeCompare(a.dateAdded || '') || a.title.localeCompare(b.title));

await fs.mkdir('data', { recursive: true });
const syncedAt = new Date().toISOString();
await fs.writeFile('data/chapters.json', JSON.stringify({ syncedAt, count: chapters.length, items: chapters }, null, 2) + '\n');
await fs.writeFile('data/entries.json', JSON.stringify({ syncedAt, count: entries.length, entries }, null, 2) + '\n');
console.log('Synced ' + chapters.length + ' published chapters and ' + entries.length + ' published research entries.');
