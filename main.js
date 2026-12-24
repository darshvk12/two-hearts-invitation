(function () {
  const C = window.INVITE, $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], TAU = Math.PI * 2;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, clamp = v => Math.min(1, Math.max(0, v)), smooth = t => t * t * (3 - 2 * t);
  const make = (t, a, ...k) => { const e = document.createElement(t); Object.assign(e, a); e.append(...k); return e; };
  document.documentElement.classList.add("js"); document.title = `${C.bride} weds ${C.groom}`;
  const text = { ...C, venue: C.venue.name, address: C.venue.address }; $$("[data-t]").forEach(e => e.textContent = text[e.dataset.t]);
  $("#map").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(C.venue.mapQuery);

  // A personal link ends in #for=Sharma family. The part after # stays in the guest's browser.
  let guest = ""; try { guest = decodeURIComponent((location.hash.match(/for=([^&]*)/) || [])[1] || "").replace(/\s+/g, " ").trim().slice(0, 60); } catch (e) {}
  $$(".dear").forEach(e => { e.textContent = `Dear ${guest || "family and friends"},`; e.hidden = false; });
  addEventListener("hashchange", () => location.reload());

  // function times, and saving them to a calendar
  const when = f => { const [y, m, d, h, i] = f.start.split(/[-T:]/).map(Number), t = new Date(Date.UTC(y, m - 1, d, h, i)), part = o => t.toLocaleString("en-US", { timeZone: "UTC", ...o }); return { date: `${part({ weekday: "long" })}, ${d} ${part({ month: "short" })}`, time: `${h % 12 || 12}:${String(i).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}` }; };
  function save(f) { const a = new Date(f.start + ":00+05:30"), b = new Date(+a + f.hours * 36e5), z = t => t.toISOString().replace(/[-:]|\.\d+/g, ""), title = `${f.name}: ${C.bride} weds ${C.groom}`;
    if (!/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)) { open("https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${z(a)}/${z(b)}`, location: f.venue }), "_blank", "noopener"); return; }
    const esc = s => s.replace(/([\\;,])/g, "\\$1"), ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Two hearts//Invitation//EN", "BEGIN:VEVENT", `UID:${f.art}-${z(a)}@two-hearts`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(a)}`, `DTEND:${z(b)}`, `SUMMARY:${esc(title)}`, `LOCATION:${esc(f.venue)}`, "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })), link = make("a", { href: url, download: f.name + ".ics" }); document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 9000); }

  // functions, photos, form
  const list = $(".list"), rows = make("div", {});
  C.functions.forEach(f => { const dl = make("dl", {}), w = when(f); [["Date", w.date], ["Time", w.time], ["Venue", f.venue]].forEach(([a, b]) => dl.append(make("dt", { textContent: a }), make("dd", { textContent: b })));
    rows.append(make("div", { className: "fn" }, make("div", { className: "info fx" }, make("h3", { textContent: f.name }), dl, make("button", { type: "button", className: "cal", textContent: "Add to calendar", ariaLabel: `Add ${f.name} to calendar`, onclick: () => save(f) })), make("img", { className: "fx", src: `art/${f.art}.webp`, alt: "", width: 600, height: 600, style: "height:auto" })));
    $("fieldset").append(make("label", {}, make("input", { type: "checkbox", name: "fn", value: f.name, checked: true }), f.name)); });
  list.append(rows); C.photos.forEach(p => $(".gallery").append(make("div", { className: "shot" }, make("img", { src: p.src, alt: p.alt, decoding: "async" }))));
  for (let i = 1; i <= 20; i++) $("select").append(make("option", { textContent: i }));
  const form = $("form"), err = $(".err"); form.elements.name.value = guest;
  form.onsubmit = e => { e.preventDefault(); const d = new FormData(form), name = d.get("name").trim(), fn = d.getAll("fn"), n = d.get("count");
    if (!name) { err.textContent = "Add your name so we know who is coming."; form.elements.name.focus(); return; } if (!fn.length) { err.textContent = "Pick at least one function."; return; } err.textContent = "";
    open(`https://wa.me/${C.whatsapp}?text=` + encodeURIComponent(`Namaste! ${name} here. ${n === "1" ? "I" : n + " of us"} will be joining ${C.bride} and ${C.groom} for: ${fn.join(", ")}.`), "_blank", "noopener"); };

  // a picture that fails to load gets two more tries
  $$("img").forEach(i => { let n = 0; const src = i.getAttribute("src"), again = () => { if (n++ < 2) setTimeout(() => { i.src = src + "?retry=" + n; }, 700 * n); }; i.addEventListener("error", again); if (i.complete && !i.naturalWidth) again(); });

  // scalloped venue card
  const plaque = g => { let d = `M${40 + g} ${552 - g}V250`; const n = 9, pt = t => [300 - Math.cos(Math.PI * t) * (260 - g), 250 - Math.sin(Math.PI * t) * (215 - g)]; for (let i = 0; i < n; i++) { const p = pt(i / n), q = pt((i + 1) / n), r = Math.hypot(q[0] - p[0], q[1] - p[1]) * .52; d += `A${r} ${r} 0 0 1 ${q[0]} ${q[1]}`; } return d + `V${552 - g}Z`; };
  $(".plaque .a").setAttribute("d", plaque(0)); $(".plaque .b").setAttribute("d", plaque(12));

  // flower string between the functions
  function string() { const s = $(".string"), h = list.offsetHeight, x = y => 40 + Math.sin(y / 118) * 17, col = ["#C2183F", "#E9A21B", "#D9568C", "#F7E3B0"]; let d = "", o = ""; for (let y = 0; y <= h; y += 12) d += `${y ? "L" : "M"}${x(y).toFixed(1)} ${y}`; for (let y = 8, i = 0; y < h; y += 22, i++) o += i % 5 === 0 ? `<g transform="translate(${x(y)} ${y})" fill="${col[i % 3]}">${[0, 72, 144, 216, 288].map(a => `<circle r="4.6" cx="4.6" transform="rotate(${a})"/>`).join("")}<circle r="3" fill="#FFF0B0"/></g>` : `<circle cx="${x(y)}" cy="${y}" r="${i % 2 ? 3 : 4}" fill="${col[i % 4]}"/>`; s.innerHTML = `<path d="${d}" fill="none" stroke="#A8702A" stroke-width="1.5"/>${o}`; }

  // split headings into letters and the note into words, so each can follow the scroll
  function split(root, letters) { let n = 0; const walk = node => [...node.childNodes].forEach(k => { if (k.nodeType === 1) { if (!k.classList.contains("script")) walk(k); return; } if (k.nodeType !== 3 || !k.textContent.trim()) return;
      const out = document.createDocumentFragment(); k.textContent.split(/(\s+)/).forEach(s => { if (!s.trim()) { out.append(s ? " " : ""); return; } const w = make("span", { className: "w" }); if (letters) [...s].forEach(ch => { const e = make("span", { className: "ch", textContent: ch }); e.style.setProperty("--i", n++); w.append(e); }); else { w.textContent = s; w.style.setProperty("--i", n++); } out.append(w); }); k.replaceWith(out); }); if (letters) root.setAttribute("aria-label", root.innerText.replace(/\s+/g, " ").trim()); walk(root); root.style.setProperty("--n", n); }
  $$(".split, .names h1").forEach(e => split(e, true)); split($(".note"), false);
  $$(".mandala").forEach(s => { let o = ""; [[24, 188, 34], [16, 142, 34], [12, 98, 30]].forEach(([n, r, l]) => { for (let i = 0; i < n; i++) o += `<path transform="rotate(${i * 360 / n})" d="M0 ${-r + l}C${l * .62} ${-r + l * .8} ${l * .34} ${-r + l * .32} 0 ${-r}C${-l * .34} ${-r + l * .32} ${-l * .62} ${-r + l * .8} 0 ${-r + l}Z"/>`; o += `<circle r="${r - l - 3}"/>`; }); s.innerHTML = o; });
  $$(".card > :not(svg), .rsvp form > label, .rsvp fieldset label, .rsvp legend, .rsvp .btn").forEach(e => e.classList.add("fx")); $$(".fn").forEach((r, i) => r.style.setProperty("--s", i % 2 ? -1 : 1));

  // Scroll engine. S follows the real scroll position with a little inertia; every effect is worked out from S.
  const ease = (t, a, b) => smooth(clamp((t - a) / (b - a))), put = (e, k, v) => { v = Math.round(v * 1e4) / 1e4; const s = e.fxv || (e.fxv = {}); if (s[k] !== v) { s[k] = v; e.style.setProperty(k, v); } };
  const el = { hero: $("#hero"), swag: $(".swag"), hearts: $("#hearts"), heartsH: $("#hearts h2"), card: $(".card"), bloom: $("#bloom"), bloomH: $("#bloom h2"), portrait: $(".portrait"), note: $(".note"), moments: $("#moments"), momentsH: $("#moments h2"), track: $(".gallery"), plaque: $(".plaque"), finale: $("#finale"), end: $(".end"), night: $(".night"), baraat: $(".baraat"), tip: $(".tip"), sound: $("#sound"), rsvp: $(".rsvp") };
  const shots = $$(".shot"), mand = $$(".mandala"), arts = $$(".fn img"), pinned = new Set($$(".stage .split")), items = $$(".fx, .split").filter(e => !pinned.has(e)); let G = new Map(), vh, vw, S = scrollY, V = 0, zone = "hero", walk = 0, busy = false, prev = 0;
  const top = e => { let y = 0; while (e) { y += e.offsetTop; e = e.offsetParent; } return y; };
  function layout() { vh = innerHeight; vw = document.documentElement.clientWidth; if (!still) el.moments.style.height = vh + Math.max(0, el.track.scrollWidth - vw) * 1.15 + "px"; G = new Map(); [...items, ...Object.values(el), list, ...arts].forEach(e => { if (e.offsetParent !== undefined) G.set(e, { y: top(e), h: e.offsetHeight }); }); shots.forEach(e => G.set(e, { x: e.offsetLeft + e.offsetWidth / 2 })); }
  const seen = (e, a, b) => { const g = G.get(e); return clamp((S + vh * a - g.y) / (vh * (a - b))); }, enter = e => (S + vh - G.get(e).y) / vh, pin = e => { const g = G.get(e); return clamp((S - g.y) / (g.h - vh)); };
  function draw() {
    items.forEach(e => { const g = G.get(e); if (g.y > S + vh * 1.3 || g.y + g.h < S - vh * .5) { put(e, "--e", g.y > S ? 0 : 1); return; } put(e, "--e", smooth(seen(e, .98, e.classList.contains("split") ? .58 : .72))); });
    let t = pin(el.hero); put(el.hero, "--p", ease(t, 0, .55)); put(el.hero, "--z", ease(t, .66, 1)); put(el.swag, "--e", ease(seen(el.swag, 1, .55), 0, 1)); put(el.swag, "--v", V);
    t = pin(el.hearts); const p = ease(t, .02, .68); put(el.heartsH, "--e", ease(enter(el.hearts), .3, 1)); put(el.hearts, "--p", p); put(el.hearts, "--z", ease(t, .7, 1)); put(el.hearts, "--bob", p < 1 ? Math.abs(Math.sin(p * 22)) : 0);
    put(el.card, "--e", smooth(seen(el.card, 1, .3)));
    t = enter(el.bloom); put(el.bloomH, "--e", ease(t, .45, 1.15)); put(el.bloom, "--p", ease(t, .55, 1.6)); put(el.bloom, "--z", clamp((t - 1) / 1.3)); put(el.bloom, "--v", V);
    const L = G.get(list), q = clamp((S + vh * .78 - L.y) / L.h), y = q * L.h; put(list, "--p", q); el.tip.style.transform = `translate(${(Math.sin(y / 118) * 17).toFixed(1)}px,${y.toFixed(1)}px)`; el.tip.style.opacity = q > 0 && q < 1 ? 1 : 0; arts.forEach(e => { const g = G.get(e); put(e, "--d", Math.max(-1, Math.min(1, (S + vh / 2 - g.y - g.h / 2) / vh))); });
    put(el.portrait, "--e", ease(seen(el.portrait, .72, .12), 0, 1)); put(el.note, "--e", seen(el.note, .85, .35)); mand.forEach(e => put(e, "--turn", S * .045));
    t = pin(el.moments); put(el.momentsH, "--e", ease(enter(el.moments), .4, 1)); const x = -Math.max(0, el.track.scrollWidth - vw) * t; el.track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; shots.forEach(e => put(e, "--q", Math.max(-1.2, Math.min(1.2, (G.get(e).x + x - vw / 2) / vw))));
    put(el.plaque, "--e", smooth(seen(el.plaque, 1, .45))); put(el.plaque, "--p", seen(el.plaque, .65, .1));
    t = enter(el.finale); put(el.end, "--e", ease(t, .6, 1.15)); $$(".end .split").forEach(e => put(e, "--e", ease(t, .75, 1.35))); put(el.night, "--e", ease(t, .6, 1.3)); walk = t = pin(el.finale); const w = el.baraat.offsetWidth, end = Math.min((vw - w) * .72, vw - w * 1.02); el.baraat.style.transform = `translate(${(-w + (vw < w ? vw + w * .01 : end + w) * clamp((t - .08) / .84)).toFixed(1)}px,${(Math.abs(Math.sin(t * 46)) * -5).toFixed(1)}px)`;
    put(el.sound, "--g", clamp(S / (document.documentElement.scrollHeight - vh)));
    zone = enter(el.finale) > .35 ? "none" : enter(el.rsvp) > .5 ? "few" : enter(el.moments) > .5 ? "few" : enter(el.bloom) > .5 && S < G.get(list).y - vh * .4 ? "bloom" : enter(el.hearts) > .4 && enter(el.card) < .3 ? "hearts" : "few";
  }
  function frame(n) { const dt = Math.min(.25, (n - prev) / 1000 || .016), d = scrollY - S; prev = n; S += d * (1 - Math.exp(-dt * 9)); if (Math.abs(scrollY - S) < .4) S = scrollY; const v = Math.max(-1, Math.min(1, d / (vh * .5))); V += (v - V) * (1 - Math.exp(-dt * 6)); if (Math.abs(V) < .002 && S === scrollY) V = 0; draw(); if (S !== scrollY || V) requestAnimationFrame(frame); else busy = false; }
  const wake = () => { if (!busy && !still) { busy = true; prev = performance.now(); requestAnimationFrame(frame); } };
  function reset() { layout(); if (still) { $$(".hero, .hearts, .bloom, .functions .list, .plaque").forEach(e => e.style.setProperty("--p", 1)); return; } draw(); wake(); }

  // petals and fireworks, only while on screen
  function layer(id, step) { const k = $(id), c = k.getContext("2d"); let on = false, last = 0, W, H; const size = () => { const q = Math.min(devicePixelRatio || 1, 1.5); W = k.clientWidth; H = k.clientHeight; k.width = W * q; k.height = H * q; c.setTransform(q, 0, 0, q, 0, 0); }; size(); addEventListener("resize", size); const run = n => { if (!on) return; const dt = Math.min(.05, (n - last) / 1000); last = n; c.clearRect(0, 0, W, H); step(c, W, H, dt); if (!still) requestAnimationFrame(run); }; new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(run); } on = v; }).observe(k); }
  const PAL = { hearts: ["#C2183F", "#E4607C", "#F6A9B4", "#A80F2F"], bloom: ["#FFF2B4", "#F2C945", "#FFFFFF", "#F7B6BE"], few: ["#D9506E", "#F08FA0", "#C2183F", "#F6A413"] }, COUNT = { hearts: 42, bloom: 36, few: 9, none: 0 };
  const petals = Array.from({ length: 42 }, (_, i) => ({ x: Math.random(), y: -.1 - Math.random(), s: 5 + Math.random() * 8, v: .05 + Math.random() * .07, a: Math.random() * 6, k: Math.floor(Math.random() * 4), c: PAL.few[i % 4], on: false }));
  if (!still) layer("#petals", (c, W, H, dt) => petals.forEach((p, i) => { const want = i < COUNT[zone]; if (!p.on) { if (!want) return; p.on = true; p.f = 0; p.y = Math.random(); p.x = Math.random(); p.c = PAL[zone][p.k]; }
    p.f = clamp(p.f + (want ? dt * 2 : -dt * 1.6)); if (!p.f) { p.on = false; return; }
    p.y += (p.v - V * (.5 + p.s * .05)) * dt; p.x += V * Math.sin(p.a) * dt * .12; p.a += dt * (1.3 + Math.abs(V) * 5); if (p.y > 1.05 || p.y < -1) { p.on = want; p.y = -.05; p.x = Math.random(); if (want) p.c = PAL[zone][p.k]; else return; } if (p.y < -.05) return;
    c.save(); c.translate(p.x * W + Math.sin(p.a) * 26, p.y * H); c.rotate(p.a); c.scale(1, .45 + .5 * Math.abs(Math.sin(p.a * 1.4))); c.globalAlpha = p.f; c.fillStyle = p.c; c.beginPath(); c.moveTo(0, -p.s); c.bezierCurveTo(p.s, -p.s * .7, p.s * .9, p.s * .7, 0, p.s); c.bezierCurveTo(-p.s * .9, p.s * .7, -p.s, -p.s * .7, 0, -p.s); c.fill(); c.restore(); }));
  const bursts = []; let wait = 0; const spark = (W, H, age) => { const col = [["255,214,120", "255,150,60"], ["255,120,150", "255,214,150"], ["255,180,90", "255,236,190"]][Math.floor(Math.random() * 3)], n = 70, R = Math.min(W, H) * (.13 + Math.random() * .13); return { x: W * (.05 + Math.random() * .9), y: H * (.4 + Math.random() * .26), t: age || 0, R, col, p: Array.from({ length: n }, (_, i) => [i / n * TAU + Math.random() * .1, i % 3 === 0 ? .55 : .82 + Math.random() * .2]) }; };
  layer("#fire", (c, W, H, dt) => { if (!bursts.length) for (let i = 0; i < 6; i++) bursts.push(spark(W, H, .3 + i * .25)); wait -= dt; if (wait < 0 && bursts.length < (walk > .85 ? 13 : 9)) { bursts.push(spark(W, H)); wait = (walk > .85 ? .14 : .32) + Math.random() * .3; } c.globalCompositeOperation = "lighter"; c.lineCap = "round"; for (let i = bursts.length; i--;) { const b = bursts[i]; b.t += dt; const g = 1 - Math.exp(-b.t * 3.2), f = clamp(1.25 - b.t / 2.1); if (f <= 0) { bursts.splice(i, 1); continue; } const gl = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.R); gl.addColorStop(0, `rgba(${b.col[0]},${.2 * f})`); gl.addColorStop(1, `rgba(${b.col[0]},0)`); c.fillStyle = gl; c.fillRect(b.x - b.R, b.y - b.R, b.R * 2, b.R * 2); b.p.forEach((p, j) => { const r = b.R * p[1] * g, r0 = r * (.35 + .4 * clamp(b.t / 1.5)), dy = b.t * b.t * 9, x = Math.cos(p[0]), y = Math.sin(p[0]); c.strokeStyle = `rgba(${b.col[j % 2]},${.55 * f})`; c.lineWidth = 1.2; c.beginPath(); c.moveTo(b.x + x * r0, b.y + y * r0 + dy * .4); c.lineTo(b.x + x * r, b.y + y * r + dy); c.stroke(); c.fillStyle = `rgba(255,246,215,${f})`; c.beginPath(); c.arc(b.x + x * r, b.y + y * r + dy, 1.7, 0, TAU); c.fill(); }); } c.globalCompositeOperation = "source-over"; });

  // countdown and music
  const K = {}; $$("[data-k]").forEach(e => K[e.dataset.k] = e); const tick = () => { const q = Math.max(0, Math.floor((new Date(C.weddingISO) - Date.now()) / 1000)), z = v => String(v).padStart(2, "0"); K.d.textContent = Math.floor(q / 86400); K.h.textContent = z(Math.floor(q / 3600) % 24); K.m.textContent = z(Math.floor(q / 60) % 60); K.s.textContent = z(q % 60); }; tick(); setInterval(tick, 1000);
  const song = new Audio(); song.preload = "none"; song.src = "assets/music.mp3"; song.loop = true; song.volume = .5; const b = $("#sound"), face = () => { const l = song.paused ? "Play music" : "Pause music"; b.setAttribute("aria-label", l); b.title = l; b.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${song.paused ? "M9 18a3 3 0 11-2-2.800V5l13-2v12.500a3 3 0 11-2-2.800V7L9 8.500z" : "M6 4h4v16H6zM14 4h4v16h-4z"}"/></svg>`; }; b.onclick = () => song.paused ? song.play().catch(() => {}) : song.pause(); song.onplay = song.onpause = face; face();

  // quick menu: a soft veil hides the jump, so guests do not fly past the whole page
  const menu = $("#menu"), places = $("#places"), veil = $("#veil"), shut = back => { places.hidden = true; menu.setAttribute("aria-expanded", "false"); if (back) menu.focus(); };
  const pos = e => still ? e.getBoundingClientRect().top + scrollY : top(e);
  [["Invitation", ".card", e => pos(e) - vh * .05], ["Functions", "#functions", e => pos(e)], ["Photos", "#moments", e => pos(e) + 2], ["Venue", ".plaque", e => pos(e) - vh * .1], ["RSVP", "#rsvp", e => pos(e)], ["Countdown", "#finale", e => pos(e) + (e.offsetHeight - vh) * .9]].forEach(([name, q, y]) => places.append(make("button", { type: "button", textContent: name, onclick: () => { shut(); veil.classList.add("on"); setTimeout(() => { const e = $(q); scrollTo({ top: y(e), behavior: "instant" }); S = scrollY; V = 0; if (!still) draw(); const h = e.querySelector("h2, h3") || e; h.tabIndex = -1; h.style.outline = "none"; h.focus({ preventScroll: true }); setTimeout(() => veil.classList.remove("on"), 120); }, still ? 0 : 270); } })));
  menu.onclick = () => { const go = places.hidden; places.hidden = !go; menu.setAttribute("aria-expanded", go); if (go) places.firstElementChild.focus({ preventScroll: true }); };
  addEventListener("keydown", e => { if (e.key === "Escape" && !places.hidden) shut(true); }); addEventListener("pointerdown", e => { if (!places.hidden && !places.contains(e.target) && !menu.contains(e.target)) shut(); });

  let width = 0; string(); reset(); addEventListener("scroll", wake, { passive: true }); addEventListener("resize", () => { if (width !== innerWidth) { width = innerWidth; string(); } reset(); }); addEventListener("load", reset); new ResizeObserver(() => { string(); reset(); }).observe($("main"));
})();
