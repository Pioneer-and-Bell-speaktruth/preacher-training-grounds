/* PTG Phase 9.1B: Guided Congregational Notes Builder. No external dependencies. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const key='ptg-handout-draft-v1';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lines=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);
const roman=n=>{let out='';for(const [v,c] of [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=v){out+=c;n-=v;}return out;};
const initial=()=>({title:'',thought:'',scripture:'',location:'',date:'',service:'Sunday Morning',customService:'',introduction:'',conclusion:'',extra:'',takeaway:'',showNotes:true,notesLines:3,showTakeaway:true,points:[{title:'',subpoints:'',details:''}]});
let state=initial();
const fields=['title','thought','scripture','location','date','service','customService','introduction','conclusion','extra','takeaway','notesLines','showNotes','showTakeaway'];
function collect(){for(const id of fields){const el=$(id);state[id]=el.type==='checkbox'?el.checked:el.type==='number'?Math.max(0,Math.min(8,Number(el.value)||0)):el.value;}
 state.points=[...$('pointEditors').querySelectorAll('[data-point]')].map(box=>({title:box.querySelector('[data-title]').value,subpoints:box.querySelector('[data-subpoints]').value,details:box.querySelector('[data-details]').value}));}
function bind(){for(const id of fields)$(id).addEventListener('input',update);$('pointEditors').addEventListener('input',update);}
function fill(){for(const id of fields){const el=$(id);if(el.type==='checkbox')el.checked=!!state[id];else el.value=state[id]??'';}renderEditors();update();}
function renderEditors(){const host=$('pointEditors');host.replaceChildren();state.points.forEach((p,i)=>{
 const box=document.createElement('section');box.className='card bg-secondary text-light p-3 mb-3';box.dataset.point='';
 const h=document.createElement('h3');h.className='h6';h.textContent=`Point ${roman(i+1)}`;box.append(h);
 for(const [label,k,placeholder] of [['Main point heading','title','Main point title'],['Lettered subpoints (one per line)','subpoints','Each line becomes A., B., C.'],['Supporting details (use A:, B:, C: for multiple bullets)','details','Example: A: First detail, then B: First detail on a new line, B: Second detail on another line']]){
 const lab=document.createElement('label');lab.className='form-label mt-2';lab.textContent=label;const el=document.createElement(k==='title'?'input':'textarea');el.className='form-control';el.placeholder=placeholder;el.value=p[k]||'';el.dataset[k]='';if(k!=='title')el.rows=3;lab.append(el);box.append(lab);
 }
 const remove=document.createElement('button');remove.type='button';remove.className='btn btn-sm btn-outline-light mt-2';remove.textContent='Remove Point';remove.addEventListener('click',()=>{collect();if(state.points.length<=1){$('message').textContent='Keep at least one main point.';return;}state.points.splice(i,1);renderEditors();update();});box.append(remove);host.append(box);
 });}
function noteLines(n){return `<div class="writing-lines">${Array.from({length:n},()=>'<div class="writing-line"></div>').join('')}</div>`;}
function bullets(text){const a=lines(text);return a.length?`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';}
function preview(){const n=Number(state.notesLines)||0;const notes=()=>state.showNotes&&n?noteLines(n):'';
 const service=state.service==='Other'?state.customService:state.service;
 const metadata=[state.location,state.date,service].filter(Boolean).map(esc).join(' &nbsp; | &nbsp; ');
 let html=`<header><h1>Notes: ${esc(state.title||'Untitled Sermon')}</h1>${state.thought?`<p class="thought">${esc(state.thought)}</p>`:''}${state.scripture?`<p class="scripture"><strong>Scripture Reading:</strong> ${esc(state.scripture)}</p>`:''}${metadata?`<p class="meta">${metadata}</p>`:''}</header>`;
 if(state.introduction.trim())html+=`<section><h2>Introduction</h2>${bullets(state.introduction)}${notes()}</section>`;
 state.points.forEach((p,i)=>{
  html+=`<section><h2>${roman(i+1)}. ${esc(p.title||'Untitled Point')}</h2>`;
  const subs=lines(p.subpoints),details=lines(p.details);
  const cleanDetail=x=>x.replace(/^\s*[•*-]\s*/, '').trim();
  // Backward compatible: old positional details still work. Explicit labels
  // allow multiple lines beneath any letter without splitting Scripture semicolons.
  const grouped=subs.map(()=>[]),unassigned=[];
  let positional=0;
  details.forEach(raw=>{
   const m=raw.match(/^\s*([A-Z])\s*[:.)]\s+(.+)$/i);
   if(m){
    const index=m[1].toUpperCase().charCodeAt(0)-65;
    if(index>=0&&index<grouped.length){grouped[index].push(cleanDetail(m[2]));return;}
   }
   if(positional<grouped.length)grouped[positional++].push(cleanDetail(raw));
   else unassigned.push(cleanDetail(raw));
  });
  if(subs.length){
   html+='<ol type="A">';
   subs.forEach((sub,j)=>{
    html+=`<li>${esc(sub)}`;
    if(grouped[j].length)html+=`<ul>${grouped[j].map(d=>`<li>${esc(d)}</li>`).join('')}</ul>`;
    html+='</li>';
   });
   html+='</ol>';
   if(unassigned.length)html+=bullets(unassigned.join('\n'));
  }else html+=bullets(details.map(cleanDetail).join('\n'));
  html+=notes()+'</section>';
 });
 if(state.conclusion.trim())html+=`<section><h2>Conclusion</h2>${bullets(state.conclusion)}${notes()}</section>`;
 if(state.extra.trim())html+=`<section><h2>Extra Verses for Study</h2>${bullets(state.extra)}</section>`;
 if(state.showTakeaway)html+=`<section><h2>Takeaway</h2><div class="takeaway">${esc(state.takeaway||'Add the key thought you want listeners to remember.')}</div></section>`;
 $('preview').innerHTML=html;
}
function update(){collect();preview();try{localStorage.setItem(key,JSON.stringify(state));}catch{} }
$('addPoint').addEventListener('click',()=>{collect();state.points.push({title:'',subpoints:'',details:''});renderEditors();update();});
$('printHandout').addEventListener('click',()=>{update();window.print();});
$('saveHandout').addEventListener('click',()=>{update();const blob=new Blob([JSON.stringify({format:'ptg-handout-v1',handout:state},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='PTG-Handout-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('message').textContent='Handout project downloaded.';});
$('loadHandout').addEventListener('click',()=>$('handoutFile').click());
$('handoutFile').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{const x=JSON.parse(await file.text());if(x.format!=='ptg-handout-v1'||!x.handout||!Array.isArray(x.handout.points)||!x.handout.points.length||x.handout.points.length>50)throw Error('Invalid handout project');state={...initial(),...x.handout};fill();$('message').textContent='Handout project loaded.';}catch(err){$('message').textContent='Import failed: '+err.message;}e.target.value='';});
$('newHandout').addEventListener('click',()=>{if(!confirm('Start a new handout? Download a project backup first if needed.'))return;state=initial();fill();});
try{const stored=JSON.parse(localStorage.getItem(key)||'null');if(stored&&Array.isArray(stored.points)&&stored.points.length)state={...initial(),...stored};}catch{}
fill();bind();
})();
