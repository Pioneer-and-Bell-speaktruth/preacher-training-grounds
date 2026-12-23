/* PTG Studio Phase 9.3E - structural importer and universal line-type control. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const romanPrefix = /^(?:VIII|VII|VI|IV|III|II|IX|X|V|I)\s*\.\s*/;
const romanHeading = /^(VIII|VII|VI|IV|III|II|IX|X|V|I)[.)]\s*(\S.*)$/;
const named = /^(?:(?:VIII|VII|VI|IV|III|II|IX|X|V|I)\s*[.)]\s*)?(INTRODUCTION|CONCLUSION|INVITATION)\s*:?\s*$/i;
const clean = s => String(s||'').trim();
const strip = s => clean(s).replace(romanPrefix,'').trim();
const label = k => k[0].toUpperCase()+k.slice(1)+':';
const refresh = () => { renumber(); changed=true; outline(); preview(); };
const oldStructure = structure;
structure = function(parsed, mode) {
 const raw=parsed.raw||[];
 const explicit=raw.filter(r=>romanHeading.test(r.text)&&!r.list).length;
 if(explicit<2) {
   const result=oldStructure(parsed,mode);
   for(const s of result.sections) if(s.kind==='main') {
     const m=named.exec(s.title||'');
     if(m){s.kind=m[1].toLowerCase();s.label=label(s.kind);delete s.title;}
     else s.title=strip(s.title);
   }
   let n=0;for(const s of result.sections)if(s.kind==='main')s.label=roman(++n);
   return result;
 }
 const sections=[{kind:'introduction',label:'Introduction:',items:[]}];
 let current=sections[0];
 let lastSubpoint=false;
 let expectedMain=1;
 let nextLetter=0;
 const addSection=(kind,title='')=>{current={kind,label:kind==='main'?'':label(kind),items:[]};if(kind==='main')current.title=strip(title);sections.push(current);lastSubpoint=false;nextLetter=0;};
 for(const r of raw){
  const t=clean(r.text);if(!t)continue;
  if(/^theme\s*:/i.test(t))continue;
  const namedMatch=named.exec(t);
  if(namedMatch){addSection(namedMatch[1].toLowerCase());continue;}
  const main=(!r.list)&&romanHeading.exec(t);
  if(main && main[1]===roman(expectedMain)){addSection('main',main[2]);expectedMain++;continue;}
  let item;
  const letter=/^([A-Z])\s*\.\s*(\S.*)$/i.exec(t);
  const number=/^(\d+)\s*\.\s*(\S.*)$/.exec(t);
  const lower=/^([a-z])\s*\.\s*(\S.*)$/.exec(t);
  const deep=/^([ivx]+)\s*\.\s*(\S.*)$/i.exec(t);
  if(letter&&letter[1]===letter[1].toUpperCase()) {item={kind:'subpoint',label:letter[1],text:letter[2]};lastSubpoint=true;nextLetter=letter[1].charCodeAt(0)-64;}
  else if(number){item={kind:'number',text:number[2],numId:'typed',level:0};}
  else if(deep){item={kind:'deep_detail',text:deep[2],numId:'typed',level:0};}
  else if(lower){item={kind:'lower',text:lower[2],numId:'typed',level:0};}
  else if(r.list?.format==='upperLetter'||r.list?.format==='lowerLetter'&&r.list?.level===0){nextLetter++;item={kind:'subpoint',label:String.fromCharCode(64+Math.min(nextLetter,26)),text:t};lastSubpoint=true;}
  else if(r.list?.kind==='number'){item={kind:'number',text:t,numId:r.list.numId,level:r.list.level||0};}
  else if(r.list?.kind==='bullet'&&lastSubpoint&&t.length<110){item={kind:'subpoint',label:'',text:t};}
  else if(r.list?.kind==='bullet'){item={kind:'bullet',text:t,numId:r.list.numId,level:r.list.level||0};}
  else if(/^transition\b/i.test(t)){item={kind:'transition',text:t};}
  else item={kind:'text',text:t};
  current.items.push(item);
 }
 let n=0;for(const s of sections)if(s.kind==='main')s.label=roman(++n);
 return {source:parsed.source,mode,metadata:{...parsed.meta},sections,headers:parsed.headers,footers:parsed.footers};
};
// One control accepts both headings and ordinary paragraphs.
const oldControl=$('studioSectionType')?.parentElement;
if(oldControl)oldControl.remove();
const oldKind=$('kind')?.closest('.mt-3');
if(oldKind)oldKind.style.display='none';
const box=document.createElement('div');box.className='mt-3';
const caption=document.createElement('label');caption.className='form-label';caption.textContent='Change Selected Line To';caption.htmlFor='ptgLineRole';
const select=document.createElement('select');select.className='form-select';select.id='ptgLineRole';
const choices=[['main','Main Point (I., II., III.)'],['introduction','Introduction'],['conclusion','Conclusion'],['invitation','Invitation'],['subpoint','Lettered Subpoint (A., B., C.)'],['number','Numbered Detail (1., 2., 3.)'],['lower','Lowercase Detail (a., b., c.)'],['deep_detail','Roman Detail (i., ii., iii.)'],['bullet','Bullet'],['text','Ordinary Paragraph'],['transition','Transition']];
for(const [value,text] of choices){const opt=document.createElement('option');opt.value=value;opt.textContent=text;select.append(opt);}
const button=document.createElement('button');button.className='btn btn-outline-info btn-sm mt-2';button.type='button';button.textContent='Apply Selected Line Type';
box.append(caption,select,button);
($('saveLine')?.parentElement||$('outline')).after(box);
const updateSelection=choose;
choose=function(si,ii){updateSelection(si,ii);const s=model.sections[si];select.value=ii===null?s.kind:s.items[ii].kind;};
function itemFromHeading(s){return {kind:'text',text:s.title||s.label};}
function changeRole(){
 if(!model||!selected)throw Error('Select a line in the Outline Editor first.');
 const si=selected.si,ii=selected.ii,sec=model.sections[si],role=select.value;
 const sectionRole=['main','introduction','conclusion','invitation'].includes(role);
 if(ii===null){
   if(sectionRole){
     if(role==='main'){sec.kind='main';sec.title=strip(clean($('textEdit').value)||sec.title||sec.label);}
     else {sec.kind=role;sec.label=label(role);delete sec.title;}
   } else {
     if(si===0)throw Error('The first Introduction section cannot be demoted.');
     const prior=model.sections[si-1];
     const item=itemFromHeading(sec);item.kind=role;
     if(role==='subpoint')item.label='';
     prior.items.push(item,...sec.items);
     model.sections.splice(si,1);
     selected={si:si-1,ii:prior.items.length-sec.items.length-1};
   }
 } else {
   const item=sec.items[ii];
   if(sectionRole){
     const text=clean($('textEdit').value)||item.text;
     const rest=sec.items.splice(ii+1);
     sec.items.splice(ii,1);
     const newSection={kind:role,label:role==='main'?'':label(role),items:rest};
     if(role==='main')newSection.title=strip(text);
     model.sections.splice(si+1,0,newSection);
     selected={si:si+1,ii:null};
   }else{
     const text=clean($('textEdit').value)||item.text;
     Object.keys(item).forEach(key=>delete item[key]);
     item.kind=role;item.text=text;
     if(role==='subpoint')item.label='';
     if(['number','lower','deep_detail','bullet'].includes(role)){item.numId='manual';item.level=0;}
   }
 }
 refresh();
 const s=model.sections[selected.si];$('textEdit').value=selected.ii===null?(s.title||s.label):s.items[selected.ii].text;
 setStatus('Selected line changed. Check the preview; HTML and JSON exports use the new structure.');
}
button.onclick=()=>{try{changeRole();}catch(e){setStatus(e.message);alert(e.message);}};
// Keep edits synchronized and strip duplicated numerals on main headings.
$('saveLine').onclick=()=>{
 try{
  if(!model||!selected)throw Error('Select a line first.');
  const v=clean($('textEdit').value);if(!v)throw Error('Text cannot be blank.');
  const sec=model.sections[selected.si];
  if(selected.ii===null){
   if(sec.kind==='main')sec.title=strip(v);
   else sec.label=v.replace(/:+$/,'')+':';
  }else sec.items[selected.ii].text=v;
  refresh();setStatus('Edit saved in preview and export.');
 }catch(e){setStatus(e.message);alert(e.message);}
};
// Promotion is still available; use same universal operation.
$('promote').onclick=()=>{select.value='main';try{changeRole();}catch(e){alert(e.message);}};
})();
