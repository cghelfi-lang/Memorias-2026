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
  $("#tcte-h").textContent = tctePct + " de cada 100 escuelas TC/TE recibieron talleres";
  $("#tcte-cap").textContent = t.alcanzadas + " de " + t.total + " escuelas de tiempo completo y extendido de todo el país.";

  $("#cob").textContent = D.formacionDocente.coberturaEscuelasPct;
  $("#cob-cap").textContent = "Cobertura de escuelas: " + fmt(D.formacionDocente.escuelasAlcanzadas) + " escuelas, " + D.formacionDocente.coberturaEscuelasPct + " de cada 100.";

  var est = Math.round(D.estudiantes.usoSignificativo / D.estudiantes.registrados * 100);
  $("#est-h").textContent = est + " de cada 100 estudiantes registrados alcanzan un uso significativo";

  $("#cierre-msg").textContent = D.cierre.mensaje;
  $("#team").innerHTML = D.cierre.equipo.map(function (n) { return "<li>" + n + "</li>"; }).join("");
  $("#fuentes").textContent = D.fuentes;

  // 100 puntos
  function dots(id, pct) {
    var el = $(id), h = "";
    for (var i = 0; i < 100; i++) h += '<i class="' + (i < pct ? "on" : "") + '"></i>';
    el.innerHTML = h;
  }
  dots("#dots-tcte", tctePct);
  dots("#dots-cob", D.formacionDocente.coberturaEscuelasPct);
  dots("#dots-est", est);

  // Contadores
  function count(el) {
    var to = get(el.dataset.to), t0 = null, dur = 1400;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(to * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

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
          if (!c.dataset.done) { c.dataset.done = 1; count(c); }
        });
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

  // Mapa ilustrativo (posiciones aproximadas)
  var LL = {
    "Artigas": [-56.8, -30.6], "Salto": [-57.3, -31.4], "Paysandú": [-57.6, -32.3], "Río Negro": [-57.5, -32.85],
    "Soriano": [-57.7, -33.5], "Colonia": [-57.4, -34.1], "Rivera": [-55.5, -31.3], "Tacuarembó": [-55.9, -32.2],
    "Durazno": [-56.5, -33.0], "Flores": [-56.9, -33.6], "Florida": [-55.95, -33.8], "San José": [-56.85, -34.35],
    "Canelones": [-55.7, -34.4], "Montevideo": [-56.35, -34.82], "Lavalleja": [-55.2, -33.9], "Maldonado": [-54.85, -34.6],
    "Rocha": [-54.0, -34.1], "Treinta y Tres": [-54.3, -33.2], "Cerro Largo": [-54.0, -32.4]
  };
  var OUT = [[-57.6, -30.2], [-57.95, -31.4], [-58.07, -32.3], [-58.3, -33.1], [-58.4, -33.9], [-57.85, -34.45], [-56.2, -34.95],
    [-54.95, -35.0], [-54.1, -34.7], [-53.4, -33.75], [-53.2, -33.0], [-53.4, -32.6], [-54.17, -31.9], [-55.5, -30.9],
    [-56.0, -30.2], [-56.9, -30.1]];
  var W = 500, H = 520, x0 = -58.7, x1 = -53.0, y0 = -35.2, y1 = -29.9;
  function px(p) { return [(p[0] - x0) / (x1 - x0) * W, (y1 - p[1]) / (y1 - y0) * H]; }
  var svg = $("#map"), sel = null, active = {};
  C.categorias.forEach(function (c, i) { active[i] = true; });

  function total(d) { return C.departamentos[d].reduce(function (a, v, i) { return a + (active[i] ? v : 0); }, 0); }
  function drawMap() {
    var max = Math.max.apply(null, Object.keys(C.departamentos).map(total)) || 1;
    var h = '<polygon class="outline" points="' + OUT.map(function (p) { return px(p).join(","); }).join(" ") + '"/>';
    Object.keys(C.departamentos).forEach(function (d) {
      var n = total(d), p = px(LL[d] || [-56, -33]), r = 5 + Math.sqrt(n / max) * 24;
      h += '<circle data-d="' + d + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + r.toFixed(1) + '" class="' + (sel === d ? "sel" : "") + '"><title>' + d + ": " + fmt(n) + "</title></circle>";
      if (r > 16) h += '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 4).toFixed(1) + '">' + n + "</text>";
    });
    svg.innerHTML = h;
    var all = Object.keys(C.departamentos).reduce(function (a, d) { return a + total(d); }, 0);
    $("#map-total").textContent = fmt(all) + " centros en los 19 departamentos según las categorías elegidas.";
  }
  function showDetail(d) {
    sel = d;
    var v = C.departamentos[d];
    $("#detail").innerHTML = "<h3>" + d + " · " + fmt(total(d)) + " centros</h3><ul>" +
      C.categorias.map(function (c, i) { return v[i] ? "<li><span>" + c + "</span><b>" + v[i] + "</b></li>" : ""; }).join("") + "</ul>";
    drawMap();
  }
  svg.addEventListener("click", function (e) { var d = e.target.getAttribute && e.target.getAttribute("data-d"); if (d) showDetail(d); });
  $("#chips").innerHTML = C.categorias.map(function (c, i) { return '<button class="on" data-i="' + i + '">' + c + "</button>"; }).join("");
  $("#chips").addEventListener("click", function (e) {
    var i = e.target.getAttribute("data-i"); if (i === null) return;
    active[i] = !active[i]; e.target.classList.toggle("on", active[i]);
    if (sel) showDetail(sel); else drawMap();
  });
  drawMap();
})();
