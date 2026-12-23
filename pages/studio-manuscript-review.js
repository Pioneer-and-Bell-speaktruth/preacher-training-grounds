/* PTG Studio Phase 9.3I: optional manuscript review, no automatic changes. */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const host=$('textEdit')?.parentElement;
if(!host)return;
const panel=document.createElement('div');panel.className='border rounded p-3 mt-3';panel.id='ptgManuscriptReview';panel.hidden=true;
const title=document.createElement('strong');title.textContent='Manuscript Review (optional)';
const msg=document.createElement('p');msg.className='small mt-2 mb-2';
const buttons=document.createElement('div');buttons.className='d-flex flex-wrap gap-2';
const makeButton=(text,fn)=>{const b=document.createElement('button');b.type='button';b.className='btn btn-outline-primary btn-sm';b.textContent=text;b.addEventListener('click',fn);buttons.append(b);return b;};
let active=null;const dismissed=new WeakSet();
const invitation=/\b(?:come forward as we stand|as we stand and (?:as we )?sing|respond to (?:the )?invitation|if you need (?:the )?(?:prayers|church)|should we have any need of the church)\b/i;
const trim=s=>String(s||'').trim();
const get=()=>{if(!model||!selected)return null;const s=model.sections[selected.si];return {s,si:selected.si,ii:selected.ii,item:selected.ii===null?null:s.items[selected.ii]};};
const refresh=()=>{changed=true;renumber();outline();preview();show();};
function show(){
 panel.hidden=true;active=null;
 const x=get();if(!x)return;
 const heading=x.ii===null&&x.s.kind==='main'&&trim(x.s.title).length>170;
 const isLast=x.ii!==null&&x.si===model.sections.length-1&&x.ii===x.s.items.length-1;
 const possible=isLast&&invitation.test(trim(x.item?.text));
 if(!heading&&!possible)return;
 if(dismissed.has(heading?x.s:x.item))return;
 active={...x,heading,possible};panel.hidden=false;buttons.replaceChildren();
 if(heading){
  msg.textContent='This heading is unusually long. You can keep it, or review a proposed split that preserves every word.';
  makeButton('Keep Original Heading',()=>{dismissed.add(x.s);show();});
  makeButton('Review Heading Split',()=>{
    const original=trim(x.s.title);
    const proposal='The Different Types of Love';
    const suggested=prompt('Suggested shorter heading (edit or cancel):',proposal);
    if(suggested===null)return;
    const short=trim(suggested);if(!short){alert('Enter a heading.');return;}
    if(!confirm('Heading: '+short+'\n\nThe original complete heading will become the first paragraph beneath it. Apply?'))return;
    x.s.title=short;
    x.s.items.unshift({kind:'text',text:original});
    refresh();setStatus('Heading split. All original wording is preserved in the first paragraph.');
  });
 }else{
  msg.textContent='This final paragraph may be an invitation. Review before creating a separate Invitation section.';
  makeButton('Keep as Paragraph',()=>{dismissed.add(x.item);show();});
  makeButton('Make Invitation Section',()=>{
   if(!confirm('Move this paragraph into a separate Invitation section?'))return;
   const text=x.item.text;
   x.s.items.splice(x.ii,1);
   model.sections.splice(x.si+1,0,{kind:'invitation',label:'Invitation:',items:[{kind:'text',text}]});
   selected={si:x.si+1,ii:null};refresh();setStatus('Invitation section created; original wording preserved.');
  });
 }
}
panel.append(title,msg,buttons);host.append(panel);
// Keep the review synchronized with the existing Outline Editor selection.
const oldChoose=choose;
choose=function(...args){const out=oldChoose.apply(this,args);show();return out;};
const oldStructure=structure;
structure=function(...args){const result=oldStructure.apply(this,args);setTimeout(show,0);return result;};
})();
