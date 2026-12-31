const TEXT = {
  en: ['asdf jkl; sad lad ask fall flask salad dad has a glass flag shall', 'Practice every day to build speed. Keep your fingers on the home row and your eyes on the screen.', 'On 15 March 2026, the office received 48 files (12 urgent). "Accuracy first," said the trainer; speed will follow with regular practice.'],
  hi: ['कल जल घर चल नल फल मन तन धन वन रथ पर कर भर डर', 'रोज़ अभ्यास करने से टाइपिंग की गति बढ़ती है। अपनी आँखें स्क्रीन पर रखें।', 'कंप्यूटर शिक्षा आज के समय की आवश्यकता है। विद्यार्थी नियमित अभ्यास, धैर्य और एकाग्रता से शुद्धता तथा गति दोनों में सुधार कर सकते हैं।']
};
const CODES = ['KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight', 'KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote', 'KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash'].map(r => r.split(' '));
const EN = [['qwertyuiop[]', "asdfghjkl;'", 'zxcvbnm,./'], ['QWERTYUIOP{}', 'ASDFGHJKL:"', 'ZXCVBNM<>?']];
const HI = [['ौैाीूबहगदजड़', 'ोे्िुपरकतचट', 'ॆंमनवलस,.य'], ['औऐआईऊभङघधझढञ', 'ओएअइउफऱखथछठ', 'ऎँणऩऴळशष।य़']];
const t = id => document.getElementById(id);
const make = (parent, tag, text) => { const n = document.createElement(tag); n.textContent = text; parent.append(n); return n; };
let target = '', started = 0, timer = null, done = false;
const layout = () => t('lang').value === 'en' ? EN : HI;
function keyboard() {
  const kb = t('kb'), map = layout(); kb.textContent = '';
  CODES.forEach((row, r) => { const line = make(kb, 'div', ''); row.forEach((code, i) => { const k = make(line, 'span', ''); k.dataset.code = code; k.dataset.n = map[0][r][i] || ''; k.dataset.s = map[1][r][i] || ''; make(k, 'small', k.dataset.s); make(k, 'b', k.dataset.n); }); });
  const last = make(kb, 'div', ''), shift = make(last, 'span', 'Shift'), space = make(last, 'span', 'Space');
  shift.dataset.code = 'Shift'; space.dataset.code = 'Space'; space.className = 'space';
}
function passage() {
  const typed = t('typed').value.normalize(), box = t('passage'), from = Math.floor(typed.length / 120) * 120;
  box.textContent = '';
  for (let i = from; i < from + 240 && i < target.length; i++) {
    const s = make(box, 'span', target[i]);
    if (i < typed.length) s.className = typed[i] === target[i] ? 'right' : 'wrong'; else if (i === typed.length) s.className = 'now';
  }
  const next = target[typed.length];
  t('kb').querySelectorAll('span').forEach(k => k.classList.toggle('next', next === ' ' ? k.dataset.code === 'Space' : k.dataset.n === next || k.dataset.s === next || (k.dataset.code === 'Shift' && layout()[1].join('').includes(next))));
}
function stats() {
  const typed = t('typed').value.normalize(), secs = started ? (Date.now() - started) / 1000 : 0, mins = +t('mins').value;
  const used = mins ? Math.min(secs, mins * 60) : secs;
  let right = 0; for (let i = 0; i < typed.length; i++) if (typed[i] === target[i]) right++;
  const wpm = used >= 1 ? Math.round(right / 5 / (used / 60)) : 0, acc = typed.length ? Math.round(right / typed.length * 100) : 100, errors = typed.length - right;
  const shown = Math.floor(mins ? mins * 60 - used : used);
  t('clock').textContent = (mins ? 'Time left ' : 'Time ') + Math.floor(shown / 60) + ':' + String(shown % 60).padStart(2, '0');
  t('wpm').textContent = 'WPM ' + wpm; t('acc').textContent = 'Accuracy ' + acc + '%'; t('err').textContent = 'Errors ' + errors;
  t('prog').value = mins ? used / (mins * 60) * 100 : typed.length % target.length / target.length * 100;
  if (mins && started && secs >= mins * 60 && !done) finish();
  return { wpm, acc, errors, used, chars: typed.length };
}
function finish() {
  if (!started || done) return;
  done = true; clearInterval(timer); t('typed').readOnly = true;
  const r = stats(), box = t('final'); box.textContent = ''; box.hidden = false;
  make(box, 'h2', 'Final result (practice, not a certificate)');
  [`Speed: ${r.wpm} WPM`, `Accuracy: ${r.acc}%`, `Errors: ${r.errors}`, `Characters typed: ${r.chars}`, `Time used: ${Math.floor(r.used / 60)} min ${Math.floor(r.used % 60)} sec`].forEach(x => make(box, 'p', x));
  box.focus();
}
function reset() {
  clearInterval(timer); started = 0; done = false;
  const line = TEXT[t('lang').value][+t('level').value].normalize();
  target = Array(Math.ceil(12000 / line.length)).fill(line).join(' ');
  t('typed').value = ''; t('typed').readOnly = false; t('typed').lang = t('lang').value; t('final').hidden = true;
  keyboard(); passage(); stats();
}
t('typed').oninput = () => { if (done) return; if (!started) { started = Date.now(); timer = setInterval(stats, 500); } passage(); stats(); };
t('typed').onpaste = t('typed').ondrop = e => e.preventDefault();
const press = (e, on) => { const code = e.code.startsWith('Shift') ? 'Shift' : e.code; t('kb').querySelectorAll('span').forEach(k => { if (k.dataset.code === code) k.classList.toggle('down', on); }); };
t('typed').onkeydown = e => press(e, true);
t('typed').onkeyup = e => press(e, false);
['lang', 'level', 'mins'].forEach(id => t(id).onchange = reset);
t('restart').onclick = reset;
t('stop').onclick = finish;
reset();
