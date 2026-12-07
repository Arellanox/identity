/* ==== Datos de contacto ==== */
const NOMBRE = "Josue Del Aire";
const TITULO = "Trovador, baladista y música de tríos";
const TELEFONO = "+529932243652";            // formato internacional (México +52)
const WHATSAPP = "529932243652";               // sin + ni espacios
const MENSAJE = "Hola Josue, quiero agendar tu música para un evento.";
const MENSAJE_NFC = "¡Hola, Josue! 💫 Tu tarjeta NFC me enamoró a primer toque 😍 Quiero la mía, ¿me platicas cómo la hacemos? ✨";   // mensaje del botón "Quiero mi tarjeta NFC"

/* ==== Los slides: color, palabra y paleta del shader ==== */
const S = [
  { w:"Trovador", e:"Trovador",        t:"Trova y serenata con guitarra, a media voz.",
    c:"#B5651D", k:"#fff",    p:["#B5651D","#D98A2F","#6B3410","#C97A28"] },
  { w:"Balada",   e:"Baladista",       t:"Las románticas de siempre, cantadas al oído.",
    c:"#C2557A", k:"#fff",    p:["#C2557A","#E0708F","#7A2447","#D9668A"] },
  { w:"Tríos",    e:"Música de tríos", t:"Boleros y armonías para el momento exacto.",
    c:"#2B6A78", k:"#fff",    p:["#2B6A78","#3F8E9C","#123A47","#2F7A86"] },
  { w:"Cumbia",   e:"Fiestas",         t:"Cumbias para que se llene la pista.",
    c:"#F6C453", k:"#3A2400", p:["#F6C453","#FF9A2E","#FFD97A","#F2A93A"] },
  { w:"Salsa",    e:"Fiestas",         t:"Salsa y sabor para que nadie se quede sentado.",
    c:"#D6402F", k:"#fff",    p:["#D6402F","#F0612F","#8A1710","#E5502F"] },
  { w:"¡Y mucho<br>más!", two:true, e:"Y lo que pida tu evento", t:"Cuéntame qué celebras y armamos el repertorio juntos.",
    c:"#6D28D9", k:"#fff",    p:["#6D28D9","#C026D3","#2E1065","#8B3FE0"] }
];

const deck = document.getElementById("deck");
const dots = document.getElementById("dots");
const count = document.getElementById("count");
const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
const EASE = "cubic-bezier(.77,0,.18,1)";
let cur = 0, busy = false, timer, heroVisible = true;

/* ==== Split de texto ==== */
const splitChars = html => html.split("<br>").map(l =>
  `<span class="ln">${[...l].map(c => c === " " ? " " : `<span class="ch">${c}</span>`).join("")}</span>`).join("");
const splitWords = t => t.split(" ").map(w => `<span class="wd"><span class="ch">${w}</span></span>`).join(" ");

/* ==== Construcción del DOM ==== */
S.forEach((s, n) => {
  const d = document.createElement("section");
  d.className = "slide" + (n ? "" : " on");
  d.style.cssText = `--c:${s.c};--k:${s.k}`;
  d.innerHTML =
    `<div class="stage"><div class="shader"></div>` +
    `<div class="word${s.two ? " two" : ""}">${splitChars(s.w)}</div>` +
    `<div class="ring"></div><div class="ring"></div><div class="ring"></div>` +
    `<div class="disc"><i>JDA</i></div>` +
    `<p class="tag"><b>${splitWords(s.e)}</b><span class="tx">${splitWords(s.t)}</span></p></div>`;
  deck.appendChild(d);
  const b = document.createElement("b");
  if (!n) b.className = "on";
  dots.appendChild(b);
});
if (reduce) document.documentElement.classList.add("rm");

/* Entrada: las letras suben una por una. Salida: suben y desaparecen. */
const IN_EASE = "cubic-bezier(.16,1,.3,1)";
function textIn(slide, delay) {
  slide.querySelectorAll(".word .ch").forEach((c, i) => c.animate(
    [{ transform: "translateY(118%) rotate(7deg)" }, { transform: "translateY(0) rotate(0)" }],
    { duration: 850, delay: delay + i * 55, easing: IN_EASE, fill: "forwards" }));
  slide.querySelectorAll(".tag .ch").forEach((c, i) => c.animate(
    [{ transform: "translateY(118%)" }, { transform: "translateY(0)" }],
    { duration: 700, delay: delay + 350 + i * 45, easing: IN_EASE, fill: "forwards" }));
}
function textOut(slide) {
  slide.querySelectorAll(".ch").forEach((c, i) => c.animate(
    [{ transform: "translateY(0)" }, { transform: "translateY(-118%) rotate(-7deg)" }],
    { duration: 420, delay: i * 18, easing: "cubic-bezier(.7,0,.84,0)", fill: "forwards" }));
}
function resetText(slide) {
  slide.querySelectorAll(".ch").forEach(c => c.getAnimations().forEach(a => a.cancel()));
}

/* ==== Shaders (paper-design/shaders). Si falla, quedan los colores sólidos ==== */
const mounts = [];
(async () => {
  try {
    const P = await import("https://esm.sh/@paper-design/shaders@0.0.83");
    const canvasOk = !!document.createElement("canvas").getContext("webgl2");
    if (!canvasOk) return;
    S.forEach((s, n) => {
      const host = deck.children[n].querySelector(".shader");
      const uniforms = {
        u_colors: s.p.map(P.getShaderColorFromString),
        u_colorsCount: s.p.length,
        u_distortion: 0.85, u_swirl: 0.25, u_grainMixer: 0.15, u_grainOverlay: 0.1,
        u_fit: 2, u_scale: 1.2, u_rotation: 0, u_offsetX: 0, u_offsetY: 0,
        u_originX: 0.5, u_originY: 0.5, u_worldWidth: 0, u_worldHeight: 0
      };
      mounts[n] = new P.ShaderMount(host, P.meshGradientFragmentShader, uniforms, undefined, n === 0 && !reduce ? 0.5 : 0);
    });
  } catch (err) { console.warn("Shaders no disponibles, uso colores sólidos.", err); }
})();

/* ==== Navegación ==== */
function paint(n) {
  const s = S[n], r = document.documentElement.style;
  r.setProperty("--bg", s.c);
  r.setProperty("--ink", s.k);
  document.querySelector('meta[name="theme-color"]').content = s.c;
  count.textContent = `0${n + 1} / 0${S.length}`;
  [...dots.children].forEach((b, i) => (b.className = i === n ? "on" : ""));
}

