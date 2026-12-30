(() => {
const el = (tag, cls, value) => {
const node = document.createElement(tag);
if (cls) node.className = cls;
if (value !== undefined) node.textContent = value;
return node;
};
const header = document.querySelector('header');
if (header) header.id = 'top';
const nav = document.querySelector('header nav');
if (nav) nav.innerHTML = '<a href="#research">Reading room</a><a href="#chapters">Subjects</a><a href="#rabbit-holes">Side notes</a><a href="#add">Commonplace</a>';
const brand = document.querySelector('.brand');
if (brand) brand.innerHTML = 'The Curious Mind';
const hero = document.querySelector('.hero');
if (hero) {
hero.innerHTML = `
An open index · A work in progress
A library of
things worth understanding.
Notes on literature, language, history, culture and the ideas that shape ordinary life. Collected as I read; revised as I learn.
Browse the reading room ↗Browse subjects
About this collection
Not a course, and not a list of things to finish. A record of what catches my attention, what I return to, and where one question leads to another.
Reading · Research · Marginalia
`;
}
const intro = document.querySelector('.intro');
if (intro) {
const label = intro.querySelector('.meta');
const paragraph = intro.querySelector('p');
if (label) label.textContent = 'A note on the collection';
if (paragraph) paragraph.textContent = 'The aim is to understand more, not to collect more. Some notes will be unfinished; some ideas will change. The useful part is the trail between them.';
}
const main = document.querySelector('main');
const rabbitBoard = document.getElementById('rabbit-holes');
if (!main || !rabbitBoard) return;
const chapterHead = document.querySelector('#chapters > .section-head');
if (chapterHead) {
const h2 = chapterHead.querySelector('h2');
const p = chapterHead.querySelector('p');
const eyebrow = chapterHead.querySelector('.eyebrow');
if (eyebrow) eyebrow.textContent = 'The shelves';
if (h2) h2.textContent = 'Browse by subject';
if (p) p.textContent = 'A loose index, not a syllabus.';
}
const chapterGrid = document.getElementById('chapterGrid');
if (chapterGrid) chapterGrid.classList.add('chapter-index');
const oldSync = document.getElementById('notionSyncStatus');
if (oldSync) oldSync.remove();
const section = el('section','research-section');
section.id = 'research';
const listing = el('div','research-listing');
const head = el('div','section-head research-heading');
const titleBlock = el('div','');
titleBlock.append(el('div','eyebrow','The reading room'),el('h2','','Recent research'),el('p','section-subtitle','Sources I have followed, and notes worth returning to.'));
const count = el('div','research-count');
count.append(el('span','','—'),el('small','','ENTRIES IN THE ARCHIVE'));
count.querySelector('span').id='researchCount';
head.append(titleBlock,count);
const tools = el('div','research-tools');
const searchLabel = el('label','research-search');
searchLabel.append(el('span','','⌕'));
const search=el('input','');search.type='search';search.id='researchSearch';search.placeholder='Find a title, idea or subject';search.setAttribute('aria-label','Search research entries');
searchLabel.append(search);
const topic=el('select','');topic.id='researchTopic';topic.setAttribute('aria-label','Filter by subject');
[['','All subjects'],['Literature','Literature'],['Linguistics','Linguistics'],['Indian culture','Indian culture'],['Feminism','Feminism'],['Philosophy','Philosophy'],['Politics','Politics'],['Technology','Technology'],['Medicine','Medicine'],['Economics','Economics'],['Art & culture','Art & culture']].forEach(([value,label])=>{const option=el('option','',label);option.value=value;topic.append(option);});
const status=el('select','');status.id='researchStatus';status.setAttribute('aria-label','Filter by status');
[['','All stages'],['Inbox','Inbox'],['To process','To process'],['Research drafted','Research drafted'],['Thinking complete','Thinking complete'],['Revisit','Revisit']].forEach(([value,label])=>{const option=el('option','',label);option.value=value;status.append(option);});
tools.append(searchLabel,topic,status);
const grid=el('div','research-grid');grid.id='researchGrid';const sync=el('div','sync-note','Connecting to the Notion archive…');sync.id='notionSyncStatus';sync.setAttribute('aria-live','polite');
listing.append(head,tools,grid,sync);
const reader=el('section','reader-view');reader.id='readerView';reader.hidden=true;reader.setAttribute('aria-live','polite');
section.append(listing,reader);
main.insertBefore(section,main.firstChild);
let entries=[];
const dateLabel = value => {
if (!value) return '';
const d = new Date(value);
return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString(undefined,{year:'numeric',month:'short'});
};
function render() {
const query=search.value.trim().toLowerCase(), selectedTopic=topic.value, selectedStatus=status.value;
const matches=entries.filter(entry=>{
const text=[entry.title,entry.aiSynthesis,entry.body,entry.openQuestions,entry.myPosition,...(entry.topics||[])].join(' ').toLowerCase();
return (!query||text.includes(query))&&(!selectedTopic||(entry.topics||[]).includes(selectedTopic))&&(!selectedStatus||entry.status===selectedStatus);
});
count.querySelector('span').textContent=String(entries.length).padStart(2,'0');
grid.innerHTML='';
if(!matches.length){grid.append(el('div','research-empty',entries.length?'No entries match that search. Try another term.':'The reading room is empty for now. New notes will appear here soon.'));return;}
matches.forEach((entry,index)=>{
const row=el('button','research-row');row.type='button';
row.append(el('span','research-row-number',String(index+1).padStart(2,'0')));
const main=el('div','research-row-main');
main.append(el('div','research-row-meta',[(entry.topics||[]).slice(0,2).join(' · '),entry.sourceType].filter(Boolean).join(' / ')||'Reading note'));
main.append(el('h3','',entry.title||'Untitled entry'));
const previewSource = (entry.aiSynthesis || entry.body || 'Open this note to read more.').trim();
const previewText = previewSource.split(/\\n\\s*\\n/)[0].replace(/\\s+/g,' ').trim();
const preview = previewText.length > 190 ? previewText.slice(0,187).trimEnd() + '…' : previewText;
main.append(el('p','',preview));
const tail=el('div','research-row-tail');
if(entry.status)tail.append(el('span','research-status',entry.status));
if(entry.dateAdded)tail.append(el('span','research-row-date',dateLabel(entry.dateAdded)));
tail.append(el('span','research-row-open','Read note ↗'));
row.append(main,tail);row.addEventListener('click',()=>open(entry));grid.append(row);
});
}
function addSection(parent,title,body,extra='') {
if(!body)return;
const block=el('section','reader-section '+extra);
block.append(el('h2','',title),el('p','',body));parent.append(block);
}
function open(entry) {
section.classList.add('is-reading');reader.hidden=false;reader.innerHTML='';
const top=el('div','reader-top');
const back=el('button','reader-back','← All research');
back.addEventListener('click',()=>{section.classList.remove('is-reading');reader.hidden=true;reader.innerHTML='';});
top.append(back,el('span','reader-number','THE CURIOUS MIND · READING NOTE'));
const heading=el('div','reader-heading');
heading.append(el('div','eyebrow',[(entry.sourceType||'Research note'),entry.status].filter(Boolean).join(' · ')));
heading.append(el('h1','',entry.title||'Untitled entry'));
if(entry.aiSynthesis)heading.append(el('p','reader-deck',entry.aiSynthesis));
const meta=el('div','reader-meta');
(entry.topics||[]).forEach(value=>meta.append(el('span','',value)));
if(entry.dateAdded)meta.append(el('span','',dateLabel(entry.dateAdded)));
heading.append(meta);
const layout=el('div','reader-layout'),content=el('div','reader-main'),aside=el('aside','reader-aside');
// Render cached Notion image blocks as actual photographs, with captions.
if (Array.isArray(entry.images) && entry.images.length) {
  const gallery = el('div','reader-image-gallery');
  entry.images.forEach((item,index) => {
    if (!item || !item.src) return;
    const figure = el('figure','reader-image-figure');
    const image = document.createElement('img');
    image.src = new URL(item.src.replace(/^\\//,''), document.baseURI).href;
    image.alt = item.caption || (entry.title + ' image ' + (index + 1));
    image.loading = 'lazy';
    image.decoding = 'async';
    image.onerror = () => { figure.classList.add('image-unavailable'); image.remove(); };
    figure.append(image);
    if (item.caption) figure.append(el('figcaption','',item.caption));
    gallery.append(figure);
  });
  if (gallery.children.length) content.append(gallery);
}
addSection(content,'Notes from the source',entry.body);
addSection(content,'Questions to consider',entry.openQuestions);
if(entry.myPosition){const position=el('section','reader-section reader-position');position.append(el('h2','','My position'),el('p','',entry.myPosition));content.append(position);}
if(!entry.body&&!entry.openQuestions&&!entry.myPosition&&!entry.aiSynthesis)addSection(content,'A note in progress','This entry has been captured. Its research notes will appear here as they are added.');
const source=el('div','reader-aside-block');source.append(el('h3','','Source'));
if(entry.sourceUrl){const link=el('a','','Read the original ↗');link.href=entry.sourceUrl;link.target='_blank';link.rel='noopener noreferrer';source.append(link);}else source.append(el('p','','No external source attached.'));
const archive=el('div','reader-aside-block');archive.append(el('h3','','Archive'));
archive.append(el('p','',entry.status||'Uncategorised'));
if(entry.notionUrl){const link=el('a','','Open in Notion ↗');link.href=entry.notionUrl;link.target='_blank';link.rel='noopener noreferrer';archive.append(link);}
if(!entry.myPosition){const prompt=el('div','reader-aside-block');prompt.append(el('h3','','Your notes'),el('p','','Your interpretation belongs here. Add it in Notion after thinking through the questions.'));aside.append(prompt);}
aside.prepend(archive,source);
layout.append(content,aside);
const footer=el('div','reader-footer');footer.append(el('span','','A working note · Subject to revision'));
const backToIndex=el('a','','Back to the index ↑');backToIndex.href='#research';backToIndex.addEventListener('click',()=>{section.classList.remove('is-reading');reader.hidden=true;reader.innerHTML='';});
footer.append(backToIndex);
reader.append(top,heading,layout,footer);reader.scrollIntoView({behavior:'smooth',block:'start'});
}
search.addEventListener('input',render);topic.addEventListener('change',render);status.addEventListener('change',render);
const feedUrl = new URL('data/entries.json',document.baseURI);
fetch(feedUrl,{cache:'no-store'}).then(response=>{if(!response.ok)throw new Error('Notion feed unavailable');return response.json();}).then(payload=>{
entries=payload.entries||[];render();
sync.textContent=(payload.count??entries.length)+' entries in the archive · last updated '+new Date(payload.syncedAt).toLocaleString();
}).catch(()=>{render();sync.textContent='The Notion archive will appear here when its feed is available.';});
})();

/* Reliable hero image: build the markup with DOM nodes (no fragile HTML strings). */
(() => {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const copy = document.createElement('div');
  copy.className = 'hero-copy';
  const kicker = document.createElement('div');
  kicker.className = 'hero-kicker';
  kicker.textContent = 'An open index · A work in progress';
  const heading = document.createElement('h1');
  heading.innerHTML = 'A library of<br><em>things worth understanding.</em>';
  const deck = document.createElement('p');
  deck.className = 'hero-deck';
  deck.textContent = 'Notes on literature, language, history, culture and the ideas that shape ordinary life. Collected as I read; revised as I learn.';
  const actions = document.createElement('div');
  actions.className = 'hero-actions';
  const primary = document.createElement('a');
  primary.className = 'hero-link primary';
  primary.href = '#research';
  primary.textContent = 'Browse the reading room ↗';
  const secondary = document.createElement('a');
  secondary.className = 'hero-link secondary';
  secondary.href = '#chapters';
  secondary.textContent = 'Browse subjects';
  actions.append(primary, secondary);
  copy.append(kicker, heading, deck, actions);

  const visual = document.createElement('div');
  visual.className = 'hero-photo-frame';
  const img = document.createElement('img');
  img.className = 'hero-photo';
  img.src = new URL('./assets/hero-collage.svg', document.baseURI).href;
  img.onerror = () => {
    img.onerror = null;
    img.src = new URL('./assets/hero-collage.webp', document.baseURI).href;
  };
  img.alt = 'A warmly lit library lined with bookshelves';
  img.loading = 'eager';
  img.decoding = 'async';
  visual.append(img);
  hero.replaceChildren(copy, visual);
})();
