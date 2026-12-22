/* PTG preparation dashboard: read-only Django assignments + local calendar plans */
(()=>{'use strict';
const BASE='https://speaktruth.onrender.com';
const NAMES=['Chris Thompson','Earl Reed','Joseph King','Luke Lewis','Patrick King'];
const $=id=>document.getElementById(id);
const make=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
const service=s=>({'SUNDAY MORNING':'Sunday Morning','SUNDAY EVENING':'Sunday Evening','WEDNESDAY EVENING':'Wednesday Evening'})[s]||s;
const getPlans=()=>{try{const a=JSON.parse(localStorage.getItem('ptg-preaching-calendar-v1')||'[]');return Array.isArray(a)?a:[];}catch{return [];}};
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
let requestId=0;
function months(){const now=new Date(),out=[];for(let i=0;i<3;i++){const d=new Date(now.getFullYear(),now.getMonth()+i,1);out.push([d.getFullYear(),d.getMonth()+1]);}return out;}
function render(assignments,preacher){
 const plans=getPlans(),future=assignments.filter(a=>a.date>=today()).sort((a,b)=>a.date.localeCompare(b.date)||a.service.localeCompare(b.service));
 let planned=0;const list=$('prepList');list.replaceChildren();
 for(const a of future){
  const matches=plans.filter(p=>p.date===a.date&&p.service===service(a.service)&&p.preacher===preacher);
  if(matches.length)planned++;
  const card=make('article',undefined,'card bg-secondary text-light p-3 mb-3 prep-card '+(matches.length?'ready':'needs'));
  card.append(make('h3',`${a.date} | ${service(a.service)} ${a.role}`,'h5'));
  if(matches.length){for(const p of matches){card.append(make('p',`${p.title||'Untitled'} | ${p.status||'Not Started'}`,'mb-1 prep-status'));}}
  else card.append(make('p','No sermon planned yet.','mb-1'));
  const link=make('a',matches.length?'Open Calendar to Edit Plan':'Open Calendar to Plan Sermon','btn btn-outline-light btn-sm mt-2');link.href='preaching-calendar.html';card.append(link);list.append(card);
 }
 $('prepTotal').textContent=future.length;$('prepPlanned').textContent=planned;$('prepMissing').textContent=future.length-planned;
 if(!future.length)list.append(make('p','No upcoming assignments found in the requested months.'));
}
async function load(){const preacher=$('prepPreacher').value;if(!NAMES.includes(preacher)){$('prepMessage').textContent='Choose a preacher first.';return;}
 try{localStorage.setItem('ptg-calendar-selected-preacher-v1',preacher);}catch{}
 const id=++requestId;$('prepMessage').textContent='Loading assignments from Django...';
 try{
 const all=await Promise.all(months().map(async([y,m])=>{
  const url=`${BASE}/assignments/api/ptg/${y}/${m}/?preacher=${encodeURIComponent(preacher)}`;
  const response=await fetch(url,{credentials:'include',headers:{Accept:'application/json'}});
  if(!response.ok)throw Error(`Django returned HTTP ${response.status}`);
  const json=await response.json();if(json.preacher!==preacher||!Array.isArray(json.assignments))throw Error('Unexpected Django response');
  return json.assignments.filter(a=>a&&typeof a.date==='string'&&typeof a.service==='string'&&typeof a.role==='string');
 }));
 if(id!==requestId)return;
 render(all.flat(),preacher);$('prepMessage').textContent=`Showing assignments for ${preacher}. Personal plans are stored in this browser.`;
 }catch(e){if(id!==requestId)return;$('prepMessage').textContent=`Could not load assignments: ${e.message}. Sign in to the Django Member Dashboard, then try again.`;}
}
$('prepPreacher').addEventListener('change',load);$('prepRefresh').addEventListener('click',load);
try{const saved=localStorage.getItem('ptg-calendar-selected-preacher-v1');if(NAMES.includes(saved)){$('prepPreacher').value=saved;load();}}catch{}
})();