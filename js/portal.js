// Set API_BASE to your HTTPS backend, for example "https://api.example.com". Empty means demo mode.
// The server must check passwords, issue the token and return only the logged-in student's data.
const API_BASE = '';
const SAMPLE = {
  profile: { Name: 'Sample Student', 'Registration number': 'DEMO-001' },
  course: { Course: 'DCA', Batch: 'Sample batch' },
  admission: { 'Admission date': 'Sample date', Status: 'Sample only' },
  attendance: { 'Classes held': 25, 'Classes attended': 19, Attendance: '76%' },
  progress: { 'Modules completed': '3 of 5' },
  results: [{ Exam: 'Sample DCA Examination', Marks: '241 / 300' }],
  materials: [{ title: 'Sample notes' }],
  admitCard: { Status: 'Not issued (sample)' },
  certificate: { Status: 'In progress (sample)' },
  notices: NOTICES
};
let token = '', data = null;
async function api(path, body) {
  const res = await fetch(API_BASE + path, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }, body: body && JSON.stringify(body) });
  if (!res.ok) throw new Error(res.status);
  return res.status === 204 ? null : res.json();
}
const el = id => document.getElementById(id);
const titleOf = b => b.textContent;
function open_(key, button) {
  document.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-current', b === button));
  el('heading').textContent = titleOf(button);
  el('pass').hidden = key !== 'password';
  el('view').textContent = '';
  if (key === 'password') return;
  const RELATED = { profile: ['fees.html?demo=1', 'View fee details'], course: ['courses.html#dca', 'Course syllabus'], admission: ['admission.html', 'Admission form'], attendance: ['attendance.html?view=student', 'Full attendance'], progress: ['exam.html', 'Practice exam'], results: ['result.html?demo=1', 'Full result'], materials: ['download.html?cat=DCA%20Study%20Material', 'Download Center'], admitCard: ['support.html', 'Ask for help'], certificate: ['certificate.html?demo=1', 'Verify certificate'], notices: ['notifications.html', 'All notifications'] }[key];
  if (RELATED) { const a = add(el('view'), 'a', RELATED[1]); a.href = RELATED[0]; a.className = 'btn alt'; }
  const items = [].concat(data[key] || []);
  if (!items.length) add(el('view'), 'p', 'No records yet.');
  items.forEach(item => {
    const card = add(el('view'), 'div', ''); card.className = 'notice';
    Object.entries(item).forEach(([k, v]) => {
      if (k !== 'url') add(card, 'p', k === 'title' || k === 'text' ? v : k + ': ' + v);
    });
    if (item.url && item.url.startsWith('https://')) { const a = add(card, 'a', 'Download'); a.href = item.url; a.className = 'btn'; }
    else if (key === 'materials' || key === 'admitCard') add(card, 'p', 'Download is not available for this record.');
  });
}
function start(d) {
  data = d; el('login').reset(); el('login').hidden = true; el('dash').hidden = false;
  open_('profile', document.querySelector('[data-s=profile]'));
}
if (API_BASE) { el('mode').hidden = true; el('demo').hidden = true; }
el('demo').onclick = () => start(SAMPLE);
el('login').onsubmit = async e => {
  e.preventDefault();
  if (!API_BASE) { el('msg').textContent = 'Login is not connected to a server yet. Use the demo button.'; el('login').elements.password.value = ''; return; }
  try {
    token = (await api('/auth/login', Object.fromEntries(new FormData(e.target)))).token;
    start(await api('/student/dashboard'));
  } catch { token = ''; el('msg').textContent = 'Login failed. Check your details or try again later.'; }
};
document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => open_(b.dataset.s, b));
el('pass').onsubmit = async e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target)), say = t => { el('pmsg').textContent = t; };
  if (f.next !== f.repeat) return say('The new passwords do not match.');
  if (!token) { e.target.reset(); return say('Demo only: no password was changed.'); }
  try { await api('/auth/change-password', { current: f.current, next: f.next }); e.target.reset(); say('Password changed.'); }
  catch { say('Password was not changed. Check the current password.'); }
};
el('logout').onclick = () => { token = ''; data = null; location.reload(); };
