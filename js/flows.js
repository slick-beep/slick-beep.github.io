/* SLAIC Systems flows: animated node diagrams and network graph */
/* Section: FLOWS */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var flowLogs = {
    inquiry: [
      'form received: catering request, 40 guests',
      'sheet row written: new lead',
      'automation: routing lead',
      'email alert sent to owner',
      'lead tracker updated',
      'auto-reply sent to customer'
    ],
    inventory: [
      'sale logged: 2 bags ice melt',
      'sheet updated: stock 13 to 11',
      'levels checked against reorder point',
      'low-stock alert sent',
      'reorder list updated'
    ],
    receipt: [
      'receipt photo received',
      'AI reading vendor, date, amount',
      'fields filled and ready to check',
      'expense sheet row added',
      'monthly summary refreshed'
    ]
  };

  function timeStamp() {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit'
      }).format(new Date());
    } catch (e) {
      return new Date().toLocaleTimeString();
    }
  }

  $$('.flow').forEach(function (flow) {
    var name = flow.getAttribute('data-flow');
    var nodes = $$('.flow-node', flow);
    var packet = $('.packet', flow);
    var stage = $('.flow-stage', flow);
    var log = $('.flow-log', flow);
    var tip = $('.flow-tip', flow);
    var button = $('.send-packet', flow);
    var logs = flowLogs[name] || [];
    var running = false;
    var inView = false;
    var loopTimer = null;

    nodes.forEach(function (node) {
      var show = function () { if (tip) tip.textContent = node.getAttribute('data-tip'); };
      node.addEventListener('mouseenter', show);
      node.addEventListener('focus', show);
      node.addEventListener('click', show);
    });

    function pushLog(i) {
      if (!log || !logs[i]) return;
      var li = document.createElement('li');
      li.textContent = '> ' + timeStamp() + ' ' + logs[i];
      log.appendChild(li);
      while (log.children.length > 4) log.removeChild(log.firstChild);
    }
    function nodeCenter(node) {
      var sr = stage.getBoundingClientRect();
      var nr = node.getBoundingClientRect();
      return {
        x: nr.left - sr.left + nr.width / 2,
        y: nr.top - sr.top + nr.height / 2
      };
    }
    function flash(node, i) {
      node.classList.add('flash');
      window.setTimeout(function () { node.classList.remove('flash'); }, 650);
      var counter = $('.node-count', node);
      if (counter) counter.textContent = String(Number(counter.textContent || 0) + 1);
      pushLog(i);
    }
    function movePacket(from, to, duration, done) {
      if (reduced || !packet) { done(); return; }
      var a = nodeCenter(from);
      var b = nodeCenter(to);
      packet.style.opacity = '1';
      var start = null;
      var step = function (t) {
        if (!start) start = t;
        var p = Math.min(1, (t - start) / duration);
        var eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        packet.style.left = (a.x + (b.x - a.x) * eased) + 'px';
        packet.style.top = (a.y + (b.y - a.y) * eased) + 'px';
        if (p < 1) window.requestAnimationFrame(step);
        else done();
      };
      window.requestAnimationFrame(step);
    }
    function runFlow() {
      if (running || !nodes.length) return;
      running = true;
      if (button) button.disabled = true;
      var i = 0;
      var advance = function () {
        flash(nodes[i], i);
        if (i >= nodes.length - 1) {
          if (packet) packet.style.opacity = '0';
          running = false;
          if (button) button.disabled = false;
          scheduleLoop();
          return;
        }
        var current = nodes[i];
        var next = nodes[i + 1];
        i += 1;
        window.setTimeout(function () {
          movePacket(current, next, 620, advance);
        }, reduced ? 60 : 340);
      };
      if (packet && !reduced) {
        var c = nodeCenter(nodes[0]);
        packet.style.left = c.x + 'px';
        packet.style.top = c.y + 'px';
        packet.style.opacity = '1';
      }
      advance();
    }
    function scheduleLoop() {
      if (reduced) return;
      window.clearTimeout(loopTimer);
      loopTimer = window.setTimeout(function () {
        if (inView && !document.hidden) runFlow();
        else scheduleLoop();
      }, 3600);
    }
    if (button) button.addEventListener('click', runFlow);

    if (reduced) {
      nodes.forEach(function (node, i) {
        var counter = $('.node-count', node);
        if (counter) counter.textContent = '1';
        pushLog(i);
      });
    } else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView) runFlow();
      }, { threshold: 0.3 }).observe(flow);
    } else {
      inView = true;
      runFlow();
    }
  });

  /* ================= NETWORK GRAPH ================= */
  var canvas = document.getElementById('networkCanvas');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var labels = ['Google Forms', 'Sheets', 'Gmail', 'Calendar', 'Drive', 'Dashboards', 'Text alerts', 'AI', 'SLAIC'];
  var nodes = labels.map(function (label, i) {
    var center = label === 'SLAIC';
    var a = (i / (labels.length - 1)) * Math.PI * 2;
    return {
      label: label,
      center: center,
      fx: center ? 0.5 : 0.5 + Math.cos(a) * 0.38,
      fy: center ? 0.5 : 0.5 + Math.sin(a) * 0.36,
      phase: i * 1.37,
      r: center ? 30 : 19,
      pulse: Math.random()
    };
  });
  var links = [];
  nodes.forEach(function (node, i) {
    if (!node.center) links.push([i, nodes.length - 1]);
    links.push([i, (i + 1) % (nodes.length - 1)]);
    if (i % 2 === 0 && !node.center) links.push([i, (i + 3) % (nodes.length - 1)]);
  });
  var netVisible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      netVisible = entries[0].isIntersecting;
    }, { threshold: 0.05 }).observe(canvas);
  }
  function drawNetwork(t) {
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(280, rect.width);
    var h = Math.max(240, rect.height);
    if (canvas.width !== Math.round(w * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    var time = reduced ? 0 : t / 1000;
    nodes.forEach(function (node) {
      var drift = reduced ? 0 : 9;
      node.x = node.fx * w + Math.sin(time * 0.55 + node.phase) * drift;
      node.y = node.fy * h + Math.cos(time * 0.48 + node.phase * 1.3) * drift;
    });
    links.forEach(function (link, i) {
      var a = nodes[link[0]];
      var b = nodes[link[1]];
      if (!a || !b) return;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = 'rgba(60,212,255,.24)';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 7]);
      ctx.lineDashOffset = reduced ? 0 : -(t / 50 + i * 3) % 12;
      ctx.stroke();
      ctx.setLineDash([]);
      if (!reduced) {
        var f = ((t / 2600) + i * 0.17) % 1;
        ctx.beginPath();
        ctx.arc(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,200,87,.9)';
        ctx.shadowColor = '#ffc857';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    });
    nodes.forEach(function (node) {
      var pulse = reduced ? 0 : (Math.sin(time * 2 + node.phase) + 1) / 2;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.r + 8 + pulse * 5, 0, Math.PI * 2);
      ctx.fillStyle = node.center ? 'rgba(255,200,87,.13)' : 'rgba(60,212,255,.10)';
      ctx.fill();
      ctx.beginPath();
      for (var s = 0; s < 6; s += 1) {
        var a = (s / 6) * Math.PI * 2 + Math.PI / 6;
        var px = node.x + Math.cos(a) * node.r;
        var py = node.y + Math.sin(a) * node.r;
        if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = node.center ? 'rgba(255,200,87,.22)' : 'rgba(8,24,40,.92)';
      ctx.fill();
      ctx.strokeStyle = node.center ? '#ffc857' : '#3cd4ff';
      ctx.lineWidth = node.center ? 2 : 1.4;
      ctx.shadowColor = node.center ? 'rgba(255,200,87,.8)' : 'rgba(60,212,255,.7)';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = node.center ? '#ffe1a1' : '#e6f6ff';
      ctx.font = (node.center ? '700 12px' : '600 10.5px') + ' "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (node.center) {
        ctx.fillText(node.label, node.x, node.y);
      } else {
        ctx.fillText(node.label, node.x, node.y + node.r + 14);
      }
    });
    if (!reduced) {
      if (netVisible && !document.hidden) window.requestAnimationFrame(drawNetwork);
      else window.setTimeout(function () { window.requestAnimationFrame(drawNetwork); }, 400);
    }
  }
  window.requestAnimationFrame(drawNetwork);
  window.addEventListener('resize', function () { drawNetwork(performance.now()); });
})();
