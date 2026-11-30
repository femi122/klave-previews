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
    const state = {}, extra = [];
    let suggestBox = null;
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
      } else if (st.type === "cards") {
        state[st.key] = st.multi ? [] : null;
        box.innerHTML = head + `<div class="cards" role="group" aria-label="${esc(st.label)}">${st.options.map(o => `<button type="button" class="card-opt" data-v="${esc(o.v)}" aria-pressed="false">${o.ic ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${o.ic}</svg>` : ""}<b>${esc(o.v)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ""}</button>`).join("")}</div>`;
        box.addEventListener("click", e => {
          const b = e.target.closest(".card-opt"); if (!b) return;
          const v = b.dataset.v;
          if (st.multi) { const a = state[st.key]; const i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1); b.setAttribute("aria-pressed", i < 0); }
          else { state[st.key] = v; $$(".card-opt", box).forEach(x => x.setAttribute("aria-pressed", x === b)); }
          update();
        });
        box.dataset.key = st.key;
        box.setChip = v => { state[st.key] = v; $$(".card-opt", box).forEach(x => x.setAttribute("aria-pressed", x.dataset.v === v)); update(); };
      } else if (st.type === "locate") {
        box.innerHTML = head + `<div class="locate"><button type="button" class="btn primary sm"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7"/></svg>${esc(st.button || "Share my location")}</button><span class="loc-status side-note">${esc(st.hint || "Uses your phone's GPS, so the team knows exactly where to come.")}</span></div><div class="fields"><label class="field">${esc(st.typeLabel || "Or describe where you are")}<input data-k="${st.key}_text" placeholder="${esc(st.ph || "e.g. Third Mainland Bridge, towards Oworonshoki")}"></label></div>`;
        const stat = $(".loc-status", box);
        $(".btn", box).addEventListener("click", () => {
          if (!navigator.geolocation) { stat.textContent = "Location isn't available on this device. Type where you are instead."; return; }
          stat.textContent = "Finding you…";
          navigator.geolocation.getCurrentPosition(p => {
            const { latitude: la, longitude: lo } = p.coords;
            state[st.key] = `https://maps.google.com/?q=${la.toFixed(5)},${lo.toFixed(5)}`;
            stat.innerHTML = `<b style="color:var(--accent)">Location added ✓</b> It goes in the message as a Google Maps link.`;
            update();
          }, () => { stat.textContent = "Couldn't get your location. Type where you are instead."; }, { enableHighAccuracy: true, timeout: 12000 });
        });
        box.addEventListener("input", e => { if (e.target.dataset.k) { state[e.target.dataset.k] = e.target.value; update(); } });
      } else if (st.type === "fields") {
        box.innerHTML = head + `<div class="fields">${st.fields.map(f => f.type === "textarea"
          ? `<label class="field" style="grid-column:1/-1">${esc(f.label)}<textarea rows="3" data-k="${f.key}" placeholder="${esc(f.ph || "")}"></textarea></label>`
          : `<label class="field">${esc(f.label)}<input type="${f.type || "text"}" data-k="${f.key}" placeholder="${esc(f.ph || "")}" ${f.type === "tel" ? 'inputmode="tel"' : ""}></label>`).join("")}</div>`;
        box.addEventListener("input", e => { if (e.target.dataset.k) { state[e.target.dataset.k] = e.target.value; update(); } });
      }
      main.appendChild(box);
      if (cfg.suggest && cfg.suggest.key === st.key) {
        const sg = document.createElement("div"); sg.className = "suggest"; sg.hidden = true; main.appendChild(sg); suggestBox = sg;
      }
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
      const r = extra.map(x => [x.label, x.v]);
      cfg.steps.forEach(st => {
        if (st.type === "locate") { if (state[st.key]) r.push(["Location", state[st.key]]); if (state[st.key + "_text"]) r.push([st.textSum || "Where", state[st.key + "_text"]]); return; }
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
      if (cfg.suggest) {
        const v = state[cfg.suggest.key], t = v && cfg.suggest.map[v];
        if (t) r.push([cfg.suggest.label, t]);
        if (suggestBox) { suggestBox.hidden = !t; if (t) suggestBox.innerHTML = `<span class="eyebrow">${esc(cfg.suggest.label)}</span><b>${esc(t)}</b>${cfg.suggest.note ? `<small>${esc(cfg.suggest.note)}</small>` : ""}`; }
      }
      sum.innerHTML = r.length ? r.map(([a, b]) => `<div class="r"><span>${esc(a)}</span><span>${esc(b)}</span></div>`).join("") : `<div class="cart-empty">${esc(cfg.emptyText || "Pick your options to build your request.")}</div>`;
      const msg = `Hello ${S.name}, ${cfg.intro}\n\n` + r.map(([a, b]) => `• ${a}: ${b}`).join("\n") + `\n\nSent from your website`;
      prev.textContent = msg; send.href = wa(msg);
    }
    const grid = document.createElement("div"); grid.className = "mod-grid"; grid.append(main, side);
    root.appendChild(grid); paintMood(); update();
    return { set: (key, v, label) => {
      const b = main.querySelector(`[data-key="${key}"]`);
      if (b && b.setChip && [...b.querySelectorAll("[data-v]")].some(x => x.dataset.v === v)) return b.setChip(v);
      const i = extra.findIndex(x => x.key === key); const it = { key, v, label: label || key };
      i < 0 ? extra.unshift(it) : (extra[i] = it); update();
    } };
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
    const draw = c => { fl.innerHTML = cfg.cars.filter(x => c === "All" || x.cls === c).map(x => `<article class="car"><div class="ph"><img src="${esc(x.img)}" alt="${esc(x.name)}" loading="lazy"><span class="cls">${esc(x.cls)}</span></div><div class="tx"><h3>${esc(x.name)}</h3><div class="specs">${x.specs.map(s => `<span>${esc(s)}</span>`).join("")}</div><p class="side-note" style="margin:0">${esc(x.use)}</p><button class="btn primary sm" data-car="${esc(x.name)}">${esc(cfg.cta || "Book this car")}</button></div></article>`).join("") + (cfg.sampleNote ? `<p class="side-note fleet-note">${esc(cfg.sampleNote)}</p>` : ""); };
    root.addEventListener("click", e => {
      const t = e.target.closest(".tab"); if (t) { $$(".tab", root).forEach(x => x.setAttribute("aria-selected", x === t)); draw(t.dataset.c); }
      const b = e.target.closest("[data-car]"); if (b && builder) { builder.set("car", b.dataset.car, "Car"); const tgt = document.getElementById(cfg.target); (tgt.closest("section") || tgt).scrollIntoView({ behavior: "smooth" }); }
    });
    draw("All");
  }

  /* ---------- shop: product grid, quick view, bag ---------- */
  function shopModule(root, cfg) {
    const items = cfg.items.map((x, i) => ({ ...x, id: i }));
    const cats = ["All", ...new Set(items.map(x => x.cat))];
    const bag = [];
    let cur = "All";
    root.innerHTML = `<div class="shop-bar"><div class="tabs" role="tablist">${cats.map((c, i) => `<button class="tab" role="tab" aria-selected="${i === 0}" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div><span class="shop-count side-note"></span></div><div class="pgrid"></div>${cfg.sampleNote ? `<p class="side-note shop-note">${esc(cfg.sampleNote)}</p>` : ""}`;
    const grid = $(".pgrid", root);
    const draw = () => {
      const list = items.filter(x => cur === "All" || x.cat === cur);
      $(".shop-count", root).textContent = list.length + (list.length === 1 ? " item" : " items");
      grid.innerHTML = list.map(x => `<article class="pcard"><button type="button" class="pimg" data-q="${x.id}" aria-label="View ${esc(x.name)}"><img src="${esc(x.img)}" alt="${esc(x.name)}" loading="lazy">${x.tag ? `<span class="ptag">${esc(x.tag)}</span>` : ""}<span class="pquick">Quick view</span></button><div class="ptx"><span class="pcat">${esc(x.cat)}</span><h3>${esc(x.name)}</h3><div class="prow"><span class="price">${naira(x.price)}${x.unit ? `<small> ${esc(x.unit)}</small>` : ""}</span><button type="button" class="padd" data-q="${x.id}" aria-label="Add ${esc(x.name)}">+</button></div></div></article>`).join("");
    };
    root.addEventListener("click", e => {
      const t = e.target.closest(".tab"); if (t) { cur = t.dataset.c; $$(".tab", root).forEach(x => x.setAttribute("aria-selected", x === t)); draw(); return; }
      const q = e.target.closest("[data-q]"); if (q) openQv(items[+q.dataset.q]);
    });
    /* quick view */
    const qv = document.createElement("div"); qv.className = "qv"; qv.hidden = true; qv.setAttribute("role", "dialog"); qv.setAttribute("aria-modal", "true");
    document.body.appendChild(qv);
    let sel = null, qty = 1, size = null;
    function openQv(x) {
      sel = x; qty = 1; size = x.sizes && x.sizes.length ? null : "";
      qv.innerHTML = `<div class="qv-card"><button class="qv-x" aria-label="Close">✕</button><div class="qv-img"><img src="${esc(x.img)}" alt="${esc(x.name)}"></div><div class="qv-tx"><span class="pcat">${esc(x.cat)}</span><h3>${esc(x.name)}</h3><div class="price big">${naira(x.price)}${x.unit ? `<small> ${esc(x.unit)}</small>` : ""}</div>${x.desc ? `<p>${esc(x.desc)}</p>` : ""}${x.sizes && x.sizes.length ? `<div class="lbl">${esc(x.sizeLabel || cfg.sizeLabel || "Size")}</div><div class="opts sizes">${x.sizes.map(z => `<button type="button" class="opt" data-z="${esc(z)}" aria-pressed="false">${esc(z)}</button>`).join("")}</div>` : ""}<div class="lbl">Quantity</div><div class="stepper"><button type="button" data-d="-1" aria-label="Fewer">−</button><output>1</output><button type="button" data-d="1" aria-label="More">+</button></div><p class="qv-warn" hidden>Pick a ${esc((x.sizeLabel || cfg.sizeLabel || "size").toLowerCase())} first.</p><button type="button" class="btn primary qv-add">Add to bag</button><a class="qv-ask" target="_blank" rel="noopener" href="${wa(`Hello ${S.name}, is the ${x.name} (${naira(x.price)}) available?\n\nSent from your website`)}">${WA}Ask about this item</a></div></div>`;
      qv.hidden = false; document.body.classList.add("noscroll"); $(".qv-x", qv).focus();
    }
    const closeQv = () => { qv.hidden = true; document.body.classList.remove("noscroll"); };
    qv.addEventListener("click", e => {
      if (e.target === qv || e.target.closest(".qv-x")) return closeQv();
      const z = e.target.closest("[data-z]"); if (z) { size = z.dataset.z; $$("[data-z]", qv).forEach(b => b.setAttribute("aria-pressed", b === z)); $(".qv-warn", qv).hidden = true; return; }
      const d = e.target.closest("[data-d]"); if (d) { qty = Math.max(1, Math.min(20, qty + +d.dataset.d)); $("output", qv).textContent = qty; return; }
      if (e.target.closest(".qv-add")) {
        if (size === null) { $(".qv-warn", qv).hidden = false; return; }
        const ex = bag.find(l => l.id === sel.id && l.size === size); ex ? ex.qty += qty : bag.push({ id: sel.id, size, qty });
        closeQv(); drawBag(); openBag();
      }
    });
    addEventListener("keydown", e => { if (e.key === "Escape") { if (!qv.hidden) closeQv(); else if (bd.classList.contains("open")) closeBag(); } });
    /* bag */
    const fab = document.createElement("button"); fab.type = "button"; fab.className = "cartfab bagfab"; document.body.appendChild(fab);
    const bd = document.createElement("aside"); bd.className = "bag"; bd.setAttribute("aria-label", "Your bag"); bd.inert = true;
    bd.innerHTML = `<div class="bag-head"><b>Your bag</b><button class="qv-x" aria-label="Close">✕</button></div><div class="bag-lines"></div><div class="bag-foot"><div class="total"><span>Total</span><span class="tt">₦0</span></div><div class="opts" role="group" aria-label="Delivery or pickup"><button type="button" class="opt" data-m="Delivery" aria-pressed="true">Delivery</button><button type="button" class="opt" data-m="Pickup" aria-pressed="false">Pickup</button></div><div class="fields"><label class="field">Your name<input data-k="name" placeholder="e.g. Amaka"></label><label class="field baddr">Delivery address<input data-k="addr" placeholder="Street, area"></label></div><a class="btn wa" target="_blank" rel="noopener">${WA}Send order on WhatsApp</a><p class="side-note">Your order arrives on ${esc(S.name)}'s WhatsApp with sizes and a total. They confirm availability and payment.</p></div>`;
    document.body.appendChild(bd);
    const openBag = () => { bd.inert = false; bd.classList.add("open"); };
    const closeBag = () => { bd.classList.remove("open"); bd.inert = true; };
    fab.onclick = openBag; $(".qv-x", bd).onclick = closeBag;
    let mode = "Delivery"; const f = {};
    bd.addEventListener("click", e => {
      const m = e.target.closest("[data-m]"); if (m) { mode = m.dataset.m; $$("[data-m]", bd).forEach(x => x.setAttribute("aria-pressed", x === m)); $(".baddr", bd).hidden = mode !== "Delivery"; drawBag(); return; }
      const r = e.target.closest("[data-r]"); if (r) { const i = +r.dataset.r, l = bag[i]; l.qty += +r.dataset.d; if (l.qty <= 0) bag.splice(i, 1); drawBag(); }
    });
    bd.addEventListener("input", e => { if (e.target.dataset.k) { f[e.target.dataset.k] = e.target.value; drawBag(); } });
    function drawBag() {
      const lines = bag.map(l => ({ ...l, x: items[l.id] }));
      const tot = lines.reduce((s, l) => s + l.qty * l.x.price, 0), cnt = lines.reduce((s, l) => s + l.qty, 0);
      $(".bag-lines", bd).innerHTML = lines.length ? lines.map((l, i) => `<div class="bl"><img src="${esc(l.x.img)}" alt=""><div><b>${esc(l.x.name)}</b>${l.size ? `<small>${esc(l.x.sizeLabel || cfg.sizeLabel || "Size")}: ${esc(l.size)}</small>` : ""}<span class="qty"><button data-r="${i}" data-d="-1" aria-label="Remove one">−</button><b>${l.qty}</b><button data-r="${i}" data-d="1" aria-label="Add one">+</button></span></div><span class="price">${naira(l.qty * l.x.price)}</span></div>`).join("") : `<div class="cart-empty">Your bag is empty. Tap an item to add it.</div>`;
      $(".tt", bd).textContent = naira(tot);
      const msg = `Hello ${S.name}, I'd like to order (${mode.toLowerCase()}):\n\n` + lines.map(l => `• ${l.qty} × ${l.x.name}${l.size ? ` (${(l.x.sizeLabel || cfg.sizeLabel || "size").toLowerCase()} ${l.size})` : ""}: ${naira(l.qty * l.x.price)}`).join("\n") + `\n\nTotal: ${naira(tot)}` + (f.name ? `\nName: ${f.name}` : "") + (mode === "Delivery" && f.addr ? `\nAddress: ${f.addr}` : "") + `\n\nSent from your website`;
      const send = $(".btn.wa", bd); send.href = lines.length ? wa(msg) : "#shop"; send.style.opacity = lines.length ? 1 : .5;
      fab.innerHTML = `<span class="ct">${cnt}</span> View bag · ${naira(tot)}`; fab.classList.toggle("show", cnt > 0);
    }
    draw(); drawBag();
  }

  /* ---------- property listings: filters, detail view, inspection booking ---------- */
  function listingsModule(root, cfg) {
    const L = cfg.items.map((x, i) => ({ ...x, id: i }));
    const deals = ["All", ...new Set(L.map(x => x.deal))];
    const types = [...new Set(L.map(x => x.type))];
    const hasBeds = L.some(x => x.beds);
    const f = { deal: "All", type: "", beds: 0 };
    const ic = {
      pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
      bed: '<path d="M3 18V7M21 18v-5a3 3 0 0 0-3-3H10v8M3 14h18M6.5 11.5h.01"/>',
      bath: '<path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM6 12V6a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2"/>',
      size: '<path d="M4 4h16v16H4zM4 9h5M15 4v5M20 15h-5M9 20v-5"/>' };
    const svg = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[n]}</svg>`;
    const price = x => `${naira(x.price)}${x.per ? `<small> ${esc(x.per)}</small>` : ""}`;
    const specs = x => [x.beds ? `<span>${svg("bed")}${x.beds} bed${x.beds > 1 ? "s" : ""}</span>` : "", x.baths ? `<span>${svg("bath")}${x.baths} bath${x.baths > 1 ? "s" : ""}</span>` : "", x.size ? `<span>${svg("size")}${esc(x.size)}</span>` : ""].join("");
    root.innerHTML = `<div class="lbar"><div class="tabs" role="tablist">${deals.map((d, i) => `<button class="tab" role="tab" aria-selected="${i === 0}" data-deal="${esc(d)}">${esc(d)}</button>`).join("")}</div><div class="lfilters">${types.length > 1 ? `<label class="field">Type<select data-f="type"><option value="">Any type</option>${types.map(t => `<option>${esc(t)}</option>`).join("")}</select></label>` : ""}${hasBeds ? `<label class="field">Bedrooms<select data-f="beds"><option value="0">Any</option><option value="2">2+</option><option value="3">3+</option><option value="4">4+</option><option value="5">5+</option></select></label>` : ""}</div></div><p class="lcount side-note"></p><div class="lgrid"></div>${cfg.sampleNote ? `<p class="side-note shop-note">${esc(cfg.sampleNote)}</p>` : ""}`;
    const grid = $(".lgrid", root);
    const draw = () => {
      const list = L.filter(x => (f.deal === "All" || x.deal === f.deal) && (!f.type || x.type === f.type) && (!f.beds || (x.beds || 0) >= f.beds));
      $(".lcount", root).textContent = list.length ? `${list.length} ${list.length === 1 ? "property" : "properties"}` : "";
      grid.innerHTML = list.length ? list.map(x => `<article class="lcard"><button type="button" class="limg" data-l="${x.id}" aria-label="View ${esc(x.title)}"><img src="${esc(x.imgs[0])}" alt="${esc(x.title)}" loading="lazy"><span class="ldeal" data-d="${esc(x.deal)}">${esc(x.deal)}</span>${x.tag ? `<span class="ltag">${esc(x.tag)}</span>` : ""}<span class="lprice">${price(x)}</span></button><div class="ltx"><h3>${esc(x.title)}</h3><p class="larea">${svg("pin")}${esc(x.area)}</p><div class="lspecs">${specs(x)}</div><button type="button" class="btn line sm" data-l="${x.id}">View details</button></div></article>`).join("") : `<p class="cart-empty">No properties match. Try a different filter.</p>`;
    };
    root.addEventListener("click", e => {
      const t = e.target.closest("[data-deal]"); if (t) { f.deal = t.dataset.deal; $$("[data-deal]", root).forEach(x => x.setAttribute("aria-selected", x === t)); draw(); return; }
      const b = e.target.closest("[data-l]"); if (b) open(L[+b.dataset.l]);
    });
    root.addEventListener("change", e => { const k = e.target.dataset.f; if (k) { f[k] = k === "beds" ? +e.target.value : e.target.value; draw(); } });
    /* detail view */
    const dv = document.createElement("div"); dv.className = "qv ldv"; dv.hidden = true; dv.setAttribute("role", "dialog"); dv.setAttribute("aria-modal", "true");
    document.body.appendChild(dv);
    let cur = null, when = { date: "", time: "" };
    function msg() {
      return `Hello ${S.name}, I'd like to book an inspection:\n\n• Property: ${cur.title}, ${cur.area}\n• Price: ${naira(cur.price)}${cur.per ? " " + cur.per : ""}` + (when.date ? `\n• Date: ${fmtDate(when.date)}` : "") + (when.time ? `\n• Time: ${when.time}` : "") + `\n\nSent from your website`;
    }
    function open(x) {
      cur = x; when = { date: "", time: "" };
      dv.innerHTML = `<div class="qv-card ldv-card"><button class="qv-x" aria-label="Close">✕</button><div class="ldv-gal"><img class="ldv-main" src="${esc(x.imgs[0])}" alt="${esc(x.title)}"><div class="ldv-thumbs">${x.imgs.map((im, i) => `<button type="button" data-im="${i}" aria-pressed="${i === 0}" aria-label="Photo ${i + 1}"><img src="${esc(im)}" alt=""></button>`).join("")}</div></div><div class="qv-tx"><span class="pcat">${esc(x.deal)} · ${esc(x.type)}</span><h3>${esc(x.title)}</h3><p class="larea">${svg("pin")}${esc(x.area)}</p><div class="price big">${price(x)}</div><div class="lspecs">${specs(x)}</div>${x.feats && x.feats.length ? `<ul class="lfeats">${x.feats.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}<div class="lbook"><div class="lbl">Book an inspection</div><div class="fields"><label class="field">Day<input type="date" min="${today()}" data-w="date"></label><label class="field">Time<select data-w="time"><option value="">Any time</option><option>Morning (9am–12pm)</option><option>Afternoon (12–4pm)</option><option>Evening (4–6pm)</option></select></label></div><a class="btn wa ldv-send" target="_blank" rel="noopener">${WA}Book inspection on WhatsApp</a></div></div></div>`;
      $(".ldv-send", dv).href = wa(msg());
      dv.hidden = false; document.body.classList.add("noscroll"); $(".qv-x", dv).focus();
    }
    const close = () => { dv.hidden = true; document.body.classList.remove("noscroll"); };
    dv.addEventListener("click", e => {
      if (e.target === dv || e.target.closest(".qv-x")) return close();
      const t = e.target.closest("[data-im]"); if (t) { $(".ldv-main", dv).src = cur.imgs[+t.dataset.im]; $$("[data-im]", dv).forEach(b => b.setAttribute("aria-pressed", b === t)); }
    });
    dv.addEventListener("input", e => { const k = e.target.dataset.w; if (k) { when[k] = e.target.value; $(".ldv-send", dv).href = wa(msg()); } });
    addEventListener("keydown", e => { if (e.key === "Escape" && !dv.hidden) close(); });
    draw();
  }

  /* ---------- delivery tracking (demo) ---------- */
  function trackModule(root, cfg) {
    root.innerHTML = `<form class="track-form"><label class="field">Tracking number<input name="code" placeholder="e.g. ${esc(cfg.demo)}" autocomplete="off" spellcheck="false"></label><button class="btn primary">Track</button></form><p class="side-note">Demo: try <button type="button" class="linkish" data-demo>${esc(cfg.demo)}</button>. Once the site is live, customers track their real deliveries here.</p><div class="track-out" aria-live="polite"></div>`;
    const out = $(".track-out", root), inp = $("input", root);
    const show = code => {
      if (code.trim().toUpperCase() !== cfg.demo.toUpperCase()) { out.innerHTML = `<p class="cart-empty">No delivery found for “${esc(code)}”. Try the demo number above.</p>`; return; }
      out.innerHTML = `<div class="track-card"><div class="track-head"><div><span class="eyebrow">${esc(cfg.demo)}</span><b>${esc(cfg.what)}</b><small>${esc(cfg.from)} → ${esc(cfg.to)}</small></div><span class="track-pill">${esc(cfg.steps[cfg.at][0])}</span></div><div class="track-bar"><span style="width:${(100 * cfg.at) / (cfg.steps.length - 1)}%"></span></div><ol class="tl">${cfg.steps.map((x, i) => `<li class="${i < cfg.at ? "done" : i === cfg.at ? "now" : ""}"><b>${esc(x[0])}</b><small>${esc(x[1])}</small></li>`).join("")}</ol></div>`;
    };
    $("form", root).addEventListener("submit", e => { e.preventDefault(); show(inp.value); });
    $("[data-demo]", root).addEventListener("click", () => { inp.value = cfg.demo; show(cfg.demo); });
  }

  /* mount modules */
  const R = {};
  (S.modules || []).forEach(m => {
    const el = document.getElementById(m.mount); if (!el) return;
    if (m.kind === "request") R[m.mount] = requestBuilder(el, m);
    if (m.kind === "menu") menuModule(el, m);
    if (m.kind === "shop") shopModule(el, m);
    if (m.kind === "track") trackModule(el, m);
    if (m.kind === "listings") listingsModule(el, m);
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
