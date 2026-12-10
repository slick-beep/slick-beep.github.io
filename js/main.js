/* SLAIC Systems main: boot, HUD rails, typing, reveals, contact */
/* Sections: BOOT / HERO RAILS / OUTCOMES REVEAL / PROCESS / CONTACT */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var rand = function (a, b) { return a + Math.random() * (b - a); };

  /* Add scan sweep element to every HUD panel */
  $$('.hud-panel').forEach(function (p) {
    var s = document.createElement('span');
    s.className = 'scan-sweep';
    s.setAttribute('aria-hidden', 'true');
    p.appendChild(s);
  });

  /* ================= BOOT SEQUENCE ================= */
  var boot = $('#boot');
  var bootDone = false;
  function finishBoot() {
    if (bootDone) return;
    bootDone = true;
    try { window.localStorage.setItem('slaic-booted', '1'); } catch (e) { /* storage unavailable */ }
    if (boot) {
      boot.classList.add('done');
      window.setTimeout(function () { if (boot.parentNode) boot.parentNode.removeChild(boot); }, 550);
    }
    document.body.classList.add('booted');
    typeHeadline();
  }
  function runBoot() {
    var seen = false;
    try { seen = window.localStorage.getItem('slaic-booted') === '1'; } catch (e) { seen = false; }
    if (reduced || seen || !boot) { finishBoot(); return; }
    var lines = [
      'SLAIC SYSTEMS // INITIALIZING',
      'CONNECTING NODES... <span class="ok">OK</span>',
      'LOADING NORTH COUNTRY GRID... <span class="ok">OK</span>'
    ];
    var box = $('#bootLines');
    var bar = $('#bootBar');
    lines.forEach(function (line, i) {
      window.setTimeout(function () {
        if (bootDone) return;
        var d = document.createElement('div');
        d.innerHTML = '&gt; ' + line;
        box.appendChild(d);
        bar.style.width = Math.round(((i + 1) / lines.length) * 100) + '%';
      }, 250 + i * 650);
    });
    window.setTimeout(finishBoot, 2500);
    boot.addEventListener('click', finishBoot);
    document.addEventListener('keydown', function onKey(e) {
      if (e.key === 'Escape' || e.key === 'Enter') { finishBoot(); document.removeEventListener('keydown', onKey); }
    });
  }

  /* ================= HERO: typed headline ================= */
  var typed = false;
  function typeHeadline() {
    if (typed) return;
    typed = true;
    var el = $('#typedHeadline');
    if (!el || reduced) return;
    var full = el.textContent;
    el.textContent = '';
    var i = 0;
    var timer = window.setInterval(function () {
      i += 1;
      el.textContent = full.slice(0, i);
      if (i >= full.length) window.clearInterval(timer);
    }, 55);
  }

  /* ================= HERO RAILS: clocks ================= */
  function tickClocks() {
    var now = new Date();
    var time = '';
    var date = '';
    try {
      time = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now);
      date = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).format(now).toUpperCase();
    } catch (e) {
      time = now.toLocaleTimeString();
      date = now.toDateString().toUpperCase();
    }
    var hc = $('#hudClock'); if (hc) hc.textContent = time + ' ET';
    var hd = $('#hudDate'); if (hd) hd.textContent = date;
    var fc = $('#footerClock'); if (fc) fc.textContent = 'POTSDAM ' + time + ' ET';
  }
  tickClocks();
  window.setInterval(tickClocks, 1000);
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ================= HERO RAILS: coordinates ================= */
  var coords = $('#coords');
  if (coords && !reduced) {
    window.setInterval(function () {
      var lat = (44.6698 + rand(-0.0004, 0.0004)).toFixed(4);
      var lon = (74.9813 + rand(-0.0004, 0.0004)).toFixed(4);
      coords.textContent = lat + '° N / ' + lon + '° W';
    }, 1400);
  }

  /* ================= HERO RAILS: log feed ================= */
  var logFeed = $('#logFeed');
  var logLines = [
    '> form_submit received...',
    '> sheet row 214 written...',
    '> alert dispatched...',
    '> dashboard sync complete',
    '> lead tracker updated',
    '> inventory check: OK',
    '> auto-reply sent',
    '> calendar event created',
    '> receipt parsed: 3 fields',
    '> follow-up queued'
  ];
  var logIdx = 0;
  function pushLog() {
    if (!logFeed) return;
    var li = document.createElement('li');
    li.textContent = logLines[logIdx % logLines.length];
    logIdx += 1;
    logFeed.appendChild(li);
    while (logFeed.children.length > 6) logFeed.removeChild(logFeed.firstChild);
  }
  for (var k = 0; k < 5; k += 1) pushLog();
  if (!reduced) window.setInterval(function () { if (!document.hidden) pushLog(); }, 2100);

  /* ================= HERO RAILS: sparkline ================= */
  var spark = $('#sparkCanvas');
  var sparkData = [];
  for (var s = 0; s < 28; s += 1) sparkData.push(rand(18, 46));
  function drawSpark(progress) {
    if (!spark || !spark.getContext) return;
    var ctx = spark.getContext('2d');
    var w = spark.width, h = spark.height;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(90,200,255,.18)';
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach(function (f) {
      ctx.beginPath(); ctx.moveTo(0, h * f); ctx.lineTo(w, h * f); ctx.stroke();
    });
    var n = Math.max(2, Math.floor(sparkData.length * (progress || 1)));
    ctx.beginPath();
    for (var i = 0; i < n; i += 1) {
      var x = (i / (sparkData.length - 1)) * (w - 8) + 4;
      var y = h - 6 - (sparkData[i] / 56) * (h - 14);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#3cd4ff';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(60,212,255,.8)';
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.shadowBlur = 0;
    var val = $('#sparkValue');
    if (val) val.textContent = Math.round(sparkData[sparkData.length - 1] * 14) + ' pkt/s';
  }
  if (reduced) { drawSpark(1); }
  else {
    var sparkStart = null;
    var sparkAnim = function (t) {
      if (!sparkStart) sparkStart = t;
      var p = Math.min(1, (t - sparkStart) / 1400);
      drawSpark(p);
      if (p < 1) window.requestAnimationFrame(sparkAnim);
    };
    window.requestAnimationFrame(sparkAnim);
    window.setInterval(function () {
      if (document.hidden) return;
      sparkData.shift();
      sparkData.push(Math.max(10, Math.min(54, sparkData[sparkData.length - 1] + rand(-9, 9))));
      drawSpark(1);
    }, 1600);
  }

  /* ================= HERO RAILS: signal, latency, gauge, bars, hex, radar ================= */
  var signalBars = $$('#signalBars i');
  function tickSignal() {
    var level = Math.round(rand(3, 5));
    signalBars.forEach(function (bar, i) {
      bar.style.height = (22 + i * 16) + '%';
      bar.style.opacity = i < level ? '1' : '0.22';
    });
  }
  tickSignal();
  if (!reduced) window.setInterval(function () { if (!document.hidden) tickSignal(); }, 1800);

  var latencies = $$('#connList .latency');
  function tickLatency() {
    latencies.forEach(function (el) { el.textContent = Math.round(rand(9, 84)) + ' ms'; });
  }
  tickLatency();
  if (!reduced) window.setInterval(function () { if (!document.hidden) tickLatency(); }, 2400);

  var gaugeArc = $('#gaugeArc');
  var gaugePct = $('#gaugePct');
  function tickGauge() {
    var pct = Math.round(rand(82, 99));
    if (gaugeArc) gaugeArc.style.strokeDashoffset = String(264 - (264 * pct) / 100);
    if (gaugePct) gaugePct.textContent = pct + '%';
  }
  tickGauge();
  if (!reduced) window.setInterval(function () { if (!document.hidden) tickGauge(); }, 3200);

  var breath = $('#breathBars');
  var breathBars = [];
  if (breath) {
    for (var b = 0; b < 9; b += 1) {
      var barEl = document.createElement('i');
      breath.appendChild(barEl);
      breathBars.push(barEl);
    }
  }
  function tickBreath() {
    breathBars.forEach(function (el) { el.style.height = Math.round(rand(24, 100)) + '%'; });
  }
  tickBreath();
  if (!reduced) window.setInterval(function () { if (!document.hidden) tickBreath(); }, 1300);

  var hex = $('#hexPanel');
  var hexCells = [];
  if (hex) {
    for (var hx = 0; hx < 45; hx += 1) {
      var cell = document.createElement('i');
      hex.appendChild(cell);
      hexCells.push(cell);
    }
  }
  function tickHex() {
    hexCells.forEach(function (cell) {
      var r = Math.random();
      cell.className = r > 0.93 ? 'hot' : (r > 0.72 ? 'warm' : '');
    });
  }
  tickHex();
  if (!reduced) window.setInterval(function () { if (!document.hidden) tickHex(); }, 1500);

  var radar = $('#radarCanvas');
  var radarAngle = 0;
  var radarBlips = [{ a: 0.7, d: 0.55 }, { a: 2.4, d: 0.8 }, { a: 4.4, d: 0.4 }, { a: 5.6, d: 0.68 }];
  function drawRadar() {
    if (!radar || !radar.getContext) return;
    var ctx = radar.getContext('2d');
    var w = radar.width, cx = w / 2, cy = w / 2, r = w / 2 - 4;
    ctx.clearRect(0, 0, w, w);
    ctx.strokeStyle = 'rgba(90,200,255,.35)';
    [1, 0.66, 0.33].forEach(function (f) {
      ctx.beginPath(); ctx.arc(cx, cy, r * f, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, radarAngle - 0.7, radarAngle);
    ctx.closePath();
    ctx.fillStyle = 'rgba(61,255,162,.22)';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(radarAngle) * r, cy + Math.sin(radarAngle) * r);
    ctx.strokeStyle = '#3dffa2';
    ctx.lineWidth = 2;
    ctx.stroke();
    radarBlips.forEach(function (blip) {
      var diff = ((radarAngle - blip.a) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      var alpha = Math.max(0.12, 1 - diff / 2.4);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(blip.a) * r * blip.d, cy + Math.sin(blip.a) * r * blip.d, 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,200,87,' + alpha.toFixed(2) + ')';
      ctx.fill();
    });
  }
  if (reduced) { radarAngle = 0.8; drawRadar(); }
  else {
    var radarLoop = function () {
      if (!document.hidden) { radarAngle += 0.022; drawRadar(); }
      window.requestAnimationFrame(radarLoop);
    };
    window.requestAnimationFrame(radarLoop);
  }

  /* ================= REVEALS: GSAP if present, IntersectionObserver fallback ================= */
  var reveals = $$('.reveal');
  function revealIn(el, delay) {
    window.setTimeout(function () {
      el.classList.add('in');
      var head = el.classList.contains('section-head') ? $('.glitch', el) : null;
      if (head && !reduced) {
        head.classList.add('glitching');
        window.setTimeout(function () { head.classList.remove('glitching'); }, 500);
      }
      if (el.classList.contains('step')) {
        window.setTimeout(function () { el.classList.add('lit'); }, 350);
      }
    }, delay || 0);
  }
  if (reduced) {
    reveals.forEach(function (el) { el.classList.add('in'); if (el.classList.contains('step')) el.classList.add('lit'); });
  } else {
    document.body.classList.add('js-anim');
    var useGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
    if (useGsap) {
      try {
        window.gsap.registerPlugin(window.ScrollTrigger);
        reveals.forEach(function (el, i) {
          window.ScrollTrigger.create({
            trigger: el,
            start: 'top 88%',
            once: true,
            onEnter: function () { revealIn(el, (i % 4) * 60); }
          });
        });
      } catch (e) { useGsap = false; }
    }
    if (!useGsap && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry, idx) {
          if (entry.isIntersecting) {
            revealIn(entry.target, idx * 60);
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      reveals.forEach(function (el) { io.observe(el); });
    } else if (!useGsap) {
      reveals.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ================= CONTACT: mailto compose, honest confirmation ================= */
  var form = $('#contactForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var name = String(data.get('name') || '').trim();
      var business = String(data.get('business') || '').trim();
      var email = String(data.get('email') || '').trim();
      var message = String(data.get('message') || '').trim();
      var subject = 'SLAIC Systems inquiry' + (business ? ' from ' + business : '');
      var body = [
        'Name: ' + name,
        business ? 'Business: ' + business : null,
        'Email: ' + email,
        '',
        'What I would like to fix:',
        message
      ].filter(Boolean).join('\n');
      var href = 'mailto:slaic.hq@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      var status = $('#formStatus');
      if (status) {
        status.textContent = 'TRANSMISSION READY // Your email app should open with the message filled in. Press send there and we will be in touch.';
      }
      window.location.href = href;
    });
  }

  runBoot();
})();
