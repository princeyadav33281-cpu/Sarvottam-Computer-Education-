// Set FEES_API to your HTTPS backend. Never put gateway secret keys in this file.
// The server creates the payment order, verifies the gateway signature/webhook and only then marks fees as paid.
const FEES_API = '';
const SAMPLE = { name: 'Sample Student', regNo: 'DEMO-001', course: 'DCA', total: 6000,
  installments: [{ no: 1, amount: 2000, due: 'Sample month 1', status: 'Paid' }, { no: 2, amount: 2000, due: 'Sample month 2', status: 'Due' }, { no: 3, amount: 2000, due: 'Sample month 3', status: 'Due' }],
  payments: [{ id: 'SAMPLE-RCPT-1', date: 'Sample date', amount: 2000, method: 'UPI (sample)', status: 'verified' }] };
const $f = id => document.getElementById(id);
const tag = (parent, name, text) => { const n = document.createElement(name); n.textContent = text; parent.append(n); return n; };
const rs = n => '₹' + Number(n).toLocaleString('en-IN');
let token = '', record = null;
async function call(path, body) {
  const res = await fetch(FEES_API + path, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }, body: body && JSON.stringify(body) });
  if (!res.ok) throw new Error(res.status);
  return res.json();
}
function receipt(p) {
  const lines = ['SARVOTTAM COMPUTER EDUCATION', 'Nehalpatti, Madhepura', FEES_API ? 'FEE RECEIPT' : 'SAMPLE RECEIPT - NOT PROOF OF PAYMENT', '',
    'Receipt number: ' + p.id, 'Date: ' + p.date, 'Student: ' + record.name, 'Registration number: ' + record.regNo, 'Course: ' + record.course, 'Amount: Rs ' + p.amount, 'Method: ' + p.method];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }));
  a.download = 'receipt-' + p.id + '.txt'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function table(box, heads, rows) {
  box.textContent = '';
  const t = tag(box, 'table', ''), h = tag(t, 'tr', ''); heads.forEach(x => tag(h, 'th', x));
  return rows.map(cells => { const tr = tag(t, 'tr', ''); cells.forEach(x => tag(tr, 'td', x)); return tr; });
}
function render(r) {
  record = r;
  const paid = r.payments.filter(p => p.status === 'verified').reduce((s, p) => s + p.amount, 0), left = Math.max(0, r.total - paid);
  $f('who').textContent = `${r.name} (${r.regNo}) • ${r.course}`;
  $f('fstatus').textContent = (FEES_API ? '' : 'SAMPLE • ') + 'Payment status: ' + (left === 0 ? 'Fully paid' : paid ? 'Partly paid' : 'Not paid');
  $f('totals').textContent = '';
  [['Total course fees', r.total], ['Paid fees', paid], ['Remaining fees', left]].forEach(([l, n]) => { const c = tag($f('totals'), 'div', ''); c.className = 'card'; tag(c, 'p', l); tag(c, 'h2', rs(n)); });
  table($f('inst'), ['No.', 'Amount', 'Due', 'Status'], r.installments.map(x => [x.no, rs(x.amount), x.due, x.status]));
  const rows = table($f('hist'), ['Receipt', 'Date', 'Amount', 'Method', 'Status', 'Download'], r.payments.map(p => [p.id, p.date, rs(p.amount), p.method, p.status]));
  r.payments.forEach((p, i) => { const td = tag(rows[i], 'td', ''); if (p.status !== 'verified') return; const b = tag(td, 'button', 'Receipt'); b.type = 'button'; b.onclick = () => receipt(p); });
  const amount = $f('pay').elements.amount; amount.max = left; amount.value = left || '';
  $f('pay').hidden = left === 0; $f('flogin').hidden = true; $f('fees').hidden = false;
}
if (FEES_API) { $f('fmode').hidden = true; $f('pwbox').hidden = false; $f('pwbox').querySelector('input').required = true; }
$f('flogin').onsubmit = async e => {
  e.preventDefault();
  const q = Object.fromEntries(new FormData(e.target)), say = t => { $f('fmsg').textContent = t; };
  if (!FEES_API) {
    if (q.regNo.trim().toUpperCase() === SAMPLE.regNo && q.name.trim().toLowerCase() === SAMPLE.name.toLowerCase()) return render(SAMPLE);
    return say('Only the sample record works in this demo.');
  }
  try { token = (await call('/auth/login', { regNo: q.regNo, password: q.password })).token; render(await call('/student/fees')); e.target.reset(); }
  catch { say('Could not load fee details. Check your login or try again.'); }
};
$f('pay').onsubmit = async e => {
  e.preventDefault();
  const q = Object.fromEntries(new FormData(e.target)), say = t => { $f('pmsg2').textContent = t; };
  if (!FEES_API) return say('Demo: no payment was made. A payment gateway is not connected.');
  try {
    const order = await call('/fees/create-order', { amount: Number(q.amount), method: q.method });
    if (!order.paymentUrl.startsWith('https://')) throw new Error('bad url');
    location.href = order.paymentUrl;
  } catch { say('Payment could not be started. If money was deducted, do not pay again; contact the institute.'); }
};
