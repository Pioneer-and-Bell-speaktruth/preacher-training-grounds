/* PTG Studio topic handoff: separate editable draft, does not overwrite existing Studio work. */
(() => {
  'use strict';
  const KEY = 'ptg-studio-topic-handoff-v1';
  const DRAFTS_KEY = 'ptg-studio-research-drafts-v1';
  const readDrafts = () => { try { const x=JSON.parse(localStorage.getItem(DRAFTS_KEY)||'[]'); return Array.isArray(x)?x:[]; } catch { return []; } };
  const writeDrafts = drafts => localStorage.setItem(DRAFTS_KEY,JSON.stringify(drafts));
  const $ = id => document.getElementById(id);
  const node = (tag,text,cls) => { const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n; };
  let pending;
  try { pending = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch { pending = null; }
  // Standalone draft editor remains available even without a pending topic.
  if (!pending || pending.version!==1 || typeof pending.title!=='string' || !Array.isArray(pending.scriptures)) pending={title:'',category:'',scriptures:[],angle:''};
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
  const save=node('button','Save for Later','btn btn-primary');save.type='button';
  const savedSelect=node('select',undefined,'form-select');savedSelect.style.maxWidth='280px';savedSelect.setAttribute('aria-label','Saved sermon drafts');
  const load=node('button','Open Saved Draft','btn btn-info');load.type='button';
  const remove=node('button','Delete Saved Draft','btn btn-outline-danger');remove.type='button';
  const message=node('p','Drafts are saved only in this browser. Back up important work using Download Editable HTML Draft.','small mt-2');
  inner.append(message);
  actions.append(save,download,dismiss,savedSelect,load,remove);
  let currentDraftId=null;
  const values=()=>({title:title.value,category:subject.value,scriptures:scriptures.value,angle:direction.value,introduction:introduction.value,outline:outline.value,conclusion:conclusion.value});
  const apply=d=>{title.value=d.title||'';subject.value=d.category||'';scriptures.value=d.scriptures||'';direction.value=d.angle||'';introduction.value=d.introduction||'';outline.value=d.outline||'';conclusion.value=d.conclusion||'';};
  function refresh(){savedSelect.replaceChildren();const placeholder=node('option','Choose a saved draft');placeholder.value='';savedSelect.append(placeholder);readDrafts().forEach(d=>{const opt=node('option',d.title||'Untitled draft');opt.value=d.id;savedSelect.append(opt);});if(currentDraftId)savedSelect.value=currentDraftId;}
  save.onclick=()=>{try{const drafts=readDrafts();const id=currentDraftId||crypto.randomUUID();const draft={id,...values(),updated:new Date().toISOString()};const index=drafts.findIndex(d=>d.id===id);if(index>=0)drafts[index]=draft;else drafts.push(draft);writeDrafts(drafts);currentDraftId=id;refresh();window.dispatchEvent(new Event('ptg:drafts-changed'));message.textContent='Draft saved in this browser. Download an HTML copy for backup.';}catch(e){message.textContent='Save failed: '+e.message;}};
  load.onclick=()=>{const draft=readDrafts().find(d=>d.id===savedSelect.value);if(!draft)return;apply(draft);currentDraftId=draft.id;message.textContent='Saved draft loaded. Remember to save changes.';};
  remove.onclick=()=>{const id=savedSelect.value;if(!id||!confirm('Delete this saved draft?'))return;writeDrafts(readDrafts().filter(d=>d.id!==id));if(currentDraftId===id)currentDraftId=null;refresh();window.dispatchEvent(new Event('ptg:drafts-changed'));message.textContent='Saved draft deleted.';};
  refresh();
  const requestedId=sessionStorage.getItem('ptg-open-draft-id-v1');
  if(requestedId){
    const requested=readDrafts().find(d=>d.id===requestedId);
    if(requested){apply(requested);currentDraftId=requested.id;refresh();message.textContent='Saved draft opened. Save for Later when you make changes.';}
    sessionStorage.removeItem('ptg-open-draft-id-v1');
  }
  window.addEventListener('ptg:open-draft', event => {
    const draft=readDrafts().find(d=>d.id===event.detail?.id);
    if(!draft)return;
    if(!confirm('Open this saved draft? Any unsaved changes in the current research starter will be lost.'))return;
    apply(draft);currentDraftId=draft.id;refresh();box.scrollIntoView({behavior:'smooth'});
    message.textContent='Draft opened. Save for Later when you make changes.';
  });
  window.addEventListener('ptg:drafts-changed', refresh);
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
