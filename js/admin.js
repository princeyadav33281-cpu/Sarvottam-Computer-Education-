// Prototype only: data lives in memory. A real system must check login and permissions on the server.
const M = {
  Fees: ['Name|Amount', 'Due|Paid', 'Sample Student|2000|Due'],
  Downloads: ['Title|File', 'Visible|Hidden', 'Keyboard shortcuts|files/computer-shortcuts.pdf|Visible'],
  'Support tickets': ['Name|Problem', 'Open|Closed', 'Sample Visitor|Sample query|Open'],
  Reviews: ['Name|Review', 'Pending|Approved|Rejected', 'Sample Student|Sample review text|Pending'],
  Courses: ['Course|Duration', 'Active|Closed', 'DCA|Sample|Active;ADCA|Sample|Active;Tally Prime|Sample|Closed'],
  Students: ['Name|Course', 'Active|Inactive', 'Sample Student|DCA|Active;Sample Student B|ADCA|Active;Sample Student C|DCA|Inactive'],
  Admissions: ['Applicant|Course', 'Pending|Approved|Rejected', 'Sample Applicant D|DCA|Pending;Sample Applicant E|Tally Prime|Approved'],
  Attendance: ['Name|Date', 'Present|Absent', 'Sample Student|2026-12-29|Present;Sample Student B|2026-12-29|Absent'],
  Examinations: ['Exam|Date', 'Scheduled|Completed', 'Sample DCA test|2027-01-15|Scheduled'],
  Results: ['Name|Marks', 'Draft|Published', 'Sample Student|40/50|Draft'],
  Certificates: ['Name|Certificate number', 'Pending|Issued', 'Sample Student|SCC-DEMO-0001|Pending'],
  Notices: ['Title|Details', 'Draft|Published', 'Sample notice|Sample text|Draft'],
  Gallery: ['Title|Image file', 'Visible|Hidden', 'Institute banner|images/banner.jpg|Visible'],
  'Contact messages': ['Name|Message', 'New|Replied', 'Sample Visitor|Course enquiry|New']
};
const db = {};
for (const [name, [cols, states, rows]] of Object.entries(M)) db[name] = { cols: [...cols.split('|'), 'Status'], states: states.split('|'), rows: rows.split(';').map(r => r.split('|')) };
const el = id => document.getElementById(id);
const make = (parent, tag, text = '', props = {}) => { const n = Object.assign(document.createElement(tag), props); n.textContent = text; parent.append(n); return n; };
const count = (name, status) => db[name].rows.filter(r => !status || r.at(-1) === status).length;
function chart(title, pairs) {
  const box = make(el('view'), 'div', '', { className: 'card' }); make(box, 'h3', title);
  const max = Math.max(1, ...pairs.map(p => p[1]));
  pairs.forEach(([label, n]) => { make(box, 'div', label + ': ' + n); make(box, 'div', '', { className: 'bar' }).style.width = (n / max * 100) + '%'; });
}
function overview() {
  const g = make(el('view'), 'div', '', { className: 'grid' });
  [['Total students', count('Students')], ['New admissions', count('Admissions', 'Pending')], ['Active students', count('Students', 'Active')], ['New messages', count('Contact messages', 'New')]].forEach(([t, n]) => { const c = make(g, 'div', '', { className: 'card' }); make(c, 'p', t); make(c, 'h2', n); });
  const by = {}; db.Students.rows.forEach(r => by[r[1]] = (by[r[1]] || 0) + 1);
  chart('Students by course', Object.entries(by));
  chart('Admissions by status', db.Admissions.states.map(x => [x, count('Admissions', x)]));
}
function edit(name, i) {
  const t = db[name], f = el('editform'); f.textContent = '';
  make(f, 'h3', (i < 0 ? 'Add to ' : 'Edit ') + name);
  t.cols.forEach((c, j) => {
    const label = make(f, 'label', c), last = j === t.cols.length - 1;
    const input = document.createElement(last ? 'select' : 'input');
    if (last) t.states.forEach(x => make(input, 'option', x)); else input.required = true;
    if (i >= 0) input.value = t.rows[i][j];
    label.append(input);
  });
  make(f, 'button', 'Save', { className: 'btn' });
  make(f, 'button', 'Cancel', { type: 'button', className: 'btn alt', onclick: () => el('edit').close() });
  f.onsubmit = e => { e.preventDefault(); const row = [...f.querySelectorAll('input,select')].map(x => x.value); if (i < 0) t.rows.push(row); else t.rows[i] = row; el('edit').close(); table(name); };
  el('edit').showModal();
}
function table(name) {
  const t = db[name], v = el('view'); v.textContent = '';
  const PUBLIC = { Courses: 'courses', Students: 'student-login', Admissions: 'admission', Attendance: 'attendance', Examinations: 'exam', Results: 'result', Certificates: 'certificate', Notices: 'notices', Gallery: 'gallery', Fees: 'fees', Downloads: 'download', Reviews: 'feedback', 'Support tickets': 'support', 'Contact messages': 'contact' };
  make(v, 'a', 'Open website page', { href: PUBLIC[name] + '.html' });
  const bar = make(v, 'div', '', { className: 'chips' });
  const search = make(bar, 'input', '', { type: 'search', placeholder: 'Search' }); search.setAttribute('aria-label', 'Search');
  const filter = make(bar, 'select'); filter.setAttribute('aria-label', 'Filter by status');
  ['All', ...t.states].forEach(x => make(filter, 'option', x));
  make(bar, 'button', 'Add new', { type: 'button', className: 'btn', onclick: () => edit(name, -1) });
  const wrap = make(v, 'div', '', { className: 'scroll' }), tb = make(wrap, 'table');
  const draw = () => {
    tb.textContent = '';
    const head = make(tb, 'tr'); [...t.cols, 'Actions'].forEach(c => make(head, 'th', c));
    t.rows.forEach((r, i) => {
      if (!r.join(' ').toLowerCase().includes(search.value.toLowerCase()) || (filter.value !== 'All' && r.at(-1) !== filter.value)) return;
      const tr = make(tb, 'tr'); r.forEach(x => make(tr, 'td', x));
      const td = make(tr, 'td');
      if (name === 'Reviews' && r.at(-1) !== 'Approved') make(td, 'button', 'Approve', { type: 'button', onclick: () => { r[r.length - 1] = 'Approved'; draw(); } });
      make(td, 'button', 'Edit', { type: 'button', onclick: () => edit(name, i) });
      make(td, 'button', 'Delete', { type: 'button', onclick: () => { if (confirm('Delete this sample record?')) { t.rows.splice(i, 1); draw(); } } });
    });
    if (tb.rows.length === 1) make(make(tb, 'tr'), 'td', 'No records found.', { colSpan: t.cols.length + 1 });
  };
  search.oninput = filter.onchange = draw; draw();
}
function simple(fields) {
  const f = make(el('view'), 'form');
  fields.forEach(([l, val]) => make(f, 'label', l).append(Object.assign(document.createElement('input'), { value: val })));
  make(f, 'button', 'Save', { className: 'btn' }); const msg = make(f, 'p');
  f.onsubmit = e => { e.preventDefault(); msg.textContent = 'Prototype only: nothing was saved.'; };
}
const pages = { Overview: overview };
Object.keys(M).forEach(n => pages[n === 'Contact messages' ? n : n.replace(/s$/, '') + ' management'] = () => table(n));
pages['Website settings'] = () => { location.href = 'admin-settings.html'; };
pages['Admin profile'] = () => simple([['Name', 'Sample Admin'], ['Role', 'Administrator (demo)']]);
Object.entries(pages).forEach(([name, show], i) => {
  const b = make(el('side'), 'button', name, { type: 'button' });
  b.onclick = () => { el('side').querySelectorAll('button').forEach(x => x.setAttribute('aria-current', x === b)); el('heading').textContent = name; el('view').textContent = ''; show(); };
  if (!i) b.click();
});
make(el('side'), 'button', 'Notifications', { type: 'button', onclick: () => location.href = 'notifications.html' });
make(el('side'), 'button', 'Logout', { type: 'button', onclick: () => location.href = 'admin-login.html' });
