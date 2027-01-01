/* ---------- the home: one living landscape, and everything opens from it ---------- */
const PLACES = {Today: today, Cosmos: cosmos, Oracle: oracle, 'My Journey': journey};
function greeting() { const h = now().getHours(), n = S.profile && S.profile.name ? String(S.profile.name).trim().split(/\s+/)[0] : ''; return (h >= 5 && h < 12 ? 'Good morning' : h >= 12 && h < 18 ? 'Good afternoon' : 'Good evening') + (n ? ',<br>' + esc(n) : ''); }
function home(away, back) {
 const d = TD(), D = day(), p = P(), open = !!d.reveal, m = K.moon(now()), pi = phaseIdx(m.ang), c = chart();
 const tile = (n, i, sub) => `<button class="glass tile" data-a="tab:${n}"><span class="ico">${i}</span><b>${n}</b><small>${sub}</small></button>`;
 return `<div class="home${away ? ' away' : ''}${back ? ' returned' : ''}">
 <header class="top"><div class="brand">KOSMIA</div><div class="tools"><button data-a="open:kassandra" aria-label="Ask Kassandra" class="glass g">◉</button><button data-a="open:profile" aria-label="Your profile: account, details, reminder and subscription" class="glass prof"><svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><circle cx="12" cy="8.6" r="3.7"/><path d="M4.8 20.2c.9-3.9 3.7-5.9 7.2-5.9s6.3 2 7.2 5.9"/></svg></button></div></header>
 <div class="hello"><div class="eyebrow">${say(now())}</div><h1>${greeting()}</h1></div>
 <button class="glass mooncard" data-a="open:moonphase:${pi}" aria-label="The Moon now: ${m.name} in ${sgn(m.sign)}, ${Math.round(m.ill * 100)} percent lit">${moonSvg(m.ang || 1, 26)}<small>The Moon</small><span><b>${m.name}</b><i>in ${sgn(m.sign)} · ${Math.round(m.ill * 100)}% lit</i></span></button>
 <div class="lower"${away ? ' inert' : ''}>
 <div class="duo"><button class="glass daycard" data-a="reveal" aria-label="${open ? 'Read today’s guidance' : 'Turn today’s card'}"><div class="cardflip ${open ? 'open' : ''}"><div class="flipper"><div class="cardface back"><span class="card-symbol">✷</span><small>KOSMIA</small></div><div class="cardface front"><span class="card-symbol">${D.glyph}</span><small>${esc(p.word)}</small></div></div></div>
 <span class="copy"><span class="eyebrow">${open ? 'Your theme today' : 'Your card for today'}</span><strong${V.revealWait ? ' role="status"' : ''}>${open ? esc(p.title) : V.revealWait ? 'Kosmia is writing your day…' : 'What will today reveal?'}</strong><span class="text-action">${open ? 'Read guidance ›' : V.revealWait ? 'A few seconds' : 'Tap to turn the card'}</span></span></button>
 <button class="glass horo" data-a="horoscope" aria-label="Horoscope${c ? ' for ' + sgn(pl('Sun').sign) : ''}"><span class="ico">${c ? SG[pl('Sun').sign] : '✶'}</span><b>Horoscope</b><small>${c ? sgn(pl('Sun').sign) + ' · today' : 'Your sign'}</small></button></div>
 <nav class="dock" aria-label="Kosmia">${tile('Today', '☉', open ? 'Card turned' : 'Your day')}${tile('Cosmos', '◎', c ? sgn(pl('Sun').sign) : 'Your sky')}${tile('Oracle', '◈', S.daily[ymd()] ? 'Card chosen' : 'Choose a card')}${tile('My Journey', '✧', lit() + ' of ' + ALL + ' stars')}</nav></div></div>`;
}
function render() {
 const tab = PLACES[S.tab] ? S.tab : '', sc = app.querySelector('#screen'), same = !!sc && sc.dataset.tab === tab, keep = same ? sc.scrollTop : 0;
 app.innerHTML = home(!!tab, !!sc && !tab) + (tab ? `<div class="place"><section class="screen panel${same ? '' : ' rise'}" id="screen" data-tab="${tab}" role="dialog" aria-label="${tab}"><div class="handle"></div><button class="close" data-a="home" aria-label="Close ${tab}">×</button>${PLACES[tab]()}</section></div>` : '');
 if (keep) app.querySelector('#screen').scrollTop = keep;
 if (tab === 'My Journey') V.newStars = [];
 if (stack.length) drawSheet(true);
 if (!tab || tab === 'Today') ensureDay();
}
/* a tap on the landscape beside an open place closes it */
app.addEventListener('click', e => { if (e.target.classList && e.target.classList.contains('place')) ACT.home(); });
