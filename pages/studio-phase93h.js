/* PTG Studio Phase 9.3H: conservative import cleanup and long-heading review. */
(() => {
  'use strict';
  const originalStructure = structure;
  const romanHeading = /^(?:VIII|VII|VI|IV|III|II|IX|X|V|I)[.)]\s*(.+)$/;
  const sectionWithText = /^(?:(?:VIII|VII|VI|IV|III|II|IX|X|V|I)[.)]\s*)?(CONCLUSION|INTRODUCTION|INVITATION)\s*:\s*(.+)$/i;
  const standalone = /^(?:(?:VIII|VII|VI|IV|III|II|IX|X|V|I)[.)]\s*)?(CONCLUSION|INTRODUCTION|INVITATION)\s*:?\s*$/i;
  const hasScriptureLead = t => /^(?:\(?\d?\s*(?:Genesis|Exodus|Matthew|Mark|Luke|John|Acts|Romans|Psalm|Ephesians|Colossians|Corinthians|Timothy|Peter)\b)/i.test(t);
  const headingContinuation = (prev, next) => {
    const m = romanHeading.exec(prev.text.trim());
    if (!m || !/[,;]\s*$/.test(m[1])) return false;
    const t = next.text.trim();
    return !next.list && t.length > 3 && t.length < 145 && /^[A-Z]/.test(t) && !hasScriptureLead(t)
      && !romanHeading.test(t) && !standalone.test(t) && !sectionWithText.test(t)
      && !/^(?:[A-Z]|\d+)[.)]\s/.test(t);
  };
  function normalize(raw) {
    const merged=[];
    for (let i=0; i<raw.length; i++) {
      const r={...raw[i], text:String(raw[i].text||'')};
      const section=sectionWithText.exec(r.text.trim());
      if (section) {
        merged.push({...r,text:section[1].toUpperCase()+':',list:null});
        merged.push({...r,text:section[2].trim(),list:null});
        continue;
      }
      if (i+1<raw.length && headingContinuation(r,raw[i+1])) {
        r.text=r.text.trim()+' '+raw[i+1].text.trim();
        i++;
      }
      merged.push(r);
    }
    return merged;
  }
  const note=document.createElement('div');
  note.id='ptgLongHeadingReview';
  note.className='alert alert-info mt-2';
  note.setAttribute('role','status');
  note.hidden=true;
  const outline=document.getElementById('outline');
  if(outline)outline.parentElement.append(note);
  structure=function(parsed,mode){
    const adjusted={...parsed,raw:normalize(parsed.raw||[])};
    const result=originalStructure(adjusted,mode);
    // Review notice only. Never shorten the preacher's wording automatically.
    const long=result.sections.filter(s=>s.kind==='main' && (s.title||'').length>170);
    note.hidden=!long.length;
    if(long.length)note.textContent=long.length+' main heading(s) are unusually long. Consider shortening them in the Outline Editor if desired; no text was changed.';
    return result;
  };
})();
