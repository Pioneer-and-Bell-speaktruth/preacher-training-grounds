/* PTG Phase 6: local, read-only sermon topic and title suggestions */
(() => {
  'use strict';
  const IDEAS = [
    {category:'The Church', title:'The Work of the New Testament Church', scriptures:['Ephesians 4:11-16','1 Timothy 3:15'], terms:['church','congregation','body of christ'], angle:'Explore the responsibilities and work of the church.'},
    {category:'Salvation', title:'What Must I Do to Be Saved?', scriptures:['Acts 2:37-38','Acts 16:30-33'], terms:['salvation','saved','forgiveness'], angle:'Study the responses to the gospel recorded in Acts.'},
    {category:'Baptism', title:'Buried With Christ in Baptism', scriptures:['Romans 6:3-4','Colossians 2:12'], terms:['baptism','baptized'], angle:'Examine the relationship between baptism, Christ’s death, and new life.'},
    {category:'Faith and Trust', title:'Faith That Obeys God', scriptures:['Hebrews 11:8','James 2:17-26'], terms:['faith','trust','believe'], angle:'Study how Scripture connects faith with obedience.'},
    {category:'Repentance', title:'The Meaning of Biblical Repentance', scriptures:['Acts 3:19','2 Corinthians 7:10'], terms:['repentance','repent'], angle:'Distinguish repentance from regret through a study of Scripture.'},
    {category:'Prayer', title:'Learning to Pray According to God’s Will', scriptures:['1 John 5:14-15','Philippians 4:6-7'], terms:['prayer','pray'], angle:'Examine biblical instruction and examples concerning prayer.'},
    {category:'Worship', title:'Worship in Spirit and in Truth', scriptures:['John 4:23-24','Colossians 3:16-17'], terms:['worship','singing'], angle:'Study what Scripture teaches about acceptable worship.'},
    {category:'Christian Living', title:'Walking Worthy of Our Calling', scriptures:['Ephesians 4:1-3','Colossians 1:10'], terms:['christian living','holiness','righteousness'], angle:'Consider practical responsibilities of daily Christian conduct.'},
    {category:'God’s Authority', title:'By What Authority?', scriptures:['Colossians 3:17','Matthew 28:18'], terms:['authority','commandment','obedience'], angle:'Examine why authority matters in Christian teaching and practice.'},
    {category:'The Gospel', title:'The Gospel We Must Preach', scriptures:['1 Corinthians 15:1-4','Romans 1:16'], terms:['gospel','good news'], angle:'Study the message and power of the gospel.'},
    {category:'Evangelism', title:'Teaching Others the Way of Salvation', scriptures:['Matthew 28:19-20','Acts 8:30-35'], terms:['evangelism','preaching','great commission'], angle:'Examine biblical examples of sharing the gospel.'},
    {category:'Heaven and Judgment', title:'Preparing for the Day of Judgment', scriptures:['2 Corinthians 5:10','Acts 17:30-31'], terms:['heaven','judgment','eternal life'], angle:'Study accountability and the hope of eternal life.'},
    {category:'Spiritual Warfare', title:'Standing Against Temptation', scriptures:['Ephesians 6:10-18','1 Corinthians 10:13'], terms:['temptation','spiritual warfare','devil'], angle:'Study the spiritual resources God provides.'},
    {category:'Biblical Truth', title:'Testing Every Teaching by Scripture', scriptures:['Acts 17:11','1 Thessalonians 5:21'], terms:['truth','sound doctrine','false teaching'], angle:'Explore careful examination of religious teaching.'},
    {category:'Christian Faithfulness', title:'Remaining Faithful Through Trials', scriptures:['James 1:2-4','Revelation 2:10'], terms:['faithfulness','steadfast','perseverance'], angle:'Study endurance and faithfulness in difficult circumstances.'}
  ];
  const STORAGE_KEY = 'ptg-topic-choices-v2';
  function readChoices() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {saved:[],rejected:[]}; }
    catch { return {saved:[],rejected:[]}; }
  }
  let choices = readChoices();
  if (!Array.isArray(choices.saved)) choices.saved = [];
  if (!Array.isArray(choices.rejected)) choices.rejected = [];
  const persist = () => { try { localStorage.setItem(STORAGE_KEY,JSON.stringify(choices)); } catch(e) { alert('Unable to save preferences in this browser: '+e.message); } };
  const $id = id => document.getElementById(id);
  const norm = v => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const tokens = v => new Set(norm(v).split(' ').filter(w => w.length > 3));
  const overlap = (a,b) => { const aa=tokens(a), bb=tokens(b); return [...aa].filter(x=>bb.has(x)).length; };
  const el = (tag,text,cls) => {const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
  function evaluate(sermons) {
    return IDEAS.map(idea => {
      const related = sermons.map(s => {
        const categories = Array.isArray(s.categories) ? s.categories : [];
        const metadata = [s.title,s.theme,s.keywords,s.scripture].join(' ');
        const categoryMatch = categories.some(c=>norm(c)===norm(idea.category));
        const titleSimilarity = overlap(s.title,idea.title);
        const termMatch = idea.terms.some(t=>norm(metadata).includes(norm(t)));
        const scriptureMatch = idea.scriptures.some(ref=>norm(s.scripture).includes(norm(ref)));
        const score = (categoryMatch?4:0) + (titleSimilarity>=2?4:titleSimilarity) + (termMatch?2:0) + (scriptureMatch?2:0);
        return {title:s.title || 'Untitled sermon', score, titleSimilarity};
      }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
      const strong = related.filter(x=>x.score>=5);
      const titleMatch = related.some(x=>norm(x.title)===norm(idea.title) || x.titleSimilarity>=3);
      const status = titleMatch ? 'Possible overlap: review before using' : strong.length ? 'Related study or expansion' : 'Less represented in current metadata';
      return {...idea, related:related.slice(0,4), strongCount:strong.length, status, titleMatch};
    }).sort((a,b)=>Number(a.titleMatch)-Number(b.titleMatch) || a.strongCount-b.strongCount || a.title.localeCompare(b.title));
  }
  function researchText(idea) {
    return `Title: ${idea.title}\nSubject: ${idea.category}\nPassages for verification: ${idea.scriptures.join('; ')}\nResearch direction: ${idea.angle}\nStatus: ${idea.status}\nRelated sermons: ${idea.related.map(s=>s.title).join('; ') || 'None detected'}\n\nReview all passages and conclusions before developing the sermon.`;
  }
  function downloadText(idea) {
    const blob = new Blob([researchText(idea)],{type:'text/plain;charset=utf-8'});
    const url=URL.createObjectURL(blob), link=document.createElement('a');
    link.href=url;link.download='sermon-research-starter.txt';document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
  }
  function renderCard(idea) {
    const card=el('article',undefined,'card bg-dark text-light p-3 mb-3');
    card.append(el('h3',idea.title,'h5'),el('p',`Subject: ${idea.category} | ${idea.status}`,'small-note'),el('p',idea.angle),el('p','Suggested passages to study: '+idea.scriptures.join('; ')));
    const why=idea.strongCount ? `${idea.strongCount} sermon(s) have a strong metadata connection to this suggestion.` : 'No strong metadata connection was detected in this library.';
    card.append(el('p','Why suggested: '+why));
    if(idea.related.length){
      const details=el('details');details.append(el('summary','Related existing sermons to review'));
      const ul=el('ul');idea.related.forEach(s=>ul.append(el('li',s.title)));details.append(ul);card.append(details);
    }
    const copy=el('button','Copy Research Starter','btn btn-outline-light btn-sm');copy.type='button';
    copy.addEventListener('click',async()=>{
      const text=researchText(idea);
      try {await navigator.clipboard.writeText(text);copy.textContent='Copied!';}catch{window.prompt('Copy this research starter:',text);}
    });card.append(copy);
    const save=el('button',choices.saved.includes(idea.title)?'Remove Saved':'Save Topic','btn btn-success btn-sm ms-2');
    save.type='button';save.onclick=()=>{
      if(choices.saved.includes(idea.title)) choices.saved=choices.saved.filter(x=>x!==idea.title);
      else {choices.saved.push(idea.title);choices.rejected=choices.rejected.filter(x=>x!==idea.title);}
      persist();run();
    };
    const reject=el('button','Dismiss','btn btn-outline-warning btn-sm ms-2');reject.type='button';
    reject.onclick=()=>{choices.rejected=[...new Set([...choices.rejected,idea.title])];choices.saved=choices.saved.filter(x=>x!==idea.title);persist();run();};
    const download=el('button','Download Research Starter','btn btn-info btn-sm ms-2');download.type='button';download.onclick=()=>downloadText(idea);
    const develop=el('button','Develop Sermon in Studio','btn btn-primary btn-sm ms-2');develop.type='button';
    develop.onclick=()=>{
      const payload={version:1,title:idea.title,category:idea.category,scriptures:idea.scriptures,angle:idea.angle};
      try {
        sessionStorage.setItem('ptg-studio-topic-handoff-v1',JSON.stringify(payload));
        window.location.href='develop-suggested-sermon.html';
      } catch(error) { alert('Unable to transfer this topic: '+error.message); }
    };
    card.append(save,reject,download,develop);return card;
  }
  async function run() {
    const button=$id('topicGenerateButton'),status=$id('topicGenerateStatus'),results=$id('topicGenerateResults');
    button.disabled=true;results.replaceChildren();status.textContent='Reviewing your sermon library...';
    try {
      if(typeof getAllSermons!=='function')throw new Error('Sermon library is not ready.');
      const sermons=await getAllSermons();
      const mode=$id('topicMode').value;
      let ideas=evaluate(sermons);
      if(mode==='new')ideas=ideas.filter(x=>!x.titleMatch && x.strongCount===0);
      if(mode==='related')ideas=ideas.filter(x=>x.strongCount>0 && !x.titleMatch);
      if(mode==='review')ideas=ideas.filter(x=>x.titleMatch);
      if(mode==='saved')ideas=ideas.filter(x=>choices.saved.includes(x.title));
      if(mode==='dismissed')ideas=ideas.filter(x=>choices.rejected.includes(x.title));
      else ideas=ideas.filter(x=>!choices.rejected.includes(x.title));
      const query=norm($id('topicQuery').value);
      if(query) ideas=ideas.filter(x=>norm([x.title,x.category,x.angle,...x.scriptures].join(' ')).includes(query));
      const limit=Number($id('topicLimit').value);
      ideas=ideas.slice(0,limit);
      if(!sermons.length)results.append(el('p','Your library is empty. These are general research starters, not personalized recommendations.'));
      if(!ideas.length)results.append(el('p','No suggestions matched this filter. Try All Suggestions.'));
      ideas.forEach(idea=>results.append(renderCard(idea)));
      results.append(el('p','Suggestions are based on a fixed local study-topic catalog and sermon metadata. They are not AI interpretations, do not prove a subject was never preached, and are not saved or published automatically.','small-note'));
      status.textContent=`Reviewed ${sermons.length} sermons; showing ${ideas.length} suggestion(s).`;
    } catch(error) {console.error(error);status.textContent='Unable to generate suggestions: '+error.message;}
    finally {button.disabled=false;}
  }
  const section=el('section',undefined,'card bg-secondary text-light library-card');section.id='sermonTopicGenerator';
  const body=el('div',undefined,'card-body');body.append(el('h2','Phase 6: Sermon Topic and Title Generator','h4'),el('p','Discover research starters based on your existing sermon categories and metadata. No AI account or subscription required.'));
  const controls=el('div',undefined,'d-flex flex-wrap gap-2 mb-3');
  const mode=el('select',undefined,'form-select');mode.id='topicMode';mode.style.maxWidth='320px';
  [['all','All Suggestions'],['new','Less Represented Topics'],['related','Related or Expanded Studies'],['review','Possible Overlaps'],['saved','Saved Topics'],['dismissed','Dismissed Topics']].forEach(([value,label])=>{const o=el('option',label);o.value=value;mode.append(o);});
  const limit=el('select',undefined,'form-select');limit.id='topicLimit';limit.style.maxWidth='140px';
  [5,10,15].forEach(n=>{const o=el('option',`Show ${n}`);o.value=n;limit.append(o);});
  const button=el('button','Suggest Sermon Topics','btn btn-primary');button.id='topicGenerateButton';button.type='button';
  const query=el('input',undefined,'form-control');query.type='search';query.id='topicQuery';query.placeholder='Filter by subject, title, or Scripture';query.style.maxWidth='320px';
  controls.append(mode,limit,query,button);body.append(controls);
  const status=el('p','Ready to suggest sermon topics.','small-note');status.id='topicGenerateStatus';status.setAttribute('role','status');
  const results=el('div');results.id='topicGenerateResults';body.append(status,results);section.append(body);
  const anchor=$id('scriptureAnalysis') || $id('sermonAnalysis') || $id('searchInput')?.closest('section');
  if(anchor)anchor.insertAdjacentElement('afterend',section);else document.querySelector('main')?.append(section);
  button.addEventListener('click',run);
})();