function go(n, dir) {
  n = (n + S.length) % S.length;
  if (busy || n === cur) return;
  busy = true;
  const A = deck.children[cur], B = deck.children[n], dur = reduce ? 0 : 900;
  A.className = "slide prev";
  B.className = "slide on";
  paint(n);
  if (mounts[n] && !reduce) mounts[n].setSpeed(0.5);
  if (!dur) resetText(A);
  if (dur) {
    B.animate([{ clipPath: dir > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: dur, easing: EASE });
    textOut(A);
    textIn(B, 420);
  }
  setTimeout(() => {
    A.className = "slide";
    A.getAnimations({ subtree: true }).forEach(a => a.cancel());
    if (mounts[cur]) mounts[cur].setSpeed(0);   // el que sale se congela y no gasta batería
    cur = n;
    busy = false;
  }, dur + 30);
}
const step = d => { go(cur + d, d); restart(); };
function restart() {
  clearInterval(timer);
  if (!reduce) timer = setInterval(() => { if (heroVisible) go(cur + 1, 1); }, 5500);
}

document.getElementById("next").onclick = () => step(1);
document.getElementById("prev").onclick = () => step(-1);
addEventListener("keydown", e => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
let x0 = null;
const hero = document.getElementById("hero");
hero.addEventListener("pointerdown", e => { x0 = e.clientX; });
hero.addEventListener("pointerup", e => {
  if (x0 === null) return;
  const dx = e.clientX - x0; x0 = null;
  if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
});

/* El texto de abajo siempre queda por encima del pie, sin importar su altura */
const footEl = document.querySelector("footer");
const fitFoot = () => document.documentElement.style.setProperty("--foot", footEl.offsetHeight + "px");
fitFoot();
addEventListener("resize", fitFoot);
if (document.fonts) document.fonts.ready.then(fitFoot);

/* ==== Contacto ==== */
document.querySelectorAll("[data-wa]").forEach(a => {
  a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(MENSAJE)}`;
  a.target = "_blank"; a.rel = "noopener";
});

/* Foto del contacto: se precarga para que el botón responda al instante */
let photoB64 = "";
const fold = s => { let o = s.slice(0, 75); for (let i = 75; i < s.length; i += 74) o += "\r\n " + s.slice(i, i + 74); return o; };
try {
  fetch("img/avatar.jpg").then(r => (r.ok ? r.blob() : null)).then(b => {
    if (!b) return;
    const fr = new FileReader();
    fr.onload = () => { photoB64 = String(fr.result).split(",")[1] || ""; };
    fr.readAsDataURL(b);
  }).catch(() => {});
} catch (e) {}

const saveContact = () => {
  const vcf = [
    "BEGIN:VCARD", "VERSION:3.0",
    `FN:${NOMBRE}`, "N:Del Aire;Josue;;;",
    `TITLE:${TITULO}`,
    `TEL;TYPE=CELL,VOICE:${TELEFONO}`,
    ...(photoB64 ? [fold("PHOTO;ENCODING=b;TYPE=JPEG:" + photoB64)] : []),
    "END:VCARD"
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([vcf], { type: "text/vcard;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = "Josue-Del-Aire.vcf";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
};

document.querySelectorAll("[data-nfc]").forEach(a => {
  a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(MENSAJE_NFC)}`;
  a.target = "_blank"; a.rel = "noopener";
});
document.querySelectorAll("[data-save]").forEach(b => { b.onclick = saveContact; });

/* ==== Reproductor de audio ==== */
const au = document.getElementById("au"), player = document.getElementById("player"), playBtn = document.getElementById("play");
const seek = document.getElementById("seek"), curT = document.getElementById("cur"), durT = document.getElementById("dur");
const ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.2"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>';
const bars = player.querySelector(".bars");
for (let i = 0; i < 30; i++) {
  const b = document.createElement("i");
  b.style.cssText = `--h:${(28 + Math.random() * 72).toFixed(0)}%;--d:${(-Math.random()).toFixed(2)}s`;
  bars.appendChild(b);
}
playBtn.innerHTML = ICON_PLAY;
const mmss = t => isFinite(t) ? Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0") : "--:--";
const sub = player.querySelector(".pl-sub");
const failAudio = () => {
  sub.textContent = "Audio no disponible por ahora";
  durT.textContent = "--:--";
  player.classList.remove("on");
  playBtn.innerHTML = ICON_PLAY;
  console.error("No se pudo cargar el audio:", au.currentSrc || au.src);
};
au.addEventListener("error", failAudio);
playBtn.onclick = () => {
  if (!au.getAttribute("src")) return;
  if (au.paused) { const p = au.play(); if (p && p.catch) p.catch(failAudio); }
  else au.pause();
};
au.addEventListener("play", () => { player.classList.add("on"); playBtn.innerHTML = ICON_PAUSE; playBtn.setAttribute("aria-label", "Pausar"); });
["pause", "ended"].forEach(ev => au.addEventListener(ev, () => { player.classList.remove("on"); playBtn.innerHTML = ICON_PLAY; playBtn.setAttribute("aria-label", "Reproducir"); }));
au.addEventListener("loadedmetadata", () => { durT.textContent = mmss(au.duration); });
au.addEventListener("timeupdate", () => {
  curT.textContent = mmss(au.currentTime);
  if (au.duration) seek.value = Math.round(au.currentTime / au.duration * 1000);
});
seek.addEventListener("input", () => { if (au.duration) au.currentTime = seek.value / 1000 * au.duration; });

/* ==== Lista de canciones (se lee de canciones.json) ==== */
const DEFAULT_TRACKS = [{ titulo: "Casi perfecto", archivo: "audio/casi-perfecto.mp3" }];
const plTitle = document.getElementById("plTitle"), trackList = document.getElementById("tracks");
let tracks = [], ti = 0;
const invite = document.getElementById("invite");
const SHARE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"/></svg>';
const slugDe = t => t.archivo.split("/").pop().replace(/\.[^.]+$/, "");   // "audio/mi-cumbia.mp3" -> "mi-cumbia"

/* ==== Compartir una canción: el enlace lleva directo a esa canción ==== */
const FRASES = [
  t => `Mira esta canción, está buenísima 😍🎶 «${t.titulo}» — ${NOMBRE}`,
  t => `Escucha «${t.titulo}» de ${NOMBRE} 🎸✨ Creo que te va a encantar 😉`,
  t => `Esta canción me puso a suspirar 🥰 «${t.titulo}», de ${NOMBRE}. Dale play 👇`
];
async function compartirCancion(t) {
  const base = location.origin === "null" ? location.href.split("#")[0].split("?")[0] : location.origin + location.pathname;
  const url = `${base}?c=${encodeURIComponent(slugDe(t))}#escucha`;
  const texto = FRASES[Math.floor(Math.random() * FRASES.length)](t);
  if (navigator.share) {
    try { await navigator.share({ title: `${t.titulo} — ${NOMBRE}`, text: texto, url }); } catch (e) { /* cerró el menú */ }
    return;
  }
  try { await navigator.clipboard.writeText(`${texto}\n${url}`); avisar("Texto y enlace copiados"); }
  catch (e) { window.prompt("Copia y comparte:", `${texto}\n${url}`); }
}
document.getElementById("plShare").onclick = () => { if (tracks[ti]) compartirCancion(tracks[ti]); };

/* Si llegan por un enlace compartido (?c=nombre-del-archivo): ir directo al reproductor con esa canción */
function abrirCompartida() {
  const c = new URLSearchParams(location.search).get("c");
  if (!c) return;
  const i = tracks.findIndex(t => slugDe(t) === c);
  if (i < 0) return;
  loadTrack(i, false);
  const sec = document.getElementById("escucha");
  try { sec.scrollIntoView({ behavior: "instant", block: "start" }); } catch (e) { sec.scrollIntoView(); }
  invite.textContent = "Toca ▶ para escuchar «" + tracks[i].titulo + "»";
  invite.hidden = false;
  playBtn.classList.add("invite");
  const p = au.play();                       // en la computadora suele sonar sola; en el celular hace falta un toque
  if (p && p.catch) p.catch(e => { if (!e || e.name !== "NotAllowedError") failAudio(); });
}
au.addEventListener("play", () => { invite.hidden = true; playBtn.classList.remove("invite"); });
function loadTrack(i, play) {
  ti = i;
  const t = tracks[i];
  plTitle.textContent = t.titulo;
  sub.textContent = t.genero ? NOMBRE + " · " + t.genero : NOMBRE;
  au.src = t.archivo;
  seek.value = 0; curT.textContent = "0:00"; durT.textContent = "--:--";
  [...trackList.children].forEach((li, k) => li.querySelector("button").classList.toggle("cur", k === i));
  if (play) { const p = au.play(); if (p && p.catch) p.catch(failAudio); }
}
function setupTracks(list) {
  tracks = list.filter(t => t && t.titulo && t.archivo);
  if (!tracks.length) tracks = DEFAULT_TRACKS;
  trackList.innerHTML = "";
  tracks.forEach((t, i) => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.className = "track";
    b.innerHTML = '<span class="tn"></span><span class="tt"></span><span class="tg"></span><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>';
    b.querySelector(".tn").textContent = String(i + 1);
    b.querySelector(".tt").textContent = t.titulo;
    b.querySelector(".tg").textContent = t.genero || "";
    b.onclick = () => { if (i === ti && au.getAttribute("src")) playBtn.onclick(); else loadTrack(i, true); };
    const sb = document.createElement("button");
    sb.type = "button"; sb.className = "tshare";
    sb.setAttribute("aria-label", "Compartir «" + t.titulo + "»");
    sb.innerHTML = SHARE_ICON;
    sb.onclick = () => compartirCancion(t);
    li.className = "trow";
    li.appendChild(b);
    li.appendChild(sb);
    trackList.appendChild(li);
  });
  trackList.hidden = tracks.length < 2;      // con una sola canción no hace falta la lista
  loadTrack(0, false);
  abrirCompartida();
}
au.addEventListener("ended", () => { if (tracks.length > 1) loadTrack((ti + 1) % tracks.length, true); });
try {
  fetch("canciones.json", { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(d => setupTracks(d.canciones || []))
    .catch(e => { console.warn("No se pudo leer canciones.json, uso la canción por defecto:", e); setupTracks(DEFAULT_TRACKS); });
} catch (e) { setupTracks(DEFAULT_TRACKS); }

/* ==== Pausar el slider si no se ve + aparición al hacer scroll ==== */
document.documentElement.classList.add("js");
if ("IntersectionObserver" in window) {
  new IntersectionObserver(e => { heroVisible = e[0].isIntersecting; }, { threshold: 0.2 }).observe(hero);
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
  document.querySelectorAll(".rv").forEach(el => io.observe(el));
} else {
  document.querySelectorAll(".rv").forEach(el => el.classList.add("in"));
}

/* ==== Contadores y escalonado (solo secciones de abajo) ==== */
document.querySelectorAll(".grid, .steps").forEach(g => [...g.children].forEach((c, i) => c.style.setProperty("--i", i)));
const withCommas = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
function countUp(el) {
  const end = +el.dataset.count, pre = el.dataset.prefix || "", dur = +el.dataset.dur || 1400, t0 = performance.now();
  (function tick(t) {
    const p = Math.min(1, (t - t0) / dur), e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
    el.textContent = pre + withCommas(Math.round(end * e));
    if (p < 1) requestAnimationFrame(tick);
    else { const c = el.closest(".price-card"); if (c) c.classList.add("done"); }
  })(t0);
}
if (!reduce && "IntersectionObserver" in window) {
  const counters = document.querySelectorAll("[data-count]");
  counters.forEach(el => { el.textContent = (el.dataset.prefix || "") + "0"; });
  const co = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target); }
  }), { threshold: 0.6 });
  counters.forEach(el => co.observe(el));
}

