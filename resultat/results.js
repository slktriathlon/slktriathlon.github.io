// The public results page. The address decides the view: #2027-06-09, #cup, #cup-2027, #km, #rekord, #rekord-sprint or empty (latest race).
const CACHE_KEY = 'tidtagen-results-v1';
const CODE_KEY = 'tidtagen-member-code-v1';
let data = null;

const $ = id => document.getElementById(id);
function el(tag, cls, ...children) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.append(...children);
  return e;
}
function longDate(date) {
  return new Date(date + 'T12:00:00').toLocaleDateString('sv-SE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}
function shortDate(date) {
  return new Date(date + 'T12:00:00').toLocaleDateString('sv-SE', { day: 'numeric', month: 'short', year: 'numeric' });
}
function link(text, hash, on) {
  const a = el('a', 'chip' + (on ? ' on' : ''), text);
  a.href = '#' + hash;
  if (on) a.setAttribute('aria-current', 'page');
  return a;
}
// Every distance has its own colour on the whole page, see results.css. Unknown distances get a neutral one.
const DISTANCE_CLASS = { Sprint: 'sprint', Supersprint: 'supersprint', Olympisk: 'olympic' };
const distanceClass = distance => 'dist-' + (DISTANCE_CLASS[distance] || 'other');
const badge = distance => el('span', 'badge ' + distanceClass(distance), distance);
const recordHash = distance => 'rekord-' + encodeURIComponent(distance.toLowerCase());
// A cell is text or an element. rowClass(index) may give a row its own class.
function table(head, rows, rowClass = () => null) {
  const line = (tag, cells, cls) => el('tr', cls, ...cells.map(c => el(tag, null, c instanceof Node ? c : String(c))));
  return el('div', 'tblwrap', el('table', 'tbl', el('thead', null, line('th', head)), el('tbody', null, ...rows.map((r, i) => line('td', r, rowClass(i))))));
}

// ---- Views
function raceView(date) {
  const dates = raceDates(data.results), box = el('div', null, el('h2', null, longDate(date)));
  race(data.results, date).forEach(({ distance, rows }) => {
    const finished = rows.filter(r => r.place), transitions = rows.some(r => r.splits[1] || r.splits[3]);
    const podium = [1, 0, 2].filter(i => finished[i]).map(i => el('div', 'pcol p' + (i + 1),
      el('div', 'pname', finished[i].name), el('div', 'ptime', finished[i].total), el('div', 'pbar', String(finished[i].place))));
    const head = transitions ? ['Sim', 'T1', 'Cykel', 'T2', 'Löp'] : ['Sim+T1', 'Cykel+T2', 'Löp'];
    box.append(el('div', 'dhead', badge(distance)));
    if (podium.length) box.append(el('div', 'podium', ...podium));
    box.append(table(['Plac', 'Namn', 'Totalt', ...head],
      rows.map(r => [r.place || (r.status === 'DNF' ? 'DNF' : ''), r.name, r.total, ...(transitions ? r.splits : [r.splits[0], r.splits[2], r.splits[4]])])));
  });
  if (dates.length > 1) box.append(el('h2', null, 'Alla tävlingar'), el('div', 'pick', ...dates.map(d => link(shortDate(d), d, d === date))));
  return box;
}
function cupView(year) {
  const all = cupYears(data.results), box = el('div', null, el('h2', null, 'Cupställning' + (year ? ' ' + year : '')));
  if (all.length > 1) box.append(el('div', 'pick', ...all.map(y => link(String(y), 'cup-' + y, y === year))));
  const cups = CUP_DISTANCES.map(distance => ({ distance, people: standings(data.results, year, distance) })).filter(c => c.people.length);
  cups.forEach(({ distance, people }) => box.append(el('div', 'dhead', badge(distance)),
    table(['Plac', 'Namn', 'Poäng', 'Starter', 'Segrar', 'Tvåa', 'Trea'],
      people.map((p, i) => [i + 1, p.name, p.points, p.starts, p.wins, p.seconds, p.thirds]))));
  if (!cups.length) box.append(el('p', 'sub', 'Inga cupresultat ännu.'));
  box.append(el('p', 'hint', 'Sprint och Supersprint har var sin cup. Andra distanser räknas inte. Alla som startar får poäng, även den som bryter. De tre första får extra poäng.'));
  return box;
}
function championsView() {
  const box = el('div', null, el('h2', null, 'Klubbmästare'));
  championYears(data.champions).forEach(({ year, rows }) => {
    const categories = rows.some(c => c.category); // the column is left out when nobody has a class
    box.append(el('div', 'dhead', String(year)), table(['Distans', 'Namn', ...(categories ? ['Klass'] : []), 'Tid'],
      rows.map(c => [badge(c.distance), c.name, ...(categories ? [c.category] : []), c.time]), i => distanceClass(rows[i].distance)));
  });
  return box;
}
// One distance at a time, and every heading names it, so that the reader never loses track.
function recordsView(distance) {
  const box = el('div', null, el('h2', null, 'Rekord'));
  if (!distance) { box.append(el('p', 'sub', 'Inga rekord ännu.')); return box; }
  const r = records(data.results, distance), head = text => el('div', 'dhead', text + ' ', badge(distance));
  box.append(el('div', 'pick', ...recordDistances(data.results).map(d => {
    const a = link(d, recordHash(d), d === distance);
    a.classList.add(distanceClass(d));
    return a;
  })),
    el('p', 'note', 'Sim- och cykelbanan har varierat genom åren, så tiderna går inte att jämföra rakt av.'),
    head('Totalt'), table(['Plac', 'Namn', 'Totalt', 'Datum'], r.total.map((b, i) => [i + 1, b.name, b.time, shortDate(b.date)])));
  r.legs.filter(leg => leg.best.length).forEach(leg => box.append(head(leg.name),
    table(['Plac', 'Namn', 'Tid', 'Datum'], leg.best.map((b, i) => [i + 1, b.name, b.time + (b.withTransition ? ' *' : ''), shortDate(b.date)]))));
  box.append(el('p', 'hint', 'Bästa tid per person. * Växlingen ingår i tiden.'));
  return box;
}

function render() {
  if (!data) return;
  const hash = location.hash.slice(1), dates = raceDates(data.results), all = cupYears(data.results);
  const champions = (data.champions || []).length > 0; // missing in answers from an older script
  const view = /^rekord/.test(hash) ? 'records' : hash === 'km' && champions ? 'champions' : /^cup/.test(hash) ? 'cup' : 'race';
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.view === view));
  $('kmlink').hidden = !champions;
  if (!dates.length) { $('content').replaceChildren(el('p', 'sub', 'Inga resultat ännu. De visas här efter första tävlingen.')); return; }
  const year = Number(hash.slice(4)), recorded = recordDistances(data.results);
  $('content').replaceChildren(view === 'records' ? recordsView(recorded.find(d => recordHash(d) === hash) || recorded[0]) : view === 'champions' ? championsView()
    : view === 'cup' ? cupView(all.includes(year) ? year : all[0])
      : raceView(dates.includes(hash) ? hash : dates[0]));
}

