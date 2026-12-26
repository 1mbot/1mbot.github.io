const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Footer year
$("#year").textContent = new Date().getFullYear();

// Highlight the nav link of the section in view
const links = $$(".bar nav a");
const spy = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.hash === "#" + e.target.id));
}), { rootMargin: "-40% 0px -55% 0px" });
$$("main section.block, footer#contact").forEach((s) => spy.observe(s));

// Scroll progress
addEventListener("scroll", () => {
  const max = root.scrollHeight - innerHeight;
  $("#progress").style.transform = `scaleX(${max ? scrollY / max : 0})`;
}, { passive: true });

// Text "decoding" effect
function scramble(el) {
  const text = el.textContent, chars = "01<>/{}#_=+";
  el.setAttribute("aria-label", text);
  let i = 0;
  const t = setInterval(() => {
    el.textContent = [...text].map((c, n) => n < i || c === " " ? c : chars[Math.random() * chars.length | 0]).join("");
    if (i >= text.length) clearInterval(t);
    i += 0.5;
  }, 30);
}

// Count up
function count(el) {
  const end = +el.dataset.n, dp = (el.dataset.n.split(".")[1] || "").length, start = performance.now();
  (function step(now) {
    const p = Math.min(Math.max((now - start) / 1400, 0), 1);
    el.textContent = (end * (1 - (1 - p) ** 3)).toFixed(dp);
    if (p < 1) requestAnimationFrame(step);
  })(start);
}

// Reveal on scroll
if (!still) {
  const reveal = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    el.classList.add("in");
    if (el.matches("h2")) scramble(el);
    el.querySelectorAll("[data-n]").forEach(count);
    reveal.unobserve(el);
  }), { threshold: 0.1 });
  $$(".block > h2, .entry, .proj, .skills > div, .rows li, .plain li, .stats > div, footer > *").forEach((el) => {
    el.classList.add("rv");
    reveal.observe(el);
  });
}

// Cursor spotlight on cards
$$(".entry, .proj").forEach((card) => card.addEventListener("pointermove", (e) => {
  const r = card.getBoundingClientRect();
  card.style.setProperty("--mx", e.clientX - r.left + "px");
  card.style.setProperty("--my", e.clientY - r.top + "px");
}));

// 3D tilt on the chip
const hero = $(".hero"), chip = $(".chip");
if (!still) {
  hero.addEventListener("pointermove", (e) => {
    const r = chip.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) / innerWidth;
    const y = (e.clientY - r.top - r.height / 2) / innerHeight;
    chip.style.transform = `perspective(900px) rotateY(${x * 30}deg) rotateX(${-y * 30}deg)`;
  });
  hero.addEventListener("pointerleave", () => (chip.style.transform = ""));
}

// Animated circuit background
const canvas = $("#fx"), ctx = canvas.getContext("2d");
let traces = [], color, mouse = { x: -999, y: -999 };

function build() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  color = getComputedStyle(root).getPropertyValue("--copper").trim();
  traces = Array.from({ length: Math.min(34, innerWidth / 35 | 0) }, () => {
    const x = Math.random() * innerWidth, y = Math.random() * innerHeight;
    const a = 60 + Math.random() * 180, d = Math.random() < 0.5 ? -50 : 50;
    return { p: [[x, y], [x + a, y], [x + a + 50, y + d], [x + a + 50 + a / 2, y + d]], t: Math.random(), v: 0.002 + Math.random() * 0.004 };
  });
  draw();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = ctx.fillStyle = ctx.shadowColor = color;
  for (const tr of traces) {
    const [start, , , end] = tr.p;
    const near = Math.hypot(mouse.x - start[0], mouse.y - start[1]) < 220;
    ctx.globalAlpha = near ? 0.6 : 0.13;
    ctx.beginPath();
    tr.p.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.stroke();
    for (const [x, y] of [start, end]) ctx.fillRect(x - 3, y - 3, 6, 6);
    if (still) continue;
    tr.t = (tr.t + tr.v) % 1;
    const s = tr.t * 3, i = s | 0, f = s - i, [a, b] = [tr.p[i], tr.p[i + 1]];
    ctx.globalAlpha = 0.9;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 2.5, 0, 7);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}
function loop() { draw(); requestAnimationFrame(loop); }
addEventListener("pointermove", (e) => (mouse = { x: e.clientX, y: e.clientY }));
addEventListener("resize", build);

// Color themes with a circular wipe
const themes = ["neon", "violet", "copper"];
try { root.dataset.theme = localStorage.getItem("theme") || "neon"; } catch {}
$("#theme").addEventListener("click", (e) => {
  const next = themes[(themes.indexOf(root.dataset.theme || "neon") + 1) % themes.length];
  const apply = () => {
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
    build();
  };
  if (still || !document.startViewTransition) return apply();
  const at = `at ${e.clientX}px ${e.clientY}px`;
  document.startViewTransition(apply).ready.then(() => root.animate(
    { clipPath: [`circle(0 ${at})`, `circle(150% ${at})`] },
    { duration: 800, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" }
  ));
});

build();
if (!still) loop();
