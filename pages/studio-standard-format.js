/* PTG Studio standardized HTML renderer v1. Non-destructive: original DOCX and model unchanged. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const select=$('mode');if(!select)return;
const panel=document.createElement('div');panel.className='d-flex flex-wrap align-items-center gap-2 mb-3';
panel.innerHTML='<label for="studioFont">Font</label><select id="studioFont" class="form-select w-auto"><option>Times New Roman</option><option>Georgia</option><option>Arial</option><option>Cambria</option></select><label for="studioSize">Size</label><select id="studioSize" class="form-select w-auto"><option>12</option><option>11</option><option>13</option><option>14</option></select><label for="studioSpacing">Line spacing</label><select id="studioSpacing" class="form-select w-auto"><option value="1">Single</option><option value="1.5">1.5</option><option value="2">Double</option></select>';
select.closest('div')?.after(panel);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const listTypes={subpoint:['ol','upper-alpha'],number:['ol','decimal'],lower:['ol','lower-alpha'],deep_detail:['ol','lower-roman'],bullet:['ul','disc']};
const clean=(text,kind)=>{const s=String(text||'');if(kind==='subpoint')return s.replace(/^[A-Z][.)]\s+/, '');if(kind==='number')return s.replace(/^\d+[.)]\s+/, '');if(kind==='lower')return s.replace(/^[a-z][.)]\s+/, '');if(kind==='deep_detail')return s.replace(/^(?:i|ii|iii|iv|v|vi|vii|viii|ix|x)[.)]\s+/,'');if(kind==='bullet')return s.replace(/^[•*\-]\s+/, '');return s;};
function standardOutput(){if(typeof model==='undefined'||!model)return '';
 syncMetadata();const m=model.metadata;
 const font=$('studioFont').value.replace(/[^a-zA-Z ]/g,''),size=Math.max(10,Math.min(14,Number($('studioSize').value)||12)),space=Number($('studioSpacing').value)||1;
 let html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(m.title)}</title><style>body{font-family:"${font}",serif;font-size:${size}pt;line-height:${space};max-width:900px;margin:24px auto;padding:20px;color:#111}h1{text-align:center;font-size:1.4em}h2{color:#274c77;font-size:1.12em;margin:1em 0 .35em;break-after:avoid}.meta{border-bottom:1px solid #999;padding-bottom:.8em;margin-bottom:1em}.meta p{margin:0}p{margin:.12em 0}ol,ul{margin:.1em 0 .3em;padding-left:2em}li{margin:.1em 0}li>p{margin:.15em 0}.section{margin-bottom:1em}@media print{body{max-width:none;margin:0;padding:0}.section{break-inside:auto}h2{break-after:avoid}}</style></head><body><h1>${esc(m.title)}</h1><div class="meta">`;
 for(const f of ['author','date','location','service','scripture','theme'])if(m[f])html+=`<p><strong>${esc(f[0].toUpperCase()+f.slice(1))}:</strong> ${esc(m[f])}</p>`;
 html+='</div>';
 for(const section of model.sections){if(section.kind==='introduction' && !section.items.length)continue;html+=`<section class="section"><h2>${esc(section.kind==='main'?section.label+'. '+section.title:section.label)}</h2>`;
 let stack=[],liOpen=[];
 function closeTo(level){while(stack.length>level){if(liOpen[stack.length-1]){html+='</li>';liOpen[stack.length-1]=false;}html+=`</${stack.pop().tag}>`;liOpen.pop();}}
 const depths={subpoint:1,number:2,lower:3,deep_detail:4,bullet:5};
 for(const item of section.items){const kind=item.kind,t=esc(clean(item.text,kind));
  if(listTypes[kind]){
   const level=depths[kind];
   while(stack.length&&stack[stack.length-1].depth>level)closeTo(stack.length-1);
   if(stack.length&&stack[stack.length-1].depth===level){
    const [wanted]=listTypes[kind];
    if(stack[stack.length-1].tag===wanted){if(liOpen[liOpen.length-1])html+='</li>';html+=`<li>${t}`;liOpen[liOpen.length-1]=true;continue;}
    closeTo(stack.length-1);
   }
   // New list must be inside previous li. If the source skipped levels, nest at nearest available parent.
   const [tag,style]=listTypes[kind];html+=`<${tag} style="list-style-type:${style}">`;stack.push({tag,depth:level});liOpen.push(false);
   html+=`<li>${t}`;liOpen[liOpen.length-1]=true;
  }else if(stack.length&&liOpen[liOpen.length-1])html+=`<p>${t}</p>`;
  else{closeTo(0);html+=`<p>${t}</p>`;}
 }
 closeTo(0);html+='</section>';
 }
 return html+'</body></html>';
}
// The Studio's existing Export HTML and publication package both call htmlOutput at action time.
const original=htmlOutput;
htmlOutput=function(){return $('mode').value==='preserve'?original():standardOutput();};
for(const id of ['studioFont','studioSize','studioSpacing'])$(id).addEventListener('change',()=>{if(typeof model!=='undefined'&&model)preview();});
})();
