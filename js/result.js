// Set RESULT_API to your HTTPS endpoint connected to the real result database.
const RESULT_API = '';
const SAMPLE = { name: 'Sample Student', course: 'DCA', regNo: 'DEMO-001', rollNo: '101', exam: 'Sample DCA Examination', grade: 'A', status: 'Pass',
  subjects: [{ subject: 'Computer Fundamentals', theory: 60, practical: 25, max: 100 }, { subject: 'MS Office', theory: 55, practical: 27, max: 100 }, { subject: 'Tally', theory: 50, practical: 24, max: 100 }] };
const g = id => document.getElementById(id);
const put = (parent, tag, text) => { const n = document.createElement(tag); n.textContent = text; parent.append(n); return n; };
const HEAD = ['Subject', 'Theory', 'Practical', 'Total', 'Maximum'];
let view = null, latest = 0;
const hide = () => { view = null; g('sheet').hidden = true; g('ract').hidden = true; };
function show(r) {
  const rows = r.subjects.map(x => [x.subject, x.theory, x.practical, x.theory + x.practical, x.max]);
  const total = rows.reduce((n, x) => n + x[3], 0), max = rows.reduce((n, x) => n + x[4], 0);
  view = {
    stamp: RESULT_API ? 'Result from institute database' : 'SAMPLE RESULT - NOT AUTHENTIC',
    info: ['Student name: ' + r.name, 'Course: ' + r.course, 'Examination: ' + r.exam, 'Registration number: ' + r.regNo, 'Roll number: ' + r.rollNo],
    rows,
    sum: [`Total marks: ${total} / ${max}`, `Percentage: ${max ? (total / max * 100).toFixed(2) : 0}%`, 'Grade: ' + r.grade, 'Status: ' + r.status]
  };
  g('rstamp').textContent = view.stamp; g('rstamp').className = RESULT_API ? 'ok' : 'sample';
  for (const [id, lines] of [['info', view.info], ['sum', view.sum]]) { g(id).textContent = ''; lines.forEach(t => put(g(id), 'p', t)); }
  g('marks').textContent = '';
  const t = put(g('marks'), 'table', '');
  [HEAD, ...rows].forEach((row, i) => { const tr = put(t, 'tr', ''); row.forEach(c => put(tr, i ? 'td' : 'th', c)); });
  g('sheet').hidden = false; g('ract').hidden = false;
}
if (RESULT_API) { g('rmode').hidden = true; g('exams').textContent = ''; }
g('rform').oninput = () => { latest++; hide(); g('rmsg').textContent = ''; };
g('rform').onsubmit = async e => {
  e.preventDefault(); hide();
  const q = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()]));
  const mine = ++latest, say = t => { g('rmsg').textContent = t; };
  say('Searching...');
  let r = null;
  if (RESULT_API) {
    try {
      const res = await fetch(RESULT_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(q) });
      if (!res.ok && res.status !== 404) throw new Error(res.status);
      r = res.ok ? (await res.json()).record : null;
    } catch { if (mine === latest) say('Result service is unavailable. Please try again later.'); return; }
  } else if (q.regNo.toUpperCase() === SAMPLE.regNo && q.rollNo === SAMPLE.rollNo && q.exam.toLowerCase() === SAMPLE.exam.toLowerCase()) r = SAMPLE;
  if (mine !== latest) return;
  if (!r) return say(RESULT_API ? 'No result found for these details.' : 'No demo record matches. Real results are not available here yet.');
  say(''); show(r);
};
g('rprint').onclick = () => window.print();
g('rpdf').onclick = () => {
  if (!view) return;
  if (!window.jspdf) { alert('PDF library did not load. Check your internet connection.'); return; }
  const doc = new window.jspdf.jsPDF();
  doc.text('Sarvottam Computer Education', 14, 16);
  doc.setFontSize(11); doc.text([view.stamp, ...view.info], 14, 25);
  doc.autoTable({ startY: 58, head: [HEAD], body: view.rows });
  doc.text(view.sum, 14, doc.lastAutoTable.finalY + 10);
  doc.save(RESULT_API ? 'result.pdf' : 'sample-result.pdf');
};
