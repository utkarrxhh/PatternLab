'use strict';
const $ = id => document.getElementById(id);
let result = null, cursor = 0;
const label = c => c === ' ' ? '␠' : c === '\n' ? '↵' : c === '\t' ? '⇥' : c;
function cell(row, value, tag='td') {
  const el=document.createElement(tag); el.textContent=value; row.append(el); return el;
}
function renderTrace() {
  $('trace').replaceChildren();
  if (!result) return;
  const start=Math.max(0,cursor-300);
  for(const step of result.trace.slice(start,cursor)) {
    const tr=document.createElement('tr');
    if(step.accepted) tr.className='accept-row';
    [step.index+1,label(step.char),'q'+step.previous,'q'+step.state,step.accepted?'Pattern detected':'Continue'].forEach(v=>cell(tr,v));
    $('trace').append(tr);
  }
  $('step-status').textContent='Processed '+cursor+' of '+result.trace.length+' characters'+(start?' · showing most recent 300 steps':'')+'.';
  $('prev').disabled=cursor===0; $('next').disabled=cursor===result.trace.length; $('all').disabled=cursor===result.trace.length;
}
function analyze() {
  const pattern=$('pattern').value, text=$('text').value;
  $('error').textContent='';
  if(!pattern.length){$('error').textContent='Enter a non-empty search pattern. Previous results are cleared.'; result=null; cursor=0; for(const id of ['highlight','positions','diagram','transitions','trace','accept-label','result-note','step-status']) $(id).replaceChildren(); for(const id of ['count','states','scanned']) $(id).textContent='—'; for(const id of ['prev','next','all']) $(id).disabled=true; return;}
  const dfa=PatternDFA.buildDFA(pattern);
  result=PatternDFA.scan(text,dfa); cursor=0;
  $('count').textContent=result.matches.length;
  $('states').textContent=dfa.accepting+1;
  $('scanned').textContent=result.trace.length;
  $('accept-label').textContent='Accepting state: q'+dfa.accepting;
  $('positions').replaceChildren();
  if(!result.matches.length) $('positions').textContent='None';
  for(const index of result.matches){const s=document.createElement('span');s.className='chip';s.textContent=index+1;$('positions').append(s);}
  const chars=Array.from(text), covered=new Uint8Array(chars.length);
  for(const i of result.matches) covered.fill(1,i,i+dfa.accepting);
  $('highlight').replaceChildren();
  if(!chars.length) $('highlight').textContent='(Empty text)';
  for(let i=0;i<chars.length;){
    let j=i+1;while(j<chars.length&&covered[j]===covered[i])j++;
    const el=document.createElement(covered[i]?'mark':'span');el.textContent=chars.slice(i,j).join('');$('highlight').append(el);i=j;
  }
  $('result-note').textContent=result.matches.length?'Overlapping matches are counted separately; shared characters are highlighted together.':'Pattern not found in the supplied text.';
  $('diagram').replaceChildren();
  const entry=document.createElement('span');entry.className='arrow';entry.textContent='start →';$('diagram').append(entry);
  for(let q=0;q<=dfa.accepting;q++){
    const el=document.createElement('span');el.className='state'+(q===dfa.accepting?' accept':'');el.textContent='q'+q;$('diagram').append(el);
    if(q<dfa.accepting){const a=document.createElement('span');a.className='arrow';a.append(label(dfa.pattern[q]));const b=document.createElement('b');b.textContent='→';a.append(b);$('diagram').append(a);}
  }
  const table=document.createElement('table'), head=table.createTHead().insertRow();
  ['State',...dfa.alphabet.map(label),'OTHER'].forEach(v=>cell(head,v,'th'));
  const body=table.createTBody();
  for(let q=0;q<=dfa.accepting;q++){const tr=body.insertRow();if(q===dfa.accepting)tr.className='accept-row';['q'+q+(q===0?' (start)':q===dfa.accepting?' (accept)':''),...dfa.alphabet.map(c=>'q'+dfa.table[q][c]),'q0'].forEach(v=>cell(tr,v));}
  $('transitions').replaceChildren(table);
  renderTrace();
}
$('run').addEventListener('click',analyze);
$('reset').addEventListener('click',()=>{$('text').value='';$('pattern').value='';analyze();$('error').textContent='';});
$('next').addEventListener('click',()=>{if(result){cursor=Math.min(cursor+1,result.trace.length);renderTrace();}});
$('prev').addEventListener('click',()=>{if(result){cursor=Math.max(0,cursor-1);renderTrace();}});
$('all').addEventListener('click',()=>{if(result){cursor=result.trace.length;renderTrace();}});
const samples={overlap:['ABABABA','ABA'],words:['TOC makes text search useful. TOC uses automata.','TOC'],none:['HELLO WORLD','XYZ']};
document.querySelectorAll('[data-example]').forEach(btn=>btn.addEventListener('click',()=>{[$('text').value,$('pattern').value]=samples[btn.dataset.example];analyze();}));
analyze();
