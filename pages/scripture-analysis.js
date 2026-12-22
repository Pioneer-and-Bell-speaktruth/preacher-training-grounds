/* Preacher Training Grounds - Phase 5: read-only Scripture analysis */
(() => {
  'use strict';
  const BOOKS = `Genesis|Gen;Exodus|Exod,Ex;Leviticus|Lev;Numbers|Num;Deuteronomy|Deut,Dt;Joshua|Josh;Judges|Judg;Ruth;1 Samuel|1 Sam,1Sam,I Samuel;2 Samuel|2 Sam,2Sam,II Samuel;1 Kings|1 Kgs,1Kgs,I Kings;2 Kings|2 Kgs,2Kgs,II Kings;1 Chronicles|1 Chr,1Chr,I Chronicles;2 Chronicles|2 Chr,2Chr,II Chronicles;Ezra;Nehemiah|Neh;Esther|Esth;Job;Psalms|Psalm,Ps,Psa;Proverbs|Prov,Pr;Ecclesiastes|Eccl;Song of Solomon|Song of Songs,Song,Song of Sol;Isaiah|Isa;Jeremiah|Jer;Lamentations|Lam;Ezekiel|Ezek;Daniel|Dan;Hosea|Hos;Joel;Amos;Obadiah|Obad;Jonah;Micah|Mic;Nahum|Nah;Habakkuk|Hab;Zephaniah|Zeph;Haggai|Hag;Zechariah|Zech;Malachi|Mal;Matthew|Matt,Mt;Mark|Mk;Luke|Lk;John|Jn;Acts;Romans|Rom;1 Corinthians|1 Cor,1Cor,I Corinthians;2 Corinthians|2 Cor,2Cor,II Corinthians;Galatians|Gal;Ephesians|Eph;Philippians|Phil;Colossians|Col;1 Thessalonians|1 Thess,1Thess,I Thessalonians;2 Thessalonians|2 Thess,2Thess,II Thessalonians;1 Timothy|1 Tim,1Tim,I Timothy;2 Timothy|2 Tim,2Tim,II Timothy;Titus;Philemon|Phlm;Hebrews|Heb;James|Jas;1 Peter|1 Pet,1Pet,I Peter;2 Peter|2 Pet,2Pet,II Peter;1 John|1 Jn,1Jn,I John;2 John|2 Jn,2Jn,II John;3 John|3 Jn,3Jn,III John;Jude;Revelation|Rev`.split(';').map(row => { const [name, aliases] = row.split('|'); return {name, aliases: [name, ...(aliases ? aliases.split(',') : [])]}; });
  const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const variants = BOOKS.flatMap(book => book.aliases.map(alias => ({alias, name: book.name}))).sort((a,b) => b.alias.length-a.alias.length);
  const alternation = variants.map(v => escape(v.alias).replace(/\s+/g,'\\s*')).join('|');
  // Requires chapter:verse. A book name without a passage is not counted.
  const referencePattern = new RegExp('(^|[^\\p{L}\\p{N}])(' + alternation + ')\\.?\\s+(\\d{1,3})\\s*:\\s*(\\d{1,3})(?:\\s*[-–]\\s*(?:(\\d{1,3})\\s*:\\s*)?(\\d{1,3}))?', 'giu');
  const lookup = new Map(variants.map(v => [v.alias.toLowerCase().replace(/\s+/g,''), v.name]));
  const byId = id => document.getElementById(id);
  const compare = (a,b) => a.localeCompare(b,undefined,{numeric:true,sensitivity:'base'});
  function parseReferences(text) {
    const found = new Map();
    for (const match of String(text || '').matchAll(referencePattern)) {
      const book = lookup.get(match[2].toLowerCase().replace(/\s+/g,''));
      const chapter = Number(match[3]), verse = Number(match[4]);
      const endChapter = match[5] ? Number(match[5]) : chapter;
      const endVerse = match[6] ? Number(match[6]) : verse;
      if (!book || chapter < 1 || chapter > 150 || verse < 1 || verse > 176 || endChapter < chapter || endChapter > 150 || endVerse < 1 || endVerse > 176 || (endChapter === chapter && endVerse < verse)) continue;
      const key = `${book} ${chapter}:${verse}` + (match[6] ? `-${match[5] ? endChapter + ':' : ''}${endVerse}` : '');
      found.set(key, {book, chapter, key});
    }
    return [...found.values()];
  }
  function make(tag, text, cls) { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (cls) el.className = cls; return el; }
  function addList(container, items, emptyMessage) {
    if (!items.length) { container.append(make('p',emptyMessage)); return; }
    const ul = make('ul');
    for (const text of items) ul.append(make('li',text));
    container.append(ul);
  }
  function section(parent, title) { const box = make('div',undefined,'mb-4'); box.append(make('h3',title,'h5')); parent.append(box); return box; }
  function analyze(sermons) {
    const bookMap = new Map(), passageMap = new Map(), chapterMap = new Map();
    let withReferences = 0;
    for (const sermon of sermons) {
      const refs = parseReferences([sermon.scripture,sermon.text].filter(Boolean).join('\n'));
      if (refs.length) withReferences++;
      const books = new Set(), chapters = new Set();
      for (const ref of refs) {
        books.add(ref.book); chapters.add(`${ref.book} ${ref.chapter}`);
        if (!passageMap.has(ref.key)) passageMap.set(ref.key, new Map());
        passageMap.get(ref.key).set(sermon.id, sermon.title || 'Untitled sermon');
      }
      for (const book of books) {
        if (!bookMap.has(book)) bookMap.set(book,new Map());
        bookMap.get(book).set(sermon.id,sermon.title || 'Untitled sermon');
      }
      for (const chapter of chapters) chapterMap.set(chapter,(chapterMap.get(chapter)||0)+1);
    }
    return {bookMap,passageMap,chapterMap,withReferences};
  }
  async function run() {
    const button = byId('scriptureAnalyzeButton'), status = byId('scriptureAnalysisStatus'), output = byId('scriptureAnalysisResults');
    button.disabled = true; status.textContent = 'Reading saved sermon text...'; output.replaceChildren();
    try {
      if (typeof getAllSermons !== 'function') throw new Error('Library functions are not available.');
      const sermons = await getAllSermons();
      const {bookMap,passageMap,chapterMap,withReferences} = analyze(sermons);
      output.append(make('p',`${sermons.length} sermons examined; ${withReferences} contained recognizable chapter-and-verse references.`));
      const bookSection = section(output,'Bible books referenced (number of sermons)');
      const books = [...bookMap.entries()].sort((a,b) => b[1].size-a[1].size || compare(a[0],b[0]));
      addList(bookSection,books.map(([name,ids]) => `${name}: ${ids.size}`),'No Scripture references detected.');
      const shared = section(output,'Passages appearing in multiple sermons');
      const passages = [...passageMap.entries()].filter(([,ids]) => ids.size>1).sort((a,b)=>b[1].size-a[1].size || compare(a[0],b[0]));
      for (const [reference,ids] of passages.slice(0,40)) {
        const details = make('details',undefined,'mb-2');
        details.append(make('summary',`${reference} (${ids.size} sermons)`));
        addList(details,[...ids.values()].sort(compare),''); shared.append(details);
      }
      if (!passages.length) shared.append(make('p','No exact passage references were shared by multiple sermons.'));
      const chapters = section(output,'Most referenced chapters (distinct sermons)');
      addList(chapters,[...chapterMap.entries()].sort((a,b)=>b[1]-a[1] || compare(a[0],b[0])).slice(0,20).map(([chapter,count])=>`${chapter}: ${count}`),'No chapters found.');
      const missing = section(output,'Books not detected in this library');
      addList(missing,BOOKS.filter(b=>!bookMap.has(b.name)).map(b=>b.name),'All 66 books have at least one detected reference.');
      const folders = section(output,'Browse sermons by Bible book');
      for (const [name,ids] of [...bookMap.entries()].sort((a,b)=>compare(a[0],b[0]))) {
        const details = make('details',undefined,'mb-2'); details.append(make('summary',`${name} (${ids.size})`));
        addList(details,[...ids.values()].sort(compare),''); folders.append(details);
      }
      output.append(make('p','This is a read-only keyword/reference scan. It counts distinct sermons, not mentions. It may miss abbreviated, incomplete, or OCR-unreadable references; ranges are treated as written rather than expanded. Verify results against the original sermons.','small-note'));
      status.textContent = 'Scripture analysis complete.';
    } catch (error) { console.error(error); status.textContent = 'Analysis failed: ' + error.message; }
    finally { button.disabled = false; }
  }
  const panel = make('section',undefined,'card bg-secondary text-light library-card');
  panel.id = 'scriptureAnalysis';
  const body = make('div',undefined,'card-body');
  body.append(make('h2','Scripture Reference Analysis','h4'),make('p','Find Bible books, chapters, and passages used throughout your saved sermons.'));
  const button = make('button','Analyze Scripture References','btn btn-primary mb-3'); button.id = 'scriptureAnalyzeButton'; button.type = 'button';
  const status = make('p','Ready to analyze Scripture references.','small-note'); status.id = 'scriptureAnalysisStatus'; status.setAttribute('role','status');
  const results = make('div'); results.id = 'scriptureAnalysisResults';
  body.append(button,status,results); panel.append(body);
  const after = byId('sermonAnalysis') || byId('searchInput')?.closest('section');
  if (after) after.insertAdjacentElement('afterend',panel); else document.querySelector('main')?.append(panel);
  button.addEventListener('click',run);
})();
