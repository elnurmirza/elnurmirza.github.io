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

// Resume Game: beat defenders, pass to teammates, unlock resume milestones, score and celebrate.
(function () {
  var cv = document.getElementById("pitch");
  if (!cv) return;
  var ctx = cv.getContext("2d"), W = cv.width, H = cv.height, G = 240, PX = 150, K = 1.15;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var items = [
    { k: "s314", n: "Secondary School No. 314", y: "2015" },
    { k: "yt", n: "Young Talents High School", y: "2019" },
    { k: "pmi", n: "Physics, Math and Informatics High School", y: "2021" },
    { k: "code", n: "Code & More camp", y: "2023" },
    { k: "nat", n: "National Olympiad in Informatics: Bronze", y: "2024" },
    { k: "xv", n: "XV International Advanced Tournament in Informatics", y: "2024" },
    { k: "apio", n: "18th Asia-Pacific Informatics Olympiad", y: "2024" },
    { k: "dats", n: "Digital Azerbaijan Talent School", y: "2024" },
    { k: "fib", n: "Fibonacci Robot Olympiad: 2nd place", y: "2025" },
    { k: "mix", n: "Amateur Mix & Master Engineer", y: null },
    { k: "prn", n: "Princeton Math Program", y: "2026" },
    { k: "ada", n: "ADA University", y: "2026" }
  ];
  var TYPES = "DDTDDTDTDDTD";
  var events = items.map(function (it, i) { return { x: 560 + i * 440, type: TYPES.charAt(i), item: it, done: false, down: false, fall: 0, passing: false }; });
  var GOAL = events[events.length - 1].x + 620, GX = 470;
  var countEl = document.getElementById("rg-count"), live = document.getElementById("rg-live"), startBtn = document.getElementById("rg-start");
  var grid = document.querySelector(".resume-grid"), soundBtn = document.getElementById("rg-sound");
  var st = "ready", worldX = 0, py = 0, vy = 0, t = 0, nDone = 0, msg = "", msgT = 0, px = PX, stun = 0;
  var tackleT = 0, tackleCool = 0, passCool = 0, pass = null, aimT = 0, shotT = 0, shot = null, goalT = 0, celT = 0, parts = [], year = "KICK OFF", prev = 0;
  var crowd = [], i;
  for (i = 0; i < 170; i++) crowd.push({ x: Math.random() * 1440, y: 10 + Math.random() * 98, c: ["#f97316", "#fde68a", "#ffffff", "#fb7185", "#a3e635"][i % 5] });

  // ---- sound (synthesized with Web Audio, no files) ----
  var ac = null, muted = false, nbuf = null;
  function audio() {
    if (ac === null) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = false; } }
    if (ac && ac.state === "suspended") ac.resume();
    return ac;
  }
  function tone(type, f0, f1, dur, vol, delay) {
    var a = audio(); if (!a || muted) return;
    var n = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), n + dur);
    g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(0.0001, n + dur);
    o.connect(g); g.connect(a.destination); o.start(n); o.stop(n + dur + 0.02);
  }
  function noise(dur, vol, f0, f1, delay, swell) {
    var a = audio(); if (!a || muted) return;
    if (!nbuf) { nbuf = a.createBuffer(1, a.sampleRate, a.sampleRate); var d = nbuf.getChannelData(0); for (var n2 = 0; n2 < d.length; n2++) d[n2] = Math.random() * 2 - 1; }
    var n = a.currentTime + (delay || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = nbuf; s.loop = true; f.type = "bandpass"; f.Q.value = 0.7;
    f.frequency.setValueAtTime(f0, n); f.frequency.exponentialRampToValueAtTime(f1, n + dur);
    if (swell) { g.gain.setValueAtTime(0.0001, n); g.gain.exponentialRampToValueAtTime(vol, n + swell); }
    else g.gain.setValueAtTime(vol, n);
    g.gain.exponentialRampToValueAtTime(0.0001, n + dur);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(n); s.stop(n + dur + 0.02);
  }
  var sfx = {
    whistle: function () { tone("sine", 2600, 2500, 0.18, 0.18); tone("sine", 2600, 2500, 0.28, 0.18, 0.22); },
    jump: function () { tone("sine", 260, 620, 0.16, 0.2); },
    kick: function () { tone("sine", 190, 55, 0.14, 0.5); noise(0.08, 0.35, 1800, 600); },
    tackle: function () { noise(0.3, 0.4, 3000, 400); tone("sine", 120, 50, 0.2, 0.3, 0.12); },
    pass: function () { tone("triangle", 520, 360, 0.08, 0.3); tone("triangle", 600, 420, 0.08, 0.25, 0.3); },
    unlock: function () { tone("triangle", 660, 660, 0.12, 0.28); tone("triangle", 880, 880, 0.12, 0.28, 0.1); tone("triangle", 1320, 1320, 0.22, 0.25, 0.2); },
    hit: function () { tone("sawtooth", 220, 70, 0.35, 0.28); },
    save: function () { tone("sine", 140, 60, 0.2, 0.5); noise(0.15, 0.3, 900, 300); },
    goal: function () { noise(1.8, 0.5, 500, 1400, 0, 0.45); tone("sine", 160, 60, 0.12, 0.4); },
    siuu: function () {
      var a = audio(); if (!a || muted) return;
      var n = a.currentTime, o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(), l = a.createOscillator(), lg = a.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(330, n); o.frequency.linearRampToValueAtTime(560, n + 0.2); o.frequency.exponentialRampToValueAtTime(300, n + 1.5);
      f.type = "bandpass"; f.Q.value = 3; f.frequency.setValueAtTime(2300, n); f.frequency.exponentialRampToValueAtTime(650, n + 1.5);
      l.frequency.value = 6; lg.gain.value = 9; l.connect(lg); lg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, n); g.gain.exponentialRampToValueAtTime(0.5, n + 0.05); g.gain.setValueAtTime(0.5, n + 1.1); g.gain.exponentialRampToValueAtTime(0.0001, n + 1.6);
      o.connect(f); f.connect(g); g.connect(a.destination); o.start(n); l.start(n); o.stop(n + 1.7); l.stop(n + 1.7);
    }
  };

  // ---- game logic ----
  function lockList() {
    document.querySelectorAll(".rcard li").forEach(function (li) { li.classList.remove("got"); });
    if (grid) grid.classList.add("locked");
  }
  function reset() {
    worldX = 0; py = 0; vy = 0; t = 0; nDone = 0; msg = ""; msgT = 0; px = PX; stun = 0; tackleT = 0; tackleCool = 0; passCool = 0;
    pass = null; shot = null; aimT = 0; shotT = 0; goalT = 0; celT = 0; parts = []; year = "KICK OFF";
    events.forEach(function (e) { e.done = false; e.down = false; e.fall = 0; e.passing = false; });
    lockList();
    countEl.textContent = "0 / " + items.length + " unlocked";
  }
  function begin() { reset(); st = "run"; startBtn.textContent = "Restart"; sfx.whistle(); }
  function unlock(ev, text) {
    ev.done = true; ev.passing = false; nDone++;
    if (ev.item.y) year = ev.item.y;
    msg = "Unlocked " + (ev.item.y ? ev.item.y + ": " : "") + ev.item.n; msgT = 2.4;
    var li = document.querySelector('.rcard li[data-k="' + ev.item.k + '"]');
    if (li) li.classList.add("got");
    countEl.textContent = nDone + " / " + items.length + " unlocked";
    live.textContent = (text ? text + " " : "") + msg;
    sfx.unlock();
  }
  function fail(ev, text) {
    msg = text; msgT = 1.8; stun = 0.7; worldX = ev.x - 340; py = 0; vy = 0; tackleT = 0; pass = null; ev.passing = false;
    sfx.hit();
  }
  function doPass() {
    var best = null;
    events.forEach(function (e) {
      var dx = e.x - worldX;
      if (e.type === "T" && !e.done && !e.passing && dx > 120 && dx < 360 && (!best || dx < best.x - worldX)) best = e;
    });
    sfx.pass();
    if (best) { best.passing = true; pass = { t: 0, ev: best }; passCool = 0.9; }
    else { passCool = 0.6; msg = "No teammate in range to pass to."; msgT = 1.3; }
  }
  function doShoot() {
    var u = 0.5 + 0.5 * Math.sin(aimT * 3.2);
    var zone = u < 0.34 ? 0 : (u < 0.67 ? 1 : 2), keeper = Math.floor(Math.random() * 3);
    shot = { ty: G - 16 - u * 76, goal: zone !== keeper, keeper: keeper, dir: Math.random() < 0.5 ? -1 : 1 };
    st = "shot"; shotT = 0; sfx.kick();
  }
  function act(name) {
    if (st === "run") {
      if (name === "jump") { if (py === 0 && tackleT <= 0) { vy = 640; sfx.jump(); } }
      else if (name === "tackle") { if (tackleCool <= 0 && py === 0) { tackleT = 0.35; tackleCool = 0.7; sfx.tackle(); } }
      else if (name === "pass") { if (passCool <= 0 && !pass) doPass(); }
      else if (name === "shoot") { msg = "Save the shot for the goal!"; msgT = 1.2; }
    } else if (st === "aim" && name === "shoot") doShoot();
  }
  function celebrate() {
    st = "siuu"; celT = 0; startBtn.textContent = "Play again";
    if (window.Quest) Quest.award("siuu");
    live.textContent = "Goal! Siuuu! You know Elnur now.";
    sfx.siuu();
    if (reduce) return;
    for (var n = 0; n < 90; n++) parts.push({ x: px, y: 110, vx: (Math.random() - 0.5) * 420, vy: -120 - Math.random() * 330, c: ["#f97316", "#ffffff", "#facc15", "#22c55e", "#fb7185"][n % 5] });
  }
  function update(dt) {
    if (st === "ready") return;
    t += dt;
    if (msgT > 0) msgT -= dt;
    if (stun > 0) stun -= dt;
    if (tackleT > 0) tackleT -= dt;
    if (tackleCool > 0) tackleCool -= dt;
    if (passCool > 0) passCool -= dt;
    events.forEach(function (e) { if (e.down && e.fall < 0.3) e.fall += dt; });
    if (st === "run") {
      worldX += 250 * dt;
      if (py > 0 || vy > 0) { py += vy * dt; vy -= 1800 * dt; if (py <= 0) { py = 0; vy = 0; } }
      if (pass) { pass.t += dt; if (pass.t >= 0.7) { var pe = pass.ev; pass = null; unlock(pe, "Nice pass!"); } }
      events.forEach(function (e) {
        if (e.done) return;
        var dx = e.x - worldX;
        if (e.type === "D") {
          if (tackleT > 0 && dx > -10 && dx < 95) { e.down = true; unlock(e, "Tackle won!"); }
          else if (Math.abs(dx) < 20 && py < 58) fail(e, "Lost the ball! Try again.");
          else if (dx < -20) unlock(e, "Cleared!");
        } else if (!e.passing && dx < -40) fail(e, "Missed the pass! Try again.");
      });
      if (nDone === events.length && worldX >= GOAL - 320) { st = "aim"; aimT = 0; }
    } else if (st === "aim") {
      aimT += dt;
    } else if (st === "shot") {
      shotT += dt;
      if (shotT >= 1.0) {
        if (shot.goal) { st = "goal"; goalT = 0; sfx.goal(); }
        else { sfx.save(); msg = "Saved! Take another shot."; msgT = 1.8; st = "aim"; aimT = 0; }
      }
    } else if (st === "goal") {
      goalT += dt; if (goalT > 1.0) st = "runto";
    } else if (st === "runto") {
      px += 220 * dt; if (px >= 340) celebrate();
    } else if (st === "siuu") {
      celT += dt;
      parts.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; });
      parts = parts.filter(function (p) { return p.y < H + 20; });
    }
  }

  // ---- drawing ----
  function circ(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); }
  function person(x, gy, o) {
    ctx.save(); ctx.translate(x, gy); ctx.scale(K * (o.sx == null ? 1 : o.sx), K);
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
    if (o.wave) armR = 2.7;
    ctx.strokeStyle = o.shirt; ctx.lineWidth = 6;
    [[-10, armL], [10, armR]].forEach(function (a) {
      var ex = a[0] + Math.sin(a[1]) * 22, ey = -52 + Math.cos(a[1]) * 22;
      ctx.beginPath(); ctx.moveTo(a[0], -52); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.fillStyle = o.skin; circ(ex, ey, 3.5); ctx.fill();
    });
    // head and face
    var hy = -66;
    ctx.fillStyle = o.skin; circ(0, hy, 11); ctx.fill();
    ctx.fillStyle = o.hair; ctx.beginPath(); ctx.arc(0, hy - 2, 11.6, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
    var lk = (o.look || 0) * 1.2;
    [-4.2, 4.2].forEach(function (ex) {
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(ex, hy + 0.5, 2.9, 3.3, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#1b1208"; circ(ex + lk, hy + 0.8, 1.6); ctx.fill();
    });
    ctx.strokeStyle = o.hair; ctx.lineWidth = 1.7;
    var by = o.brow === "up" ? -8 : -5.5;
    ctx.beginPath();
    if (o.brow === "angry") { ctx.moveTo(-7, hy - 6.5); ctx.lineTo(-2, hy - 4); ctx.moveTo(2, hy - 4); ctx.lineTo(7, hy - 6.5); }
    else { ctx.moveTo(-7, hy + by); ctx.lineTo(-2, hy + by); ctx.moveTo(2, hy + by); ctx.lineTo(7, hy + by); }
    ctx.stroke();
    ctx.fillStyle = "rgba(110,60,30,.45)"; circ(0, hy + 3.2, 1.2); ctx.fill();
    ctx.strokeStyle = "#4a1d12"; ctx.lineWidth = 1.5;
    if (o.mouth === "shout") { ctx.fillStyle = "#5b1a12"; ctx.beginPath(); ctx.ellipse(0, hy + 7, 3.8, 4.6, 0, 0, 7); ctx.fill(); }
    else if (o.mouth === "frown") { ctx.beginPath(); ctx.arc(0, hy + 9.5, 3.6, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    else if (o.mouth === "flat") { ctx.beginPath(); ctx.moveTo(-3, hy + 7); ctx.lineTo(3, hy + 7); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(0, hy + 5, 4, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); }
    ctx.restore();
  }
  function pent(cx, cy, r, rot) {
    ctx.beginPath();
    for (var n = 0; n < 5; n++) { var a = rot + n * Math.PI * 2 / 5 - Math.PI / 2, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; n ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.closePath(); ctx.fill();
  }
  function ball(x, y, rot) {
    var r = 9;
    ctx.save(); circ(x, y, r); ctx.clip();
    var gr = ctx.createRadialGradient(x - 3, y - 3, 1, x, y, r); gr.addColorStop(0, "#ffffff"); gr.addColorStop(1, "#cfcfcf");
    ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.fillStyle = "#151515"; pent(x, y, r * 0.38, rot);
    ctx.strokeStyle = "#555"; ctx.lineWidth = 1;
    for (var n = 0; n < 5; n++) {
      var a = rot + n * Math.PI * 2 / 5 - Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.38, y + Math.sin(a) * r * 0.38); ctx.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); ctx.stroke();
      ctx.fillStyle = "#151515"; pent(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05, r * 0.42, a + Math.PI / 5);
    }
    ctx.restore();
    ctx.strokeStyle = "#222"; ctx.lineWidth = 1.3; circ(x, y, r); ctx.stroke();
  }
  function text(s, x, y, size, fill, stroke, align) {
    ctx.font = "800 " + size + "px Inter, system-ui, sans-serif"; ctx.textAlign = align || "center"; ctx.textBaseline = "middle";
    if (stroke) { ctx.lineWidth = size / 6; ctx.strokeStyle = stroke; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); }
    ctx.fillStyle = fill; ctx.fillText(s, x, y);
  }
  function bubble(x, y, s) { ctx.fillStyle = "rgba(0,0,0,.7)"; circ(x, y, 12); ctx.fill(); text(s, x, y + 1, 14, "#fff"); }
  function drawBg(cam) {
    ctx.fillStyle = "#1c1917"; ctx.fillRect(0, 0, W, 132);
    crowd.forEach(function (d) { var x = (((d.x - cam * 0.3) % 1440) + 1440) % 1440; if (x < W) { ctx.fillStyle = d.c; ctx.fillRect(x, d.y, 4, 4); } });
    var b0 = -((((cam * 0.9) % 240) + 240) % 240);
    for (var b = 0; b < 5; b++) { var bx = b0 + b * 240; ctx.fillStyle = b % 2 ? "#ea580c" : "#f97316"; ctx.fillRect(bx, 112, 240, 20); text("ELNUR MIRZALI", bx + 120, 122, 12, "#fff"); }
    var base = -(((cam % 180) + 180) % 180), k0 = Math.floor(cam / 90);
    for (var k = 0; k < 10; k++) { ctx.fillStyle = (k0 + k) % 2 ? "#2f8f3c" : "#2a8236"; ctx.fillRect(base + k * 90, 132, 90, H - 132); }
    ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(0, G + 14, W, 3);
  }
  function goalPost(x, bulge) {
    var h = 105, w = 70;
    ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 1;
    for (var n = 0; n <= w; n += 10) { ctx.beginPath(); ctx.moveTo(x + n, G - h); ctx.lineTo(x + n + bulge, G); ctx.stroke(); }
    for (var m = 0; m <= h; m += 10) { ctx.beginPath(); ctx.moveTo(x, G - m); ctx.lineTo(x + w + bulge, G - m); ctx.stroke(); }
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.strokeRect(x, G - h, w, h);
  }
  var ME = { shirt: "#f97316", shorts: "#1f1f1f", sock: "#f97316", hair: "#1b1208", skin: "#e0b08a", brow: "calm", mouth: "smile", look: 1 };
  var DEF = { shirt: "#dc2626", shorts: "#f5f5f5", sock: "#dc2626", hair: "#3b2a1a", skin: "#d9a07a", brow: "angry", mouth: "frown", look: -1 };
  var MATE = { shirt: "#ffffff", shorts: "#f97316", sock: "#ffffff", hair: "#6b3f1d", skin: "#e8bd98", brow: "calm", mouth: "smile", look: 1 };
  var KEEP = { shirt: "#84cc16", shorts: "#1f1f1f", sock: "#84cc16", hair: "#2a1a0e", skin: "#d9a07a", brow: "angry", mouth: "flat", look: 1, arms: true };
  function mix(base, extra) { var r = {}, k; for (k in base) r[k] = base[k]; for (k in extra) r[k] = extra[k]; return r; }
  function draw() {
    var cam = worldX - PX, gx = GX, goalMode = st === "aim" || st === "shot" || st === "goal" || st === "runto" || st === "siuu";
    if (!goalMode) gx = GOAL - cam;
    var cyc = celT % 2.4;
    ctx.save();
    if (st === "siuu" && !reduce && cyc > 0.7 && cyc < 0.95) ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    drawBg(cam);
    goalPost(gx, st === "goal" && goalT < 0.5 ? 6 : 0);
    // defenders and teammates
    events.forEach(function (e) {
      var sx = e.x - cam; if (sx < -50 || sx > W + 50) return;
      var dx = e.x - worldX;
      if (e.type === "D") {
        if (e.down) { ctx.save(); ctx.translate(sx + e.fall * 40, G); ctx.rotate(Math.min(1.4, e.fall * 5)); person(0, 0, mix(DEF, { mouth: "shout", brow: "up", swing: 0 })); ctx.restore(); }
        else { person(sx, G, mix(DEF, { swing: 0, arms: false })); if (!e.done && st === "run" && dx > 50 && dx < 230) bubble(sx, G - 115, "!"); }
      } else {
        person(sx, G, mix(MATE, { swing: 0, wave: !e.done }));
        if (!e.done && !e.passing && st === "run" && dx > 120 && dx < 360) bubble(sx, G - 115, "P");
      }
    });
    // keeper
    if (goalMode) {
      var kx = gx + 35, kzy = [30, 54, 78], kk = 0, ky = 0, kr = 0, kdir = 1;
      if (shot && (st === "shot" || st === "goal" || st === "runto" || st === "siuu")) { kk = Math.min(1, Math.max(0, (shotT - 0.15) / 0.45)); kdir = shot.dir; ky = -(kzy[shot.keeper] - 30) * kk; kr = kdir * 1.15 * kk; if (st !== "shot") kk = 1; }
      ctx.save(); ctx.translate(kx + kdir * 18 * kk, G + ky); ctx.rotate(kr); person(0, 0, mix(KEEP, { swing: 0 })); ctx.restore();
    }
    // player
    var pyDraw = py, slide = st === "run" && tackleT > 0, o = mix(ME, { swing: Math.sin(t * 14) * 0.7 });
    if (st === "ready" || st === "aim" || st === "goal") o.swing = 0;
    if (py > 0) o.swing = 0.9;
    if (st === "shot") o.swing = shotT < 0.25 ? 1.1 : 0;
    if (st === "runto") o.mouth = "shout";
    if (st === "siuu") {
      pyDraw = cyc < 0.7 ? 130 * Math.sin(Math.PI * cyc / 0.7) : 0;
      o.sx = cyc < 0.7 ? Math.cos(Math.PI * cyc / 0.7) : 1;
      o.arms = cyc > 0.2; o.wide = cyc >= 0.7; o.mouth = "shout"; o.brow = "up"; o.swing = 0.3; o.look = 0;
    }
    // ball
    var rot = worldX * 0.05, bx = px + 22, by = G - 9 - (st === "run" && py === 0 && !slide ? Math.abs(Math.sin(t * 10)) * 5 : 0);
    if (slide) bx = px + 46;
    if (pass) { var u = pass.t / 0.7, mx = pass.ev.x - worldX + PX; if (u < 0.5) { var v = u / 0.5; bx = px + 22 + (mx - px - 22) * v; by = G - 9 - 40 * Math.sin(Math.PI * v); } else { var w2 = (u - 0.5) / 0.5; bx = mx + (px + 22 - mx) * w2; by = G - 9 - 30 * Math.sin(Math.PI * w2); } rot = pass.t * 22; }
    if (st === "shot" && shot) { var s = Math.min(1, shotT / 0.8); bx = px + 22 + (gx + 35 - px - 22) * s; by = G - 9 + (shot.ty - G + 9) * s - 22 * Math.sin(Math.PI * s); rot = shotT * 24; if (!shot.goal && shotT > 0.8) { by += (shotT - 0.8) * 60; bx -= (shotT - 0.8) * 90; } }
    if (st === "goal" || st === "runto" || st === "siuu") { bx = gx + 38; by = (shot ? shot.ty : G - 45); if (by < G - 9) by = Math.min(G - 9, by + Math.min(1, goalT * 3) * 8); rot = 0; }
    if (st === "aim") { bx = px + 22; by = G - 9; }
    ball(bx, by, rot);
    if (stun <= 0 || Math.floor(t * 12) % 2) {
      if (slide) { ctx.save(); ctx.translate(px + 8, G - 2); ctx.rotate(-1.3); person(0, 0, o); ctx.restore(); }
      else person(px, G - pyDraw, o);
    }
    if (st === "aim") {
      var au = 0.5 + 0.5 * Math.sin(aimT * 3.2), ay = G - 16 - au * 76;
      ctx.strokeStyle = "#facc15"; ctx.lineWidth = 3; circ(gx + 35, ay, 11); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(gx + 35 - 16, ay); ctx.lineTo(gx + 35 + 16, ay); ctx.moveTo(gx + 35, ay - 16); ctx.lineTo(gx + 35, ay + 16); ctx.stroke();
    }
    parts.forEach(function (p) { ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 6, 4); });
    ctx.restore();
    // HUD
    text(nDone + "/" + items.length + " unlocked", 14, 24, 16, "#fff", "#1c1917", "left");
    text(year, W / 2, 24, 26, "#fff", "#1c1917");
    ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(0, 0, W, 4);
    ctx.fillStyle = "#f97316"; ctx.fillRect(0, 0, W * Math.min(1, worldX / (GOAL - 320)), 4);
    if (msgT > 0 && msg) { ctx.globalAlpha = Math.min(1, msgT); text(msg, W / 2, 62, 17, "#fff", "#1c1917"); ctx.globalAlpha = 1; }
    if (st === "aim") text("Press Shoot (F) to score!", W / 2, 90, 18, "#facc15", "#1c1917");
    if (st === "siuu") {
      var sc = 1 + 0.08 * Math.sin(celT * 9);
      if (celT > 0.5) text("SIUUU!", W / 2, 96, Math.round(78 * sc), "#fff", "#f97316");
      if (celT > 1.0) text("You know Elnur now", W / 2, 152, 28, "#fff", "#c2410c");
      if (celT > 2.0) text("Press Play again to replay", W / 2, 190, 14, "#fff", "#1c1917");
    }
    if (st === "ready") {
      ctx.fillStyle = "rgba(0,0,0,.62)"; ctx.fillRect(0, 0, W, H);
      text("RESUME GAME", W / 2, 80, 46, "#fff", "#f97316");
      text("Beat each defender (Jump or Tackle), pass to teammates,", W / 2, 136, 16, "#fff");
      text("then score. Every move unlocks a milestone of my resume.", W / 2, 160, 16, "#fff");
      text("Space jump  |  T tackle  |  P pass  |  F shoot", W / 2, 204, 16, "#facc15");
      text("Press Start or tap the pitch", W / 2, 238, 15, "#fff");
    }
  }
  function frame(ts) {
    var dt = Math.min(0.033, (ts - prev) / 1000 || 0); prev = ts;
    update(dt); draw(); requestAnimationFrame(frame);
  }
  var KEYS = { Space: "jump", ArrowUp: "jump", KeyW: "jump", ArrowDown: "tackle", KeyT: "tackle", KeyP: "pass", KeyF: "shoot", Enter: "shoot" };
  window.addEventListener("keydown", function (e) {
    var a = KEYS[e.code];
    if (!a || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && e.target.tagName === "BUTTON" && (e.code === "Space" || e.code === "Enter")) return;
    if (st === "ready") { if (document.activeElement === cv && (a === "jump" || a === "shoot")) { e.preventDefault(); begin(); } return; }
    if (st === "run" || st === "aim") { e.preventDefault(); act(a); }
  });
  cv.addEventListener("pointerdown", function () { if (st === "ready") begin(); else act(st === "aim" ? "shoot" : "jump"); });
  document.querySelectorAll("[data-act]").forEach(function (b) { b.addEventListener("click", function () { if (st === "ready") begin(); else act(b.dataset.act); }); });
  startBtn.addEventListener("click", function () { begin(); cv.focus({ preventScroll: true }); });
  soundBtn.addEventListener("click", function () {
    muted = !muted; soundBtn.setAttribute("aria-pressed", muted ? "false" : "true"); soundBtn.textContent = muted ? "Sound: off" : "Sound: on";
  });
  var reveal = document.getElementById("rg-reveal");
  if (reveal) reveal.addEventListener("click", function () { if (grid) grid.classList.remove("locked"); });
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
