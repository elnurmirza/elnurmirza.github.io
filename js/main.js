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

// Resume Game: a football runner. Collect resume milestones, score the goal, celebrate.
(function () {
  var cv = document.getElementById("pitch");
  if (!cv) return;
  var ctx = cv.getContext("2d"), W = cv.width, H = cv.height, G = 240, PX = 150;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var items = [
    { k: "s314", n: "Secondary School No. 314", y: "2015", t: "edu", g: "S" },
    { k: "yt", n: "Young Talents High School", y: "2019", t: "edu", g: "Y" },
    { k: "pmi", n: "Physics, Math and Informatics High School", y: "2021", t: "edu", g: "P" },
    { k: "code", n: "Code & More camp", y: "2023", t: "camp", g: "C" },
    { k: "nat", n: "National Olympiad in Informatics: Bronze", y: "2024", t: "award", g: "\u2605" },
    { k: "xv", n: "XV International Advanced Tournament in Informatics", y: "2024", t: "award", g: "\u2605" },
    { k: "apio", n: "18th Asia-Pacific Informatics Olympiad", y: "2024", t: "award", g: "\u2605" },
    { k: "dats", n: "Digital Azerbaijan Talent School", y: "2024", t: "camp", g: "C" },
    { k: "fib", n: "Fibonacci Robot Olympiad: 2nd place", y: "2025", t: "award", g: "\u2605" },
    { k: "mix", n: "Amateur Mix & Master Engineer", y: null, t: "fun", g: "\u266A" },
    { k: "prn", n: "Princeton Math Program", y: "2026", t: "camp", g: "C" },
    { k: "ada", n: "ADA University", y: "2026", t: "edu", g: "A" }
  ];
  var COLORS = { edu: "#f97316", camp: "#22c55e", award: "#facc15", fun: "#c084fc" };
  items.forEach(function (it, i) { it.x = 520 + i * 500; it.high = i % 2 === 1; });
  var defenders = items.slice(0, -1).map(function (it) { return it.x + 250; });
  var GOAL = items[items.length - 1].x + 520;
  var countEl = document.getElementById("rg-count"), live = document.getElementById("rg-live"), startBtn = document.getElementById("rg-start");
  var st = "ready", worldX = 0, py = 0, vy = 0, lives = 3, inv = 0, t = 0, got = {}, nGot = 0, checkpoint = 0;
  var msg = "", msgT = 0, px = PX, shotT = 0, celT = 0, parts = [], year = "2015", prev = 0;
  var crowd = [], i;
  for (i = 0; i < 170; i++) crowd.push({ x: Math.random() * 1440, y: 10 + Math.random() * 98, c: ["#f97316", "#fde68a", "#ffffff", "#fb7185", "#a3e635"][i % 5] });

  function reset() {
    worldX = 0; py = 0; vy = 0; lives = 3; inv = 0; t = 0; got = {}; nGot = 0; checkpoint = 0;
    msg = ""; msgT = 0; px = PX; shotT = 0; celT = 0; parts = []; year = "2015";
    document.querySelectorAll(".rcard li").forEach(function (li) { li.classList.remove("got"); });
    countEl.textContent = "0 / " + items.length + " collected";
  }
  function begin() { reset(); st = "run"; startBtn.textContent = "Restart"; }
  function jump() { if (st === "run" && py === 0) vy = 640; }
  function collect(it) {
    got[it.k] = true; nGot++;
    checkpoint = Math.max(checkpoint, worldX - 60);
    msg = (it.y ? it.y + ": " : "") + it.n; msgT = 2.2;
    var li = document.querySelector('.rcard li[data-k="' + it.k + '"]');
    if (li) li.classList.add("got");
    countEl.textContent = nGot + " / " + items.length + " collected";
    live.textContent = "Collected: " + it.n;
  }
  function hit() {
    lives--; inv = 1.3;
    if (lives <= 0) { msg = "Yellow card! Back to the last checkpoint."; msgT = 2.4; lives = 3; worldX = checkpoint; py = 0; vy = 0; inv = 1.6; }
    else { msg = "Tackled! " + lives + (lives === 1 ? " life left" : " lives left"); msgT = 1.4; }
  }
  function celebrate() {
    st = "siuu"; celT = 0; startBtn.textContent = "Play again";
    if (window.Quest) Quest.award("siuu");
    live.textContent = "Goal! Siuuu! You collected " + nGot + " of " + items.length + " milestones.";
    if (reduce) return;
    for (var n = 0; n < 90; n++) parts.push({ x: px, y: 110, vx: (Math.random() - 0.5) * 420, vy: -120 - Math.random() * 330, c: ["#f97316", "#ffffff", "#facc15", "#22c55e", "#fb7185"][n % 5] });
  }

  function update(dt) {
    if (st === "ready") return;
    t += dt;
    if (msgT > 0) msgT -= dt;
    if (inv > 0) inv -= dt;
    if (st === "run") {
      worldX += 250 * dt;
      if (py > 0 || vy > 0) { py += vy * dt; vy -= 1800 * dt; if (py <= 0) { py = 0; vy = 0; } }
      items.forEach(function (it) {
        if (it.y && it.x - 60 <= worldX) year = it.y;
        if (got[it.k]) return;
        var ix = it.x - worldX + PX, cy = it.high ? G - 85 : G - 35;
        if (Math.abs(ix - PX) < 24 && cy > G - 56 - py - 12 && cy < G - py + 12) collect(it);
      });
      if (inv <= 0) defenders.forEach(function (d) {
        if (Math.abs(d - worldX) < 18 && py < 46) hit();
      });
      if (worldX >= GOAL - 330) { st = "shoot"; shotT = 0; py = 0; vy = 0; }
    } else if (st === "shoot") {
      shotT += dt;
      if (shotT > 1.1) st = "runto";
    } else if (st === "runto") {
      px += 220 * dt;
      if (px >= 340) celebrate();
    } else if (st === "siuu") {
      celT += dt;
      parts.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; });
      parts = parts.filter(function (p) { return p.y < H + 20; });
    }
  }

  // ---- drawing ----
  function person(x, gy, o) {
    ctx.save(); ctx.translate(x, gy); ctx.scale(o.sx == null ? 1 : o.sx, 1);
    var sw = o.swing || 0, a1 = o.wide ? 0.5 : sw, a2 = o.wide ? -0.5 : -sw;
    ctx.lineCap = "round";
    [[-4, a1], [4, a2]].forEach(function (l) {
      var ex = l[0] + Math.sin(l[1]) * 24, ey = -26 + Math.cos(l[1]) * 26;
      ctx.strokeStyle = o.sock; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(l[0], -26); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = o.shorts; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(l[0], -26); ctx.lineTo(l[0] + (ex - l[0]) * 0.4, -26 + (ey + 26) * 0.4); ctx.stroke();
    });
    ctx.fillStyle = o.shirt; ctx.fillRect(-10, -56, 20, 30);
    ctx.fillStyle = o.shorts; ctx.fillRect(-10, -30, 20, 8);
    var armL = o.arms ? -1.45 : -0.3 - sw * 0.9, armR = o.arms ? 1.45 : 0.3 + sw * 0.9;
    ctx.strokeStyle = o.shirt; ctx.lineWidth = 6;
    [[-10, armL], [10, armR]].forEach(function (a) {
      var ex = a[0] + Math.sin(a[1]) * 22, ey = -52 + Math.cos(a[1]) * 22;
      ctx.beginPath(); ctx.moveTo(a[0], -52); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.fillStyle = "#e0ac85"; ctx.beginPath(); ctx.arc(ex, ey, 3.5, 0, 7); ctx.fill();
    });
    ctx.fillStyle = "#e0ac85"; ctx.beginPath(); ctx.arc(0, -66, 10, 0, 7); ctx.fill();
    ctx.fillStyle = o.hair; ctx.beginPath(); ctx.arc(0, -68, 10.5, Math.PI, 0); ctx.fill();
    if (o.shout) { ctx.fillStyle = "#4a1d12"; ctx.beginPath(); ctx.ellipse(0, -62, 4, 5, 0, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  var ME = { shirt: "#f97316", shorts: "#1f1f1f", sock: "#f97316", hair: "#1b1208" };
  var DEF = { shirt: "#dc2626", shorts: "#f5f5f5", sock: "#dc2626", hair: "#3b2a1a", arms: false };
  function ball(x, y) {
    ctx.fillStyle = "#fff"; ctx.strokeStyle = "#222"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#222"; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill();
  }
  function text(s, x, y, size, fill, stroke, align) {
    ctx.font = "800 " + size + "px Inter, system-ui, sans-serif"; ctx.textAlign = align || "center"; ctx.textBaseline = "middle";
    if (stroke) { ctx.lineWidth = size / 6; ctx.strokeStyle = stroke; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); }
    ctx.fillStyle = fill; ctx.fillText(s, x, y);
  }
  function drawBg(cam) {
    ctx.fillStyle = "#1c1917"; ctx.fillRect(0, 0, W, 132);
    crowd.forEach(function (d) { var x = (((d.x - cam * 0.3) % 1440) + 1440) % 1440; if (x < W) { ctx.fillStyle = d.c; ctx.fillRect(x, d.y, 4, 4); } });
    var b0 = -(((cam * 0.9) % 240) + 240) % 240;
    for (var b = -1; b < 5; b++) { var bx = b0 + b * 240; ctx.fillStyle = b % 2 ? "#ea580c" : "#f97316"; ctx.fillRect(bx, 112, 240, 20); text("ELNUR MIRZALI", bx + 120, 122, 12, "#fff"); }
    var base = -(((cam % 180) + 180) % 180), k0 = Math.floor(cam / 90);
    for (var k = 0; k < 10; k++) { ctx.fillStyle = (k0 + k) % 2 ? "#2f8f3c" : "#2a8236"; ctx.fillRect(base + k * 90, 132, 90, H - 132); }
    ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(0, G + 14, W, 3);
  }
  function badge(x, y, it) {
    ctx.fillStyle = COLORS[it.t]; ctx.strokeStyle = "#fff"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fill(); ctx.stroke();
    text(it.g, x, y + 1, 16, "#1c1917");
  }
  function goalPost(x) {
    ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 1;
    for (var n = 0; n <= 64; n += 10) { ctx.beginPath(); ctx.moveTo(x + n, G - 95); ctx.lineTo(x + n, G); ctx.stroke(); }
    for (var m = 0; m <= 95; m += 10) { ctx.beginPath(); ctx.moveTo(x, G - m); ctx.lineTo(x + 64, G - m); ctx.stroke(); }
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.strokeRect(x, G - 95, 64, 95);
  }
  function draw() {
    var cam = worldX - PX, gx = GOAL - cam, cyc = celT % 2.4;
    ctx.save();
    if (st === "siuu" && !reduce && cyc > 0.7 && cyc < 0.95) ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    drawBg(cam);
    goalPost(gx);
    items.forEach(function (it) { if (!got[it.k]) { var ix = it.x - cam; if (ix > -30 && ix < W + 30) badge(ix, it.high ? G - 85 : G - 35 + Math.sin(t * 4 + it.x) * 3, it); } });
    defenders.forEach(function (d) { var dx = d - cam; if (dx > -40 && dx < W + 40) person(dx, G, { shirt: DEF.shirt, shorts: DEF.shorts, sock: DEF.sock, hair: DEF.hair, swing: 0, arms: false }); });
    var pyDraw = py, o = { shirt: ME.shirt, shorts: ME.shorts, sock: ME.sock, hair: ME.hair, swing: Math.sin(t * 14) * 0.7 };
    if (st === "ready") o.swing = 0;
    if (py > 0) o.swing = 0.9;
    if (st === "shoot") o.swing = shotT < 0.3 ? 1.1 : 0;
    if (st === "runto") o.swing = Math.sin(t * 14) * 0.7;
    if (st === "siuu") {
      pyDraw = cyc < 0.7 ? 130 * Math.sin(Math.PI * cyc / 0.7) : 0;
      o.sx = cyc < 0.7 ? Math.cos(Math.PI * cyc / 0.7) : 1;
      o.arms = cyc > 0.2; o.wide = cyc >= 0.7; o.shout = true; o.swing = 0.3;
    }
    // ball
    var bx = px + 20, by = G - 7 - (st === "run" && py === 0 ? Math.abs(Math.sin(t * 10)) * 5 : 0);
    if (st === "shoot") { var u = Math.min(1, shotT / 0.9); bx = px + 20 + (gx + 40 - px - 20) * u; by = G - 7 + (-38) * u - 80 * Math.sin(Math.PI * u); }
    if (st === "runto" || st === "siuu") { bx = gx + 40; by = G - 45; }
    ball(bx, by);
    if (inv <= 0 || Math.floor(t * 12) % 2) person(px, G - pyDraw, o);
    parts.forEach(function (p) { ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 6, 4); });
    ctx.restore();
    // HUD
    for (var h = 0; h < 3; h++) text("\u2665", 22 + h * 24, 24, 22, h < lives ? "#ff5a5a" : "rgba(255,255,255,.3)");
    text(year, W / 2, 24, 26, "#fff", "#1c1917");
    text(nGot + "/" + items.length, W - 20, 24, 20, "#fff", "#1c1917", "right");
    ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(0, 0, W, 4);
    ctx.fillStyle = "#f97316"; ctx.fillRect(0, 0, W * Math.min(1, worldX / (GOAL - 330)), 4);
    if (msgT > 0 && msg) { ctx.globalAlpha = Math.min(1, msgT); text(msg, W / 2, 58, 17, "#fff", "#1c1917"); ctx.globalAlpha = 1; }
    if (st === "siuu") {
      var sc = 1 + 0.08 * Math.sin(celT * 9);
      if (celT > 0.5) text("SIUUU!", W / 2, 100, Math.round(78 * sc), "#fff", "#f97316");
      if (celT > 1.5) text("Collected " + nGot + " of " + items.length + ". Press Play again for the rest.", W / 2, 162, 15, "#fff", "#1c1917");
    }
    if (st === "ready") {
      ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(0, 0, W, H);
      text("RESUME GAME", W / 2, 100, 46, "#fff", "#f97316");
      text("Dribble from 2015 to today. Collect the milestones.", W / 2, 150, 17, "#fff");
      text("Press Start or tap the pitch", W / 2, 186, 17, "#facc15");
    }
  }
  function frame(ts) {
    var dt = Math.min(0.033, (ts - prev) / 1000 || 0); prev = ts;
    update(dt); draw(); requestAnimationFrame(frame);
  }
  window.addEventListener("keydown", function (e) {
    if (e.code !== "Space" && e.code !== "ArrowUp" && e.code !== "KeyW") return;
    if (st === "run") { e.preventDefault(); jump(); }
    else if (st === "ready" && document.activeElement === cv) { e.preventDefault(); begin(); }
  });
  cv.addEventListener("pointerdown", function () { if (st === "ready") begin(); else jump(); });
  startBtn.addEventListener("click", function () { begin(); cv.focus({ preventScroll: true }); });
  reset();
  requestAnimationFrame(frame);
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
    { id: "siuu", t: "Score and celebrate in the Resume Game", xp: 40 },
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
