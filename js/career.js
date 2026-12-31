const $j = s => document.querySelector(s);
const put = (parent, tag, text) => { const n = document.createElement(tag); n.textContent = text; parent.append(n); return n; };
let cat = 'All';
function cards(box, list, isJob) {
  box.textContent = '';
  const today = new Date().toLocaleDateString('en-CA');
  list.forEach(j => {
    const c = put(box, 'article', ''); c.className = 'card';
    put(c, 'small', j.categories.join(' • ')); put(c, 'h3', j.title); put(c, 'p', 'Organization: ' + j.org);
    const closed = isJob && j.deadline && j.deadline < today;
    if (isJob) { put(c, 'p', 'Eligibility: ' + (j.eligibility || 'See official notification')); put(c, 'p', 'Deadline: ' + (j.deadline ? new Date(j.deadline + 'T00:00').toLocaleDateString('en-IN') : 'See official notification') + (closed ? ' (Closed)' : '')); }
    if (!closed && (j.link || '').startsWith('https://') && j.link.length > 8) { const a = put(c, 'a', isJob ? 'Official application link' : 'Visit official website'); a.href = j.link; a.className = 'btn'; a.target = '_blank'; a.rel = 'noopener'; }
  });
}
function draw() {
  const q = $j('#jsearch').value.trim().toLowerCase(), today = new Date().toLocaleDateString('en-CA');
  const match = j => (cat === 'All' || j.categories.includes(cat)) && (j.title + ' ' + j.org + ' ' + j.categories.join(' ') + ' ' + (j.eligibility || '')).toLowerCase().includes(q);
  const rank = j => j.deadline && j.deadline < today ? 1 : 0;
  const jobs = JOBS.filter(match).sort((a, b) => rank(a) - rank(b));
  cards($j('#jobs'), jobs, true);
  cards($j('#portals'), PORTALS.filter(match), false);
  $j('#jnone').textContent = jobs.length ? '' : 'No vacancy has been posted here yet. Check the official portals below.';
}
$j('#jsearch').oninput = draw;
document.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { cat = b.dataset.j; document.querySelectorAll('[data-j]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
draw();
