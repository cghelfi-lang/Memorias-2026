(function () {
  var D = window.DATA, C = window.CENTROS;
  var $ = function (s) { return document.querySelector(s); };
  var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
  var get = function (path) { return path.split(".").reduce(function (o, k) { return o[k]; }, D); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Textos
  $("#h-equipo").textContent = D.equipo + " · " + D.anio;
  $("#h-titulo").textContent = D.titulo;
  $("#h-sub").textContent = D.subtitulo;
  document.title = D.titulo + " · " + D.equipo;

  var t = D.talleres.escuelasTCTE;
  var tctePct = Math.round(t.alcanzadas / t.total * 100);
  $("#tcte-h").textContent = t.alcanzadas + " escuelas de Tiempo Completo y Tiempo Extendido participaron de talleres";
  $("#tcte-cap").textContent = "Son " + t.alcanzadas + " de las " + t.total + " escuelas de Tiempo Completo y Tiempo Extendido (TC/TE) de todo el país: representan el " + tctePct + "% del total.";
  $("#cob").textContent = D.formacionDocente.coberturaEscuelasPct;
  $("#cierre-msg").textContent = D.cierre.mensaje;
  $("#fuentes").textContent = D.fuentes;

  // Texto animado: letras (título) y palabras (mensaje final)
  function splitChars(el) {
    var txt = el.textContent, h = "";
    for (var i = 0; i < txt.length; i++) {
      h += txt[i] === " " ? " " : '<span class="ch" style="--c:' + i + '">' + txt[i] + "</span>";
    }
    el.innerHTML = h; el.setAttribute("aria-label", txt);
  }
  function splitWords(el) {
    var w = el.textContent.split(" ");
    el.innerHTML = w.map(function (x, i) { return '<span class="wd" style="--c:' + i + '">' + x + "</span>"; }).join(" ");
  }
  splitChars($("#h-titulo")); splitWords($("#cierre-msg"));

  // Un punto por escuela TC/TE: se pintan las que participaron de talleres, se llenan una a una
  (function () {
    var h = "";
    for (var i = 0; i < t.total; i++) h += '<i style="--d:' + (i * 0.5).toFixed(1) + '" class="' + (i < t.alcanzadas ? "on" : "") + '"></i>';
    $("#dots-tcte").innerHTML = h;
  })();

  // Símbolos matemáticos flotando en cada diapositiva
  var SYM = ["π", "∞", "+", "−", "×", "÷", "√", "%", "=", "∑", "Δ", "7", "3", "½", "≈", "∫"];
  var slides = [].slice.call(document.querySelectorAll(".slide"));
  slides.forEach(function (s, si) {
    var f = document.createElement("div"); f.className = "floaters"; f.setAttribute("aria-hidden", "true");
    var n = window.innerWidth < 760 ? 7 : 13, h = "";
    for (var i = 0; i < n; i++) {
      var sz = 28 + Math.random() * 70, rot = (Math.random() * 50 - 25).toFixed(0);
      h += '<i style="left:' + (Math.random() * 96).toFixed(1) + "%;top:" + (Math.random() * 90).toFixed(1) + "%;font-size:" + sz.toFixed(0) +
        "px;--t:" + (9 + Math.random() * 9).toFixed(1) + "s;--dl:-" + (Math.random() * 9).toFixed(1) + "s;--r:" + rot + "deg;--dx:" + (Math.random() * 60 - 30).toFixed(0) + 'px">' +
        SYM[(si * 5 + i) % SYM.length] + "</i>";
    }
    f.innerHTML = h; s.insertBefore(f, s.firstChild);
    // escalonado de entrada
    var k = 0;
    [].slice.call(s.children).filter(function (c) { return !c.classList.contains("floaters"); }).forEach(function (c, i) { c.style.setProperty("--i", i); });
    [].slice.call(s.querySelectorAll(".stat")).forEach(function (st, i) { st.style.setProperty("--k", i); });
  });

  // Contadores (se repiten cada vez que entras a la diapositiva)
  function count(el, to, dur) {
    var t0 = null, run = (el._run = (el._run || 0) + 1); dur = dur || 1600;
    el.classList.remove("done");
    function step(ts) {
      if (el._run !== run) return;
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0 - 450) / dur, 1); if (p < 0) p = 0;
      var e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(to * e);
      if (p < 1) requestAnimationFrame(step); else el.classList.add("done");
    }
    requestAnimationFrame(step);
  }
  function resetCount(el) { el._run = (el._run || 0) + 1; el.textContent = "0"; el.classList.remove("done"); }

  // Mapa: límites reales (silueta) y un punto por centro
  var W = C.w, H = C.h;
  var svg = $("#map"), pts = C.points, circles = [], mapRun = 0, mapOn = false;
  svg.setAttribute("viewBox", "0 0 " + W + " " + H);
  var allD = C.deps.map(function (d) { return d.d; }).join("");
  svg.innerHTML = '<path class="edge" d="' + allD + '"/><path class="land" d="' + allD + '"/><g id="dots"></g><g id="rings"></g>';
  var dotsG = svg.querySelector("#dots"), ringsG = svg.querySelector("#rings");
  var NS = "http://www.w3.org/2000/svg";
  var view = { x: 0, y: 0, w: W, h: H };
  var baseR = 2.1;

  function applyView() {
    svg.setAttribute("viewBox", view.x.toFixed(1) + " " + view.y.toFixed(1) + " " + view.w.toFixed(1) + " " + view.h.toFixed(1));
    var r = Math.max(0.5, baseR * view.w / W).toFixed(2);
    for (var i = 0; i < circles.length; i++) circles[i].setAttribute("r", r);
  }
  function addRings() {
    // ondas sobre Montevideo, donde se concentran más centros
    var cx = 194.7, cy = 481;
    for (var j = 0; j < 3; j++) {
      var c = document.createElementNS(NS, "circle");
      c.setAttribute("class", "ring"); c.setAttribute("cx", cx); c.setAttribute("cy", cy); c.setAttribute("r", 6);
      c.style.animationDelay = (j * 0.85) + "s"; ringsG.appendChild(c);
    }
  }
  function startMap() {
    if (mapOn) return; mapOn = true;
    var run = ++mapRun, total = pts.length, i = 0, perFrame = Math.ceil(total / 170), cnt = $("#map-count");
    function step() {
      if (run !== mapRun) return;
      var end = Math.min(total, i + perFrame);
      for (; i < end; i++) {
        var c = document.createElementNS(NS, "circle"), p = pts[i];
        c.setAttribute("cx", p[0]); c.setAttribute("cy", p[1]);
        c.setAttribute("r", Math.max(0.5, baseR * view.w / W).toFixed(2));
        dotsG.appendChild(c); circles.push(c);
      }
      cnt.textContent = fmt(i);
      if (i < total) requestAnimationFrame(step); else addRings();
    }
    setTimeout(function () { if (run === mapRun) requestAnimationFrame(step); }, 700);
  }
  function resetMap() {
    mapOn = false; mapRun++; dotsG.innerHTML = ""; ringsG.innerHTML = ""; circles = [];
    $("#map-count").textContent = "0"; view = { x: 0, y: 0, w: W, h: H }; applyView();
  }
  function zoomAt(f, cx, cy) {
    var nw = Math.min(W, Math.max(W / 12, view.w * f)), k = nw / view.w;
    view.x = cx - (cx - view.x) * k; view.y = cy - (cy - view.y) * k; view.w = nw; view.h = nw * H / W;
    clamp(); applyView();
  }
  function clamp() {
    view.x = Math.max(0, Math.min(W - view.w, view.x));
    view.y = Math.max(0, Math.min(H - view.h, view.y));
  }
  function center() { return [view.x + view.w / 2, view.y + view.h / 2]; }
  $("#zin").onclick = function () { var c = center(); zoomAt(0.6, c[0], c[1]); };
  $("#zout").onclick = function () { var c = center(); zoomAt(1 / 0.6, c[0], c[1]); };
  $("#zreset").onclick = function () { view = { x: 0, y: 0, w: W, h: H }; applyView(); };
  function toSvg(e) {
    var r = svg.getBoundingClientRect();
    return [view.x + (e.clientX - r.left) / r.width * view.w, view.y + (e.clientY - r.top) / r.height * view.h];
  }
  svg.addEventListener("wheel", function (e) {
    e.preventDefault(); var p = toSvg(e); zoomAt(e.deltaY < 0 ? 0.8 : 1.25, p[0], p[1]);
  }, { passive: false });
  var drag = null;
  svg.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }; svg.setPointerCapture(e.pointerId); svg.classList.add("drag"); });
  svg.addEventListener("pointermove", function (e) {
    if (!drag) return; var r = svg.getBoundingClientRect();
    view.x = drag.vx - (e.clientX - drag.x) / r.width * view.w;
    view.y = drag.vy - (e.clientY - drag.y) / r.height * view.h;
    clamp(); applyView();
  });
  function endDrag() { drag = null; svg.classList.remove("drag"); }
  svg.addEventListener("pointerup", endDrag); svg.addEventListener("pointercancel", endDrag);

  // Slides: navegación, progreso y animaciones que se repiten
  var deck = $("#deck"), idx = 0;
  $("#tot").textContent = String(slides.length).padStart(2, "0");
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var s = e.target;
      if (e.isIntersecting) {
        s.classList.add("in");
        idx = slides.indexOf(s);
        $("#cur").textContent = String(idx + 1).padStart(2, "0");
        $("#barfill").style.width = ((idx + 1) / slides.length * 100) + "%";
        s.querySelectorAll(".count").forEach(function (c) {
          if (!c.dataset.on) { c.dataset.on = 1; count(c, get(c.dataset.to)); }
        });
        if (s.id === "map-slide") startMap();
      } else {
        s.classList.remove("in");
        s.querySelectorAll(".count").forEach(function (c) { if (c.dataset.on) { delete c.dataset.on; resetCount(c); } });
        if (s.id === "map-slide") resetMap();
      }
    });
  }, { root: deck, threshold: 0.55 });
  slides.forEach(function (s) { io.observe(s); });
  function go(i) { i = Math.max(0, Math.min(slides.length - 1, i)); slides[i].scrollIntoView({ behavior: "smooth" }); }
  $("#up").onclick = function () { go(idx - 1); };
  $("#down").onclick = function () { go(idx + 1); };
  document.addEventListener("keydown", function (e) {
    if (["ArrowDown", "PageDown", " "].indexOf(e.key) > -1) { e.preventDefault(); go(idx + 1); }
    if (["ArrowUp", "PageUp"].indexOf(e.key) > -1) { e.preventDefault(); go(idx - 1); }
  });
})();
