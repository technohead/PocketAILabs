/* Pocket AI Labs — interactive layer
   count-up · nav · reveal · forms · scroll state · hero console */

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

// Scroll reveal
const revealTargets = document.querySelectorAll(
  ".card, .step, .app-card, .section-head, .hero-cta, .hero-stats, .phone, .floating-chip, .feature, .edition-card, .shot-frame, .gallery-session, .session"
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
