// ===== Configuración =====
// Enlace de la app en la App Store. Cambia el número por el "ID de Apple" de la app
// (App Store Connect → tu app → Información de la app → ID de Apple).
const APP_STORE_URL = "https://apps.apple.com/app/idXXXXXXXXXX";
const SUPPORT_EMAIL = "titanestudiosorg@gmail.com";

// ===== Idioma =====
const TEXTS = window.WC87_TEXTS;
const NAMES = window.WC87_LANGS;

function detectLang() {
  const param = new URLSearchParams(location.search).get("lang");
  if (param && TEXTS[param]) return param;
  try {
    const saved = localStorage.getItem("padel-lang");
    if (saved && TEXTS[saved]) return saved;
  } catch (e) {}
  for (const raw of navigator.languages || [navigator.language || "en"]) {
    const l = raw.toLowerCase();
    if (l.startsWith("pt")) return l.includes("br") ? "pt-BR" : "pt-PT";
    if (l.startsWith("zh")) return "zh-Hans";
    const base = l.split("-")[0];
    if (TEXTS[base]) return base;
  }
  return "en";
}

function applyLang(lang) {
  const t = TEXTS[lang] || TEXTS.en;
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (t[key]) el.textContent = t[key];
  });
  const titleKey = document.body.dataset.title;
  if (titleKey && t[titleKey]) {
    document.title = titleKey === "meta_home" ? "Padel Score" : `${t[titleKey]} · Padel Score`;
  }
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", t.meta_home);
  // Los enlaces internos conservan el idioma elegido
  document.querySelectorAll("a[data-page]").forEach(a => {
    a.href = `${a.dataset.page}?lang=${encodeURIComponent(lang)}`;
  });
}

function setupLangSelect(current) {
  const sel = document.querySelector(".lang");
  if (!sel) return;
  for (const [code, name] of Object.entries(NAMES)) {
    const o = document.createElement("option");
    o.value = code; o.textContent = name;
    if (code === current) o.selected = true;
    sel.appendChild(o);
  }
  sel.addEventListener("change", () => {
    const lang = sel.value;
    try { localStorage.setItem("padel-lang", lang); } catch (e) {}
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
    applyLang(lang);
  });
}

// ===== Enlaces =====
function setupLinks() {
  document.querySelectorAll("[data-appstore]").forEach(a => { a.href = APP_STORE_URL; });
  document.querySelectorAll("[data-mail]").forEach(a => {
    a.href = `mailto:${SUPPORT_EMAIL}?subject=Padel%20Score`;
  });
  document.querySelectorAll("[data-mail-text]").forEach(el => { el.textContent = SUPPORT_EMAIL; });
}

// ===== Aparición al hacer scroll =====
function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { items.forEach(i => i.classList.add("in")); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  items.forEach(i => io.observe(i));
}

// ===== Marcador animado del reloj =====
function setupWatchDemo() {
  const us = document.querySelector(".team.us"), them = document.querySelector(".team.them");
  if (!us) return;
  const clock = document.querySelector(".clock");
  if (clock) { const d = new Date(); clock.textContent = `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`; }
  const LABELS = ["0", "15", "30", "40"];
  let p = [0, 0], g = [4, 3], server = 0;
  const tag = document.querySelector(".tagline");
  function render() {
    const deuce = p[0] >= 3 && p[0] === p[1];
    us.querySelector(".pts").textContent = LABELS[Math.min(p[0], 3)];
    them.querySelector(".pts").textContent = LABELS[Math.min(p[1], 3)];
    us.querySelector(".games").textContent = g[0];
    them.querySelector(".games").textContent = g[1];
    us.querySelector(".ball").classList.toggle("on", server === 0);
    them.querySelector(".ball").classList.toggle("on", server === 1);
    tag.classList.toggle("on", deuce);
  }
  render();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const seq = [0, 1, 0, 1, 1, 0, 0, 0, 1, 1, 0, 1, 0, 0];   // puntos de ejemplo (punto de oro)
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  (async function loop() {
    while (true) {
      for (const t of seq) {
        await sleep(900);
        const el = t === 0 ? us : them;
        el.classList.add("pressed"); setTimeout(() => el.classList.remove("pressed"), 180);
        p[t]++;
        if (p[t] >= 4) { g[t]++; p = [0, 0]; server = 1 - server; if (g[t] >= 6) g = [4, 3]; }
        render();
      }
      await sleep(1200);
    }
  })();
}

// ===== Inicio =====
const LANG = detectLang();
setupLangSelect(LANG);
applyLang(LANG);
setupLinks();
setupReveal();
setupWatchDemo();
document.querySelectorAll("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });
