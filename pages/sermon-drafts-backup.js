/* Preacher Training Grounds - Draft Backup and Restore v1 */
(() => {
  'use strict';
  const KEY = 'ptg-studio-research-drafts-v1';
  const FORMAT = 'ptg-sermon-drafts-backup-v1';
  const MAX_BYTES = 10 * 1024 * 1024;
  const MAX_RECORDS = 2000;
  const FIELDS = ['title','category','scriptures','angle','introduction','outline','conclusion','status','updated'];
  const node = (tag,text,cls) => {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  const read = () => {
    const value = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (!Array.isArray(value)) throw new Error('Saved drafts have an unexpected format.');
    return value;
  };
  const announce = () => window.dispatchEvent(new Event('ptg:drafts-changed'));
  function normalize(record) {
    if (!record || typeof record !== 'object' || Array.isArray(record)) throw new Error('Invalid draft record.');
    if (typeof record.id !== 'string' || !record.id || record.id.length > 200) throw new Error('Invalid draft ID.');
    const result = {id:record.id};
    for (const field of FIELDS) {
      const value = record[field];
      if (value !== undefined && typeof value !== 'string') throw new Error(`Invalid ${field} for a draft.`);
      result[field] = value || '';
      if (result[field].length > 250000) throw new Error(`Draft ${field} exceeds length limit.`);
    }
    if (!['','Not Started','In Progress','Ready for Review'].includes(result.status)) result.status = 'Not Started';
    return result;
  }
  const panel = node('section',undefined,'card bg-secondary text-light mb-4');
  panel.id = 'ptgDraftBackup';
  const body = node('div',undefined,'card-body');panel.append(body);
  body.append(node('h2','Draft Backup and Restore','h4'));
  body.append(node('p','Download a JSON backup of your saved sermon drafts, or restore drafts from a previous backup. Restoring merges records and does not erase your existing drafts.'));
  const row = node('div',undefined,'d-flex flex-wrap gap-2 align-items-center mb-2');
  const backup = node('button','Backup My Sermon Drafts','btn btn-success');backup.type='button';
  const label = node('label','Restore Draft Backup','btn btn-outline-light mb-0');
  const input = node('input');input.type='file';input.accept='.json,application/json';input.hidden=true;label.append(input);
  row.append(backup,label);body.append(row);
  const status = node('p','Ready.','small-note');status.setAttribute('role','status');body.append(status);
  body.append(node('p','Keep downloaded backups somewhere safe. Browser storage is device-specific, and this backup does not include the original Word or PDF sermon library files.','small-note'));
  backup.addEventListener('click',() => {
    try {
      const drafts = read().map(normalize);
      if (!drafts.length) { status.textContent='There are no saved drafts to back up.'; return; }
      if (drafts.length > MAX_RECORDS) throw new Error('Too many drafts for one backup.');
      const data = JSON.stringify({format:FORMAT,created:new Date().toISOString(),drafts},null,2);
      const blob = new Blob([data],{type:'application/json'});
      const url = URL.createObjectURL(blob);
      const link = node('a');link.href=url;
      link.download=`PTG-Sermon-Drafts-${new Date().toISOString().slice(0,10)}.json`;
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),5000);
      status.textContent=`Backup prepared for ${drafts.length} drafts. Confirm the file was downloaded.`;
    } catch(error) { status.textContent='Backup failed: '+error.message; }
  });
  input.addEventListener('change',async() => {
    const file = input.files?.[0];if (!file) return;
    input.disabled=true;
    try {
      if (file.size > MAX_BYTES) throw new Error('Backup exceeds the 10 MB file limit.');
      const parsed = JSON.parse(await file.text());
      if (!parsed || parsed.format !== FORMAT || !Array.isArray(parsed.drafts)) throw new Error('Not a recognized PTG draft backup.');
      if (parsed.drafts.length > MAX_RECORDS) throw new Error('Backup has too many drafts.');
      const imported = parsed.drafts.map(normalize);
      const ids = new Set();
      for (const draft of imported) {if(ids.has(draft.id)) throw new Error('Backup contains duplicate draft IDs.');ids.add(draft.id);}
      const existing = read().map(normalize);
      const existingIds = new Set(existing.map(d=>d.id));
      const newDrafts = imported.filter(d=>!existingIds.has(d.id));
      const skipped = imported.length-newDrafts.length;
      if (!confirm(`Restore ${newDrafts.length} new draft(s)?\n${skipped} existing ID match(es) will be skipped.\nNo existing drafts will be overwritten or deleted.`)) {
        status.textContent='Restore canceled.';return;
      }
      const combined = [...existing,...newDrafts];
      localStorage.setItem(KEY,JSON.stringify(combined));
      announce();
      status.textContent=`Restore complete: ${newDrafts.length} added, ${skipped} skipped. Existing drafts preserved.`;
    } catch(error) { status.textContent='Restore failed: '+error.message; }
    finally { input.value='';input.disabled=false; }
  });
  const dashboard = document.getElementById('ptgDraftDashboard');
  if (dashboard) dashboard.insertAdjacentElement('beforebegin',panel);
  else (document.querySelector('main') || document.body).prepend(panel);
})();