/* ==== Parallax suave de las fotos ==== */
const phImgs = [...document.querySelectorAll(".ph img")];
if (!reduce && phImgs.length) {
  let queued = false;
  const upd = () => {
    queued = false;
    const vh = innerHeight;
    phImgs.forEach(im => {
      const r = im.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      im.style.setProperty("--py", ((r.top + r.height / 2 - vh / 2) * -0.05).toFixed(1) + "px");
    });
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(upd); } }, { passive: true });
  upd();
}

/* ==== Entrada individual de cada tarjeta ==== */
const cardIO = ("IntersectionObserver" in window) ? new IntersectionObserver(es => {
  let k = 0;
  es.filter(e => e.isIntersecting)
    .sort((a, b) => (a.boundingClientRect.top - b.boundingClientRect.top) || (a.boundingClientRect.left - b.boundingClientRect.left))
    .forEach(e => {
      e.target.style.transitionDelay = Math.min(k++, 5) * 90 + "ms";   // las que aparecen juntas salen en cascada
      e.target.classList.add("in");
      cardIO.unobserve(e.target);
    });
}, { threshold: 0.2, rootMargin: "0px 0px -6% 0px" }) : null;
function watchCards(root) {
  root.querySelectorAll(".card, .steps li").forEach(el => {
    if (cardIO && !reduce) cardIO.observe(el); else el.classList.add("in");
  });
}
watchCards(document);

