const $ = id => document.getElementById(id);
const head = $("flowerHead"), stems = $("stems"), foliage = $("foliage"), starField = $("stars");
const stage = $("stage"), sky = $("sky"), bouquet = $("bouquet");
const R = (a, b) => a + Math.random() * (b - a);
let seed = 11; const sr = () => (seed = seed * 16807 % 2147483647) / 2147483647; // fixed layout every visit
const NS = "http://www.w3.org/2000/svg";

// ---------- Roses: layered petals, arranged inside a heart ----------
const PALETTES = [
  ["#f6a9cb", "#f08fb9", "#d96aa0"], ["#e0709f", "#c94d86", "#a73570"], ["#ffd3e4", "#f7b3cf", "#e98fb8"],
  ["#e3a6e6", "#cd80d6", "#a859b8"], ["#ffc2b8", "#f59aa6", "#d97090"]
];
const PETAL = "M0 4C-31 2-38-34 0-46C38-34 31 2 0 4Z";
function roseSVG() {
  let s = "";
  for (let i = 0; i < 7; i++) s += `<path class="o e" transform="rotate(${i * 51.4})" d="${PETAL}"/>`;
  for (let i = 0; i < 5; i++) s += `<path class="m e" transform="rotate(${i * 72 + 20}) scale(.72)" d="${PETAL}"/>`;
  for (let i = 0; i < 4; i++) s += `<path class="n e" transform="rotate(${i * 90 + 45}) scale(.46)" d="${PETAL}"/>`;
  return `<svg viewBox="-50 -50 100 100" aria-hidden="true">${s}<path class="sp" d="M-3 1a3 3 0 116 0a6 6 0 11-12 0a9 9 0 1118 0"/><circle r="30" fill="url(#gloss)"/></svg>`;
}
const inHeart = (x, y) => Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y <= 0;
const pts = [];
for (let n = 0; n < 7000 && pts.length < 34; n++) {
  const hx = sr() * 2.6 - 1.3, hy = sr() * 2.4 - 1.15;
  if (!inHeart(hx, hy)) continue;
  const x = 50 + hx / 1.2 * 37, y = 3 + (1.3 - hy) / 2.4 * 42;
  if (pts.every(q => Math.hypot((x - q[0]) * 3.9, (y - q[1]) * 5.6) > 37)) pts.push([x, y]);
}
const byCentre = [...pts].sort((a, b) => Math.hypot(a[0] - 50, (a[1] - 22) * 1.4) - Math.hypot(b[0] - 50, (b[1] - 22) * 1.4));
const info = new Map(byCentre.map((p, i) => [p, { i, d: Math.hypot(p[0] - 50, (p[1] - 22) * 1.4) }]));

pts.slice().sort((a, b) => a[1] - b[1]).forEach(p => { // lower roses overlap higher ones
  const { i, d } = info.get(p), pal = PALETTES[(sr() * PALETTES.length) | 0];
  const rose = document.createElement("div");
  rose.className = "rose";
  rose.style.cssText = `--x:${p[0]}%;--y:${p[1]}%;--s:${(1.18 - d / 90 + sr() * .16).toFixed(2)};--delay:${(0.8 + i * .09).toFixed(2)}s;--tilt:${((sr() - .5) * 40).toFixed(0)}deg;--sway:${(-sr() * 4).toFixed(1)}s;--p1:${pal[0]};--p2:${pal[1]};--p3:${pal[2]}`;
  rose.innerHTML = roseSVG();
  head.appendChild(rose);
  const path = document.createElementNS(NS, "path");
  const px = p[0] * 3.9, py = p[1] * 5.6;
  path.setAttribute("d", `M${px} ${py}C${px} ${py + (390 - py) * .45} ${195 + (px - 195) * .3} 330 195 392`);
  path.setAttribute("pathLength", "1");
  path.setAttribute("class", "stem");
  path.style.setProperty("--d", (0.25 + i * .035) + "s");
  stems.appendChild(path);
});

