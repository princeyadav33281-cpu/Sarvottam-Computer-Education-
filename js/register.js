// Set REG_API to your HTTPS backend. The server must send and check the OTP, match the registration
// number with institute records, limit attempts and store only a password hash.
const REG_API = '';
const q = id => document.getElementById(id);
let requestId = '', wait = null;
const say = t => { q('gmsg').textContent = t; };
async function post(path, body) {
  const res = await fetch(REG_API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(res.status);
  return res.json();
}
const match = () => { const f = q('reg').elements; f.confirm.setCustomValidity(f.confirm.value && f.confirm.value !== f.password.value ? 'Passwords do not match.' : ''); };
q('reg').oninput = match;
q('showpw').onchange = e => q('reg').querySelectorAll('[name=password],[name=confirm]').forEach(x => x.type = e.target.checked ? 'text' : 'password');
function cooldown() {
  let n = 60; clearInterval(wait); q('resend').disabled = true;
  wait = setInterval(() => { q('resend').textContent = --n > 0 ? `Resend OTP (${n}s)` : 'Resend OTP'; if (n <= 0) { q('resend').disabled = false; clearInterval(wait); } }, 1000);
}
async function sendOtp() {
  const data = Object.fromEntries(new FormData(q('reg'))); delete data.confirm;
  say('');
  if (REG_API) {
    try { requestId = (await post('/auth/register/start', data)).requestId; }
    catch { say('Could not send the OTP. Check your details or try later.'); return; }
    q('otpinfo').textContent = 'Enter the OTP sent to the mobile number ending ' + data.mobile.slice(-4) + '.';
    q('otp').elements.otp.required = true; cooldown();
  } else {
    q('otpinfo').textContent = 'Demo: no OTP was sent. This step only shows how verification will look.';
    q('otp').elements.otp.disabled = true; q('resend').hidden = true; q('verifybtn').textContent = 'Preview confirmation';
  }
  q('reg').hidden = true; q('otp').hidden = false;
}
q('reg').onsubmit = async e => { e.preventDefault(); match(); if (!e.target.reportValidity()) return; const b = e.submitter; b.disabled = true; await sendOtp(); b.disabled = false; };
q('resend').onclick = sendOtp;
q('edit_').onclick = () => { q('otp').hidden = true; q('reg').hidden = false; say(''); };
q('otp').onsubmit = async e => {
  e.preventDefault();
  if (REG_API) {
    try { await post('/auth/register/verify', { requestId, otp: e.target.elements.otp.value }); }
    catch { say('OTP could not be verified. Check it or request a new one.'); return; }
  }
  q('reg').reset(); e.target.hidden = true; say('');
  const d = q('gdone'); d.hidden = false;
  d.textContent = (REG_API ? 'Registration successful.' : 'Demo complete. No account was created.') + ' Opening the login page in 5 seconds. ';
  const a = document.createElement('a'); a.href = 'student-login.html'; a.textContent = 'Login now'; d.append(a); d.focus();
  setTimeout(() => { location.href = 'student-login.html'; }, 5000);
};
