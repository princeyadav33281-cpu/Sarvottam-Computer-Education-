// Set ATT_API to your HTTPS backend. The server must check the role on every request
// and send a student only their own records.
const ATT_API = '';
const id$ = id => document.getElementById(id);
const mk = (parent, tag, text = '') => { const n = document.createElement(tag); n.textContent = text; parent.append(n); return n; };
let token = '', role = 'admin', students = [], records = {};
async function req(path, body) {
  const res = await fetch(ATT_API + path, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }, body: body && JSON.stringify(body) });
  if (!res.ok) throw new Error(res.status);
  return res.status === 204 ? null : res.json();
}
function sample() {
  students = [{ id: 'S1', name: 'Sample Student', course: 'DCA' }, { id: 'S2', name: 'Sample Student B', course: 'DCA' }, { id: 'S3', name: 'Sample Student C', course: 'ADCA' }, { id: 'S4', name: 'Sample Student D', course: 'Tally Prime' }];
  for (let d = 1; d <= 29; d++) {
    const date = '2026-12-' + String(d).padStart(2, '0');
    if (new Date(date + 'T12:00').getDay() === 0) continue;
    records[date] = Object.fromEntries(students.map((s, i) => [s.id, (d + i * 3) % 11 === 0 ? 'L' : (d + i) % (5 + i) === 0 ? 'A' : 'P']));
  }
}
const visible = () => students.filter(s => (role !== 'student' || ATT_API || s.id === 'S1') && (!id$('fcourse').value || s.course === id$('fcourse').value) && (!id$('fstudent').value || s.id === id$('fstudent').value));
function stats(s) {
  const c = { P: 0, A: 0, L: 0 };
  Object.entries(records).forEach(([d, m]) => { if (d.startsWith(id$('month').value) && m[s.id]) c[m[s.id]]++; });
  const total = c.P + c.A + c.L;
  return { ...c, total, pct: total ? Math.round(c.P / total * 100) : null };
}
function grid(box, heads, rows) {
  box.textContent = '';
  const t = mk(box, 'table'), h = mk(t, 'tr'); heads.forEach(x => mk(h, 'th', x));
  rows.forEach(cells => { const tr = mk(t, 'tr'); cells.forEach(x => { const td = mk(tr, 'td'); if (x instanceof Node) td.append(x); else td.textContent = x; }); });
  if (!rows.length) mk(mk(t, 'tr'), 'td', 'No records.').colSpan = heads.length;
}
function bars(box, pairs) {
  box.textContent = '';
  pairs.forEach(([label, pct]) => { mk(box, 'div', label + ': ' + (pct === null ? 'no data' : pct + '%')); const b = mk(box, 'div'); b.className = 'bar'; b.style.width = (pct || 0) + '%'; });
}
const WORD = { P: 'Present', A: 'Absent', L: 'Leave' };
function draw() {
  const date = id$('date').value, list = visible(), admin = role === 'admin';
  document.querySelectorAll('.adm').forEach(n => n.hidden = !admin);
  grid(id$('daily'), ['Student', 'Course', 'Status'], !date ? [] : list.map(s => {
    const now = (records[date] || {})[s.id];
    if (!admin) return [s.name, s.course, WORD[now] || 'Not marked'];
    const sel = document.createElement('select'); sel.dataset.id = s.id; sel.setAttribute('aria-label', 'Status for ' + s.name);
    [['', 'Not marked'], ...Object.entries(WORD)].forEach(([v, t]) => { mk(sel, 'option', t).value = v; });
    sel.value = now || '';
    return [s.name, s.course, sel];
  }));
  const rows = list.map(s => ({ s, ...stats(s) }));
  grid(id$('report'), ['Student', 'Course', 'Present', 'Absent', 'Leave', 'Attendance %'], rows.map(r => [r.s.name, r.s.course, r.P, r.A, r.L, r.pct === null ? '-' : r.pct + '%']));
  bars(id$('schart'), rows.map(r => [r.s.name, r.pct]));
  bars(id$('cchart'), [...new Set(list.map(s => s.course))].map(c => { const g = rows.filter(r => r.s.course === c), total = g.reduce((n, r) => n + r.total, 0); return [c, total ? Math.round(g.reduce((n, r) => n + r.P, 0) / total * 100) : null]; }));
}
function options(select, pairs) { select.textContent = ''; [['', 'All'], ...pairs].forEach(([v, t]) => { mk(select, 'option', t).value = v; }); }
async function load() {
  if (ATT_API) {
    const data = await req('/attendance?month=' + id$('month').value);
    ({ role, students, records } = data);
  }
  const course = id$('fcourse').value, student = id$('fstudent').value;
  options(id$('fcourse'), [...new Set(students.map(s => s.course))].map(c => [c, c]));
  options(id$('fstudent'), students.map(s => [s.id, s.name]));
  id$('fcourse').value = course; id$('fstudent').value = student;
  id$('app').hidden = false; draw();
}
const fail = () => { id$('amsg').textContent = 'Request failed. Please try again.'; id$('app').hidden = true; };
id$('month').value = '2026-12'; id$('date').value = '2026-12-29';
if (ATT_API) {
  id$('amode').hidden = true; id$('rolebox').hidden = true; id$('alogin').hidden = false;
  id$('month').value = id$('date').value.slice(0, 7);
  id$('alogin').onsubmit = async e => {
    e.preventDefault();
    try { token = (await req('/auth/login', Object.fromEntries(new FormData(e.target)))).token; await load(); e.target.hidden = true; id$('amsg').textContent = ''; } catch { fail(); }
  };
} else { sample(); load(); }
id$('role').onchange = e => { role = e.target.value; id$('fcourse').value = ''; id$('fstudent').value = ''; id$('amsg').textContent = ''; draw(); };
['fcourse', 'fstudent'].forEach(k => id$(k).onchange = draw);
id$('month').onchange = () => { const m = id$('month').value; if (!id$('date').value.startsWith(m)) id$('date').value = m + '-01'; load().catch(fail); };
id$('date').onchange = () => { const d = id$('date').value; if (d && !d.startsWith(id$('month').value)) { id$('month').value = d.slice(0, 7); load().catch(fail); } else draw(); };
id$('save').onclick = async () => {
  const date = id$('date').value;
  if (!date) return;
  if (date > new Date().toLocaleDateString('en-CA')) { id$('amsg').textContent = 'Attendance cannot be marked for a future date.'; return; }
  const marks = {}; id$('daily').querySelectorAll('select').forEach(x => marks[x.dataset.id] = x.value);
  try {
    if (ATT_API) await req('/attendance', { date, marks });
    records[date] = { ...records[date], ...marks }; draw();
    id$('amsg').textContent = ATT_API ? 'Attendance saved.' : 'Updated in this demo only.';
    alert(id$('amsg').textContent);
  } catch { alert('Attendance was not saved.'); }
};
id$('pdf').onclick = () => {
  if (!window.jspdf) { alert('PDF library did not load. Check your internet connection.'); return; }
  const doc = new window.jspdf.jsPDF();
  doc.text('Sarvottam Computer Education', 14, 16);
  doc.setFontSize(11); doc.text((ATT_API ? '' : 'SAMPLE DATA - ') + 'Attendance report: ' + id$('month').value, 14, 24);
  doc.autoTable({ startY: 30, head: [['Student', 'Course', 'Present', 'Absent', 'Leave', '%']], body: visible().map(s => { const r = stats(s); return [s.name, s.course, r.P, r.A, r.L, r.pct === null ? '-' : r.pct + '%']; }) });
  doc.save('attendance-' + id$('month').value + '.pdf');
};
