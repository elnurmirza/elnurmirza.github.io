// Theme toggle, active nav link, footer year, scroll progress and parallax background symbols.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Active nav link
  var page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("nav a").forEach(function (a) {
    if (a.getAttribute("href") === page) a.setAttribute("aria-current", "page");
  });

  // Footer year
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // Theme toggle (choice is remembered)
  var btn = document.getElementById("theme-toggle");
  function isDark() {
    var t = root.getAttribute("data-theme");
    return t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function label() { var d = isDark(); btn.dataset.mode = d ? "dark" : "light"; btn.setAttribute("aria-label", d ? "Switch to light theme" : "Switch to dark theme"); }
  if (btn) {
    label();
    btn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      label();
    });
  }

  // Background: physics / math / code symbols that drift at different speeds while scrolling
  var bg = document.createElement("div");
  bg.className = "bg"; bg.setAttribute("aria-hidden", "true");
  var syms = ["\u222B", "\u03C0", "\u03A3", "\u03BB", "E=mc\u00B2", "{ }", "</>", "\u221A", "\u0394", "F=ma", "\u221E", "01", "\u03C9", "x\u00B2"];
  var items = syms.map(function (s, i) {
    var el = document.createElement("span");
    el.textContent = s;
    el.style.left = ((i * 37 + 8) % 92) + "%";
    el.style.top = ((i * 53 + 5) % 95) + "%";
    el.style.fontSize = (28 + (i % 4) * 18) + "px";
    el.dataset.speed = (0.08 + (i % 5) * 0.07).toFixed(2);
    bg.appendChild(el);
    return el;
  });
  document.body.insertBefore(bg, document.body.firstChild);

  // Scroll progress bar
  var bar = document.createElement("div");
  bar.className = "progress";
  var header = document.querySelector("header");
  if (header) header.appendChild(bar);

  var ticking = false;
  function update() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? window.scrollY / max : 0;
    bar.style.transform = "scaleX(" + p + ")";
    if (!reduce) items.forEach(function (el) {
      var s = parseFloat(el.dataset.speed);
      el.style.transform = "translateY(" + (-window.scrollY * s) + "px) rotate(" + (window.scrollY * s * 0.05) + "deg)";
    });
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();

// Timeline animation: fill the line and reveal items as they scroll into view.
(function () {
  var lists = document.querySelectorAll(".timeline");
  if (!lists.length) return;
  document.documentElement.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function run() {
    var mark = window.innerHeight * 0.7;
    lists.forEach(function (tl) {
      var r = tl.getBoundingClientRect();
      var fill = Math.min(1, Math.max(0, (mark - r.top) / r.height));
      tl.style.setProperty("--fill", (reduce ? 1 : fill) * 100 + "%");
      tl.querySelectorAll("li").forEach(function (li) {
        if (reduce || li.getBoundingClientRect().top < mark) li.classList.add("in");
      });
    });
  }
  window.addEventListener("scroll", run, { passive: true });
  window.addEventListener("resize", run);
  run();
})();

