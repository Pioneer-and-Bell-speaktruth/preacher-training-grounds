/* PTG Phase 9.1E: optional typography controls for preview and PDF. */
(()=>{'use strict';
const preview=document.getElementById('preview');
const editor=document.getElementById('handoutEditor');
if(!preview||!editor)return;
const key='ptg-handout-typography-v1';
const defaults={font:'Times New Roman',size:'12',spacing:'1'};
let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{}
const config={...defaults,...saved};
const panel=document.createElement('section');panel.className='card bg-secondary text-light p-3 mb-4 no-print';
const title=document.createElement('h2');title.className='h4';title.textContent='Font and Line Spacing';panel.append(title);
const hint=document.createElement('p');hint.className='small';hint.textContent='These settings affect the live handout preview and printed PDF. They do not change the sermon manuscript.';panel.append(hint);
function selector(id,label,options,current){const lab=document.createElement('label');lab.className='form-label';lab.htmlFor=id;lab.textContent=label;const sel=document.createElement('select');sel.className='form-select mb-3';sel.id=id;for(const [value,text] of options){const opt=document.createElement('option');opt.value=value;opt.textContent=text;sel.append(opt);}sel.value=current;panel.append(lab,sel);return sel;}
const font=selector('ptgFontFamily','Font Family',[
 ['Times New Roman','Times New Roman (default)'],['Georgia','Georgia'],['Arial','Arial'],['Calibri','Calibri'],['Cambria','Cambria']
],config.font);
const size=selector('ptgFontSize','Body Font Size',[
 ['10','10 pt'],['11','11 pt'],['12','12 pt (default)'],['13','13 pt'],['14','14 pt'],['16','16 pt']
],config.size);
const spacing=selector('ptgLineSpacing','Line Spacing',[
 ['1','Single (default)'],['1.5','1.5 lines'],['2','Double']
],config.spacing);
const reset=document.createElement('button');reset.type='button';reset.className='btn btn-outline-light btn-sm';reset.textContent='Restore Default Formatting';panel.append(reset);
editor.insertBefore(panel,editor.firstChild);
const style=document.createElement('style');style.textContent=`
/* Explicit units override the original Georgia/1.5 settings in both preview and print. */
#preview.handout-paper {font-family:var(--ptg-font,'Times New Roman'),serif!important;font-size:var(--ptg-size,12pt)!important;line-height:var(--ptg-spacing,1)!important;}
#preview.handout-paper p,#preview.handout-paper li,#preview.handout-paper td,#preview.handout-paper th,#preview.handout-paper .thought,#preview.handout-paper .scripture,#preview.handout-paper .meta {font-family:inherit!important;font-size:inherit!important;line-height:inherit!important;}
#preview.handout-paper h1,#preview.handout-paper h2 {font-family:inherit!important;line-height:1.15!important;}
#preview.handout-paper h1 {font-size:1.35em!important;}
#preview.handout-paper h2 {font-size:1.10em!important;}
#preview.handout-paper li {margin-bottom:.12em!important;}
#preview.handout-paper ul,#preview.handout-paper ol {margin-top:.2em!important;margin-bottom:.45em!important;}
#preview.handout-paper .ptg-section h2 {margin-top:.65em!important;margin-bottom:.35em!important;}
#preview.handout-paper .writing-lines {margin-top:.5em!important;margin-bottom:.7em!important;}
@media print {#preview.handout-paper {padding:0!important;} }
`;document.head.append(style);
function apply(){const family=font.value;const pt=Number(size.value);const line=Number(spacing.value);
 preview.style.setProperty('--ptg-font',`"${family.replace(/[^a-zA-Z ]/g,'')}"`);
 preview.style.setProperty('--ptg-size',`${pt}pt`);
 preview.style.setProperty('--ptg-spacing',String(line));
 try{localStorage.setItem(key,JSON.stringify({font:family,size:String(pt),spacing:String(line)}));}catch{}
}
for(const el of [font,size,spacing])el.addEventListener('change',apply);
reset.addEventListener('click',()=>{font.value=defaults.font;size.value=defaults.size;spacing.value=defaults.spacing;apply();});
window.addEventListener('beforeprint',apply);
apply();
})();
