(function(root) {
  'use strict';
  function buildDFA(pattern) {
    if (!pattern.length) throw new Error('Enter a non-empty pattern.');
    const p = Array.from(pattern), m = p.length;
    const alphabet = [...new Set(p)];
    const prefix = Array(m).fill(0);
    for (let i = 1, j = 0; i < m; i++) {
      while (j > 0 && p[i] !== p[j]) j = prefix[j - 1];
      if (p[i] === p[j]) j++;
      prefix[i] = j;
    }
    const table = Array.from({length:m+1}, () => Object.create(null));
    for (let q = 0; q <= m; q++) {
      for (const c of alphabet) {
        table[q][c] = q < m && p[q] === c ? q+1 :
          q === 0 ? 0 : table[prefix[q-1]][c];
      }
    }
    return {pattern:p, alphabet, prefix, table, accepting:m};
  }
  function scan(text, dfa) {
    const chars = Array.from(text), matches = [], trace = [];
    let state = 0;
    for (let i = 0; i < chars.length; i++) {
      const previous = state, c = chars[i];
      state = dfa.table[state][c] ?? 0;
      if (state === dfa.accepting) matches.push(i - dfa.accepting + 1);
      trace.push({index:i, char:c, previous, state, accepted:state===dfa.accepting});
    }
    return {matches, trace, finalState:state};
  }
  const api = {buildDFA, scan};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PatternDFA = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
