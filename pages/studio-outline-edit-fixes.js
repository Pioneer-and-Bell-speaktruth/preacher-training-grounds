/* PTG Studio Phase 9.3D: editable heading types and duplicate-number protection. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const stripRoman = text => String(text || '').trim().replace(/^(?:[IVXLCDM]+\s*\.\s*)+/i, '').trim();
  const sectionName = text => /^(?:[IVXLCDM]+\s*\.\s*)*(INTRODUCTION|CONCLUSION|INVITATION)\s*:?\s*$/i.exec(String(text || '').trim());
  const labelFor = name => name[0].toUpperCase() + name.slice(1).toLowerCase() + ':';
  const redraw = () => { renumber(); changed = true; outline(); preview(); };

  // Preserve the current importer and normalize only recognizable section headings.
  const oldStructure = structure;
  structure = function(parsed, mode) {
    const result = oldStructure(parsed, mode);
    for (const sec of result.sections) {
      if (sec.kind === 'main') {
        const match = sectionName(sec.title);
        if (match) {
          sec.kind = match[1].toLowerCase();
          sec.label = labelFor(match[1]);
          delete sec.title;
        } else sec.title = stripRoman(sec.title);
      }
    }
    let n = 0;
    for (const sec of result.sections) if (sec.kind === 'main') sec.label = roman(++n);
    return result;
  };

  // Replace the current handlers, including the Save Edit override from metadata fixes.
  $('saveLine').onclick = () => {
    try {
      if (!model || !selected) throw Error('Select a heading or paragraph first.');
      const sec = model.sections[selected.si];
      const value = $('textEdit').value.trim();
      if (!value) throw Error('The selected text cannot be blank.');
      if (selected.ii !== null) {
        sec.items[selected.ii].text = value;
      } else if (sec.kind === 'main') {
        const match = sectionName(value);
        if (match) {
          sec.kind = match[1].toLowerCase();
          sec.label = labelFor(match[1]);
          delete sec.title;
        } else sec.title = stripRoman(value);
      } else {
        sec.label = value.replace(/:+$/, '') + ':';
      }
      redraw();
      $('textEdit').value = selected.ii === null ? (sec.title || sec.label) : sec.items[selected.ii].text;
      setStatus('Edit saved. The preview and exports now use this text.');
    } catch (error) { setStatus('Edit not saved: ' + error.message); alert(error.message); }
  };

  $('promote').onclick = () => {
    try {
      if (!model || !selected || selected.ii === null) throw Error('Select a paragraph to make a main point.');
      const sec = model.sections[selected.si], idx = selected.ii;
      const text = sec.items[idx].text;
      const match = sectionName(text);
      const next = match
        ? {kind: match[1].toLowerCase(), label: labelFor(match[1]), items: sec.items.splice(idx + 1)}
        : {kind: 'main', label: '', title: stripRoman(text), items: sec.items.splice(idx + 1)};
      sec.items.splice(idx, 1);
      model.sections.splice(selected.si + 1, 0, next);
      selected = {si: selected.si + 1, ii: null};
      redraw();
      $('textEdit').value = next.title || next.label;
      setStatus('Heading promoted and numbering updated.');
    } catch (error) { alert(error.message); }
  };

  // Explicit heading-type control; applies to the selected section heading only.
  const panel = $('saveLine')?.parentElement;
  if (panel && !$('studioSectionType')) {
    const wrap = document.createElement('div');
    wrap.className = 'mt-2 w-100';
    const label = document.createElement('label');
    label.className = 'form-label mb-1';
    label.htmlFor = 'studioSectionType';
    label.textContent = 'Change selected heading to';
    const select = document.createElement('select');
    select.id = 'studioSectionType';
    select.className = 'form-select form-select-sm';
    for (const [value, name] of [['main','Main Point'],['introduction','Introduction'],['conclusion','Conclusion'],['invitation','Invitation']]) {
      const option = document.createElement('option'); option.value = value; option.textContent = name; select.append(option);
    }
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'btn btn-outline-info btn-sm mt-2';
    button.textContent = 'Apply Heading Type';
    button.onclick = () => {
      try {
        if (!model || !selected || selected.ii !== null) throw Error('Select a section heading first.');
        const sec = model.sections[selected.si], kind = select.value;
        const typed = $('textEdit').value.trim();
        if (kind === 'main') {
          const candidate = sec.kind === 'main' ? (typed || sec.title) : (sectionName(typed) ? '' : typed);
          sec.title = stripRoman(candidate || sec.title || sec.label.replace(/:$/, ''));
          sec.kind = 'main';
        } else {
          sec.kind = kind;
          sec.label = labelFor(kind);
          delete sec.title;
        }
        redraw();
        $('textEdit').value = sec.title || sec.label;
        setStatus('Section type updated. Check the preview before exporting.');
      } catch (error) { alert(error.message); }
    };
    wrap.append(label, select, button);
    panel.after(wrap);
  }
})();
