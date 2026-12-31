// Applies website settings on every page. Set SETTINGS_API to read them from your backend.
const SETTINGS_API = '';
const DEFAULTS = { logo: 'images/logo.png', name: 'Sarvottam Computer Education', tagline: 'Learn Computer • Build Your Future',
  director: 'Prince Kumar', directorPhoto: 'images/director.jpg', qualifications: 'BCA, MCA (LPU), B.Lib (BNMU), STET Qualified (Computer)', directorMessage: '',
  phone1: '7255960763', phone2: '7667272010', address: 'Nehalpatti, Ward No. 07, Manikpur, Madhepura, Bihar – 852113',
  facebook: '', youtube: '', instagram: '', blue: '#0878c9', navy: '#0b2e6f', red: '#d81f2a', yellow: '#ffe21a',
  banner: 'images/banner.jpg', admission: 'open', maintenance: 'off', footer: '', seoTitle: '', seoDescription: '' };

function applySettings(s) {
  const all = q => document.querySelectorAll(q);
  const page = location.pathname.split('/').pop() || 'index.html';
  const isAdmin = page.startsWith('admin-');
  ['blue', 'navy', 'red', 'yellow'].forEach(k => { if (/^#[0-9a-f]{6}$/i.test(s[k])) document.documentElement.style.setProperty('--' + k, s[k]); });
  if (isAdmin) return;
  const swaps = new Map(['name', 'tagline', 'director', 'phone1', 'phone2', 'address'].filter(k => s[k] && s[k] !== DEFAULTS[k]).map(k => [DEFAULTS[k], s[k]]));
  if (swaps.size) {
    const find = new RegExp([...swaps.keys()].map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
    const fix = text => text.replace(find, m => swaps.get(m));
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) if (n.parentElement.tagName !== 'SCRIPT') n.nodeValue = fix(n.nodeValue);
    all('a[href^="tel:"], a[href*="wa.me"]').forEach(a => a.setAttribute('href', fix(a.getAttribute('href'))));
    all('img[alt]').forEach(i => i.alt = fix(i.alt));
    document.title = fix(document.title);
    if (s.name !== DEFAULTS.name) all('.brand').forEach(b => { const img = b.querySelector('img'); b.textContent = s.name; b.prepend(img); });
  }
  [['logo', 'logo'], ['directorPhoto', 'directorPhoto'], ['banner', 'banner']].forEach(([k]) => {
    if (s[k] && s[k] !== DEFAULTS[k]) all(`img[src="${DEFAULTS[k]}"]`).forEach(i => i.src = s[k]);
  });
  if (s.logo !== DEFAULTS.logo) all('link[rel=icon]').forEach(l => l.href = s.logo);
  if (page === 'director.html') {
    const list = document.querySelector('.profile ul'), quote = document.querySelector('main blockquote');
    if (list && s.qualifications !== DEFAULTS.qualifications) { list.textContent = ''; s.qualifications.split(',').forEach(x => list.appendChild(document.createElement('li')).textContent = x.trim()); }
    if (quote && s.directorMessage) quote.textContent = s.directorMessage;
  }
  const social = ['facebook', 'youtube', 'instagram'].filter(k => (s[k] || '').startsWith('https://'));
  all('footer .wrap.grid, #social').forEach(box => {
    if (!social.length) return;
    if (box.id === 'social') box.textContent = '';
    const p = box.appendChild(document.createElement('p'));
    social.forEach(k => { const a = p.appendChild(document.createElement('a')); a.href = s[k]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = k[0].toUpperCase() + k.slice(1) + ' '; });
  });
  const footer = document.querySelector('footer');
  if (s.footer && footer) { const p = footer.appendChild(document.createElement('p')); p.className = 'copy'; p.textContent = s.footer; }
  if (page === 'index.html') {
    if (s.seoTitle) document.title = s.seoTitle;
    if (s.seoDescription) document.querySelector('meta[name=description]').content = s.seoDescription;
  }
  const main = document.querySelector('main');
  const notice = text => { main.textContent = ''; const p = main.appendChild(document.createElement('p')); p.className = 'warn wrap'; p.textContent = text; };
  if (s.admission === 'closed') {
    all('.announce').forEach(a => a.textContent = 'Admission is currently closed.');
    all('a[href^="admission.html"]').forEach(a => { if (a.textContent === 'Admission Open') a.textContent = 'Admission Closed'; });
    if (page === 'admission.html') notice('Admission is currently closed. Call ' + s.phone1 + ' for information.');
  }
  if (s.maintenance === 'on') notice('The website is under maintenance. Please call ' + s.phone1 + '.');
}

(async () => {
  let s = { ...DEFAULTS, ...SITE };
  if (SETTINGS_API) {
    try { const res = await fetch(SETTINGS_API + '/settings'); if (res.ok) s = { ...s, ...await res.json() }; } catch {}
    Object.assign(SITE, s);
  }
  applySettings(s);
})();
