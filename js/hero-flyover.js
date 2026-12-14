/* SLAIC Systems hero: looping flyover of St. Lawrence County.
   Real Census figures only (see the County data section for sources).
   Per-town business counts are not published at this geography, so none
   are shown. County business figures appear on the county stop only. */
(function () {
  'use strict';
  var canvas = document.getElementById('flyoverCanvas');
  var card = document.getElementById('flyoverCard');
  if (!canvas || !card) return;
  var reduced = window.SLAIC && window.SLAIC.reducedMotion;

  var COUNTY = { pop: 105488, income: 62850, age: 39.3, land: 2679.52,
    establishments: 1826, employees: 26395, riverMiles: 76,
    towns: 32, cities: 1, villages: 10, homeValue: 121900 };

  /* name, type, lat, lng, pop, popYear, median HH income, median age, land sq mi, fact, note */
  var PLACES = [
    ['Potsdam','village',44.6708,-74.9835,8019,'2025',34546,21.7,4.92,
     'College town on the Raquette River, built in local red Potsdam sandstone.',
     'Income and age reflect a large student population.'],
    ['Canton','village',44.6,-75.1666,6894,'2025',62054,21.9,4.14,
     'St. Lawrence County seat and college town on the Grasse River.',
     'Median age reflects a large student population.'],
    ['Massena','village',44.9281,-74.8919,9898,'2025',51458,42.6,4.53,
     'Home to the Eisenhower and Snell Locks, the only American-owned shipping locks on the St. Lawrence Seaway.',''],
    ['Ogdensburg','city',44.6942,-75.4863,9123,'2025',61824,42.5,4.96,
     'The only city in St. Lawrence County, a St. Lawrence River port at the mouth of the Oswegatchie River.',''],
    ['Gouverneur','village',44.3367,-75.463,3560,'2025',35752,39.9,2.19,
     "The 'Marble Village' on the Oswegatchie River, built from locally quarried cream-colored marble.",''],
    ['Norwood','village',44.74833,-74.99722,1521,'2025',54375,49.3,2.09,
     'Raquette River village split between the towns of Potsdam and Norfolk.',''],
    ['Waddington','village',44.86389,-75.19694,925,'2025',73750,44.2,2.18,
     'St. Lawrence River waterfront village between Ogdensburg and Massena.',''],
    ['Madrid','town',44.74889,-75.13167,1713,'2025',64083,36.4,52.98,
     'Grasse River farm town north of Canton. Pronounced MAD-rid.',
     'Town-level figures; the map point is the Madrid hamlet.'],
    ['Heuvelton','village',44.61639,-75.39998,706,'2025',63542,46.9,0.761,
     'Oswegatchie River mill village southeast of Ogdensburg.',''],
    ['Colton','town',44.5651,-74.9467,1483,'2025',69156,50.5,241.7,
     'Largest town by area in St. Lawrence County, mostly inside the Adirondack Park on the Raquette River.',
     'Town-level figures; the map point is the Colton hamlet.'],
    ['Star Lake','census-designated place',44.16,-75.0328,713,'2020-2024',57917,49.8,4.34,
     'Adirondack hamlet in the towns of Clifton and Fine, east of the angular lake it is named for.',
     'Population is the ACS 2020-2024 estimate; CDPs get no July 1 estimate.']
  ].map(function (r) {
    return { name: r[0], type: r[1], lat: r[2], lng: r[3], pop: r[4], popYear: r[5],
      income: r[6], age: r[7], land: r[8], fact: r[9], note: r[10] };
  });

  /* Flight order: county, then a loop around the county. */
  var ORDER = ['Ogdensburg','Heuvelton','Canton','Madrid','Waddington','Massena',
    'Norwood','Potsdam','Colton','Star Lake','Gouverneur'];
  var stops = [{ county: true, name: 'St. Lawrence County', lat: 44.52, lng: -75.08 }]
    .concat(ORDER.map(function (n) {
      return PLACES.filter(function (p) { return p.name === n; })[0];
    }));

  /* Stylized county outline (lng, lat). Approximate, for orientation only. */
  var OUTLINE = [
    [-75.78,44.80],[-75.55,44.74],[-75.49,44.70],[-75.30,44.78],[-75.20,44.87],
    [-75.05,44.90],[-74.90,44.95],[-74.62,45.00],[-74.38,45.01],[-74.36,44.72],
    [-74.42,44.45],[-74.55,44.18],[-74.72,43.99],[-75.05,44.02],[-75.38,44.08],
    [-75.62,44.18],[-75.80,44.38],[-75.84,44.58],[-75.78,44.80]
  ];
  /* St. Lawrence River along the north edge, plus tributaries. */
  var RIVER = [[-75.95,44.86],[-75.55,44.76],[-75.30,44.80],[-75.20,44.89],
    [-75.02,44.93],[-74.90,44.97],[-74.60,45.03],[-74.30,45.05]];
  var TRIBUTARIES = [
    [[-75.49,44.70],[-75.42,44.60],[-75.47,44.34],[-75.55,44.10]],           /* Oswegatchie */
    [[-75.20,44.87],[-75.14,44.75],[-75.17,44.60],[-75.10,44.40]],           /* Grasse */
    [[-74.99,44.79],[-74.99,44.67],[-74.95,44.56],[-74.88,44.35],[-74.80,44.10]] /* Raquette */
  ];

  var COS = Math.cos(44.5 * Math.PI / 180);
  function proj(lng, lat) { return { x: (lng + 75.1) * COS, y: -(lat - 44.5) }; }
  stops.forEach(function (s) { s.w = proj(s.lng, s.lat); });
  PLACES.forEach(function (p) { p.w = proj(p.lng, p.lat); });

  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, DPR = 1;
  function resize() {
    var r = canvas.parentElement.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(280, r.width); H = Math.max(320, r.height);
    canvas.width = W * DPR; canvas.height = H * DPR;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  }
  resize();
  window.addEventListener('resize', function () { resize(); if (reduced || paused) draw(0); });

  function countyScale() {
    /* Fit the county outline with headroom for the headline panel. */
    return Math.min(W / 1.28, H / 1.28);
  }
  function stopCam(s) {
    if (s.county) return { x: proj(-75.08, 44.52).x, y: proj(-75.08, 44.52).y, scale: countyScale() };
    return { x: s.w.x, y: s.w.y, scale: Math.max(countyScale() * 2.6, Math.min(W, H) * 1.55) };
  }
  function focusPoint() {
    /* Town sits upper right of center on desktop, upper center on phones,
       so the headline and stat card never cover it. */
    return W < 700 ? { x: W * 0.5, y: H * 0.26 } : { x: W * 0.64, y: H * 0.34 };
  }

  var TRAVEL = 2600, DWELL = 4400, COUNTY_DWELL = 5200;
  var idx = 0, phase = 'dwell', phaseStart = performance.now();
  var camFrom = stopCam(stops[0]), cam = { x: camFrom.x, y: camFrom.y, scale: camFrom.scale };
  var paused = false, visible = true;

  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  /* ---------- stat card ---------- */
  var el = {};
  ['flyName','flyType','flyFact','flyPop','flyPopLabel','flyIncome','flyAge','flyDensity',
   'flyShareBar','flyShareLabel','flyIncBar','flyIncCountyBar','flyNote','flySource','flyBars']
   .forEach(function (id) { el[id] = document.getElementById(id); });
  var dotsBox = document.getElementById('flyoverDots');
  var dots = stops.map(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'fly-dot' + (i === 0 ? ' active' : '');
    b.setAttribute('aria-label', 'Fly to ' + s.name);
    b.addEventListener('click', function () { goTo(i); });
    dotsBox.appendChild(b);
    return b;
  });

  function fmt(n) { return n.toLocaleString('en-US'); }
  function countUp(node, target, render) {
    if (reduced) { node.textContent = render(target); return; }
    var start = performance.now(), dur = 1100;
    (function tick(now) {
      var t = Math.min(1, (now - start) / dur);
      node.textContent = render(Math.round(target * easeOut(t)));
      if (t < 1 && node.dataset.gen === String(countUp.gen)) requestAnimationFrame(tick);
    })(start);
  }
  countUp.gen = 0;

  function showCard(s) {
    countUp.gen++;
    var gen = String(countUp.gen);
    el.flyPop.dataset.gen = gen; el.flyIncome.dataset.gen = gen;
    dots.forEach(function (d, i) { d.classList.toggle('active', i === idx); });
    card.classList.remove('card-in'); void card.offsetWidth; card.classList.add('card-in');
    if (s.county) {
      el.flyName.textContent = 'St. Lawrence County';
      el.flyType.textContent = 'County overview';
      el.flyFact.textContent = "New York State's largest county by land area, bordered by 76 miles of the St. Lawrence River, with the Adirondack Park across its southern third.";
      el.flyPopLabel.textContent = 'Population, July 1, 2025 estimate';
      countUp(el.flyPop, COUNTY.pop, fmt);
      countUp(el.flyIncome, COUNTY.income, function (v) { return '$' + fmt(v); });
      el.flyAge.textContent = COUNTY.age.toFixed(1);
      el.flyDensity.textContent = fmt(Math.round(COUNTY.pop / COUNTY.land)) + ' / sq mi';
      el.flyShareBar.style.width = '100%';
      el.flyShareLabel.textContent = '32 towns · 1 city · 10 villages · 2,680 sq mi';
      el.flyIncBar.style.width = '100%'; el.flyIncCountyBar.style.width = '100%';
      el.flyNote.hidden = false;
      el.flyNote.textContent = '1,826 employer establishments and 26,395 employees countywide (County Business Patterns 2023). Median home value $121,900.';
      el.flySource.textContent = 'Sources: U.S. Census Bureau Population Estimates 2025; ACS 2020-2024; County Business Patterns 2023.';
      return;
    }
    var share = s.pop / COUNTY.pop * 100;
    var density = Math.round(s.pop / s.land);
    el.flyName.textContent = s.name;
    el.flyType.textContent = s.type.charAt(0).toUpperCase() + s.type.slice(1) + ' · St. Lawrence County';
    el.flyFact.textContent = s.fact;
    el.flyPopLabel.textContent = s.popYear === '2025'
      ? 'Population, July 1, 2025 estimate' : 'Population, ACS 2020-2024 estimate';
    countUp(el.flyPop, s.pop, fmt);
    countUp(el.flyIncome, s.income, function (v) { return '$' + fmt(v); });
    el.flyAge.textContent = s.age.toFixed(1);
    el.flyDensity.textContent = fmt(density) + ' / sq mi';
    el.flyShareBar.style.width = Math.max(2, share * 6) + '%';
    el.flyShareLabel.textContent = share.toFixed(1) + '% of county population (calculated)';
    var maxInc = Math.max(s.income, COUNTY.income);
    el.flyIncBar.style.width = (s.income / maxInc * 100) + '%';
    el.flyIncCountyBar.style.width = (COUNTY.income / maxInc * 100) + '%';
    el.flyNote.textContent = s.note;
    el.flyNote.hidden = !s.note;
    el.flySource.textContent = 'Sources: U.S. Census Bureau ' +
      (s.popYear === '2025' ? 'Population Estimates 2025' : 'ACS 2020-2024') +
      '; income and age ACS 2020-2024; density calculated from 2020 land area.';
  }

  function goTo(i) {
    idx = i;
    camFrom = { x: cam.x, y: cam.y, scale: cam.scale };
    phase = 'travel'; phaseStart = performance.now();
    showCard(stops[idx]);
    if (reduced) { cam = stopCam(stops[idx]); draw(0); }
  }

  /* ---------- drawing ---------- */
  function toScreen(w, rot) {
    var f = focusPoint();
    var dx = (w.x - cam.x) * cam.scale, dy = (w.y - cam.y) * cam.scale;
    var c = Math.cos(rot), sn = Math.sin(rot);
    return { x: f.x + dx * c - dy * sn, y: f.y + dx * sn + dy * c };
  }
  function path(points, rot) {
    ctx.beginPath();
    points.forEach(function (p, i) {
      var s = toScreen(proj(p[0], p[1]), rot);
      if (i === 0) ctx.moveTo(s.x, s.y); else ctx.lineTo(s.x, s.y);
    });
  }

  function draw(now) {
    var s = stops[idx];
    var dwellT = phase === 'dwell'
      ? Math.min(1, (now - phaseStart) / (s.county ? COUNTY_DWELL : DWELL)) : 0;
    /* Gentle orbital drift and tilt while dwelling at a stop. */
    var orbit = reduced ? 0 : dwellT * Math.PI * 2;
    var rot = reduced ? 0 : Math.sin(orbit) * 0.022;
    var drift = s.county ? 0.012 : 0.035;
    var savedCam = { x: cam.x, y: cam.y, scale: cam.scale };
    if (phase === 'dwell' && !reduced) {
      cam.x += Math.cos(orbit) * drift / cam.scale * 60;
      cam.y += Math.sin(orbit) * drift / cam.scale * 60;
      cam.scale *= 1 + Math.sin(dwellT * Math.PI) * 0.045;
    }

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var bg = ctx.createRadialGradient(W * 0.6, H * 0.4, 60, W * 0.6, H * 0.4, Math.max(W, H));
    bg.addColorStop(0, '#0a1626'); bg.addColorStop(0.55, '#060d18'); bg.addColorStop(1, '#04070d');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    /* faint graticule dots, slight parallax against the camera */
    ctx.fillStyle = 'rgba(90,200,255,.10)';
    var gap = 46, ox = (-cam.x * cam.scale * 0.25) % gap, oy = (-cam.y * cam.scale * 0.25) % gap;
    for (var gx = ox; gx < W; gx += gap)
      for (var gy = oy; gy < H; gy += gap) ctx.fillRect(gx, gy, 1.4, 1.4);

    /* county body */
    path(OUTLINE, rot); ctx.closePath();
    var fill = ctx.createLinearGradient(0, 0, 0, H);
    fill.addColorStop(0, 'rgba(28,72,104,.55)');
    fill.addColorStop(0.6, 'rgba(16,48,66,.55)');
    fill.addColorStop(1, 'rgba(10,40,38,.6)');
    ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = 'rgba(60,212,255,.55)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = 'rgba(60,212,255,.14)'; ctx.lineWidth = 7; ctx.stroke();

    /* tributaries, then the river glowing along the north edge */
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    TRIBUTARIES.forEach(function (t) {
      path(t, rot);
      ctx.strokeStyle = 'rgba(61,255,162,.28)'; ctx.lineWidth = 1.6; ctx.stroke();
    });
    path(RIVER, rot);
    ctx.strokeStyle = 'rgba(61,255,162,.20)'; ctx.lineWidth = 9; ctx.stroke();
    path(RIVER, rot);
    ctx.strokeStyle = 'rgba(120,255,205,.85)'; ctx.lineWidth = 2.4; ctx.stroke();

    /* flight path through every stop */
    ctx.beginPath();
    stops.slice(1).forEach(function (st, i) {
      var p = toScreen(st.w, rot);
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    });
    ctx.setLineDash([2, 7]);
    ctx.strokeStyle = 'rgba(90,200,255,.30)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.setLineDash([]);

    /* town nodes and labels */
    var zoomed = cam.scale > countyScale() * 1.7;
    PLACES.forEach(function (p) {
      var pt = toScreen(p.w, rot);
      if (pt.x < -60 || pt.x > W + 60 || pt.y < -40 || pt.y > H + 40) return;
      var active = !s.county && p.name === s.name;
      var r = active ? 5 : 3 + Math.min(3, p.pop / 4000);
      var glow = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, r * 5);
      glow.addColorStop(0, active ? 'rgba(255,200,87,.55)' : 'rgba(60,212,255,.40)');
      glow.addColorStop(1, 'rgba(60,212,255,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, r * 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = active ? '#ffc857' : '#a8ecff';
      ctx.beginPath(); ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2); ctx.fill();
      if (!active && (zoomed || p.pop > 3000)) {
        /* Fade labels that fall under the rails, headline, or stat card. */
        var fx = pt.x / W, fy = pt.y / H;
        var underOverlay = fx < 0.17 || fx > 0.83 ||
          (fx > 0.16 && fx < 0.55 && fy < 0.46) ||
          (fx > 0.16 && fx < 0.56 && fy > 0.52);
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillStyle = 'rgba(168,236,255,' + (underOverlay ? 0.16 : 0.48) + ')';
        ctx.fillText(p.name, pt.x + 9, pt.y - 7);
      }
    });

    /* active stop: rotating orbit ring plus stat bars glowing up */
    if (!s.county) {
      var c = toScreen(s.w, rot);
      var rise = phase === 'dwell' ? easeOut(Math.min(1, dwellT * 2.4)) : 0;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(reduced ? 0.4 : now * 0.00016);
      ctx.setLineDash([5, 9]);
      ctx.strokeStyle = 'rgba(255,200,87,.65)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(0, 0, 58, 24, -0.25, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(60,212,255,.35)';
      ctx.beginPath(); ctx.ellipse(0, 0, 84, 34, -0.25, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      var bars = [
        { label: 'POP', v: s.pop / 9898, color: '#ffc857' },
        { label: 'INCOME', v: s.income / 73750, color: '#3cd4ff' },
        { label: 'AGE', v: s.age / 50.5, color: '#3dffa2' }
      ];
      bars.forEach(function (b, i) {
        var bx = c.x + 24 + i * 42, bh = 74 * b.v * rise, by = c.y - 18;
        var grad = ctx.createLinearGradient(0, by, 0, by - bh);
        grad.addColorStop(0, 'rgba(60,212,255,.05)');
        grad.addColorStop(1, b.color);
        ctx.fillStyle = grad;
        ctx.fillRect(bx, by - bh, 15, bh);
        ctx.fillStyle = b.color;
        ctx.fillRect(bx - 2, by - bh - 2, 19, 2.5);
        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(230,246,255,.9)';
        ctx.textAlign = 'center';
        ctx.fillText(b.label, bx + 7.5, by + 14);
        ctx.textAlign = 'left';
      });
      ctx.font = '700 17px Inter, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(60,212,255,.8)'; ctx.shadowBlur = 14;
      ctx.fillText(s.name, c.x + 24, c.y - 104 * rise - 6);
      ctx.shadowBlur = 0;
    } else {
      /* county stop: soft pulse at the county center */
      var cc = toScreen(proj(-75.08, 44.52), rot);
      var pr = 26 + (reduced ? 0 : Math.sin(now * 0.0016) * 5);
      ctx.strokeStyle = 'rgba(255,200,87,.5)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(cc.x, cc.y, pr * 1.9, pr * 0.8, -0.25, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffc857';
      ctx.beginPath(); ctx.arc(cc.x, cc.y, 4, 0, Math.PI * 2); ctx.fill();
    }

    /* vignette so overlay text stays readable */
    var vg = ctx.createLinearGradient(0, 0, W, 0);
    vg.addColorStop(0, 'rgba(4,7,13,.72)');
    vg.addColorStop(0.42, 'rgba(4,7,13,.18)');
    vg.addColorStop(1, 'rgba(4,7,13,.30)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    var vg2 = ctx.createLinearGradient(0, H * 0.45, 0, H);
    vg2.addColorStop(0, 'rgba(4,7,13,0)');
    vg2.addColorStop(1, 'rgba(4,7,13,.66)');
    ctx.fillStyle = vg2; ctx.fillRect(0, 0, W, H);

    cam = savedCam;
  }

  /* ---------- loop ---------- */
  function frame(now) {
    if (!paused && visible && !document.hidden) {
      var s = stops[idx];
      if (phase === 'travel') {
        var t = Math.min(1, (now - phaseStart) / TRAVEL);
        var target = stopCam(s), e = easeInOut(t);
        /* arc: pull back mid-flight, settle in at the town */
        var arc = Math.sin(t * Math.PI) * 0.30;
        cam.x = camFrom.x + (target.x - camFrom.x) * e;
        cam.y = camFrom.y + (target.y - camFrom.y) * e;
        var logScale = Math.log(camFrom.scale) + (Math.log(target.scale) - Math.log(camFrom.scale)) * e;
        cam.scale = Math.exp(logScale) * (1 - arc);
        if (t >= 1) { phase = 'dwell'; phaseStart = now; cam = target; }
      } else if (now - phaseStart > (s.county ? COUNTY_DWELL : DWELL)) {
        goTo((idx + 1) % stops.length);
      }
      draw(now);
    }
    requestAnimationFrame(frame);
  }

  var pauseBtn = document.getElementById('flyoverPause');
  if (pauseBtn) {
    pauseBtn.addEventListener('click', function () {
      paused = !paused;
      pauseBtn.textContent = paused ? 'Play flyover' : 'Pause flyover';
      pauseBtn.setAttribute('aria-pressed', String(paused));
      if (!paused) phaseStart = performance.now();
    });
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible) phaseStart = performance.now();
    }).observe(canvas);
  }

  showCard(stops[0]);
  if (reduced) {
    /* Static county view, no camera movement. Dots still jump between stops. */
    if (pauseBtn) pauseBtn.hidden = true;
    draw(0);
  } else {
    requestAnimationFrame(frame);
  }
})();
