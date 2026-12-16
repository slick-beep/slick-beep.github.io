/* SLAIC Systems Revision 2 demos: four interactive trackers with detail drawers */
/* Section: DEMOS */
(function () {
  'use strict';
  var stage = document.getElementById('demoStage');
  if (!stage) return;
  var S = window.SLAIC;
  var money = function (n) { return '$' + n.toLocaleString('en-US'); };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  /* ---------- Data (fictional) ---------- */
  var leads = [
    { id: 1, name: 'Maple Street Office Party', contact: 'R. Alvarez', email: 'events@example.com', guests: 40, value: 1450, stage: 'New', source: 'Website form', when: 'Today, 9:12 AM', next: 'Call to confirm date and headcount', touches: [['Form received', 'Today, 9:12 AM'], ['Auto-reply sent', 'Today, 9:12 AM'], ['Owner alerted', 'Today, 9:13 AM']] },
    { id: 2, name: 'Riverbend Wedding Shower', contact: 'J. Whitaker', email: 'j.whitaker@example.com', guests: 65, value: 2300, stage: 'New', source: 'Website form', when: 'Today, 7:48 AM', next: 'Send menu options', touches: [['Form received', 'Today, 7:48 AM'], ['Auto-reply sent', 'Today, 7:48 AM']] },
    { id: 3, name: 'North Country Realty Lunch', contact: 'P. Donovan', email: 'office@example.com', guests: 22, value: 780, stage: 'Contacted', source: 'Phone', when: 'Yesterday', next: 'Follow up Thursday', touches: [['Call logged', 'Yesterday, 2:05 PM'], ['Menu emailed', 'Yesterday, 2:20 PM']] },
    { id: 4, name: 'Harvest Festival Booth', contact: 'Town Committee', email: 'festival@example.com', guests: 300, value: 4200, stage: 'Contacted', source: 'Referral', when: 'Mon', next: 'Site visit Saturday', touches: [['Referral logged', 'Mon, 10:00 AM'], ['Intro call', 'Mon, 3:30 PM']] },
    { id: 5, name: 'Graduation Party, Canton', contact: 'M. Chen', email: 'm.chen@example.com', guests: 55, value: 1875, stage: 'Quoted', source: 'Website form', when: 'Last week', next: 'Quote expires Friday', touches: [['Form received', 'Last Tue'], ['Quote sent', 'Last Wed'], ['Reminder scheduled', 'Friday']] },
    { id: 6, name: 'Seaway Clinic Staff Dinner', contact: 'D. Okafor', email: 'admin@example.com', guests: 35, value: 1290, stage: 'Quoted', source: 'Repeat customer', when: 'Last week', next: 'Confirm final count', touches: [['Request logged', 'Last Mon'], ['Quote sent', 'Last Tue']] },
    { id: 7, name: 'Lakeside Anniversary', contact: 'The Hartleys', email: 'hartley@example.com', guests: 48, value: 2100, stage: 'Booked', source: 'Website form', when: 'Booked', next: 'Final menu tasting', touches: [['Form received', '3 weeks ago'], ['Quote accepted', '2 weeks ago'], ['Deposit logged', '2 weeks ago']] },
    { id: 8, name: 'Fire Department Banquet', contact: 'Chief R. Bouchard', email: 'banquet@example.com', guests: 90, value: 3150, stage: 'Booked', source: 'Phone', when: 'Booked', next: 'Confirm hall setup time', touches: [['Call logged', 'Last month'], ['Quote accepted', '3 weeks ago']] }
  ];
  var stages = ['New', 'Contacted', 'Quoted', 'Booked'];

  var inventory = [
    { id: 1, name: 'Deck screws, 5 lb box', sku: 'HW-1042', stock: 64, cap: 80, reorder: 20, supplier: 'North Supply Co.', history: [80, 76, 71, 68, 64] },
    { id: 2, name: 'Wood stove pellets, 40 lb', sku: 'HW-2210', stock: 18, cap: 120, reorder: 30, supplier: 'Adirondack Fuels', history: [110, 88, 64, 40, 18] },
    { id: 3, name: 'Snow shovels', sku: 'HW-3305', stock: 9, cap: 60, reorder: 15, supplier: 'North Supply Co.', history: [55, 44, 31, 19, 9] },
    { id: 4, name: 'Pipe insulation, 6 ft', sku: 'HW-1187', stock: 112, cap: 140, reorder: 35, supplier: 'Seaway Wholesale', history: [132, 128, 121, 116, 112] },
    { id: 5, name: 'Work gloves, pairs', sku: 'HW-4090', stock: 27, cap: 90, reorder: 25, supplier: 'Seaway Wholesale', history: [84, 66, 51, 38, 27] },
    { id: 6, name: 'LED bulbs, 4 pack', sku: 'HW-5521', stock: 88, cap: 100, reorder: 24, supplier: 'North Supply Co.', history: [96, 94, 91, 90, 88] },
    { id: 7, name: 'Ice melt, 50 lb bag', sku: 'HW-2218', stock: 6, cap: 100, reorder: 25, supplier: 'Adirondack Fuels', history: [92, 70, 48, 25, 6] },
    { id: 8, name: 'Garden hose, 50 ft', sku: 'HW-6102', stock: 41, cap: 50, reorder: 12, supplier: 'Seaway Wholesale', history: [48, 46, 44, 42, 41] }
  ];
  var usage30 = [22, 25, 21, 28, 31, 29, 35, 33, 38, 36, 41, 39, 44, 47, 45, 50, 48, 53, 51, 56, 54, 59, 57, 62, 60, 65, 63, 68, 66, 71];

  var jobs = [
    { id: 1, title: 'Brake pads and rotors', vehicle: '2019 pickup, fleet unit 4', customer: 'Town Highway Dept.', day: 'Mon', status: 'Done', items: ['Front pads', 'Front rotors', 'Brake fluid check'], timeline: [['Booked', 'Last Fri'], ['Parts ordered', 'Last Fri'], ['Work completed', 'Mon, 11:40 AM'], ['Customer notified', 'Mon, 11:45 AM']] },
    { id: 2, title: 'Winter tire changeover', vehicle: '2021 SUV', customer: 'S. Tremblay', day: 'Tue', status: 'Done', items: ['Swap 4 tires', 'Torque check', 'Pressure set'], timeline: [['Booked', 'Last week'], ['Work completed', 'Tue, 9:20 AM']] },
    { id: 3, title: 'Alternator replacement', vehicle: '2017 sedan', customer: 'K. Murphy', day: 'Wed', status: 'In progress', items: ['Alternator', 'Serpentine belt', 'Battery test'], timeline: [['Booked', 'Mon'], ['Diagnosed', 'Wed, 8:15 AM'], ['Part on the way', 'Wed, 9:02 AM']] },
    { id: 4, title: 'State inspection', vehicle: '2020 wagon', customer: 'L. Gagnon', day: 'Thu', status: 'Booked', items: ['Inspection', 'Wiper blades'], timeline: [['Booked', 'Tue'], ['Reminder scheduled', 'Thu, 8:00 AM']] },
    { id: 5, title: 'Exhaust repair', vehicle: '2016 pickup', customer: 'Farm account, Route 11', day: 'Thu', status: 'Booked', items: ['Muffler', 'Tailpipe section', 'Hangers'], timeline: [['Booked', 'Wed'], ['Parts confirmed', 'Wed']] },
    { id: 6, title: 'Oil change and rotation', vehicle: '2022 crossover', customer: 'A. Nguyen', day: 'Fri', status: 'Booked', items: ['Full synthetic oil', 'Filter', 'Tire rotation'], timeline: [['Booked', 'Wed']] }
  ];
  var jobStatuses = ['Booked', 'In progress', 'Done'];

  var pulseDays = [
    { day: 'Mon', revenue: 1180, orders: 64 }, { day: 'Tue', revenue: 1245, orders: 69 },
    { day: 'Wed', revenue: 1310, orders: 72 }, { day: 'Thu', revenue: 1425, orders: 78 },
    { day: 'Fri', revenue: 1890, orders: 101 }, { day: 'Sat', revenue: 2240, orders: 118 },
    { day: 'Sun', revenue: 1560, orders: 84 }
  ];

  /* ---------- Helpers ---------- */
  function frame(code, title, sub, body, flow, flowLabel) {
    return '<div class="panel-head"><h3>' + title + '</h3><span class="demo-tag">DEMO DATA</span></div>' +
      '<p class="demo-sub">' + sub + '</p>' + body +
      '<div class="demo-foot"><button class="how-built" data-goto-flow="' + flow + '">' + flowLabel + '</button>' +
      '<span class="caption" style="margin:0">Built from a Google Form and a Google Sheet. Updates live.</span></div>';
  }
  function lineChart(values, labels, idPrefix, fmt) {
    var w = 720, h = 220, pad = 34;
    var max = Math.max.apply(null, values) * 1.15, min = Math.min.apply(null, values) * 0.8;
    var pts = values.map(function (v, i) {
      var x = pad + i * (w - pad * 2) / (values.length - 1);
      var y = h - pad - (v - min) / (max - min) * (h - pad * 2);
      return [x, y];
    });
    var line = pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    var circles = pts.map(function (p, i) {
      return '<circle class="chart-pt" data-chart-point="' + idPrefix + '-' + i + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="7" tabindex="0" role="button" aria-label="' + labels[i] + ': ' + fmt(values[i]) + '. Activate for records."><title>' + labels[i] + ': ' + fmt(values[i]) + '</title></circle>';
    }).join('');
    var texts = pts.map(function (p, i) {
      if (values.length > 10 && i % 5 !== 0 && i !== values.length - 1) return '';
      return '<text x="' + p[0].toFixed(1) + '" y="' + (h - 8) + '" fill="#8fb0c4" font-size="12" text-anchor="middle">' + labels[i] + '</text>';
    }).join('');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Line chart">' +
      '<polygon class="chart-area" points="' + pad + ',' + (h - pad) + ' ' + line + ' ' + (w - pad) + ',' + (h - pad) + '"/>' +
      '<polyline class="chart-line" points="' + line + '"/>' + circles + texts + '</svg>';
  }

  /* ---------- Lead Tracker ---------- */
  function leadStats() {
    var total = leads.reduce(function (a, l) { return a + l.value; }, 0);
    var booked = leads.filter(function (l) { return l.stage === 'Booked'; }).length;
    return { total: total, booked: booked, conv: Math.round(booked / leads.length * 100) };
  }
  function renderLeads() {
    var st = leadStats();
    var cols = stages.map(function (stage) {
      var cards = leads.filter(function (l) { return l.stage === stage; }).map(function (l) {
        var idx = stages.indexOf(stage);
        return '<article class="lead-card" draggable="true" data-lead="' + l.id + '" tabindex="0" role="button" aria-label="Lead ' + esc(l.name) + ', open detail">' +
          '<b>' + esc(l.name) + '</b><small>' + esc(l.contact) + ' · ' + l.guests + ' guests</small>' +
          '<span class="amt">' + money(l.value) + '</span><small>' + esc(l.source) + ' · ' + esc(l.when) + '</small>' +
          '<div class="lead-move">' +
          (idx > 0 ? '<button data-move="' + l.id + ':-1" aria-label="Move back">Back</button>' : '') +
          (idx < stages.length - 1 ? '<button data-move="' + l.id + ':1" aria-label="Move forward">Advance</button>' : '') +
          '</div></article>';
      }).join('');
      return '<div class="pipe-col" data-col="' + stage + '"><h4>' + stage + '<span>' +
        leads.filter(function (l) { return l.stage === stage; }).length + '</span></h4>' + (cards || '<p class="caption">No leads here.</p>') + '</div>';
    }).join('');
    var circ = 2 * Math.PI * 40;
    return frame('DEMO-01', 'Lead Tracker · Seaway Diner Catering',
      'Every catering inquiry in one pipeline. Drag a card, use Advance, or click a card for the full lead detail.',
      '<div class="stat-row">' +
      '<div class="stat"><b id="leadValue">' + money(st.total) + '</b><span>Pipeline value this month</span></div>' +
      '<div class="stat ring-wrap"><svg class="ring" viewBox="0 0 92 92" aria-hidden="true"><circle class="ring-bg" cx="46" cy="46" r="40"/><circle class="ring-fg" cx="46" cy="46" r="40" stroke-dasharray="' + circ + '" stroke-dashoffset="' + (circ * (1 - st.conv / 100)) + '"/></svg>' +
      '<span><b style="color:var(--gold);font-size:1.7rem">' + st.conv + '%</b><br>Booked conversion</span></div>' +
      '<div class="stat"><b id="leadCount">' + leads.length + '</b><span>Open and booked leads</span></div></div>' +
      '<div class="demo-tools"><button class="btn btn-ghost btn-small" id="addLead">Simulate a new inquiry</button></div>' +
      '<div class="pipeline">' + cols + '</div>',
      'flow-inquiry', 'How this is built: see the inquiry flow');
  }
  function registerLeadDrawers() {
    leads.forEach(function (l) {
      S.registerDrawer('lead-' + l.id, function () {
        return { kicker: 'Lead detail · Seaway Diner Catering', title: l.name, demo: true,
          html: '<dl class="kv"><dt>Contact</dt><dd>' + esc(l.contact) + '</dd><dt>Email</dt><dd>' + esc(l.email) + '</dd>' +
            '<dt>Guests</dt><dd>' + l.guests + '</dd><dt>Value</dt><dd><span class="gold-num">' + money(l.value) + '</span></dd>' +
            '<dt>Stage</dt><dd>' + l.stage + '</dd><dt>Source</dt><dd>' + esc(l.source) + '</dd><dt>Next step</dt><dd>' + esc(l.next) + '</dd></dl>' +
            '<h3>Timeline of touches</h3><ul class="timeline">' +
            l.touches.map(function (t) { return '<li><b>' + esc(t[0]) + '</b><small>' + esc(t[1]) + '</small></li>'; }).join('') + '</ul>' +
            '<button class="btn btn-gold btn-small" data-talk="Lead tracking">Talk about this</button>' };
      });
    });
  }

  /* ---------- Inventory ---------- */
  function stockState(item) {
    if (item.stock <= item.reorder / 2) return ['crit', 'Critical'];
    if (item.stock <= item.reorder) return ['low', 'Low'];
    return ['ok', 'In stock'];
  }
  function renderInventory(filter) {
    filter = (filter || '').toLowerCase();
    var rows = inventory.filter(function (i) { return !filter || i.name.toLowerCase().indexOf(filter) !== -1 || i.sku.toLowerCase().indexOf(filter) !== -1; })
      .map(function (i) {
        var st = stockState(i);
        var pct = Math.min(100, Math.round(i.stock / i.cap * 100));
        return '<button class="inv-row" data-item="' + i.id + '" aria-label="' + esc(i.name) + ', open item detail">' +
          '<span><b>' + esc(i.name) + '</b><small>' + i.sku + ' · ' + esc(i.supplier) + '</small></span>' +
          '<span class="stock-bar"><i class="' + st[0] + '" style="width:' + pct + '%"></i></span>' +
          '<span><b>' + i.stock + '</b> <small style="display:inline">in stock</small></span>' +
          '<span class="chip-status ' + st[0] + '">' + st[1] + '</span></button>';
      }).join('');
    var alerts = inventory.filter(function (i) { return stockState(i)[0] !== 'ok'; })
      .map(function (i) { return '<li><b style="color:var(--text)">' + esc(i.name) + '</b>: ' + i.stock + ' left, reorder point ' + i.reorder + '. Supplier: ' + esc(i.supplier) + '.</li>'; }).join('');
    var labels = usage30.map(function (_, i) { return 'Day ' + (i + 1); });
    return frame('DEMO-02', 'Inventory Monitor · Raquette Valley Hardware',
      'Stock bars turn amber, then red, before you run out. Search the shelves or click any item for its history.',
      '<div class="demo-tools"><input id="invSearch" type="search" placeholder="Search items or SKU" aria-label="Search inventory" value="' + esc(filter) + '">' +
      '<span class="caption" style="margin:0">' + inventory.filter(function (i) { return stockState(i)[0] !== 'ok'; }).length + ' items need attention</span></div>' +
      '<div id="invList">' + (rows || '<p class="caption">No items match that search.</p>') + '</div>' +
      '<div class="alert-feed"><h4>Reorder alerts <span class="demo-tag">DEMO DATA</span></h4><ul>' + alerts + '</ul></div>' +
      '<div class="chart-box"><h4>30-day usage, all items <span class="demo-tag">DEMO DATA</span></h4>' +
      lineChart(usage30, labels, 'usage', function (v) { return v + ' units'; }) +
      '<p class="caption">Click a point for that day\u2019s records.</p></div>',
      'flow-inventory', 'How this is built: see the inventory flow');
  }
  function registerItemDrawers() {
    inventory.forEach(function (i) {
      S.registerDrawer('item-' + i.id, function () {
        var st = stockState(i);
        return { kicker: 'Item detail · Raquette Valley Hardware', title: i.name, demo: true,
          html: '<dl class="kv"><dt>SKU</dt><dd>' + i.sku + '</dd><dt>In stock</dt><dd><span class="gold-num">' + i.stock + '</span> of ' + i.cap + '</dd>' +
            '<dt>Reorder point</dt><dd>' + i.reorder + '</dd><dt>Status</dt><dd>' + st[1] + '</dd><dt>Supplier</dt><dd>' + esc(i.supplier) + '</dd></dl>' +
            '<h3>Stock history</h3><div class="chart-box" style="margin:0">' +
            lineChart(i.history, ['4 wks ago', '3 wks', '2 wks', 'Last wk', 'Now'], 'hist-' + i.id, function (v) { return v + ' in stock'; }) + '</div>' +
            '<button class="btn btn-gold btn-small" data-reorder="' + i.id + '">Add to reorder list</button>' +
            '<div id="reorderNote"></div>' };
      });
    });
    usage30.forEach(function (v, idx) {
      S.registerDrawer('usage-' + idx, { kicker: 'Usage records', title: 'Day ' + (idx + 1) + ' usage', demo: true,
        html: '<p><span class="gold-num">' + v + ' units</span> moved across all tracked items.</p>' +
          '<ul><li>Fastest mover: wood stove pellets</li><li>Second: ice melt</li><li>Stock sheet updated automatically after each sale</li></ul>' +
          '<button class="btn btn-gold btn-small" data-talk="Inventory">Talk about this</button>' });
    });
  }

  /* ---------- Jobs ---------- */
  function renderJobs() {
    var done = jobs.filter(function (j) { return j.status === 'Done'; }).length;
    var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (d) {
      var n = jobs.filter(function (j) { return j.day === d; }).length;
      return '<button class="day-cell' + (d === 'Wed' ? ' today' : '') + '" data-day="' + d + '"><b>' + d + '</b><small>' + n + (n === 1 ? ' job' : ' jobs') + '</small></button>';
    }).join('');
    var cards = jobs.map(function (j) {
      return '<article class="job-card" data-job="' + j.id + '" tabindex="0" role="button" aria-label="Job ' + esc(j.title) + ', open detail">' +
        '<span><b>' + esc(j.title) + '</b><small>' + esc(j.vehicle) + ' · ' + esc(j.customer) + '</small><small>' + j.day + '</small></span>' +
        '<span class="job-actions"><span class="chip-status ' + (j.status === 'Done' ? 'ok' : j.status === 'In progress' ? 'low' : '') + '">' + j.status + '</span>' +
        (j.status !== 'Done' ? '<button data-advance-job="' + j.id + '">Advance</button>' : '') + '</span></article>';
    }).join('');
    return frame('DEMO-03', 'Job Board · Grasse River Auto',
      'The week at a glance. Click a job for detail, or advance its status and watch the count move.',
      '<div class="stat-row"><div class="stat"><b id="jobsDone">' + done + '</b><span>Jobs completed this week</span></div>' +
      '<div class="stat"><b>' + jobs.length + '</b><span>Jobs on the board</span></div>' +
      '<div class="stat"><b>' + jobs.filter(function (j) { return j.status === 'In progress'; }).length + '</b><span>In the bay now</span></div></div>' +
      '<div class="week-strip">' + days + '</div><div id="jobList">' + cards + '</div>',
      'flow-inquiry', 'How this is built: see the inquiry flow');
  }
  function registerJobDrawers() {
    jobs.forEach(function (j) {
      S.registerDrawer('job-' + j.id, function () {
        return { kicker: 'Job detail · Grasse River Auto', title: j.title, demo: true,
          html: '<dl class="kv"><dt>Vehicle</dt><dd>' + esc(j.vehicle) + '</dd><dt>Customer</dt><dd>' + esc(j.customer) + '</dd>' +
            '<dt>Day</dt><dd>' + j.day + '</dd><dt>Status</dt><dd>' + j.status + '</dd></dl>' +
            '<h3>Work items</h3><ul>' + j.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>' +
            '<h3>Status timeline</h3><ul class="timeline">' +
            j.timeline.map(function (t) { return '<li><b>' + esc(t[0]) + '</b><small>' + esc(t[1]) + '</small></li>'; }).join('') + '</ul>' +
            '<button class="btn btn-gold btn-small" data-talk="Dashboard">Talk about this</button>' };
      });
    });
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(function (d) {
      S.registerDrawer('day-' + d.toLowerCase(), function () {
        var dayJobs = jobs.filter(function (j) { return j.day === d; });
        return { kicker: 'Job board · Grasse River Auto', title: d + ' at the shop', demo: true,
          html: dayJobs.length ? '<ul>' + dayJobs.map(function (j) { return '<li><b style="color:var(--text)">' + esc(j.title) + '</b>, ' + esc(j.vehicle) + ' (' + j.status + ')</li>'; }).join('') + '</ul>'
            : '<p>No jobs booked this day. The board would flag the open bay time for walk-ins.</p>' };
      });
    });
  }

  /* ---------- Pulse ---------- */
  function renderPulse() {
    var revenue = pulseDays.reduce(function (a, d) { return a + d.revenue; }, 0);
    var orders = pulseDays.reduce(function (a, d) { return a + d.orders; }, 0);
    var avg = revenue / orders;
    var heat = '';
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 12; c++) {
        var v = Math.round(Math.abs(Math.sin(c * 0.55 + r)) * 4 * (c > 3 && c < 9 ? 1 : 0.45));
        heat += '<i class="h' + Math.min(4, v) + '" title="' + (7 + c) + ':00, ' + ['quiet', 'light', 'steady', 'busy', 'peak'][Math.min(4, v)] + '"></i>';
      }
    }
    return frame('DEMO-04', 'Business Pulse · North Country General Store',
      'The week in three numbers, a revenue chart, and the hours that matter. Click a tile or a chart point for the breakdown.',
      '<div class="stat-row">' +
      '<button class="stat" data-kpi="revenue"><b id="kpiRevenue">' + money(revenue) + '</b><span>Revenue this week</span></button>' +
      '<button class="stat" data-kpi="orders"><b id="kpiOrders">' + orders + '</b><span>Orders this week</span></button>' +
      '<button class="stat" data-kpi="ticket"><b id="kpiTicket">$' + avg.toFixed(2) + '</b><span>Average ticket</span></button></div>' +
      '<div class="chart-box"><h4>Revenue by day <span class="demo-tag">DEMO DATA</span></h4>' +
      lineChart(pulseDays.map(function (d) { return d.revenue; }), pulseDays.map(function (d) { return d.day; }), 'pulse', money) +
      '<p class="caption">Click a point for that day\u2019s records.</p></div>' +
      '<div class="chart-box"><h4>Busiest hours <span class="demo-tag">DEMO DATA</span></h4><div class="heat">' + heat + '</div>' +
      '<div class="heat-labels"><span>7 AM</span><span>Noon</span><span>6 PM</span></div></div>',
      'flow-receipt', 'How this is built: see the receipt flow');
  }
  function registerPulseDrawers() {
    var revenue = pulseDays.reduce(function (a, d) { return a + d.revenue; }, 0);
    var orders = pulseDays.reduce(function (a, d) { return a + d.orders; }, 0);
    S.registerDrawer('kpi-revenue', { kicker: 'Business Pulse breakdown', title: 'Revenue this week', demo: true,
      html: '<p><span class="gold-num">' + money(revenue) + '</span> across seven days.</p><h3>By day</h3><ul>' +
        pulseDays.map(function (d) { return '<li>' + d.day + ': ' + money(d.revenue) + '</li>'; }).join('') + '</ul>' +
        '<h3>By category</h3><ul><li>Grocery staples: 46%</li><li>Hardware and seasonal: 31%</li><li>Deli and coffee: 23%</li></ul>' +
        '<button class="btn btn-gold btn-small" data-talk="Dashboard">Talk about this</button>' });
    S.registerDrawer('kpi-orders', { kicker: 'Business Pulse breakdown', title: 'Orders this week', demo: true,
      html: '<p><span class="gold-num">' + orders + ' orders</span>, peaking Saturday.</p><ul>' +
        pulseDays.map(function (d) { return '<li>' + d.day + ': ' + d.orders + ' orders</li>'; }).join('') + '</ul>' +
        '<button class="btn btn-gold btn-small" data-talk="Dashboard">Talk about this</button>' });
    S.registerDrawer('kpi-ticket', { kicker: 'Business Pulse breakdown', title: 'Average ticket', demo: true,
      html: '<p><span class="gold-num">$' + (revenue / orders).toFixed(2) + '</span> per order this week.</p>' +
        '<p>Weekend tickets run higher, mostly seasonal and hardware items. The dashboard flags the mix so staffing and stock match the day.</p>' +
        '<button class="btn btn-gold btn-small" data-talk="Dashboard">Talk about this</button>' });
    pulseDays.forEach(function (d, i) {
      S.registerDrawer('pulse-' + i, { kicker: 'Daily records', title: d.day + ' at the store', demo: true,
        html: '<dl class="kv"><dt>Revenue</dt><dd><span class="gold-num">' + money(d.revenue) + '</span></dd><dt>Orders</dt><dd>' + d.orders + '</dd>' +
          '<dt>Avg ticket</dt><dd>$' + (d.revenue / d.orders).toFixed(2) + '</dd></dl>' +
          '<p>Records like these roll up from the sales sheet automatically. No end-of-day tally by hand.</p>' +
          '<button class="btn btn-gold btn-small" data-talk="Dashboard">Talk about this</button>' });
    });
  }

  /* ---------- Stage and tabs ---------- */
  var renderers = { leads: renderLeads, inventory: function () { return renderInventory(''); }, jobs: renderJobs, pulse: renderPulse };
  var counted = {};
  function showDemo(name) {
    document.querySelectorAll('.demo-tab').forEach(function (tab) {
      var active = tab.getAttribute('data-demo') === name;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    stage.innerHTML = '<div class="demo-frame" role="tabpanel" aria-label="' + name + ' demo">' + renderers[name]() + '</div>';
    bindDemo(name);
    if (!counted[name]) {
      counted[name] = true;
      /* Charts draw in once, first time the demo is shown */
      if (!S.reducedMotion && stage.querySelector('.chart-line')) {
        stage.querySelectorAll('.chart-line').forEach(function (line) {
          var len = 2400;
          line.style.strokeDasharray = len;
          line.style.strokeDashoffset = len;
          requestAnimationFrame(function () {
            line.style.transition = 'stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)';
            line.style.strokeDashoffset = '0';
            setTimeout(function () { line.style.strokeDasharray = 'none'; line.style.transition = ''; }, 1100);
          });
        });
      }
      if (name === 'leads') { var el = document.getElementById('leadValue'); if (el) S.countWhenVisible(el, leadStats().total, { prefix: '$' }); }
      if (name === 'pulse') {
        var rev = pulseDays.reduce(function (a, d) { return a + d.revenue; }, 0);
        var ord = pulseDays.reduce(function (a, d) { return a + d.orders; }, 0);
        var r = document.getElementById('kpiRevenue'), o = document.getElementById('kpiOrders'), t = document.getElementById('kpiTicket');
        if (r) S.countWhenVisible(r, rev, { prefix: '$' });
        if (o) S.countWhenVisible(o, ord, {});
        if (t) S.countWhenVisible(t, rev / ord, { prefix: '$', decimals: 2 });
      }
    }
  }
  var demoNames = ['leads', 'inventory', 'jobs', 'pulse'];
  function demoFromUrl() {
    try {
      var name = new URLSearchParams(location.search).get('demo');
      return demoNames.indexOf(name) !== -1 ? name : 'leads';
    } catch (e) { return 'leads'; }
  }
  document.querySelectorAll('.demo-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      var name = tab.getAttribute('data-demo');
      showDemo(name);
      var url = location.pathname + '?demo=' + name + '#demos';
      if (location.pathname + location.search + location.hash !== url) {
        history.pushState({ demo: name }, '', url);
      }
    });
  });
  window.addEventListener('popstate', function () { showDemo(demoFromUrl()); });
  S.activateDemo = showDemo;


  /* Targeted lead move: update only the card, column counts, and totals */
  function updateLeadTotals() {
    var st = leadStats();
    var v = document.getElementById('leadValue');
    if (v) v.textContent = money(st.total);
    var c = document.getElementById('leadCount');
    if (c) c.textContent = leads.length;
    var ring = document.querySelector('#leadConv .ring-fg');
    if (ring) {
      var circ = 2 * Math.PI * 40;
      ring.setAttribute('stroke-dashoffset', circ * (1 - st.conv / 100));
    }
    var convLabel = document.querySelector('#leadConv b');
    if (convLabel) convLabel.textContent = st.conv + '%';
    stages.forEach(function (stage) {
      var badge = stageEl().querySelector('[data-col-count="' + stage + '"]');
      if (badge) badge.textContent = leads.filter(function (l) { return l.stage === stage; }).length;
    });
  }
  function stageEl() { return stage; }
  function moveLead(lead, targetStage, focusSelector) {
    if (!lead || lead.stage === targetStage) return;
    lead.stage = targetStage;
    var card = stage.querySelector('[data-lead="' + lead.id + '"]');
    var col = stage.querySelector('[data-col="' + targetStage + '"]');
    if (!card || !col) { showDemo('leads'); return; }
    var empty = col.querySelector('.caption');
    if (empty) empty.remove();
    col.appendChild(card);
    /* refresh the card's move buttons for its new stage */
    var idx = stages.indexOf(targetStage);
    var moveBox = card.querySelector('.lead-move');
    if (moveBox) {
      moveBox.innerHTML =
        (idx > 0 ? '<button data-move="' + lead.id + ':-1" aria-label="Move back">Back</button>' : '') +
        (idx < stages.length - 1 ? '<button data-move="' + lead.id + ':1" aria-label="Move forward">Advance</button>' : '');
      bindMoveButtons(moveBox);
    }
    /* empty-column note for the source column */
    stage.querySelectorAll('.pipe-col').forEach(function (c) {
      if (!c.querySelector('[data-lead]') && !c.querySelector('.caption')) {
        var note = document.createElement('p');
        note.className = 'caption';
        note.textContent = 'No leads here.';
        c.appendChild(note);
      }
    });
    updateLeadTotals();
    var focusEl = focusSelector ? card.querySelector(focusSelector) : null;
    (focusEl || card).focus({ preventScroll: true });
  }
  function bindMoveButtons(scope) {
    scope.querySelectorAll('[data-move]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var parts = btn.getAttribute('data-move').split(':');
        var lead = leads.find(function (l) { return l.id === Number(parts[0]); });
        var idx = stages.indexOf(lead.stage) + Number(parts[1]);
        var target = stages[Math.max(0, Math.min(stages.length - 1, idx))];
        moveLead(lead, target, '[data-move="' + lead.id + ':' + parts[1] + '"]');
      });
    });
  }

  function bindDemo(name) {
    stage.querySelectorAll('[data-lead]').forEach(function (card) {
      card.addEventListener('click', function (e) {
        if (e.target.closest('[data-move]')) return;
        S.openDrawer('lead-' + card.getAttribute('data-lead'));
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') S.openDrawer('lead-' + card.getAttribute('data-lead'));
      });
      card.addEventListener('dragstart', function (e) {
        e.dataTransfer.setData('text/plain', card.getAttribute('data-lead'));
      });
    });
    bindMoveButtons(stage);
    stage.querySelectorAll('.pipe-col').forEach(function (col) {
      col.addEventListener('dragover', function (e) { e.preventDefault(); });
      col.addEventListener('drop', function (e) {
        e.preventDefault();
        var id = Number(e.dataTransfer.getData('text/plain'));
        var lead = leads.find(function (l) { return l.id === id; });
        if (lead) moveLead(lead, col.getAttribute('data-col'));
      });
    });
    var add = document.getElementById('addLead');
    if (add) add.addEventListener('click', function () {
      var samples = [
        { name: 'Book Club Dinner', contact: 'H. Laurent', guests: 14, value: 520 },
        { name: 'Office Holiday Lunch', contact: 'B. Singh', guests: 30, value: 1100 },
        { name: 'Family Reunion Picnic', contact: 'The Dubois Family', guests: 75, value: 2600 }
      ];
      var s = samples[leads.length % samples.length];
      var id = Math.max.apply(null, leads.map(function (l) { return l.id; })) + 1;
      leads.unshift({ id: id, name: s.name, contact: s.contact, email: 'inquiry@example.com', guests: s.guests, value: s.value,
        stage: 'New', source: 'Website form', when: 'Just now', next: 'Call to confirm details',
        touches: [['Form received', 'Just now'], ['Auto-reply sent', 'Just now'], ['Owner alerted', 'Just now']] });
      registerLeadDrawers();
      showDemo('leads');
    });
    var search = document.getElementById('invSearch');
    if (search) search.addEventListener('input', function () {
      var val = search.value;
      stage.querySelector('.demo-frame').innerHTML = renderInventory(val);
      bindDemo('inventory');
      var again = document.getElementById('invSearch');
      again.focus();
      again.setSelectionRange(val.length, val.length);
    });
    stage.querySelectorAll('[data-item]').forEach(function (row) {
      row.addEventListener('click', function () { S.openDrawer('item-' + row.getAttribute('data-item')); });
    });
    stage.querySelectorAll('[data-job]').forEach(function (card) {
      card.addEventListener('click', function (e) {
        if (e.target.closest('[data-advance-job]')) return;
        S.openDrawer('job-' + card.getAttribute('data-job'));
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') S.openDrawer('job-' + card.getAttribute('data-job'));
      });
    });
    stage.querySelectorAll('[data-advance-job]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var job = jobs.find(function (j) { return j.id === Number(btn.getAttribute('data-advance-job')); });
        var idx = jobStatuses.indexOf(job.status);
        if (idx < jobStatuses.length - 1) {
          job.status = jobStatuses[idx + 1];
          job.timeline.push([job.status === 'Done' ? 'Work completed' : 'Work started', 'Just now']);
        }
        showDemo('jobs');
      });
    });
    stage.querySelectorAll('[data-day]').forEach(function (cell) {
      cell.addEventListener('click', function () { S.openDrawer('day-' + cell.getAttribute('data-day').toLowerCase()); });
    });
    stage.querySelectorAll('[data-kpi]').forEach(function (tile) {
      tile.addEventListener('click', function () { S.openDrawer('kpi-' + tile.getAttribute('data-kpi')); });
    });
    stage.querySelectorAll('[data-chart-point]').forEach(function (pt) {
      pt.addEventListener('click', function () { S.openDrawer(pt.getAttribute('data-chart-point')); });
      pt.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); S.openDrawer(pt.getAttribute('data-chart-point')); }
      });
    });
  }

  /* Reorder confirmation inside item drawer */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-reorder]');
    if (!btn) return;
    var item = inventory.find(function (i) { return i.id === Number(btn.getAttribute('data-reorder')); });
    var note = document.getElementById('reorderNote');
    if (note && item) {
      note.innerHTML = '<div class="confirm-note">Added to the reorder list for ' + esc(item.supplier) +
        '. In a live build, the list goes out by email and the alert clears when stock arrives.</div>';
    }
    btn.disabled = true;
    btn.textContent = 'On the reorder list';
  });

  registerLeadDrawers();
  registerItemDrawers();
  registerJobDrawers();
  registerPulseDrawers();
  showDemo(demoFromUrl());
})();
