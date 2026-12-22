/* PTG Phase 9.1C: conservative outline importer, loaded AFTER handout builder. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const old=$('outlineImport'),source=$('outlinePaste'),points=$('pointEditors');
if(!old||!source||!points)return;
const mode=document.createElement('select');mode.id='importMode';mode.className='form-select mb-2';
[['guided','Guided Congregational Notes (recommended)'],['detailed','Detailed Teaching Handout']].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;mode.append(o);});
old.before(mode);
const hint=document.createElement('p');hint.className='small';hint.textContent='Only seven sequential Roman-numeral headings count as seven main points. Introduction and conclusion are separate. The importer keeps a limited number of supporting details; review the preview before printing.';mode.before(hint);
const button=old.cloneNode(true);old.replaceWith(button);
const roman=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX'];
const clean=s=>s.replace(/^[\s•*\-]+/,'').replace(/\s+/g,' ').trim();
const scripture=/\b(?:Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|Samuel|Kings|Chronicles|Ezra|Nehemiah|Esther|Job|Psalm|Psalms|Proverbs|Ecclesiastes|Isaiah|Jeremiah|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|Corinthians|Galatians|Ephesians|Philippians|Colossians|Thessalonians|Timothy|Titus|Philemon|Hebrews|James|Peter|Jude|Revelation|Gen\.?|Exod\.?|Ps\.?|Prov\.?|Matt\.?|Rom\.?|Eph\.?|Col\.?|Tim\.?)\s*\d+\s*:\s*\d+/i;
function parse(text,kind){
 const raw=text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 const result={points:[],intro:[],conclusion:[],warnings:[]};
 let section='intro',current=null,sub=null,expected=0;
 for(const original of raw){
  const line=original.replace(/^[•]\s*/, '').trim();
  if(/^introduction\s*[:.]?$/i.test(line)){section='intro';current=null;sub=null;continue;}
  if(/^conclusion\s*[:.]?$/i.test(line)){section='conclusion';current=null;sub=null;continue;}
  if(/^invitation\s*[:.]?$/i.test(line)){section='skip';current=null;sub=null;continue;}
  // Case sensitive, ordered and heading-like: prevents C. / D. and I. subpoint confusion.
  const heading=line.match(/^([IVXLCDM]+)[.)]\s+(.+)$/);
  if(heading && roman[expected]===heading[1] && heading[2].length<=180){
   current={title:heading[2],subs:[],loose:[]};result.points.push(current);expected++;section='point';sub=null;continue;
  }
  if(section==='skip')continue;
  if(section==='intro'){if(result.intro.length<8)result.intro.push(clean(line));continue;}
  if(section==='conclusion'){if(result.conclusion.length<8)result.conclusion.push(clean(line));continue;}
  if(!current)continue;
  const m=line.match(/^([A-Z])[.)]\s+(.+)$/);
  if(m && m[1].charCodeAt(0)-65===current.subs.length && m[2].length<=300){
   sub={title:m[2],details:[]};current.subs.push(sub);continue;
  }
  if(sub)sub.details.push(clean(line));else current.loose.push(clean(line));
 }
 if(!result.points.length)throw Error('No sequential Roman-numeral main points found. Use I., II., III. headings on separate lines.');
 // Filter manuscript paragraphs. Guided mode favors Scripture citations and short useful notes.
 const max=kind==='guided'?2:6;
 const rendered=result.points.map(p=>{
  const subs=p.subs.map((s,j)=>{
   const usable=s.details.filter(x=>x && !/^transition\b/i.test(x) && !/^\d+[.)]\s*$/.test(x));
   const refs=usable.filter(x=>scripture.test(x));
   const brief=usable.filter(x=>!scripture.test(x)&&x.length<=155);
   const chosen=kind==='guided'?[...refs.slice(0,1),...brief.slice(0,1)].slice(0,max):usable.slice(0,max);
   if(usable.length>chosen.length)result.warnings.push(`${p.title}: ${String.fromCharCode(65+j)} has ${usable.length-chosen.length} detail(s) omitted for handout length.`);
   return {title:s.title,details:chosen};
  });
  return {title:p.title,subpoints:subs.map(s=>s.title).join('\n'),details:subs.flatMap((s,j)=>s.details.map(d=>`${String.fromCharCode(65+j)}: ${d}`)).join('\n')};
 });
 return {points:rendered,intro:result.intro,conclusion:result.conclusion,warnings:result.warnings};
}
function writeField(id,value){const el=$(id);if(!el)return;el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));}
button.addEventListener('click',()=>{
 try{
  if(!source.value.trim())throw Error('Paste an outline first.');
  const parsed=parse(source.value,mode.value);
  const count=parsed.points.reduce((n,p)=>n+p.subpoints.split('\n').filter(Boolean).length,0);
  const notice=`Found ${parsed.points.length} main points and ${count} lettered subpoints. ${parsed.warnings.length} detail omissions for the selected handout mode. Replace the current outline? Download a backup first if needed.`;
  if(!confirm(notice))return;
  // Use existing editor events, preserving its localStorage and project schema.
  const current=points.querySelectorAll('[data-point]').length;
  for(let i=current;i<parsed.points.length;i++)$('addPoint').click();
  const cards=[...points.querySelectorAll('[data-point]')];
  cards.slice(parsed.points.length).reverse().forEach(card=>card.querySelector('button')?.click());
  [...points.querySelectorAll('[data-point]')].forEach((card,i)=>{
   const p=parsed.points[i];for(const [attr,val] of [['title',p.title],['subpoints',p.subpoints],['details',p.details]]){
    const el=card.querySelector(`[data-${attr}]`);if(el){el.value=val;el.dispatchEvent(new Event('input',{bubbles:true}));}
   }
  });
  if(parsed.intro.length)writeField('introduction',parsed.intro.join('\n'));
  if(parsed.conclusion.length)writeField('conclusion',parsed.conclusion.join('\n'));
  $('message').textContent=`Imported ${parsed.points.length} main points in ${mode.value} mode. Review before printing. ${parsed.warnings.length} supporting details were intentionally omitted.`;
 }catch(e){$('message').textContent='Import not applied: '+e.message;}
});
})();
