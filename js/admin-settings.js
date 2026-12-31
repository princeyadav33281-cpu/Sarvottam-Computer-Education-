const $a = id => document.getElementById(id);
const FIELDS = { logo: 'Institute logo (image path)', name: 'Website name', tagline: 'Website tagline', director: 'Director name', directorPhoto: 'Director photo (image path)', qualifications: 'Director qualifications (comma separated)', directorMessage: "Director's message (blank keeps the page text)", phone1: 'Contact number 1 (also WhatsApp)', phone2: 'Contact number 2', address: 'Institute address', facebook: 'Facebook link', youtube: 'YouTube link', instagram: 'Instagram link', blue: 'Main colour', navy: 'Heading colour', red: 'Accent colour', yellow: 'Highlight colour', banner: 'Homepage banner (image path)', admission: 'Admission status', maintenance: 'Maintenance mode', footer: 'Footer information', seoTitle: 'Homepage SEO title', seoDescription: 'Homepage SEO description' };
const CHOICES = { admission: ['open', 'closed'], maintenance: ['off', 'on'] };
const form = $a('settings');
let token = '';
function fill(values) {
  form.textContent = '';
  Object.entries(FIELDS).forEach(([key, label]) => {
    const wrap = form.appendChild(document.createElement('label')); wrap.textContent = label;
    const input = document.createElement(CHOICES[key] ? 'select' : 'input'); input.name = key;
    if (CHOICES[key]) CHOICES[key].forEach(v => input.add(new Option(v)));
    else if (['blue', 'navy', 'red', 'yellow'].includes(key)) input.type = 'color';
    else if (key.startsWith('phone')) { input.pattern = '[6-9][0-9]{9}'; input.required = true; }
    else if (['facebook', 'youtube', 'instagram'].includes(key)) { input.type = 'url'; input.pattern = 'https://.*'; }
    else if (['name', 'tagline', 'director', 'address', 'logo', 'banner', 'directorPhoto'].includes(key)) input.required = true;
    input.value = values[key] ?? DEFAULTS[key]; wrap.append(input);
  });
  const button = form.appendChild(document.createElement('button')); button.className = 'btn';
  button.textContent = SETTINGS_API ? 'Save settings' : 'Download site-config.js';
  form.hidden = false;
}
async function call(path, method, body) {
  const res = await fetch(SETTINGS_API + path, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }, body: body && JSON.stringify(body) });
  if (!res.ok) throw new Error(res.status);
  return res.status === 204 ? null : res.json();
}
const say = t => { $a('smsg').textContent = t; };
form.oninput = e => { if (e.target.type === 'color') document.documentElement.style.setProperty('--' + e.target.name, e.target.value); say(''); };
form.onsubmit = async e => {
  e.preventDefault();
  const values = Object.fromEntries(new FormData(form));
  if (SETTINGS_API) {
    try { await call('/admin/settings', 'PUT', values); say('Settings saved.'); } catch { say('Settings were not saved.'); }
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['const SITE = ' + JSON.stringify(values, null, 2) + ';\n'], { type: 'text/javascript' }));
  a.download = 'site-config.js'; a.click();
  say('Downloaded. Upload it to the js folder on GitHub to publish the changes.');
};
if (SETTINGS_API) {
  $a('smode').hidden = true; $a('slogin').hidden = false;
  $a('slogin').onsubmit = async e => {
    e.preventDefault();
    try { token = (await call('/auth/login', 'POST', Object.fromEntries(new FormData(e.target)))).token; fill(await call('/admin/settings', 'GET')); e.target.hidden = true; say(''); }
    catch { say('Login failed or you do not have permission.'); }
  };
} else fill({ ...DEFAULTS, ...SITE });
