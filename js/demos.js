/* SLAIC Systems demos: lead tracker, inventory, job board, business pulse */
/* Section: DEMOS */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };

  /* ================= DEMO TABS ================= */
  var tabs = $$('.demo-tab');
  function activateTab(tab, focus) {
    tabs.forEach(function (t) {
      var active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
      var panel = document.getElementById('demo-' + t.getAttribute('data-demo'));
      if (panel) {
        panel.hidden = !active;
        panel.classList.toggle('is-active', active);
        if (active) panel.classList.add('in');
      }
    });
    if (focus) tab.focus();
    var name = tab.getAttribute('data-demo');
    if (name === 'inventory') drawInvChart();
    if (name === 'pulse') { runPulseCounts(); drawPulseChart(); }
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { activateTab(tab, false); });
    tab.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') activateTab(tabs[(i + 1) % tabs.length], true);
      if (e.key === 'ArrowLeft') activateTab(tabs[(i - 1 + tabs.length) % tabs.length], true);
    });
  });

  /* ================= DEMO 1: LEAD TRACKER ================= */
  var stages = ['New', 'Contacted', 'Quoted', 'Booked'];
  var leads = [
    { id: 1, name: 'Wedding, 120 guests', detail: 'Raquette River venue', value: 4200, stage: 'New' },
    { id: 2, name: 'Office lunch, 35 people', detail: 'Downtown Potsdam', value: 980, stage: 'New' },
    { id: 3, name: 'Graduation party, 60 guests', detail: 'Canton', value: 1750, stage: 'Contacted' },
    { id: 4, name: 'Reunion dinner, 80 guests', detail: 'Massena', value: 2600, stage: 'Contacted' },
    { id: 5, name: 'Fire hall banquet', detail: 'Ogdensburg', value: 3100, stage: 'Quoted' },
    { id: 6, name: 'Company picnic, 150 people', detail: 'Seaway shore', value: 3900, stage: 'Quoted' },
    { id: 7, name: 'Anniversary dinner, 45 guests', detail: 'Potsdam', value: 1450, stage: 'Booked' },
    { id: 8, name: 'Holiday party, 90 guests', detail: 'Canton', value: 2800, stage: 'Booked' }
  ];
  var nextLeadId = 9;
  var testLeads = [
    { name: 'Birthday brunch, 30 guests', detail: 'Potsdam', value: 860 },
    { name: 'Team dinner, 25 people', detail: 'Canton', value: 720 },
    { name: 'Fundraiser supper, 100 guests', detail: 'Massena', value: 2400 },
    { name: 'Baby shower, 40 guests', detail: 'Ogdensburg', value: 1100 }
  ];
  var testLeadIdx = 0;

  function renderLeads() {
    stages.forEach(function (stage) {
      var col = $('.pipe-col[data-stage="' + stage + '"]');
      if (!col) return;
      var box = $('.pipe-cards', col);
      box.innerHTML = '';
      var inStage = leads.filter(function (l) { return l.stage === stage; });
      $('.pipe-count', col).textContent = String(inStage.length);
      inStage.forEach(function (lead) {
        var card = document.createElement('button');
        card.type = 'button';
        card.className = 'lead-card';
        card.draggable = true;
        card.setAttribute('data-id', String(lead.id));
        card.setAttribute('aria-label', lead.name + ', ' + money(lead.value) + ', stage ' + lead.stage + '. Activate to move forward.');
        card.innerHTML = '<strong></strong><span></span><b></b>';
        card.querySelector('strong').textContent = lead.name;
        card.querySelector('span').textContent = lead.detail;
        card.querySelector('b').textContent = money(lead.value);
        card.addEventListener('click', function () {
          var idx = stages.indexOf(lead.stage);
          lead.stage = stages[Math.min(stages.length - 1, idx + 1)];
          renderLeads();
        });
        card.addEventListener('dragstart', function (e) {
          e.dataTransfer.setData('text/plain', String(lead.id));
          e.dataTransfer.effectAllowed = 'move';
        });
        box.appendChild(card);
      });
    });
    var total = leads.reduce(function (sum, l) { return sum + l.value; }, 0);
    var booked = leads.filter(function (l) { return l.stage === 'Booked'; }).length;
    var pct = leads.length ? Math.round((booked / leads.length) * 100) : 0;
    var valueEl = $('#leadValue');
    if (valueEl) valueEl.textContent = money(total);
    var pctEl = $('#convPct');
    if (pctEl) pctEl.textContent = pct + '%';
    var ring = $('#convRing');
    if (ring) ring.style.strokeDashoffset = String(214 - (214 * pct) / 100);
  }
  $$('.pipe-col').forEach(function (col) {
    col.addEventListener('dragover', function (e) {
      e.preventDefault();
      col.classList.add('drag-over');
    });
    col.addEventListener('dragleave', function () { col.classList.remove('drag-over'); });
    col.addEventListener('drop', function (e) {
      e.preventDefault();
      col.classList.remove('drag-over');
      var id = Number(e.dataTransfer.getData('text/plain'));
      var lead = leads.filter(function (l) { return l.id === id; })[0];
      if (lead) {
        lead.stage = col.getAttribute('data-stage');
        renderLeads();
      }
    });
  });
  var addLeadBtn = $('#addLead');
  if (addLeadBtn) {
    addLeadBtn.addEventListener('click', function () {
      var t = testLeads[testLeadIdx % testLeads.length];
      testLeadIdx += 1;
      leads.push({ id: nextLeadId, name: t.name, detail: t.detail, value: t.value, stage: 'New' });
      nextLeadId += 1;
      renderLeads();
    });
  }
  renderLeads();

  /* ================= DEMO 2: INVENTORY ================= */
  var inventory = [
    { name: 'Deck screws, 5 lb box', qty: 42, max: 60, unit: 'boxes' },
    { name: 'Snow shovels', qty: 9, max: 40, unit: 'in stock' },
    { name: 'Furnace filters 16x25', qty: 4, max: 36, unit: 'in stock' },
    { name: 'Work gloves, large', qty: 58, max: 72, unit: 'pairs' },
    { name: 'Ice melt, 50 lb bag', qty: 13, max: 50, unit: 'bags' },
    { name: 'LED bulbs, 4 pack', qty: 67, max: 80, unit: 'packs' },
    { name: 'Pipe insulation, 6 ft', qty: 6, max: 44, unit: 'pieces' },
    { name: 'Wood pellets, 40 lb bag', qty: 88, max: 120, unit: 'bags' }
  ];
  function invState(item) {
    var ratio = item.qty / item.max;
    if (ratio <= 0.18) return 'crit';
    if (ratio <= 0.35) return 'low';
    return 'ok';
  }
  function renderInventory() {
    var list = $('#invList');
    if (!list) return;
    var query = ($('#invSearch').value || '').toLowerCase();
    var filter = $('#invFilter').value;
    list.innerHTML = '';
    var shown = 0;
    inventory.forEach(function (item, idx) {
      var state = invState(item);
      if (query && item.name.toLowerCase().indexOf(query) === -1) return;
      if (filter === 'low' && state === 'ok') return;
      if (filter === 'ok' && state !== 'ok') return;
      shown += 1;
      var li = document.createElement('li');
      li.className = 'inv-item';
      var pct = Math.round((item.qty / item.max) * 100);
      var label = state === 'crit' ? 'Reorder now' : (state === 'low' ? 'Running low' : 'Healthy');
      li.innerHTML =
        '<div class="inv-top"><strong></strong><span></span></div>' +
        '<div class="stock-track"><div class="stock-fill ' + state + '" style="width:' + pct + '%"></div></div>' +
        '<div class="inv-actions"><span class="inv-status ' + state + '">' + label + '</span>' +
        '<button type="button" class="restock-btn">Restock</button></div>';
      li.querySelector('strong').textContent = item.name;
      li.querySelector('.inv-top span').textContent = item.qty + ' ' + item.unit;
      li.querySelector('.restock-btn').addEventListener('click', function () {
        inventory[idx].qty = inventory[idx].max;
        renderInventory();
      });
      list.appendChild(li);
    });
    if (!shown) {
      var empty = document.createElement('li');
      empty.className = 'empty-note';
      empty.textContent = 'No items match that search.';
      list.appendChild(empty);
    }
    var alerts = $('#invAlerts');
    alerts.innerHTML = '';
    var lowItems = inventory.filter(function (item) { return invState(item) !== 'ok'; });
    if (!lowItems.length) {
      var clear = document.createElement('li');
      clear.className = 'clear';
      clear.textContent = 'All stock levels healthy. No reorders needed.';
      alerts.appendChild(clear);
    } else {
      lowItems.forEach(function (item) {
        var li = document.createElement('li');
        if (invState(item) === 'crit') li.className = 'crit';
        li.textContent = item.name + ': ' + item.qty + ' ' + item.unit + ' left. Add to reorder list.';
        alerts.appendChild(li);
      });
    }
  }
  var invSearch = $('#invSearch');
  var invFilter = $('#invFilter');
  if (invSearch) invSearch.addEventListener('input', renderInventory);
  if (invFilter) invFilter.addEventListener('change', renderInventory);
  renderInventory();

  function lineChart(canvas, data, color, fill) {
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var w = canvas.width, h = canvas.height;
    var pad = 26;
    var max = Math.max.apply(null, data) * 1.15;
    var min = Math.min.apply(null, data) * 0.75;
    var point = function (i) {
      return {
        x: pad + (i / (data.length - 1)) * (w - pad * 2),
        y: h - pad - ((data[i] - min) / (max - min)) * (h - pad * 2)
      };
    };
    function draw(progress) {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(90,200,255,.16)';
      ctx.lineWidth = 1;
      for (var g = 0; g < 4; g += 1) {
        var gy = pad + (g / 3) * (h - pad * 2);
        ctx.beginPath(); ctx.moveTo(pad, gy); ctx.lineTo(w - pad, gy); ctx.stroke();
      }
      var n = Math.max(2, Math.floor(data.length * progress));
      ctx.beginPath();
      for (var i = 0; i < n; i += 1) {
        var p = point(i);
        if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = color;
      ctx.shadowBlur = 9;
      ctx.stroke();
      ctx.shadowBlur = 0;
      if (fill) {
        var last = point(n - 1);
        ctx.lineTo(last.x, h - pad);
        ctx.lineTo(pad, h - pad);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
      }
      for (var d = 0; d < n; d += 1) {
        var dp = point(d);
        ctx.beginPath(); ctx.arc(dp.x, dp.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#a8ecff'; ctx.fill();
      }
    }
    if (reduced) { draw(1); return; }
    var start = null;
    var step = function (t) {
      if (!start) start = t;
      var p = Math.min(1, (t - start) / 1100);
      draw(p);
      if (p < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  }
  function drawInvChart() {
    lineChart($('#invChart'),
      [22, 26, 24, 31, 29, 35, 33, 39, 36, 42, 40, 46, 44, 49],
      '#3dffa2', 'rgba(61,255,162,.10)');
  }

  /* ================= DEMO 3: JOB BOARD ================= */
  var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var jobStatuses = ['Scheduled', 'In progress', 'Done'];
  var jobs = [
    { day: 'Mon', title: 'Brake pads and rotors', detail: 'Pickup truck, bay 1', status: 'Done' },
    { day: 'Mon', title: 'State inspection', detail: 'Sedan, bay 2', status: 'Done' },
    { day: 'Tue', title: 'Snow tires, mount and balance', detail: 'SUV, bay 1', status: 'In progress' },
    { day: 'Tue', title: 'Battery replacement', detail: 'Minivan, bay 2', status: 'Scheduled' },
    { day: 'Wed', title: 'Exhaust repair', detail: 'Pickup truck, bay 1', status: 'Scheduled' },
    { day: 'Wed', title: 'Oil change and rotation', detail: 'Sedan, bay 2', status: 'Scheduled' },
    { day: 'Thu', title: 'Wheel alignment', detail: 'SUV, alignment rack', status: 'Scheduled' },
    { day: 'Fri', title: 'Starter motor', detail: 'Work van, bay 1', status: 'Scheduled' },
    { day: 'Sat', title: 'Tire repair, walk-in', detail: 'Hatchback, bay 2', status: 'Scheduled' }
  ];
  var activeDay = 'Mon';
  function renderJobs() {
    var strip = $('#weekStrip');
    strip.innerHTML = '';
    days.forEach(function (day) {
      var count = jobs.filter(function (j) { return j.day === day; }).length;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'day-btn' + (day === activeDay ? ' is-active' : '');
      btn.setAttribute('aria-pressed', day === activeDay ? 'true' : 'false');
      btn.innerHTML = day + '<small>' + count + (count === 1 ? ' job' : ' jobs') + '</small>';
      btn.addEventListener('click', function () { activeDay = day; renderJobs(); });
      strip.appendChild(btn);
    });
    var list = $('#jobList');
    list.innerHTML = '';
    var dayJobs = jobs.filter(function (j) { return j.day === activeDay; });
    if (!dayJobs.length) {
      var empty = document.createElement('div');
      empty.className = 'empty-note';
      empty.textContent = 'No jobs booked for ' + activeDay + '. Open bay time.';
      list.appendChild(empty);
    }
    dayJobs.forEach(function (job) {
      var card = document.createElement('div');
      card.className = 'job-card';
      var chipClass = job.status === 'Done' ? 'chip-done' : (job.status === 'In progress' ? 'chip-inprogress' : 'chip-scheduled');
      card.innerHTML = '<strong></strong><span></span>' +
        '<button type="button" class="status-chip ' + chipClass + '"></button>';
      card.querySelector('strong').textContent = job.title;
      card.querySelector('span').textContent = job.detail;
      var chip = card.querySelector('.status-chip');
      chip.textContent = job.status;
      chip.setAttribute('aria-label', job.title + ' status ' + job.status + '. Activate to advance.');
      chip.addEventListener('click', function () {
        var idx = jobStatuses.indexOf(job.status);
        job.status = jobStatuses[(idx + 1) % jobStatuses.length];
        renderJobs();
      });
      list.appendChild(card);
    });
    $('#jobsDone').textContent = String(jobs.filter(function (j) { return j.status === 'Done'; }).length);
    $('#jobsTotal').textContent = String(jobs.length);
  }
  renderJobs();

  /* ================= DEMO 4: BUSINESS PULSE ================= */
  var pulseBoost = 0;
  function countUp(el) {
    var target = Number(el.getAttribute('data-count')) + (el.getAttribute('data-prefix') === '$' && Number(el.getAttribute('data-count')) > 1000 ? pulseBoost : 0);
    var prefix = el.getAttribute('data-prefix') || '';
    var decimals = Number(el.getAttribute('data-decimals') || 0);
    var format = function (v) {
      return prefix + v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    };
    if (reduced) { el.textContent = format(target); return; }
    var start = null;
    var step = function (t) {
      if (!start) start = t;
      var p = Math.min(1, (t - start) / 1300);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = format(target * eased);
      if (p < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  }
  function runPulseCounts() {
    $$('#demo-pulse [data-count]').forEach(countUp);
  }
  function drawPulseChart() {
    var base = [1180, 1240, 1090, 1320, 1480, 1710, 1640, 1290, 1360, 1420, 1550, 1830, 1760, 1590];
    var data = base.map(function (v, i) { return v + (pulseBoost ? (i > 9 ? pulseBoost / 8 : pulseBoost / 30) : 0); });
    lineChart($('#pulseChart'), data, '#3cd4ff', 'rgba(60,212,255,.12)');
  }
  var heat = $('#heatMap');
  if (heat) {
    var pattern = [
      0, 0, 1, 2, 3, 3, 2, 1,
      0, 1, 2, 3, 4, 4, 3, 2,
      0, 1, 2, 3, 4, 3, 2, 1,
      0, 0, 1, 2, 3, 4, 4, 2,
      1, 1, 2, 3, 4, 4, 3, 2,
      1, 2, 3, 4, 4, 3, 2, 1,
      0, 0, 1, 2, 2, 2, 1, 0
    ];
    pattern.forEach(function (level) {
      var cell = document.createElement('i');
      if (level) cell.className = 'h' + level;
      heat.appendChild(cell);
    });
  }
  var pulseBtn = $('#pulseRefresh');
  if (pulseBtn) {
    pulseBtn.addEventListener('click', function () {
      pulseBoost += 1240;
      runPulseCounts();
      drawPulseChart();
    });
  }
})();
