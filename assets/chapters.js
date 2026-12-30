(() => {
  const grid = document.getElementById('chapterGrid');
  const status = document.getElementById('notionChapterSyncStatus');
  if (!grid) return;
  const normalise = value => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const curated = [
    { title: 'Feminism, Gender & Society', id: 'feminism', desc: 'Women’s histories, feminist thought, patriarchy, representation, work and the structures shaping everyday life.' },
    { title: 'Hollywood & American Pop Culture', id: 'hollywood', desc: 'The people, stories, studios, genres and cultural forces behind American entertainment.' },
    { title: 'Technology and Industry', id: 'technology', desc: 'How technologies, companies, infrastructure and markets shape the modern world.' }
  ];
  function showDetail(page, title) {
    let panel = document.getElementById('notionChapterDetail');
    if (!panel) {
      panel = document.createElement('section');
      panel.id = 'notionChapterDetail';
      panel.className = 'detail active';
      grid.insertAdjacentElement('afterend', panel);
    }
    panel.innerHTML = '';
    const back = document.createElement('button');
    back.className = 'back';
    back.textContent = '← All chapters';
    back.addEventListener('click', () => { panel.classList.remove('active'); panel.innerHTML = ''; });
    const heading = document.createElement('h2');
    heading.textContent = title;
    const body = document.createElement('div');
    body.className = 'notion-chapter-body';
    body.style.whiteSpace = 'pre-wrap';
    body.textContent = page.body || 'This chapter has no body text yet.';
    panel.append(back, heading, body);
    panel.classList.add('active');
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function card(page, title, description, number) {
    const article = document.createElement('article');
    article.className = 'chapter';
    const num = document.createElement('div'); num.className = 'num'; num.textContent = 'CHAPTER ' + String(number).padStart(2, '0');
    const heading = document.createElement('h3'); heading.textContent = title;
    const desc = document.createElement('p'); desc.textContent = description;
    const button = document.createElement('button'); button.type = 'button'; button.textContent = 'Explore chapter →';
    button.addEventListener('click', () => showDetail(page, title));
    article.append(num, heading, desc, button);
    return article;
  }
  async function load() {
    try {
      const url = new URL('data/chapters.json', document.baseURI);
      const response = await fetch(url, { cache: 'no-store' });
      if (!response.ok) throw new Error('HTTP ' + response.status + ' loading ' + url.href);
      const payload = await response.json();
      const pages = Array.isArray(payload.items) ? payload.items : [];
      const byTitle = new Map(pages.map(page => [normalise(page.title), page]));
      grid.innerHTML = '';
      curated.forEach((item, index) => {
        const page = byTitle.get(normalise(item.title)) || pages.find(p => normalise(p.title).includes(normalise(item.title)) || normalise(item.title).includes(normalise(p.title))) || { body: '' };
        grid.appendChild(card(page, item.title, item.desc, index + 1));
      });
      // Include any additional published Notion chapters without duplicating the three curated cards.
      pages.forEach(page => {
        if (!curated.some(item => normalise(item.title) === normalise(page.title))) {
          grid.appendChild(card(page, page.title || 'Untitled chapter', 'A published chapter from your Notion Rabbit Hole.', grid.children.length + 1));
        }
      });
      if (status) status.textContent = pages.length + ' published Notion chapters loaded.';
    } catch (error) {
      if (status) status.textContent = 'Could not load Notion chapters: ' + error.message;
      console.error('Chapter feed failed:', error);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load, { once: true });
  else load();
})();