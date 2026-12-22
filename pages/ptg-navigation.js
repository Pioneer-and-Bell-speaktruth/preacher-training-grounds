/* Shared Preacher Training Grounds navigation v1.
   Native HTML details menus: no Bootstrap JS dependency. */
(() => {
  'use strict';
  if (document.getElementById('ptg-shared-nav')) return;
  const BASE='/preacher-training-grounds/';
  const groups=[
    {label:'Bible Study',links:[['Scripture Encouragement','scripture-encouragement.html'],['Daily Bible Study','daily-bible-study.html']]},
    {label:'Sermon Development',links:[['Sermon Types','sermon-types.html'],['Sermon Builder','sermon-builder.html'],['Main Studio Editor','sermon-studio-online.html'],['Develop Suggested Sermon','develop-suggested-sermon.html']]},
    {label:'My Sermons',links:[['My Sermon Library','my-sermon-library.html'],['My Sermon Drafts','my-sermon-drafts.html']]},
    {label:'Sermon Series',links:[['Series Planner','series-planner.html'],['Sermon Series Builder','sermon-series-builder.html']]},
    {label:'Training & Resources',links:[['Training Modules','training-modules.html'],['Wisdom Library','wisdom-library.html']]}
  ];
  const create=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  const style=create('style');style.textContent=`
    #ptg-shared-nav{position:relative;z-index:1000;background:#375a7f;color:white;padding:.65rem 0;margin-bottom:1.5rem;font-family:system-ui,sans-serif}
    #ptg-shared-nav .ptg-inner{max-width:1180px;margin:auto;padding:0 1rem;display:flex;flex-wrap:wrap;gap:.65rem;align-items:center}
    #ptg-shared-nav a{color:white;text-decoration:none}
    #ptg-shared-nav a:hover,#ptg-shared-nav summary:hover{text-decoration:underline}
    #ptg-shared-nav .ptg-brand{font-weight:700;margin-right:1rem}
    #ptg-shared-nav details{position:relative}
    #ptg-shared-nav summary{cursor:pointer;list-style:none;padding:.35rem .5rem}
    #ptg-shared-nav summary::-webkit-details-marker{display:none}
    #ptg-shared-nav summary::after{content:' ▾';font-size:.75rem}
    #ptg-shared-nav .ptg-links{position:absolute;top:100%;left:0;min-width:215px;background:#30363b;border:1px solid #72808b;border-radius:5px;padding:.35rem;box-shadow:0 5px 15px #0006}
    #ptg-shared-nav .ptg-links a{display:block;padding:.5rem .7rem;white-space:nowrap}
    #ptg-shared-nav .ptg-links a:hover{background:#375a7f}
    #ptg-shared-nav [aria-current="page"]{font-weight:bold;text-decoration:underline}
    @media(max-width:720px){#ptg-shared-nav .ptg-inner{display:block}#ptg-shared-nav details{margin:.25rem 0}#ptg-shared-nav .ptg-links{position:static;box-shadow:none;min-width:0}#ptg-shared-nav .ptg-brand{display:block;margin-bottom:.5rem}}
  `;
  document.head.append(style);
  const nav=create('nav');nav.id='ptg-shared-nav';nav.setAttribute('aria-label','Preacher Training Grounds main navigation');
  const inner=create('div','ptg-inner');nav.append(inner);
  const brand=create('a','ptg-brand','Preacher Training Grounds');brand.href=BASE;inner.append(brand);
  const home=create('a',null,'Home');home.href=BASE;inner.append(home);
  const path=location.pathname.replace(/\/+$/,'');
  const details=[];
  for(const group of groups){
    const d=create('details');const summary=create('summary',null,group.label);d.append(summary);
    const links=create('div','ptg-links');
    for(const [label,file] of group.links){
      const a=create('a',null,label);a.href=BASE+'pages/'+file;
      if(path.endsWith('/pages/'+file))a.setAttribute('aria-current','page');
      links.append(a);
    }
    d.append(links);inner.append(d);details.push(d);
    d.addEventListener('toggle',()=>{if(d.open)details.forEach(other=>{if(other!==d)other.open=false;});});
  }
  const about=create('a',null,'About');about.href=BASE+'pages/about.html';inner.append(about);
  document.body.prepend(nav);
  document.addEventListener('click',event=>{if(!nav.contains(event.target))details.forEach(d=>d.open=false);});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')details.forEach(d=>d.open=false);});
})();
