const $ = s => document.querySelector(s);
$('#year').textContent = new Date().getFullYear();
$('#menu').onclick = () => $('#menu').setAttribute('aria-expanded', $('#links').classList.toggle('open'));
addEventListener('scroll', () => $('#top').classList.toggle('show', scrollY > 300));
$('#top').onclick = () => scrollTo({ top: 0 });
const course = new URLSearchParams(location.search).get('course');
if (course && $('#course')) $('#course').value = course;
document.querySelectorAll('.wa-form').forEach(f => f.onsubmit = e => {
  e.preventDefault();
  const lines = [...new FormData(f)].map(([k, v]) => k + ': ' + v);
  location.href = 'https://wa.me/91' + SITE.phone1 + '?text=' + encodeURIComponent([f.dataset.title, ...lines].join('\n'));
});
const add = (parent, tag, text) => { const el = document.createElement(tag); el.textContent = text; parent.append(el); return el; };
if ($('#notices')) NOTICES.forEach(n => { const d = add($('#notices'), 'div', ''); d.className = 'notice'; add(d, 'h3', n.title); add(d, 'p', n.text); });
if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const seen = new IntersectionObserver(list => list.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); seen.unobserve(x.target); } }));
  document.querySelectorAll('.reveal').forEach(el => seen.observe(el));
}
if ($('#reviews')) TESTIMONIALS.forEach(t => { const d = add($('#reviews'), 'blockquote', ''); d.className = 'card'; add(d, 'p', t.text); add(d, 'b', t.name); });
document.querySelectorAll('[data-duration]').forEach(el => { if (DURATIONS[el.dataset.duration]) el.textContent = DURATIONS[el.dataset.duration]; });
if ($('#search')) {
  let cat = 'All';
  const filter = () => {
    const q = $('#search').value.trim().toLowerCase();
    let shown = 0;
    document.querySelectorAll('.course').forEach(c => { c.hidden = !((cat === 'All' || c.dataset.cat === cat) && c.textContent.toLowerCase().includes(q)); if (!c.hidden) shown++; });
    $('#none').hidden = shown > 0;
  };
  $('#search').oninput = filter;
  document.querySelectorAll('.chip').forEach(b => b.onclick = () => { cat = b.dataset.f; document.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === b)); filter(); });
  const openHash = () => { const d = location.hash && document.getElementById(location.hash.slice(1)); if (d) { d.open = true; d.scrollIntoView(); } };
  addEventListener('hashchange', openHash);
  document.querySelectorAll('.course a[href^="#"]').forEach(a => a.addEventListener('click', () => setTimeout(openHash)));
  openHash();
}
const adm = $('#adm');
if (adm) {
  adm.elements['Date of birth'].max = new Date().toLocaleDateString('en-CA');
  adm.querySelectorAll('[data-file]').forEach(input => input.onchange = () => {
    const file = input.files[0], box = input.nextElementSibling;
    box.textContent = ''; input.setCustomValidity('');
    if (!file) return;
    if (!input.accept.split(',').includes(file.type) || file.size > 2 * 1024 * 1024) {
      input.setCustomValidity('Choose an allowed file type up to 2 MB.'); input.reportValidity(); return;
    }
    if (file.type.startsWith('image/')) { const img = add(box, 'img', ''); img.alt = 'Preview of selected file'; img.src = URL.createObjectURL(file); }
    else box.textContent = 'Selected: ' + file.name;
  });
  adm.oninput = () => { $('#done').hidden = true; };
  adm.onsubmit = e => {
    e.preventDefault();
    const no = 'DEMO-' + new Date().getFullYear() + '-' + Math.floor(100000 + Math.random() * 900000);
    const lines = [...new FormData(adm)].map(([k, v]) => k + ': ' + v);
    $('#appno').textContent = no;
    $('#send').href = 'https://wa.me/91' + SITE.phone1 + '?text=' + encodeURIComponent(['Admission enquiry (' + no + ')', ...lines].join('\n'));
    $('#done').hidden = false; $('#done').focus();
  };
}
if ($('#faculty')) FACULTY.forEach(f => { const d = add($('#faculty'), 'article', ''); d.className = 'card'; add(d, 'h3', f.name); add(d, 'p', f.role); add(d, 'p', f.qualification); add(d, 'p', 'Expertise: ' + f.expertise); });
if ($('#photos')) {
  let list = [], at = 0;
  const show = i => { at = (i + list.length) % list.length; const p = list[at]; $('#big').src = p.file; $('#big').alt = p.title; $('#cap').textContent = `${p.title} (${at + 1} of ${list.length})`; };
  const draw = cat => {
    list = GALLERY.filter(p => cat === 'All' || p.category === cat);
    $('#photos').textContent = '';
    list.forEach((p, i) => {
      const b = add($('#photos'), 'button', p.title); b.type = 'button'; b.className = 'thumb';
      const img = document.createElement('img'); img.src = p.file; img.alt = ''; img.loading = 'lazy'; b.prepend(img);
      b.onclick = () => { show(i); $('#box').showModal(); };
    });
    $('#empty').hidden = list.length > 0;
  };
  document.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { document.querySelectorAll('[data-g]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(b.dataset.g); });
  $('#close').onclick = () => $('#box').close();
  $('#prev').onclick = () => show(at - 1);
  $('#next').onclick = () => show(at + 1);
  $('#box').onkeydown = e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); };
  let x = 0;
  $('#box').ontouchstart = e => { x = e.changedTouches[0].clientX; };
  $('#box').ontouchend = e => { const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 50) show(at + (d < 0 ? 1 : -1)); };
  draw('All');
  VIDEOS.forEach(v => {
    const a = add($('#videos'), 'a', v.title); a.className = 'thumb'; a.href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.id); a.target = '_blank'; a.rel = 'noopener';
    const img = document.createElement('img'); img.src = `https://img.youtube.com/vi/${encodeURIComponent(v.id)}/hqdefault.jpg`; img.alt = ''; a.prepend(img);
  });
  $('#novideo').hidden = VIDEOS.length > 0;
}
if ($('#email')) {
  if (CONTACT.email) { $('#email').textContent = ''; const a = add($('#email'), 'a', CONTACT.email); a.href = 'mailto:' + CONTACT.email; a.className = 'btn'; }
  if (CONTACT.hours) $('#hours').textContent = CONTACT.hours;
  const links = ['facebook', 'youtube', 'instagram'].filter(k => CONTACT[k].startsWith('https://'));
  if (links.length) $('#social').textContent = '';
  links.forEach(k => { const a = add($('#social'), 'a', ''); a.href = CONTACT[k]; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', k); add(a, 'i', '').className = 'fa-brands fa-' + k; });
}
if ($('#board')) {
  let cat = 'All';
  const draw = () => {
    const q = $('#nsearch').value.trim().toLowerCase();
    const list = NOTICES.filter(n => (cat === 'All' || n.category === cat) && (n.title + ' ' + n.text).toLowerCase().includes(q)).sort((a, b) => b.date.localeCompare(a.date));
    $('#board').textContent = '';
    $('#nnone').hidden = list.length > 0;
    list.forEach(n => {
      const card = add($('#board'), 'article', ''); card.className = 'card';
      add(card, 'small', n.category + ' • ' + new Date(n.date + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }));
      add(card, 'h3', n.title);
      const more = add(card, 'details', ''); more.className = 'more-n'; add(more, 'summary', 'Read More'); add(more, 'p', n.text);
      if (n.pdf) { const a = add(card, 'a', 'Download PDF'); a.href = n.pdf; a.className = 'btn'; a.download = ''; }
    });
  };
  $('#nsearch').oninput = draw;
  document.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { cat = b.dataset.n; document.querySelectorAll('[data-n]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  draw();
}
if ($('#files')) {
  let cat = 'All';
  const draw = () => {
    const q = $('#dsearch').value.trim().toLowerCase();
    const list = DOWNLOADS.filter(f => (cat === 'All' || f.category === cat) && (f.title + ' ' + f.category).toLowerCase().includes(q));
    $('#files').textContent = ''; $('#dnone').hidden = list.length > 0;
    list.forEach(f => {
      const c = add($('#files'), 'article', ''); c.className = 'card';
      add(c, 'small', f.category); add(c, 'h3', f.title);
      const view = add(c, 'button', 'Preview'); view.type = 'button'; view.className = 'btn alt';
      view.onclick = () => { $('#frame').src = f.file; $('#vopen').href = f.file; $('#viewer').showModal(); };
      c.append(' ');
      const a = add(c, 'a', 'Download'); a.href = f.file; a.download = ''; a.className = 'btn';
    });
  };
  $('#dsearch').oninput = draw;
  document.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { cat = b.dataset.d; document.querySelectorAll('[data-d]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  $('#vclose').onclick = () => $('#viewer').close();
  draw();
}
if ($('#qsearch')) $('#qsearch').oninput = e => {
  const words = e.target.value.toLowerCase().split(' ').filter(Boolean);
  let shown = 0;
  document.querySelectorAll('.faq').forEach(d => { d.hidden = !words.every(w => d.textContent.toLowerCase().includes(w)); if (!d.hidden) shown++; });
  $('#qnone').hidden = shown > 0;
};

if ($('#alog')) $('#alog').onsubmit = e => { e.preventDefault(); $('#alogmsg').textContent = 'Secure admin login is not connected yet. Use the demo dashboard below.'; };
// Loading bar for every server request
let pending = 0;
const realFetch = window.fetch.bind(window);
window.fetch = async (...args) => {
  document.documentElement.classList.toggle('loading', ++pending > 0);
  try { return await realFetch(...args); } finally { document.documentElement.classList.toggle('loading', --pending > 0); }
};
// Deep links between pages
addEventListener('DOMContentLoaded', () => {
  const p = new URLSearchParams(location.search);
  if (p.has('cat')) document.querySelectorAll('[data-d]').forEach(b => { if (b.dataset.d === p.get('cat')) b.click(); });
  if (p.get('view') === 'student' && $('#role') && !$('#rolebox').hidden) { $('#role').value = 'student'; $('#role').dispatchEvent(new Event('change')); }
  const demoNote = $('#cmode') || $('#rmode') || $('#fmode');
  if (p.get('demo') === '1' && demoNote && !demoNote.hidden) {
    const values = { name: 'Sample Student', regNo: 'DEMO-001', rollNo: '101', exam: 'Sample DCA Examination', certificateNo: 'SCC-DEMO-0001' };
    const form = $('#certform') || $('#rform') || $('#flogin');
    Object.entries(values).forEach(([k, v]) => { const input = form.elements.namedItem(k); if (input) input.value = v; });
    form.requestSubmit();
  }
});
