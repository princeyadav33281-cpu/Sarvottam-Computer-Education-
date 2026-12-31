// Set RESET_API to your HTTPS backend. Nothing here is written to browser storage.
const RESET_API = '';
const q = id => document.getElementById(id);
let requestId = '';
const say = t => { q('fpmsg').textContent = t; };
async function post(path, body) {
  const res = await fetch(RESET_API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(res.status);
  return res.status === 204 ? null : res.json();
}
const reset = q('reset'), f = reset.elements;
const match = () => f.confirm.setCustomValidity(f.confirm.value && f.confirm.value !== f.password.value ? 'Passwords do not match.' : '');
reset.oninput = match;
q('showpw').onchange = e => [f.password, f.confirm].forEach(x => x.type = e.target.checked ? 'text' : 'password');
q('ask').onsubmit = async e => {
  e.preventDefault(); say('');
  const button = e.submitter; button.disabled = true;
  try {
    if (RESET_API) requestId = (await post('/auth/password/forgot', Object.fromEntries(new FormData(e.target)))).requestId;
    else { f.otp.disabled = true; f.otp.required = false; }
    q('rinfo').textContent = RESET_API ? 'If these details match an account, an OTP has been sent to the registered mobile number.' : 'Demo: no OTP was sent. This only shows the next step.';
    e.target.hidden = true; reset.hidden = false;
  } catch { say('Request failed. Please try again later.'); }
  button.disabled = false;
};
q('again').onclick = () => location.reload();
reset.onsubmit = async e => {
  e.preventDefault(); match(); if (!reset.reportValidity()) return;
  const button = e.submitter; button.disabled = true; say('');
  try {
    if (RESET_API) await post('/auth/password/reset', { requestId, otp: f.otp.value, password: f.password.value });
    reset.reset(); reset.hidden = true;
    say(RESET_API ? 'Password reset. You can now log in.' : 'Demo complete. No password was changed.');
  } catch { say('Password was not reset. Check the OTP or start again.'); }
  button.disabled = false;
};
