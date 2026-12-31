// Each line: question|correct answer|wrong|wrong|wrong. Options are shuffled when shown.
const BANK = {
  'Computer Fundamentals': ['What does CPU stand for?|Central Processing Unit|Central Program Utility|Computer Personal Unit|Control Print Unit', 'How many bits make one byte?|8|4|16|2', 'Which memory is lost when power is off?|RAM|ROM|Hard disk|DVD', 'Which number system uses only 0 and 1?|Binary|Decimal|Octal|Hexadecimal', 'Which is an output device?|Monitor|Keyboard|Scanner|Microphone'],
  'MS Word': ['Default file extension of current MS Word documents|.docx|.xlsx|.pptx|.txt', 'Shortcut to make text bold|Ctrl + B|Ctrl + I|Ctrl + U|Ctrl + D', 'Which feature creates personalised letters for many people?|Mail Merge|Word Art|Spell Check|Watermark', 'Shortcut to select the whole document|Ctrl + A|Ctrl + S|Ctrl + E|Ctrl + L', 'Text printed at the top of every page is called a|Header|Footer|Caption|Footnote'],
  'MS Excel': ['A formula in Excel begins with|=|#|@|&', 'The meeting of a row and a column is a|Cell|Range|Sheet|Table', 'Which function finds the mean?|AVERAGE|SUM|COUNT|MEDIAN', 'Which is an absolute cell reference?|$A$1|A1|A$|#A1', 'Which function counts cells containing numbers?|COUNT|LEN|ROUND|ABS'],
  'PowerPoint': ['Key to start a slide show from the beginning|F5|F2|F1|F12', 'Animation effects between two slides are called|Transitions|Themes|Layouts|Charts', 'Shortcut to add a new slide|Ctrl + M|Ctrl + N|Ctrl + W|Ctrl + T', 'Which view shows small thumbnails of all slides?|Slide Sorter|Notes Page|Reading View|Slide Show', 'Default extension of current PowerPoint files|.pptx|.docx|.pdf|.xlsx'],
  'Internet': ['What does WWW stand for?|World Wide Web|World Web Window|Wide World Web|Web World Wide', 'Which is a web browser?|Firefox|Windows|Excel|Linux', 'Which protocol gives an encrypted web connection?|HTTPS|HTTP|FTP|SMTP', 'Which symbol is required in an email address?|@|#|$|%', 'A message that tricks you into giving passwords is|Phishing|Browsing|Streaming|Downloading'],
  'Hardware': ['Which is the main circuit board?|Motherboard|Sound card|Hard disk|SMPS', 'Which is a storage device?|SSD|Mouse|Speaker|Webcam', 'What does a UPS provide?|Backup power|Internet|Printing|Cooling', 'Which printer uses a toner cartridge?|Laser printer|Inkjet printer|Dot matrix printer|Plotter', 'The part that draws graphics is the|GPU|NIC|USB|BIOS'],
  'Software': ['Which is system software?|Operating system|Tally|MS Paint|VLC player', 'Which is an open-source operating system?|Linux|Windows 11|macOS|iOS', 'Which software protects against viruses?|Antivirus|Compiler|Browser|Spreadsheet', 'Translates a whole source program into machine code|Compiler|Editor|Loader|Browser', 'Which is application software?|MS Excel|Device driver|BIOS|Linux kernel'],
  'Programming': ['Which language is mainly used for web page structure?|HTML|C|Java|Python', 'Who created the C language?|Dennis Ritchie|James Gosling|Guido van Rossum|Bjarne Stroustrup', 'Which symbol ends a statement in C?|;|:|.|,', 'Which function displays output in Python?|print()|printf()|echo()|cout()', 'A block of code that repeats is called a|Loop|Variable|Comment|Constant']
};
const $q = id => document.getElementById(id);
const make = (parent, tag, text) => { const n = document.createElement(tag); n.textContent = text; parent.append(n); return n; };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let topic = '', qs = [], end = 0, clock = null;
function start(name) {
  topic = name; clearInterval(clock);
  const rows = name === 'Mixed Quiz' ? shuffle(Object.values(BANK).flat()).slice(0, 10) : shuffle(BANK[name]);
  qs = rows.map(r => { const [text, ...o] = r.split('|'); return { text, right: o[0], options: shuffle(o) }; });
  $q('list').textContent = '';
  qs.forEach((q, i) => { const f = make($q('list'), 'fieldset', ''); make(f, 'legend', `${i + 1}. ${q.text}`); q.options.forEach((o, j) => { const l = make(f, 'label', o), r = document.createElement('input'); r.type = 'radio'; r.name = 'q' + i; r.value = j; l.prepend(r); }); });
  $q('pick').hidden = true; $q('res').hidden = true; $q('play').hidden = false; $q('topic').textContent = name;
  end = Date.now() + (name === 'Mixed Quiz' ? 6 : 3) * 60000; clock = setInterval(tick, 500); tick(); $q('play').scrollIntoView();
}
function tick() {
  const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
  $q('left').textContent = `Time left ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  if (!s) finish(true);
}
function finish(timeUp) {
  clearInterval(clock);
  const d = new FormData($q('play'));
  const marked = qs.map((q, i) => d.has('q' + i) ? q.options[+d.get('q' + i)] : null);
  const score = qs.filter((q, i) => marked[i] === q.right).length, skipped = marked.filter(x => x === null).length;
  const box = $q('res'); box.textContent = '';
  make(box, 'h2', 'Result summary: ' + topic);
  if (timeUp) make(box, 'p', 'Time is over. Your answers were submitted automatically.');
  make(box, 'h3', `Score: ${score} / ${qs.length} (${Math.round(score / qs.length * 100)}%)`);
  make(box, 'p', `Correct: ${score} • Wrong: ${qs.length - score - skipped} • Not answered: ${skipped}`);
  qs.forEach((q, i) => {
    const ok = marked[i] === q.right, c = make(box, 'div', ''); c.className = 'notice ' + (ok ? 'good' : '');
    make(c, 'p', `${i + 1}. ${q.text}`);
    make(c, 'p', (ok ? '✓ Correct: ' : marked[i] === null ? '– Not answered' : '✗ Wrong: ') + (marked[i] ?? ''));
    if (!ok) make(c, 'p', 'Correct answer: ' + q.right);
  });
  const again = make(box, 'button', 'Retry Quiz'); again.className = 'btn'; again.onclick = () => start(topic);
  const other = make(box, 'button', 'Choose another topic'); other.className = 'btn alt'; other.onclick = () => { box.hidden = true; $q('pick').hidden = false; };
  $q('play').hidden = true; box.hidden = false; box.focus();
}
[...Object.keys(BANK), 'Mixed Quiz'].forEach(n => { const b = make($q('topics'), 'button', n); b.type = 'button'; b.className = 'chip'; b.onclick = () => start(n); });
$q('play').onsubmit = e => { e.preventDefault(); finish(false); };
