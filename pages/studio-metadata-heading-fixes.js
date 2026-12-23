/* PTG Studio: fix composite DOCX header metadata and editable section headings. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
// Read DOCX through existing parser, then separate a composite header only if detected.
const readOriginal=readDocx;
readDocx=async function(file){
 const parsed=await readOriginal(file),m=parsed.meta;
 const filename=file.name.replace(/\.docx$/i,'').replace(/[_]+/g,' ').trim();
 const header=(parsed.headers||[]).join(' ').replace(/\s+/g,' ').trim();
 const serviceMatch=header.match(/\b(?:Sunday\s+(?:Morning|Evening)(?:\s*(?:&|and|\/)\s*Evening)?|Wednesday\s+Evening|Gospel\s+Meeting|Bible\s+Class)\b/i);
 if(!m.service&&serviceMatch)m.service=serviceMatch[0];
 // When title contains both location and service, use filename as a safe fallback.
 const composite=(m.title||'').toLowerCase();
 if((m.location&&composite.includes(m.location.toLowerCase()))||(m.service&&composite.includes(m.service.toLowerCase()))){
  let extracted=header;
  if(m.location)extracted=extracted.replace(m.location,'');
  if(m.service)extracted=extracted.replace(m.service,'');
  extracted=extracted.replace(/^[\s|:;,-]+|[\s|:;,-]+$/g,'').trim();
  m.title=extracted.length>=4&&extracted.length<140?extracted:filename;
 }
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
