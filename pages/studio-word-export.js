/* PTG Studio: editable DOCX export of the current standardized sermon. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const existing = $('ptgStudioWordExport');
  if (existing) return;
  const button = document.createElement('button');
  button.id = 'ptgStudioWordExport';
  button.type = 'button';
  button.className = 'btn btn-outline-primary m-1';
  button.textContent = 'Download Editable Word (.docx)';
  const status = document.createElement('small');
  status.className = 'd-block text-muted';
  status.setAttribute('aria-live', 'polite');
  const anchor = $('exportHtml') || $('downloadHtml') || $('exportJson') || $('saveLine');
  if (!anchor) return;
  anchor.parentElement.append(button, status);
  function getText(node) { return (node.textContent || '').replace(/\s+/g, ' ').trim(); }
  function parseHtml() {
    if (typeof htmlOutput !== 'function') throw Error('No sermon is loaded.');
    return new DOMParser().parseFromString(htmlOutput(), 'text/html');
  }
  function convert() {
    const doc = parseHtml();
    const body = doc.body;
    const blocks=[];
    function walk(node, depth=0, counters=[]) {
      for (const child of node.children) {
        const tag=child.tagName.toLowerCase();
        if (tag==='h1') blocks.push({type:'title',text:getText(child)});
        else if (tag==='h2') blocks.push({type:'heading',text:getText(child)});
        else if (tag==='p') {
          const text=getText(child);if(text)blocks.push({type:'body',text,depth});
        } else if (tag==='ol' || tag==='ul') {
          let i=0;
          const style=child.getAttribute('style')||'';
          const kind=tag==='ul'?'bullet':style.includes('upper-alpha')?'upper':style.includes('lower-alpha')?'lower':style.includes('lower-roman')?'roman':'number';
          for (const li of child.children) if(li.tagName.toLowerCase()==='li') {
            i++;
            const own=Array.from(li.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').trim();
            const prefix=kind==='upper'?String.fromCharCode(64+Math.min(i,26))+'.':kind==='lower'?String.fromCharCode(96+Math.min(i,26))+'.':kind==='number'?i+'.':kind==='roman'?['i','ii','iii','iv','v','vi'][i-1]+'.':'•';
            const text=own||getText(li).split('\n')[0];
            if(text)blocks.push({type:'list',text:prefix+' '+text,depth});
            for(const nested of li.children) walkNested(nested,depth+1);
          }
        } else if(tag==='section'||tag==='div'||tag==='main') walk(child,depth);
      }
    }
    function walkNested(node,depth){
      const tag=node.tagName.toLowerCase();
      if(tag==='p'){const text=getText(node);if(text)blocks.push({type:'body',text,depth});}
      else if(tag==='ol'||tag==='ul'){
        const wrapper=document.createElement('div');wrapper.append(node.cloneNode(true));walk(wrapper,depth);
      }
    }
    walk(body);
    return blocks;
  }
  button.addEventListener('click', async () => {
    try {
      status.textContent='Preparing Word document...';
      const d=window.docx;
      if(!d || !d.Document || !d.Packer) throw Error('Word export library did not load. Refresh and try again.');
      const blocks=convert();if(!blocks.length)throw Error('No sermon content found.');
      const children=blocks.map(b=>new d.Paragraph({
        children:[new d.TextRun({text:b.text,bold:b.type==='title'||b.type==='heading',size:b.type==='title'?28:b.type==='heading'?25:24,color:b.type==='heading'?'274C77':'111111'})],
        alignment:b.type==='title'?d.AlignmentType.CENTER:d.AlignmentType.LEFT,
        spacing:{line:240,before:b.type==='heading'?180:0,after:b.type==='heading'?90:b.type==='title'?150:0},
        indent:{left:(b.depth||0)*360},
        keepWithNext:b.type==='heading',
      }));
      const file=new d.Document({
        styles:{default:{document:{run:{font:'Times New Roman',size:24},paragraph:{spacing:{line:240,after:0}}}}},
        sections:[{properties:{page:{margin:{top:720,right:720,bottom:720,left:720}}},children,
          footers:{default:new d.Footer({children:[new d.Paragraph({alignment:d.AlignmentType.CENTER,children:[new d.TextRun('Page '),new d.TextRun({children:[d.PageNumber.CURRENT]}),new d.TextRun(' of '),new d.TextRun({children:[d.PageNumber.TOTAL_PAGES]})]})]})}}]
      });
      const blob=await d.Packer.toBlob(file);
      const link=document.createElement('a');const url=URL.createObjectURL(blob);
      link.href=url;link.download=((typeof model!=='undefined'&&model?.metadata?.title)||'sermon').replace(/[^a-z0-9_-]+/gi,'-')+'-studio.docx';
      document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
      status.textContent='Word document downloaded. Review pagination in Word.';
    } catch(error) {status.textContent='Word export failed: '+error.message;console.error(error);}
  });
})();
