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
if (nav) nav.innerHTML = 'Reading roomSubjectsSide notesCommonplace';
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
main.append(el('p','',entry.aiSynthesis||entry.body||'Open this note to read more.'));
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
/* Sidebar + split hero layout */
(() => {
const font = document.createElement('link');
font.rel = 'stylesheet';
font.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=IBM+Plex+Mono&family=Manrope:wght@400;600&display=swap';
document.head.append(font);
const pics = {6: 'https://upload.wikimedia.org/wikipedia/commons/e/e1/Duke_Humfrey%27s_Library_Interior_6%2C_Bodleian_Library%2C_Oxford%2C_UK_-_Diliff.jpg', 3: 'https://upload.wikimedia.org/wikipedia/commons/5/5f/Duke_Humfrey%27s_Library_Interior_3%2C_Bodleian_Library%2C_Oxford%2C_UK_-_Diliff.jpg'};
const pic = n => `url("${pics[n]}")`;
const photo = (n, cls) => {
const d = document.createElement('div');
d.className = 'photo ' + cls;
d.style.backgroundImage = pic(n);
d.innerHTML = 'Duke Humfrey’s Library. Photo: David Iliff, CC BY-SA 3.0';
return d;
};
document.querySelector('header .top')?.insertAdjacentHTML('beforeend', 'Add a note ↗
A personal archive
Always in progress
');
const hero = document.querySelector('.hero');
if (hero) {
hero.innerHTML = '
A personal reading archive
Read widely.
Stay curious.Make connections.
Notes on literature, language, history, culture and the ideas that shape ordinary life.
Enter the reading room ↗Browse subjects
';
const first = photo(6, '');
first.insertAdjacentHTML('beforeend', '
❦
Stay
critical.
');
hero.append(first);
const band = photo(3, 'band');
band.insertAdjacentHTML('beforeend', '
“Curiosity is a practice, not a destination.”
');
hero.after(band);
}
const links = [...document.querySelectorAll('header nav a')];
if ('IntersectionObserver' in window) {
const spy = new IntersectionObserver(list => list.forEach(e => {
if (!e.isIntersecting) return;
links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
}), {rootMargin: '-30% 0px -60% 0px'});
const rise = new IntersectionObserver(list => list.forEach(e => {
if (e.isIntersecting) { e.target.classList.add('seen-in'); rise.unobserve(e.target); }
}));
links.forEach(a => { const t = document.querySelector(a.hash); if (t) spy.observe(t); });
document.querySelectorAll('.section-head,.quote,.intro').forEach(n => rise.observe(n));
}
for (let i = 0; i < 18; i++) {
const f = document.createElement('span');
f.className = 'flake';
f.textContent = i % 3 ? '•' : '❄';
f.setAttribute('aria-hidden', 'true');
f.style.cssText = `left:${(i * 53) % 100}%;animation-duration:${12 + i % 6 * 3}s;animation-delay:-${i * 1.7}s`;
document.body.append(f);
}
})();