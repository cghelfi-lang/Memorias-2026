(function () {
  var D = window.DATA, C = window.CENTROS;
  var $ = function (s) { return document.querySelector(s); };
  var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
  var get = function (path) { return path.split(".").reduce(function (o, k) { return o[k]; }, D); };

  // Textos
  $("#h-equipo").textContent = D.equipo + " · " + D.anio;
  $("#h-titulo").textContent = D.titulo;
  $("#h-sub").textContent = D.subtitulo;
  document.title = D.titulo + " · " + D.equipo;

  var t = D.talleres.escuelasTCTE;
  var tctePct = Math.round(t.alcanzadas / t.total * 100);
  $("#tcte-h").textContent = tctePct + " de cada 100 escuelas de Tiempo Completo y Tiempo Extendido recibieron talleres";
  $("#tcte-cap").textContent = t.alcanzadas + " de " + t.total + " escuelas de Tiempo Completo y Tiempo Extendido (TC/TE) de todo el país.";
  $("#cob").textContent = D.formacionDocente.coberturaEscuelasPct;
  $("#cierre-msg").textContent = D.cierre.mensaje;
  $("#fuentes").textContent = D.fuentes;

  // 100 puntos (solo TC/TE)
  (function () {
    var h = "";
    for (var i = 0; i < 100; i++) h += '<i class="' + (i < tctePct ? "on" : "") + '"></i>';
    $("#dots-tcte").innerHTML = h;
  })();

  // Contadores
  function count(el, to, dur) {
    var t0 = null; dur = dur || 1400;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(to * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // Mapa: contorno real simplificado y un punto por centro
  var W = C.w, H = C.h;
  var svg = $("#map"), pts = C.points, circles = [], mapStarted = false;
  svg.setAttribute("viewBox", "0 0 " + W + " " + H);
  var allD = C.deps.map(function (d) { return d.d; }).join("");
  svg.innerHTML = '<path class="edge" d="' + allD + '"/><path class="land" d="' + allD + '"/><g id="dots"></g>';
  var dotsG = svg.querySelector("#dots");
  var NS = "http://www.w3.org/2000/svg";
  var view = { x: 0, y: 0, w: W, h: H };
  var baseR = 2.1;

  function applyView() {
    svg.setAttribute("viewBox", view.x.toFixed(1) + " " + view.y.toFixed(1) + " " + view.w.toFixed(1) + " " + view.h.toFixed(1));
    var r = Math.max(0.5, baseR * view.w / W);
    for (var i = 0; i < circles.length; i++) circles[i].setAttribute("r", r.toFixed(2));
  }
  function startMap() {
    if (mapStarted) return; mapStarted = true;
    var total = pts.length, i = 0, perFrame = Math.ceil(total / 150), cnt = $("#map-count");
    function step() {
      var end = Math.min(total, i + perFrame);
      for (; i < end; i++) {
        var c = document.createElementNS(NS, "circle"), p = pts[i];
        c.setAttribute("cx", p[0]); c.setAttribute("cy", p[1]);
        c.setAttribute("r", Math.max(0.5, baseR * view.w / W).toFixed(2));
        dotsG.appendChild(c); circles.push(c);
      }
      cnt.textContent = fmt(i);
      if (i < total) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function zoomAt(f, cx, cy) { // f<1 acerca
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

  // Slides: navegación y progreso
  var deck = $("#deck"), slides = [].slice.call(document.querySelectorAll(".slide")), idx = 0;
  $("#tot").textContent = String(slides.length).padStart(2, "0");
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        idx = slides.indexOf(e.target);
        $("#cur").textContent = String(idx + 1).padStart(2, "0");
        $("#barfill").style.width = ((idx + 1) / slides.length * 100) + "%";
        e.target.querySelectorAll(".count").forEach(function (c) {
          if (!c.dataset.done) { c.dataset.done = 1; count(c, get(c.dataset.to)); }
        });
        if (e.target.id === "map-slide") startMap();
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
