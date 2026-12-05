/* Pocket AI Labs — interactive layer
   spotlight · count-up · nav · reveal · forms */

// --- Spotlight (mouse-follow glow) ---
(function () {
  var spot = document.getElementById("spotlight");
  if (!spot) return;
  var raf = null;
  var x = innerWidth / 2, y = 200;

  function place() {
    spot.style.transform = "translate(" + x + "px, " + y + "px) translate(-50%, -50%)";
    raf = null;
  }
  window.addEventListener("pointermove", function (e) {
    x = e.clientX; y = e.clientY;
    spot.classList.add("on");
    if (raf == null) raf = requestAnimationFrame(place);
  }, { passive: true });
  window.addEventListener("pointerleave", function () { spot.classList.remove("on"); });
  window.addEventListener("blur", function () { spot.classList.remove("on"); });
  // Disable on coarse pointers (touch)
  if (matchMedia("(pointer: coarse)").matches) { spot.style.display = "none"; }
})();

// --- Count-up stats ---
(function () {
  var els = document.querySelectorAll("[data-count]");
  if (!els.length) return;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function animate(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    var prefix = el.getAttribute("data-prefix") || "";
    if (reduce || isNaN(target)) { el.textContent = prefix + target + suffix; return; }
    var dur = 1400, start = null;
    function tick(now) {
      if (!start) start = now;
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { animate(entry.target); io.unobserve(entry.target); }
    });
  }, { threshold: 0.4 });
  els.forEach(function (el) { io.observe(el); });
})();

// Mobile nav toggle
const navToggle = document.getElementById("navToggle");
const mainNav = document.querySelector(".main-nav");

if (navToggle && mainNav) {
  navToggle.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  mainNav.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      mainNav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });
}

// Footer year
var yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Live latency counter (purely decorative demo)
const metric = document.getElementById("metricLat");
if (metric) {
  setInterval(() => { metric.textContent = 9 + Math.floor(Math.random() * 9); }, 1400);
}

// Scroll reveal
const revealTargets = document.querySelectorAll(
  ".card, .step, .app-card, .section-head, .hero-cta, .hero-stats, .phone, .floating-chip, .ticker, .feature, .edition-card, .shot-frame, .gallery-session, .session"
);
revealTargets.forEach((el) => el.classList.add("reveal"));

const io =
  IntersectionObserver ||
  class {
    constructor(cb) { this.cb = cb; this.els = []; }
    observe(el) { this.els.push(el); setTimeout(() => el.classList.add("in"), 200); }
    unobserve() {}
  };

const observer = new io(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

revealTargets.forEach((el) => observer.observe(el));

// --- Contact form client-side validation (no backend; shows confirmation) ---
const form = document.getElementById("contactForm");
const email = document.getElementById("email");
const emailError = document.getElementById("emailError");
const formStatus = document.getElementById("formStatus");

if (form && email && emailError && formStatus) {
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    emailError.textContent = "";
    formStatus.textContent = "";
    const value = email.value.trim();
    if (!value) { emailError.textContent = "Please enter your email."; email.focus(); return; }
    if (!EMAIL_RE.test(value)) { emailError.textContent = "That email looks off — try again."; email.focus(); return; }
    formStatus.textContent = `Thanks! We'll reach out to ${value} shortly.`;
    form.reset();
  });
}

// --- Notify-me coming-soon form (shared) ---
function bindNotifyForm(formId, emailId, errorId, statusId, appName) {
  var f = document.getElementById(formId);
  var em = document.getElementById(emailId);
  var err = document.getElementById(errorId);
  var st = document.getElementById(statusId);
  if (!f || !em) return;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    if (err) err.textContent = "";
    if (st) st.textContent = "";
    var value = em.value.trim();
    if (!value) { if (err) err.textContent = "Please enter your email."; em.focus(); return; }
    if (!EMAIL_RE.test(value)) { if (err) err.textContent = "That email looks off — try again."; em.focus(); return; }
    if (st) st.textContent = "Thanks — we'll ping " + value + " when " + appName + " launches!";
    f.reset();
  });
}

bindNotifyForm("notifyForm", "notifyEmail", "notifyError", "notifyStatus", "Kartoonify");

