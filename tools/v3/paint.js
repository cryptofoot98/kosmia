/* ---------- painted icons: every sign that stood for a thing becomes its small painting (a/i) ----------
   The app writes its icons as single characters. After each drawing, the characters inside the icon places are
   exchanged for the painting of the same thing: a planet, a zodiac sign, or what the button opens. */
const PLANET_PIC = {}; ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].forEach(n => { PLANET_PIC[bare(K.GLYPH[n])] = n.toLowerCase(); });
const SIGN_PIC = {}; SG.forEach((g, i) => { SIGN_PIC[bare(g)] = K.SIGN_NAMES[i].toLowerCase(); });
const ACT_PIC = [['tab:Today', 'today'], ['tab:Cosmos', 'cosmos'], ['tab:Oracle', 'oracle'], ['tab:My Journey', 'journey'], ['open:kassandra', 'kassandra'], ['push:kassandra', 'kassandra'],
 ['open:intention', 'lily'], ['open:quest', 'compass'], ['open:reflection', 'evening'], ['open:pause', 'lantern'], ['open:chart', 'wheel'], ['open:transits', 'orbit'], ['open:calendar', 'almanac'],
 ['open:lunar', 'moons'], ['open:people', 'rings'], ['push:person', 'rings'], ['push:account', 'key'], ['push:birth', 'profile'], ['push:remind', 'bell'], ['push:premium', 'gem'], ['push:info', 'scroll'],
 ['open:portrait', 'mirror'], ['open:ask', 'cards'], ['open:journal', 'journal'], ['open:event', 'star'], ['push:event', 'star'], ['nextday', 'evening'], ['push:rising', 'rising'], ['open:rising', 'rising']];
const KIND_PIC = {kassandra: 'kassandra', kanswer: 'kassandra', pause: 'lantern', quest: 'compass', intention: 'lily', reflection: 'evening', person: 'rings', people: 'rings', addperson: 'rings', invite: 'rings', invited: 'rings',
 event: 'star', star: 'star', done: 'star', lunar: 'moons', lunarw: 'moons', portrait: 'mirror', fragment: 'mirror', question: 'mirror', journal: 'journal', write: 'journal', entry: 'journal', calendar: 'almanac',
 premium: 'gem', account: 'key', remind: 'bell', info: 'scroll', transits: 'orbit', chart: 'wheel', ask: 'cards', collection: 'casket', rising: 'rising'};
const CARD_PIC = {'✶': 'star', '✦': 'star', '❋': 'feather', '☾': 'moon'};
const GENERIC = '✧✦❋◉♡✶☾☼☷◎◈☉↑';
function picFor(t, el) {
 const b = el.closest('[data-a]'), a = b ? b.dataset.a : '';
 if (a) { const m = ACT_PIC.find(x => a.startsWith(x[0])); if (m) return m[1]; }
 if (SIGN_PIC[t]) return SIGN_PIC[t];
 if (PLANET_PIC[t]) return PLANET_PIC[t];
 if (GENERIC.includes(t) && el.classList.contains('medallion')) return KIND_PIC[top().split(':')[0]] || '';
 return '';
}
function paint(root) {
 root.querySelectorAll('.tile .ico,.horo .ico,.top .g,.activity .round,.medallion,.planet i,.card-symbol,.signs i').forEach(e => {
  if (e.children.length) return; const t = bare(e.textContent); if (!t) return;
  const n = picFor(t, e); if (!n) return;
  if (e.classList.contains('medallion')) e.dataset.sign = t;
  e.innerHTML = img(n); e.classList.add('painted'); if (t === '✓') e.insertAdjacentHTML('afterend', '<em class="tick">✓</em>');
  if (e.classList.contains('medallion') && top().startsWith('star:') && t === '✧') e.classList.add('unlit');
 });
 root.querySelectorAll('.mini-card:not(.locked)').forEach(e => {   // the small cards of the collection carry their sign as loose text
  const x = e.firstChild; if (!x || x.nodeType !== 3) return; const t = bare(x.textContent), n = SIGN_PIC[t] || PLANET_PIC[t] || CARD_PIC[t]; if (!n) return;
  const s = document.createElement('span'); s.className = 'painted cardpic'; s.innerHTML = img(n); e.replaceChild(s, x);
 });
 paintMoons(root); root.querySelectorAll('#screen').forEach(dressPlace); root.querySelectorAll('.sheet').forEach(dress);
}

