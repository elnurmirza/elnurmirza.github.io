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
      if (window.Quest) Quest.award("theme");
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
      if (window.Quest) { Quest.award("gate1"); if (level === goals.length - 1) Quest.award("gates"); }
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

// Hour of Code puzzle: queue arrow commands, then run the program to reach the star.
(function () {
  var root = document.getElementById("maze-game");
  if (!root) return;
  var levels = [
    ["S...G", ".....", ".....", ".....", "....."],
    ["S.#..", "..#.G", "..#..", ".....", "....."],
    ["S#...", ".#.#G", ".#.#.", ".#.#.", "...#."]
  ];
  var D = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] };
  var A = { U: "\u2191", D: "\u2193", L: "\u2190", R: "\u2192" };
  var lv = 0, prog = [], pos = [0, 0], running = false;
  var grid = root.querySelector(".maze"), goal = root.querySelector(".goal"), progEl = root.querySelector(".prog");

  function start() { pos = [0, 0]; }
  function draw() {
    grid.innerHTML = "";
    levels[lv].forEach(function (row, r) {
      row.split("").forEach(function (ch, c) {
        var d = document.createElement("div");
        d.className = "cell" + (ch === "#" ? " wall" : "") + (ch === "G" ? " goal-cell" : "") + (r === pos[0] && c === pos[1] ? " bot" : "");
        grid.appendChild(d);
      });
    });
    progEl.textContent = "Program: " + (prog.length ? prog.map(function (k) { return A[k]; }).join(" ") : "(empty)");
  }
  function setLevel(i) {
    lv = i; prog = []; start();
    goal.textContent = "Level " + (i + 1) + "/3: build a program that moves the robot to the star.";
    draw();
  }
  function finish() {
    running = false;
    if (levels[lv][pos[0]][pos[1]] !== "G") { goal.textContent = "Not there yet. Fix the program (or Clear) and run again."; return; }
    goal.textContent = "Level " + (lv + 1) + " cleared!";
    root.classList.add("won");
    setTimeout(function () {
      root.classList.remove("won");
      if (lv < levels.length - 1) { setLevel(lv + 1); return; }
      if (window.Quest) Quest.award("maze");
      goal.innerHTML = 'All levels cleared. An algorithm is just a list of steps. <a href="#" id="maze-again">Play again</a>';
      document.getElementById("maze-again").addEventListener("click", function (e) { e.preventDefault(); setLevel(0); });
    }, 1100);
  }
  root.querySelectorAll("[data-dir]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (running || prog.length >= 30) return;
      prog.push(b.dataset.dir); draw();
    });
  });
  document.getElementById("maze-clear").addEventListener("click", function () {
    if (running) return;
    prog = []; start(); draw();
  });
  document.getElementById("maze-run").addEventListener("click", function () {
    if (running || !prog.length) return;
    running = true; start(); draw();
    var i = 0, rows = levels[lv];
    var t = setInterval(function () {
      if (i >= prog.length) { clearInterval(t); finish(); return; }
      var m = D[prog[i++]], nr = pos[0] + m[0], nc = pos[1] + m[1];
      if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5 && rows[nr][nc] !== "#") pos = [nr, nc];
      draw();
    }, 300);
  });
  setLevel(0);
})();

