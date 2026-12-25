/* Preacher Training Grounds: compact shared navigation v3 */
(() => {
  'use strict';
  if (document.getElementById('ptg-shared-nav')) return;
  const BASE = '/preacher-training-grounds/';
const groups = [
  ['Bible Study', [
    ['Scripture Encouragement', 'scripture-encouragement.html'],
    ['Daily Bible Study', 'daily-bible-study.html']
  ]],

  ['Sermon Development', [
    ['Sermon Types', 'sermon-types.html'],
    ['Sermon Builder', 'sermon-builder.html'],
    ['Main Studio Editor', 'sermon-studio-online.html'],
    ['Congregational Handout Builder', 'congregational-handout-builder.html'],
    ['Develop Suggested Sermon', 'develop-suggested-sermon.html']
  ]],

  ['My Sermons', [
    ['My Sermon Library', 'my-sermon-library.html'],
    ['My Sermon Drafts', 'my-sermon-drafts.html']
  ]],

  ['Sermon Series', [
    ['Series Planner', 'series-planner.html'],
    ['Sermon Series Builder', 'sermon-series-builder.html']
  ]],

  ['Preaching Schedule & Preparation', [
    ['Preaching Calendar', 'preaching-calendar.html'],
    ['Sermon Preparation Dashboard', 'sermon-prep-dashboard.html']
  ]],

  ['Training & Resources', [
    ['Training Modules', 'training-modules.html'],
    ['PTG Online School of Preaching', 'preacher-classroom.html'],
    ['Wisdom Library', 'wisdom-library.html']
  ]]
];
  const make = (tag,cls,text) => {
    const el = document.createElement(tag);
    if (cls) el.className=cls;
    if (text!==undefined) el.textContent=text;
    return el;
  };
  const css = make('style');
  css.textContent = `
  #ptg-shared-nav{position:relative;z-index:1000;background:#375a7f;color:#fff;font-family:system-ui,sans-serif;margin-bottom:1.25rem}
  #ptg-shared-nav .ptg-bar{max-width:1200px;margin:auto;display:flex;align-items:center;gap:1rem;padding:.55rem 1rem;min-height:54px}
  #ptg-shared-nav a{color:#fff;text-decoration:none}
  #ptg-shared-nav a:hover{text-decoration:underline}
  #ptg-shared-nav .ptg-title{font-size:1.05rem;font-weight:700;flex:1}
  #ptg-shared-nav .ptg-toggle{border:1px solid #aebbc9;border-radius:6px;background:transparent;color:white;cursor:pointer;width:46px;height:40px;display:grid;place-content:center;gap:5px}
  #ptg-shared-nav .ptg-toggle span{display:block;background:white;width:22px;height:2px;border-radius:1px}
  #ptg-shared-nav .ptg-menu[hidden]{display:none!important}
  #ptg-shared-nav .ptg-menu{background:#30363b;border-top:1px solid #6b7884;padding:1rem;max-height:75vh;overflow:auto}
  #ptg-shared-nav .ptg-menu-inner{max-width:1150px;margin:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:1.1rem}
  #ptg-shared-nav .ptg-group h2{font-size:1rem;color:#c9dfef;margin:0 0 .45rem;font-weight:700}
  #ptg-shared-nav .ptg-group a{display:block;padding:.3rem .4rem;border-radius:4px;font-size:.95rem}
  #ptg-shared-nav .ptg-group a:hover,#ptg-shared-nav a[aria-current=page]{background:#375a7f}
  @media(max-width:540px){#ptg-shared-nav .ptg-menu-inner{display:block}#ptg-shared-nav .ptg-group{margin-bottom:1.2rem}#ptg-shared-nav .ptg-title{font-size:.98rem}}
  `;
  document.head.append(css);
  const nav=make('nav');nav.id='ptg-shared-nav';nav.setAttribute('aria-label','Main navigation');
  const bar=make('div','ptg-bar');nav.append(bar);
  const home=make('a','ptg-title','Preacher Training Grounds');home.href=BASE;bar.append(home);
  const toggle=make('button','ptg-toggle');toggle.type='button';toggle.setAttribute('aria-label','Open navigation menu');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','ptg-navigation-menu');
  for(let i=0;i<3;i++)toggle.append(make('span'));
  bar.append(toggle);
  const menu=make('div','ptg-menu');menu.id='ptg-navigation-menu';menu.hidden=true;
  const inner=make('div','ptg-menu-inner');menu.append(inner);nav.append(menu);
  const path=location.pathname.replace(/\/+$/,'');
  const addLink=(parent,label,url)=>{const a=make('a',null,label);a.href=url;if(path===url.replace(/\/+$/,''))a.setAttribute('aria-current','page');parent.append(a);};
  const general=make('section','ptg-group');general.append(make('h2',null,'General'));
  addLink(general,'Home',BASE);addLink(general,'About',BASE+'pages/about.html');inner.append(general);
  for(const [name,links] of groups){const group=make('section','ptg-group');group.append(make('h2',null,name));for(const [label,file] of links)addLink(group,label,BASE+'pages/'+file);inner.append(group);}
  const setOpen=open=>{menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation menu':'Open navigation menu');};
  toggle.addEventListener('click',()=>setOpen(menu.hidden));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!menu.hidden){setOpen(false);toggle.focus();}});
  document.addEventListener('click',event=>{if(!nav.contains(event.target))setOpen(false);});
  document.body.prepend(nav);
})();
