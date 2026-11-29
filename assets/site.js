/* Klave Labs premium preview engine */
const WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>';
(function () {
  const S = window.SITE;
  document.documentElement.classList.add("js");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const wa = text => `https://wa.me/${S.wa}?text=${encodeURIComponent(text)}`;
  const naira = n => "₦" + Number(n).toLocaleString("en-NG");
  const fmtDate = v => { if (!v) return ""; const d = new Date(v + "T12:00:00"); return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }); };
  const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };

  /* nav */
  const nav = $(".nav");
  const fixedNav = document.body.classList.contains("navstatic");
  const onScroll = () => nav.classList.toggle("solid", fixedNav || window.scrollY > 40);
  onScroll(); addEventListener("scroll", onScroll, { passive: true });
  const mt = $(".menu-toggle"), links = $(".links");
  if (mt) mt.addEventListener("click", () => { const o = links.classList.toggle("open"); mt.setAttribute("aria-expanded", o); if (o) nav.classList.add("solid"); });
  $$(".links a").forEach(a => a.addEventListener("click", () => links.classList.remove("open")));

  /* reveal */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    $$(".rv").forEach(el => io.observe(el));
  } else $$(".rv").forEach(el => el.classList.add("in"));
  setTimeout(() => $$(".rv:not(.in)").forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in"); }), 1200);

  /* lightbox */
  const gal = $$(".gallery button");
  let lbIdx = 0, lb;
  const showLb = i => {
    lbIdx = (i + gal.length) % gal.length;
    if (!lb) {
      lb = document.createElement("div"); lb.className = "lightbox"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-label", "Photo viewer");
      lb.innerHTML = `<img alt=""><button class="x" aria-label="Close">✕</button><button class="nv prev" aria-label="Previous">‹</button><button class="nv next" aria-label="Next">›</button>`;
      lb.addEventListener("click", e => { if (e.target === lb || e.target.classList.contains("x")) closeLb(); });
      $(".prev", lb).onclick = () => showLb(lbIdx - 1); $(".next", lb).onclick = () => showLb(lbIdx + 1);
      document.body.appendChild(lb);
    }
    const im = gal[lbIdx].querySelector("img"); $("img", lb).src = im.dataset.full || im.src; $("img", lb).alt = im.alt;
    lb.hidden = false;
  };
  const closeLb = () => { if (lb) lb.hidden = true; };
  gal.forEach((b, i) => b.addEventListener("click", () => showLb(i)));
  addEventListener("keydown", e => { if (!lb || lb.hidden) return; if (e.key === "Escape") closeLb(); if (e.key === "ArrowRight") showLb(lbIdx + 1); if (e.key === "ArrowLeft") showLb(lbIdx - 1); });

  /* ---------- request builder (booking / quote / planner / chef / car) ---------- */
  function requestBuilder(root, cfg) {
    const state = {};
    const main = document.createElement("div"); main.className = "mod-main";
    const side = document.createElement("aside"); side.className = "mod-side";
    let k = 0;
    cfg.steps.forEach(st => {
      k++;
      const box = document.createElement("div"); box.className = "step";
      const head = `<div class="lbl"><span class="k">${k}</span>${esc(st.label)}</div>`;
      if (st.type === "chips") {
        state[st.key] = st.multi ? [] : (st.default ?? null);
        box.innerHTML = head + `<div class="opts" role="group" aria-label="${esc(st.label)}">${st.options.map(o => {
          const v = typeof o === "string" ? o : o.v, sub = typeof o === "string" ? "" : (o.sub || "");
          return `<button type="button" class="opt" data-v="${esc(v)}" aria-pressed="${!st.multi && st.default === v}">${esc(v)}${sub ? `<small>${esc(sub)}</small>` : ""}</button>`;
        }).join("")}</div>`;
        box.addEventListener("click", e => {
          const b = e.target.closest(".opt"); if (!b) return;
          const v = b.dataset.v;
          if (st.multi) {
            const a = state[st.key]; const i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1);
            b.setAttribute("aria-pressed", i < 0);
          } else {
            state[st.key] = v; $$(".opt", box).forEach(x => x.setAttribute("aria-pressed", x === b));
          }
          update();
        });
        box.setChip = v => { if (st.multi) return; state[st.key] = v; $$(".opt", box).forEach(x => x.setAttribute("aria-pressed", x.dataset.v === v)); update(); };
        box.dataset.key = st.key;
      } else if (st.type === "date" || st.type === "daterange") {
        const two = st.type === "daterange";
        box.innerHTML = head + `<div class="fields"><label class="field">${esc(two ? st.fromLabel : "Date")}<input type="date" min="${today()}" data-k="${st.key}"></label>${two ? `<label class="field">${esc(st.toLabel)}<input type="date" min="${today()}" data-k="${st.key}_to"></label>` : ""}${st.time ? `<label class="field">Time<select data-k="${st.key}_time">${st.time.map(t => `<option>${esc(t)}</option>`).join("")}</select></label>` : ""}</div>`;
        box.addEventListener("input", e => { const t = e.target; if (t.dataset.k) { state[t.dataset.k] = t.value; if (two && t.dataset.k === st.key) $(`[data-k="${st.key}_to"]`, box).min = t.value; update(); } });
        if (st.time) state[st.key + "_time"] = st.time[0];
      } else if (st.type === "stepper") {
        state[st.key] = st.default ?? st.min;
        box.innerHTML = head + `<div class="stepper"><button type="button" aria-label="Fewer">−</button><output>${state[st.key]}</output><button type="button" aria-label="More">+</button></div>`;
        const [m, p] = $$("button", box), out = $("output", box);
        const set = v => { state[st.key] = Math.max(st.min, Math.min(st.max, v)); out.textContent = state[st.key] + (st.unit ? " " + st.unit : ""); update(); };
        m.onclick = () => set(state[st.key] - (st.step || 1)); p.onclick = () => set(state[st.key] + (st.step || 1)); out.textContent = state[st.key] + (st.unit ? " " + st.unit : "");
      } else if (st.type === "range") {
        state[st.key] = st.default;
        box.innerHTML = head + `<input type="range" min="${st.min}" max="${st.max}" step="${st.step || 1}" value="${st.default}" aria-label="${esc(st.label)}"><div class="side-note"><b class="rv-out">${st.default}</b> ${esc(st.unit || "")}</div>`;
        $("input", box).addEventListener("input", e => { state[st.key] = +e.target.value; $(".rv-out", box).textContent = (st.max == e.target.value && st.plus ? e.target.value + "+" : e.target.value); update(); });
      } else if (st.type === "palette") {
        state[st.key] = st.palettes[0].name;
        box.innerHTML = head + `<div class="swatches">${st.palettes.map((p, i) => `<button type="button" class="swwrap" data-v="${esc(p.name)}" aria-pressed="${i === 0}"><span class="sw">${p.colors.map(c => `<span style="background:${c}"></span>`).join("")}</span>${esc(p.name)}</button>`).join("")}</div>`;
        box.addEventListener("click", e => { const b = e.target.closest(".swwrap"); if (!b) return; state[st.key] = b.dataset.v; $$(".swwrap", box).forEach(x => x.setAttribute("aria-pressed", x === b)); paintMood(); update(); });
      } else if (st.type === "fields") {
        box.innerHTML = head + `<div class="fields">${st.fields.map(f => f.type === "textarea"
          ? `<label class="field" style="grid-column:1/-1">${esc(f.label)}<textarea rows="3" data-k="${f.key}" placeholder="${esc(f.ph || "")}"></textarea></label>`
          : `<label class="field">${esc(f.label)}<input type="${f.type || "text"}" data-k="${f.key}" placeholder="${esc(f.ph || "")}" ${f.type === "tel" ? 'inputmode="tel"' : ""}></label>`).join("")}</div>`;
        box.addEventListener("input", e => { if (e.target.dataset.k) { state[e.target.dataset.k] = e.target.value; update(); } });
      }
      main.appendChild(box);
    });

    let mood;
    if (cfg.mood) { mood = document.createElement("div"); mood.className = "mood"; mood.innerHTML = "<div></div><div></div><div></div>"; side.appendChild(Object.assign(document.createElement("div"), { className: "side-note", textContent: "Your colour story" })); side.appendChild(mood); }
    function paintMood() {
      if (!mood) return;
      const st = cfg.steps.find(s => s.type === "palette"); const p = st.palettes.find(x => x.name === state[st.key]);
      const d = $$("div", mood); d[0].style.background = `linear-gradient(160deg, ${p.colors[0]}, ${p.colors[1]})`; d[1].style.background = p.colors[2]; d[2].style.background = p.colors[3] || p.colors[1];
    }
    const sum = document.createElement("div"); sum.className = "summary";
    const prevLabel = Object.assign(document.createElement("div"), { className: "side-note", textContent: "Message preview" });
    const prev = document.createElement("div"); prev.className = "waprev";
    const send = document.createElement("a"); send.className = "btn wa"; send.target = "_blank"; send.rel = "noopener";
    send.innerHTML = WA + esc(cfg.cta);
    const note = Object.assign(document.createElement("p"), { className: "side-note", textContent: cfg.note || `Opens WhatsApp with this message ready. ${S.name} replies to confirm.` });
    side.append(Object.assign(document.createElement("div"), { className: "eyebrow", textContent: cfg.sideTitle || "Your request" }), sum, prevLabel, prev, send, note);

    function rows() {
      const r = [];
      cfg.steps.forEach(st => {
        if (st.type === "fields") st.fields.forEach(f => state[f.key] && r.push([f.label, state[f.key]]));
        else if (st.type === "date") { state[st.key] && r.push([st.sumLabel || "Date", fmtDate(state[st.key]) + (state[st.key + "_time"] ? " · " + state[st.key + "_time"] : "")]); }
        else if (st.type === "daterange") {
          const a = state[st.key], b = state[st.key + "_to"];
          if (a) r.push([st.fromLabel, fmtDate(a)]); if (b) r.push([st.toLabel, fmtDate(b)]);
          if (a && b) { const days = Math.max(1, Math.round((new Date(b) - new Date(a)) / 864e5)); r.push(["Duration", days + (days === 1 ? " day" : " days")]); }
        }
        else if (st.type === "stepper" || st.type === "range") r.push([st.sumLabel || st.label, state[st.key] + (st.type === "range" && st.plus && state[st.key] == st.max ? "+" : "") + (st.unit ? " " + st.unit : "")]);
        else { const v = state[st.key]; if (v && (!Array.isArray(v) || v.length)) r.push([st.sumLabel || st.label, Array.isArray(v) ? v.join(", ") : v]); }
      });
      return r;
    }
    function update() {
      const r = rows();
      sum.innerHTML = r.length ? r.map(([a, b]) => `<div class="r"><span>${esc(a)}</span><span>${esc(b)}</span></div>`).join("") : `<div class="cart-empty">${esc(cfg.emptyText || "Pick your options to build your request.")}</div>`;
      const msg = `Hello ${S.name}, ${cfg.intro}\n\n` + r.map(([a, b]) => `• ${a}: ${b}`).join("\n") + `\n\nSent from your website`;
      prev.textContent = msg; send.href = wa(msg);
    }
    const grid = document.createElement("div"); grid.className = "mod-grid"; grid.append(main, side);
    root.appendChild(grid); paintMood(); update();
    return { set: (key, v) => { const b = main.querySelector(`[data-key="${key}"]`); b && b.setChip(v); } };
  }

  /* ---------- menu + cart ---------- */
  function menuModule(root, cfg) {
    const cart = {};
    const items = cfg.cats.flatMap(c => c.items.map(i => ({ ...i, cat: c.name })));
    const main = document.createElement("div"); main.className = "mod-main";
    const side = document.createElement("aside"); side.className = "mod-side"; side.id = "cart";
    main.innerHTML = `<div class="tabs" role="tablist">${cfg.cats.map((c, i) => `<button class="tab" role="tab" aria-selected="${i === 0}" data-c="${esc(c.name)}">${esc(c.name)}</button>`).join("")}</div><div class="dishes"></div>${cfg.sampleNote ? `<p class="side-note">${esc(cfg.sampleNote)}</p>` : ""}`;
    let cur = cfg.cats[0].name;
    const dishes = $(".dishes", main);
    function drawDishes() {
      dishes.innerHTML = items.filter(i => i.cat === cur).map(i => `<article class="dish"><div class="ph"><img src="${esc(i.img)}" alt="${esc(i.name)}" loading="lazy"></div><div class="tx"><h3>${esc(i.name)}</h3><p>${esc(i.desc)}</p><div class="row"><span class="price">${naira(i.price)}</span>${cart[i.name] ? `<span class="qty"><button data-a="-" data-n="${esc(i.name)}" aria-label="Remove one">−</button><b>${cart[i.name]}</b><button data-a="+" data-n="${esc(i.name)}" aria-label="Add one">+</button></span>` : `<button class="add" data-a="+" data-n="${esc(i.name)}">Add</button>`}</div></div></article>`).join("");
    }
    main.addEventListener("click", e => {
      const t = e.target.closest(".tab"); if (t) { cur = t.dataset.c; $$(".tab", main).forEach(x => x.setAttribute("aria-selected", x === t)); drawDishes(); return; }
      const b = e.target.closest("[data-a]"); if (!b) return;
      const n = b.dataset.n; cart[n] = (cart[n] || 0) + (b.dataset.a === "+" ? 1 : -1); if (cart[n] <= 0) delete cart[n];
      drawDishes(); drawCart();
    });
    side.innerHTML = `<div class="eyebrow">Your order</div><div class="cart-lines"></div><div class="total"><span>Total</span><span class="tt">₦0</span></div>
      <div class="opts" role="group" aria-label="Delivery or pickup"><button type="button" class="opt" data-m="Delivery" aria-pressed="true">Delivery</button><button type="button" class="opt" data-m="Pickup" aria-pressed="false">Pickup</button>${cfg.dineIn ? `<button type="button" class="opt" data-m="Reserve a table" aria-pressed="false">Reserve a table</button>` : ""}</div>
      <div class="fields"><label class="field">Your name<input data-k="name" placeholder="e.g. Amaka"></label><label class="field addr">Delivery address<input data-k="addr" placeholder="Street, area"></label></div>
      <a class="btn wa" target="_blank" rel="noopener">${WA}Send order on WhatsApp</a><p class="side-note">Your order arrives on ${esc(S.name)}'s WhatsApp, itemized and totalled. They confirm and share payment details.</p>`;
    let mode = "Delivery"; const f = {};
    side.addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (!b) return; mode = b.dataset.m; $$("[data-m]", side).forEach(x => x.setAttribute("aria-pressed", x === b)); $(".addr", side).hidden = mode !== "Delivery"; drawCart(); });
    side.addEventListener("input", e => { if (e.target.dataset.k) { f[e.target.dataset.k] = e.target.value; drawCart(); } });
    const fab = document.createElement("a"); fab.className = "cartfab"; fab.href = "#cart"; document.body.appendChild(fab);
    function drawCart() {
      const lines = Object.entries(cart).map(([n, q]) => ({ n, q, p: items.find(i => i.name === n).price }));
      const tot = lines.reduce((s, l) => s + l.q * l.p, 0), cnt = lines.reduce((s, l) => s + l.q, 0);
      $(".cart-lines", side).innerHTML = lines.length ? lines.map(l => `<div class="ln"><span>${esc(l.n)}</span><span>×${l.q}</span><b>${naira(l.q * l.p)}</b></div>`).join("") : `<div class="cart-empty">Your order is empty. Add something from the menu.</div>`;
      $(".tt", side).textContent = naira(tot);
      const msg = `Hello ${S.name}, I'd like to place an order (${mode.toLowerCase()}):\n\n` + lines.map(l => `• ${l.q} × ${l.n}: ${naira(l.q * l.p)}`).join("\n") + `\n\nTotal: ${naira(tot)}` + (f.name ? `\nName: ${f.name}` : "") + (mode === "Delivery" && f.addr ? `\nAddress: ${f.addr}` : "") + `\n\nSent from your website`;
      const send = $(".btn.wa", side); send.href = lines.length ? wa(msg) : "#menu"; send.style.opacity = lines.length ? 1 : .5;
      fab.innerHTML = `<span class="ct">${cnt}</span> View order · ${naira(tot)}`; fab.classList.toggle("show", cnt > 0);
    }
    const grid = document.createElement("div"); grid.className = "mod-grid"; grid.append(main, side); root.appendChild(grid);
    drawDishes(); drawCart();
  }

  /* ---------- fleet ---------- */
  function fleetModule(root, cfg, builder) {
    const classes = ["All", ...new Set(cfg.cars.map(c => c.cls))];
    root.innerHTML = `<div class="tabs" role="tablist" style="margin-bottom:22px">${classes.map((c, i) => `<button class="tab" role="tab" aria-selected="${i === 0}" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div><div class="fleet"></div>`;
    const fl = $(".fleet", root);
    const draw = c => { fl.innerHTML = cfg.cars.filter(x => c === "All" || x.cls === c).map(x => `<article class="car"><div class="ph"><img src="${esc(x.img)}" alt="${esc(x.name)}" loading="lazy"><span class="cls">${esc(x.cls)}</span></div><div class="tx"><h3>${esc(x.name)}</h3><div class="specs">${x.specs.map(s => `<span>${esc(s)}</span>`).join("")}</div><p class="side-note" style="margin:0">${esc(x.use)}</p><button class="btn primary sm" data-car="${esc(x.name)}">Book this car</button></div></article>`).join(""); };
    root.addEventListener("click", e => {
      const t = e.target.closest(".tab"); if (t) { $$(".tab", root).forEach(x => x.setAttribute("aria-selected", x === t)); draw(t.dataset.c); }
      const b = e.target.closest("[data-car]"); if (b && builder) { builder.set("car", b.dataset.car); $("#book").scrollIntoView({ behavior: "smooth" }); }
    });
    draw("All");
  }

  /* mount modules */
  const R = {};
  (S.modules || []).forEach(m => {
    const el = document.getElementById(m.mount); if (!el) return;
    if (m.kind === "request") R[m.mount] = requestBuilder(el, m);
    if (m.kind === "menu") menuModule(el, m);
  });
  (S.modules || []).forEach(m => { if (m.kind === "fleet") fleetModule(document.getElementById(m.mount), m, R[m.target]); });

  /* open-now chip */
  const on = $("[data-open]"); if (on && S.hours247) on.innerHTML = `<span class="dot"></span>Open now · 24 hours`;

  /* ---------- feature tour ---------- */
  const T = S.tour || [];
  const panel = document.createElement("aside"); panel.className = "tour"; panel.setAttribute("aria-label", "Website features"); panel.inert = true;
  panel.innerHTML = `<button class="close" aria-label="Close">✕</button><header><span class="k">Built for ${esc(S.name)}</span><h3>What this website does for your business</h3><p>Tap any feature to see it on the page.</p></header><ol>${T.map((t, i) => `<li><button data-i="${i}"><span class="n">${i + 1}</span><b>${esc(t.title)}</b><span>${esc(t.text)}</span></button></li>`).join("")}</ol><footer>Designed and built by <a href="https://klavelabs.com" target="_blank" rel="noopener">Klave Labs</a>. Reply to Kabir on WhatsApp to make it yours.</footer>`;
  document.body.appendChild(panel);
  const openTour = () => { panel.inert = false; panel.classList.add("open"); };
  const closeTour = () => { panel.classList.remove("open"); panel.inert = true; };
  $(".close", panel).onclick = closeTour;
  $$(".tourbtn").forEach(b => b.addEventListener("click", openTour));
  let tip;
  function showFeature(i) {
    const t = T[i]; if (!t) return;
    closeTour();
    const el = $(t.sel); if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: t.block || "center" });
    el.classList.remove("spot"); void el.offsetWidth; el.classList.add("spot");
    if (tip) tip.remove();
    tip = document.createElement("div"); tip.className = "tip"; tip.setAttribute("role", "status");
    tip.innerHTML = `<span class="n">${i + 1}</span><div><b>${esc(t.title)}</b>${esc(t.text)}</div><button class="nx">${i + 1 < T.length ? "Next →" : "Done"}</button>`;
    $(".nx", tip).onclick = () => { if (i + 1 < T.length) showFeature(i + 1); else { tip.remove(); tip = null; } };
    document.body.appendChild(tip);
  }
  panel.addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) showFeature(+b.dataset.i); });
  addEventListener("keydown", e => { if (e.key === "Escape") { closeTour(); if (tip) { tip.remove(); tip = null; } } });
  if (location.hash === "#tour") setTimeout(openTour, 900);
})();
