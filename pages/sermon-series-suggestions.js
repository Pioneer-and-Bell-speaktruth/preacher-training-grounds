/* PTG Phase 7.3: read-only local analysis, manual series approval */
(() => {
 'use strict';
 const SERIES_KEY='ptg-sermon-series-v1';
 const TOPICS=[
  {title:'The New Testament Church',theme:'The Church',description:'A study of the church revealed in the New Testament.',lessons:[['The Establishment of the Church','Acts 2:41-47'],['Christ and His Church','Ephesians 1:22-23'],['The Organization of the Church','Philippians 1:1'],['The Worship of the Church','John 4:23-24'],['The Work of the Church','Ephesians 4:11-16'],['The Unity of the Church','Ephesians 4:1-6']],terms:['church','congregation','body of christ','worship']},
  {title:'Responding to the Gospel',theme:'Salvation',description:'A study of responses to the gospel in the New Testament.',lessons:[['The Gospel of Jesus Christ','1 Corinthians 15:1-4'],['Hearing the Word','Romans 10:17'],['Faith and Obedience','Hebrews 11:8'],['Repentance Toward God','Acts 17:30'],['Confessing Christ','Romans 10:9-10'],['Baptism Into Christ','Galatians 3:26-27']],terms:['salvation','gospel','baptism','repentance','faith']},
  {title:'Growing in Christian Faithfulness',theme:'Christian Living',description:'Practical studies in living faithfully before God.',lessons:[['Growing in Faith','2 Peter 1:5-8'],['Learning to Pray','Philippians 4:6-7'],['Overcoming Temptation','1 Corinthians 10:13'],['Serving One Another','Galatians 5:13'],['Enduring Trials','James 1:2-4']],terms:['faithfulness','prayer','christian living','temptation','faith']},
  {title:'Respecting the Authority of Scripture',theme:'Biblical Truth',description:'A study of Christ’s authority and the importance of Scripture.',lessons:[['The Authority of Christ','Matthew 28:18'],['Speaking as the Oracles of God','1 Peter 4:11'],['Doing All in His Name','Colossians 3:17'],['Testing What We Hear','Acts 17:11'],['Continuing in Sound Doctrine','2 Timothy 4:2-4']],terms:['authority','truth','scripture','doctrine','commandment']}
 ];
 const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const normalize=v=>String(v||'').toLowerCase();
 const getLibrary=()=>new Promise(resolve=>{
  if(!indexedDB)return resolve([]);
  const request=indexedDB.open('PreacherTrainingGroundsLibrary',1);
  request.onupgradeneeded=()=>request.transaction.abort();
  request.onerror=()=>resolve([]);
  request.onsuccess=()=>{const db=request.result;if(!db.objectStoreNames.contains('sermons')){db.close();return resolve([]);}
   const req=db.transaction('sermons','readonly').objectStore('sermons').getAll();
   req.onsuccess=()=>{db.close();resolve((req.result||[]).map(s=>({title:s.title||'',scripture:s.scripture||'',theme:s.theme||'',categories:s.categories||[],keywords:s.keywords||''})));};
   req.onerror=()=>{db.close();resolve([]);};
  };
 });
 const panel=make('section',undefined,'card bg-secondary text-light p-3 mb-4');panel.id='ptgSeriesSuggestions';
 panel.append(make('h2','Suggested Sermon Series','h4'),make('p','Review possible series based on your library metadata. Suggestions are research starters, not doctrinal conclusions. Nothing is saved without your approval.'));
 const button=make('button','Analyze My Library for Series','btn btn-primary mb-3');button.type='button';panel.append(button);
 const status=make('p','Ready to analyze.','small-note');status.setAttribute('role','status');panel.append(status);
 const results=make('div');panel.append(results);
 const main=document.querySelector('main');const grid=main?.querySelector('.row');if(grid)grid.insertAdjacentElement('beforebegin',panel);else main?.prepend(panel);
 button.addEventListener('click',async()=>{
  button.disabled=true;results.replaceChildren();status.textContent='Reviewing sermon metadata...';
  try{
   const sermons=await getLibrary();
   const series=JSON.parse(localStorage.getItem(SERIES_KEY)||'[]');
   if(!Array.isArray(series))throw Error('Series storage has an unexpected format.');
   const suggestions=TOPICS.map(topic=>{
    const matches=sermons.filter(s=>{
     const text=normalize([s.title,s.scripture,s.theme,s.keywords,...(Array.isArray(s.categories)?s.categories:[])].join(' '));
     return topic.terms.some(term=>text.includes(term));
    });
    return {...topic,matches};
   }).sort((a,b)=>b.matches.length-a.matches.length);
   results.append(make('p',`${sermons.length} sermons reviewed. Suggestions are ranked by metadata matches; matching does not establish the sermon’s complete subject.`,'small-note'));
   for(const idea of suggestions){
    const card=make('article',undefined,'card bg-dark text-light p-3 mb-3');
    card.append(make('h3',idea.title,'h5'),make('p',idea.description));
    card.append(make('p',`${idea.matches.length} existing sermon(s) have related titles or metadata.`,'small-note'));
    const list=make('ol');for(const [title,ref] of idea.lessons)list.append(make('li',`${title} (${ref})`));card.append(list);
    if(idea.matches.length){const details=make('details');details.append(make('summary','Review related sermons'));const ul=make('ul');for(const s of idea.matches.slice(0,15))ul.append(make('li',s.title));details.append(ul);card.append(details);}
    const accept=make('button','Add This Series to My Planner','btn btn-success btn-sm');accept.type='button';
    if(series.some(s=>normalize(s.title)===normalize(idea.title))){accept.disabled=true;accept.textContent='Series title already exists';}
    accept.addEventListener('click',()=>{
     if(!confirm(`Create series "${idea.title}" with ${idea.lessons.length} lessons?`))return;
     try{
      const current=JSON.parse(localStorage.getItem(SERIES_KEY)||'[]');if(!Array.isArray(current))throw Error('Invalid series storage.');
      if(current.some(s=>normalize(s.title)===normalize(idea.title))){alert('A series with this title already exists.');return;}
      const created={id:crypto.randomUUID(),title:idea.title,theme:idea.theme,scripture:idea.lessons[0][1],description:idea.description,updated:new Date().toISOString(),lessons:idea.lessons.map(([title,scripture])=>({id:crypto.randomUUID(),title,scripture,notes:'',status:'Not Started'}))};
      current.push(created);localStorage.setItem(SERIES_KEY,JSON.stringify(current));
      status.textContent='Series saved. Reloading the planner...';location.reload();
     }catch(e){alert('Could not save series: '+e.message);}
    });card.append(accept);results.append(card);
   }
   status.textContent='Analysis complete. Review and approve any series you wish to add.';
  }catch(e){status.textContent='Analysis failed: '+e.message;console.error(e);}
  finally{button.disabled=false;}
 });
})();
