/* PTG Phase 9.1D: nesting, takeaway row editor, DOCX export. Load after builder/importer. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const lines=s=>String(s||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const roman=n=>{let o='';for(const [v,s] of [[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=v){o+=s;n-=v;}return o;};
function snapshot(){const fields={};for(const id of ['title','thought','scripture','location','date','service','customService','introduction','conclusion','extra','takeaway','notesLines','showNotes','showTakeaway']){const el=$(id);fields[id]=el?.type==='checkbox'?el.checked:el?.value||'';}fields.points=[...$('pointEditors').querySelectorAll('[data-point]')].map(c=>({title:c.querySelector('[data-title]')?.value||'',subpoints:c.querySelector('[data-subpoints]')?.value||'',details:c.querySelector('[data-details]')?.value||''}));return fields;}
function grouped(p){const subs=lines(p.subpoints).map(s=>({title:s,details:[]}));const loose=[];let sequential=0,last=null;
 for(const raw of lines(p.details)){
  const tagged=raw.match(/^([A-Z])\s*:\s*(.*)$/);
  if(tagged){const index=tagged[1].charCodeAt(0)-65;if(index>=0&&index<subs.length){subs[index].details.push(tagged[2].replace(/^[•*\-]\s*/,''));last=index;}else loose.push(raw);}
  else if(subs.length){const target=last!==null?last:Math.min(sequential++,subs.length-1);subs[target].details.push(raw.replace(/^[•*\-]\s*/,''));}
  else loose.push(raw);
 }
 return {subs,loose};
}
function tableRows(text){return lines(text).map(x=>{const pos=x.indexOf('|');return pos<0?[x,'']:[x.slice(0,pos).trim(),x.slice(pos+1).trim()];});}
function render(){const s=snapshot(),preview=$('preview');if(!preview)return;const n=s.showNotes?Math.min(8,Math.max(0,Number(s.notesLines)||0)):0;
 const notes=()=>n?`<div class="writing-lines">${Array.from({length:n},()=>'<div class="writing-line"></div>').join('')}</div>`:'';
 const bullet=arr=>arr.length?`<ul>${arr.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
 const service=s.service==='Other'?s.customService:s.service;
 let html=`<header><h1>Notes: ${esc(s.title||'Untitled Sermon')}</h1>${s.thought?`<p class="thought">${esc(s.thought)}</p>`:''}${s.scripture?`<p class="scripture"><strong>Scripture Reading:</strong> ${esc(s.scripture)}</p>`:''}<p class="meta">${[s.location,s.date,service].filter(Boolean).map(esc).join(' &nbsp; | &nbsp; ')}</p></header>`;
 if(s.introduction.trim())html+=`<section class="ptg-section"><h2>Introduction</h2>${bullet(lines(s.introduction))}${notes()}</section>`;
 s.points.forEach((p,i)=>{const {subs,loose}=grouped(p);html+=`<section class="ptg-section"><h2>${roman(i+1)}. ${esc(p.title||'Untitled Point')}</h2>`;
 if(subs.length)html+=`<ol type="A">${subs.map(x=>`<li>${esc(x.title)}${bullet(x.details)}</li>`).join('')}</ol>`;
 html+=bullet(loose)+notes()+'</section>';});
 if(s.conclusion.trim())html+=`<section class="ptg-section"><h2>Conclusion</h2>${bullet(lines(s.conclusion))}${notes()}</section>`;
 if(s.extra.trim())html+=`<section class="ptg-section"><h2>Extra Verses for Study</h2><ul class="ptg-verses">${lines(s.extra).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>`;
 if(s.showTakeaway&&s.takeaway.trim()){
  const rows=tableRows(s.takeaway);html+=`<section class="ptg-section"><h2>Takeaway</h2><table class="ptg-takeaway"><tbody>${rows.map(([a,b])=>`<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table></section>`;
 }
 preview.innerHTML=html;
}
// Existing builder runs its own preview first; run the corrected renderer afterward.
let pending=false;function schedule(){if(pending)return;pending=true;setTimeout(()=>{pending=false;render();},0);}
document.addEventListener('input',schedule);document.addEventListener('change',schedule);
for(const id of ['addPoint','newHandout','loadHandout','handoutFile','outlineImport','saveHandout'])$(id)?.addEventListener('click',()=>setTimeout(render,80));
const style=document.createElement('style');style.textContent=`
@media print { .handout-paper .ptg-section {break-inside:auto!important;page-break-inside:auto!important;} .handout-paper .ptg-section h2 {break-after:avoid;page-break-after:avoid;} .handout-paper .writing-lines {break-inside:avoid;page-break-inside:avoid;} }
.handout-paper .ptg-section ol>li {margin-bottom:7px;}
.handout-paper .ptg-section ol>li>ul {margin-top:4px;margin-bottom:9px;padding-left:23px;list-style-type:disc;}
.handout-paper .ptg-section ol>li>ul li {margin-bottom:3px;}
.handout-paper .ptg-verses {columns:2;column-gap:26px;}
.handout-paper .ptg-verses li {break-inside:avoid;}
.handout-paper .ptg-takeaway {width:100%;border-collapse:collapse;table-layout:fixed;}
.handout-paper .ptg-takeaway th,.handout-paper .ptg-takeaway td {border:1px solid #aab8c6;padding:7px;text-align:left;vertical-align:top;overflow-wrap:anywhere;}
.handout-paper .ptg-takeaway th {width:42%;background:#edf2f7;font-weight:bold;}
@media(max-width:480px){.handout-paper .ptg-verses{columns:1;}}
`;document.head.append(style);
// Takeaway table rows editor; no need to type vertical bars.
const take=$('takeaway');if(take){const wrap=document.createElement('div');wrap.className='border rounded p-2 mt-3';
 wrap.append(Object.assign(document.createElement('h3'),{className:'h6',textContent:'Takeaway Table: Edit Columns Separately'}));
 const grid=document.createElement('div');wrap.append(grid);const add=document.createElement('button');add.type='button';add.className='btn btn-sm btn-outline-light mt-2';add.textContent='Add Table Row';wrap.append(add);take.after(wrap);
 let syncing=false;
 function updateText(){syncing=true;take.value=[...grid.querySelectorAll('[data-row]')].map(row=>{const inputs=row.querySelectorAll('input');return `${inputs[0].value} | ${inputs[1].value}`;}).join('\n');take.dispatchEvent(new Event('input',{bubbles:true}));syncing=false;}
 function row(a='',b=''){const r=document.createElement('div');r.dataset.row='';r.className='d-flex gap-1 mb-2';for(const [v,placeholder] of [[a,'When you hear...'],[b,'Ask...']]){const inp=document.createElement('input');inp.className='form-control form-control-sm';inp.placeholder=placeholder;inp.value=v;inp.addEventListener('input',updateText);r.append(inp);}const del=document.createElement('button');del.type='button';del.className='btn btn-sm btn-outline-danger';del.textContent='Remove';del.addEventListener('click',()=>{r.remove();updateText();});r.append(del);grid.append(r);}
 function refresh(){if(syncing)return;grid.replaceChildren();const rows=tableRows(take.value);(rows.length?rows:[['','']]).forEach(([a,b])=>row(a,b));}
 add.addEventListener('click',()=>{row();updateText();});take.addEventListener('input',refresh);refresh();
}
// DOCX export uses the documented browser build of the open-source docx library.
const print=$('printHandout');if(print){const btn=document.createElement('button');btn.type='button';btn.className='btn btn-primary';btn.textContent='Download Editable Word (.docx)';print.after(btn);
 btn.addEventListener('click',async()=>{try{const d=window.docx;if(!d?.Document||!d?.Packer)throw Error('Word export library did not load. Check your internet connection and refresh.');
 const s=snapshot(),children=[];const P=(text,opts={})=>new d.Paragraph({children:[new d.TextRun({text:String(text),bold:!!opts.bold,color:opts.blue?'274C77':undefined,size:opts.size||22})],spacing:{after:opts.after??100},indent:opts.indent?{left:opts.indent}:undefined,keepNext:!!opts.keepNext});
 children.push(P('Notes: '+(s.title||'Untitled Sermon'),{bold:true,blue:true,size:34,after:160}));if(s.thought)children.push(P(s.thought,{after:130}));if(s.scripture)children.push(P('Scripture Reading: '+s.scripture,{bold:true}));children.push(P([s.location,s.date,s.service==='Other'?s.customService:s.service].filter(Boolean).join(' | ')));
 const section=(name,arr)=>{children.push(P(name,{bold:true,blue:true,size:26,keepNext:true,after:120}));arr.forEach(x=>children.push(P('• '+x,{indent:250})));};
 if(s.introduction.trim())section('Introduction',lines(s.introduction));
 s.points.forEach((p,i)=>{children.push(P(roman(i+1)+'. '+p.title,{bold:true,blue:true,size:26,keepNext:true,after:140}));const {subs,loose}=grouped(p);subs.forEach((sub,j)=>{children.push(P(`${String.fromCharCode(65+j)}. ${sub.title}`,{indent:240,keepNext:sub.details.length>0}));sub.details.forEach(detail=>children.push(P('• '+detail,{indent:600})));});loose.forEach(x=>children.push(P('• '+x,{indent:240})));if(s.showNotes){for(let k=0;k<Number(s.notesLines||0);k++)children.push(P('________________________________________________________',{after:120}));}});
 if(s.conclusion.trim())section('Conclusion',lines(s.conclusion));if(s.extra.trim())section('Extra Verses for Study',lines(s.extra));
 if(s.showTakeaway&&s.takeaway.trim()){
  children.push(P('Takeaway',{bold:true,blue:true,size:26}));
  const tableEntries=tableRows(s.takeaway).map(([a,b])=>new d.TableRow({children:[
   new d.TableCell({children:[P(a,{bold:true})]}),
   new d.TableCell({children:[P(b)]})
  ]}));
  children.push(new d.Table({width:{size:100,type:d.WidthType.PERCENTAGE},rows:tableEntries}));
 }

 const doc=new d.Document({sections:[{properties:{page:{margin:{top:900,bottom:900,left:900,right:900}}},children}]});const blob=await d.Packer.toBlob(doc);const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=(s.title||'Congregational-Handout').replace(/[^a-z0-9 -]/gi,'').trim().replace(/\s+/g,'-')+'.docx';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);$('message').textContent='Editable Word document downloaded.';
 }catch(err){$('message').textContent='Word export failed: '+err.message;}});
}
window.addEventListener('beforeprint',render);
setTimeout(render,100);
})();