// Motion: page-load sequence, cursor glow, trail, click ring, background parallax and card tilt.
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  // Load sequence for the first section
  var first = document.querySelector("main section");
  if (first) first.querySelectorAll("h1, .lead, p, .btn, .hero img").forEach(function (el, i) {
    el.classList.add("rise");
    el.style.animationDelay = i * 90 + "ms";
  });

  if (!window.matchMedia("(pointer: fine)").matches) return;

  var glow = document.createElement("div");
  glow.className = "glow";
  document.body.appendChild(glow);
  var spans = Array.prototype.slice.call(document.querySelectorAll(".bg span"));
  var mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my, running = false, lastTrail = 0;

  function loop() {
    cx += (mx - cx) * 0.12; cy += (my - cy) * 0.12;
    glow.style.transform = "translate(" + cx + "px," + cy + "px)";
    var nx = cx / innerWidth - 0.5, ny = cy / innerHeight - 0.5;
    spans.forEach(function (el) {
      var d = 30 + parseFloat(el.dataset.speed) * 140;
      el.style.translate = (-nx * d) + "px " + (-ny * d) + "px";
    });
    if (Math.abs(mx - cx) > 0.5 || Math.abs(my - cy) > 0.5) requestAnimationFrame(loop);
    else running = false;
  }

  window.addEventListener("pointermove", function (e) {
    mx = e.clientX; my = e.clientY;
    glow.classList.add("on");
    if (!running) { running = true; requestAnimationFrame(loop); }
    var now = performance.now();
    if (now - lastTrail > 40) {
      lastTrail = now;
      var d = document.createElement("div");
      d.className = "trail";
      d.style.left = e.clientX + "px"; d.style.top = e.clientY + "px";
      var s = 5 + Math.random() * 7;
      d.style.width = d.style.height = s + "px";
      d.addEventListener("animationend", function () { d.remove(); });
      document.body.appendChild(d);
    }
  });
  document.addEventListener("pointerleave", function () { glow.classList.remove("on"); });
  window.addEventListener("pointerdown", function (e) {
    var r = document.createElement("div");
    r.className = "ring";
    r.style.left = e.clientX + "px"; r.style.top = e.clientY + "px";
    r.addEventListener("animationend", function () { r.remove(); });
    document.body.appendChild(r);
  });

  // 3D tilt on project cards and the profile photo
  document.querySelectorAll(".hero img").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      var b = el.getBoundingClientRect();
      var px = (e.clientX - b.left) / b.width - 0.5, py = (e.clientY - b.top) / b.height - 0.5;
      el.style.setProperty("--ry", px * 12 + "deg");
      el.style.setProperty("--rx", -py * 12 + "deg");
    });
    el.addEventListener("pointerleave", function () {
      el.style.setProperty("--ry", "0deg");
      el.style.setProperty("--rx", "0deg");
    });
  });
})();

// YouTube preview: show the thumbnail, load the player only after a click.
(function () {
  document.querySelectorAll(".yt").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (location.protocol === "file:") { window.open(btn.dataset.url || "https://www.youtube.com/watch?v=" + btn.dataset.id, "_blank", "noopener"); return; }
      var f = document.createElement("iframe");
      f.src = "https://www.youtube.com/embed/" + btn.dataset.id + "?autoplay=1&rel=0";
      f.title = "Project video";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      btn.replaceWith(f);
    });
  });
})();

// Logic gate game: flip the switches to meet each goal.
(function () {
  var root = document.getElementById("gate-game");
  if (!root) return;
  var st = { a: 0, b: 0 }, level = 0, locked = false;
  var goals = [
    { t: "Level 1/4: light up the AND gate.", ok: function (o) { return o.and; } },
    { t: "Level 2/4: light up OR while AND stays off.", ok: function (o) { return o.or && !o.and; } },
    { t: "Level 3/4: light up NOT and OR, keep AND off.", ok: function (o) { return o.not && o.or && !o.and; } },
    { t: "Level 4/4: only the NOT gate may light up.", ok: function (o) { return o.not && !o.or && !o.and; } }
  ];
  var goal = document.getElementById("goal");
  function out() { return { and: st.a & st.b, or: st.a | st.b, not: st.a ? 0 : 1 }; }
  function render() {
    var o = out();
    root.querySelectorAll(".sw").forEach(function (b) {
      var v = st[b.dataset.in];
      b.setAttribute("aria-pressed", v ? "true" : "false");
      b.textContent = b.dataset.in.toUpperCase() + " = " + v;
    });
    root.querySelectorAll(".gate").forEach(function (g) {
      var v = o[g.dataset.gate];
      g.classList.toggle("on", !!v);
      g.querySelector(".gval").textContent = v;
    });
    if (level < goals.length && !locked && goals[level].ok(o)) {
      locked = true; root.classList.add("won");
      goal.textContent = "Level " + (level + 1) + " cleared!";
      setTimeout(function () {
        level++; locked = false; root.classList.remove("won"); next();
      }, 1100);
    }
  }
  function next() {
    if (level < goals.length) goal.textContent = goals[level].t;
    else goal.innerHTML = 'All levels cleared. Now imagine wiring this on a real breadboard. <a href="#" id="restart">Play again</a>';
    var r = document.getElementById("restart");
    if (r) r.addEventListener("click", function (e) { e.preventDefault(); level = 0; st.a = 0; st.b = 0; next(); render(); });
  }
  root.querySelectorAll(".sw").forEach(function (b) {
    b.addEventListener("click", function () { st[b.dataset.in] ^= 1; render(); });
  });
  next(); render();
})();
