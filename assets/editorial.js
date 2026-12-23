(() => {
  const make = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const main = document.querySelector('main');
  const root = main ? main.parentElement : document.querySelector('.shell');
  const rabbitBoard = document.getElementById('rabbit-holes');
  if (!root || !main || !rabbitBoard) return;
  // Remove the original static hero so the illustrated homepage is the only hero.
  const legacyHero = document.querySelector('.shell > .hero');
  if (legacyHero) legacyHero.remove();
  const header = document.querySelector('header');
  if (header) header.id = 'top';
  const nav = document.querySelector('header nav');
  if (nav) {
    nav.innerHTML = '<a href="#top" aria-current="page">Home</a><a href="#chapters">Library</a><a href="#topics">Topics⌄</a><a href="#rabbit-holes">Rabbit Holes</a><a href="#add">Commonplace</a><a href="#method">About</a>';
    const tools = make('div','nav-tools');
    const searchLink = make('a','','⌕'); searchLink.href='#research'; searchLink.setAttribute('aria-label','Search the library');
    const bookLink = make('a','','▤'); bookLink.href='#chapters'; bookLink.setAttribute('aria-label','Open the library');
    tools.append(searchLink,bookLink); nav.after(tools);
  }
  const brand = document.querySelector('.brand');
  if (brand) brand.innerHTML = '<a href="#top">The <span>Curious Mind</span></a>';
  const intro = document.querySelector('.intro');
  if (intro) {
    intro.id='method';
    const label=intro.querySelector('.meta'); const paragraph=intro.querySelector('p');
    if(label) label.textContent='About this collection';
    if(paragraph) paragraph.textContent='This is a working library, not a syllabus. It records what catches my attention, what I am trying to understand, and how my thinking changes as I read.';
    intro.style.display='grid'; root.appendChild(intro);
  }
  const home = make('section','home-page');
  const hero = make('section','hero');
  const copy = make('div','hero-copy');
  copy.append(make('div','hero-kicker','A PERSONAL LIBRARY'));
  const h1=make('h1','');
  h1.append(make('span','title-plain','The'),document.createElement('br'),make('span','title-underline','Curious Mind'));
  copy.append(h1);
  copy.append(make('p','hero-deck','A personal library of ideas, questions, readings and research — a space to follow curiosity, connect dots and make sense of the world.'));
  const actions=make('div','hero-actions');
  const explore=make('a','hero-link'); explore.href='#chapters'; explore.append(document.createTextNode('Explore the Library'),make('span','arrow','→'));
  actions.append(explore); copy.append(actions);
  const art=make('div','hero-art');
  const artImg=document.createElement('img'); artImg.src='assets/hero-collage.svg?v=2'; artImg.alt='A collage of a classical marble bust, antique globe, botanical sketch, landscape postcard and architectural drawing'; artImg.loading='eager';
  const note=make('div','hero-note','questions\\nbooks\\nideas\\npeople\\nplaces'); art.append(artImg,note);
  hero.append(copy,art);
  const topics=make('section','topics-section'); topics.id='topics';
  const topicsBar=make('div','section-bar'); topicsBar.append(make('h2','','Explore by Topic'),make('span','bar'));
  const allTopics=make('a','','ALL TOPICS →'); allTopics.href='#chapters'; topicsBar.append(allTopics);
  const topicItems=[
    ['Literature','literature','literature'],['History','history','history'],['Politics','politics','politics'],['Society & Culture','society-culture','india'],['Feminism','feminism','feminism'],['Technology','technology','technology'],['Mind & Self','mind-self','philosophy'],['Science','science','technology'],['Places','places','india']
  ];
  const topicRow=make('div','topic-row');
  topicItems.forEach(([label,file,term],index)=>{
    const a=make('a','topic-link');a.href='#chapters';a.dataset.search=term;
    const topicArt=make('span','topic-art');topicArt.setAttribute('aria-hidden','true');
    topicArt.style.backgroundPosition=(index%3*50)+'% '+(Math.floor(index/3)*50)+'%';
    a.append(topicArt,make('span','',label));
    a.addEventListener('click',()=>{
      const input=document.getElementById('search');
      if(input){input.value=term;input.dispatchEvent(new Event('input',{bubbles:true}));}
    });
    topicRow.append(a);
  });
  topics.append(topicsBar,topicRow);
  const recent=make('section','home-recent');recent.id='recently-explored';
  const study=make('div','study-visual');const studyImg=document.createElement('img');studyImg.src='assets/study-window.svg?v=2';studyImg.alt='A sunlit reading nook with books, ivy and a cup of tea';studyImg.loading='lazy';study.append(studyImg);
  const recentMain=make('div','recent-main');
  const recentBar=make('div','section-bar');recentBar.append(make('h2','','Recently Explored'),make('span','bar'));
  const viewAll=make('a','','VIEW ALL →');viewAll.href='#research';recentBar.append(viewAll);
  const list=make('div','recent-list');list.id='recentList';list.append(make('div','recent-empty','Gathering the latest notes from the reading room…'));
  recentMain.append(recentBar,list);
  const quote=make('aside','quote-side');
  const paper=make('div','quote-paper');paper.append(make('p','','“A mind that is not curious is not alive.”'),make('div','quote-attr','A NOTE TO SELF'));
  const doodle=document.createElement('img');doodle.className='quote-doodle';doodle.src='assets/architecture-sketch.svg?v=2';doodle.alt='A fine-ink architectural sketch';doodle.loading='lazy';
  quote.append(paper,doodle);
  recent.append(study,recentMain,quote);
  home.append(hero,topics,recent);
  main.parentElement.insertBefore(home,main);
  main.id='chapters';
  const head=document.querySelector('#chapters > .section-head');
  if(head){const eyebrow=head.querySelector('.eyebrow');const title=head.querySelector('h2');const p=head.querySelector('p');if(eyebrow)eyebrow.textContent='THE SHELVES';if(title)title.textContent='Browse the Library';if(p)p.textContent='Subjects to wander through, in no particular order.';}
  const searchInput=document.getElementById('search');if(searchInput)searchInput.placeholder='Search subjects and ideas…';
  const research=make('section','research-section');research.id='research';
  const listing=make('div','research-listing');
  const researchBar=make('div','section-bar');researchBar.append(make('h2','','The Reading Room'),make('span','bar'));
  const researchMeta=make('div','research-controls');
  const researchSearch=document.createElement('input');researchSearch.type='search';researchSearch.id='researchSearch';researchSearch.placeholder='Search notes, ideas and questions…';researchSearch.setAttribute('aria-label','Search research entries');
  const topicFilter=document.createElement('select');topicFilter.id='researchTopic';topicFilter.setAttribute('aria-label','Filter by topic');
  [['','All topics'],['Literature','Literature'],['Linguistics','Linguistics'],['Indian culture','Indian culture'],['Feminism','Feminism'],['Philosophy','Philosophy'],['Politics','Politics'],['Technology','Technology'],['Medicine','Medicine'],['Economics','Economics'],['Art & culture','Art & culture']].forEach(([v,l])=>{const o=make('option','',l);o.value=v;topicFilter.append(o);});
  const statusFilter=document.createElement('select');statusFilter.id='researchStatus';statusFilter.setAttribute('aria-label','Filter by status');
  [['','All stages'],['Inbox','Inbox'],['To process','To process'],['Research drafted','Research drafted'],['Thinking complete','Thinking complete'],['Revisit','Revisit']].forEach(([v,l])=>{const o=make('option','',l);o.value=v;statusFilter.append(o);});
  researchMeta.append(researchSearch,topicFilter,statusFilter);
  const researchGrid=make('div','research-grid');researchGrid.id='researchGrid';
  const sync=make('div','sync-note','The Notion archive will appear here when its feed is available.');sync.id='notionSyncStatus';sync.setAttribute('aria-live','polite');
  listing.append(researchBar,researchMeta,researchGrid,sync);
  const reader=make('section','reader-view');reader.id='readerView';reader.hidden=true;reader.setAttribute('aria-live','polite');
  research.append(listing,reader);
  main.insertBefore(research,rabbitBoard);
  const spritePosition=(entry)=>{
    const labels=(entry.topics||[]).join(' ').toLowerCase();
    let index=1;
    if(labels.includes('feminism')||labels.includes('society')) index=4;
    else if(labels.includes('technology')||labels.includes('science')) index=5;
    else if(labels.includes('politics')||labels.includes('economics')) index=2;
    else if(labels.includes('literature')||labels.includes('art')) index=0;
    else if(labels.includes('indian')) index=8;
    return {x:(index%3)*50,y:Math.floor(index/3)*50};
  };
  let entries=[];
  const shortDate=value=>{if(!value)return '';const d=new Date(value);return Number.isNaN(d.getTime())?value:d.toLocaleDateString(undefined,{month:'short',day:'numeric'});};
  function renderRecent(){
    list.innerHTML='';
    if(!entries.length){list.append(make('div','recent-empty','Your latest readings and research notes will gather here.'));return;}
    entries.slice().sort((a,b)=>(b.dateAdded||'').localeCompare(a.dateAdded||'')).slice(0,3).forEach(entry=>{
      const button=make('button','recent-item');button.type='button';
      const thumb=make('span','recent-thumb');thumb.setAttribute('aria-hidden','true');const pos=spritePosition(entry);thumb.style.backgroundPosition=pos.x+'% '+pos.y+'%';
      const detail=make('div','recent-item-detail');detail.append(make('div','recent-title',entry.title||'Untitled note'));
      const tags=[...(entry.topics||[])].slice(0,2);if(entry.sourceType)tags.push(entry.sourceType);
      detail.append(make('div','recent-meta',tags.join(' · ')||'Curiosity / Research'));
      button.append(thumb,detail,make('time','recent-date',shortDate(entry.dateAdded)));
      button.addEventListener('click',()=>openReader(entry));list.append(button);
    });
  }
  function renderResearch(){
    const q=researchSearch.value.trim().toLowerCase(),t=topicFilter.value,s=statusFilter.value;
    const filtered=entries.filter(e=>{
      const haystack=[e.title,e.aiSynthesis,e.body,e.openQuestions,e.myPosition,...(e.topics||[])].join(' ').toLowerCase();
      return (!q||haystack.includes(q))&&(!t||(e.topics||[]).includes(t))&&(!s||e.status===s);
    });
    researchGrid.innerHTML='';
    if(!filtered.length){researchGrid.append(make('div','research-empty',entries.length?'No notes match that search.':'No research notes yet — add a source through ChatGPT and it will appear here.'));return;}
    filtered.forEach((e,index)=>{
      const row=make('button','research-row');row.type='button';row.append(make('span','research-row-number',String(index+1).padStart(2,'0')));
      const text=make('div','research-row-main');text.append(make('div','research-row-meta',[(e.topics||[]).join(' · '),e.sourceType].filter(Boolean).join(' / ')||'Research note'),make('h3','',e.title||'Untitled note'),make('p','',e.aiSynthesis||e.body||'Open this note to read more.'));
      const tail=make('div','research-row-tail');if(e.status)tail.append(make('span','research-status',e.status));if(e.dateAdded)tail.append(make('span','research-row-date',shortDate(e.dateAdded)));tail.append(make('span','research-row-open','Read note ↗'));
      row.append(text,tail);row.addEventListener('click',()=>openReader(e));researchGrid.append(row);
    });
  }
  function addReaderSection(parent,title,body,extra=''){
    if(!body)return;const block=make('section','reader-section '+extra);block.append(make('h2','',title),make('p','',body));parent.append(block);
  }
  function openReader(entry){
    research.classList.add('reading');reader.hidden=false;reader.innerHTML='';
    const top=make('div','reader-top');const back=make('button','reader-back','← All notes');back.type='button';back.addEventListener('click',()=>{research.classList.remove('reading');reader.hidden=true;reader.innerHTML='';});top.append(back,make('span','reader-number','THE CURIOUS MIND · READING NOTE'));
    const heading=make('div','reader-heading');heading.append(make('div','eyebrow',[(entry.sourceType||'Research note'),entry.status].filter(Boolean).join(' · ')),make('h1','',entry.title||'Untitled note'));
    if(entry.aiSynthesis)heading.append(make('p','reader-deck',entry.aiSynthesis));
    const metadata=make('div','reader-meta');(entry.topics||[]).forEach(x=>metadata.append(make('span','',x)));if(entry.dateAdded)metadata.append(make('span','',shortDate(entry.dateAdded)));heading.append(metadata);
    const layout=make('div','reader-layout'),content=make('div','reader-main'),aside=make('aside','reader-aside');
    addReaderSection(content,'Notes from the source',entry.body);addReaderSection(content,'Questions to consider',entry.openQuestions);
    if(entry.myPosition){const pos=make('section','reader-section reader-position');pos.append(make('h2','','My position'),make('p','',entry.myPosition));content.append(pos);}
    if(!entry.body&&!entry.openQuestions&&!entry.myPosition&&!entry.aiSynthesis)addReaderSection(content,'A note in progress','This entry has been captured. Its research notes will appear here as they are added.');
    const source=make('div','reader-aside-block');source.append(make('h3','','Source'));
    if(entry.sourceUrl){const a=make('a','','Read the original ↗');a.href=entry.sourceUrl;a.target='_blank';a.rel='noopener noreferrer';source.append(a);}else source.append(make('p','','No external source attached.'));
    const archive=make('div','reader-aside-block');archive.append(make('h3','','In the archive'),make('p','',entry.status||'Uncategorised'));
    if(entry.notionUrl){const a=make('a','','Open in Notion ↗');a.href=entry.notionUrl;a.target='_blank';a.rel='noopener noreferrer';archive.append(a);}
    aside.append(source,archive);layout.append(content,aside);
    const footer=make('div','reader-footer');footer.append(make('span','','A working note · Subject to revision'));reader.append(top,heading,layout,footer);reader.scrollIntoView({behavior:'smooth',block:'start'});
  }
  researchSearch.addEventListener('input',renderResearch);topicFilter.addEventListener('change',renderResearch);statusFilter.addEventListener('change',renderResearch);
  fetch(new URL('data/entries.json',document.baseURI),{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('Notion feed unavailable');return r.json();}).then(payload=>{
    entries=payload.entries||[];renderRecent();renderResearch();sync.textContent=(payload.count??entries.length)+' notes from Notion · last synced '+new Date(payload.syncedAt).toLocaleString();
  }).catch(()=>{renderRecent();renderResearch();sync.textContent='The Notion archive will appear here after the next successful sync.';});
})();