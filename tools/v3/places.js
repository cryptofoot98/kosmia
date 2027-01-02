/* ---------- the four places: a small scene, the words, and compact plates ---------- */
const art = (n, c) => { const i = new Image(); i.src = `a/v/${n}.webp`; i.alt = ''; i.draggable = false; i.className = c; i.setAttribute('aria-hidden', 'true'); return i; };
const box = (c, ...kids) => { const d = document.createElement('div'); d.className = c; d.append(...kids); return d; };
/* rows that follow one another become a cabinet of plates; an odd one at the end takes the whole width */
function cabinet(root) {
 const rows = [...root.querySelectorAll(':scope > .activity')].filter(a => a.querySelector('.painted')); if (rows.length < 2) return;
 const c = box('cabinet'); rows[0].before(c); c.append(...rows); if (rows.length % 2) rows[rows.length - 1].classList.add('wide');
}
/* the real Moon of a phase, painted: the drawn lit part becomes a window onto the painted Moon */
let moonN = 0;
function paintMoons(root) {
 root.querySelectorAll('svg.moonsvg').forEach(s => {
  const p = s.querySelector('path'), c = s.querySelector('circle'); if (!p || !c || s.querySelector('image')) return; const NS = 'http://www.w3.org/2000/svg', id = 'mn' + (++moonN), r = +c.getAttribute('r'), x = +c.getAttribute('cx'), y = +c.getAttribute('cy');
  const cp = document.createElementNS(NS, 'clipPath'), q = p.cloneNode(); cp.id = id; cp.append(q); const pic = (o, clip) => { const i = document.createElementNS(NS, 'image'); i.setAttribute('href', 'a/s/moon.webp'); i.setAttribute('x', x - r); i.setAttribute('y', y - r); i.setAttribute('width', r * 2); i.setAttribute('height', r * 2); i.setAttribute('opacity', o); if (clip) i.setAttribute('clip-path', `url(#${id})`); return i; };
  p.remove(); s.append(cp, pic(.2), pic(1, true)); s.classList.add('real');
 });
}
function dressPlace(sc) {
 const tab = sc.dataset.tab, hero = sc.querySelector('section'), body = sc.querySelector('.body'); if (!hero || hero.querySelector('.scene,.dial')) return;
 if (tab === 'Today') hero.prepend(art(S.phase === 'evening' ? 'lantern' : 'day', 'scene'));
 if (tab === 'Oracle') hero.prepend(art('oracle', 'scene'));
 if (tab === 'Cosmos') { hero.querySelector('.wheel').prepend(art('ring', 'dial')); hero.classList.add('has'); }
 cabinet(body);
 body.querySelectorAll('.lights span').forEach(s => { const i = K.SIGN_NAMES.indexOf(s.textContent.replace('?', '').trim()); if (i >= 0) s.insertAdjacentHTML('beforebegin', `<em class="sg">${signPic(i)}</em>`); });
}
