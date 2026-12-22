/* PTG My Sermon Drafts Dashboard - shares the Studio bridge's localStorage records */
(() => {
 'use strict';
 const KEY='ptg-studio-research-drafts-v1';
 const read=()=>{try{const d=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(d)?d:[];}catch{return [];}};
 const write=d=>{localStorage.setItem(KEY,JSON.stringify(d));window.dispatchEvent(new Event('ptg:drafts-changed'));};
 const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
 const panel=make('section',undefined,'card bg-secondary text-light mb-4');panel.id='ptgDraftDashboard';
 const body=make('div',undefined,'card-body');panel.append(body);
 body.append(make('h2','My Sermon Drafts','h4'),make('p','Manage the research starters saved with Save for Later. These drafts are stored only in this browser.'));
 const controls=make('div',undefined,'d-flex flex-wrap gap-2 mb-3');
 const search=make('input',undefined,'form-control');search.type='search';search.placeholder='Search saved drafts';search.style.maxWidth='300px';
 const filter=make('select',undefined,'form-select');filter.style.maxWidth='210px';
 ['All Statuses','Not Started','In Progress','Ready for Review'].forEach(v=>{const o=make('option',v);o.value=v;filter.append(o);});
 const refreshButton=make('button','Refresh Drafts','btn btn-outline-light');refreshButton.type='button';
 controls.append(search,filter,refreshButton);body.append(controls);
 const summary=make('p',undefined,'small-note');body.append(summary);
 const list=make('div');body.append(list);
 function update(id,fn){try{const all=read();const i=all.findIndex(d=>d.id===id);if(i<0)return;fn(all,i);write(all);render();}catch(e){alert('Unable to update draft: '+e.message);}}
 function action(text,cls,handler){const b=make('button',text,cls+' btn-sm');b.type='button';b.addEventListener('click',handler);return b;}
 function render(){
  const all=read();const q=search.value.trim().toLowerCase();const state=filter.value;
  const shown=all.filter(d=>(state==='All Statuses'||(d.status||'Not Started')===state)&&[d.title,d.scriptures,d.category].join(' ').toLowerCase().includes(q)).sort((a,b)=>String(b.updated||'').localeCompare(String(a.updated||'')));
  summary.textContent=`${shown.length} matching drafts; ${all.length} total saved drafts.`;list.replaceChildren();
  if(!shown.length){list.append(make('p','No saved drafts match this view. Use Save for Later in the research starter to create one.'));return;}
  for(const d of shown){
   const card=make('article',undefined,'card bg-dark text-light p-3 mb-3');
   card.append(make('h3',d.title||'Untitled sermon','h5'),make('p',`Scriptures: ${d.scriptures||'Not entered'}`,'small-note'));
   const date=d.updated&&Number.isFinite(Date.parse(d.updated))?new Date(d.updated).toLocaleString():'Unknown';
   card.append(make('p','Last saved: '+date,'small-note'));
   card.append(make('label','Development Status','form-label fw-bold')); 
   const status=make('select',undefined,'form-select mb-2');status.style.maxWidth='220px';
   ['Not Started','In Progress','Ready for Review'].forEach(v=>{const o=make('option',v);o.value=v;status.append(o);});
   status.value=['Not Started','In Progress','Ready for Review'].includes(d.status)?d.status:'Not Started';
   status.addEventListener('change',()=>update(d.id,(arr,i)=>{arr[i].status=status.value;arr[i].updated=new Date().toISOString();}));card.append(status);
   const buttons=make('div',undefined,'d-flex flex-wrap gap-2');
   buttons.append(action('Open Draft','btn btn-primary',()=>{sessionStorage.setItem('ptg-open-draft-id-v1',d.id);window.location.href='develop-suggested-sermon.html';}));
   buttons.append(action('Rename','btn btn-info',()=>{const title=prompt('New draft title:',d.title||'');if(title===null)return;if(!title.trim())return alert('A title is required.');update(d.id,(arr,i)=>{arr[i].title=title.trim();arr[i].updated=new Date().toISOString();});}));
   buttons.append(action('Duplicate','btn btn-outline-light',()=>{try{const all=read();all.push({...d,id:crypto.randomUUID(),title:(d.title||'Untitled')+' (Copy)',updated:new Date().toISOString()});write(all);render();}catch(e){alert('Duplicate failed: '+e.message);}}));
   buttons.append(action('Delete','btn btn-danger',()=>{if(!confirm(`Permanently delete saved draft "${d.title||'Untitled'}"?`))return;try{write(read().filter(x=>x.id!==d.id));render();}catch(e){alert('Delete failed: '+e.message);}}));
   card.append(buttons);list.append(card);
  }
 }
 search.addEventListener('input',render);filter.addEventListener('change',render);refreshButton.addEventListener('click',render);window.addEventListener('ptg:drafts-changed',render);
 const anchor=document.getElementById('ptgTopicHandoff');
 if(anchor)anchor.insertAdjacentElement('beforebegin',panel);
 else (document.querySelector('main')||document.querySelector('.container')||document.body).prepend(panel);
 render();
})();
