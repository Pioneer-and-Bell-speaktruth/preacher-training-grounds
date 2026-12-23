/* PTG Studio: fix composite DOCX header metadata and editable section headings. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
// Read DOCX through existing parser, then separate a composite header only if detected.
const readOriginal=readDocx;
readDocx=async function(file){
 const parsed=await readOriginal(file),m=parsed.meta;
 if(!window.JSZip)return parsed;
 const zip=await JSZip.loadAsync(await file.arrayBuffer());
 const names=Object.keys(zip.files).filter(n=>/^word\/header\d+\.xml$/.test(n)).sort();
 const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const descendants=(node,name)=>Array.from(node?.getElementsByTagNameNS(W,name)||[]);
 const txt=node=>descendants(node,'t').map(x=>x.textContent).join('').trim();
 for(const name of names){
  const xml=new DOMParser().parseFromString(await zip.file(name).async('string'),'application/xml');
  // Word headers frequently use a three-cell table: location | title | service.
  for(const row of descendants(xml,'tr')){
   const cells=Array.from(row.children).filter(e=>e.localName==='tc');
   if(cells.length>=3){const values=cells.map(txt);
    if(values[0]&&values[1]&&values[2]){m.location=values[0];m.title=values[1];m.service=values[2];return parsed;}
   }
  }
  // Alternative: one paragraph with tabs between the three displayed fields.
  for(const para of descendants(xml,'p')){
   const parts=[''];for(const child of descendants(para,'r')){
    for(const x of child.children){if(x.localName==='tab'||x.localName==='ptab')parts.push('');else if(x.localName==='t')parts[parts.length-1]+=x.textContent;}
   }
   const values=parts.map(x=>x.trim()).filter(Boolean);
   if(values.length>=3){m.location=values[0];m.title=values[1];m.service=values.slice(2).join(' ');return parsed;}
  }
 }
 // Never guess the title from concatenated header text when no structural separator exists.
 // Retain parsed metadata for manual review in that uncommon case.
 return parsed;
};
// Existing handler refuses edits to Introduction, Conclusion and Invitation headings.
const save=$('saveLine');if(save){save.onclick=()=>{
 try{
  if(!model||!selected)throw Error('Select a heading or line first.');
  const sec=model.sections[selected.si],value=$('textEdit').value.trim();
  if(!value)throw Error('Heading or paragraph cannot be blank.');
  if(selected.ii===null){
   if(sec.kind==='main')sec.title=value;
   else if(['introduction','conclusion','invitation'].includes(sec.kind))sec.label=value.replace(/:+$/,'')+':';
   else sec.label=value;
  }else sec.items[selected.ii].text=value;
  changed=true;outline();preview();setStatus('Changes saved in this session. Export to keep them.');
 }catch(e){setStatus('Edit not saved: '+e.message);}
};}
// Make these section labels end with a colon in the exported and previewed HTML.
const previous=htmlOutput;
htmlOutput=function(){let html=previous();for(const name of ['Introduction','Conclusion','Invitation']){
 html=html.replace(new RegExp(`<h2>${name}</h2>`,'g'),`<h2>${name}:</h2>`);
 }return html;};
})();