// --- Header scroll state + scroll progress bar ---
(function () {
  var header = document.querySelector(".site-header");
  var bar = document.getElementById("scrollProgress");
  if (!header && !bar) return;
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 24);
    if (bar) {
      var de = document.documentElement;
      var max = de.scrollHeight - de.clientHeight;
      bar.style.width = (max > 0 ? (de.scrollTop / max) * 100 : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();

// --- Neural particle canvas (hero backdrop) ---
(function () {
  var canvas = document.getElementById("neuralCanvas");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var w = 0, h = 0, pts = [], rafId = null, running = false;
  var mouse = { x: -9999, y: -9999 };
  var LINK = 130;

  function resize() {
    var host = canvas.parentElement;
    if (!host) return;
    var r = host.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.max(28, Math.min(85, Math.floor((w * h) / 17000)));
    pts = [];
    for (var i = 0; i < n; i++) {
      pts.push({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: 1 + Math.random() * 1.6
      });
    }
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);
    var i, p;
    for (i = 0; i < pts.length; i++) {
      p = pts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < -20) p.x = w + 20; else if (p.x > w + 20) p.x = -20;
      if (p.y < -20) p.y = h + 20; else if (p.y > h + 20) p.y = -20;
      var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 14000 && d2 > 0.01) {
        var f = 16 / d2;
        p.x += dx * f; p.y += dy * f;
      }
    }
    for (var a = 0; a < pts.length; a++) {
      for (var b = a + 1; b < pts.length; b++) {
        var ddx = pts[a].x - pts[b].x, ddy = pts[a].y - pts[b].y;
        var dd = ddx * ddx + ddy * ddy;
        if (dd < LINK * LINK) {
          var t = 1 - Math.sqrt(dd) / LINK;
          ctx.strokeStyle = "rgba(139,120,246," + (t * 0.26).toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(pts[b].x, pts[b].y);
          ctx.stroke();
        }
      }
    }
    for (i = 0; i < pts.length; i++) {
      p = pts[i];
      ctx.fillStyle = i % 3 === 0 ? "rgba(34,211,238,0.75)" : "rgba(167,139,250,0.6)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, 6.2832);
      ctx.fill();
    }
    rafId = requestAnimationFrame(frame);
  }

  function start() { if (!running) { running = true; rafId = requestAnimationFrame(frame); } }
  function stop() { running = false; if (rafId != null) cancelAnimationFrame(rafId); rafId = null; }

  resize();
  window.addEventListener("resize", resize);
  if (canvas.parentElement) {
    canvas.parentElement.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    }, { passive: true });
    canvas.parentElement.addEventListener("pointerleave", function () {
      mouse.x = mouse.y = -9999;
    });
  }

  if (reduce) {
    frame(); stop(); // render one static frame
  } else if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.isIntersecting ? start() : stop(); });
    }).observe(canvas);
  } else {
    start();
  }
})();

// --- Hero console typewriter ---
(function () {
  var body = document.getElementById("consoleBody");
  if (!body) return;
  var lines = [
    { t: "$ pocket-ai boot --profile local", c: "p" },
    { t: "▸ model     kartoonify/sd15-int8 · 412 MB" },
    { t: "▸ backend   metal · neural-engine" },
    { t: "▸ session   isolated · no telemetry" },
    { t: "▸ egress    0 bytes — radio silent", c: "ok" },
    { t: "▸ inference 1.9s · fully on-device", c: "ok" },
    { t: "▸ audit     privacy check … PASS", c: "ok" }
  ];
  var caret = document.createElement("span");
  caret.className = "caret";
  body.appendChild(caret);

  function makeLine(l) {
    var s = document.createElement("span");
    s.className = "ln" + (l.c ? " " + l.c : "");
    return s;
  }

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    lines.forEach(function (l) {
      var s = makeLine(l);
      s.textContent = l.t;
      body.insertBefore(s, caret);
    });
    return;
  }

  var li = 0, ci = 0, cur = null;
  function tick() {
    if (li >= lines.length) {
      setTimeout(function () {
        li = 0; ci = 0; cur = null;
        body.querySelectorAll(".ln").forEach(function (n) { n.remove(); });
        tick();
      }, 4600);
      return;
    }
    var l = lines[li];
    if (ci === 0) {
      cur = makeLine(l);
      body.insertBefore(cur, caret);
    }
    cur.textContent = l.t.slice(0, ++ci);
    if (ci >= l.t.length) { li++; ci = 0; setTimeout(tick, 280); }
    else setTimeout(tick, 16 + Math.random() * 30);
  }
  tick();
})();

// --- Subtle 3D tilt + cursor glow on [data-tilt] cards ---
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (matchMedia("(pointer: coarse)").matches) return;
  document.querySelectorAll("[data-tilt]").forEach(function (el) {
    var raf = null, px = 0.5, py = 0.5;
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width;
      py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      if (raf != null) return;
      raf = requestAnimationFrame(function () {
        var rx = (0.5 - py) * 5;
        var ry = (px - 0.5) * 5;
        el.style.transform = "perspective(900px) translateY(-8px) rotateX(" +
          rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
        raf = null;
      });
    });
    el.addEventListener("pointerleave", function () {
      if (raf != null) { cancelAnimationFrame(raf); raf = null; }
      el.style.transform = "";
    });
  });
})();
