/* Preacher Training Grounds - Studio DOCX export v2. Uses existing htmlOutput(). */
(()=>{'use strict';
const clean=s=>String(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
const roman=/^(?:I|II|III|IV|V|VI|VII|VIII|IX|X)\.\s+/i;
const section=/^(Introduction|Conclusion|Invitation)\s*:\s*$/i;
const prefix=/^(?:[A-Z]|\d+|[a-z]|(?:i|ii|iii|iv|v|vi))\.\s+/;
function install(){
 if(document.getElementById('ptg-studio-word-v2'))return;
 const btn=document.createElement('button');btn.id='ptg-studio-word-v2';btn.type='button';btn.className='btn btn-primary';btn.textContent='Download Editable Word (.docx)';
 const target=[...document.querySelectorAll('button')].find(x=>/export html|download html/i.test(x.textContent));
 if(target)target.after(btn);else (document.querySelector('main')||document.body).append(btn);
 btn.addEventListener('click',async()=>{
 try{
 const d=window.docx;if(!d?.Document||!d?.Packer)throw Error('DOCX library not loaded.');
 if(typeof window.htmlOutput!=='function')throw Error('Studio htmlOutput() is unavailable.');
 const html=window.htmlOutput();const dom=new DOMParser().parseFromString(html,'text/html');
 dom.querySelectorAll('script,style,nav,button').forEach(x=>x.remove());
 const root=dom.querySelector('.sermon-document,.sermon-preview,.sermon-content,article,main')||dom.body;
 const items=[];let lastSection='';
 const add=(text,kind,level=0)=>{text=clean(text);if(!text)return;
  if(kind==='section'){text=text.replace(/\s*:\s*$/, '')+':';if(lastSection===text)return;lastSection=text;}else if(kind!=='meta')lastSection='';
  items.push({text,kind,level});};
 function visit(el,level=0){if(el.nodeType!==1)return;const tag=el.tagName.toLowerCase();
  if(['ul','ol'].includes(tag)){[...el.children].forEach(li=>visit(li,level+1));return;}
  if(tag==='li'){
   const clone=el.cloneNode(true);clone.querySelectorAll('ul,ol').forEach(x=>x.remove());
   let t=clean(clone.textContent);const type=el.parentElement?.tagName.toLowerCase();
   if(type==='ul'&&!/^[•\-*]\s/.test(t))t='• '+t;
   add(t,'list',level);[...el.children].filter(x=>['UL','OL'].includes(x.tagName)).forEach(x=>visit(x,level));return;
  }
  if(['p','h1','h2','h3','h4','h5','h6'].includes(tag)){
   const t=clean(el.textContent);if(!t)return;
   if(section.test(t))add(t,'section');
   else if(roman.test(t)||/^h[2-4]$/.test(tag)&&/^\s*(?:[IVX]+\.)\s/.test(t))add(t,'main');
   else if(/^h[1-6]$/.test(tag))add(t,'heading');
   else if(/^[•\-*]\s/.test(t)||prefix.test(t))add(t,'list',Math.max(1,level));
   else add(t,'body');return;
  }
  [...el.children].forEach(x=>visit(x,level));
 }
 visit(root);
 if(!items.length)throw Error('No sermon content found in Studio export.');
 // Avoid duplicating the same adjacent Introduction/Conclusion/Invitation heading.
 const filtered=items.filter((it,i)=>!(it.kind==='section'&&i>0&&items[i-1].kind==='section'&&items[i-1].text===it.text));
 const make=(it)=>new d.Paragraph({children:[new d.TextRun({text:it.text,bold:['main','section','heading'].includes(it.kind),color:['main','section','heading'].includes(it.kind)?'274C77':'111111',font:'Times New Roman',size:24})],spacing:{before:it.kind==='main'?160:it.kind==='section'?130:0,after:it.kind==='main'?90:it.kind==='section'?70:40,line:240},indent:it.kind==='list'?{left:Math.min(1080,Math.max(1,it.level)*360),hanging:180}:undefined,keepNext:['main','section','heading'].includes(it.kind)});
 const footer=new d.Footer({children:[new d.Paragraph({alignment:d.AlignmentType.CENTER,children:[new d.TextRun({text:'Page ',font:'Times New Roman',size:20}),new d.TextRun({children:[d.PageNumber.CURRENT],font:'Times New Roman',size:20}),new d.TextRun({text:' of ',font:'Times New Roman',size:20}),new d.TextRun({children:[d.PageNumber.TOTAL_PAGES],font:'Times New Roman',size:20})]})]});
 const doc=new d.Document({styles:{default:{document:{run:{font:'Times New Roman',size:24}}}},sections:[{properties:{page:{margin:{top:720,bottom:720,left:900,right:900}}},children:filtered.map(make),footers:{default:footer}}]});
 const blob=await d.Packer.toBlob(doc);const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(clean(dom.querySelector('h1')?.textContent)||'Sermon').replace(/[^a-z0-9_-]+/gi,'_').slice(0,70)+'-studio.docx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
 }catch(e){alert('Word export: '+e.message);console.error(e);}
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
})();
