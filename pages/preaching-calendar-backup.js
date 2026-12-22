/* PTG calendar JSON backup/merge restore. Does not access or alter Django. */
(()=>{'use strict';
const KEY='ptg-preaching-calendar-v1';
const host=document.createElement('section');host.className='card bg-secondary text-light p-3 my-4';
const title=document.createElement('h2');title.className='h4';title.textContent='Calendar Backup and Restore';host.append(title);
const note=document.createElement('p');note.textContent='Back up personal sermon plans, including preacher, date, service, notes, status and draft/series links. Official Django assignments and sermon contents are not included.';host.append(note);
const backup=document.createElement('button');backup.type='button';backup.className='btn btn-info me-2 mb-2';backup.textContent='Backup Calendar Plans';host.append(backup);
const restore=document.createElement('button');restore.type='button';restore.className='btn btn-outline-light mb-2';restore.textContent='Restore Calendar Backup';host.append(restore);
const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.hidden=true;host.append(input);
const msg=document.createElement('p');msg.setAttribute('role','status');host.append(msg);
document.querySelector('main').append(host);
const read=()=>{const x=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(x))throw Error('Saved calendar data is not a list');return x;};
backup.addEventListener('click',()=>{try{const data={format:'ptg-preaching-calendar-backup',version:1,exportedAt:new Date().toISOString(),plans:read()};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`PTG-Preaching-Calendar-${new Date().toISOString().slice(0,10)}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);msg.textContent=`Backed up ${data.plans.length} plan(s).`;}catch(e){msg.textContent='Backup failed: '+e.message;}});
restore.addEventListener('click',()=>input.click());
input.addEventListener('change',async()=>{const file=input.files[0];if(!file)return;try{
const incoming=JSON.parse(await file.text());if(incoming?.format!=='ptg-preaching-calendar-backup'||incoming.version!==1||!Array.isArray(incoming.plans))throw Error('Not a recognized PTG calendar backup');
const names=['','Chris Thompson','Earl Reed','Joseph King','Luke Lewis','Patrick King'];
const services=['Sunday Morning','Sunday Evening','Wednesday Evening','Other'];
const statuses=['Not Started','In Progress','Ready for Review','Ready to Preach','Completed'];
const ids=new Set(),valid=[];
for(const p of incoming.plans){if(!p||typeof p.id!=='string'||!p.id||ids.has(p.id)||typeof p.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(p.date)||!services.includes(p.service)||typeof p.title!=='string'||!p.title.trim()||!statuses.includes(p.status)||!names.includes(p.preacher||'')||typeof(p.notes??'')!=='string'||typeof(p.linked??'')!=='string')throw Error('Backup contains an invalid or duplicate plan');ids.add(p.id);valid.push({id:p.id,date:p.date,preacher:p.preacher||'',service:p.service,title:p.title,status:p.status,notes:p.notes||'',linked:p.linked||''});}
const existing=read();const known=new Set(existing.map(p=>p.id));const added=valid.filter(p=>!known.has(p.id));
if(!confirm(`Restore ${added.length} new plan(s)? ${valid.length-added.length} existing ID(s) will be skipped. Existing plans will not be overwritten.`))return;
localStorage.setItem(KEY,JSON.stringify([...existing,...added]));msg.textContent=`Restored ${added.length} plan(s); skipped ${valid.length-added.length}. Reloading...`;location.reload();
}catch(e){msg.textContent='Restore failed: '+e.message;}finally{input.value='';}});
})();
