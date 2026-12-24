# PatternLab — Text Search and Pattern Detection System
BCS503 Theory of Computation, Assignment 2 (Topic 18).

## Run in VS Code (Windows/macOS/Linux)
1. Extract the ZIP. Open the extracted folder using VS Code > File > Open Folder.
2. Double-click index.html in your file explorer, or right-click it in VS Code and choose Open with Live Server if installed. No installation or internet is required for the application.
3. Enter source text and a nonempty literal pattern, then select Detect pattern.
4. Inspect the match count, highlighted text, 1-based positions, DFA table and forward-path diagram.
5. Click Next step repeatedly or Show all to view state transitions.
6. Optional: if Node.js is installed, open VS Code Terminal > New Terminal, then run `node test.js`. Compare with test-results.txt.

## Demo
- ABABABA / ABA: 3 matches at 1, 3, 5. q3 is accepting; q3 on B goes to q2, allowing overlaps.
- AAAAA / AAA: positions 1, 2, 3.
- HELLO WORLD / XYZ: no matches.
- toc TOC Toc / TOC: position 5 (case-sensitive).
- Empty pattern: validation error.

## Implementation
dfa.js constructs the prefix-based DFA, then scans one character at a time. app.js renders results and a step navigator; index.html and style.css define the UI. test.js checks expected cases, validates a transition table and exhaustively compares short binary strings against a simple substring oracle. The source text is capped at 10,000 UTF-16 code units and the pattern at 64 by the interface. The scan and displayed positions use Unicode code points. OTHER represents every character absent from the pattern alphabet. The diagram shows only the forward prefix path; the complete DFA is represented by the table. Search is literal and case-sensitive; this is not a general regex engine. The trace shows up to the latest 300 processed rows at a time.

## Viva preparation
- State q_i represents the longest suffix of the text prefix that is also a length-i prefix of the pattern.
- State q0 is initial; q_m is accepting for a pattern of length m.
- OTHER always transitions to q0 because it cannot end any nonempty prefix.
- Continue scanning after reaching acceptance to locate overlapping matches.
- Prefix construction O(m); table O(mk); scan O(n); trace O(n); k is distinct pattern characters.
- Both members should be able to explain and demonstrate buildDFA and scan.
- Fill in teammate name/USN, section and college in the report before printing. Obtain faculty confirmation and submit the application alongside the cream-covered spiral-bound report.
