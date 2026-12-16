/* SLAIC Systems Revision 2 flows: packet diagrams and interactive network */
/* Sections: FLOWS / NETWORK */
(function () {
  'use strict';
  var stage = document.getElementById('flowStage');
  if (!stage) return;
  var S = window.SLAIC;
  var reduced = S.reducedMotion;
  var SVGNS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }

  var flows = [
    {
      id: 'flow-inquiry', code: 'FLOW-01', title: 'Customer inquiry',
      sub: 'A catering request travels from the website to your tracker, your inbox, and back to the customer.',
      viewBox: '0 0 1040 400',
      nodes: [
        { id: 'website', label: 'Website form', sub: 'customer fills it in', x: 20, y: 150, tool: 'Your website', does: 'The customer answers a few questions: name, date, guest count, what they need.', sees: 'Nothing yet. The request is already on its way.' },
        { id: 'gform', label: 'Google Form', sub: 'collects answers', x: 215, y: 150, tool: 'Google Forms', does: 'The form collects the answers in a consistent format, every time, day or night.', sees: 'A tidy record instead of a rambling email thread.' },
        { id: 'sheet', label: 'Google Sheet', sub: 'the record', x: 410, y: 150, tool: 'Google Sheets', does: 'Each answer becomes a row in your sheet. This is the single record everything else reads from.', sees: 'You can open and edit it like normal. Your data lives in your account.' },
        { id: 'auto', label: 'Automation', sub: 'routes it', x: 605, y: 150, tool: 'Automation rules', does: 'The automation reads the new row and routes it: alert you, update the tracker, reply to the customer.', sees: 'Three things happen at once, none of them by hand.' },
        { id: 'alert', label: 'Email alert', sub: 'to the owner', x: 820, y: 30, tool: 'Gmail', does: 'You get one clear email with the name, date, and guest count, plus a link to the tracker.', sees: 'The details you need to make the call, in one message.' },
        { id: 'tracker', label: 'Lead Tracker', sub: 'dashboard', x: 820, y: 150, tool: 'Custom dashboard', does: 'The lead appears in the pipeline under New, with its value and next step.', sees: 'Every inquiry accounted for, nothing sitting in an inbox.' },
        { id: 'reply', label: 'Auto-reply', sub: 'to the customer', x: 820, y: 270, tool: 'Gmail', does: 'The customer gets a friendly confirmation that their request arrived and when to expect a call.', sees: 'A customer who feels answered, even at 9 PM.' }
      ],
      lines: [
        ['website', 'gform', 'The form answers: name, date, guest count, and what they are planning.'],
        ['gform', 'sheet', 'One new row with every answer, timestamped.'],
        ['sheet', 'auto', 'The new row, which triggers the routing rules.'],
        ['auto', 'alert', 'A summary email: who, when, how many guests, and a tracker link.'],
        ['auto', 'tracker', 'The lead card: name, value, stage set to New.'],
        ['auto', 'reply', 'A confirmation message in your words, sent right away.']
      ],
      steps: [
        ['website', 'form received: catering request, 40 guests'],
        ['gform', 'answers collected and checked'],
        ['sheet', 'row written to the leads sheet'],
        ['auto', 'automation routing the lead'],
        ['alert', 'owner alerted by email'],
        ['tracker', 'lead card added under New'],
        ['reply', 'customer confirmation sent']
      ]
    },
    {
      id: 'flow-inventory', code: 'FLOW-02', title: 'Inventory',
      sub: 'A sale updates stock, the system checks levels, and low items land on the reorder list.',
      viewBox: '0 0 1040 300',
      nodes: [
        { id: 'sale', label: 'Sale logged', sub: 'at the register', x: 20, y: 105, tool: 'Point of sale or form', does: 'Each sale is recorded once, by the register or a quick form.', sees: 'Nothing extra to do at checkout.' },
        { id: 'stock', label: 'Sheet updates', sub: 'stock counts', x: 225, y: 105, tool: 'Google Sheets', does: 'The stock sheet subtracts what sold and keeps a running count for every item.', sees: 'Counts you can trust without a clipboard count.' },
        { id: 'check', label: 'Level check', sub: 'automation', x: 430, y: 105, tool: 'Automation rules', does: 'After each update, the system compares counts to your reorder points.', sees: 'Only the items that cross the line get your attention.' },
        { id: 'lowalert', label: 'Low-stock alert', sub: 'email or text', x: 635, y: 105, tool: 'Gmail or text', does: 'You get one message naming the item, the count left, and the supplier.', sees: 'A warning while there is still time to act.' },
        { id: 'reorder', label: 'Reorder list', sub: 'ready to send', x: 840, y: 105, tool: 'Sheet and email', does: 'Low items collect on a reorder list grouped by supplier, ready to send.', sees: 'Ordering becomes a review, not a scavenger hunt.' }
      ],
      lines: [
        ['sale', 'stock', 'What sold, how many, and when.'],
        ['stock', 'check', 'The new count for each item that changed.'],
        ['check', 'lowalert', 'Items at or under their reorder point.'],
        ['lowalert', 'reorder', 'The item, quantity needed, and supplier.']
      ],
      steps: [
        ['sale', 'sale logged: 2 bags ice melt'],
        ['stock', 'stock sheet updated: 6 left'],
        ['check', 'checking reorder points'],
        ['lowalert', 'low-stock alert sent'],
        ['reorder', 'added to reorder list']
      ]
    },
    {
      id: 'flow-receipt', code: 'FLOW-03', title: 'AI receipt reader',
      sub: 'A photo of a receipt becomes a filed expense and part of your monthly summary.',
      viewBox: '0 0 1040 300',
      nodes: [
        { id: 'photo', label: 'Receipt photo', sub: 'snap it', x: 20, y: 105, tool: 'Your phone', does: 'You snap a photo of the supplier receipt before it fades or gets lost.', sees: 'Ten seconds, done at the counter.' },
        { id: 'ai', label: 'AI reads it', sub: 'vendor, date, amount', x: 225, y: 105, tool: 'AI reader', does: 'The AI pulls out the vendor, date, total, and line items.', sees: 'No typing amounts off crumpled paper.' },
        { id: 'fields', label: 'Fields filled', sub: 'checked', x: 430, y: 105, tool: 'Automation rules', does: 'The fields are checked for sense: a real date, a plausible total, a known vendor.', sees: 'Anything odd gets flagged for your eyes.' },
        { id: 'expense', label: 'Expense sheet', sub: 'filed', x: 635, y: 105, tool: 'Google Sheets', does: 'The expense lands in your sheet with the photo attached for reference.', sees: 'Records your bookkeeper will thank you for.' },
        { id: 'summary', label: 'Monthly summary', sub: 'plain words', x: 840, y: 105, tool: 'Dashboard and email', does: 'At month end, spending by category is summarized in plain language.', sees: 'Where the money went, without a spreadsheet session.' }
      ],
      lines: [
        ['photo', 'ai', 'The receipt image.'],
        ['ai', 'fields', 'Vendor, date, amount, and line items as text.'],
        ['fields', 'expense', 'One clean expense row, with the photo linked.'],
        ['expense', 'summary', 'The month of expenses, grouped by category.']
      ],
      steps: [
        ['photo', 'receipt photo received'],
        ['ai', 'AI read vendor, date, and total'],
        ['fields', 'fields checked and filled'],
        ['expense', 'expense filed in the sheet'],
        ['summary', 'monthly summary updated']
      ]
    }
  ];

  var NW = 180, NH = 86;
  var flowState = {};

  flows.forEach(function (flow) {
    var panel = document.createElement('div');
    panel.className = 'flow-panel';
    panel.id = flow.id;
    panel.innerHTML =
      '<div class="panel-head"><h3>' + flow.title + '</h3><span class="demo-tag">DEMO DATA</span></div>' +
      '<p class="demo-sub">' + flow.sub + '</p>' +
      '<div class="flow-grid"><div class="flow-svg-wrap"></div>' +
      '<div><div class="flow-log" aria-live="polite"></div>' +
      '<button class="btn btn-gold btn-small" data-send-packet="' + flow.id + '" style="margin-top:14px">Send test packet</button></div></div>';
    stage.appendChild(panel);

    var svg = el('svg', { viewBox: flow.viewBox, 'class': 'flow-svg', role: 'img', 'aria-label': flow.title + ' flow diagram' });
    panel.querySelector('.flow-svg-wrap').appendChild(svg);
    var byId = {};
    flow.nodes.forEach(function (n) { byId[n.id] = n; });

    var lineEls = {};
    flow.lines.forEach(function (line, i) {
      var a = byId[line[0]], b = byId[line[1]];
      var x1 = a.x + NW, y1 = a.y + NH / 2, x2 = b.x, y2 = b.y + NH / 2;
      var mid = (x1 + x2) / 2;
      var d = 'M' + x1 + ' ' + y1 + ' C ' + mid + ' ' + y1 + ', ' + mid + ' ' + y2 + ', ' + x2 + ' ' + y2;
      var path = el('path', { d: d, 'class': 'flow-line' });
      var hit = el('path', { d: d, 'class': 'flow-line-hit', tabindex: '0', role: 'button', 'aria-label': 'What travels from ' + a.label + ' to ' + b.label });
      svg.appendChild(path);
      svg.appendChild(hit);
      lineEls[line[0] + '>' + line[1]] = path;
      var drawerId = flow.id + '-line-' + i;
      S.registerDrawer(drawerId, {
        kicker: flow.title + ' flow', title: a.label + ' to ' + b.label, demo: true,
        html: '<h3>What travels along this line</h3><p>' + line[2] + '</p>' +
          '<p>It moves on its own, seconds after the step before it. No copying, no retyping.</p>' +
          '<button class="btn btn-gold btn-small" data-talk="Automation">Talk about this</button>'
      });
      hit.addEventListener('click', function () { S.openDrawer(drawerId); });
      hit.addEventListener('keydown', function (e) { if (e.key === 'Enter') S.openDrawer(drawerId); });
    });

    var nodeEls = {};
    flow.nodes.forEach(function (n) {
      var g = el('g', { 'class': 'flow-node', tabindex: '0', role: 'button', 'aria-label': n.label + ': open explainer' });
      g.appendChild(el('rect', { x: n.x, y: n.y, width: NW, height: NH, rx: 14 }));
      var t1 = el('text', { x: n.x + NW / 2, y: n.y + 34 }); t1.textContent = n.label;
      var t2 = el('text', { x: n.x + NW / 2, y: n.y + 55, 'class': 'node-sub' }); t2.textContent = n.sub;
      var t3 = el('text', { x: n.x + NW / 2, y: n.y + 74, 'class': 'node-count' }); t3.textContent = '';
      g.appendChild(t1); g.appendChild(t2); g.appendChild(t3);
      svg.appendChild(g);
      nodeEls[n.id] = { g: g, count: t3, n: 0 };
      var drawerId = flow.id + '-' + n.id;
      S.registerDrawer(drawerId, {
        kicker: flow.title + ' flow', title: n.label, demo: true,
        html: '<h3>What this step does</h3><p>' + n.does + '</p>' +
          '<dl class="kv"><dt>Tool</dt><dd>' + n.tool + '</dd></dl>' +
          '<h3>What you see</h3><p>' + n.sees + '</p>' +
          '<button class="btn btn-gold btn-small" data-talk="Automation">Talk about this</button>'
      });
      g.addEventListener('click', function () { S.openDrawer(drawerId); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter') S.openDrawer(drawerId); });
    });

    var packet = el('circle', { r: 7, 'class': 'packet', opacity: 0 });
    svg.appendChild(packet);

    flowState[flow.id] = {
      flow: flow, panel: panel, svg: svg, packet: packet,
      nodeEls: nodeEls, lineEls: lineEls,
      log: panel.querySelector('.flow-log'),
      running: false, inView: false, timer: null
    };
  });

  function logLine(state, text) {
    var time = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(new Date());
    var p = document.createElement('p');
    p.className = 'log-new';
    p.textContent = '> ' + time + ' ' + text;
    state.log.querySelectorAll('.log-new').forEach(function (n) { n.classList.remove('log-new'); });
    state.log.appendChild(p);
    while (state.log.children.length > 6) state.log.removeChild(state.log.firstChild);
  }

  function animateAlong(state, path, done) {
    if (reduced || !path) { done(); return; }
    var len = path.getTotalLength();
    var start = null, dur = 140; /* whole route lands in roughly 800ms */
    state.packet.setAttribute('opacity', '1');
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var pt = path.getPointAtLength(len * p);
      state.packet.setAttribute('cx', pt.x);
      state.packet.setAttribute('cy', pt.y);
      if (p < 1) requestAnimationFrame(step);
      else { state.packet.setAttribute('opacity', '0'); done(); }
    }
    requestAnimationFrame(step);
  }

  function runFlow(id, loop) {
    var state = flowState[id];
    if (!state || state.running) return;
    state.running = true;
    var steps = state.flow.steps;
    var i = 0;
    function next() {
      if (i >= steps.length) {
        state.running = false;
        if (loop && state.inView && !document.hidden) {
          state.timer = setTimeout(function () { runFlow(id, true); }, 3500);
        }
        return;
      }
      var nodeId = steps[i][0];
      var finish = function () {
        var ne = state.nodeEls[nodeId];
        ne.n += 1;
        ne.count.textContent = ne.n + (ne.n === 1 ? ' packet' : ' packets');
        ne.g.classList.add('flash');
        setTimeout(function () { ne.g.classList.remove('flash'); }, 500);
        logLine(state, steps[i][1]);
        i += 1;
        setTimeout(next, reduced ? 60 : 30);
      };
      if (i === 0) { finish(); return; }
      var prev = steps[i - 1][0];
      var path = state.lineEls[prev + '>' + nodeId];
      if (!path) {
        /* branch step: travel from the routing node */
        var branchFrom = state.flow.lines.filter(function (l) { return l[1] === nodeId; })[0];
        path = branchFrom ? state.lineEls[branchFrom[0] + '>' + nodeId] : null;
      }
      animateAlong(state, path, finish);
    }
    next();
  }

  document.querySelectorAll('[data-send-packet]').forEach(function (btn) {
    btn.addEventListener('click', function () { runFlow(btn.getAttribute('data-send-packet'), false); });
  });

  /* Packets only while a flow is in view */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var state = flowState[en.target.id];
        if (!state) return;
        state.inView = en.isIntersecting;
        if (en.isIntersecting && !reduced && !en.target.dataset.packetDone) { en.target.dataset.packetDone = '1'; runFlow(en.target.id, false); }
        if (!en.isIntersecting && state.timer) { clearTimeout(state.timer); state.timer = null; }
      });
    }, { threshold: 0.35 });
    Object.keys(flowState).forEach(function (id) { io.observe(flowState[id].panel); });
  }

  S.gotoFlow = function (id) {
    var state = flowState[id];
    if (!state) return;
    state.panel.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    state.panel.classList.add('highlight');
    setTimeout(function () { state.panel.classList.remove('highlight'); }, 2600);
    setTimeout(function () { runFlow(id, false); }, reduced ? 0 : 500);
  };

  /* ---------- Network view ---------- */
  var canvas = document.getElementById('networkCanvas');
  var buttonsBox = document.getElementById('networkButtons');
  if (!canvas) return;
  var tools = [
    { id: 'net-forms', label: 'Google Forms', x: 0.10, y: 0.30, what: 'Collects requests and answers in a consistent format.', demos: 'Lead Tracker', topic: 'Lead tracking' },
    { id: 'net-sheets', label: 'Google Sheets', x: 0.30, y: 0.62, what: 'Where your records live. You can open and edit them like normal.', demos: 'Lead Tracker, Inventory Monitor', topic: 'Dashboard' },
    { id: 'net-gmail', label: 'Gmail', x: 0.12, y: 0.78, what: 'Sends alerts to you and confirmations to customers.', demos: 'Lead Tracker', topic: 'Automation' },
    { id: 'net-calendar', label: 'Calendar', x: 0.34, y: 0.20, what: 'Holds bookings and schedules, and sends reminders.', demos: 'Job Board', topic: 'Dashboard' },
    { id: 'net-drive', label: 'Drive', x: 0.55, y: 0.82, what: 'Stores receipt photos, documents, and files, linked to your records.', demos: 'Business Pulse', topic: 'Automation' },
    { id: 'net-dashboards', label: 'Dashboards', x: 0.58, y: 0.42, what: 'One screen showing what matters today, built for your business.', demos: 'All four demos', topic: 'Dashboard' },
    { id: 'net-alerts', label: 'Text alerts', x: 0.82, y: 0.72, what: 'Short messages when something needs you, silence otherwise.', demos: 'Inventory Monitor', topic: 'Automation' },
    { id: 'net-ai', label: 'AI tools', x: 0.84, y: 0.24, what: 'Reads receipts, sorts requests, and summarizes your week.', demos: 'Business Pulse', topic: 'Automation' }
  ];
  var edges = [
    ['net-forms', 'net-sheets'], ['net-sheets', 'net-dashboards'], ['net-sheets', 'net-gmail'],
    ['net-calendar', 'net-dashboards'], ['net-drive', 'net-ai'], ['net-ai', 'net-sheets'],
    ['net-dashboards', 'net-alerts'], ['net-gmail', 'net-alerts'], ['net-forms', 'net-gmail'],
    ['net-calendar', 'net-gmail'], ['net-ai', 'net-dashboards']
  ];
  var byTool = {};
  tools.forEach(function (t) { byTool[t.id] = t; });
  function neighbors(id) {
    var set = {};
    edges.forEach(function (e) {
      if (e[0] === id) set[e[1]] = true;
      if (e[1] === id) set[e[0]] = true;
    });
    return set;
  }
  tools.forEach(function (t) {
    var near = Object.keys(neighbors(t.id)).map(function (id) { return byTool[id].label; });
    S.registerDrawer(t.id, {
      kicker: 'Network view', title: t.label, demo: true,
      html: '<h3>What it is</h3><p>' + t.what + '</p>' +
        '<h3>Connects to</h3><ul>' + near.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul>' +
        '<dl class="kv"><dt>Used in</dt><dd>' + t.demos + '</dd></dl>' +
        '<button class="btn btn-gold btn-small" data-talk="' + t.topic + '">Talk about this</button>'
    });
    var b = document.createElement('button');
    b.textContent = t.label;
    b.setAttribute('data-drawer', t.id);
    b.addEventListener('mouseenter', function () { hoverId = t.id; drawNetwork(); });
    b.addEventListener('mouseleave', function () { hoverId = null; drawNetwork(); });
    b.addEventListener('focus', function () { hoverId = t.id; drawNetwork(); });
    b.addEventListener('blur', function () { hoverId = null; drawNetwork(); });
    buttonsBox.appendChild(b);
  });

  var hoverId = null;
  function drawNetwork() {
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var W = rect.width, H = rect.height;
    ctx.clearRect(0, 0, W, H);
    var near = hoverId ? neighbors(hoverId) : null;
    edges.forEach(function (e) {
      var a = byTool[e[0]], b = byTool[e[1]];
      var active = !hoverId || e[0] === hoverId || e[1] === hoverId;
      ctx.beginPath();
      ctx.moveTo(a.x * W, a.y * H);
      ctx.lineTo(b.x * W, b.y * H);
      ctx.strokeStyle = active && hoverId ? 'rgba(255,200,87,.75)' : 'rgba(90,200,255,' + (active ? 0.4 : 0.08) + ')';
      ctx.lineWidth = active && hoverId ? 2.2 : 1.4;
      ctx.stroke();
    });
    tools.forEach(function (t) {
      var active = !hoverId || t.id === hoverId || near[t.id];
      var x = t.x * W, y = t.y * H;
      ctx.beginPath();
      ctx.arc(x, y, t.id === hoverId ? 15 : 11, 0, Math.PI * 2);
      ctx.fillStyle = t.id === hoverId ? '#ffc857' : 'rgba(60,212,255,' + (active ? 0.9 : 0.25) + ')';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, t.id === hoverId ? 24 : 19, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(90,200,255,' + (active ? 0.4 : 0.1) + ')';
      ctx.stroke();
      ctx.fillStyle = active ? '#e6f6ff' : 'rgba(143,176,196,.55)';
      ctx.font = '600 13px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(t.label, x, y + 38);
    });
  }
  function toolAt(evt) {
    var rect = canvas.getBoundingClientRect();
    var x = (evt.clientX - rect.left) / rect.width;
    var y = (evt.clientY - rect.top) / rect.height;
    var best = null, bestD = 0.09;
    tools.forEach(function (t) {
      var d = Math.hypot(t.x - x, (t.y - y) * (rect.height / rect.width));
      if (d < bestD) { bestD = d; best = t; }
    });
    return best;
  }
  canvas.addEventListener('pointermove', function (e) {
    var t = toolAt(e);
    var id = t ? t.id : null;
    if (id !== hoverId) { hoverId = id; drawNetwork(); }
    canvas.style.cursor = t ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerleave', function () { hoverId = null; drawNetwork(); });
  canvas.addEventListener('click', function (e) {
    var t = toolAt(e);
    if (t) S.openDrawer(t.id);
  });
  window.addEventListener('resize', drawNetwork);
  drawNetwork();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { if (en[0].isIntersecting) drawNetwork(); }).observe(canvas);
  }
})();
