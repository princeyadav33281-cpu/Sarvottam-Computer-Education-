// Demo only: questions and answers are visible in this file. Real exams must be served and scored by a server.
const EXAMS = {
  'DEMO: Computer Fundamentals': ['Which is the brain of a computer?|Monitor|CPU|Keyboard|Mouse|1', 'Which is an input device?|Printer|Speaker|Scanner|Monitor|2', 'RAM is which type of memory?|Volatile|Permanent|Optical|Magnetic tape|0', '1 KB (binary) equals|1000 bytes|100 bytes|512 bytes|1024 bytes|3', 'Which is an operating system?|MS Word|Windows|Chrome|Tally|1'],
  'DEMO: MS Office': ['Which program is used for spreadsheets?|Word|PowerPoint|Excel|Paint|2', 'Shortcut to save a file|Ctrl + S|Ctrl + P|Ctrl + V|Ctrl + Z|0', 'Which function adds numbers in Excel?|COUNT|SUM|MAX|IF|1', 'A PowerPoint file is made of|Cells|Records|Tables|Slides|3', 'Shortcut to undo|Ctrl + U|Ctrl + Y|Ctrl + Z|Ctrl + X|2'],
  'DEMO: HTML': ['HTML is used to create|Web pages|Antivirus|Hardware|Databases|0', 'Which tag makes a link?|link|a|href|url|1', 'Which tag shows an image?|picture-src|image|img|src|2', 'Largest heading tag|h6|head|heading|h1|3', 'Tag for a line break|br|lb|break|hr|0']
};
const MINUTES = 5;
const $id = id => document.getElementById(id);
let qs = [], answers = [], marked = [], at = 0, end = 0, clock = null, regNo = '';
const node = (parent, tag, text) => { const n = document.createElement(tag); n.textContent = text; parent.append(n); return n; };
Object.keys(EXAMS).forEach(n => node($id('pick'), 'option', n));
$id('setup').onsubmit = e => {
  e.preventDefault(); regNo = e.target.elements.regNo.value.trim(); if (!regNo) return;
  qs = EXAMS[$id('pick').value].map(r => r.split('|'));
  $id('meta').textContent = `${$id('pick').value}: ${qs.length} questions, ${MINUTES} minutes.`;
  $id('setup').hidden = true; $id('rules').hidden = false;
};
function show(i) {
  at = Math.max(0, Math.min(qs.length - 1, i));
  $id('qno').textContent = `Question ${at + 1} of ${qs.length}`;
  $id('question').textContent = qs[at][0];
  $id('options').textContent = '';
  qs[at].slice(1, 5).forEach((o, j) => {
    const l = node($id('options'), 'label', o), r = document.createElement('input');
    r.type = 'radio'; r.name = 'opt'; r.checked = answers[at] === j; r.onchange = () => { answers[at] = j; palette(); }; l.prepend(r);
  });
  $id('back').disabled = at === 0; $id('fwd').disabled = at === qs.length - 1;
  palette();
}
function palette() {
  $id('mark').textContent = marked[at] ? 'Unmark review' : 'Mark for Review';
  $id('palette').textContent = '';
  qs.forEach((q, i) => {
    const b = node($id('palette'), 'button', i + 1);
    b.className = marked[i] ? 'marked' : answers[i] !== undefined ? 'done' : '';
    b.setAttribute('aria-current', i === at);
    b.setAttribute('aria-label', `Question ${i + 1}${answers[i] !== undefined ? ', answered' : ''}${marked[i] ? ', marked' : ''}`);
    b.onclick = () => show(i);
  });
}
function tick() {
  const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
  $id('time').textContent = `Time left ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  if (!left) submit(true);
}
const warnLeave = e => { e.preventDefault(); e.returnValue = ''; };
function submit(timeUp) {
  clearInterval(clock); removeEventListener('beforeunload', warnLeave);
  if ($id('confirm').open) $id('confirm').close();
  $id('test').hidden = true;
  const out = $id('out'), score = qs.filter((q, i) => answers[i] === +q[5]).length;
  out.hidden = false;
  node(out, 'h2', 'Demo result (not official)');
  if (timeUp) node(out, 'p', 'Time ended. The exam was submitted automatically.');
  node(out, 'p', 'Registration number: ' + regNo);
  node(out, 'h3', `Score: ${score} / ${qs.length} (${Math.round(score / qs.length * 100)}%)`);
  node(out, 'p', `Answered: ${qs.filter((q, i) => answers[i] !== undefined).length}. Unanswered: ${qs.filter((q, i) => answers[i] === undefined).length}.`);
  qs.forEach((q, i) => { const d = node(out, 'div', ''); d.className = 'notice'; node(d, 'p', `${i + 1}. ${q[0]}`); node(d, 'p', 'Your answer: ' + (answers[i] === undefined ? 'Not answered' : q[answers[i] + 1])); node(d, 'p', 'Correct answer: ' + q[+q[5] + 1]); });
  const again = node(out, 'button', 'Take another demo exam'); again.className = 'btn'; again.onclick = () => location.reload();
  const link = node(out, 'a', 'Official result portal'); link.href = 'result.html'; link.className = 'btn alt';
  out.focus();
}
$id('start').onclick = () => {
  answers = []; marked = []; $id('rules').hidden = true; $id('test').hidden = false;
  end = Date.now() + MINUTES * 60000; clock = setInterval(tick, 500); addEventListener('beforeunload', warnLeave); tick(); show(0);
};
$id('back').onclick = () => show(at - 1);
$id('fwd').onclick = () => show(at + 1);
$id('mark').onclick = () => { marked[at] = !marked[at]; palette(); };
$id('clearans').onclick = () => { delete answers[at]; show(at); };
$id('finish').onclick = () => {
  const n = qs.filter((q, i) => answers[i] === undefined).length, m = marked.filter(Boolean).length;
  $id('summary').textContent = `Submit the exam? Unanswered: ${n}. Marked for review: ${m}.`;
  $id('confirm').showModal();
};
$id('yes').onclick = () => submit(false);
$id('no').onclick = () => $id('confirm').close();
