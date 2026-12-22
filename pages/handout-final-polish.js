/* PTG handout final polish: print/preview cleanup and matching Word export. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const preview=$('preview');if(!preview)return;
const tidy=s=>String(s||'').replace(/^\s*(?:[•*o]\s+)?\d+[.)]\s+/,'').replace(/^\s*[•*o]\s+/,'').trim();
function polish(){
  // Only alter visible preview, never source fields or saved sermon text.
  const intro=Array.from(preview.querySelectorAll('section')).find(s=>s.querySelector('h2')?.textContent.trim()==='Introduction');
  if(intro){intro.querySelectorAll('li').forEach(li=>{li.textContent=li.textContent.replace(/^\s*[A-Z][.)]\s+/,'');});}
  preview.querySelectorAll('section ol[type="A"] > li > ul > li').forEach(li=>{
    const original=li.textContent;
    // Numbering is inherited from manuscript, not meaningful in congregational bullets.
    const cleaned=tidy(original);if(cleaned!==original)li.textContent=cleaned;
  });
}
let busy=false;
const observer=new MutationObserver(()=>{if(busy)return;busy=true;queueMicrotask(()=>{observer.disconnect();polish();observer.observe(preview,{childList:true,subtree:true});busy=false;});});
observer.observe(preview,{childList:true,subtree:true});polish();
window.addEventListener('beforeprint',polish);
// Add a separate styled Word option; retain existing export for backwards compatibility.
const old=$('printHandout');if(!old)return;
const button=document.createElement('button');button.type='button';button.className='btn btn-outline-info';button.textContent='Download Word (Match Handout Formatting)';old.after(button);
const lines=s=>String(s||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const get=id=>$(id)?.value||'';
const roman=n=>{let o='';for(const [v,c] of [[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=v){o+=c;n-=v;}return o;};
function groups(p){const subs=lines(p.subpoints).map(t=>({text:t,details:[]}));let last=0,sequence=0;
for(const line of lines(p.details)){
 const m=line.match(/^([A-Z]):\s*(.*)$/);if(m){const i=m[1].charCodeAt(0)-65;if(subs[i]){subs[i].details.push(tidy(m[2]));last=i;}}
 else if(subs.length){const i=sequence<subs.length?sequence++:last;subs[i].details.push(tidy(line));}
}return subs;}
button.addEventListener('click',async()=>{
 try{
 const d=window.docx;if(!d?.Document||!d?.Packer)throw Error('Word export library unavailable. Refresh the page while connected to the internet.');
 const font=get('ptgFontFamily')||'Times New Roman',pt=Number(get('ptgFontSize')||12),line=Number(get('ptgLineSpacing')||1);
 const spacing=Math.round(240*line),children=[];
 const para=(text,{bold=false,blue=false,indent=0,keep=false,size=pt}={})=>new d.Paragraph({children:[new d.TextRun({text:String(text),font,size:Math.round(size*2),bold,color:blue?'274C77':'111111'})],spacing:{line:spacing,after:0,before:0},indent:indent?{left:indent}:undefined,keepNext:keep});
 const heading=(text,level=1)=>children.push(para(text,{bold:true,blue:true,size:level===1?pt+2:pt+1,keep:true}));
 children.push(para('Notes: '+(get('title')||'Untitled Sermon'),{bold:true,blue:true,size:pt+4}));
 if(get('thought'))children.push(para(get('thought')));
 if(get('scripture'))children.push(para('Scripture Reading: '+get('scripture'),{bold:true}));
 children.push(para([get('location'),get('date'),get('service')==='Other'?get('customService'):get('service')].filter(Boolean).join(' | ')));
 if(get('introduction')){heading('Introduction',2);for(const x of lines(get('introduction')))children.push(para(x.replace(/^[A-Z][.)]\s+/,''),{indent:250}));}
 const cards=[...$('pointEditors').querySelectorAll('[data-point]')];
 cards.forEach((card,i)=>{
 const p={title:card.querySelector('[data-title]')?.value||'',subpoints:card.querySelector('[data-subpoints]')?.value||'',details:card.querySelector('[data-details]')?.value||''};
 heading(roman(i+1)+'. '+p.title);
 groups(p).forEach((s,j)=>{children.push(para(String.fromCharCode(65+j)+'. '+s.text,{indent:250,keep:!!s.details.length}));s.details.forEach(t=>children.push(para('• '+t,{indent:560})));});
 if($('showNotes')?.checked){for(let j=0;j<Number(get('notesLines')||0);j++)children.push(para('________________________________________________________'));}
 });
 if(get('conclusion')){heading('Conclusion',2);lines(get('conclusion')).forEach(t=>children.push(para(t.replace(/^[A-Z][.)]\s+/,''),{indent:250})));}
 if(get('extra')){heading('Extra Verses for Study',2);lines(get('extra')).forEach(t=>children.push(para('• '+t,{indent:250})));}
 if($('showTakeaway')?.checked&&get('takeaway')){
 heading('Takeaway',2);
 const rows=lines(get('takeaway')).map(t=>{const [left,...rest]=t.split('|');return new d.TableRow({children:[new d.TableCell({children:[para(left.trim(),{bold:true})]}),new d.TableCell({children:[para(rest.join('|').trim())]})]});});
 children.push(new d.Table({rows,width:{size:100,type:d.WidthType.PERCENTAGE}}));
 }
 const doc=new d.Document({sections:[{properties:{page:{margin:{top:900,bottom:900,left:900,right:900}}},children}]});
 const blob=await d.Packer.toBlob(doc),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=(get('title')||'Congregational-Handout').replace(/[^a-z0-9 -]/gi,'').trim().replace(/\s+/g,'-')+'-formatted.docx';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
 if($('message'))$('message').textContent='Formatted Word document downloaded.';
 }catch(e){if($('message'))$('message').textContent='Word export failed: '+e.message;}
});
})();
