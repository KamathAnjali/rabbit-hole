
(() => {
  const make = (tag, cls, value) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (value !== undefined) el.textContent = value;
    return el;
  };

  const nav = document.querySelector('header nav');
  if (nav) nav.innerHTML = '<a href="#chapters">The library</a><a href="#research">Research</a><a href="#rabbit-holes">Rabbit holes</a><a href="#add">Commonplace</a>';
  const brand = document.querySelector('.brand');
  if (brand) {
    brand.innerHTML = '<a href="#top" aria-label="The Curious Mind home">The <span>Curious</span> Mind</a>';
  }

  const hero = document.querySelector('.hero');
  if (hero) {
    hero.innerHTML = `
      <div class="hero-copy">
        <div class="eyebrow hero-kicker"><span class="kicker-dot"></span> An ongoing collection · Volume I</div>
        <h1>A life spent<br><em>following questions.</em></h1>
        <p class="hero-deck">A personal atlas of ideas, language, literature, history and culture — gathered slowly, read closely, and connected over time.</p>
        <div class="hero-actions"><a class="hero-link primary" href="#research">Enter the reading room <span>↗</span></a><a class="hero-link secondary" href="#chapters">Explore the subjects</a></div>
        <div class="hero-footnote"><span class="rule"></span><span>Curiosity is a practice, not a destination.</span></div>
      </div>
      <aside class="hero-art" aria-label="A reading journal illustration">
        <div class="art-paper"><div class="paper-top"><span>FIELD NOTES</span><span>NO. 001</span></div><div class="paper-mark">C<span>.</span>M</div><div class="paper-quote">“To be curious<br>is to be alive<br>to the world.”</div><div class="paper-bottom"><span>THE ART OF NOTICING</span><span>EST. MMXXVI</span></div></div>
        <div class="art-caption"><span class="caption-line"></span> NOTES FROM A CURIOUS LIFE</div>
      </aside>`;
  }

  const main = document.querySelector('main');
  const rabbitBoard = document.getElementById('rabbit-holes');
  if (!main || !rabbitBoard) return;

  const research = make('section', 'research-section');
  research.id = 'research';
  const listing = make('div', 'research-listing');
  const head = make('div', 'section-head research-heading');
  const titleBlock = make('div', '');
  titleBlock.append(make('div','eyebrow','The reading room'), make('h2','','Ideas worth sitting with.'), make('p','section-subtitle','Sources, discoveries and the questions they leave behind.'));
  const count = make('div','research-count');
  count.append(make('span','','—'), make('small','','ENTRIES IN THE ARCHIVE'));
  count.querySelector('span').id = 'researchCount';
  head.append(titleBlock,count);

  const tools = make('div','research-tools');
  const searchLabel = make('label','research-search');
  searchLabel.append(make('span','','⌕'));
  const search = make('input','');
  search.type='search'; search.id='researchSearch'; search.placeholder='Search titles, ideas and topics…'; search.setAttribute('aria-label','Search research entries');
  searchLabel.append(search);
  const topic = make('select',''); topic.id='researchTopic'; topic.setAttribute('aria-label','Filter by topic');
  [['','All subjects'],['Literature','Literature'],['Linguistics','Linguistics'],['Indian culture','Indian culture'],['Feminism','Feminism'],['Philosophy','Philosophy'],['Politics','Politics'],['Technology','Technology'],['Medicine','Medicine'],['Economics','Economics'],['Art & culture','Art & culture']].forEach(([v,l])=>{const o=make('option','',l);o.value=v;topic.append(o);});
  const status = make('select',''); status.id='researchStatus'; status.setAttribute('aria-label','Filter by status');
  [['','All stages'],['Inbox','Inbox'],['To process','To process'],['Research drafted','Research drafted'],['Thinking complete','Thinking complete'],['Revisit','Revisit']].forEach(([v,l])=>{const o=make('option','',l);o.value=v;status.append(o);});
  tools.append(searchLabel,topic,status);
  const grid=make('div','research-grid');grid.id='researchGrid';
  const sync=make('div','sync-note','Connecting to the Notion archive…');sync.id='notionSyncStatus';sync.setAttribute('aria-live','polite');
  listing.append(head,tools,grid,sync);
  const reader=make('section','reader-view');reader.id='readerView';reader.hidden=true;reader.setAttribute('aria-live','polite');
  research.append(listing,reader);
  main.insertBefore(research,rabbitBoard);

  let entries=[];
  function render() {
    const q=search.value.trim().toLowerCase(), t=topic.value, s=status.value;
    const matches=entries.filter(e=>{
      const all=[e.title,e.aiSynthesis,e.body,e.openQuestions,e.myPosition,...(e.topics||[])].join(' ').toLowerCase();
      return (!q||all.includes(q))&&(!t||(e.topics||[]).includes(t))&&(!s||e.status===s);
    });
    count.querySelector('span').textContent=String(entries.length).padStart(2,'0');
    grid.innerHTML='';
    if(!matches.length){grid.append(make('div','research-empty',entries.length?'No entries match those filters. Try another search.':'Your reading room is waiting for its first entry. Send a source to ChatGPT and add it to The Curious Mind.'));return;}
    matches.forEach(e=>{
      const card=make('button','research-card');card.type='button';
      const top=make('div','research-card-top');top.append(make('span','research-type',e.sourceType||'Research note'));
      if(e.status)top.append(make('span','research-status',e.status));
      const h=make('h3','',e.title||'Untitled entry');
      const p=make('p','',e.aiSynthesis||e.body||'Open this entry to explore the source and your notes.');
      const foot=make('div','research-card-foot');foot.append(make('span','',(e.topics||[]).slice(0,2).join(' · ')||'Curiosity archive'),make('span','','Read entry ↗'));
      card.append(top,h,p,foot);card.addEventListener('click',()=>open(e));grid.append(card);
    });
  }
  function section(parent,title,body,extra='') {
    if(!body)return;
    const block=make('section','reader-section '+extra);
    block.append(make('h2','',title),make('p','',body));parent.append(block);
  }
  function open(e) {
    research.classList.add('reading');reader.hidden=false;reader.innerHTML='';
    const top=make('div','reader-top');
    const back=make('button','reader-back','← Back to the reading room');
    back.addEventListener('click',()=>{research.classList.remove('reading');reader.hidden=true;reader.innerHTML='';});
    top.append(back,make('span','reader-number','THE CURIOUS MIND · READING NOTE'));
    const heading=make('header','reader-heading');
    heading.append(make('div','eyebrow',(e.sourceType||'Research note')+'  /  '+(e.status||'In archive')),make('h1','',e.title||'Untitled entry'));
    if(e.aiSynthesis)heading.append(make('p','reader-deck',e.aiSynthesis));
    const meta=make('div','reader-meta');
    (e.topics||[]).forEach(x=>meta.append(make('span','',x)));
    if(e.dateAdded)meta.append(make('span','',new Date(e.dateAdded).toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'})));
    heading.append(meta);
    const layout=make('div','reader-layout'), content=make('div','reader-main'), aside=make('aside','reader-aside');
    section(content,'Source notes',e.body);
    section(content,'Questions to think through',e.openQuestions);
    if(e.myPosition){const pos=make('section','reader-section reader-position');pos.append(make('h2','','My position'),make('p','',e.myPosition));content.append(pos);}
    if(!e.body&&!e.openQuestions&&!e.myPosition&&!e.aiSynthesis)section(content,'A note in progress','This entry has been captured. Its research notes will appear here as they are added.');
    const source=make('div','reader-aside-block');source.append(make('h3','','Original source'));
    if(e.sourceUrl){const a=make('a','','Open original ↗');a.href=e.sourceUrl;a.target='_blank';a.rel='noopener noreferrer';source.append(a);}else source.append(make('p','','No external source attached.'));
    const archive=make('div','reader-aside-block');archive.append(make('h3','','In the archive'),make('p','',e.status||'Uncategorised'));
    if(e.notionUrl){const a=make('a','','Open in Notion ↗');a.href=e.notionUrl;a.target='_blank';a.rel='noopener noreferrer';archive.append(a);}
    aside.append(source,archive);
    if(!e.myPosition){const prompt=make('div','reader-aside-block');prompt.append(make('h3','','Your perspective'),make('p','','This space is yours. Develop your position in Notion after thinking through the questions.'));aside.append(prompt);}
    layout.append(content,aside);
    const foot=make('div','reader-footer');foot.append(make('span','','A living record · Keep questioning'));
    const all=make('a','','Return to all research ↑');all.href='#research';all.addEventListener('click',()=>{research.classList.remove('reading');reader.hidden=true;reader.innerHTML='';});foot.append(all);
    reader.append(top,heading,layout,foot);reader.scrollIntoView({behavior:'smooth',block:'start'});
  }
  search.addEventListener('input',render);topic.addEventListener('change',render);status.addEventListener('change',render);
  fetch('./data/entries.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('Notion feed unavailable');return r.json();}).then(payload=>{
    entries=payload.entries||[];render();
    sync.textContent=(payload.count??entries.length)+' entries from Notion · last synced '+new Date(payload.syncedAt).toLocaleString();
  }).catch(()=>{
    render();sync.textContent='Notion archive will appear here when the next sync succeeds.';
  });
})();
