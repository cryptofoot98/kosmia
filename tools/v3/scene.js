/* Kosmia — the living landscape behind the home screen.
   A painted sky that follows the hour, the sun and the moon on their arcs, drifting clouds, the painted land relit for
   day, golden hour and night, water that moves and carries the light, and trees that sway a little.
   The land is fitted to the width and stands on the bottom edge; whatever height is left above it is sky.
   Drawn on the graphics chip (WebGL); where that is not to be had, the same scene is drawn on a plain canvas. */
(function () {
'use strict';
const cv = document.getElementById('scene'); if (!cv) return;
const frame = cv.parentElement, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let gl = null;
try { const g = /[?&]plain\b/.test(location.search) ? null : document.createElement('canvas').getContext('webgl');   // asked of a spare canvas first: a canvas keeps the first kind of drawing it is given
 if (g && g.getShaderPrecisionFormat(g.FRAGMENT_SHADER, g.HIGH_FLOAT).precision > 0) gl = cv.getContext('webgl', {alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power'}); } catch (e) {}
const cx = gl ? null : cv.getContext('2d');
const PW = 1024, PH = 1536, HOR = 0.338, WBOT = 0.55;   // the land painting, its sea horizon and the foot of its water, from the top
const SPAN = 0.97;                                       // how much of the painting's width is shown
const RISE = 6, SET = 18;                                // the sun's hours as painted; sun.js fits the reader's real sunrise and sunset to them. The moon keeps the night
const A = 'a/s/';
const FILES = {dawn: 'sky-dawn', day: 'sky-day', gold: 'sky-gold', night: 'sky-night', lday: 'land-day', lgold: 'land-gold', lnight: 'land-night', glow: 'land-lights', water: 'water', moon: 'moon', sun: 'sun', c1: 'cloud-1', c2: 'cloud-2', c3: 'cloud-3', c4: 'cloud-4', c5: 'cloud-5', c6: 'cloud-6'};
const IM = {};
const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = k => k * k * (3 - 2 * k);
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const rnd = (() => { let s = 20270101; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 >>> 0) / 4294967296); })();
/* trees that move: a rectangle of the painting each (left, right, top, foot), how far its top goes, and its own rhythm */
const SWAY = [[.02, .27, .085, .42, 2.3, 0], [.745, 1, .4, .68, 1.5, 1.9], [0, .1, .35, .5, 1, 3.4], [0, .21, .55, .9, 1.3, 5]];
const CLOUD = [['c3', .10, .30, .62, 3.4], ['c2', .62, .16, .5, 2.2], ['c1', .38, .52, .34, 4.6], ['c6', .86, .44, .42, 3.0], ['c5', .05, .66, .26, 5.4], ['c4', .7, .7, .22, 6.2]];

/* ---------- the hour ---------- */
let fixed = null, lapse = 0, lapse0 = 0;
try { const q = new URLSearchParams(location.search); if (q.has('hour')) fixed = +q.get('hour'); if (q.has('lapse')) { lapse = +q.get('lapse') || 60; lapse0 = q.has('from') ? +q.get('from') : 5; } } catch (e) {}
/* the app's own clock, so the landscape and the words agree */
const when = () => { try { if (window.KV && KV.now) return KV.now(); } catch (e) {} return new Date(); };
function hour(ms) {
 if (lapse) return (lapse0 + (ms / 1000) * 24 / lapse) % 24;
 if (fixed != null && isFinite(fixed)) return ((fixed % 24) + 24) % 24;
 const d = when(); return window.KSun ? KSun.hour(d) : d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
}
/* between which two pictures the hour lies, and how far */
function between(keys, h) {
 for (let i = 0; i < keys.length; i++) {
  const a = keys[i], b = keys[(i + 1) % keys.length]; let t0 = a[0], t1 = b[0], x = h;
  if (t1 < t0) { t1 += 24; if (x < t0) x += 24; }
  if (x >= t0 && x <= t1) return [a[1], b[1], t1 === t0 ? 0 : sm((x - t0) / (t1 - t0))];
 }
 return [keys[0][1], keys[0][1], 0];
}
const SKY = [[RISE - 1.3, 'night'], [RISE - .2, 'dawn'], [RISE + .9, 'dawn'], [RISE + 3.4, 'day'], [SET - 2.6, 'day'], [SET - .35, 'gold'], [SET + .45, 'dawn'], [SET + 1.3, 'night']];
const LAND = [[RISE - 1.1, 'lnight'], [RISE + .25, 'lgold'], [RISE + 1, 'lgold'], [RISE + 4, 'lday'], [SET - 4, 'lday'], [SET - .3, 'lgold'], [SET + 1.2, 'lnight']];
const TINT = {lday: [255, 250, 240, 1], lgold: [255, 208, 170, .96], lnight: [104, 122, 164, .62]};
/* the light itself, by the hour: how it colours what it falls on, its own colour, the strength of its glow and of its rays */
const LIGHT = [[RISE - 1.2, [1, 1, 1], [255, 190, 130], 0, 0], [RISE, [1.06, .99, .93], [255, 192, 132], .5, .4], [RISE + 1.5, [1.15, 1.07, .9], [255, 214, 138], .62, .95], [RISE + 3.5, [1.13, 1.09, .93], [255, 224, 152], .55, .9],
 [RISE + 6.5, [1.06, 1.07, 1.04], [255, 242, 210], .36, .5], [SET - 3.2, [1.1, 1.06, .95], [255, 224, 164], .44, .6], [SET - 1.1, [1.19, 1.02, .8], [255, 188, 108], .68, 1], [SET - .1, [1.08, .94, .88], [255, 158, 112], .6, .55], [SET + .8, [1, .98, 1], [255, 150, 110], .06, 0], [SET + 1.2, [1, 1, 1], [255, 190, 130], 0, 0]];
/* the tint of the windows' glass at each hour: its top and its foot */
const GLASS = [[0, [20, 38, 74], [40, 46, 92]], [RISE - 1.6, [24, 40, 78], [48, 48, 92]], [RISE, [54, 58, 106], [110, 80, 112]], [RISE + 2.5, [42, 74, 116], [94, 88, 120]], [RISE + 6, [38, 78, 118], [70, 92, 118]], [SET - 3.4, [40, 72, 116], [84, 86, 122]], [SET - 1, [52, 58, 108], [112, 76, 108]], [SET, [50, 48, 100], [108, 66, 106]], [SET + 1, [36, 42, 84], [72, 58, 98]], [SET + 2.4, [20, 38, 74], [40, 46, 92]], [24, [20, 38, 74], [40, 46, 92]]];
function glassAt(h) { h = ((h % 24) + 24) % 24; let i = 0; while (i < GLASS.length - 2 && GLASS[i + 1][0] <= h) i++; const a = GLASS[i], b = GLASS[i + 1], k = clamp((h - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2].map(j => a[j].map((v, n) => Math.round(lerp(v, b[j][n], k))).join(' ')); }
function lightAt(h) {
 if (h <= LIGHT[0][0] || h >= LIGHT[LIGHT.length - 1][0]) return LIGHT[0]; let i = 0; while (LIGHT[i + 1][0] < h) i++;
 const a = LIGHT[i], b = LIGHT[i + 1], k = sm((h - a[0]) / (b[0] - a[0])); return [h, a[1].map((v, j) => lerp(v, b[1][j], k)), a[2].map((v, j) => lerp(v, b[2][j], k)), lerp(a[3], b[3], k), lerp(a[4], b[4], k)];
}
const weight = (m, n) => (m[0] === n ? 1 - m[2] : 0) + (m[1] === n ? m[2] : 0);

/* ---------- geometry ---------- */
let W = 0, H = 0, D = 1, G = null, L = null, lastLit = -1, phase = 135, moonC = mk(128, 128);
const clouds = [];
function layout() {
 const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return;
 D = Math.min(window.devicePixelRatio || 1, 2); W = Math.round(r.width * D); H = Math.round(r.height * D);
 if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H;
 const s = Math.max(W / (SPAN * PW), H * .44 / (PH * (1 - HOR))), lw = PW * s, lh = PH * s, ly = H - lh, yh = ly + HOR * lh, bottom = yh + .05 * lh, side = Math.max(W, bottom);
 G = {s, lx: (W - lw) / 2, ly, lw, lh, yh, sky: [(W - side) / 2, bottom - side, side], peak: yh * .58};
 const old = clouds.splice(0);
 CLOUD.forEach(([n, x, y, size, speed], i) => { const im = IM[n]; if (!im) return; const w = size * W * 1.25 * Math.min(1, Math.max(.62, G.yh / (370 * D))), h = w * im.height / im.width; clouds.push({n, im, w, h, x: old[i] && old[i].n === n ? old[i].x : x * (W + w) - w, y: Math.max(y, ((126 + 7 * (i % 3)) * D + h * .5) / (G.yh * .92)), v: speed * D * .55}); });
 if (gl) gl.viewport(0, 0, W, H); else layout2d();
 lastLit = -1;
}
/* the light of the hour: worked out when the minute changes, not on every frame */
function relight(h) {
 const sk = between(SKY, h), ld = between(LAND, h), night = weight(ld, 'lnight'), ta = TINT[ld[0]], tb = TINT[ld[1]];
 L = {sk, ld, night, gold: weight(ld, 'lgold'), stars: weight(sk, 'night'), tint: ta.map((v, i) => lerp(v, tb[i], ld[2])), top: lerp(.6, .22, weight(sk, 'night')), li: lightAt(h), h};
 frame.classList.toggle('dusk', night > .4); { const g = glassAt(h); frame.style.setProperty('--ga', g[0]); frame.style.setProperty('--gb', g[1]); }
 paintMoon(); if (gl) glMoon(); else relight2d();
}
/* the painted full moon, lit as tonight's real Moon is lit */
function paintMoon() {
 try { if (window.KosmiaSky) phase = window.KosmiaSky.moon(when()).ang; } catch (e) {}
 if (!IM.moon) return; const q = moonC.getContext('2d'), n = moonC.width, c = n / 2, r = n / 2 - 1, w = phase < 180, k = Math.cos(phase * Math.PI / 180), rx = Math.max(Math.abs(k) * r, .01), inner = w ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
 q.globalAlpha = 1; q.clearRect(0, 0, n, n); q.globalAlpha = .14; q.drawImage(IM.moon, 0, 0, n, n); q.globalAlpha = 1; q.save();
 q.clip(new Path2D(`M${c},${c - r} A${r},${r} 0 0 ${w ? 1 : 0} ${c},${c + r} A${rx},${r} 0 0 ${inner} ${c},${c - r}Z`)); q.drawImage(IM.moon, 0, 0, n, n); q.restore();
}
const lit = () => (1 - Math.cos(phase * Math.PI / 180)) / 2;
/* where the sun and the moon stand */
function bodies(h) {
 const u = (h - RISE) / (SET - RISE), n0 = SET + .3, n1 = RISE + 24 - .3, hh = h < RISE + 1 ? h + 24 : h, v = (hh - n0) / (n1 - n0), o = {};
 const at = (k, xr, xs, pk) => ({x: G.lx + G.lw * lerp(xr, xs, k > 0 ? Math.sqrt(k) : k), y: G.yh - (G.yh - pk) * Math.sin(Math.PI * k) + 10 * D * (k < 0 || k > 1 ? 1 : 0), alt: Math.sin(Math.PI * clamp(k, 0, 1))});
 if (u > -.07 && u < 1.07) o.sun = at(u, .80, .44, G.peak);
 if (v > -.05 && v < 1.05) o.moon = at(v, .78, .42, G.peak * .94);
 if (o.sun) { const low = 1 - o.sun.alt; o.sun.low = low; o.sun.up = o.sun.y < G.yh + 4 * D; o.sun.I = o.sun.up ? .5 + .5 * Math.pow(low, 1.2) : 0; o.sun.rgb = L.li[2]; }
 if (o.moon) { o.moon.up = o.moon.y < G.yh + 4 * D; o.moon.I = o.moon.up ? (.5 + .4 * lit()) * clamp(L.night * 1.5, 0, 1) : 0; o.moon.a = clamp(L.night * 1.6 + .35, 0, 1); }
 return o;
}
function drift(dt) { if (!RM) clouds.forEach(o => { o.x += o.v * dt; if (o.x > W + 4) o.x = -o.w - 4; }); }

/* ================= on the graphics chip ================= */
let PR = null, TX = {}, quad = null;
const VS = 'attribute vec2 p;uniform vec4 r;uniform vec2 res;varying vec2 q;varying vec2 px;void main(){q=p;px=r.xy+p*r.zw;gl_Position=vec4(px.x/res.x*2.0-1.0,1.0-px.y/res.y*2.0,0.0,1.0);}';
const FS_SKY = `precision highp float;uniform sampler2D a,b;uniform float k,top,stars,t,yh,d;uniform vec3 sky;varying vec2 px;
float h1(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 uv=(px-sky.xy)/sky.z;vec3 c=mix(texture2D(a,uv).rgb,texture2D(b,uv).rgb,k);
 float g=clamp(px.y/min(yh,250.0*d),0.0,1.0),z=g<.55?mix(top,top*.42,g/.55):mix(top*.42,0.0,(g-.55)/.45);c=mix(c,vec3(.078,.157,.243),z);
 if(stars>.02&&px.y<yh){vec2 s=px/(30.0*d),cell=floor(s),f=fract(s);float r=h1(cell);
  if(r>.62){vec2 o=vec2(h1(cell+3.1),h1(cell+7.7))*.7+.15;float dist=length((f-o)*30.0),tw=.3+.7*(.5+.5*sin(t*(.6+1.8*h1(cell+1.3))+r*40.0));
   c+=vec3(.96,.92,.82)*(1.0-smoothstep(0.0,.6+.85*h1(cell+5.5),dist))*tw*stars*(1.0-smoothstep(yh*.72,yh,px.y));}}
 gl_FragColor=vec4(c,1.0);}`;
/* light laid over the finished picture, twice: first it colours and lifts what it falls on, then the glow and the rays of its source */
const FS_LIGHT = `precision highp float;uniform vec3 g,lc;uniform vec4 l;uniform float d,t,mode,mo,yh;varying vec2 px;
float h1(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 v=(px-l.xy)/d;float r=length(v),n=(h1(px)-.5)/255.0;
 if(mode<.5){float up=clamp(1.0-px.y/yh,0.0,1.0);vec3 k=mix(g,vec3(1.03,1.03,1.06)*max(g.g,1.0),min(1.0,up*1.3)*.85)+lc*l.z*(smoothstep(-60.0,200.0,v.y)*.34*exp(-r/330.0)+.05*exp(-r/120.0));gl_FragColor=vec4(clamp(k*.5,0.0,1.0)+n,1.0);return;}
 float a=atan(v.y,v.x),q=t*mo,b=(.5+.5*sin(a*7.0+1.3*sin(a*3.0+q*.05)+q*.07))*(.5+.5*sin(a*16.0-q*.05+sin(a*5.0)))+.55*pow(.5+.5*sin(a*27.0+q*.04),3.0)*(.5+.5*sin(a*4.0+q*.03));
 float ray=b*exp(-r/240.0)*smoothstep(26.0,70.0,r),glow=.34*exp(-r/46.0)+.13*exp(-r/190.0);
 gl_FragColor=vec4(lc*(glow*l.z+ray*l.w*.44)+n,1.0);}`;
const FS_SPRITE = 'precision mediump float;uniform sampler2D a;uniform vec4 tint;varying vec2 q;void main(){gl_FragColor=texture2D(a,q)*tint;}';
const FS_LAND = `precision highp float;uniform sampler2D a,b,glow,wat;uniform float k,night,t,hor,bot,pxu,mo;uniform vec4 sun,moon;uniform vec3 sunc,moonc;uniform vec4 tr[4];uniform vec2 tw[4];varying vec2 q;
float tree(vec2 u,vec4 r,vec2 w){float f=smoothstep(r.x,r.x+.035,u.x)*(1.0-smoothstep(r.y-.035,r.y,u.x))*pow(clamp((r.w-u.y)/(r.w-r.z),0.0,1.0),1.5)*smoothstep(r.z-.03,r.z,u.y);
 return f*w.x*(sin(t*.8+w.y)+.35*sin(t*2.1+w.y*2.3)+.22*sin(t*1.7+u.y*38.0+w.y));}
float h1(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
float path(vec2 u,float d,vec4 l){if(l.z<.01)return 0.0;float dx=(u.x-l.x)/((5.0+46.0*d)*pxu),band=exp(-dx*dx*1.5);
 float row=floor(pow(d,.62)*46.0),fy=fract(pow(d,.62)*46.0),gx=u.x/((5.0+20.0*d)*pxu)+h1(vec2(row,3.0))*9.0+t*.12*(h1(vec2(row,5.0))-.5);
 float r=h1(vec2(floor(gx),row)),fx=fract(gx),tw=.5+.5*sin(t*(.9+2.6*r)+r*50.0);
 float dash=step(.5,r)*smoothstep(0.0,.25,fx)*(1.0-smoothstep(.75,1.0,fx))*smoothstep(.08,.3,fy)*(1.0-smoothstep(.42,.7,fy));
 return l.z*(band*dash*tw*tw*(1.0-.4*d)*1.25+exp(-dx*dx*.3)*.06);}
void main(){vec2 u=q;float dx=0.0;if(mo>.5){for(int i=0;i<4;i++)dx+=tree(u,tr[i],tw[i]);}
 float w=texture2D(wat,u).a,d=clamp((u.y-hor)/(bot-hor),0.0,1.0);
 float wx=mo*w*(.25+2.5*d)*(sin(34.0/(d+.16)-t*1.15)+.5*sin(81.0/(d+.1)+t*.8));
 wx*=texture2D(wat,u+vec2(wx*pxu,0.0)).a;vec2 v=u+vec2((wx-dx)*pxu,0.0);vec4 c=mix(texture2D(a,v),texture2D(b,v),k);
 vec3 add=texture2D(glow,v).rgb*night*(.9+.1*sin(t*2.1+u.x*50.0))+w*(sunc*path(u,d,sun)+moonc*path(u,d,moon));
 gl_FragColor=vec4(c.rgb+add*c.a,c.a);}`;
function program(fs) {
 const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
 const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
 if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
 const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const nm = gl.getActiveUniform(p, i).name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, nm); }
 return {p, u};
}
function texture(src) {
 const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
 gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
 gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
 return t;
}
function glInit() {
 PR = {sky: program(FS_SKY), sprite: program(FS_SPRITE), land: program(FS_LAND), light: program(FS_LIGHT)}; TX = {};
 quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
 gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
 const hc = mk(128, 128), q = hc.getContext('2d'), g = q.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); TX.halo = texture(hc);
 const none = mk(2, 2); TX.none = texture(none);
 for (const n in IM) TX[n] = texture(IM[n]);
 glMoon();
}
function glMoon() { if (!gl || !PR || !IM.moon) return; if (TX.moonlit) gl.deleteTexture(TX.moonlit); TX.moonlit = texture(moonC); }
function use(pr, rect, tex) {
 gl.useProgram(pr.p); gl.uniform2f(pr.u.res, W, H); gl.uniform4f(pr.u.r, rect[0], rect[1], rect[2], rect[3]);
 tex.forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t || TX.none); gl.uniform1i(pr.u[n], i); });
}
function sprite(t, x, y, w, h, rgb, a) { if (!t) return; use(PR.sprite, [x, y, w, h], [['a', t]]); gl.uniform4f(PR.sprite.u.tint, rgb[0] / 255 * a, rgb[1] / 255 * a, rgb[2] / 255 * a, a); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
function glow(x, y, r, rgb, a) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); sprite(TX.halo, x - r, y - r, r * 2, r * 2, rgb, a); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
function drawGL(t, B) {
 const full = [0, 0, W, H], WHITE = [255, 255, 255], s = PR.sky, l = PR.land;
 use(s, full, [['a', TX[L.sk[0]]], ['b', TX[L.sk[1]]]]); gl.uniform1f(s.u.k, L.sk[2]); gl.uniform1f(s.u.top, L.top); gl.uniform1f(s.u.stars, L.stars); gl.uniform1f(s.u.t, t); gl.uniform1f(s.u.yh, G.yh); gl.uniform1f(s.u.d, D); gl.uniform3f(s.u.sky, G.sky[0], G.sky[1], G.sky[2]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
 if (B.sun) { const sz = (104 + 22 * B.sun.low) * D; glow(B.sun.x, B.sun.y, (120 + 70 * B.sun.low) * D, L.li[2], .3); sprite(TX.sun, B.sun.x - sz / 2, B.sun.y - sz / 2, sz, sz, WHITE, 1); }
 if (B.moon) { const sz = 56 * D; glow(B.moon.x, B.moon.y, 110 * D, [214, 226, 250], (.28 + .22 * lit()) * B.moon.a); sprite(TX.moonlit, B.moon.x - sz / 2, B.moon.y - sz / 2, sz, sz, WHITE, B.moon.a); }
 clouds.forEach(o => sprite(TX[o.n], o.x, o.y * G.yh * .92 - o.h * .5, o.w, o.h, L.tint, L.tint[3]));
 use(l, [G.lx, G.ly, G.lw, G.lh], [['a', TX[L.ld[0]]], ['b', TX[L.ld[1]]], ['glow', TX.glow], ['wat', TX.water]]);
 gl.uniform1f(l.u.k, L.ld[2]); gl.uniform1f(l.u.night, clamp(L.night * 1.25, 0, 1)); gl.uniform1f(l.u.t, t); gl.uniform1f(l.u.hor, HOR); gl.uniform1f(l.u.bot, WBOT); gl.uniform1f(l.u.pxu, D / G.lw); gl.uniform1f(l.u.mo, RM ? 0 : 1);
 const light = (n, b) => { const c = b && b.rgb || [226, 232, 246]; gl.uniform4f(l.u[n], b ? (b.x - G.lx) / G.lw : 0, 0, b ? b.I : 0, 0); gl.uniform3f(l.u[n + 'c'], c[0] / 255, c[1] / 255, c[2] / 255); };
 light('sun', B.sun); light('moon', B.moon);
 gl.uniform4fv(l.u.tr, new Float32Array(SWAY.flatMap(r => r.slice(0, 4)))); gl.uniform2fv(l.u.tw, new Float32Array(SWAY.flatMap(r => r.slice(4))));
 gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
 shine(t, B);
}

/* the sun by day; by night the moon, a thin one less than a full one, and never so little that the night is dull */
function shine(t, B) {
 const s = PR.light, pass = (m, g, c, x, y, a, b) => { use(s, [0, 0, W, H], []); gl.uniform3f(s.u.g, g[0], g[1], g[2]); gl.uniform3f(s.u.lc, c[0] / 255, c[1] / 255, c[2] / 255); gl.uniform4f(s.u.l, x, y, a, b); gl.uniform1f(s.u.d, D); gl.uniform1f(s.u.t, t); gl.uniform1f(s.u.mo, RM ? 0 : 1); gl.uniform1f(s.u.mode, m); gl.uniform1f(s.u.yh, G.yh);
  if (m) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); else gl.blendFunc(gl.DST_COLOR, gl.SRC_COLOR); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); };
 const li = L.li, S = B.sun;
 if (S && (li[3] > .01 || li[1][0] !== 1)) { pass(0, li[1], li[2], S.x, S.y, li[3], 0); pass(1, li[1], li[2], S.x, S.y, li[3], li[4]); if (S.y < G.yh - 34 * D) { const sz = (104 + 22 * S.low) * D; sprite(TX.sun, S.x - sz / 2, S.y - sz / 2, sz, sz, [255, 255, 255], .75); } }
 const M = B.moon, n = clamp(L.night * 2 - 1, 0, 1);
 if (n > .01) { const f = .55 + .45 * lit(), a = M ? n * M.a * f : 0, x = M ? M.x : W * .6, y = M ? M.y : G.yh * .6, k = n * (.14 + .2 * f); pass(0, [1 + k, 1 + k * 1.12, 1 + k * 1.16], MOONC, x, y, a * .95, 0); if (a > .01) pass(1, [1, 1, 1], MOONC, x, y, a * .5, a * .3); }
}
const MOONC = [206, 222, 250];

