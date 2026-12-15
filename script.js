(function () {
  "use strict";
  var S = window.SITE || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(id) { return document.getElementById(id); }
  function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
  function rand(a, b) { return a + Math.random() * (b - a); }

  /* ================= TEXT FROM data.js ================= */
  $("thesis").textContent = S.thesis || "";
  $("myStory").textContent = S.myStory || "";
  $("methodNote").textContent = S.methodNote || "";
  $("aiNote").textContent = S.aiNote || "";
  function fillList(id, items) {
    (items || []).forEach(function (t) {
      var li = document.createElement("li"); li.textContent = t; $(id).appendChild(li);
    });
  }
  fillList("forMusicians", S.forMusicians);
  fillList("forListeners", S.forListeners);
  (S.sources || []).forEach(function (s) {
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.href = s.url; a.textContent = s.label; a.target = "_blank"; a.rel = "noopener";
    var note = document.createElement("span"); note.className = "src-note"; note.textContent = s.note;
    li.appendChild(a); li.appendChild(note); $("sources").appendChild(li);
  });

  /* ================= SOUND (off by default) ================= */
  var soundOn = false, actx = null;
  function blip(freq, len, type) {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = type || "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.12, actx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + (len || 0.15));
      o.connect(g); g.connect(actx.destination);
      o.start(); o.stop(actx.currentTime + (len || 0.15) + 0.02);
    } catch (e) { /* audio not available */ }
  }
  function chime() { blip(660, 0.18); setTimeout(function () { blip(880, 0.18); }, 120); setTimeout(function () { blip(1320, 0.35); }, 240); }
  var soundBtn = $("soundBtn");
  var ICON_OFF = "M3 9v6h4l5 5V4L7 9H3zm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z";
  var ICON_ON = "M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z";
  soundBtn.addEventListener("click", function () {
    soundOn = !soundOn;
    soundBtn.setAttribute("aria-pressed", soundOn);
    soundBtn.setAttribute("aria-label", soundOn ? "Sound effects on. Turn off." : "Sound effects off. Turn on.");
    $("soundIcon").setAttribute("d", soundOn ? ICON_ON : ICON_OFF);
    if (soundOn) blip(880, 0.12);
  });

  /* ================= CHAPTER NAV + NOW-PLAYING BAR ================= */
  var chapters = Array.prototype.slice.call(document.querySelectorAll("[data-title]"));
  var navLinks = document.querySelectorAll("#chapterNav a");
  var current = 0;
  function setActive(i) {
    current = i;
    $("npTitle").textContent = chapters[i].getAttribute("data-title");
    $("npNum").textContent = i + 1;
    navLinks.forEach(function (a) { a.classList.toggle("active", a.getAttribute("data-ch") === chapters[i].id); });
  }
  function updateActive() {
    var mid = window.innerHeight * 0.4, best = 0;
    chapters.forEach(function (c, i) { if (c.getBoundingClientRect().top <= mid) best = i; });
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (max > 0 && window.scrollY >= max - 4) best = chapters.length - 1;
    if (best !== current) setActive(best);
    $("npFill").style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
  }
  function goTo(i) {
    i = Math.max(0, Math.min(chapters.length - 1, i));
    chapters[i].scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }
  $("npNext").addEventListener("click", function () { goTo(current + 1); });
  $("npSkip").addEventListener("click", function () { goTo(current + 1); });
  $("npPrev").addEventListener("click", function () { goTo(current - 1); });
  setActive(0);

  /* ================= GAME: RELEASE A TRACK ================= */
  var game = { week: 0, streams: 0, timer: null, cool: {}, usedPlaylist: false, crossed: false, name: "my first track", played: false };
  var BOOSTS = {
    chat: { add: 15, cool: 3, msg: "Your group chat listened. Some of them, anyway." },
    mic: { add: 40, cool: 8, msg: "You played an open mic and plugged the track." },
    playlist: { add: 120, once: true, msg: "A friend added it to their playlist." }
  };
  var EVENTS = [
    "Someone found it on shuffle.", "Your mom played it again.", "A stranger saved it.",
    "Quiet week. Everyone's listening to the same five songs.", "It got a few plays after a party.",
    "Your cousin shared it.", "Two people replayed it on the bus."
  ];
  var boostBtns = document.querySelectorAll(".boost");

  function renderGame() {
    $("gWeek").textContent = game.week;
    $("gStreams").textContent = fmt(game.streams);
    var pct = Math.min(game.streams / 1000, 1) * 100;
    $("gFill").style.width = pct + "%";
    $("gFill").classList.toggle("paid", game.streams >= 1000);
    $("gMeter").setAttribute("aria-valuenow", Math.min(game.streams, 1000));
    var pay = $("gPay");
    if (game.streams >= 1000) { pay.textContent = "Eligible"; pay.className = "g-val accent"; }
    else { pay.textContent = "$0.00"; pay.className = "g-val zero"; }
    boostBtns.forEach(function (b) {
      var k = b.getAttribute("data-boost"), cfg = BOOSTS[k];
      var cd = game.cool[k] || 0;
      var off = (cfg.once && game.usedPlaylist) || cd > 0 || !game.timer;
      b.disabled = off;
      var span = b.querySelector("span");
      if (cfg.once && game.usedPlaylist) span.textContent = "used";
      else if (cd > 0) span.textContent = "wait " + cd + " wk";
      else span.textContent = "+" + cfg.add + (cfg.once ? " · once" : "");
    });
  }

  function addStreams(n, msg) {
    game.streams += n;
    if (msg) $("gFeed").textContent = "Week " + game.week + ": " + msg + " +" + n;
    if (!game.crossed && game.streams >= 1000) {
      game.crossed = true;
      $("gFeed").textContent = "Week " + game.week + ": You crossed 1,000! Your track now enters the royalty pool.";
      chime();
    }
  }

  function weekTick() {
    game.week++;
    var decay = 1.4 - (game.week / 52) * 0.8;
    var n = Math.max(0, Math.round(rand(3, 18) * decay));
    if (Math.random() < 0.18) addStreams(n, EVENTS[Math.floor(Math.random() * EVENTS.length)]);
    else addStreams(n);
    Object.keys(game.cool).forEach(function (k) { if (game.cool[k] > 0) game.cool[k]--; });
    renderGame();
    if (game.week >= 52) endGame();
  }

  function startGame() {
    game.name = ($("trackName").value || "").trim() || "my first track";
    game.week = 0; game.streams = 0; game.cool = {}; game.usedPlaylist = false; game.crossed = false;
    $("gTrack").textContent = game.name;
    $("gFeed").textContent = "Released! Streams will trickle in week by week.";
    $("gameSetup").hidden = true; $("gameResult").hidden = true; $("gameBoard").hidden = false;
    $("gEq").classList.add("live");
    clearInterval(game.timer);
    game.timer = setInterval(weekTick, 400);
    renderGame();
    blip(520, 0.12);
  }

  function endGame() {
    clearInterval(game.timer); game.timer = null; game.played = true;
    $("gEq").classList.remove("live");
    renderGame();
    var n = game.streams, big = $("gResultBig"), txt = $("gResultText");
    if (n < 1000) {
      big.textContent = fmt(n) + " plays. $0.00.";
      txt.textContent = fmt(n) + " real people pressed play on “" + game.name + ".” Because it didn't reach 1,000 streams in 12 months, it's left out of the royalty pool, and its share goes to tracks above the line. 86 in 100 tracks end up here.";
      blip(220, 0.5, "triangle");
    } else {
      var lo = (n * 0.003).toFixed(2), hi = (n * 0.005).toFixed(2);
      big.textContent = "You made it: " + fmt(n) + " plays.";
      txt.textContent = "“" + game.name + "” enters the royalty pool. At an estimated $0.003–$0.005 per stream, that's roughly $" + lo + "–$" + hi + " for the whole year, after constant self-promotion. 86 in 100 tracks never get this far.";
    }
    $("gameBoard").hidden = true; $("gameResult").hidden = false;
  }

  $("releaseBtn").addEventListener("click", startGame);
  $("trackName").addEventListener("keydown", function (e) { if (e.key === "Enter") startGame(); });
  $("againBtn").addEventListener("click", function () { $("gameResult").hidden = true; $("gameSetup").hidden = false; $("trackName").focus(); });
  boostBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      var k = b.getAttribute("data-boost"), cfg = BOOSTS[k];
      if (!game.timer) return;
      if (cfg.once) game.usedPlaylist = true; else game.cool[k] = cfg.cool;
      addStreams(cfg.add, cfg.msg);
      blip(k === "playlist" ? 784 : k === "mic" ? 659 : 523, 0.12);
      renderGame();
    });
  });

  /* ================= GUESS SLIDER ================= */
  var g100 = $("grid100"), sqs = [];
  for (var j = 0; j < 100; j++) { var sq = document.createElement("span"); sq.className = "sq"; g100.appendChild(sq); sqs.push(sq); }
  var revealed = false;
  function paintGuess(v) { sqs.forEach(function (s, i) { s.className = "sq" + (i < v ? " g-on" : ""); }); }
  $("guessRange").addEventListener("input", function () {
    var v = +this.value; $("guessVal").textContent = v;
    if (!revealed) paintGuess(v);
  });
  paintGuess(30);
  $("revealBtn").addEventListener("click", function () {
    revealed = true;
    var v = +$("guessRange").value;
    $("guessRange").disabled = true; this.disabled = true;
    sqs.forEach(function (s, i) {
      setTimeout(function () {
        s.className = "sq " + (i < 86 ? "real" : "top") + (i < 86 && i >= v ? " miss" : "");
      }, reduce ? 0 : i * 12);
    });
    var diff = 86 - v;
    $("guessDiff").textContent = diff > 0 ? "You guessed " + v + ". That's " + diff + " fewer than reality." :
      diff < 0 ? "You guessed " + v + ", even higher than reality." : "You guessed exactly right.";
    $("revealBox").hidden = false;
    blip(440, 0.25);
  });

  /* ================= THE POT: BEFORE / AFTER ================= */
  // Made-up example tracks. Per-stream value uses the commonly cited $0.003–$0.005 range (midpoint $0.004).
  var POT = [
    { n: "Chart hit", p: 2400000 }, { n: "Viral single", p: 900000 }, { n: "Label release", p: 350000 },
    { n: "Indie favorite", p: 48000 }, { n: "Local band", p: 6200 }, { n: "Bedroom beat", p: 1400 },
    { n: "Your track", p: 999 }, { n: "Open mic demo", p: 610 }, { n: "Lo-fi loop", p: 340 }, { n: "First upload", p: 85 }
  ];
  var RATE = 0.004;
  var totalPlays = POT.reduce(function (a, t) { return a + t.p; }, 0);
  var pool = totalPlays * RATE;
  var eligiblePlays = POT.reduce(function (a, t) { return a + (t.p >= 1000 ? t.p : 0); }, 0);
  var potEl = $("pot"), rows = [];
  POT.forEach(function (t) {
    var r = document.createElement("div"); r.className = "pot-row";
    r.innerHTML = '<span class="pot-name"></span><span class="pot-plays"></span><span class="pot-track"><span class="pot-bar"></span></span><span class="pot-share"></span>';
    r.querySelector(".pot-name").textContent = t.n;
    r.querySelector(".pot-plays").textContent = fmt(t.p);
    potEl.appendChild(r); rows.push(r);
  });
  function money(v) { return v >= 100 ? "$" + fmt(v) : "$" + v.toFixed(2); }
  var maxLog = Math.log10(pool + 1);
  function renderPot(after) {
    POT.forEach(function (t, i) {
      var out = after && t.p < 1000;
      var share = out ? 0 : after ? pool * (t.p / eligiblePlays) : pool * (t.p / totalPlays);
      rows[i].classList.toggle("out", out);
      rows[i].querySelector(".pot-bar").style.width = (out ? 0 : (Math.log10(share + 1) / maxLog) * 100) + "%";
      rows[i].querySelector(".pot-share").textContent = money(share);
    });
    $("potCaption").textContent = after
      ? "The four tracks under the line drop to $0. The chart hit gains a few dollars: tiny for one hit, but across millions of small tracks it adds up to about $40M a year."
      : "Every track with plays gets a slice, even a tiny one.";
    $("togBefore").classList.toggle("on", !after); $("togBefore").setAttribute("aria-pressed", !after);
    $("togAfter").classList.toggle("on", after); $("togAfter").setAttribute("aria-pressed", after);
  }
  $("togBefore").addEventListener("click", function () { renderPot(false); blip(392, 0.12); });
  $("togAfter").addEventListener("click", function () { renderPot(true); blip(294, 0.2, "triangle"); });
  renderPot(false);

  /* ================= 1,000 DOTS (scroll) ================= */
  var grid = $("dotGrid"), frag = document.createDocumentFragment(), dots = [];
  for (var i = 0; i < 1000; i++) {
    var d = document.createElement("span"); d.className = "dot" + (i === 999 ? " last" : "");
    frag.appendChild(d); dots.push(d);
  }
  grid.appendChild(frag);
  var dotSection = $("ch-dots"), shown = 0, lit = false;
  function setDots(n) {
    if (n === shown) return;
    var lo = Math.min(n, shown), hi = Math.max(n, shown);
    for (var k = lo; k < hi; k++) dots[k].classList.toggle("on", k < n);
    shown = n;
    $("dotCount").textContent = fmt(n);
    var earn = $("dotEarn"), cap = $("dotCaption");
    if (n >= 1000) {
      earn.textContent = "Eligible"; earn.className = "paid";
      cap.textContent = "Play 1,000. Only now does this track enter the royalty pool."; cap.classList.add("lit");
      if (!lit) { lit = true; chime(); }
    } else {
      lit = false;
      earn.textContent = "$0.00"; earn.className = "zero"; cap.classList.remove("lit");
      cap.textContent = n < 500 ? "Keep scrolling. None of these plays count yet." : n < 990 ? "Hundreds of real listeners. Still $0.00." : "Almost there. Still nothing.";
    }
  }
  function dotsOnScroll() {
    var r = dotSection.getBoundingClientRect();
    var total = dotSection.offsetHeight - window.innerHeight;
    var p = total > 0 ? Math.min(Math.max(-r.top / total, 0), 1) : 0;
    setDots(p >= 0.97 ? 1000 : Math.min(999, Math.round((p / 0.92) * 999)));
  }
  if (reduce) setDots(1000);

  /* ================= MONEY FLOW SVG ================= */
  var svg = $("flowSvg"), NS = "http://www.w3.org/2000/svg";
  function el(name, attrs) { var e = document.createElementNS(NS, name); for (var a in attrs) e.setAttribute(a, attrs[a]); return e; }
  var targets = [320, 400, 480];
  targets.forEach(function (x, idx) { svg.appendChild(el("rect", { x: x - 22, y: 30, width: 44, height: 70 - idx * 8, rx: 6, "class": "flow-big" })); });
  var l1 = el("text", { x: 400, y: 20, "text-anchor": "middle", "class": "flow-text" }); l1.textContent = "Tracks above 1,000 streams"; svg.appendChild(l1);
  var l2 = el("text", { x: 400, y: 352, "text-anchor": "middle", "class": "flow-text" }); l2.textContent = "Millions of tracks under the line"; svg.appendChild(l2);
  var paths = [];
  for (var m = 0; m < 70; m++) {
    var sx = 20 + (760 * m) / 69, tx = targets[m % 3] + ((m * 7) % 17) - 8;
    var p = el("path", { d: "M" + sx + ",320 C" + sx + ",200 " + tx + ",220 " + tx + ",105", "class": "flow-path" });
    svg.appendChild(p); paths.push(p);
    svg.appendChild(el("circle", { cx: sx, cy: 326, r: 3.2, "class": "flow-small" }));
  }
  if (!reduce && "IntersectionObserver" in window) {
    paths.forEach(function (p, idx) {
      var len = p.getTotalLength();
      p.style.strokeDasharray = len; p.style.strokeDashoffset = len; p.style.animationDelay = (idx % 10) * 0.08 + "s";
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { paths.forEach(function (p) { p.classList.add("run"); }); io.disconnect(); } });
    }, { threshold: 0.35 });
    io.observe(svg);
  }

  /* ================= FLIP CARDS ================= */
  document.querySelectorAll(".flip").forEach(function (f) {
    f.addEventListener("click", function () {
      var on = f.getAttribute("aria-pressed") !== "true";
      f.setAttribute("aria-pressed", on); blip(on ? 587 : 440, 0.1);
    });
  });

  /* ================= YEAR IN REVIEW STORY ================= */
  var COLORS = ["#0b3d2a", "#3b1f5c", "#5c1f2a", "#1f3b5c", "#5c4a1f", "#0b3d2a"];
  function slides() {
    var n = game.played ? game.streams : 999;
    var name = game.played ? game.name : "your track";
    var made = n >= 1000;
    return [
      { small: "Your year in streaming", huge: "2026", mid: "“" + name + "”" },
      { small: "Your track was played", huge: fmt(n), mid: "times", note: game.played ? "From your run in chapter 2." : "Play chapter 2 to use your own number." },
      made
        ? { small: "Royalties earned", huge: "$" + (n * 0.003).toFixed(2) + "–" + (n * 0.005).toFixed(2), mid: "You crossed the line. Barely.", note: "Estimate at $0.003–$0.005 per stream." }
        : { small: "Royalties earned", huge: "$0.00", mid: "Under 1,000 streams in 12 months, it didn't count." },
      { small: "You weren't alone", huge: "86%", mid: "of tracks got 1,000 plays or fewer in 2023.", note: "Luminate 2023 year-end data, all streaming services." },
      { small: "Your share went to", huge: "99.5%", mid: "the tracks above the line, which already get 99.5% of all streams.", note: "Spotify's figure (2023)." },
      { mid: "A number that looks technical is a decision about who counts." }
    ];
  }
  var sIdx = 0, sData = [], lastFocus = null;
  function renderSlide() {
    var s = sData[sIdx], box = $("storySlide");
    box.innerHTML = "";
    ["small", "huge", "mid", "note"].forEach(function (k) {
      if (!s[k]) return;
      var p = document.createElement("p"); p.className = "s-" + k; p.textContent = s[k]; box.appendChild(p);
    });
    box.classList.remove("pop"); void box.offsetWidth; box.classList.add("pop");
    $("storyOverlay").style.background = COLORS[sIdx % COLORS.length];
    var bars = $("storyBars").children;
    for (var b = 0; b < bars.length; b++) bars[b].className = b <= sIdx ? "done" : "";
    $("storyBack").disabled = sIdx === 0;
    $("storyNext").textContent = sIdx === sData.length - 1 ? "Close" : "Next";
    blip(sIdx === 2 && sData[2].huge === "$0.00" ? 196 : 523 + sIdx * 60, 0.15);
  }
  function openStory() {
    sData = slides(); sIdx = 0; lastFocus = document.activeElement;
    var bars = $("storyBars"); bars.innerHTML = "";
    sData.forEach(function () { bars.appendChild(document.createElement("span")); });
    $("storyOverlay").hidden = false; document.body.style.overflow = "hidden";
    renderSlide(); $("storyNext").focus();
  }
  function closeStory() {
    $("storyOverlay").hidden = true; document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  function nextSlide() { if (sIdx < sData.length - 1) { sIdx++; renderSlide(); } else closeStory(); }
  function prevSlide() { if (sIdx > 0) { sIdx--; renderSlide(); } }
  $("storyOpen").addEventListener("click", openStory);
  $("storyNext").addEventListener("click", nextSlide);
  $("storyBack").addEventListener("click", prevSlide);
  $("storyClose").addEventListener("click", closeStory);
  $("storySlide").addEventListener("click", nextSlide);
  document.addEventListener("keydown", function (e) {
    if ($("storyOverlay").hidden) return;
    if (e.key === "Escape") closeStory();
    else if (e.key === "ArrowRight") nextSlide();
    else if (e.key === "ArrowLeft") prevSlide();
    else if (e.key === "Tab") { // keep focus inside the dialog
      var f = [$("storyClose"), $("storyBack"), $("storyNext")].filter(function (x) { return !x.disabled; });
      var idx = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(idx + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  /* ================= SCROLL LOOP ================= */
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { updateActive(); if (!reduce) dotsOnScroll(); ticking = false; });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
})();
