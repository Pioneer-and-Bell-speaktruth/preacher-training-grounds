/* Sermon Development Studio: guided planning add-on v1 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const page = document.querySelector('.workarea');
  if (!page) return;
  const hideStyle=document.createElement('style');hideStyle.textContent='.workarea[hidden]{display:none!important}';document.head.append(hideStyle);
  const panel = document.createElement('section');
  panel.className = 'panel mb-3';
  panel.id = 'guidedPlanning';
  panel.innerHTML = `
    <h2 class="h4">Choose Your Sermon Development Level</h2>
    <p class="smallnote">All three levels lead to the same editor and publication tools. Choose the amount of guidance you need.</p>
    <div class="d-flex flex-wrap gap-2 mb-3" role="group" aria-label="Experience level">
      <button type="button" class="btn btn-outline-info" data-level="beginner">Beginner: Guided Step by Step</button>
      <button type="button" class="btn btn-outline-info" data-level="intermediate">Intermediate: Planning Assistant</button>
      <button type="button" class="btn btn-outline-info" data-level="advanced">Advanced: Full Editor</button>
    </div>
    <div id="guideContent" aria-live="polite"></div>`;
  page.parentNode.insertBefore(panel, page);
  const guide = $('guideContent');
  const definitions = {
    beginner: [
      ['title','What is the title of your sermon?','A short, clear title'],
      ['scripture','What Bible passage will serve as your primary text?','Book, chapter, and verses'],
      ['theme','What single biblical truth do you want listeners to understand?','One sentence'],
      ['purpose','What should listeners know or do after this lesson?','Be specific and scriptural'],
      ['intro','How will you introduce the subject and connect it to the text?','Introduction'],
      ['point1','What is the first major point supported by Scripture?','First main point'],
      ['support1','What Scripture and explanation support your first point?','Supporting details'],
      ['point2','What is the second major point supported by Scripture?','Second main point'],
      ['support2','What Scripture and explanation support your second point?','Supporting details'],
      ['point3','Is there a third major point?','Optional third point'],
      ['support3','What Scripture and explanation support the third point?','Optional supporting details'],
      ['application','How should the congregation apply these truths?','Application'],
      ['conclusion','How will you summarize the lesson and close?','Conclusion']
    ],
    intermediate: [
      ['title','Sermon title','Title'],
      ['scripture','Primary Scripture','Book, chapter, verses'],
      ['theme','Central proposition or theme','One clear statement'],
      ['purpose','Intended response from listeners','Purpose'],
      ['intro','Introduction and transition into the body','Introduction'],
      ['point1','Major point I','Point I'],
      ['support1','Scriptural support, explanation, and application for I','Details'],
      ['point2','Major point II','Point II'],
      ['support2','Scriptural support, explanation, and application for II','Details'],
      ['point3','Major point III (optional)','Optional'],
      ['support3','Support for III (optional)','Optional'],
      ['conclusion','Conclusion and invitation, if appropriate','Conclusion']
    ]
  };
  let level = null, step = 0, answers = {};
  const safe = text => String(text || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const field = key => answers[key] || '';
  function storeStep() {
    const input = $('guideAnswer');
    if (input) answers[definitions[level][step][0]] = input.value.trim();
  }
  function showStep() {
    const steps = definitions[level];
    if (step >= steps.length) return showSummary();
    const [key,question,hint] = steps[step];
    guide.innerHTML = `<div class="alert alert-info">${level === 'beginner' ? 'Beginner' : 'Intermediate'}: Step ${step+1} of ${steps.length}</div>
      <label class="form-label" for="guideAnswer">${safe(question)}</label>
      <textarea class="form-control mb-2" id="guideAnswer" rows="4" placeholder="${safe(hint)}"></textarea>
      <div class="d-flex flex-wrap gap-2"><button type="button" class="btn btn-outline-light" id="guideBack" ${step===0?'disabled':''}>Back</button>
      <button type="button" class="btn btn-primary" id="guideNext">${step===steps.length-1?'Review Sermon Plan':'Next Step'}</button></div>
      <p class="smallnote mt-2">You can return to previous questions. No answer is sent to a server.</p>`;
    $('guideAnswer').value = field(key);
    $('guideBack').onclick = () => {storeStep(); step--; showStep();};
    $('guideNext').onclick = () => {storeStep(); step++; showStep();};
  }
  function showSummary() {
    guide.innerHTML = `<h3 class="h5">Review your sermon plan</h3><p>Review your answers, then create an editable sermon draft. You can make further changes in the full editor.</p>
    <dl>${definitions[level].map(([key,q]) => `<dt>${safe(q)}</dt><dd>${safe(field(key)) || '<em>Not supplied</em>'}</dd>`).join('')}</dl>
    <button type="button" class="btn btn-outline-light me-2" id="guideRevise">Back to Questions</button>
    <button type="button" class="btn btn-success" id="guideBuild">Create Editable Sermon Draft</button>`;
    $('guideRevise').onclick = () => {step=definitions[level].length-1;showStep();};
    $('guideBuild').onclick = buildDraft;
  }
  function buildDraft() {
    if (!field('title')) return alert('Please provide a sermon title.');
    if (typeof model !== 'undefined' && model && typeof changed !== 'undefined' && changed && !confirm('Creating a new draft will replace your current unsaved work. Continue?')) return;
    const sections = [{kind:'introduction',label:'Introduction',items:[]}];
    const add = (sec,kind,text) => {if (text) sec.items.push({kind,text});};
    add(sections[0],'text',field('intro'));
    if (field('purpose')) add(sections[0],'text','Purpose: '+field('purpose'));
    for (let i=1;i<=3;i++) {
      if (!field('point'+i)) continue;
      const sec={kind:'main',label:['I','II','III'][i-1],title:field('point'+i),items:[]};
      add(sec,'text',field('support'+i));
      sections.push(sec);
    }
    if (field('application')) {const sec=sections[sections.length-1];add(sec,'text','Application: '+field('application'));}
    const conclusion={kind:'conclusion',label:'Conclusion',items:[]};
    add(conclusion,'text',field('conclusion'));
    sections.push(conclusion);
    model={source:'Guided sermon planner',mode:'guided',metadata:{title:field('title'),author:'',date:'',location:'',service:'',scripture:field('scripture'),theme:field('theme')},sections,headers:[],footers:[]};
    selected=null;changed=true;
    renderMeta();outline();document.getElementById('textEdit').value='';preview();
    page.hidden=false;
    if (typeof setStatus==='function') setStatus('Guided draft created. Review, edit, and export before submitting.');
    guide.innerHTML='<div class="alert alert-success">Your sermon draft is now in the editor below. Review all points and Scripture references before publication.</div><button type="button" class="btn btn-outline-light" id="guideEditAnswers">Edit Planning Answers</button>';
    $('guideEditAnswers').onclick=()=>{step=0;showStep();};
    page.scrollIntoView({behavior:'smooth',block:'start'});
  }
  function chooseLevel(next) {
    if (level && level !== next && Object.keys(answers).length && !confirm('Switch levels? Your planning answers will be cleared.')) return;
    if (level !== next) {answers={};step=0;}
    level=next;
    panel.querySelectorAll('[data-level]').forEach(b => b.classList.toggle('active',b.dataset.level===level));
    try {localStorage.setItem('ptg-sermon-level',level);} catch(e) {}
    if (level==='advanced') {
      guide.innerHTML='<div class="alert alert-info">Advanced mode: use Import DOCX, the outline editor, and publication tools below.</div>';
      page.hidden=false;
    } else {
      page.hidden=true;
      showStep();
    }
  }
  panel.querySelectorAll('[data-level]').forEach(b=>b.addEventListener('click',()=>chooseLevel(b.dataset.level)));
  const urlLevel=new URLSearchParams(location.search).get('level');
  let saved=null;try {saved=localStorage.getItem('ptg-sermon-level');}catch(e){}
  chooseLevel(['beginner','intermediate','advanced'].includes(urlLevel)?urlLevel:(['beginner','intermediate','advanced'].includes(saved)?saved:'advanced'));
})();
