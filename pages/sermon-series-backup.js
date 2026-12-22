/* Preacher Training Grounds: Sermon Series Backup and Restore v1 */
(() => {
  'use strict';
  const KEY='ptg-sermon-series-v1';
  const FORMAT='ptg-sermon-series-backup-v1';
  const MAX_BYTES=10*1024*1024;
  const MAX_SERIES=1000;
  const MAX_LESSONS=500;
  const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
  const read=()=>{const data=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(data))throw Error('Series storage is not an array.');return data;};
  const cleanString=(value,name,max=200000)=>{if(value===undefined||value===null)return '';if(typeof value!=='string'||value.length>max)throw Error('Invalid '+name);return value;};
  const statuses=new Set(['Not Started','In Progress','Ready for Review','Completed']);
  function validateSeries(raw){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid series record.');
    const id=cleanString(raw.id,'series ID',200);
    if(!id)throw Error('Missing series ID.');
    const title=cleanString(raw.title,'series title',500);
    if(!title.trim())throw Error('Missing series title.');
    if(!Array.isArray(raw.lessons)||raw.lessons.length>MAX_LESSONS)throw Error('Invalid lesson list.');
    const lessonIds=new Set();
    const lessons=raw.lessons.map(item=>{
      if(!item||typeof item!=='object'||Array.isArray(item))throw Error('Invalid lesson.');
      const lid=cleanString(item.id,'lesson ID',200);
      if(!lid||lessonIds.has(lid))throw Error('Missing or repeated lesson ID.');lessonIds.add(lid);
      const status=cleanString(item.status,'lesson status',50)||'Not Started';
      if(!statuses.has(status))throw Error('Invalid lesson status.');
      return {id:lid,title:cleanString(item.title,'lesson title',500),scripture:cleanString(item.scripture,'lesson scripture',2000),notes:cleanString(item.notes,'lesson notes'),status,linkedSermonId:cleanString(item.linkedSermonId,'linked sermon ID',200),linkedDraftId:cleanString(item.linkedDraftId,'linked draft ID',200)};
    });
    return {id,title,theme:cleanString(raw.theme,'theme',2000),scripture:cleanString(raw.scripture,'scripture',2000),description:cleanString(raw.description,'description'),updated:cleanString(raw.updated,'updated',100),lessons};
  }
  function validateAll(list){if(list.length>MAX_SERIES)throw Error('Too many series in backup.');const ids=new Set();return list.map(item=>{const s=validateSeries(item);if(ids.has(s.id))throw Error('Duplicate series ID in backup.');ids.add(s.id);return s;});}
  const panel=el('section',undefined,'card bg-secondary text-light p-3 mb-4');panel.id='ptgSeriesBackup';
  panel.append(el('h2','Series Backup and Restore','h4'),el('p','Back up all your sermon series and lesson plans. Restoring adds missing series without deleting or overwriting existing series.'));
  const row=el('div',undefined,'d-flex flex-wrap gap-2 mb-2');
  const backup=el('button','Backup My Sermon Series','btn btn-success');backup.type='button';
  const label=el('label','Restore Series Backup','btn btn-outline-light mb-0');
  const file=el('input');file.type='file';file.accept='.json,application/json';file.hidden=true;label.append(file);row.append(backup,label);panel.append(row);
  const status=el('p','Ready.','small-note');status.setAttribute('role','status');panel.append(status);
  panel.append(el('p','This backup contains series plans and linked record IDs, not original sermon documents or draft contents. Back up My Sermon Library and My Sermon Drafts separately.','small-note'));
  backup.addEventListener('click',()=>{
    try{
      const items=validateAll(read());
      if(!items.length){status.textContent='No sermon series available to back up.';return;}
      const content=JSON.stringify({format:FORMAT,created:new Date().toISOString(),series:items},null,2);
      const blob=new Blob([content],{type:'application/json'});
      const url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download=`PTG-Sermon-Series-${new Date().toISOString().slice(0,10)}.json`;
      document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
      status.textContent=`Backup prepared for ${items.length} series. Verify the JSON file was downloaded.`;
    }catch(e){status.textContent='Backup failed: '+e.message;}
  });
  file.addEventListener('change',async()=>{
    const chosen=file.files?.[0];if(!chosen)return;file.disabled=true;
    try{
      if(chosen.size>MAX_BYTES)throw Error('Backup exceeds 10 MB.');
      const data=JSON.parse(await chosen.text());
      if(!data||data.format!==FORMAT||!Array.isArray(data.series))throw Error('Not a recognized PTG series backup.');
      const incoming=validateAll(data.series),current=validateAll(read());
      const existing=new Set(current.map(s=>s.id));
      const added=incoming.filter(s=>!existing.has(s.id));
      const skipped=incoming.length-added.length;
      if(!confirm(`Restore ${added.length} new series?\n${skipped} matching IDs will be skipped.\nExisting series will not be changed.`)){status.textContent='Restore canceled.';return;}
      localStorage.setItem(KEY,JSON.stringify([...current,...added]));
      status.textContent=`Restore complete: ${added.length} added, ${skipped} skipped. Refreshing...`;
      setTimeout(()=>location.reload(),500);
    }catch(e){status.textContent='Restore failed: '+e.message;}
    finally{file.value='';file.disabled=false;}
  });
  const anchor=document.getElementById('ptgSeriesSuggestions')||document.querySelector('main .row');
  if(anchor)anchor.insertAdjacentElement('beforebegin',panel);else document.querySelector('main')?.prepend(panel);
})();