// ---- Loading: show the last fetched results at once and replace them when the answer arrives
function status(text) {
  $('status').textContent = text;
  $('status').hidden = !text;
}
function stored(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
// The script checks the code and sends no results without it. This form only asks for it.
function askForCode(wrong) {
  data = null;
  try { localStorage.removeItem(CACHE_KEY); localStorage.removeItem(CODE_KEY); } catch (e) { /* nothing stored */ }
  $('nav').hidden = true;
  status('');
  const input = el('input'), button = el('button', 'primary', 'Visa resultaten'), label = el('label', null, 'Medlemskod'), message = el('p', 'wrong', wrong ? 'Koden stämmer inte. Försök igen.' : '');
  Object.assign(input, { id: 'code', type: 'text', required: true, autocomplete: 'off', autocapitalize: 'none', spellcheck: false });
  label.htmlFor = 'code';
  message.setAttribute('role', 'alert');
  const form = el('form', 'code', el('h2', null, 'För medlemmar'), el('p', null, 'Resultaten visas för klubbens medlemmar. Skriv medlemskoden, så kommer telefonen ihåg den.'),
    label, el('div', 'coderow', input, button), message, el('p', 'hint', 'Har du ingen kod? Fråga styrelsen.'));
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!input.value.trim()) return;
    button.disabled = true;
    load(input.value.trim());
  });
  $('content').replaceChildren(form);
  if (wrong) input.focus();
}
async function load(typed) {
  if (!RESULTS_URL) { status('Sidan är inte kopplad till resultatarkivet än.'); return; }
  const code = typed || stored(CODE_KEY);
  if (code && !typed) { // without a code nothing stored is shown, since the results may have been closed since then
    try { data = JSON.parse(stored(CACHE_KEY)); } catch (e) { /* no stored results */ }
    render();
  }
  if (typed) status('Hämtar resultat...');
  try {
    const request = code ? { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'results', code }) } : undefined;
    const answer = await (await fetch(RESULTS_URL, request)).json();
    if (answer.codeRequired) { askForCode(!!code); return; }
    if (!answer.ok || !Array.isArray(answer.results)) throw new Error('unexpected answer');
    data = answer;
    $('nav').hidden = false;
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(answer)); if (code) localStorage.setItem(CODE_KEY, code); } catch (e) { /* works without storage */ }
    status(answer.unreadable ? answer.unreadable + ' rader i arkivet har ett datum som inte går att läsa och visas inte.' : '');
    render();
  } catch (e) {
    status(data ? 'Kunde inte hämta nya resultat. Här visas de senast hämtade.' : 'Kunde inte hämta resultaten. ' + (typed ? 'Försök igen om en stund.' : 'Ladda om sidan om en stund.'));
    const button = document.querySelector('form.code button');
    if (button) button.disabled = false;
  }
}
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
load();
