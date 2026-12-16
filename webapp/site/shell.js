// Shared chrome: builds the sidebar and top bar around the page's <main id="page">,
// and handles the System / Light / Dark theme.  Plain script, no dependencies.
//
// Layout: contents of the article on the left, toy models on the right (both can be hidden),
// and a top bar with the current section, text size (article only), theme and PDF download.
//
// A page calls  Shell.init({ root, active, title, subtitle, toc })  where
//   root     relative path to the site root ("" or "../")
//   active   "text" or the id of a mini app
//   toc      [{ id, num, title, level }]; a page that gives none gets it from toc.js
(function () {
  // sec: the subsections of the text that a model belongs to (tools/build_text.py reads this list too)
  const APPS = [
    { id: "spacetime", title: "Spacetime diagram", href: "spacetime/", sec: ["1.2", "2.1"] },
    { id: "curvature", title: "Curvature of surfaces", href: "curvature/", sec: ["2.3"] },
    { id: "action", title: "Action of a path", href: "action/", sec: ["2.4"] },
    { id: "potential", title: "Potential of a sphere", href: "potential/", sec: ["2.5"] },
    { id: "deflection", title: "Deflection past the Sun", href: "deflection/", sec: ["2.5"] },
    { id: "mercury", title: "Orbit of Mercury", href: "mercury/", sec: ["1.3"] },
    { id: "gwave", title: "Gravitational wave", href: "gwave/", sec: ["2.6"] },
    { id: "twoslit", title: "Two slits", href: "twoslit/", sec: ["3.1"] },
    { id: "pathsum", title: "Sum over paths", href: "pathsum/", sec: ["3.2"] },
    { id: "entangle", title: "Entanglement through gravity", href: "entangle/", sec: ["3.5"] },
    { id: "alicebob", title: "Alice and Bob", href: "alicebob/", sec: ["3.6"] },
    { id: "oscillator", title: "Quantum oscillator", href: "oscillator/", sec: ["4.1"] },
    { id: "series", title: "Two power series", href: "series/", sec: ["4.6"] },
    { id: "twocones", title: "Two light cones", href: "twocones/", sec: ["5.1"] },
    { id: "coordlabels", title: "Coordinates as labels", href: "coordlabels/", sec: ["5.2"] },
    { id: "reparam", title: "Particle with a constraint", href: "reparam/", sec: ["5.3"] },
    { id: "relclock", title: "Clock inside the system", href: "relclock/", sec: ["5.5"] },
    { id: "bhcalc", title: "Black hole calculator", href: "bhcalc/", sec: ["6.3"] },
    { id: "lightcones", title: "Falling into a black hole", href: "lightcones/", sec: ["6.1"] },
    { id: "photon", title: "Light rays near a black hole", href: "photon/", sec: ["6.1"] },
    { id: "infall", title: "Falling in, seen from far away", href: "infall/", sec: ["6.1"] },
    { id: "tube", title: "Interior of a black hole", href: "tube/", sec: ["6.2"] },
    { id: "pagecurve", title: "Evaporation and the Page curve", href: "pagecurve/", sec: ["6.4"] },
    { id: "expansion", title: "Expanding universe", href: "expansion/", sec: ["7.1"] },
    { id: "inflation", title: "A wave during inflation", href: "inflation/", sec: ["7.2"] },
    { id: "vacuum", title: "Energy of empty space", href: "vacuum/", sec: ["7.3"] },
    { id: "noboundary", title: "Wave function of the universe", href: "noboundary/", sec: ["5.4", "7.4"] },
    { id: "holocount", title: "Volume and area count", href: "holocount/", sec: ["8.1"] },
    { id: "shell", title: "Shell and second law", href: "shell/", sec: ["8.1"] },
    { id: "circuits", title: "Circuit builder", href: "circuits/", sec: ["8.2"] },
    { id: "randomcircuit", title: "Random circuit", href: "randomcircuit/", sec: ["8.2"] },
    { id: "twoqubits", title: "Entanglement entropy of two qubits", href: "twoqubits/", sec: ["8.2"] },
    { id: "bridge", title: "Einstein-Rosen bridge", href: "bridge/", sec: ["8.4"] },
    { id: "desitter", title: "Horizon in de Sitter space", href: "desitter/", sec: ["8.5"] },
  ];
  const ICON = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
    auto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 4v16" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>',
    pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  };

  // ---- theme ----
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const listeners = new Set();
  function stored() {
    try { return localStorage.getItem("theme") || "system"; } catch (e) { return "system"; }
  }
  let mode = stored();
  function effective() { return mode === "system" ? (mq.matches ? "dark" : "light") : mode; }
  function apply() {
    document.documentElement.dataset.theme = effective();
    const b = document.getElementById("theme-btn");
    if (b) {
      b.innerHTML = (mode === "system" ? ICON.auto : mode === "light" ? ICON.sun : ICON.moon) +
        "<span>" + mode[0].toUpperCase() + mode.slice(1) + "</span>";
      b.title = "Theme: " + mode + " (click to change)";
    }
    listeners.forEach((fn) => fn(effective()));
  }
  function cycle() {
    mode = mode === "system" ? "light" : mode === "light" ? "dark" : "system";
    try { localStorage.setItem("theme", mode); } catch (e) {}
    apply();
  }
  mq.addEventListener("change", apply);
  document.documentElement.dataset.theme = effective(); // before first paint

  function hidden(side) {
    try {
      const v = localStorage.getItem("side-" + side);
      if (v !== null) return v === "0";
    } catch (e) {}
    return side === "right" && window.innerWidth < 1100;   // no stored choice: hide the models on a medium window
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
  const narrow = () => window.innerWidth <= 800;

  let ROOT = "", ON_TEXT = false, APP_TITLE = "";

  // snapshot of a toy model (thumbs/<id>-light.webp, -dark.webp); CSS shows the one for the theme
  const snap = (id) => '<img class="th-light" src="' + ROOT + "thumbs/" + id + '-light.webp" alt="" loading="lazy">' +
    '<img class="th-dark" src="' + ROOT + "thumbs/" + id + '-dark.webp" alt="" loading="lazy">';
  function tocRows(toc) {
    let h = "";
    for (const t of toc) {
      const toys = t.num ? APPS.filter((a) => a.sec.includes(t.num)) : [];
      h += '<a class="side-row' + (t.level > 1 ? " sub" : "") + '" href="' + (ON_TEXT ? "" : ROOT + "index.html") + "#" + esc(t.id) + '" data-toc="' + esc(t.id) + '">' +
        (t.num ? '<span class="num">' + esc(t.num) + "</span>" : "") + '<span class="lbl">' + t.title + "</span>" +
        toys.map((a) => '<span class="side-snap" title="Toy model: ' + esc(a.title) + '">' + snap(a.id) + "</span>").join("") + "</a>";
    }
    return h;
  }

  // top bar text: "Quantizing Gravity – <section>", then the subsection (or the subtitle of a toy model)
  function setBar(main, sub) {
    const m = document.getElementById("bar-main"), s = document.getElementById("bar-sub"), d = document.getElementById("bar-dash");
    if (!m) return;
    m.innerHTML = main || "";
    d.hidden = !main;
    s.innerHTML = sub || "";
  }

  function init(o) {
    ROOT = o.root || "";
    ON_TEXT = o.active === "text";
    APP_TITLE = o.title || "";
    const root = ROOT;
    const page = document.getElementById("page");
    let apps = "";
    for (const a of APPS) {
      apps += '<a class="side-row toyrow' + (o.active === a.id ? " active" : "") + '" href="' + root + a.href + '"><span class="side-snap big">' + snap(a.id) + "</span><span>" + esc(a.title) + "</span></a>";
    }
    const side = (which, head, badge, label, body) =>
      '<aside class="sidebar ' + which + (hidden(which) ? " collapsed" : "") + '" data-side="' + which + '">' +
      '<div class="siderail"><button class="iconbtn small" type="button" data-show title="Show ' + label.toLowerCase() + '">' + (which === "left" ? ICON.right : ICON.left) + "</button></div>" +
      '<div class="sidebar-full"><div class="sidebar-head">' + head +
      '<span class="spacer"></span><button class="iconbtn small" type="button" data-hide title="Hide this side">' + (which === "left" ? ICON.left : ICON.right) + "</button></div>" +
      '<nav class="sidebar-list"><div class="side-body" id="side-' + which + '-body">' + body + "</div></nav></div></aside>";
    const app = document.createElement("div");
    app.id = "app";
    app.innerHTML =
      side("left", "<span>Contents</span>", "a", "Contents", o.toc && o.toc.length ? tocRows(o.toc) : "") +
      '<div class="main"><div class="topbar"><button class="iconbtn menu-btn" id="menu-btn" title="Contents">' + ICON.menu + "</button>" +
      '<a class="title" href="' + root + 'index.html">Quantizing Gravity</a><span class="dash" id="bar-dash" hidden>–</span>' +
      '<span class="title2" id="bar-main"></span><span class="sub" id="bar-sub"></span>' +
      '<span class="spacer"></span><span id="topbar-extra"></span>' +
      '<button class="iconbtn" id="theme-btn"></button>' +
      '<a class="iconbtn" href="' + root + 'tutorial.pdf" download="quantizing-gravity.pdf" title="Download the tutorial as PDF">' + ICON.pdf + "<span>PDF</span></a>" +
      '<button class="iconbtn menu-btn" id="models-btn" title="Toy models">' + ICON.grid + "</button>" +
      '</div><div class="content" id="content"></div></div>' +
      side("right", "<span>Toy models</span>", "b", "Toy models", apps);
    document.body.insertBefore(app, document.body.firstChild);
    document.getElementById("content").appendChild(page);
    document.getElementById("theme-btn").addEventListener("click", cycle);
    if (ON_TEXT) setBar("", "");
    else setBar(esc(APP_TITLE), esc(o.subtitle || ""));

    // hide / show a side; on a narrow screen the sides are drawers
    function setSide(which, hide) {
      const s = app.querySelector('.sidebar[data-side="' + which + '"]');
      if (narrow()) { app.classList.remove("drawer-" + which); return; }
      s.classList.toggle("collapsed", hide);
      try { localStorage.setItem("side-" + which, hide ? "0" : "1"); } catch (e) {}
      window.dispatchEvent(new Event("resize"));
    }
    for (const s of app.querySelectorAll(".sidebar")) {
      s.querySelector("[data-hide]").addEventListener("click", () => setSide(s.dataset.side, true));
      s.querySelector("[data-show]").addEventListener("click", () => setSide(s.dataset.side, false));
      s.querySelector(".sidebar-list").addEventListener("click", (e) => { if (e.target.closest("a")) app.classList.remove("drawer-left", "drawer-right"); });
    }
    document.getElementById("menu-btn").addEventListener("click", () => { app.classList.remove("drawer-right"); app.classList.toggle("drawer-left"); });
    document.getElementById("models-btn").addEventListener("click", () => { app.classList.remove("drawer-left"); app.classList.toggle("drawer-right"); });
    app.querySelector(".content").addEventListener("click", () => app.classList.remove("drawer-left", "drawer-right"));

    // a toy model page gets the contents of the article from toc.js (written by the text build)
    if (!(o.toc && o.toc.length)) {
      const fill = () => { if (window.SITE_TOC) document.getElementById("side-left-body").innerHTML = tocRows(window.SITE_TOC); };
      if (window.SITE_TOC) fill();
      else { const sc = document.createElement("script"); sc.src = root + "toc.js"; sc.onload = fill; document.head.appendChild(sc); }
    }
    const act = app.querySelector(".sidebar.right .side-row.active");
    if (act) act.scrollIntoView({ block: "nearest" });
    apply();
  }

  // Highlight the sidebar row of the section currently at the top of `scroller`,
  // and show that section in the top bar.
  function trackToc(scroller) {
    const rows = Array.from(document.querySelectorAll("[data-toc]"));
    const heads = rows.map((r) => document.getElementById(r.dataset.toc)).filter(Boolean);
    const label = (r) => r ? Array.from(r.children).filter((c) => !c.classList.contains("side-snap")).map((c) => c.innerHTML).join(" ") : "";
    let cur = null;
    function update() {
      const top = scroller.getBoundingClientRect().top + 40;
      let best = null;
      for (const h of heads) if (h.getBoundingClientRect().top <= top) best = h;
      const id = best ? best.id : "";
      if (id !== cur) {
        cur = id;
        for (const r of rows) r.classList.toggle("active", r.dataset.toc === cur);
        const i = rows.findIndex((r) => r.dataset.toc === cur);
        if (i < 0) { setBar("", ""); return; }
        rows[i].scrollIntoView({ block: "nearest" });
        let j = i;
        while (j > 0 && rows[j].classList.contains("sub")) j--;
        setBar(label(rows[j]), j === i ? "" : label(rows[i]));
      }
    }
    scroller.addEventListener("scroll", update, { passive: true });
    update();
  }

  window.Shell = { init, trackToc, theme: effective, onTheme: (fn) => listeners.add(fn) };
})();
