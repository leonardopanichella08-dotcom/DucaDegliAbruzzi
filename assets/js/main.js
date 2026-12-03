/* Hotel Duca degli Abruzzi — JS del sito (vanilla, nessuna dipendenza).
   Ogni modulo parte solo se in pagina c'è il suo elemento.
   Con «riduci movimento» restano solo le funzioni, senza effetti. */
(function () {
  "use strict";

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var raf = window.requestAnimationFrame.bind(window);

  /* Testi dell'interfaccia nelle due lingue (la lingua viene da <html lang>) */
  var EN = document.documentElement.lang === "en";
  var T = EN ? {
    menuOpen: "Open menu", menuClose: "Close menu", photo: "Photo %1 of %2",
    agePh: "Age…", ageLabel: "Age of child %1 *", age0: "0 (under 1 year)", year: " year", years: " years",
    req: "Required field", reqBox: "Required", email: "Please enter a valid e-mail", tel: "Please enter a valid phone number",
    dates: "Departure must be after arrival", guests: "Add at least one guest", check: "Please check the highlighted fields.",
    send: "Send request on WhatsApp",
    waIntro: "Hello, I would like a quote for a stay at Hotel Duca degli Abruzzi.", waArr: "Arrival", waDep: "Departure", waNights: "nights", waNight: "night",
    waBoard: "Board", waAd: "Adults", waCh: "Children", waAges: "ages", waAge0: "under 1", waYrs: "", waName: "Name", waEmail: "E-mail", waTel: "Phone / WhatsApp",
    waSource: "How I heard about you", waNotes: "Notes", waNews: "I'd like to receive offers and news", waYes: "yes", waThanks: "Thank you!",
    offer: "Interested in the offer: ", nlEmail: "Please enter a valid e-mail address.", nlPriv: "To subscribe, please confirm you have read the privacy policy.",
    nlOk: "Thank you! You're subscribed.", lbLabel: "Enlarged photo", lbClose: "Close", lbPrev: "Previous photo", lbNext: "Next photo"
  } : {
    menuOpen: "Apri menu", menuClose: "Chiudi menu", photo: "Foto %1 di %2",
    agePh: "Età…", ageLabel: "Età bambino %1 *", age0: "0 (meno di 1 anno)", year: " anno", years: " anni",
    req: "Campo obbligatorio", reqBox: "Obbligatorio", email: "Inserisci un'e-mail valida", tel: "Inserisci un numero valido",
    dates: "La partenza deve essere dopo l'arrivo", guests: "Indica almeno un ospite", check: "Controlla i campi evidenziati.",
    send: "Invia richiesta su WhatsApp",
    waIntro: "Buongiorno, vorrei richiedere un preventivo per un soggiorno all'Hotel Duca degli Abruzzi.", waArr: "Arrivo", waDep: "Partenza", waNights: "notti", waNight: "notte",
    waBoard: "Trattamento", waAd: "Adulti", waCh: "Bambini", waAges: "età", waAge0: "meno di 1 anno", waYrs: " anni", waName: "Nome", waEmail: "E-mail", waTel: "Telefono / WhatsApp",
    waSource: "Come vi ho conosciuto", waNotes: "Note", waNews: "Desidero ricevere offerte e novità", waYes: "sì", waThanks: "Grazie!",
    offer: "Interessati all'offerta: ", nlEmail: "Inserisci un indirizzo e-mail valido.", nlPriv: "Per iscriverti conferma di aver letto l'informativa privacy.",
    nlOk: "Grazie! Iscrizione registrata.", lbLabel: "Foto ingrandita", lbClose: "Chiudi", lbPrev: "Foto precedente", lbNext: "Foto successiva"
  };
  var fmt = function (s, a, b) { return s.replace("%1", a).replace("%2", b); };

  /* ---------------------------------------------------------
     1. Header: si compatta, si nasconde scendendo, torna salendo
     --------------------------------------------------------- */
  var header = $("#header");
  var mobileBar = $(".mobile-bar");
  var lastY = window.scrollY, ticking = false;
  function onScrollChrome() {
    ticking = false;
    var y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 8);
    if (!document.body.classList.contains("nav-open")) {
      var down = y > lastY + 4, up = y < lastY - 4;
      if (down && y > 400) header.classList.add("is-hidden");
      if (up || y < 200) header.classList.remove("is-hidden");
    }
    lastY = y;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; raf(onScrollChrome); } }, { passive: true });
  onScrollChrome();

  // la barra mobile si toglie quando il modulo preventivo è a schermo
  var quoteSection = $("#preventivo");
  if (mobileBar && quoteSection && "IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { mobileBar.classList.toggle("is-hidden", e[0].isIntersecting); }, { threshold: 0.15 }).observe(quoteSection);
  }

  /* ---------------------------------------------------------
     2. Menu: pannello mobile + gruppo "Il soggiorno"
     --------------------------------------------------------- */
  var burger = $("#burger"), nav = $("#nav");
  $$(".nav__list > li").forEach(function (li, i) { li.style.setProperty("--i", i); });
  function setNav(open) {
    if (open) nav.style.setProperty("--nav-top", header.getBoundingClientRect().bottom + "px");
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? T.menuClose : T.menuOpen);
    document.body.classList.toggle("nav-open", open);
    if (window.__lenis) window.__lenis[open ? "stop" : "start"]();
  }
  nav.setAttribute("data-lenis-prevent", "");
  burger.addEventListener("click", function () { setNav(!nav.classList.contains("is-open")); });
  $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { setNav(false); }); });
  $$(".nav__toggle").forEach(function (t) {
    t.addEventListener("click", function () {
      var g = t.parentElement, open = !g.classList.contains("is-open");
      g.classList.toggle("is-open", open);
      t.setAttribute("aria-expanded", String(open));
    });
  });
  document.addEventListener("click", function (e) {
    $$(".nav__group.is-open").forEach(function (g) {
      if (!g.contains(e.target) && window.innerWidth >= 1240) { g.classList.remove("is-open"); $(".nav__toggle", g).setAttribute("aria-expanded", "false"); }
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (nav.classList.contains("is-open")) { setNav(false); burger.focus(); }
    $$(".nav__group.is-open").forEach(function (g) { g.classList.remove("is-open"); $(".nav__toggle", g).setAttribute("aria-expanded", "false"); });
  });
  window.matchMedia("(min-width: 1240px)").addEventListener("change", function (mq) { if (mq.matches) setNav(false); });
  // nel menu mobile il gruppo della pagina corrente parte aperto
  var activeGroup = $(".nav__group.is-active");
  if (activeGroup && window.innerWidth < 1240) { activeGroup.classList.add("is-open"); $(".nav__toggle", activeGroup).setAttribute("aria-expanded", "true"); }

  /* ---------------------------------------------------------
     3. Hero: titolo parola per parola, slideshow, parallasse
     --------------------------------------------------------- */
  $$("[data-split]").forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.innerHTML = words.map(function (w, i) {
      return '<span class="w" aria-hidden="true"><span style="--wi:' + i + '">' + w + "</span></span>";
    }).join(" ");
  });
  // due frame: il browser disegna lo stato iniziale, poi parte l'entrata
  raf(function () { raf(function () { document.documentElement.classList.add("is-loaded"); }); });

  var slideshow = $("[data-slideshow]");
  if (slideshow) {
    var slides = $$(".hero__img", slideshow), dotsBox = $(".hero__dots"), cur = 0, timer = null, MS = 6500;
    dotsBox.style.setProperty("--slide-ms", MS + "ms");
    var dots = slides.map(function (s, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", fmt(T.photo, i + 1, slides.length));
      b.addEventListener("click", function () { go(i); restart(); });
      dotsBox.appendChild(b);
      return b;
    });
    function go(i) {
      slides[cur].classList.remove("is-active");
      cur = (i + slides.length) % slides.length;
      var img = slides[cur];
      img.loading = "eager";
      img.classList.remove("is-active"); void img.offsetWidth; img.classList.add("is-active");
      dots.forEach(function (d, k) { d.setAttribute("aria-current", String(k === cur)); });
      // la successiva si scarica in anticipo
      slides[(cur + 1) % slides.length].loading = "eager";
    }
    function restart() { clearInterval(timer); if (!reduced) timer = setInterval(function () { go(cur + 1); }, MS); }
    go(0);
    if (reduced) dotsBox.classList.add("is-paused");
    restart();
    document.addEventListener("visibilitychange", function () { if (document.hidden) clearInterval(timer); else restart(); });
  }

  var heroLayer = $(".hero__slides, .page-hero__img");
  if (heroLayer && !reduced) {
    var heroBox = heroLayer.parentElement;
    window.addEventListener("scroll", function () {
      raf(function () {
        var h = heroBox.offsetHeight, y = Math.min(window.scrollY, h);
        heroLayer.style.setProperty("--hy", (y * 0.3).toFixed(1) + "px");
      });
    }, { passive: true });
  }

  /* ---------------------------------------------------------
     4. Entrate allo scorrimento: sfocato → nitido, a scaglioni
     --------------------------------------------------------- */
  var REVEAL = [
    "main .section__head > *", "main .intro__text > *", "main .split__text > *",
    "main .stats", "main .cards-4 > *", "main .cards-3:not(.rail) > *", "main .cards-2 > *", "main .rail",
    "main .rooms__text > *", "main .faq__item", "main .quote__intro > *", "main .form",
    "main .room-card__body > *", "main .pricelist li", "main .notice", "main .route", "main .contact-line", "main .checklist > li",
    "main .filters", "main .cta-band > *", "main .prose > *", "main .glide", "main .feature-list > *",
    "main .statement > *", "main .numbered > li", "main .band__panel", "main .duo__panel", "main .tabs__list", "main .note-line"
  ].join(",");
  var UNVEIL = "main .ph, main .trio .ph, main .room-card__media, main .bento__item, main .map";

  if (!reduced && "IntersectionObserver" in window) {
    var idx = new Map();
    var targets = $$(REVEAL).filter(function (n) { return !n.closest(".hero, .page-hero"); });
    targets.forEach(function (n) {
      var p = n.parentElement, i = idx.get(p) || 0;
      idx.set(p, i + 1);
      n.style.setProperty("--i", Math.min(i, 8));
      n.classList.add("fx-in");
    });
    var unveil = $$(UNVEIL);
    var idx2 = new Map();
    unveil.forEach(function (n) {
      var p = n.parentElement, i = idx2.get(p) || 0;
      idx2.set(p, i + 1);
      n.style.setProperty("--i", Math.min(i, 6));
      n.classList.add("fx-unveil");
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("fx-on"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    targets.forEach(function (n) { io.observe(n); });
    // le foto con la tendina si osservano dal contenitore: Chrome conta il clip-path
    // dell'elemento stesso e lo vedrebbe sempre «fuori schermo»
    var byBox = new Map();
    unveil.forEach(function (n) { var p = n.parentElement; if (!byBox.has(p)) byBox.set(p, []); byBox.get(p).push(n); });
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        byBox.get(e.target).forEach(function (n) { n.classList.add("fx-on"); });
        io2.unobserve(e.target);
      });
    }, { threshold: 0.08 });
    byBox.forEach(function (_, box) { io2.observe(box); });
  }

  /* ---------------------------------------------------------
     5. Parallasse leggero delle foto grandi
     --------------------------------------------------------- */
  var par = $$("[data-parallax]");
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) window.gsap.registerPlugin(window.ScrollTrigger);
  if (par.length && !reduced && hasGsap) {
    par.forEach(function (p) {
      var img = p.querySelector("img");
      if (!img) return;
      window.gsap.fromTo(img, { "--py": "-30px" }, { "--py": "30px", ease: "none",
        scrollTrigger: { trigger: p, start: "top bottom", end: "bottom top", scrub: true } });
    });
  } else if (par.length && !reduced) {
    var parTick = false;
    var paint = function () {
      parTick = false;
      var vh = window.innerHeight;
      par.forEach(function (p) {
        var r = p.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var k = (r.top + r.height / 2 - vh / 2) / vh;
        var img = p.querySelector("img");
        if (img) img.style.setProperty("--py", (k * -34).toFixed(1) + "px");
      });
    };
    window.addEventListener("scroll", function () { if (!parTick) { parTick = true; raf(paint); } }, { passive: true });
    paint();
  }

  /* ---------------------------------------------------------
     6. Contatori (80 m, 100 %…)
     --------------------------------------------------------- */
  var counters = $$("[data-count]");
  if (counters.length && !reduced && "IntersectionObserver" in window) {
    var ioC = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, to = Number(el.dataset.count), t0 = performance.now(), dur = 1600;
        (function step(t) {
          var k = Math.min(1, (t - t0) / dur);
          el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
          if (k < 1) raf(step);
        })(t0);
        ioC.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { c.textContent = "0"; ioC.observe(c); });
  }

  /* ---------------------------------------------------------
     7. Card che si inclinano con la luce + pulsanti magnetici
     --------------------------------------------------------- */
  if (fine && !reduced) {
    var TILT = ".feature, .offer, .bx, .review, .offer-feature, .faq__item";
    $$(TILT).forEach(function (c) { if (!c.closest(".rail")) c.classList.add("tilt"); });
    document.addEventListener("pointermove", function (e) {
      var c = e.target.closest && e.target.closest(".tilt");
      if (c) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty("--ry", ((x - 0.5) * 7).toFixed(2) + "deg");
        c.style.setProperty("--rx", ((0.5 - y) * 6).toFixed(2) + "deg");
        c.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        c.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        c.classList.add("is-tilting");
      }
      var b = e.target.closest && e.target.closest(".btn:not(.btn--text)");
      if (b) {
        var rb = b.getBoundingClientRect();
        b.style.setProperty("--bx", (((e.clientX - rb.left) / rb.width - 0.5) * 8).toFixed(1) + "px");
        b.style.setProperty("--by", (((e.clientY - rb.top) / rb.height - 0.5) * 6).toFixed(1) + "px");
      }
    }, { passive: true });
    document.addEventListener("pointerout", function (e) {
      var c = e.target.closest && e.target.closest(".tilt");
      if (c && !c.contains(e.relatedTarget)) { c.classList.remove("is-tilting"); c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); }
      var b = e.target.closest && e.target.closest(".btn");
      if (b && !b.contains(e.relatedTarget)) { b.style.removeProperty("--bx"); b.style.removeProperty("--by"); }
    });
  }

  /* ---------------------------------------------------------
     8. Pannelli impilati: quello sotto si rimpicciolisce e si scurisce
     --------------------------------------------------------- */
  var panels = $$(".stack__panel");
  if (panels.length > 1 && !reduced) {
    var stTick = false;
    var stackPaint = function () {
      stTick = false;
      if (window.innerWidth < 900) return;
      panels.forEach(function (p, i) {
        var next = panels[i + 1];
        if (!next) return;
        var a = p.getBoundingClientRect(), b = next.getBoundingClientRect();
        var k = Math.max(0, Math.min(1, 1 - (b.top - a.top) / a.height));
        p.style.setProperty("--stack-s", (1 - k * 0.06).toFixed(3));
        p.style.setProperty("--stack-b", (1 - k * 0.35).toFixed(3));
      });
    };
    window.addEventListener("scroll", function () { if (!stTick) { stTick = true; raf(stackPaint); } }, { passive: true });
    stackPaint();
  }

  /* ---------------------------------------------------------
     9. Slider camere (home)
     --------------------------------------------------------- */
  var slider = $("#rooms-slider");
  if (slider) {
    var rSlides = $$(".slide", slider), rooms = $$("#room-list .room"), idxLabel = $("#room-index"), bar = $(".slider__progress", slider), rc = 0;
    var showRoom = function (i) {
      var n = (i + rSlides.length) % rSlides.length;
      if (n === rc && rSlides[n].classList.contains("is-active")) return;
      slider.classList.toggle("is-back", i < rc);
      rSlides.forEach(function (s) { s.classList.remove("is-leaving"); });
      rSlides[rc].classList.remove("is-active");
      rSlides[rc].classList.add("is-leaving");
      rc = n;
      rSlides[rc].classList.add("is-active");
      rSlides.forEach(function (s, k) { s.setAttribute("aria-hidden", String(k !== rc)); });
      rooms.forEach(function (r, k) { r.classList.toggle("is-active", k === rc); $("button", r).setAttribute("aria-pressed", String(k === rc)); });
      idxLabel.textContent = String(rc + 1).padStart(2, "0");
      if (bar) bar.style.setProperty("--p", rc);
    };
    $$(".slider__btn", slider).forEach(function (b) { b.addEventListener("click", function () { showRoom(rc + Number(b.dataset.dir)); }); });
    rooms.forEach(function (r, k) { $("button", r).addEventListener("click", function () { showRoom(k); }); });
    var track = $(".slider__track", slider), x0 = null;
    track.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
    track.addEventListener("pointerup", function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) showRoom(rc + (dx < 0 ? 1 : -1));
    });
    rooms.forEach(function (r, k) { $("button", r).setAttribute("aria-pressed", String(k === 0)); });
  }

  /* ---------------------------------------------------------
     10. Caroselli a trascinamento con card 3D (mobile)
     --------------------------------------------------------- */
  $$(".rail").forEach(function (rail) {
    if (reduced) return;
    var paint3d = function () {
      if (window.innerWidth >= 800) { Array.prototype.forEach.call(rail.children, function (c) { c.style.removeProperty("--sw-ry"); c.style.removeProperty("--sw-s"); c.style.removeProperty("--sw-o"); }); return; }
      var tr = rail.getBoundingClientRect(), mid = tr.left + tr.width / 2;
      Array.prototype.forEach.call(rail.children, function (c) {
        var r = c.getBoundingClientRect();
        var d = Math.max(-1.2, Math.min(1.2, (r.left + r.width / 2 - mid) / tr.width)), a = Math.min(Math.abs(d), 1);
        c.style.setProperty("--sw-ry", (d * -18).toFixed(2) + "deg");
        c.style.setProperty("--sw-s", (1 - a * 0.08).toFixed(3));
        c.style.setProperty("--sw-o", (1 - a * a * 0.4).toFixed(3));
      });
    };
    var t = false;
    rail.addEventListener("scroll", function () { if (!t) { t = true; raf(function () { t = false; paint3d(); }); } }, { passive: true });
    window.addEventListener("resize", paint3d);
    paint3d();
  });

  /* ---------------------------------------------------------
     11. Recensioni che scorrono da sole (si fermano al tocco)
     --------------------------------------------------------- */
  $$("[data-glide]").forEach(function (box) {
    var track = $(".glide__track", box);
    var originals = Array.prototype.slice.call(track.children);
    // trascinamento col mouse
    var down = null, moved = 0;
    box.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = { x: e.clientX, left: box.scrollLeft }; moved = 0; });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - down.x;
      if (Math.abs(dx) > 4) { moved = Math.abs(dx); box.classList.add("is-dragging"); }
      box.scrollLeft = down.left - dx;
    });
    window.addEventListener("pointerup", function () { down = null; box.classList.remove("is-dragging"); });
    box.addEventListener("click", function (e) { if (moved > 5) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
    if (reduced || originals.length < 2) return;
    // seconda fila uguale: il giro ricomincia senza salti
    originals.forEach(function (c) {
      var copy = c.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      $$("a,button", copy).forEach(function (el) { el.tabIndex = -1; });
      track.appendChild(copy);
    });
    var SPEED = 32, stopped = false, visible = false, last = 0, pos = 0, rid = 0;
    var half = function () { return track.scrollWidth / 2; };
    var tick = function (tm) {
      rid = 0;
      if (stopped || !visible || document.hidden) { last = 0; return; }
      var dt = last ? Math.min(64, tm - last) : 0; last = tm;
      pos += SPEED * dt / 1000;
      if (pos >= half()) pos -= half();
      box.scrollLeft = pos;
      rid = raf(tick);
    };
    var run = function () { if (!rid && !stopped) rid = raf(tick); };
    var stop = function () { stopped = true; cancelAnimationFrame(rid); rid = 0; };
    ["pointerdown", "touchstart", "keydown", "focusin"].forEach(function (ev) { box.addEventListener(ev, stop, { passive: true }); });
    box.addEventListener("wheel", function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) stop(); }, { passive: true });
    document.addEventListener("visibilitychange", run);
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) { pos = box.scrollLeft; run(); } }, { threshold: 0.2 }).observe(box);
  });

  /* ---------------------------------------------------------
     12. FAQ: una aperta alla volta
     --------------------------------------------------------- */
  var faqs = $$(".faq__item");
  faqs.forEach(function (d) {
    d.addEventListener("toggle", function () { if (d.open) faqs.forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  /* ---------------------------------------------------------
     13. Modulo preventivo
     --------------------------------------------------------- */
  var form = $("#quote-form");
  if (form) {
    var arrivo = $("#f-arrivo"), partenza = $("#f-partenza");
    var bambini = $("#f-bambini"), agesBox = $("#child-ages");
    var errorBox = $("#form-error"), success = $("#form-success");
    var iso = function (d) { return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
    var today = new Date();
    arrivo.min = iso(today);
    partenza.min = iso(new Date(today.getTime() + 864e5));
    arrivo.addEventListener("change", function () {
      if (!arrivo.value) return;
      var next = new Date(arrivo.value + "T12:00:00"); next.setDate(next.getDate() + 1);
      partenza.min = iso(next);
      if (partenza.value && partenza.value <= arrivo.value) partenza.value = iso(next);
    });

    var renderAges = function () {
      var n = Number(bambini.value) || 0;
      var prev = $$("select", agesBox).map(function (s) { return s.value; });
      agesBox.innerHTML = "";
      for (var i = 0; i < n; i++) {
        var id = "f-eta-" + (i + 1), wrap = document.createElement("div");
        wrap.className = "field field--age";
        var opts = '<option value="" disabled' + (prev[i] ? "" : " selected") + ">" + T.agePh + "</option>";
        for (var a = 0; a <= 17; a++) {
          opts += '<option value="' + a + '"' + (prev[i] === String(a) ? " selected" : "") + ">" + (a === 0 ? T.age0 : a + (a === 1 ? T.year : T.years)) + "</option>";
        }
        wrap.innerHTML = '<label for="' + id + '">' + fmt(T.ageLabel, i + 1) + '</label><select id="' + id + '" name="eta_bambino_' + (i + 1) + '" required>' + opts + "</select>";
        agesBox.appendChild(wrap);
      }
    };
    bambini.addEventListener("change", renderAges);

    // offerta/camera scelta in un'altra pagina: la nota arriva già scritta
    var addNote = function (label) {
      var note = $("#f-note"), txt = T.offer + label;
      if (note.value.indexOf(txt) === -1) note.value = (note.value ? note.value + "\n" : "") + txt;
    };
    try { var picked = sessionStorage.getItem("duca-offer"); if (picked) { addNote(picked); sessionStorage.removeItem("duca-offer"); } } catch (e) {}
    $$("[data-offer]").forEach(function (a) { a.addEventListener("click", function () { addNote(a.dataset.offer); }); });

    var markField = function (el, msg) {
      var box = el.closest(".field") || el.closest(".check");
      if (!box) return;
      box.classList.toggle("is-invalid", !!msg);
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      var err = box.querySelector(".field__err");
      if (msg && box.classList.contains("field")) {
        if (!err) { err = document.createElement("span"); err.className = "field__err"; err.id = el.id + "-err"; box.appendChild(err); }
        err.textContent = msg;
        el.setAttribute("aria-describedby", err.id);
      } else if (err) { err.remove(); el.removeAttribute("aria-describedby"); }
    };
    var validate = function () {
      var firstBad = null;
      $$("input, select, textarea", form).forEach(function (el) {
        var msg = "";
        if (el.type === "checkbox") { if (el.required && !el.checked) msg = T.reqBox; }
        else if (el.required && !String(el.value).trim()) msg = T.req;
        else if (el.type === "email" && el.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value)) msg = T.email;
        else if (el.type === "tel" && el.value && !/^\+?[0-9\s()-]{6,20}$/.test(el.value.trim())) msg = T.tel;
        markField(el, msg);
        if (msg && !firstBad) firstBad = el;
      });
      if (arrivo.value && partenza.value && partenza.value <= arrivo.value) { markField(partenza, T.dates); firstBad = firstBad || partenza; }
      if (Number($("#f-adulti").value) + Number(bambini.value) === 0) { markField($("#f-adulti"), T.guests); firstBad = firstBad || $("#f-adulti"); }
      return firstBad;
    };
    var clear = function (e) { if (e.target.getAttribute("aria-invalid") === "true") markField(e.target, ""); };
    form.addEventListener("input", clear);
    form.addEventListener("change", clear);
    // invio: si apre WhatsApp verso l'hotel con tutta la richiesta già scritta (l'ospite preme Invia)
    var success2 = success;
    var waLink = $("#form-wa");
    var fmtDate = function (v) { return v ? v.split("-").reverse().join("/") : ""; };
    var optText = function (sel) { var o = sel.selectedOptions[0]; return o && o.value ? o.text.trim() : ""; };
    var buildMessage = function () {
      var get = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; };
      var arr = get("f-arrivo"), dep = get("f-partenza");
      var n = Math.round((new Date(dep + "T12:00:00") - new Date(arr + "T12:00:00")) / 864e5);
      var kids = Number(bambini.value) || 0;
      var ages = $$("select", agesBox).map(function (sel) { return sel.value === "0" ? T.waAge0 : sel.value + T.waYrs; });
      var tel = get("f-tel");
      if ($(".input-prefix", form) && tel) tel = "+39 " + tel;
      var lines = [
        T.waIntro, "",
        T.waArr + ": " + fmtDate(arr),
        T.waDep + ": " + fmtDate(dep) + (n > 0 ? " (" + n + " " + (n === 1 ? T.waNight : T.waNights) + ")" : ""),
        T.waBoard + ": " + optText($("#f-trattamento")),
        T.waAd + ": " + $("#f-adulti").value,
        T.waCh + ": " + kids + (kids ? " (" + T.waAges + ": " + ages.join(", ") + ")" : ""),
        "",
        T.waName + ": " + get("f-nome") + " " + get("f-cognome"),
        T.waEmail + ": " + get("f-email"),
        T.waTel + ": " + tel
      ];
      var src = optText($("#f-fonte"));
      if (src) lines.push(T.waSource + ": " + src);
      var note = get("f-note");
      if (note) lines.push(T.waNotes + ": " + note);
      var nlBox = $("input[name=newsletter]", form);
      if (nlBox && nlBox.checked) lines.push(T.waNews + ": " + T.waYes);
      lines.push("", T.waThanks);
      return "https://wa.me/390854450700?text=" + encodeURIComponent(lines.join("\n"));
    };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = validate();
      if (bad) { errorBox.textContent = T.check; errorBox.hidden = false; bad.focus(); return; }
      errorBox.hidden = true;
      var url = buildMessage();
      waLink.href = url;
      window.open(url, "_blank", "noopener");
      success2.hidden = false;
      waLink.focus();
    });
    var editBtn = $("#form-edit");
    if (editBtn) editBtn.addEventListener("click", function () { success2.hidden = true; $("button[type=submit]", form).focus(); });
  }

  // pagine senza modulo: il link "Richiedi" porta la camera/offerta scelta alla pagina Contatti
  if (!form) {
    $$("[data-offer]").forEach(function (a) {
      a.addEventListener("click", function () { try { sessionStorage.setItem("duca-offer", a.dataset.offer); } catch (e) {} });
    });
  }

  /* ---------------------------------------------------------
     15. Gallery: filtri + lightbox (tastiera e swipe)
     --------------------------------------------------------- */
  var gallery = $("#gallery");
  if (gallery) {
    var items = $$(".masonry__item", gallery);
    $$(".filters button").forEach(function (b) {
      b.addEventListener("click", function () {
        $$(".filters button").forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
        var f = b.dataset.filter;
        items.forEach(function (it) { it.hidden = !(f === "all" || it.dataset.cat === f); });
      });
    });
    var lb = document.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", T.lbLabel);
    lb.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure>' +
      '<button class="lightbox__close" type="button" aria-label="' + T.lbClose + '"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>' +
      '<button class="lightbox__prev" type="button" aria-label="' + T.lbPrev + '"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<button class="lightbox__next" type="button" aria-label="' + T.lbNext + '"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
    document.body.appendChild(lb);
    var lbImg = $("img", lb), lbCap = $("figcaption", lb), li = 0, opener = null;
    var visibleItems = function () { return items.filter(function (it) { return !it.hidden; }); };
    var show = function (i) {
      var list = visibleItems(); li = (i + list.length) % list.length;
      var it = list[li], img = $("img", it);
      lbImg.src = it.dataset.full || img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = img.alt + " · " + (li + 1) + " / " + list.length;
    };
    var open = function (it) { opener = it; show(visibleItems().indexOf(it)); lb.classList.add("is-open"); document.body.style.overflow = "hidden"; if (window.__lenis) window.__lenis.stop(); $(".lightbox__close", lb).focus(); };
    var close = function () { lb.classList.remove("is-open"); document.body.style.overflow = ""; if (window.__lenis) window.__lenis.start(); if (opener) opener.focus(); };
    items.forEach(function (it) { it.addEventListener("click", function () { open(it); }); });
    $(".lightbox__close", lb).addEventListener("click", close);
    $(".lightbox__prev", lb).addEventListener("click", function () { show(li - 1); });
    $(".lightbox__next", lb).addEventListener("click", function () { show(li + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(li - 1);
      if (e.key === "ArrowRight") show(li + 1);
    });
    var sx = null;
    lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(li + (dx < 0 ? 1 : -1)); sx = null; });
  }

  /* ---------------------------------------------------------
     16. Link alla pagina corrente con #preventivo: scorrimento morbido
     --------------------------------------------------------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function () { header.classList.remove("is-hidden"); });
  });
  /* ---------------------------------------------------------
     17. Elenco con foto fissa: la foto segue la voce a schermo
     --------------------------------------------------------- */
  $$(".scrolly").forEach(function (box) {
    var items = $$(".scrolly__item", box), pics = $$(".scrolly__media img", box);
    if (!items.length) return;
    var set = function (i) {
      items.forEach(function (it, k) { it.classList.toggle("is-active", k === i); });
      pics.forEach(function (im, k) { im.classList.toggle("is-active", k === i); if (k === i || k === i + 1) im.loading = "eager"; });
    };
    set(0);
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) set(items.indexOf(e.target)); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    items.forEach(function (it) { io.observe(it); });
  });

  /* ---------------------------------------------------------
     18. Schede (club, servizi): tastiera con frecce, foto che entra
     --------------------------------------------------------- */
  $$(".tabs").forEach(function (box) {
    var btns = $$(".tabs__btn", box), panels = $$(".tabs__panel", box);
    var show = function (i, focus) {
      btns.forEach(function (b, k) { b.setAttribute("aria-selected", String(k === i)); b.tabIndex = k === i ? 0 : -1; });
      panels.forEach(function (p, k) {
        p.hidden = k !== i;
        p.classList.remove("is-in");
        if (k === i && !reduced) { void p.offsetWidth; p.classList.add("is-in"); }
      });
      if (focus) btns[i].focus();
    };
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () { show(i); });
      b.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); show((i + 1) % btns.length, true); }
        if (e.key === "ArrowLeft") { e.preventDefault(); show((i - 1 + btns.length) % btns.length, true); }
      });
    });
    show(0);
  });
  /* ---------------------------------------------------------
     19. Pillola che scivola tra le voci del menu (desktop)
     --------------------------------------------------------- */
  var navList = $(".nav__list");
  if (navList && fine) {
    var pill = document.createElement("span");
    pill.className = "nav__pill";
    pill.setAttribute("aria-hidden", "true");
    navList.appendChild(pill);
    var moveTo = function (a) {
      if (!a || window.innerWidth < 1240) { pill.classList.remove("is-on"); return; }
      var lr = navList.getBoundingClientRect(), r = a.getBoundingClientRect();
      pill.style.setProperty("--px", (r.left - lr.left) + "px");
      pill.style.setProperty("--pw", r.width + "px");
      pill.classList.add("is-on");
    };
    var current = $('.nav__list > li > a[aria-current="page"]', navList);
    $$(".nav__list > li > a", navList).forEach(function (a) {
      a.addEventListener("mouseenter", function () { moveTo(a); });
      a.addEventListener("focus", function () { moveTo(a); });
    });
    navList.addEventListener("mouseleave", function () { moveTo(current); });
    window.addEventListener("resize", function () { moveTo(current); });
    raf(function () { moveTo(current); });
    window.addEventListener("load", function () { moveTo(current); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { moveTo(current); });
  }

  /* ---------------------------------------------------------
     20. Scorrimento morbido (Lenis) + coreografia con GSAP
     --------------------------------------------------------- */
  if (!reduced && window.Lenis) {
    var lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 });
    window.__lenis = lenis;
    if (hasGsap) {
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      (function loop(t) { lenis.raf(t); requestAnimationFrame(loop); })(performance.now());
    }
    // ancore della stessa pagina: scorrimento morbido con lo spazio dell'header
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href*="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
      var url = new URL(a.getAttribute("href"), location.href);
      if (url.pathname !== location.pathname || !url.hash || url.hash === "#") return;
      var el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!el) return;
      e.preventDefault();
      header.classList.remove("is-hidden");
      lenis.scrollTo(el, { offset: -(header.offsetHeight + 28), duration: 1.4 });
      history.pushState(null, "", url.hash);
    });
  }
  if (!reduced && hasGsap) {
    var heroContent = $(".hero__content, .page-hero__content");
    var heroBox2 = $(".hero, .page-hero");
    if (heroContent && heroBox2) {
      window.gsap.to(heroContent, { yPercent: -14, opacity: 0.25, ease: "none",
        scrollTrigger: { trigger: heroBox2, start: "top top", end: "bottom top", scrub: true } });
    }
  }
})();
