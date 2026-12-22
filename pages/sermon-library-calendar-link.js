/* Open a linked library sermon from the Preparation Dashboard; read-only. */
(()=>{'use strict';
const KEY='ptg-open-library-sermon-id-v1';
const id=sessionStorage.getItem(KEY);if(!id)return;
sessionStorage.removeItem(KEY);
const status=document.createElement('p');status.className='alert alert-info';status.setAttribute('role','status');status.textContent='Opening linked sermon from your library...';
(document.querySelector('main')||document.body).prepend(status);
if(!window.indexedDB){status.textContent='This browser does not support the sermon library database.';return;}
const req=indexedDB.open('PreacherTrainingGroundsLibrary',1);
req.onupgradeneeded=()=>req.transaction.abort();
req.onerror=()=>status.textContent='Could not open the sermon library.';
req.onsuccess=()=>{
 const db=req.result;if(!db.objectStoreNames.contains('sermons')){status.textContent='Library storage is unavailable on this browser.';db.close();return;}
 const tx=db.transaction('sermons','readonly');const q=tx.objectStore('sermons').get(id);
 q.onsuccess=()=>{
  const sermon=q.result;db.close();if(!sermon){status.textContent='Linked sermon not found. Restore your library backup on this browser if necessary.';return;}
  const section=document.getElementById('viewerSection');
  if(!section){status.textContent='Sermon viewer not found.';return;}
  document.getElementById('viewerTitle').textContent=sermon.title||'Untitled';
  document.getElementById('sermonViewer').textContent=sermon.text||'No searchable text was extracted from this sermon.';
  section.hidden=false;status.textContent='Opened linked sermon: '+(sermon.title||'Untitled');
  section.scrollIntoView({behavior:'smooth',block:'start'});
 };
 q.onerror=()=>{db.close();status.textContent='Could not retrieve linked sermon.';};
};
})();
