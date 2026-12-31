// Set SUPPORT_API to your HTTPS backend to store and track real tickets.
const SUPPORT_API = '';
const $s = id => document.getElementById(id);
const put = (parent, tag, text) => { const n = document.createElement(tag); n.textContent = text; parent.append(n); return n; };
async function post(path, body) {
  const res = await fetch(SUPPORT_API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(res.status);
  return res.json();
}
if (SUPPORT_API) { $s('tmode').hidden = true; $s('thint').hidden = true; }
document.querySelectorAll('[data-pick]').forEach(a => a.addEventListener('click', () => { $s('stype').value = a.dataset.pick; }));
$s('tform').oninput = () => { $s('tdone').hidden = true; };
$s('tform').onsubmit = async e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target)), box = $s('tdone'), button = e.submitter;
  box.textContent = ''; box.hidden = false; button.disabled = true;
  if (SUPPORT_API) {
    try { const r = await post('/tickets', d); put(box, 'p', 'Request submitted. Ticket number: ' + r.ticketNo); e.target.reset(); }
    catch { put(box, 'p', 'Your request was not submitted. Please try again or use WhatsApp.'); }
  } else {
    const no = 'DEMO-TKT-' + Math.floor(100000 + Math.random() * 900000);
    put(box, 'h3', 'Prepared, not yet submitted'); put(box, 'p', 'Demo ticket number: ' + no);
    const a = put(box, 'a', 'Send on WhatsApp'); a.className = 'btn';
    a.href = 'https://wa.me/91' + SITE.phone1 + '?text=' + encodeURIComponent(`Support request ${no}\nType: ${d.type}\nName: ${d.name}\nMobile: ${d.mobile}\n${d.message}`);
  }
  button.disabled = false; box.focus();
};
$s('track').onsubmit = async e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target)), say = t => { $s('tres').textContent = t; };
  d.ticketNo = d.ticketNo.trim().toUpperCase();
  if (!SUPPORT_API) return say(d.ticketNo === 'DEMO-TKT-000000' ? 'SAMPLE ONLY. Status: In progress. Reply: The institute will contact you.' : 'This ticket cannot be tracked because tickets are not stored yet. Please ask on WhatsApp.');
  say('Checking...');
  try { const r = await post('/tickets/track', d); say(`Status: ${r.status}. Updated: ${r.updated}. Reply: ${r.reply || 'No reply yet.'}`); }
  catch { say('Ticket could not be found or the service is unavailable.'); }
};
