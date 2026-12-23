import fs from 'node:fs/promises';

const TOKEN = process.env.NOTION_TOKEN;
const DATA_SOURCE_ID = process.env.NOTION_DATA_SOURCE_ID;
const API_VERSION = '2026-12-01';
const PROPERTY_NAMES = [
  'Title', 'Source URL', 'Source type', 'Topics', 'Status',
  'Date added', 'AI synthesis', 'My position', 'Open questions'
];

if (!TOKEN || !DATA_SOURCE_ID) {
  throw new Error('Missing NOTION_TOKEN or NOTION_DATA_SOURCE_ID');
}

async function notion(path, options = {}) {
  const response = await fetch('https://api.notion.com/v1' + path, {
    ...options,
    headers: {
      Authorization: 'Bearer ' + TOKEN,
      'Notion-Version': API_VERSION,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error('Notion API ' + response.status + ': ' + JSON.stringify(payload));
  }
  return payload;
}

const richText = (items = []) =>
  items.map(item => item.plain_text ?? item.text?.content ?? '').join('');

const propText = (property) => {
  if (!property) return '';
  if (property.type === 'title' || property.type === 'rich_text') {
    return richText(property[property.type]);
  }
  if (property.type === 'select') return property.select?.name ?? '';
  if (property.type === 'multi_select') {
    return (property.multi_select ?? []).map(item => item.name);
  }
  if (property.type === 'url') return property.url ?? '';
  if (property.type === 'date') return property.date?.start ?? '';
  return '';
};

async function getAllPages() {
  const pages = [];
  let cursor;
  const query = PROPERTY_NAMES
    .map(name => 'filter_properties=' + encodeURIComponent(name))
    .join('&');

  do {
    const result = await notion(
      '/data_sources/' + DATA_SOURCE_ID + '/query?' + query,
      {
        method: 'POST',
        body: JSON.stringify({
          page_size: 100,
          ...(cursor ? { start_cursor: cursor } : {})
        })
      }
    );
    pages.push(...result.results);
    cursor = result.has_more ? result.next_cursor : undefined;
  } while (cursor);

  return pages;
}

async function getBlockText(blockId) {
  const lines = [];
  let cursor;

  do {
    const query = cursor
      ? '&start_cursor=' + encodeURIComponent(cursor)
      : '';
    const result = await notion(
      '/blocks/' + blockId + '/children?page_size=100' + query
    );

    for (const block of result.results) {
      const type = block.type;
      const value = block[type] ?? {};
      const content = richText(value.rich_text ?? value.title ?? []);

      if (type === 'heading_1' || type === 'heading_2' || type === 'heading_3') {
        lines.push('\n' + content + '\n');
      } else if (type === 'bulleted_list_item') {
        lines.push('• ' + content);
      } else if (type === 'numbered_list_item') {
        lines.push('– ' + content);
      } else if (type === 'to_do') {
        lines.push((value.checked ? '☑ ' : '□ ') + content);
      } else if (type === 'quote' || type === 'callout' || type === 'code') {
        lines.push(content);
      } else if (type === 'divider') {
        lines.push('────────');
      } else if (content) {
        lines.push(content);
      }

      if (block.has_children) {
        const nested = await getBlockText(block.id);
        if (nested) {
          lines.push(nested.split('\n').map(line => '  ' + line).join('\n'));
        }
      }
    }

    cursor = result.has_more ? result.next_cursor : undefined;
  } while (cursor);

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

const pages = await getAllPages();
const entries = [];

for (const page of pages) {
  const properties = page.properties ?? {};
  const title = propText(properties.Title) || 'Untitled entry';
  const body = await getBlockText(page.id);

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
    body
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
