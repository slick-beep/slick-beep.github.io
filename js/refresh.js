/* SLAIC refresh preview: disclosure, selectors, settle motion, nav state */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* County disclosure: open for #county-data links, on load and on hash change */
  var details = document.getElementById('countyDetails');
  function syncCounty() {
    if (details && location.hash === '#county-data') details.open = true;
  }
  syncCounty();
  window.addEventListener('hashchange', syncCounty);
  document.querySelectorAll('a[href="#county-data"]').forEach(function (a) {
    a.addEventListener('click', function () { if (details) details.open = true; });
  });

  /* Flow selector: one workflow at a time */
  var flowButtons = document.querySelectorAll('[data-flow-select]');
  function selectFlow(id) {
    flowButtons.forEach(function (b) {
      var on = b.getAttribute('data-flow-select') === id;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    document.querySelectorAll('.flow-panel').forEach(function (panel) {
      panel.hidden = panel.id !== id;
    });
  }
  flowButtons.forEach(function (b) {
    b.addEventListener('click', function () { selectFlow(b.getAttribute('data-flow-select')); });
  });
  selectFlow('flow-inquiry');
  /* Deep links that open specific flows select first, then run original behavior */
  if (window.SLAIC && window.SLAIC.gotoFlow) {
    var originalGoto = window.SLAIC.gotoFlow;
    window.SLAIC.gotoFlow = function (id) { selectFlow(id); originalGoto(id); };
  }
  if (location.hash.indexOf('#flow-') === 0) selectFlow(location.hash.slice(1));

  /* Network view on demand */
  var toggle = document.getElementById('networkToggle');
  var network = document.getElementById('network');
  if (toggle && network) {
    toggle.addEventListener('click', function () {
      var open = network.hidden;
      network.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.innerHTML = open ? 'Hide the network view <span aria-hidden="true">↑</span>' : 'Show the network view <span aria-hidden="true">↓</span>';
      if (open) window.dispatchEvent(new Event('resize'));
    });
  }

  /* Process selector */
  var steps = document.querySelectorAll('.process-step');
  var pTitle = document.getElementById('processTitle');
  var pText = document.getElementById('processText');
  var pMore = document.getElementById('processMore');
  steps.forEach(function (step) {
    step.addEventListener('click', function () {
      steps.forEach(function (s) {
        var on = s === step;
        s.classList.toggle('active', on);
        s.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      if (pTitle) pTitle.textContent = step.getAttribute('data-process-title');
      if (pText) pText.textContent = step.getAttribute('data-process-text');
      if (pMore) pMore.setAttribute('data-drawer', step.getAttribute('data-process-drawer'));
    });
  });

  /* Illustration settle + featured chart draw, once, text readable immediately */
  var settleEls = document.querySelectorAll('.settle');
  if (reduced || !('IntersectionObserver' in window)) {
    settleEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.25 });
    settleEls.forEach(function (el) { io.observe(el); });
  }

  /* Active nav underline */
  var navLinks = {};
  document.querySelectorAll('.topbar nav a[href^="#"]').forEach(function (a) {
    navLinks[a.getAttribute('href').slice(1)] = a;
  });
  if ('IntersectionObserver' in window) {
    var navIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.keys(navLinks).forEach(function (id) {
          navLinks[id].classList.toggle('nav-active', id === en.target.id);
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(navLinks).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) navIo.observe(sec);
    });
  }
})();

/* v2: dashboard hero animation + parallax */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Dashboard hero: count-ups, chart draw, gentle state cycle */
  var dash = document.querySelector('.dash-visual');
  if (dash) {
    var counts = dash.querySelectorAll('.dash-count');
    var alertCard = dash.querySelector('.dash-alert');
    var status = dash.querySelector('[data-status]');
    var revenue = dash.querySelector('.dash-count');
    var started = false, timer = null, step = 0;
    function fmt(n, prefix) { return (prefix || '') + Math.round(n).toLocaleString('en-US'); }
    function countUp() {
      counts.forEach(function (el) {
        var target = parseFloat(el.getAttribute('data-count')), prefix = el.getAttribute('data-prefix') || '';
        if (reduced) { el.textContent = fmt(target, prefix); return; }
        var t0 = performance.now();
        (function tick(now) {
          var p = Math.min(1, (now - t0) / 1100), e = 1 - Math.pow(1 - p, 3);
          el.textContent = fmt(target * e, prefix);
          if (p < 1) requestAnimationFrame(tick);
        })(t0);
      });
    }
    function cycle() {
      step++;
      if (alertCard) alertCard.classList.toggle('show', step % 3 !== 0);
      if (status) {
        var advanced = step % 2 === 0;
        status.textContent = advanced ? 'Approved' : 'Quoted';
        status.classList.toggle('advanced', advanced);
      }
      if (revenue) revenue.textContent = fmt(10850 + (step % 4) * 140, '$');
    }
    function start() {
      if (started) return; started = true;
      dash.classList.add('in'); countUp();
      if (alertCard) alertCard.classList.add('show');
      if (!reduced) timer = setInterval(function () { if (!document.hidden) cycle(); }, 3400);
    }
    if ('IntersectionObserver' in window) {
      var dio = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting) start();
          else if (timer) { /* keep timer, cycle skips when hidden; pause work offscreen */ }
        });
      }, { threshold: 0.2 });
      dio.observe(dash);
      var visIo = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (!en.isIntersecting && timer) { clearInterval(timer); timer = null; }
          else if (en.isIntersecting && started && !reduced && !timer) {
            timer = setInterval(function () { if (!document.hidden) cycle(); }, 3400);
          }
        });
      }, { threshold: 0.05 });
      visIo.observe(dash);
    } else start();
  }

  /* Parallax: visuals and washes only, text stays stable */
  if (reduced) return;
  document.querySelectorAll('.refresh-section, .county-data, .map-section, .blog-main').forEach(function (sec) {
    var wash = document.createElement('div');
    wash.className = 'parallax-wash'; wash.setAttribute('aria-hidden', 'true');
    wash.setAttribute('data-parallax', '0.055');
    sec.insertBefore(wash, sec.firstChild);
  });
  document.querySelectorAll('.story-art svg, .why-map, .article-figure svg').forEach(function (el) {
    if (!el.hasAttribute('data-parallax')) el.setAttribute('data-parallax', '0.045');
    el.setAttribute('data-parallax-scale', '1.07');
  });
  document.querySelectorAll('.story-thumb svg').forEach(function (el) {
    el.setAttribute('data-parallax', '0.035'); el.setAttribute('data-parallax-scale', '1.1');
  });
  var layers = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  if (!layers.length) return;
  var visible = new Set(), ticking = false;
  function apply() {
    ticking = false;
    var vh = window.innerHeight, factor = window.innerWidth < 700 ? 0.4 : 1;
    visible.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      var offset = (r.top + r.height / 2 - vh / 2) * parseFloat(el.getAttribute('data-parallax')) * factor;
      offset = Math.max(-28, Math.min(28, offset));
      var scale = el.getAttribute('data-parallax-scale');
      el.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)' + (scale ? ' scale(' + scale + ')' : '');
    });
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(apply); } }
  if ('IntersectionObserver' in window) {
    var pio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) visible.add(en.target); else visible.delete(en.target);
      });
      request();
    }, { rootMargin: '12% 0px' });
    layers.forEach(function (el) { pio.observe(el); });
  } else layers.forEach(function (el) { visible.add(el); });
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  request();
})();