/* ================= on a plain canvas ================= */
let skyC = null, landC = null, tmp = null, wb = null, wm = null;
const stars = [], glints = [];
for (let i = 0; i < 46; i++) stars.push({x: rnd(), y: rnd() * .9, r: .5 + rnd() * .9, w: .6 + rnd() * 1.8, p: rnd() * 6.28});
for (let i = 0; i < 84; i++) glints.push({d: Math.pow(rnd(), 1.5), x: rnd() * 2 - 1, w: 1 + rnd() * 2.4, p: rnd() * 6.28, l: rnd()});
function layout2d() {
 skyC = mk(W, H); landC = mk(W, H); wb = wm = null;
 if (IM.water) {   // where the water is, and a stencil of it at the size it is drawn
  const t = mk(128, 192), tc = t.getContext('2d'); tc.drawImage(IM.water, 0, 0, 128, 192); const d = tc.getImageData(0, 0, 128, 192).data; let x0 = 128, x1 = 0, y0 = 192, y1 = 0;
  for (let y = 0; y < 192; y++) for (let x = 0; x < 128; x++) if (d[(y * 128 + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 > x0) { const bx = Math.max(0, Math.floor(G.lx + x0 / 128 * G.lw) - 2), by = Math.floor(G.ly + y0 / 192 * G.lh) - 1, bw = Math.min(W, Math.ceil(G.lx + (x1 + 1) / 128 * G.lw) + 2) - bx, bh = Math.min(H, Math.ceil(G.ly + (y1 + 1) / 192 * G.lh) + 1) - by;
   wm = mk(bw, bh); wm.getContext('2d').drawImage(IM.water, G.lx - bx, G.ly - by, G.lw, G.lh); wb = mk(bw, bh); G.w = [bx, by, bw, bh]; }
 }
 clouds.forEach(o => { o.c = mk(o.w, o.h); });
}
function relight2d() {
 const sk = L.sk, ld = L.ld, c = skyC.getContext('2d'), l = landC.getContext('2d'), tint = L.tint;
 const plate = (n, a) => { const im = IM[n]; if (!im) return; c.globalAlpha = a; c.drawImage(im, G.sky[0], G.sky[1], G.sky[2], G.sky[2]); };
 c.globalAlpha = 1; c.fillStyle = '#233d5a'; c.fillRect(0, 0, W, H); plate(sk[0], 1); if (sk[2] > .003) plate(sk[1], sk[2]); c.globalAlpha = 1;
 const g = c.createLinearGradient(0, 0, 0, Math.min(G.yh, 250 * D)); g.addColorStop(0, `rgba(20,40,62,${L.top})`); g.addColorStop(.55, `rgba(20,40,62,${L.top * .42})`); g.addColorStop(1, 'rgba(20,40,62,0)'); c.fillStyle = g; c.fillRect(0, 0, W, G.yh);
 l.globalCompositeOperation = 'source-over'; l.globalAlpha = 1; l.clearRect(0, 0, W, H);
 if (IM[ld[0]]) l.drawImage(IM[ld[0]], G.lx, G.ly, G.lw, G.lh);
 if (ld[2] > .003 && IM[ld[1]]) { l.globalCompositeOperation = 'source-atop'; l.globalAlpha = ld[2]; l.drawImage(IM[ld[1]], G.lx, G.ly, G.lw, G.lh); l.globalAlpha = 1; l.globalCompositeOperation = 'source-over'; }
 clouds.forEach(o => { if (!o.c) return; const q = o.c.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, o.c.width, o.c.height); q.drawImage(o.im, 0, 0, o.c.width, o.c.height); q.globalCompositeOperation = 'multiply'; q.fillStyle = `rgb(${tint[0] | 0},${tint[1] | 0},${tint[2] | 0})`; q.fillRect(0, 0, o.c.width, o.c.height); q.globalCompositeOperation = 'destination-in'; q.drawImage(o.im, 0, 0, o.c.width, o.c.height); q.globalCompositeOperation = 'source-over'; });
}
function halo(x, y, r, rgb, a) { const g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.35, `rgba(${rgb},${a * .4})`); g.addColorStop(1, `rgba(${rgb},0)`); cx.fillStyle = g; cx.fillRect(x - r, y - r, r * 2, r * 2); }
function draw2d(t, B) {
 cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.drawImage(skyC, 0, 0);
 if (L.stars > .02) { cx.fillStyle = '#f6ecd2'; stars.forEach(s => { cx.globalAlpha = L.stars * (.25 + .75 * (.5 + .5 * Math.sin(t * s.w + s.p))); cx.beginPath(); cx.arc(s.x * W, s.y * G.yh, s.r * D, 0, 6.29); cx.fill(); }); cx.globalAlpha = 1; }
 if (B.sun) { const x = B.sun.x, y = B.sun.y, sz = (104 + 22 * B.sun.low) * D; cx.globalCompositeOperation = 'screen'; halo(x, y, (130 + 90 * B.sun.low) * D, B.sun.low > .5 ? '255,214,160' : '255,240,208', .5 + .25 * B.sun.low); cx.globalCompositeOperation = 'source-over'; if (IM.sun) cx.drawImage(IM.sun, x - sz / 2, y - sz / 2, sz, sz); }
 if (B.moon) { const x = B.moon.x, y = B.moon.y, sz = 50 * D; cx.globalCompositeOperation = 'screen'; halo(x, y, 90 * D, '214,224,244', (.1 + .28 * lit()) * B.moon.a); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = B.moon.a; cx.drawImage(moonC, x - sz / 2, y - sz / 2, sz, sz); cx.globalAlpha = 1; }
 cx.globalAlpha = L.tint[3]; clouds.forEach(o => { if (o.c) cx.drawImage(o.c, o.x, o.y * G.yh * .92 - o.h * .5, o.w, o.h); });
 cx.globalAlpha = 1; cx.drawImage(landC, 0, 0);
 if (IM.glow && L.night > .03) { cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = clamp(L.night * 1.25, 0, 1) * (.9 + .1 * Math.sin(t * 2.1)); cx.drawImage(IM.glow, G.lx, G.ly, G.lw, G.lh); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; }
 water2d(t, B); if (!RM) sway2d(t); shine2d(B);
}
function shine2d(B) {
 const n = clamp(L.night * 1.3 - .15, 0, 1), f = .55 + .45 * lit(), S = B.sun && L.li[3] > .01 ? B.sun : null, M = !S && B.moon && n > .01 ? B.moon : null, p = S || M; if (!p) return;
 const c = (S ? L.li[2] : MOONC).map(Math.round).join(','), a = S ? L.li[3] : n * M.a * f, R = H * .9, g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R); g.addColorStop(0, `rgba(${c},${Math.min(1, a * 1.2).toFixed(3)})`); g.addColorStop(.35, `rgba(${c},${(a * .7).toFixed(3)})`); g.addColorStop(1, `rgba(${c},${(a * .35).toFixed(3)})`);
 cx.globalAlpha = 1; cx.globalCompositeOperation = 'soft-light'; cx.fillStyle = g; cx.fillRect(0, 0, W, H); cx.globalCompositeOperation = 'screen'; halo(p.x, p.y, (S ? 260 : 190) * D, c, a * .45); cx.globalCompositeOperation = 'source-over';
}
function water2d(t, B) {
 if (!wb) return; const [bx, by, bw, bh] = G.w, q = wb.getContext('2d'), step = D >= 2 ? 2 : 1, y0 = G.yh - by;
 q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, bw, bh);
 for (let y = 0; y < bh; y += step) { const d = clamp((y - y0) / (bh - y0), 0, 1), a = RM ? 0 : (.25 + 2.5 * d) * D; q.drawImage(cv, bx, by + y, bw, step, a * (Math.sin(34 / (d + .16) - t * 1.15) + .5 * Math.sin(81 / (d + .1) + t * .8)), y, bw, step); }
 const light = (p, rgb) => { if (!p || p.I < .02) return; const lx = p.x - bx; q.globalCompositeOperation = 'lighter';
  glints.forEach(g => { const a = p.I * (.18 + .82 * Math.max(0, Math.sin(t * g.w + g.p))) * (1 - .45 * g.d); if (a < .03) return; const y = y0 + 2 * D + g.d * (bh - y0), half = (4 + 44 * g.d) * D, len = (3 + 15 * g.d) * (.6 + .8 * g.l) * D; q.fillStyle = `rgba(${rgb},${a.toFixed(3)})`; q.fillRect(lx + g.x * half - len / 2, y, len, Math.max(1, (.7 + 1.5 * g.d) * D)); });
  q.globalCompositeOperation = 'source-over'; };
 light(B.sun, B.sun && B.sun.rgb.join(',')); light(B.moon, '226,232,246');
 q.globalCompositeOperation = 'destination-in'; q.drawImage(wm, 0, 0); q.globalCompositeOperation = 'source-over'; cx.drawImage(wb, bx, by);
}
function sway2d(t) {
 const step = D >= 2 ? 2 : 1;
 SWAY.forEach(([x0, x1, y0, y1, amp, ph]) => {
  const x = Math.max(0, Math.round(G.lx + x0 * G.lw)), y = Math.round(G.ly + y0 * G.lh), w = Math.min(W, Math.round(G.lx + x1 * G.lw)) - x, h = Math.min(H, Math.round(G.ly + y1 * G.lh)) - y; if (w < 8 || h < 8) return;
  if (!tmp || tmp.width < w || tmp.height < h) tmp = mk(Math.max(w, tmp ? tmp.width : 0), Math.max(h, tmp ? tmp.height : 0));
  const q = tmp.getContext('2d'), f = Math.min(14 * D, w / 4); q.globalCompositeOperation = 'copy'; q.drawImage(cv, x, y, w, h, 0, 0, w, h);
  q.globalCompositeOperation = 'destination-in'; const g = q.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(f / w, '#000'); g.addColorStop(1 - f / w, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'source-over';
  const m = amp * D * (Math.sin(t * .8 + ph) + .35 * Math.sin(t * 2.1 + ph * 2.3));
  for (let i = 0; i < h; i += step) { const k = Math.pow(1 - i / h, 1.5); cx.drawImage(tmp, 0, i, w, step, x + m * k + .5 * D * k * Math.sin(t * 1.7 + i * .02 / D + ph), y + i, w, step); }
 });
}

/* ---------- a frame, and running ---------- */
let prev = 0, last = 0, raf = 0, ready = false, lost = false;
function draw(ms, dt) {
 if (!G || lost) return; const h = hour(ms), m = lapse ? h : Math.floor(h * 60); if (m !== lastLit) { relight(h); lastLit = m; }
 drift(dt); const t = (ms / 1000) % 7200, B = bodies(h); if (gl) drawGL(t, B); else draw2d(t, B);
}
function tick(ms) { raf = requestAnimationFrame(tick); if (ms - last < (RM ? 20000 : 30)) return; const dt = prev ? Math.min(.1, (ms - prev) / 1000) : 0; prev = last = ms; draw(ms, dt); }
function start() { if (!raf && ready && !document.hidden) { prev = last = 0; raf = requestAnimationFrame(tick); } }
function stop() { cancelAnimationFrame(raf); raf = 0; }
document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (ready) draw(performance.now(), 0); }, 120); });
if (gl) { cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; }); cv.addEventListener('webglcontextrestored', () => { try { glInit(); lost = false; lastLit = -1; } catch (e) {} }); }
function load() {
 const first = ['dawn', 'day', 'gold', 'night', 'lday', 'lgold', 'lnight', 'glow', 'water', 'moon', 'sun'];
 const get = n => new Promise(ok => { const i = new Image(); i.onload = () => { IM[n] = i; if (gl && PR) TX[n] = texture(i); ok(); }; i.onerror = () => ok(); i.src = A + FILES[n] + '.webp'; });
 Promise.all(first.map(get)).then(() => { if (gl) glInit(); layout(); ready = true; frame.classList.add('lit'); draw(performance.now(), 0); start(); return Promise.all(Object.keys(FILES).filter(n => !first.includes(n)).map(get)); }).then(() => layout()).catch(e => { try { console.error('Kosmia scene', e); } catch (x) {} });
}
window.KScene = {set(h) { fixed = h; lapse = 0; lastLit = -1; if (ready) draw(performance.now(), 0); }, lapse(sec, from) { lapse = sec; lapse0 = from == null ? 5 : from; lastLit = -1; }, frame(ms, h) { stop(); if (h != null) { fixed = h; lapse = 0; } draw(ms, 1 / 30); }, get light() { return L; }, get ready() { return ready; }, get mode() { return gl ? 'webgl' : 'canvas'; }};
load();
})();