// ---------- Foliage + baby's breath around the heart's rim ----------
const rim = t => {
  const hx = 16 * Math.pow(Math.sin(t), 3), hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return [50 + hx / 16 * 41, 1 + (12.5 - hy) / 29.5 * 45];
};
const GREENS = [["#a9d0a0", "#3f7a5a"], ["#8fbf9a", "#2f6a50"], ["#c2dcae", "#4c8760"]];
function leaf(x, y, deg, len, d) {
  const l = document.createElement("i"), g = GREENS[(sr() * 3) | 0];
  l.className = "leaf";
  l.style.cssText = `--x:${x}%;--y:${y}%;--r:${deg}deg;--l:${len}%;--g1:${g[0]};--g2:${g[1]};--d:${d}s`;
  foliage.appendChild(l);
}
for (let i = 0; i < 20; i++) {
  const [x, y] = rim(i / 20 * Math.PI * 2 + sr() * .1);
  const deg = Math.atan2((y - 24) * 5.6, (x - 50) * 3.9) * 180 / Math.PI + (sr() - .5) * 30;
  leaf(x, y, deg.toFixed(0), (9 + sr() * 4).toFixed(1), (0.6 + i * .05).toFixed(2));
}
[[36, 44, 168], [64, 44, 12], [42, 47, 135], [58, 47, 45]].forEach(([x, y, d], i) => leaf(x, y, d, 12, 1.6 + i * .08));
for (let i = 0; i < 26; i++) {
  const [x, y] = rim(sr() * Math.PI * 2), ox = 50 + (x - 50) * 1.07, oy = 24 + (y - 24) * 1.1;
  const bb = document.createElement("div");
  bb.className = "bb";
  bb.style.cssText = `--x:${ox}%;--y:${oy}%;--d:${(1.4 + sr() * 1.6).toFixed(2)}s`;
  for (let k = 0; k < 5; k++) {
    const dot = document.createElement("i");
    dot.style.cssText = `--dx:${(sr() - .5) * 22}px;--dy:${(sr() - .5) * 22}px;--z:${(2 + sr() * 2.5).toFixed(1)}px;--t:${(1.4 + sr() * 2.6).toFixed(1)}s;animation-delay:${(-sr() * 3).toFixed(1)}s`;
    bb.appendChild(dot);
  }
  foliage.appendChild(bb);
}

// ---------- Night sky ----------
const STAR_COLORS = ["#fff3f9", "#ffd9ec", "#ffe8b8", "#dcd6ff"];
for (let i = 0; i < 120; i++) {
  const s = document.createElement("i"), z = Math.random();
  s.className = "star";
  s.style.cssText = `left:${R(0, 100)}%;top:${R(0, 92)}%;--sz:${z > .93 ? 3 : z > .7 ? 2 : 1.4}px;--duration:${R(1.6, 4.6)}s;--c:${STAR_COLORS[i % 4]};animation-delay:${-R(0, 4)}s`;
  starField.appendChild(s);
}

