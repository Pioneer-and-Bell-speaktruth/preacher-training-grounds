/* PTG Phase 9.1C v3: Review-before-import. Preserves existing handout renderer. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const old=$('outlineImport'),source=$('outlinePaste'),host=$('pointEditors');
if(!old||!source||!host)return;
const roman=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX'];
const clean=s=>String(s).replace(/^\s*(?:[•*]|[-–])\s+/,'').replace(/\s+/g,' ').trim();
const scripture=/\b(?:[1-3]\s*)?(?:Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|Samuel|Kings|Chronicles|Ezra|Nehemiah|Esther|Job|Psalms?|Proverbs|Ecclesiastes|Isaiah|Jeremiah|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|Corinthians|Galatians|Ephesians|Philippians|Colossians|Thessalonians|Timothy|Titus|Philemon|Hebrews|James|Peter|Jude|Revelation|Gen\.?|Exod\.?|Ps\.?|Prov\.?|Matt\.?|Rom\.?|Eph\.?|Col\.?|Tim\.?)\s*\d+\s*:\s*\d+/i;
const mode=document.createElement('select');mode.id='importMode';mode.className='form-select mb-2';
for(const [value,label] of [['guided','Guided Congregational Notes (recommended)'],['detailed','Detailed Teaching Handout']]){const o=document.createElement('option');o.value=value;o.textContent=label;mode.append(o);}old.before(mode);
const hint=document.createElement('p');hint.className='small';hint.textContent='Review all main points, subpoints, and supporting details before importing. Uncheck anything that should not appear on the handout. The original sermon is not changed.';mode.before(hint);
const button=old.cloneNode(true);button.textContent='Review Outline Before Importing';old.replaceWith(button); // removes old import click handlers
const review=document.createElement('section');review.id='ptgImportReview';review.className='card bg-secondary text-light p-3 mt-3 mb-4 no-print';review.hidden=true;button.after(review);
let draft=null;
function parse(text){
 const result={points:[],intro:[],conclusion:[],unassigned:[]};let current=null,sub=null,phase='intro',nextMain=0,nextLetter=0;
 for(const raw of text.split(/\r?\n/)){
  let line=raw.trim();if(!line||/^notes\s*:\s*_+/i.test(line)||/^_+$/.test(line))continue;
  line=line.replace(/^#{1,4}\s*/, '').trim();
  if(/^introduction\s*:?$/i.test(line)){phase='intro';continue;}
  if(/^conclusion\s*:?$/i.test(line)){phase='conclusion';current=null;sub=null;continue;}
  if(/^(?:extra verses for study|takeaway)\s*:?/i.test(line)){phase='ignore';current=null;sub=null;continue;}
  if(phase==='ignore')continue;
  const main=line.match(/^([IVXLCDM]+)[.)]\s+(.+)$/);
  if(main&&main[1]===roman[nextMain]){
   current={title:clean(main[2]),subs:[],loose:[]};result.points.push(current);sub=null;phase='points';nextMain++;nextLetter=0;continue;
  }
  const letter=line.match(/^([A-Z])[.)]\s+(.+)$/);
  if(current&&letter&&letter[1]===String.fromCharCode(65+nextLetter)){
   sub={title:clean(letter[2]),details:[]};current.subs.push(sub);nextLetter++;continue;
  }
  if(phase==='intro')result.intro.push(clean(line));
  else if(phase==='conclusion')result.conclusion.push(clean(line));
  else if(sub)sub.details.push(clean(line));
  else if(current)current.loose.push(clean(line));
  else result.unassigned.push(clean(line));
 }
 if(!result.points.length)throw Error('No sequential Roman-numeral headings found. Start with I. followed by II., III., etc.');
 if(result.points.length>50)throw Error('More than 50 main points; please check the pasted outline.');
 return result;
}
function element(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function check(label,checked=true){const wrap=element('label',undefined,'d-flex align-items-start gap-2 mb-2');const box=document.createElement('input');box.type='checkbox';box.checked=checked;box.className='form-check-input mt-1';wrap.append(box,element('span',label));return {wrap,box};}
function renderReview(){review.replaceChildren();review.hidden=false;
 review.append(element('h3','Review the Congregational Handout','h5'),element('p',`Found ${draft.points.length} main points and ${draft.points.reduce((n,p)=>n+p.subs.length,0)} lettered subpoints. Select only what listeners need. Nothing has been imported yet.`,'small'));
 const selected=[];let detailCount=0;
 draft.points.forEach((p,i)=>{
  const section=element('div',undefined,'border rounded p-2 mb-3');const main=check(`${roman[i]}. ${p.title}`);main.wrap.classList.add('fw-bold');section.append(main.wrap);
  const subs=[];
  p.subs.forEach((s,j)=>{
   const item=element('div',undefined,'ms-3 mb-2');const sub=check(`${String.fromCharCode(65+j)}. ${s.title}`);item.append(sub.wrap);
   const details=[];
   s.details.forEach((d,k)=>{const keep=mode.value==='detailed'?k<4:(k===0||scripture.test(d)&&k<2);const detail=check(d,keep);detail.wrap.classList.add('ms-3','small');item.append(detail.wrap);details.push(detail.box);detailCount++;});
   subs.push({sub:sub.box,details,title:s.title});section.append(item);
  });
  const loose=[];
  p.loose.forEach((d,k)=>{const item=check('Unassigned detail: '+d,false);item.wrap.classList.add('ms-3','small');section.append(item.wrap);loose.push({box:item.box,text:d});});
  selected.push({main:main.box,subs,loose,title:p.title});review.append(section);
 });
 if(draft.unassigned.length)review.append(element('p',`${draft.unassigned.length} unassigned lines were not included. Review the source outline for numbering issues.`,'text-warning small'));
 const actions=element('div',undefined,'d-flex flex-wrap gap-2');const apply=element('button','Import Selected Outline','btn btn-success');apply.type='button';const cancel=element('button','Cancel Review','btn btn-outline-light');cancel.type='button';actions.append(apply,cancel);review.append(actions);
 cancel.addEventListener('click',()=>{review.hidden=true;review.replaceChildren();draft=null;});
 apply.addEventListener('click',()=>{
  const output=selected.filter(p=>p.main.checked).map(p=>{
   const subs=p.subs.filter(s=>s.sub.checked);return {title:p.title,subpoints:subs.map(s=>s.title).join('\n'),details:subs.flatMap((s,j)=>s.details.filter(b=>b.checked).map(b=>`${String.fromCharCode(65+j)}: ${b.parentElement.querySelector('span').textContent}`)).concat(p.loose.filter(x=>x.box.checked).map(x=>x.text)).join('\n')};
  });
  if(!output.length){$('message').textContent='Select at least one main point.';return;}
  if(!confirm(`Import ${output.length} selected main points? This replaces the current outline. Save your handout project first if needed.`))return;
  // Apply through existing builder controls to preserve its state and saved JSON format.
  while(host.querySelectorAll('[data-point]').length<output.length)$('addPoint').click();
  while(host.querySelectorAll('[data-point]').length>output.length){const cards=[...host.querySelectorAll('[data-point]')];cards[cards.length-1].querySelector('button')?.click();}
  [...host.querySelectorAll('[data-point]')].forEach((card,i)=>{for(const [key,value] of Object.entries(output[i])){const input=card.querySelector(`[data-${key}]`);if(input){input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));}}});
  for(const [id,arr] of [['introduction',draft.intro],['conclusion',draft.conclusion]]){const input=$(id);if(input&&arr.length){input.value=arr.slice(0,mode.value==='guided'?3:6).join('\n');input.dispatchEvent(new Event('input',{bubbles:true}));}}
  review.hidden=true;review.replaceChildren();draft=null;$('message').textContent=`Imported ${output.length} main points. Review the live preview before printing.`;
 });
}
button.addEventListener('click',()=>{try{draft=parse(source.value);renderReview();review.scrollIntoView({behavior:'smooth',block:'start'});}catch(err){$('message').textContent='Import review unavailable: '+err.message;}});
})();
