/* PTG Phase 9.2: guided Copilot handoff; no API, no automatic account access. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const host=$('builderIntro')||document.querySelector('main');if(!host)return;
const url='https://copilot.cloud.microsoft/';
const root=document.createElement('section');root.className='card bg-secondary text-light p-3 mb-4 no-print';root.id='ptgCopilotHelp';
root.innerHTML=`<h2 class="h4">Copilot Sermon Assistance</h2>
<p>New to AI? Follow the instructions below. Your sermon is <strong>never sent automatically</strong>.</p>
<div class="d-flex flex-wrap gap-2 mb-3">
<button type="button" class="btn btn-info" id="ptgCopySermon">Prepare &amp; Copy Current Handout</button>
<button type="button" class="btn btn-outline-light" id="ptgCopyPrompt">Copy Instructions for Uploaded Sermon</button>
<button type="button" class="btn btn-outline-light" id="ptgOpenCopilot">Open Copilot</button>
</div>
<details open><summary class="fw-bold">Step-by-step instructions for first-time users</summary>
<ol class="mt-2">
<li>Choose <strong>Prepare &amp; Copy Current Handout</strong> if your text is already in the editor. Choose <strong>Copy Instructions for Uploaded Sermon</strong> if you plan to attach a Word or PDF file instead.</li>
<li>Click <strong>Open Copilot</strong>. A separate browser window or tab opens. Sign in with a Microsoft account you are authorized to use.</li>
<li>Click inside Copilot's message box and press <strong>Ctrl+V</strong> (Windows) or <strong>Command+V</strong> (Mac) to paste the copied instructions and text.</li>
<li>If using a document, choose Copilot's <strong>+ / Add content / Upload files</strong> control and select the sermon file before sending your message.</li>
<li>Read the proposed outline carefully. Check that Scripture references and the intended biblical teaching are preserved. Ask Copilot to correct anything that needs improvement.</li>
<li>Copy the final condensed outline from Copilot. Return here and paste it into <strong>Import Sermon Outline (Text)</strong>, then use the review screen before importing.</li>
<li>Preview, make any final edits, and save the handout project before exporting PDF or Word.</li>
</ol>
<p class="small mb-0">This opens Copilot separately; it does not share the congregation's paid login or automatically retrieve Copilot's response.</p>
</details>
<p id="ptgCopilotStatus" role="status" class="small mt-2 mb-0"></p>
<label for="ptgCopyFallback" class="form-label mt-3">Prepared text (you can select and copy it manually if needed)</label>
<textarea id="ptgCopyFallback" class="form-control" rows="5" placeholder="Click a Prepare button to generate instructions."></textarea>`;
host.after(root);
const status=$('ptgCopilotStatus');
const instructions=`You are assisting a Christian preacher in preparing congregational sermon notes. Condense the supplied sermon into a concise, faithful handout rather than reproducing the manuscript. Preserve all main Roman-numeral headings, the central biblical teaching, and the supporting Scripture references. Combine related ideas into brief A., B., C. subpoints; omit repetitive exposition and long verse quotations unless essential. Do not introduce doctrines, facts, or Scripture references not supported by the source. Use plain structured text: I. MAIN HEADING, A. subpoint, B. subpoint, etc., one heading or subpoint per line. Include a brief introduction and conclusion. Aim for about three pages when formatted in Times New Roman 12 pt, single spaced, with three writing lines after each major section. The preacher will review and approve the output. Do not add commentary before or after the handout.`;
function currentText(){const field=id=>$(id)?.value?.trim()||'';const cards=[...document.querySelectorAll('#pointEditors [data-point]')];const roman=['I','II','III','IV','V','VI','VII','VIII','IX','X'];let out=`Title: ${field('title')}\nTheme: ${field('thought')}\nScripture Reading: ${field('scripture')}\nIntroduction:\n${field('introduction')}\n`;
cards.forEach((c,i)=>{out+=`\n${roman[i]||i+1}. ${c.querySelector('[data-title]')?.value||''}\n`;const subs=(c.querySelector('[data-subpoints]')?.value||'').split('\n').filter(Boolean);subs.forEach((s,j)=>out+=`${String.fromCharCode(65+j)}. ${s}\n`);out+=(c.querySelector('[data-details]')?.value||'')+'\n';});out+=`\nConclusion:\n${field('conclusion')}\n`;return out;}
async function copy(text){$('ptgCopyFallback').value=text;try{await navigator.clipboard.writeText(text);status.textContent='Copied! Open Copilot, then paste using Ctrl+V or Command+V.';}catch{status.textContent='Automatic copying was blocked. Select the text in the box below and copy it manually.';}}
$('ptgCopyPrompt').addEventListener('click',()=>copy(instructions+'\n\nI will attach the sermon document in Copilot. Read that attached document before creating the handout.'));
$('ptgCopySermon').addEventListener('click',()=>{const text=currentText();if(!document.querySelector('#pointEditors [data-title]')?.value?.trim()&&!$('introduction')?.value?.trim()){status.textContent='Please enter sermon content first.';return;}copy(instructions+'\n\nSOURCE SERMON:\n'+text);});
$('ptgOpenCopilot').addEventListener('click',()=>{const w=window.open(url,'_blank','width=950,height=750');if(w)w.opener=null;if(!w)status.textContent='Your browser may have blocked the window. Allow pop-ups for this site or open Copilot in a new tab.';});
})();