// ---------- Floating petals, hearts and fireflies (canvas) ----------
const cv = $("fx"), ctx = cv.getContext("2d");
let W, H, D;
const fit = () => { D = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; ctx.setTransform(D, 0, 0, D, 0, 0); };
addEventListener("resize", fit); fit();
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const glow = document.createElement("canvas"); glow.width = glow.height = 64;
{ const g = glow.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,244,214,1)"); r.addColorStop(.25, "rgba(255,214,150,.55)"); r.addColorStop(1, "rgba(255,190,140,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
const COL = ["#ffd0e4", "#ff9fc8", "#f78bbb", "#ffe3ee"];
const reset = (p, init) => {
  p.ph = R(0, 6.28); p.rot = R(0, 6.28); p.vr = R(-1.5, 1.5); p.c = COL[(Math.random() * 4) | 0];
  if (p.kind === "petal") Object.assign(p, { x: R(0, W), y: init ? R(-20, H) : R(-30, -10), vx: R(-8, 8), vy: R(26, 48), s: R(5, 9) });
  else if (p.kind === "heart") Object.assign(p, { x: W / 2 + R(-W * .3, W * .3), y: init ? R(0, H) : H * R(.95, 1.08), vx: R(-6, 6), vy: -R(18, 38), s: R(4, 9) });
  else Object.assign(p, { x: R(0, W), y: init ? R(0, H) : H + 10, vx: R(-4, 4), vy: -R(2, 9), s: R(10, 34) });
};
const parts = [], k = W < 600 ? .6 : 1;
[["petal", 16], ["heart", 12], ["spark", 40]].forEach(([kind, n]) => { for (let i = 0; i < n * k; i++) { const p = { kind, burst: false }; reset(p, true); parts.push(p); } });
function burst(x, y) {
  if (reduce || parts.length > 380) return;
  [["heart", 12], ["petal", 10], ["spark", 8]].forEach(([kind, n]) => { for (let i = 0; i < n; i++) {
    const a = R(-Math.PI * .95, -Math.PI * .05), v = R(90, 260);
    parts.push({ kind, burst: true, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: kind === "spark" ? R(14, 30) : R(5, 11), life: R(1.6, 2.8), ph: R(0, 6.28), rot: R(0, 6.28), vr: R(-3, 3), c: COL[(Math.random() * 4) | 0] });
  } });
  bouquet.classList.remove("pulse"); void bouquet.offsetWidth; bouquet.classList.add("pulse");
}
function drawShape(p, t, a) {
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = a; ctx.fillStyle = p.c;
  const s = p.s; ctx.beginPath();
  if (p.kind === "heart") { ctx.rotate(-p.rot * .85); ctx.moveTo(0, s * .35); ctx.bezierCurveTo(-s, -s * .3, -s * .5, -s, 0, -s * .45); ctx.bezierCurveTo(s * .5, -s, s, -s * .3, 0, s * .35); }
  else { ctx.scale(Math.cos(t * 2 + p.ph), 1); ctx.moveTo(0, -s); ctx.quadraticCurveTo(s * .9, -s * .2, 0, s); ctx.quadraticCurveTo(-s * .9, -s * .2, 0, -s); }
  ctx.fill(); ctx.restore();
}
let last = performance.now(); const t0 = last; let mx = 0, my = 0, tx = 0, ty = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000), t = (now - t0) / 1000; last = now;
  mx += (tx - mx) * .06; my += (ty - my) * .06;
  stage.style.transform = `translate3d(${mx * 12}px,${my * 8}px,0)`;
  sky.style.transform = `translate3d(${-mx * 7}px,${-my * 5}px,0)`;
  ctx.clearRect(0, 0, W, H);
  const fade = Math.min(1, Math.max(0, (t - 2.6) / 2.5)), wind = Math.sin(t * .4) * 14 + mx * 10;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i], isP = p.kind === "petal";
    if (p.burst) { p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } p.vy += 240 * dt; p.vx *= .99; }
    p.x += (p.vx + (p.burst ? 0 : wind * (isP ? 1 : .3) + Math.sin(t * 1.3 + p.ph) * (isP ? 18 : 6))) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    if (!p.burst && (p.y > H + 30 || p.y < -30 || p.x < -40 || p.x > W + 40)) reset(p, false);
    let a = p.burst ? Math.min(1, p.life) : fade * (p.kind === "heart" ? .75 * Math.min(1, p.y / (H * .25)) : .85);
    if (p.kind === "spark") {
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = (p.burst ? a : fade) * (.3 + .7 * Math.pow(Math.sin(t * 1.2 + p.ph), 2));
      ctx.drawImage(glow, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
      ctx.globalCompositeOperation = "source-over";
    } else drawShape(p, t, a);
  }
  requestAnimationFrame(frame);
}
if (!reduce) requestAnimationFrame(frame);
$("scene").addEventListener("pointerdown", e => burst(e.clientX, e.clientY));
addEventListener("pointermove", e => { tx = (e.clientX / W - .5) * 2; ty = (e.clientY / H - .5) * 2; });
document.addEventListener("pointerleave", () => { tx = ty = 0; });