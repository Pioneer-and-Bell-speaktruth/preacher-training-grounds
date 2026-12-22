/* PTG Django assignment integration: read-only overlay; preserves existing calendar storage. */
(() => {
  'use strict';
  const BASE = 'https://speaktruth.onrender.com';
  const NAMES = ['Chris Thompson','Earl Reed','Joseph King','Luke Lewis','Patrick King'];
  const $ = id => document.getElementById(id);
  const make = (tag, text, cls) => { const el=document.createElement(tag); if(text!==undefined) el.textContent=text; if(cls) el.className=cls; return el; };
  const section=make('section',undefined,'card bg-secondary text-light p-3 mb-4');
  section.innerHTML='<h2 class="h4">My Django Preaching Assignments</h2><p class="small">Choose a preacher, then load official assignments for the displayed calendar month. These records are read-only.</p>';
  const controls=make('div',undefined,'d-flex flex-wrap gap-2 align-items-center mb-2');
  const select=make('select',undefined,'form-select'); select.id='ptgPreacher';select.style.maxWidth='240px';
  select.append(make('option','Select a preacher'));select.options[0].value='';
  NAMES.forEach(name=>{const o=make('option',name);o.value=name;select.append(o);});
  const loadBtn=make('button','Load My Assignments','btn btn-info');loadBtn.type='button';
  const importBtn=make('button','Import Downloaded JSON','btn btn-outline-light');importBtn.type='button';
  const file=make('input');file.type='file';file.accept='.json,application/json';file.hidden=true;
  controls.append(select,loadBtn,importBtn,file);section.append(controls);
  const status=make('p','Select a preacher to begin.','small');status.setAttribute('role','status');section.append(status);
  const list=make('div');section.append(list);
  const grid=$('calendarGrid');if(!grid)return;
  const calendarSection=grid.closest('section');calendarSection.parentNode.insertBefore(section,calendarSection);
  let data=[], selected='', loadedYear=null, loadedMonth=null;
  const monthParts=()=>{const label=$('monthLabel').textContent.trim();const d=new Date('1 '+label);if(Number.isNaN(d.getTime()))throw Error('Cannot read calendar month');return {year:d.getFullYear(),month:d.getMonth()+1};};
  const serviceName=s=>({'SUNDAY MORNING':'Sunday Morning','SUNDAY EVENING':'Sunday Evening','WEDNESDAY EVENING':'Wednesday Evening'})[s]||s;
  const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s+'T12:00:00'));
  function normalize(json){
    if(!json||!Array.isArray(json.assignments))throw Error('This is not an assignments JSON response.');
    if(json.preacher!==selected)throw Error('JSON preacher does not match the selected name.');
    if(!Number.isInteger(json.year)||!Number.isInteger(json.month)||json.month<1||json.month>12)throw Error('Invalid response month.');
    const clean=[];
    for(const a of json.assignments){
      if(!a||!validDate(a.date)||typeof a.service!=='string'||typeof a.role!=='string')throw Error('Invalid assignment record.');
      if(a.date.slice(0,7)!==`${json.year}-${String(json.month).padStart(2,'0')}`)throw Error('Assignment outside response month.');
      const expected=a.service==='WEDNESDAY EVENING'?'Invitation':a.service==='SUNDAY MORNING'||a.service==='SUNDAY EVENING'?'Preaching':null;
      if(expected&&a.role.toLowerCase()===expected.toLowerCase())clean.push({date:a.date,service:a.service,role:expected});
    }
    return {year:json.year,month:json.month,assignments:clean};
  }
  function show(json){const x=normalize(json);data=x.assignments;loadedYear=x.year;loadedMonth=x.month;render();status.textContent=`Loaded ${data.length} official assignment(s) for ${selected}, ${loadedYear}-${String(loadedMonth).padStart(2,'0')}.`;}
  // Existing personal plans are stored by the original calendar module.
  // Read only; never rewrite its storage or change official Django records.
  function plansFor(assignment){
    try{
      const saved=JSON.parse(localStorage.getItem('ptg-preaching-calendar-v1')||'[]');
      return Array.isArray(saved)?saved.filter(p=>p && p.date===assignment.date && p.service===serviceName(assignment.service) && p.preacher===selected):[];
    }catch{return [];}
  }
  function openPlan(assignment, plan){
    if(plan){
      const buttons=[...grid.querySelectorAll('button.cal-entry:not(.ptg-django-entry)')];
      const matching=buttons.find(b=>b.textContent===`${plan.service}: ${plan.title||'Untitled'}` && b.closest('.cal-day')===grid.querySelectorAll('.cal-day')[Number(assignment.date.slice(-2))-1]);
      if(matching){matching.click();return;}
      status.textContent='Could not open this saved plan. Refresh the calendar and try again.';
      return;
    }
    $('calClear').click();$('calDate').value=assignment.date;$('calService').value=serviceName(assignment.service);
    $('calTitle').focus();$('calForm').scrollIntoView({behavior:'smooth'});
  }
  function render(){
    list.replaceChildren();grid.querySelectorAll('.ptg-django-entry').forEach(x=>x.remove());
    const {year,month}=monthParts();
    if(year!==loadedYear||month!==loadedMonth){if(selected)status.textContent='Change detected: load assignments for this displayed month.';return;}
    const days=[...grid.querySelectorAll('.cal-day')];
    data.slice().sort((a,b)=>a.date.localeCompare(b.date)||a.service.localeCompare(b.service)).forEach(a=>{
      const text=`${serviceName(a.service)}: ${a.role}`;
      const matches=plansFor(a);
      const row=make('div',undefined,'border-bottom py-2');
      row.append(make('strong',`${a.date} | ${text}`));
      if(matches.length===0){
        row.append(make('span',' | No sermon planned','small text-warning ms-2'));
        const plan=make('button','Plan for this assignment','btn btn-sm btn-outline-light ms-2');plan.type='button';
        plan.addEventListener('click',()=>openPlan(a,null));row.append(plan);
      }else{
        matches.forEach(p=>{
          const line=make('div',`${p.title||'Untitled'} | ${p.status||'Not Started'}`,'small mt-1');
          const edit=make('button','Edit Plan','btn btn-sm btn-outline-light ms-2');edit.type='button';
          edit.addEventListener('click',()=>openPlan(a,p));line.append(edit);row.append(line);
        });
      }
      list.append(row);
      const day=Number(a.date.slice(-2));const cell=days[day-1];
      if(cell){
        const summary=matches.length?`${matches.length} plan(s): ${matches.map(p=>p.status||'Not Started').join(', ')}`:'No sermon planned';
        const badge=make('div',`${text} | ${summary}`,'cal-entry ptg-django-entry');
        badge.style.background=matches.length?'#276749':'#73551f';
        badge.title='Official Django assignment with locally saved plan status';cell.append(badge);
      }
    });
    if(!data.length)list.append(make('p','No matching preaching or invitation assignments for this month.'));
  }
  const PREFERENCE_KEY='ptg-calendar-selected-preacher-v1';
  let requestSerial=0;
  let lastRequestKey='';
  function remember(name){try{if(name)localStorage.setItem(PREFERENCE_KEY,name);else localStorage.removeItem(PREFERENCE_KEY);}catch(e){console.warn('Could not remember preacher selection',e);}}
  function resetDisplay(){data=[];loadedYear=null;loadedMonth=null;list.replaceChildren();grid.querySelectorAll('.ptg-django-entry').forEach(x=>x.remove());}
  async function fetchAssignments(force=false){
    if(!selected){status.textContent='Choose a preacher first.';return;}
    const {year,month}=monthParts();
    const key=`${selected}|${year}|${month}`;
    if(!force && lastRequestKey===key)return;
    lastRequestKey=key;
    const serial=++requestSerial;
    resetDisplay();
    const url=`${BASE}/assignments/api/ptg/${year}/${month}/?preacher=${encodeURIComponent(selected)}`;
    status.textContent='Requesting assignments from Django...';
    try{
      const response=await fetch(url,{credentials:'include',headers:{Accept:'application/json'}});
      if(!response.ok)throw Error(`HTTP ${response.status}`);
      const json=await response.json();
      if(serial!==requestSerial)return;
      const now=monthParts();
      if(selected!==json.preacher || now.year!==year || now.month!==month)return;
      show(json);
    }catch(e){
      if(serial!==requestSerial)return;
      lastRequestKey='';
      status.textContent='Direct request failed ('+e.message+'). Sign in to Django, then try Load My Assignments again. You can also open the JSON link below and import a saved JSON file.';
      list.replaceChildren();
      const link=make('a','Open authenticated Django JSON','btn btn-outline-light btn-sm');
      link.href=url;link.target='_blank';link.rel='noopener noreferrer';list.append(link);
    }
  }
  select.addEventListener('change',()=>{
    selected=select.value;
    remember(selected);
    ++requestSerial;lastRequestKey='';resetDisplay();
    document.dispatchEvent(new Event('ptg-preacher-changed'));
    if(selected)fetchAssignments(true);else status.textContent='Select a preacher.';
  });
  loadBtn.addEventListener('click',()=>fetchAssignments(true));
  importBtn.addEventListener('click',()=>{if(!selected)return status.textContent='Choose a preacher first.';file.click();});
  file.addEventListener('change',async()=>{const f=file.files[0];if(!f)return;try{const json=JSON.parse(await f.text());const {year,month}=monthParts();if(json.year!==year||json.month!==month)throw Error('JSON month does not match the displayed calendar month.');++requestSerial;lastRequestKey='';show(json);}catch(e){status.textContent='Import failed: '+e.message;}finally{file.value='';}});
  const observer=new MutationObserver(()=>{observer.disconnect();render();observer.observe(grid,{childList:true});});
  observer.observe(grid,{childList:true});
  // Existing calendar changes the displayed month synchronously on these clicks.
  ['prevMonth','nextMonth','todayMonth'].forEach(id=>{
    $(id).addEventListener('click',()=>{
      if(selected)fetchAssignments();
    });
  });
  try{const remembered=localStorage.getItem(PREFERENCE_KEY);if(NAMES.includes(remembered)){selected=remembered;select.value=remembered;document.dispatchEvent(new Event('ptg-preacher-changed'));fetchAssignments(true);}}catch(e){console.warn('Preacher preference unavailable',e);}
})();
