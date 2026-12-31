// Set REVIEW_API to your HTTPS backend. GET /reviews must return approved reviews only;
// POST /reviews must save new ones as pending. Only a logged-in admin may approve them.
const REVIEW_API = '';
const q = id => document.getElementById(id);
let reviews = [], at = 0;
const put = (parent, tag, text) => { const n = document.createElement(tag); n.textContent = text; parent.append(n); return n; };
function show(i) {
  at = (i + reviews.length) % reviews.length;
  const r = reviews[at], box = q('slide'); box.textContent = '';
  const n = Math.min(5, Math.max(0, Math.round(r.rating) || 0));
  if (n) put(box, 'p', '★'.repeat(n) + '☆'.repeat(5 - n)).setAttribute('aria-label', n + ' out of 5 stars');
  put(box, 'p', r.text); put(box, 'b', r.course ? r.name + ', ' + r.course : r.name);
  q('scount').textContent = `${at + 1} of ${reviews.length}`;
}
function start(list) { reviews = list; if (!list.length) return; q('rnone').hidden = true; q('slider').hidden = false; show(0); }
if (REVIEW_API) {
  q('fnote').textContent = 'Your review appears here only after the institute approves it.';
  fetch(REVIEW_API + '/reviews').then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(start).catch(() => { q('rnone').textContent = 'Reviews could not be loaded.'; });
} else start(TESTIMONIALS);
q('sprev').onclick = () => show(at - 1);
q('snext').onclick = () => show(at + 1);
q('review').onsubmit = async e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  if (!REVIEW_API) {
    location.href = 'https://wa.me/91' + SITE.phone1 + '?text=' + encodeURIComponent(`Review for approval\nName: ${d.name}\nCourse: ${d.course}\nRating: ${d.rating}/5\n${d.text}\nI allow this to be published.`);
    return;
  }
  try {
    const res = await fetch(REVIEW_API + '/reviews', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
    if (!res.ok) throw new Error();
    e.target.reset(); q('rvmsg').textContent = 'Thank you. Your review is waiting for approval.';
  } catch { q('rvmsg').textContent = 'Your review could not be sent. Please try again.'; }
};