/* ==== Fechas especiales (se leen de fechas.json) ==== */
const ACENTOS = ["#E39A3B", "#E0708F", "#59B4C0", "#F0612F", "#F6C453", "#C58BFF"];
function proximaOcurrencia(f, hoy) {
  const fechaEn = y => {
    if (f.dia) return new Date(y, f.mes - 1, f.dia);
    const primero = new Date(y, f.mes - 1, 1);
    const desfase = (f.diaSemana - primero.getDay() + 7) % 7;
    return new Date(y, f.mes - 1, 1 + desfase + (f.semana - 1) * 7);
  };
  let d = fechaEn(hoy.getFullYear());
  if (d < hoy) d = fechaEn(hoy.getFullYear() + 1);
  return d;
}
function proximasFechas(data, ahora) {
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  return data.fechas
    .map(f => { const d = proximaOcurrencia(f, hoy); return { ...f, fecha: d, dias: Math.round((d - hoy) / 864e5) }; })
    .sort((a, b) => a.dias - b.dias)
    .slice(0, data.maximo || 6);
}
const secFechas = document.getElementById("fechas");
function pintarFechas(data) {
  const lista = proximasFechas(data, new Date());
  document.getElementById("fechas-leyenda").textContent = data.leyenda || "";
  document.getElementById("fechas-cierre").textContent = data.cierre || "";
  document.getElementById("fechas-grid").innerHTML = lista.map((f, i) => {
    const cuando = f.fecha.toLocaleDateString("es-MX", { day: "numeric", month: "long" });
    const num = f.dias === 0
      ? '<span class="n">¡Hoy!</span>'
      : `<span class="n" data-count="${f.dias}" data-dur="${Math.min(2000, 700 + f.dias * 4)}">${f.dias}</span><span class="u">${f.dias === 1 ? "día" : "días"}</span>`;
    return `<article class="card date-card${i === 0 ? " next" : ""}" style="--a:${ACENTOS[i % ACENTOS.length]};--i:${i}">` +
      (i === 0 ? '<span class="badge">Próxima</span>' : "") +
      `<div>${num}</div><h3>${f.nombre}</h3><p>${cuando}${f.nota ? " · " + f.nota : ""}</p></article>`;
  }).join("");
  secFechas.hidden = false;
  watchCards(secFechas);
  if (!reduce && "IntersectionObserver" in window) {
    const els = secFechas.querySelectorAll("[data-count]");
    els.forEach(el => { el.textContent = "0"; });
    const io2 = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { countUp(e.target); io2.unobserve(e.target); }
    }), { threshold: 0.6 });
    els.forEach(el => io2.observe(el));
  }
}
fetch("fechas.json", { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(pintarFechas).catch(err => {
  console.warn("No se pudo leer fechas.json:", err);
  if (typeof location !== "undefined" && location.protocol === "file:") {
    document.getElementById("fechas-grid").innerHTML = '<p class="dates-error">Para ver las fechas, abre la tarjeta desde GitHub Pages o con un servidor local: el navegador no deja leer fechas.json al abrir el archivo directo.</p>';
    secFechas.hidden = false;
  }
});

/* ==== Botón de compartir ==== */
const toast = document.getElementById("toast");
let toastTimer;
function avisar(msg) {
  toast.textContent = msg; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}
async function compartir() {
  const url = location.origin + location.pathname;
  const datos = { title: `${NOMBRE} — ${TITULO}`, text: `Mira la tarjeta de ${NOMBRE}: ${TITULO}.`, url };
  if (navigator.share) {
    try { await navigator.share(datos); } catch (e) { /* la persona cerró el menú */ }
    return;
  }
  try { await navigator.clipboard.writeText(url); avisar("Enlace copiado"); }
  catch (e) { window.prompt("Copia el enlace de la tarjeta:", url); }
}
document.querySelectorAll("[data-share]").forEach(b => { b.onclick = compartir; });

/* ==== Pista de scroll: si nadie ha bajado, la página se asoma hacia abajo (una o dos veces) ==== */
if (!reduce && !location.hash && !new URLSearchParams(location.search).has("c")) {
  const asomar = () => {
    if (scrollY > 10 || !heroVisible) return;           // ya bajaron o no están viendo la portada
    scrollBy({ top: 90, behavior: "smooth" });
    setTimeout(() => { if (scrollY > 10 && scrollY <= 120) scrollTo({ top: 0, behavior: "smooth" }); }, 750);
  };
  setTimeout(asomar, 6000);
  setTimeout(asomar, 16000);
}

paint(0);
restart();
if (!reduce) (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => textIn(deck.children[0], 150));
