/* PTG Preaching Calendar v1: local planning only; Django connection is future work */
(() => {
 'use strict';
 const KEY='ptg-preaching-calendar-v1';
 const $=id=>document.getElementById(id);
 const make=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
 const read=(key,fallback=[])=>{try{const x=JSON.parse(localStorage.getItem(key)||'null');return Array.isArray(x)?x:fallback;}catch{return fallback;}};
 let entries=read(KEY), month=new Date();month.setDate(1);
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(entries));return true;}catch(e){alert('Calendar save failed: '+e.message);return false;}};
 const series=()=>read('ptg-sermon-series-v1');
 const drafts=()=>read('ptg-studio-research-drafts-v1');
 let libraryItems=[];
 const iso=(y,m,d)=>`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
 const dateLabel=value=>{const [y,m,d]=value.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric'});};
 const cmp=(a,b)=>a.date.localeCompare(b.date)||a.service.localeCompare(b.service);
 const services=['Sunday Morning','Sunday Evening','Wednesday Evening','Other'];
 const statuses=['Not Started','In Progress','Ready for Review','Ready to Preach','Completed'];
 const names=['Chris Thompson','Earl Reed','Joseph King','Luke Lewis','Patrick King'];
 const ownerWrap=make('div',undefined,'mb-3');
 const ownerLabel=make('label','Preacher for This Plan','form-label');ownerLabel.htmlFor='calOwner';
 const ownerSelect=make('select',undefined,'form-select');ownerSelect.id='calOwner';
 ownerSelect.append(make('option','Unassigned (existing or shared plan)'));ownerSelect.options[0].value='';
 names.forEach(n=>{const o=make('option',n);o.value=n;ownerSelect.append(o);});
 ownerWrap.append(ownerLabel,ownerSelect);
 $('calService').closest('.mb-3').after(ownerWrap);
 const chosen=()=>{const n=$('ptgPreacher')?.value||'';return names.includes(n)?n:'';};

 function fill(select,values){select.replaceChildren();values.forEach(([value,label])=>{const o=make('option',label);o.value=value;select.append(o);});}
 function updateLinks(){const choices=[['','No sermon selected']];
  drafts().forEach(d=>choices.push([`draft:${d.id}`,`Draft: ${d.title||'Untitled'}`]));
  series().forEach(s=>{(s.lessons||[]).forEach(l=>choices.push([`series:${s.id}:${l.id}`,`Series: ${s.title} / ${l.title}`]));});
  const old=$('calLinked').value;fill($('calLinked'),choices);if(choices.some(c=>c[0]===old))$('calLinked').value=old;
 }
 function render(){
  const y=month.getFullYear(),m=month.getMonth();$('monthLabel').textContent=month.toLocaleDateString(undefined,{month:'long',year:'numeric'});
  const grid=$('calendarGrid');grid.replaceChildren();
  ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(name=>grid.append(make('div',name,'cal-weekday')));
  const offset=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate();
  for(let i=0;i<offset;i++)grid.append(make('div','', 'cal-empty'));
  for(let d=1;d<=days;d++){
   const date=iso(y,m,d),cell=make('div',undefined,'cal-day');
   const header=make('button',String(d),'cal-day-button');header.type='button';header.title='Plan a sermon for '+date;
   header.addEventListener('click',()=>{$('calDate').value=date;$('calTitle').focus();});cell.append(header);
   for(const item of entries.filter(e=>e.date===date && (!chosen() || !e.preacher || e.preacher===chosen())).sort(cmp)){
    const entry=make('button',`${item.service}: ${item.title||'Untitled'}`,'cal-entry');entry.type='button';entry.title='Edit this plan';entry.addEventListener('click',()=>load(item.id));cell.append(entry);
   }grid.append(cell);
  }
  const list=$('upcomingList');list.replaceChildren();const today=new Date().toISOString().slice(0,10);
  const upcoming=[...entries].filter(e=>e.date>=today && (!chosen() || !e.preacher || e.preacher===chosen())).sort(cmp).slice(0,20);
  if(!upcoming.length)list.append(make('p','No upcoming preaching plans.'));
  upcoming.forEach(e=>{const row=make('div',undefined,'card bg-dark text-light p-2 mb-2');row.append(make('strong',`${dateLabel(e.date)} | ${e.service}`),make('p',`${e.title||'Untitled'} | ${e.status}`,'mb-1'));const b=make('button','Edit','btn btn-outline-light btn-sm');b.type='button';b.addEventListener('click',()=>load(e.id));row.append(b);list.append(row);});
 }
 function load(id){const e=entries.find(x=>x.id===id);if(!e)return;
  $('calOwner').value=e.preacher||''; $('calId').value=e.id;$('calDate').value=e.date;$('calService').value=e.service;$('calTitle').value=e.title;$('calStatus').value=e.status;$('calNotes').value=e.notes||'';
  updateLinks();$('calLinked').value=e.linked||'';$('calDelete').hidden=false;$('calForm').scrollIntoView({behavior:'smooth'});
 }
 function clear(){ $('calForm').reset();$('calOwner').value=chosen();$('calId').value='';$('calDelete').hidden=true;updateLinks(); }
 $('calForm').addEventListener('submit',event=>{
  event.preventDefault();const date=$('calDate').value,title=$('calTitle').value.trim();if(!date||!title)return alert('Date and sermon title are required.');
  const id=$('calId').value||crypto.randomUUID();const e={id,date,preacher:$('calOwner').value,service:$('calService').value,title,status:$('calStatus').value,notes:$('calNotes').value.trim(),linked:$('calLinked').value};
  const i=entries.findIndex(x=>x.id===id);if(i>=0)entries[i]=e;else entries.push(e);
  if(save()){month=new Date(Number(date.slice(0,4)),Number(date.slice(5,7))-1,1);clear();render();$('calMessage').textContent='Preaching plan saved locally.';}
 });
 $('calDelete').addEventListener('click',()=>{const id=$('calId').value;if(!id||!confirm('Delete this preaching plan?'))return;entries=entries.filter(e=>e.id!==id);if(save()){clear();render();}});
 $('calClear').addEventListener('click',clear);
 $('prevMonth').addEventListener('click',()=>{month.setMonth(month.getMonth()-1);render();});
 $('nextMonth').addEventListener('click',()=>{month.setMonth(month.getMonth()+1);render();});
 $('todayMonth').addEventListener('click',()=>{month=new Date();month.setDate(1);render();});
 $('calLinked').addEventListener('focus',updateLinks);
 document.addEventListener('ptg-preacher-changed',()=>{clear();render();});
 clear();render();
 // Read only: retrieve library titles and IDs from the existing IndexedDB store.
 function refreshLibrary(){
  if(!window.indexedDB)return;
  const req=indexedDB.open('PreacherTrainingGroundsLibrary',1);
  req.onupgradeneeded=()=>req.transaction.abort();
  req.onerror=()=>console.warn('Library lookup unavailable');
  req.onsuccess=()=>{
   const db=req.result;if(!db.objectStoreNames.contains('sermons')){db.close();return;}
   const tx=db.transaction('sermons','readonly');const q=tx.objectStore('sermons').getAll();
   q.onsuccess=()=>{
    libraryItems=(q.result||[]).map(x=>({id:x.id,title:x.title}));
    const selected=$('calLinked').value;
    updateLinks();
    if(selected)$('calLinked').value=selected;
    const editing=entries.find(x=>x.id===$('calId').value);
    if(editing && editing.linked)$('calLinked').value=editing.linked;
    db.close();
   };
   q.onerror=()=>db.close();
  };
 }
 $('calLinked').addEventListener('focus',refreshLibrary);
 refreshLibrary();
})();