// EV3 line follower: pick a turn strength so the robot stays on the track for a whole lap.
(function () {
  var root = document.getElementById("ev3-game");
  if (!root) return;
  var cv = root.querySelector("canvas"), ctx = cv.getContext("2d");
  var goal = root.querySelector(".goal"), info = root.querySelector(".prog");
  var slider = document.getElementById("gain"), out = document.getElementById("gain-out");
  var levels = [
    { amp: 22, wl: 200, t: "Level 1/2: a gentle wave. Tune the turn strength so the robot stays on the line." },
    { amp: 40, wl: 140, t: "Level 2/2: tighter curves. Find a setting that follows them without wobbling." }
  ];
  var STEPS = 260, DX = 2, HALF = 12, DELAY = 3, NOISE = 7, MID = 80, lv = 0, busy = false;
  function frac(v) { return v - Math.floor(v); }
  function noise(n) { return frac(Math.sin(n * 12.9898) * 43758.5453) * 2 - 1; }
  function line(x) { var L = levels[lv]; return L.amp * Math.sin(2 * Math.PI * x / L.wl); }
  function css(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function simulate(g) {
    var y = [line(0), line(0), line(0), line(0)], worst = 0, lost = false;
    for (var n = 1; n < STEPS; n++) {
      var err = line(n * DX) - y[y.length - DELAY] + NOISE * noise(n);
      var v = Math.max(-70, Math.min(70, y[y.length - 1] + g * err));
      y.push(v);
      worst = Math.max(worst, Math.abs(v - line((n + 1) * DX)));
    }
    return { y: y.slice(DELAY), worst: worst };
  }
  function draw(trace, upto) {
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = css("--line"); ctx.lineWidth = HALF * 2;
    ctx.beginPath();
    for (var n = 0; n < STEPS; n++) { var px = n * DX, py = MID + line(px); n ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke();
    if (!trace) return;
    ctx.strokeStyle = css("--accent"); ctx.lineWidth = 3;
    ctx.beginPath();
    for (var i = 0; i < upto; i++) { var qx = i * DX, qy = MID + trace[i]; i ? ctx.lineTo(qx, qy) : ctx.moveTo(qx, qy); }
    ctx.stroke();
    ctx.fillStyle = css("--ink");
    ctx.beginPath(); ctx.arc((upto - 1) * DX, MID + trace[upto - 1], 6, 0, 7); ctx.fill();
  }
  function setLevel(i) { lv = i; goal.textContent = levels[i].t; info.textContent = "Tip: too weak and it drifts off the curves, too strong and it jitters."; draw(); }
  slider.addEventListener("input", function () { out.textContent = Number(slider.value).toFixed(2); });
  document.getElementById("ev3-run").addEventListener("click", function () {
    if (busy) return;
    busy = true;
    var g = Number(slider.value), r = simulate(g), k = 2;
    var t = setInterval(function () {
      k += 4; draw(r.y, Math.min(k, r.y.length));
      if (k < r.y.length) return;
      clearInterval(t); busy = false;
      if (r.worst <= HALF) {
        goal.textContent = "Lap complete: the robot stayed on the line!";
        root.classList.add("won");
        setTimeout(function () {
          root.classList.remove("won");
          if (lv < levels.length - 1) { setLevel(lv + 1); return; }
          if (window.Quest) Quest.award("ev3");
          goal.innerHTML = 'Both tracks done. Real tuning is the same loop: test, adjust, repeat. <a href="#" id="ev3-again">Play again</a>';
          document.getElementById("ev3-again").addEventListener("click", function (e) { e.preventDefault(); setLevel(0); });
        }, 1100);
      } else {
        goal.textContent = g < 0.25 ? "Lost the line: the turn is too weak to follow the curves." : "Lost the line: the turn is too strong, so the robot wobbles.";
      }
    }, 16);
  });
  setLevel(0);
})();

// Quest system: XP, levels and achievements saved in the browser.
(function () {
  var KEY = "portfolio-quests", PER = 40;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var quests = [
    { id: "home", t: "Visit the Home page", xp: 10 },
    { id: "about", t: "Visit the About page", xp: 10 },
    { id: "projects", t: "Visit the Projects page", xp: 10 },
    { id: "resume-game", t: "Visit the Resume Game page", xp: 10 },
    { id: "bottom", t: "Scroll to the bottom of a page", xp: 15 },
    { id: "theme", t: "Switch the theme", xp: 10 },
    { id: "gate1", t: "Clear a level in the logic gate game", xp: 25 },
    { id: "gates", t: "Clear all 4 gate levels", xp: 50 },
    { id: "maze", t: "Solve the Hour of Code puzzle", xp: 25 },
    { id: "ev3", t: "Tune the EV3 line follower", xp: 25 },
    { id: "secret", t: "Find the hidden secret", xp: 30, hint: "Hint: the photo on the Home page is shy." }
  ];
  var titles = ["Newcomer", "Explorer", "Coder", "Hacker", "Legend"];
  var done = {};
  try { done = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {} }
  function xp() { return quests.reduce(function (n, q) { return n + (done[q.id] ? q.xp : 0); }, 0); }
  function level(x) { return Math.min(titles.length, Math.floor(x / PER) + 1); }

  // HUD button and panel
  var tools = document.querySelector(".tools");
  if (!tools) return;
  var wrap = document.createElement("div");
  wrap.className = "hudwrap";
  wrap.innerHTML = '<button class="hud" id="hud" type="button" aria-expanded="false" aria-controls="quests"><span class="lv"></span><span class="xpbar"><i></i></span></button><div class="quests" id="quests" hidden><p class="q-head"></p><ul></ul></div>';
  tools.insertBefore(wrap, tools.firstChild);
  var hud = wrap.querySelector(".hud"), panel = wrap.querySelector(".quests");
  hud.addEventListener("click", function () {
    var open = panel.hidden;
    panel.hidden = !open;
    hud.setAttribute("aria-expanded", open);
  });
  document.addEventListener("click", function (e) { if (!wrap.contains(e.target)) { panel.hidden = true; hud.setAttribute("aria-expanded", "false"); } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { panel.hidden = true; hud.setAttribute("aria-expanded", "false"); } });

  var toasts = document.createElement("div");
  toasts.className = "toasts";
  toasts.setAttribute("role", "status");
  document.body.appendChild(toasts);

  function toast(text) {
    var t = document.createElement("div");
    t.className = "toast";
    t.textContent = text;
    toasts.appendChild(t);
    setTimeout(function () { t.remove(); }, 3600);
  }
  function burst(x, y) {
    if (reduce) return;
    for (var i = 0; i < 16; i++) {
      var p = document.createElement("i");
      p.className = "spark";
      var ang = (i / 16) * Math.PI * 2, dist = 50 + Math.random() * 60;
      p.style.left = x + "px"; p.style.top = y + "px";
      p.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      p.style.setProperty("--dy", Math.sin(ang) * dist + "px");
      p.addEventListener("animationend", function (ev) { ev.target.remove(); });
      document.body.appendChild(p);
    }
  }
  function render() {
    var x = xp(), lv = level(x), max = lv === titles.length;
    var into = max ? PER : x % PER;
    hud.querySelector(".lv").textContent = "Lv " + lv;
    hud.querySelector("i").style.width = (into / PER * 100) + "%";
    hud.setAttribute("aria-label", "Quests. Level " + lv + ", " + titles[lv - 1] + ", " + x + " XP");
    panel.querySelector(".q-head").textContent = titles[lv - 1] + " \u00B7 " + x + " XP" + (max ? " \u00B7 MAX" : " \u00B7 next level at " + lv * PER);
    panel.querySelector("ul").innerHTML = quests.map(function (q) {
      var ok = done[q.id];
      var label = (!ok && q.hint) ? "??? " + q.hint : q.t;
      return '<li class="' + (ok ? "ok" : "") + '"><span class="tick">' + (ok ? "\u2713" : "") + '</span><span>' + label + '</span><b>+' + q.xp + '</b></li>';
    }).join("");
  }
  function award(id) {
    var q = quests.filter(function (k) { return k.id === id; })[0];
    if (!q || done[id]) return;
    var before = level(xp());
    done[id] = true; save();
    toast("Quest complete: " + q.t.replace(/^Visit/, "Visited") + " (+" + q.xp + " XP)");
    var r = hud.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2);
    var after = level(xp());
    if (after > before) setTimeout(function () { toast("Level up! You are now " + titles[after - 1]); }, 700);
    render();
  }
  window.Quest = { award: award };
  render();

  // Page visit quest
  var name = (location.pathname.split("/").pop() || "index").replace(".html", "");
  var map = { index: "home", about: "about", projects: "projects", "resume-game": "resume-game" };
  setTimeout(function () { award(map[name] || "home"); }, 900);

  // Scroll-to-bottom quest
  window.addEventListener("scroll", function () {
    var h = document.documentElement;
    if (h.scrollHeight > innerHeight + 120 && scrollY + innerHeight >= h.scrollHeight - 40) award("bottom");
  }, { passive: true });

  // Hidden secret: poke the profile photo five times
  var photo = document.querySelector(".hero img"), pokes = 0;
  if (photo) photo.addEventListener("click", function () {
    pokes++;
    if (pokes === 5) {
      photo.classList.add("spin");
      setTimeout(function () { photo.classList.remove("spin"); }, 1000);
      award("secret");
    }
  });
})();
