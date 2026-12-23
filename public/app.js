const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
let me, rows = [];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const dmy = d => d.split('-').reverse().join('-');

async function api(url, method = 'GET', body) {
  const res = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body) });
  const data = await res.json();
  if (res.status === 401 && url !== '/api/login') show(false);
  if (!res.ok) throw new Error(data.error);
  return data;
}
const show = inside => { $('#app').classList.toggle('hidden', !inside); $('#login').classList.toggle('hidden', inside); };
const say = (el, text, ok) => { el.textContent = text; el.classList.toggle('ok', !!ok); };

async function start() {
  try { me = await api('/api/me'); } catch { return show(false); }
  show(true);
  $('#who').textContent = `${me.doctor || me.username} (${me.role})`;
  $$('.staff').forEach(e => e.classList.toggle('hidden', me.role === 'doctor'));
  $$('.admin').forEach(e => e.classList.toggle('hidden', me.role !== 'admin'));
  $('#book [name=doctor]').innerHTML = me.doctors.map(d => `<option>${esc(d.name)}</option>`).join('');
  $('#pass [name=username]').innerHTML = me.users.map(u => `<option>${esc(u.username)}</option>`).join('');
  $('#book [name=visitDate]').min = me.today;
  $('#book [name=visitDate]').value ||= me.today;
  $('#from').value ||= me.today;
  $('#to').value ||= me.today;
  await refresh();
}

async function refresh() {
  const [stats, list] = await Promise.all([api('/api/stats'), api(`/api/appointments?from=${$('#from').value}&to=${$('#to').value}`)]);
  rows = list;
  $('#cards').innerHTML = [['Calls booked today', stats.callsToday], ["Today's patients", stats.today], ['Waiting today', stats.waiting], ['Last 30 days', stats.month]]
    .map(([label, n]) => `<div class="box">${label}<strong>${n}</strong></div>`).join('');
  const max = Math.max(1, ...stats.daily.map(d => d.count));
  $('#chart').innerHTML = stats.daily.map(d => `<div style="height:${d.count / max * 100}%" title="${dmy(d.date)}: ${d.count}"></div>`).join('');
  $('.axis')?.remove();
  $('#chart').insertAdjacentHTML('afterend', `<p class="axis"><span>${dmy(stats.daily[0].date)}</span><span>Highest day: ${max}</span><span>${dmy(stats.daily.at(-1).date)}</span></p>`);
  draw();
}

function draw() {
  const q = $('#search').value.toLowerCase();
  $('#rows').innerHTML = rows.filter(a => (a.name + a.mobile).toLowerCase().includes(q)).map(a => `<tr>
    <td>${esc(a.name)}</td><td>${esc(a.age)}</td><td><a href="tel:+91${esc(a.mobile)}">${esc(a.mobile)}</a></td><td>${esc(a.doctor)}</td>
    <td>${esc(dmy(a.visitDate))}</td><td>${esc(a.time)}</td>
    <td><select data-id="${a.id}" aria-label="Status">${me.statuses.map(s => `<option ${s === a.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('')
    || '<tr><td colspan="7">No patients found</td></tr>';
}

function onSubmit(id, url, done, okText) {
  $(id).addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.target, msg = form.querySelector('.err') || form.nextElementSibling;
    try {
      await api(url, 'POST', Object.fromEntries(new FormData(form)));
      form.reset(); say(msg, okText, true); await done();
    } catch (err) { say(msg, err.message); }
  });
}
onSubmit('#login', '/api/login', start, '');
onSubmit('#book', '/api/appointments', start, 'Appointment saved');
onSubmit('#doc', '/api/doctors', start, 'Doctor added');
onSubmit('#pass', '/api/password', start, 'Password changed');

$('#logout').onclick = async () => { await api('/api/logout', 'POST'); location.reload(); };
$('#from').onchange = $('#to').onchange = refresh;
$('#todayBtn').onclick = () => { $('#from').value = $('#to').value = me.today; refresh(); };
$('#monthBtn').onclick = () => {
  const d = new Date(me.today); d.setUTCDate(d.getUTCDate() - 29);
  $('#from').value = d.toISOString().slice(0, 10); $('#to').value = me.today; refresh();
};
$('#search').oninput = draw;
$('#rows').onchange = async e => {
  try { await api('/api/appointments/' + e.target.dataset.id, 'PATCH', { status: e.target.value }); }
  catch (err) { alert(err.message); }
  refresh();
};
$('#export').onclick = () => { location.href = `/api/export?from=${$('#from').value}&to=${$('#to').value}`; };
$('#file').onchange = async e => {
  const res = await fetch('/api/import', { method: 'POST', body: e.target.files[0] });
  const data = await res.json();
  say($('#importMsg'), res.ok ? `Added ${data.added}, skipped ${data.skipped.length}\n${data.skipped.join('\n')}` : data.error, res.ok);
  e.target.value = '';
  refresh();
};
start();
