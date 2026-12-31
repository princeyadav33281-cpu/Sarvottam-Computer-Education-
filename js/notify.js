// Public notices come from NOTICES in data.js. Personal fee, attendance and result alerts need a
// logged-in backend; never put them in a public file.
const SAMPLES = [['Examination', 'Sample: exam reminder', 'Your practice test is scheduled.'], ['Result', 'Sample: result announced', 'A sample result is available.'],
  ['Fee', 'Sample: fee reminder', 'A sample instalment is due.'], ['Attendance', 'Sample: attendance alert', 'Sample attendance is below the target.'], ['Course', 'Sample: course update', 'A sample batch update.']]
  .map(([category, title, text]) => ({ category, title, text, date: '2026-12-30' }));
const ITEMS = [...NOTICES.map(n => ({ ...n, category: n.category === 'Holiday' ? 'Important' : n.category })), ...SAMPLES]
  .map(n => ({ ...n, id: n.date + '|' + n.title })).sort((a, b) => b.date.localeCompare(a.date));
const $n = s => document.querySelector(s);
const put = (parent, tag, text) => { const n = document.createElement(tag); n.textContent = text; parent.append(n); return n; };
let state = { read: [], gone: [] }, cat = 'All', onlyNew = false;
try { const saved = JSON.parse(localStorage.getItem('scc-alerts')); if (saved && Array.isArray(saved.read) && Array.isArray(saved.gone)) state = saved; } catch {}
const save = () => { try { localStorage.setItem('scc-alerts', JSON.stringify(state)); } catch {} };
const alive = () => ITEMS.filter(n => !state.gone.includes(n.id));
function draw() {
  const box = $n('#alerts'); box.textContent = '';
  const list = alive().filter(n => (cat === 'All' || n.category === cat) && !(onlyNew && state.read.includes(n.id)));
  $n('#unread').textContent = 'Unread: ' + alive().filter(n => !state.read.includes(n.id)).length;
  list.forEach(n => {
    const read = state.read.includes(n.id), c = put(box, 'article', ''); c.className = 'notice' + (read ? ' seen' : '');
    put(c, 'small', `${read ? 'Read' : '● Unread'} • ${n.category} • ${new Date(n.date + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`);
    put(c, 'h3', n.title); put(c, 'p', n.text);
    const t = put(c, 'button', read ? 'Mark as unread' : 'Mark as read'); t.type = 'button'; t.className = 'chip';
    t.onclick = () => { state.read = read ? state.read.filter(x => x !== n.id) : [...state.read, n.id]; save(); draw(); };
    c.append(' ');
    const d = put(c, 'button', 'Delete'); d.type = 'button'; d.className = 'chip';
    d.onclick = () => { state.gone.push(n.id); save(); draw(); };
  });
  if (!list.length) put(box, 'p', 'No notifications here.');
}
document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { cat = b.dataset.k; document.querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
$n('#readall').onclick = () => { state.read = ITEMS.map(n => n.id); save(); draw(); };
$n('#onlynew').onclick = e => { onlyNew = !onlyNew; e.target.setAttribute('aria-pressed', onlyNew); e.target.textContent = onlyNew ? 'Show all' : 'Show unread only'; draw(); };
$n('#restore').onclick = () => { state.gone = []; save(); draw(); };
draw();
