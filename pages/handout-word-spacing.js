/* PTG Word export v2: single-spaced body, deliberate section gaps, page numbers. */
(()=>{'use strict';
const $=id=>document.getElementById(id),print=$('printHandout');if(!print)return;
const old=[...document.querySelectorAll('button')].filter(b=>/Download (Editable )?Word|Download Word \(Match Handout Formatting\)/i.test(b.textContent));
old.forEach(b=>b.hidden=true);
const btn=document.createElement('button');btn.type='button';btn.className='btn btn-primary';btn.textContent='Download Word (Formatted + Page Numbers)';print.after(btn);
const lines=s=>String(s||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const get=id=>$(id)?.value||'';
const romans=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV'];
const strip=s=>s.replace(/^\s*(?:[•*]\s*)?(?:\d+[.)]|[A-Z][.)])\s+/,'').replace(/^\s*[•*]\s*/, '').trim();
function groups(card){const sub=lines(card.querySelector('[data-subpoints]')?.value).map(text=>({text,details:[]}));let last=null,seq=0;
 for(const raw of lines(card.querySelector('[data-details]')?.value)){
  const m=raw.match(/^([A-Z]):\s*(.*)$/);if(m){const i=m[1].charCodeAt(0)-65;if(sub[i]){sub[i].details.push(strip(m[2]));last=i;}}else if(sub.length){const i=last===null?Math.min(seq++,sub.length-1):last;sub[i].details.push(strip(raw));}
 }return sub;
}
btn.addEventListener('click',async()=>{const status=$('message');try{
 const d=window.docx;if(!d?.Document||!d?.Packer||!d?.Footer||!d?.PageNumber)throw Error('Word export library unavailable. Refresh the page while connected to the internet.');
 const font=get('ptgFontFamily')||'Times New Roman',pt=Math.max(10,Math.min(16,Number(get('ptgFontSize'))||12)),mult=[1,1.5,2].includes(Number(get('ptgLineSpacing')))?Number(get('ptgLineSpacing')):1;
 const children=[],gap=240; // 12 points after major sections; no blank paragraphs
 const para=(text,{bold=false,blue=false,indent=0,after=0,before=0,keep=false,size=pt}={})=>new d.Paragraph({children:[new d.TextRun({text:String(text),font,size:Math.round(size*2),bold,color:blue?'274C77':'111111'})],spacing:{line:Math.round(240*mult),lineRule:d.LineRuleType?.AUTO||'auto',before,after},indent:indent?{left:indent}:undefined,keepNext:keep});
 const section=(name)=>children.push(para(name,{bold:true,blue:true,size:pt+1,keep:true}));
 const endSection=()=>{if(children.length){const p=children[children.length-1];if(typeof p.addChildElement==='function'){/* spacing is set by last paragraph at creation; use a short empty paragraph only for section separation */}}};
 const separator=()=>children.push(new d.Paragraph({spacing:{before:0,after:0,line:Math.round(240*mult),lineRule:d.LineRuleType?.AUTO||'auto'},children:[new d.TextRun({text:'',size:Math.round(pt*2),font})]}));
 children.push(para('Notes: '+(get('title')||'Untitled Sermon'),{bold:true,blue:true,size:pt+4}));
 if(get('thought'))children.push(para(get('thought')));
 if(get('scripture'))children.push(para('Scripture Reading: '+get('scripture'),{bold:true}));
 children.push(para([get('location'),get('date'),get('service')==='Other'?get('customService'):get('service')].filter(Boolean).join(' | ')));
 separator(); // after header
 if(get('introduction')){section('Introduction');lines(get('introduction')).forEach(t=>children.push(para(strip(t),{indent:240})));separator();}
 const cards=[...$('pointEditors').querySelectorAll('[data-point]')];
 cards.forEach((card,i)=>{section(`${romans[i]||i+1}. ${card.querySelector('[data-title]')?.value||''}`);
  groups(card).forEach((s,j)=>{children.push(para(`${String.fromCharCode(65+j)}. ${s.text}`,{indent:240,keep:s.details.length>0}));s.details.forEach(t=>children.push(para('• '+t,{indent:560})));});
  if($('showNotes')?.checked){const n=Math.max(0,Math.min(8,Number(get('notesLines'))||0));for(let j=0;j<n;j++)children.push(para('________________________________________________________'));}
  separator(); // after each main point
 });
 if(get('conclusion')){section('Conclusion');lines(get('conclusion')).forEach(t=>children.push(para(strip(t),{indent:240})));separator();}
 if(get('extra')){
  section('Extra Verses for Study');
  const verses=lines(get('extra')).map(strip);
  const midpoint=Math.ceil(verses.length/2);
  const left=verses.slice(0,midpoint),right=verses.slice(midpoint);
  const none={style:d.BorderStyle.NONE,size:0,color:'FFFFFF'};
  const borders={top:none,bottom:none,left:none,right:none,insideHorizontal:none,insideVertical:none};
  const rows=left.map((v,i)=>new d.TableRow({children:[
    new d.TableCell({width:{size:4680,type:d.WidthType.DXA},borders,children:[para('• '+v)]}),
    new d.TableCell({width:{size:4680,type:d.WidthType.DXA},borders,children:[para(right[i]?'• '+right[i]:'')]})
  ]}));
  children.push(new d.Table({rows, columnWidths:[4680,4680],width:{size:9360,type:d.WidthType.DXA},borders}));
  separator();
 }
 if($('showTakeaway')?.checked&&get('takeaway')){
  section('Takeaway');const rows=lines(get('takeaway')).map(t=>{const idx=t.indexOf('|'),a=idx<0?t:t.slice(0,idx),b=idx<0?'':t.slice(idx+1);return new d.TableRow({children:[new d.TableCell({children:[para(a.trim(),{bold:true})]}),new d.TableCell({children:[para(b.trim())]})]});});
  children.push(new d.Table({rows,width:{size:100,type:d.WidthType.PERCENTAGE}}));
 }
 const footer=new d.Footer({children:[new d.Paragraph({alignment:d.AlignmentType.CENTER,children:[new d.TextRun({children:['Page ',d.PageNumber.CURRENT,' of ',d.PageNumber.TOTAL_PAGES],font,size:18})]})]});
 const doc=new d.Document({sections:[{properties:{page:{margin:{top:900,bottom:900,left:900,right:900}}},footers:{default:footer},children}]});
 const blob=await d.Packer.toBlob(doc),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=(get('title')||'Congregational-Handout').replace(/[^a-z0-9 -]/gi,'').trim().replace(/\s+/g,'-')+'-final.docx';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);if(status)status.textContent='Word handout downloaded with section spacing and page numbers.';
 }catch(e){if(status)status.textContent='Word export failed: '+e.message;}
});
})();
