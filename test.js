'use strict';
const assert=require('node:assert/strict');
const {buildDFA,scan}=require('./dfa.js');
const tests=[
['Overlapping','ABABABA','ABA',[1,3,5]],
['No occurrence','HELLO WORLD','XYZ',[]],
['Repeated symbol','AAAAA','AAA',[1,2,3]],
['Whole text','TOC','TOC',[1]],
['Pattern longer','AB','ABC',[]],
['Empty text','','A',[]],
['Case-sensitive','toc TOC Toc','TOC',[5]],
['Punctuation','a.b.a.b','a.b',[1,5]],
['Single character','BANANA','A',[2,4,6]],
['Whitespace','a b a b','a b',[1,5]],
['Unicode','é😊é😊','é😊',[1,3]],
['Fallback','AAABAAAB','AAB',[2,6]]
];
for(const [name,text,pattern,want] of tests){
 const dfa=buildDFA(pattern);
 assert.deepEqual(scan(text,dfa).matches.map(x=>x+1),want);
 console.log('PASS',name,JSON.stringify(want));
}
assert.throws(()=>buildDFA(''),/non-empty/);
console.log('PASS Empty pattern rejected');
const d=buildDFA('ABA');
assert.deepEqual(d.table.map(r=>[r.A,r.B]),[[1,0],[1,2],[3,0],[1,2]]);
console.log('PASS ABA transition table');
function words(n){if(n===0)return [''];return words(n-1).flatMap(w=>[w+'A',w+'B']);}
let checks=0;
for(let m=1;m<=5;m++)for(const p of words(m))for(let n=0;n<=7;n++)for(const t of words(n)){
 const expected=[];for(let i=0;i<=t.length-p.length;i++)if(t.slice(i,i+p.length)===p)expected.push(i);
 assert.deepEqual(scan(t,buildDFA(p)).matches,expected);checks++;
}
console.log('PASS Exhaustive binary comparisons:',checks);
