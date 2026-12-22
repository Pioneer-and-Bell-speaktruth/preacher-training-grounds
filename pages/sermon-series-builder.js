/* PTG Phase 7.1: local-first Sermon Series Builder */
(() => {
'use strict';
const KEY='ptg-sermon-series-v1';
const $=id=>document.getElementById(id);
const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const statuses=['Not Started','In Progress','Ready for Review','Completed'];
const read=()=>{try{const x=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(x)?x:[];}catch{return [];}};
let series=read(), selectedId=null, librarySermons=[];
const getDrafts=()=>{try{const d=JSON.parse(localStorage.getItem('ptg-studio-research-drafts-v1')||'[]');return Array.isArray(d)?d:[];}catch{return [];}};
function getLibrary(){return new Promise(resolve=>{
  if(!window.indexedDB)return resolve([]);
  const request=indexedDB.open('PreacherTrainingGroundsLibrary',1);
  request.onerror=()=>resolve([]);
  request.onupgradeneeded=()=>{request.transaction.abort();};
  request.onsuccess=()=>{const db=request.result;
    if(!db.objectStoreNames.contains('sermons')){db.close();return resolve([]);}
    const tx=db.transaction('sermons','readonly');const get=tx.objectStore('sermons').getAll();
    get.onsuccess=()=>{db.close();resolve((get.result||[]).map(({id,title,scripture,categories})=>({id,title,scripture,categories})));};
    get.onerror=()=>{db.close();resolve([]);};
  };
});}
const selectLink=(label,items,current,onChange)=>{
 const group=make('div',undefined,'mb-3');group.append(make('label',label,'form-label'));
 const sel=make('select',undefined,'form-select');
 const none=make('option','None linked');none.value='';sel.append(none);
 items.sort((a,b)=>String(a.title||'').localeCompare(String(b.title||''))).forEach(item=>{
  const o=make('option',item.title||'Untitled');o.value=item.id;sel.append(o);
 });
 sel.value=items.some(item=>item.id===current)?current:'';
 sel.addEventListener('change',()=>onChange(sel.value));group.append(sel);return group;
};
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(series));return true;}catch(e){alert('Unable to save series: '+e.message);return false;}};
const selected=()=>series.find(s=>s.id===selectedId);
const stamp=()=>new Date().toISOString();
const touch=s=>{s.updated=stamp();persist();render();};
const textInput=(label,value,fn,multi=false)=>{const group=make('div',undefined,'mb-3');const caption=make('label',label,'form-label');const field=make(multi?'textarea':'input',undefined,'form-control');field.value=value||'';if(multi)field.rows=3;field.addEventListener('change',()=>fn(field.value.trim()));group.append(caption,field);return group;};
const button=(text,cls,fn)=>{const b=make('button',text,'btn btn-sm '+cls);b.type='button';b.addEventListener('click',fn);return b;};
function renderList(){const box=$('seriesList');box.replaceChildren();
 if(!series.length){box.append(make('p','No sermon series yet. Click Create New Series.'));return;}
 for(const s of [...series].sort((a,b)=>String(b.updated).localeCompare(String(a.updated)))){
  const count=(s.lessons||[]).filter(l=>l.status==='Completed').length;
  const row=make('div',undefined,'card bg-dark text-light p-3 mb-2');
  row.append(make('h3',s.title||'Untitled Series','h6'),make('p',`${count} of ${(s.lessons||[]).length} lessons completed`,'small-note'));
  row.append(button('Open Series','btn-primary',()=>{selectedId=s.id;render();}));box.append(row);
 }
}
function renderEditor(){const box=$('seriesEditor');box.replaceChildren();const s=selected();
 if(!s){box.append(make('p','Choose a series to begin editing.'));return;}
 box.append(make('h2','Edit Sermon Series','h4'));
 box.append(textInput('Series Title',s.title,v=>{if(!v)return alert('Series title required.');s.title=v;touch(s);}));
 box.append(textInput('Biblical Theme',s.theme,v=>{s.theme=v;touch(s);}));
 box.append(textInput('Primary Scripture',s.scripture,v=>{s.scripture=v;touch(s);}));
 box.append(textInput('Description',s.description,v=>{s.description=v;touch(s);},true));
 const toolbar=make('div',undefined,'d-flex flex-wrap gap-2 mb-3');
 toolbar.append(button('Add Lesson','btn-success',()=>{
  const title=prompt('Lesson title:');if(title===null||!title.trim())return;
  s.lessons.push({id:crypto.randomUUID(),title:title.trim(),scripture:'',notes:'',status:'Not Started'});touch(s);
 }));
 toolbar.append(button('Duplicate Series','btn-outline-light',()=>{
  const copy=structuredClone(s);copy.id=crypto.randomUUID();copy.title+=' (Copy)';copy.updated=stamp();copy.lessons.forEach(l=>l.id=crypto.randomUUID());series.push(copy);if(persist()){selectedId=copy.id;render();}
 }));
 toolbar.append(button('Delete Series','btn-danger',()=>{
  if(!confirm(`Delete series "${s.title}" and its lesson plan?`))return;
  series=series.filter(x=>x.id!==s.id);selectedId=null;persist();render();
 }));box.append(toolbar);
 const lessons=make('div');box.append(lessons);
 s.lessons.forEach((lesson,i)=>{
  const card=make('div',undefined,'card bg-dark text-light p-3 mb-3');
  card.dataset.lessonId=String(lesson.id);
  card.append(make('h3',`Lesson ${i+1}: ${lesson.title}`,'h5'));
  card.append(textInput('Lesson Title',lesson.title,v=>{if(!v)return;lesson.title=v;touch(s);}));
  card.append(textInput('Scripture',lesson.scripture,v=>{lesson.scripture=v;touch(s);}));
  card.append(textInput('Lesson Notes',lesson.notes,v=>{lesson.notes=v;touch(s);},true));
  const statusGroup=make('div',undefined,'mb-3');statusGroup.append(make('label','Development Status','form-label'));
  const status=make('select',undefined,'form-select');statuses.forEach(v=>{const o=make('option',v);o.value=v;status.append(o);});status.value=statuses.includes(lesson.status)?lesson.status:statuses[0];
  status.addEventListener('change',()=>{lesson.status=status.value;touch(s);});statusGroup.append(status);card.append(statusGroup);
  const actions=make('div',undefined,'d-flex flex-wrap gap-2');
  actions.append(button('Move Up','btn-outline-light',()=>{if(i===0)return;[s.lessons[i-1],s.lessons[i]]=[s.lessons[i],s.lessons[i-1]];touch(s);}));
  actions.append(button('Move Down','btn-outline-light',()=>{if(i===s.lessons.length-1)return;[s.lessons[i+1],s.lessons[i]]=[s.lessons[i],s.lessons[i+1]];touch(s);}));
  actions.append(button('Remove Lesson','btn-outline-danger',()=>{if(!confirm(`Remove lesson "${lesson.title}"?`))return;s.lessons.splice(i,1);touch(s);}));
  const draftItems=getDrafts();
  card.append(selectLink('Connect Existing Sermon from My Sermon Library',librarySermons,lesson.linkedSermonId||'',id=>{lesson.linkedSermonId=id;touch(s);}));
  card.append(selectLink('Connect Saved Sermon Draft',draftItems,lesson.linkedDraftId||'',id=>{lesson.linkedDraftId=id;touch(s);}));
  const linked=librarySermons.find(x=>x.id===lesson.linkedSermonId);
  if(linked)card.append(make('p',`Linked sermon: ${linked.title}${linked.scripture?' | '+linked.scripture:''}`,'small-note'));
  const draft=draftItems.find(x=>x.id===lesson.linkedDraftId);
  if(draft)card.append(make('p',`Linked draft: ${draft.title||'Untitled'}`,'small-note'));
  actions.append(button('Open Linked Draft','btn-info',()=>{
    if(!draft)return alert('Select a saved draft first.');
    sessionStorage.setItem('ptg-open-draft-id-v1',draft.id);
    window.location.href='develop-suggested-sermon.html';
  }));
  actions.append(button('Develop New Lesson Draft','btn-success',()=>{
    if(!confirm('Open this lesson as a new research starter? Save any unsaved work on other pages first.'))return;
    const payload={version:1,title:lesson.title,category:s.theme||s.title,scriptures:lesson.scripture?[lesson.scripture]:[],angle:lesson.notes||s.description||''};
    sessionStorage.removeItem('ptg-open-draft-id-v1');
    sessionStorage.setItem('ptg-studio-topic-handoff-v1',JSON.stringify(payload));
    window.location.href='develop-suggested-sermon.html';
  }));
  card.append(actions);lessons.append(card);
 });
 box.append(make('p','Changes are saved when you leave a text field or change a selection. Draft development and library connections will be added in Phase 7.2.','small-note'));
}
function render(){renderList();renderEditor();}
$('createSeries').addEventListener('click',()=>{
 const title=prompt('New sermon series title:');if(title===null||!title.trim())return;
 const s={id:crypto.randomUUID(),title:title.trim(),theme:'',scripture:'',description:'',lessons:[],updated:stamp()};series.push(s);if(persist()){selectedId=s.id;render();}
});
let targetLessonId=null;
try{
 const raw=sessionStorage.getItem('ptg-open-series-lesson-v1');
 if(raw){sessionStorage.removeItem('ptg-open-series-lesson-v1');const target=JSON.parse(raw);
  const match=series.find(s=>String(s.id)===String(target.seriesId)&&(s.lessons||[]).some(l=>String(l.id)===String(target.lessonId)));
  if(match){selectedId=match.id;targetLessonId=String(target.lessonId);}
 }
}catch(e){console.warn('Series lesson handoff unavailable',e);}
render();
getLibrary().then(items=>{librarySermons=items;render();
 if(targetLessonId){const el=[...document.querySelectorAll('[data-lesson-id]')].find(x=>x.dataset.lessonId===targetLessonId);
  if(el){el.style.outline='3px solid #17a2b8';el.scrollIntoView({behavior:'smooth',block:'center'});}
 }
});
})();
