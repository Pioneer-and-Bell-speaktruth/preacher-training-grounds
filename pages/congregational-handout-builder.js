/* PTG Phase 9.1B: Guided Congregational Notes Builder. No external dependencies. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const key='ptg-handout-draft-v1';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lines=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);
const roman=n=>{let out='';for(const [v,c] of [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=v){out+=c;n-=v;}return out;};
const initial=()=>({title:'',thought:'',scripture:'',location:'',date:'',service:'Sunday Morning',customService:'',introduction:'',conclusion:'',extra:'',takeaway:'',showNotes:true,notesLines:3,showTakeaway:true,compactVerses:false,takeawayTable:false,points:[{title:'',subpoints:'',details:''}]});
let state=initial();
function addCheck(afterId,id,label){const row=document.createElement('div');row.className='form-check mt-3';
 const input=document.createElement('input');input.type='checkbox';input.className='form-check-input';input.id=id;
 const lab=document.createElement('label');lab.className='form-check-label';lab.htmlFor=id;lab.textContent=label;
 row.append(input,lab);$(afterId).closest('.card').append(row);}
addCheck('showTakeaway','compactVerses','Compact extra Scripture references into columns');
addCheck('takeaway','takeawayTable','Format takeaway as a two-column table (one row per line, separated by |)');
const style=document.createElement('style');style.textContent=`
 #preview .compact-verses{columns:2;column-gap:1.6rem;padding-left:1.2rem}
 #preview .compact-verses li{break-inside:avoid;margin-bottom:.3rem}
 #preview .takeaway-table{width:100%;border-collapse:collapse;font-family:Georgia,serif;font-size:.93rem}
 #preview .takeaway-table th,#preview .takeaway-table td{border:1px solid #aab8c6;padding:.45rem .6rem;vertical-align:top;text-align:left}
 #preview .takeaway-table th{width:42%;background:#edf2f7}
 @media(max-width:600px){#preview .compact-verses{columns:1}}
 @media print{#preview .takeaway-table tr{break-inside:avoid}#preview .takeaway-table th{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
`;document.head.append(style);


const fields=['title','thought','scripture','location','date','service','customService','introduction','conclusion','extra','takeaway','notesLines','showNotes','showTakeaway','compactVerses','takeawayTable'];
function collect(){for(const id of fields){const el=$(id);state[id]=el.type==='checkbox'?el.checked:el.type==='number'?Math.max(0,Math.min(8,Number(el.value)||0)):el.value;}
 state.points=[...$('pointEditors').querySelectorAll('[data-point]')].map(box=>({title:box.querySelector('[data-title]').value,subpoints:box.querySelector('[data-subpoints]').value,details:box.querySelector('[data-details]').value}));}
function bind(){for(const id of fields)$(id).addEventListener('input',update);$('pointEditors').addEventListener('input',update);}
function fill(){for(const id of fields){const el=$(id);if(el.type==='checkbox')el.checked=!!state[id];else el.value=state[id]??'';}renderEditors();update();}
function renderEditors(){const host=$('pointEditors');host.replaceChildren();state.points.forEach((p,i)=>{
 const box=document.createElement('section');box.className='card bg-secondary text-light p-3 mb-3';box.dataset.point='';
 const h=document.createElement('h3');h.className='h6';h.textContent=`Point ${roman(i+1)}`;box.append(h);
 for(const [label,k,placeholder] of [['Main point heading','title','Main point title'],['Lettered subpoints (one per line)','subpoints','Each line becomes A., B., C.'],['Supporting details (line 1 under A, line 2 under B, etc.)','details','One supporting detail for each lettered subpoint']]){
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
  const cleanDetail=x=>x.replace(/^\s*[•*-]\s*/, '');
  if(subs.length){
   html+='<ol type="A">';
   subs.forEach((sub,j)=>{
    html+=`<li>${esc(sub)}`;
    if(details[j])html+=`<ul><li>${esc(cleanDetail(details[j]))}</li></ul>`;
    html+='</li>';
   });
   html+='</ol>';
   if(details.length>subs.length)html+=bullets(details.slice(subs.length).map(cleanDetail).join('\n'));
  }else html+=bullets(details.map(cleanDetail).join('\n'));
  html+=notes()+'</section>';
 });
 if(state.conclusion.trim())html+=`<section><h2>Conclusion</h2>${bullets(state.conclusion)}${notes()}</section>`;
 if(state.extra.trim())html+=`<section><h2>Extra Verses for Study</h2>${state.compactVerses?`<ul class="compact-verses">${lines(state.extra).map(v=>`<li>${esc(v)}</li>`).join('')}</ul>`:bullets(state.extra)}</section>`;
 if(state.showTakeaway){
  let takeaway=esc(state.takeaway||'Add the key thought you want listeners to remember.');
  if(state.takeawayTable){const rows=lines(state.takeaway).map(x=>x.split('|'));
   takeaway=`<table class="takeaway-table"><tbody>${rows.map(c=>`<tr><th>${esc((c[0]||'').trim())}</th><td>${esc(c.slice(1).join('|').trim())}</td></tr>`).join('')}</tbody></table>`;}
  html+=`<section><h2>Takeaway</h2>${takeaway}</section>`;
 }
 $('preview').innerHTML=html;
}
function update(){collect();preview();try{localStorage.setItem(key,JSON.stringify(state));}catch{} }
$('addPoint').addEventListener('click',()=>{collect();state.points.push({title:'',subpoints:'',details:''});renderEditors();update();});
$('printHandout').addEventListener('click',()=>{update();window.print();});
$('saveHandout').addEventListener('click',()=>{update();const blob=new Blob([JSON.stringify({format:'ptg-handout-v1',handout:state},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='PTG-Handout-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('message').textContent='Handout project downloaded.';});
$('loadHandout').addEventListener('click',()=>$('handoutFile').click());
$('handoutFile').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{const x=JSON.parse(await file.text());if(x.format!=='ptg-handout-v1'||!x.handout||!Array.isArray(x.handout.points)||!x.handout.points.length||x.handout.points.length>50)throw Error('Invalid handout project');state={...initial(),...x.handout};fill();$('message').textContent='Handout project loaded.';}catch(err){$('message').textContent='Import failed: '+err.message;}e.target.value='';});
// Phase 9.1C: Import a plain-text sermon outline for review, without touching source sermons.
const importBox=document.createElement('section');importBox.className='card bg-secondary text-light p-3 mb-4 no-print';
importBox.innerHTML='<h2 class="h4">Import Sermon Outline (Text)</h2><p class="small">Paste a structured outline with I., II., III. main points and A., B., C. subpoints. Preview the detected structure before applying. Your current handout is not changed until you confirm.</p><textarea id="outlinePaste" class="form-control mb-2" rows="7" placeholder="Paste sermon outline here"></textarea><button type="button" id="outlineImport" class="btn btn-outline-light">Review and Import Outline</button>';
$('handoutEditor').prepend(importBox);
$('outlineImport').addEventListener('click',()=>{
 const text=$('outlinePaste').value;if(!text.trim()){$('message').textContent='Paste an outline first.';return;}
 const raw=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 const main = /^(I|II|III|IV|V|VI|VII|VIII|IX|X)[.)]\s+(.+)$/;
 const sub = /^([A-Z])[.)]\s+(.+)$/;
 const imported=[];let current=null,letter=null;let introduction=[],conclusion=[],mode='intro';
 for(const line of raw){const mm=line.match(main);if(mm){current={title:mm[2],subpoints:[],details:[]};imported.push(current);mode='point';letter=null;continue;}
  if(/^conclusion\s*:/i.test(line)){mode='conclusion';letter=null;continue;}
  if(/^introduction\s*:/i.test(line)){mode='intro';letter=null;continue;}
  if(mode==='conclusion'){conclusion.push(line.replace(/^[•*-]\s*/,''));continue;}
  if(current){const sm=line.match(sub);if(sm){letter=sm[1];current.subpoints.push(sm[2]);continue;}
   if(letter){current.details.push(letter+': '+line.replace(/^[•*-]\s*/,''));continue;}
  }
  if(mode==='intro')introduction.push(line.replace(/^[•*-]\s*/,''));
 }
 if(!imported.length){$('message').textContent='No Roman-numeral main points found. Use headings such as I. First Point.';return;}
 const count=imported.reduce((n,p)=>n+p.subpoints.length,0);
 if(!confirm(`Found ${imported.length} main points and ${count} lettered subpoints. Replace the current handout outline with this imported structure? Save your current project first if needed.`))return;
 collect();state.points=imported.map(p=>({title:p.title,subpoints:p.subpoints.join('\n'),details:p.details.join('\n')}));
 if(introduction.length)state.introduction=introduction.join('\n');if(conclusion.length)state.conclusion=conclusion.join('\n');
 fill();$('message').textContent=`Imported ${imported.length} main points. Review all headings and supporting details before printing.`;
});
$('newHandout').addEventListener('click',()=>{if(!confirm('Start a new handout? Download a project backup first if needed.'))return;state=initial();fill();});
try{const stored=JSON.parse(localStorage.getItem(key)||'null');if(stored&&Array.isArray(stored.points)&&stored.points.length)state={...initial(),...stored};}catch{}
fill();bind();
})();
