// Set VERIFY_API to your HTTPS endpoint. Only a reply from that server can be shown as verified.
const VERIFY_API = '';
const SAMPLE = { studentName: 'Sample Student', regNo: 'DEMO-001', course: 'DCA', duration: 'Sample duration', certificateNo: 'SCC-DEMO-0001', issueDate: 'Sample date' };
const LABELS = { studentName: 'Student name', regNo: 'Registration number', course: 'Course name', duration: 'Course duration', certificateNo: 'Certificate number', issueDate: 'Issue date' };
const byId = id => document.getElementById(id);
const clear = () => { byId('cert').hidden = true; byId('print').hidden = true; };
let latest = 0;
if (VERIFY_API) byId('cmode').hidden = true;
byId('certform').oninput = () => { latest++; clear(); byId('result').textContent = 'Press Search certificate.'; };
byId('certform').onsubmit = async e => {
  e.preventDefault(); clear();
  const q = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()]));
  const request = ++latest, say = t => { byId('result').textContent = t; };
  say('Searching...');
  let record = null, verified = false;
  if (VERIFY_API) {
    try {
      const res = await fetch(VERIFY_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(q) });
      if (!res.ok && res.status !== 404) throw new Error(res.status);
      const reply = res.ok ? await res.json() : null;
      if (reply && reply.status === 'valid') { record = reply.record; verified = true; }
    } catch { if (request === latest) say('Verification service is unavailable. This does not mean the certificate is invalid.'); return; }
  } else if (q.name.toLowerCase() === SAMPLE.studentName.toLowerCase() && q.certificateNo.toUpperCase() === SAMPLE.certificateNo && q.regNo.toUpperCase() === SAMPLE.regNo) record = SAMPLE;
  if (request !== latest) return;
  if (!record) return say(VERIFY_API ? 'No valid record matches these details.' : 'No sample record matches. Real certificates cannot be checked here yet.');
  const status = verified ? 'Verified' : 'SAMPLE DATA - NOT VERIFIED';
  say(status); byId('stamp').textContent = status; byId('stamp').className = verified ? 'ok' : 'sample';
  byId('details').textContent = '';
  Object.entries({ ...LABELS, status: 'Verification status' }).forEach(([k, label]) => {
    const dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = label; dd.textContent = k === 'status' ? status : record[k]; byId('details').append(dt, dd);
  });
  byId('cert').hidden = false; byId('print').hidden = false;
};
byId('print').onclick = () => window.print();
