/* PTG Studio topic handoff: separate editable draft, does not overwrite existing Studio work. */
(() => {
  'use strict';
  const KEY = 'ptg-studio-topic-handoff-v1';
  const $ = id => document.getElementById(id);
  const node = (tag,text,cls) => { const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n; };
  let pending;
  try { pending = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch { pending = null; }
  if (!pending || pending.version!==1 || typeof pending.title!=='string' || !Array.isArray(pending.scriptures)) return;
  const box=node('section',undefined,'card bg-secondary text-light mb-4');box.id='ptgTopicHandoff';
  const inner=node('div',undefined,'card-body');box.append(inner);
  inner.append(node('h2','Develop Suggested Sermon','h4'),node('p','A research starter was sent from My Sermon Library. Review the suggested passages and develop the outline in your own words. Existing Studio content is not replaced.'));
  function field(label,value,multi=false) {
    const group=node('div',undefined,'mb-3');const lab=node('label',label,'form-label');
    const input=node(multi?'textarea':'input',undefined,'form-control');input.value=value || '';if(multi)input.rows=4;
    group.append(lab,input);inner.append(group);return input;
  }
  const title=field('Sermon title',pending.title);
  const subject=field('Subject',pending.category);
  const scriptures=field('Scriptures to verify',pending.scriptures.join('; '));
  const direction=field('Research direction',pending.angle,true);
  const introduction=field('Introduction','',true);
  const outline=field('Sermon outline','I. FIRST MAIN POINT\n   A. Supporting point\n   B. Supporting point\n\nII. SECOND MAIN POINT\n   A. Supporting point\n   B. Supporting point\n\nIII. THIRD MAIN POINT\n   A. Supporting point\n   B. Supporting point',true);
  outline.rows=13;
  const conclusion=field('Conclusion','',true);
  const actions=node('div',undefined,'d-flex flex-wrap gap-2');inner.append(actions);
  const download=node('button','Download Editable HTML Draft','btn btn-success');download.type='button';
  const dismiss=node('button','Close Research Starter','btn btn-outline-light');dismiss.type='button';
  actions.append(download,dismiss);
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  download.onclick=()=>{
    const content=`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title.value)}</title><style>body{font:17px/1.6 Georgia,serif;max-width:850px;margin:3rem auto;padding:1rem}pre{white-space:pre-wrap;font:inherit}</style></head><body><h1>${esc(title.value)}</h1><p><strong>Subject:</strong> ${esc(subject.value)}</p><p><strong>Scriptures for study:</strong> ${esc(scriptures.value)}</p><h2>Research direction</h2><pre>${esc(direction.value)}</pre><h2>Introduction</h2><pre>${esc(introduction.value)}</pre><h2>Outline</h2><pre>${esc(outline.value)}</pre><h2>Conclusion</h2><pre>${esc(conclusion.value)}</pre></body></html>`;
    const blob=new Blob([content],{type:'text/html;charset=utf-8'});const url=URL.createObjectURL(blob);
    const a=node('a');a.href=url;a.download=(title.value.trim().replace(/[^a-z0-9 -]/gi,'').slice(0,65)||'sermon-draft')+'.html';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
  };
  dismiss.onclick=()=>{sessionStorage.removeItem(KEY);box.remove();};
  const main=document.querySelector('main') || document.querySelector('.container') || document.body;
  main.prepend(box);
  box.scrollIntoView({block:'start'});
})();
