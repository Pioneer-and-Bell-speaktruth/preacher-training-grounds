/* PTG Library selector diagnostics and lightweight IndexedDB lookup. */
(()=>{'use strict';
const select=document.getElementById('calLinked');if(!select)return;
const parent=select.closest('.mb-3')||select.parentElement;
const row=document.createElement('div');row.className='d-flex flex-wrap gap-2 align-items-center mt-2';
const button=document.createElement('button');button.type='button';button.className='btn btn-outline-info btn-sm';button.textContent='Refresh Library Sermons';
const message=document.createElement('span');message.className='small';message.setAttribute('role','status');
row.append(button,message);parent.append(row);
let generation=0;
function refresh(){
 const current=select.value,token=++generation;
 message.textContent='Checking sermon library storage...';
 if(!window.indexedDB){message.textContent='IndexedDB is unavailable in this browser.';return;}
 // Omit an explicit database version to avoid a version mismatch.
 const req=indexedDB.open('PreacherTrainingGroundsLibrary');
 req.onupgradeneeded=()=>{req.transaction.abort();message.textContent='Library database does not exist at this website address.';};
 req.onerror=()=>{if(token===generation)message.textContent='Cannot open library: '+(req.error?.message||'Unknown error');};
 req.onsuccess=()=>{
  const db=req.result;
  if(!db.objectStoreNames.contains('sermons')){message.textContent='Library database exists, but the sermons store is missing.';db.close();return;}
  const tx=db.transaction('sermons','readonly'),store=tx.objectStore('sermons');
  const results=[];const cursor=store.openCursor();
  cursor.onsuccess=()=>{
   const c=cursor.result;if(!c)return;
   results.push({id:String(c.value.id),title:String(c.value.title||'Untitled')});c.continue();
  };
  tx.oncomplete=()=>{
   db.close();if(token!==generation)return;
   // Remove old library options only, leaving drafts and series untouched.
   [...select.options].filter(o=>o.value.startsWith('library:')).forEach(o=>o.remove());
   results.sort((a,b)=>a.title.localeCompare(b.title));
   for(const item of results){const o=document.createElement('option');o.value='library:'+item.id;o.textContent='Library: '+item.title;select.append(o);}
   if([...select.options].some(o=>o.value===current))select.value=current;
   const editing=document.getElementById('calId')?.value;
   if(editing){try{const plans=JSON.parse(localStorage.getItem('ptg-preaching-calendar-v1')||'[]');const linked=plans.find(x=>x.id===editing)?.linked;if(linked&&[...select.options].some(o=>o.value===linked))select.value=linked;}catch{}}
   message.textContent=results.length?`${results.length} library sermons available for selection.`:'No sermons found in library storage at this website address.';
  };
  tx.onerror=()=>{db.close();if(token===generation)message.textContent='Library read failed: '+(tx.error?.message||'Unknown error');};
 };
}
button.addEventListener('click',refresh);
select.addEventListener('focus',refresh);
refresh();
})();
