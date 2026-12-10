/* SLAIC Systems Revision 2 orb: calm sphere, one ring, clickable node labels */
/* Section: HERO ORB */
(function () {
  'use strict';
  var wrap = document.getElementById('orbWrap');
  var canvas = document.getElementById('orbCanvas');
  var labelsBox = document.getElementById('nodeLabels');
  if (!wrap || !canvas) return;
  var reduced = window.SLAIC && window.SLAIC.reducedMotion;

  var nodes = [
    { label: 'FORMS', id: 'piece-forms', angle: -90 },
    { label: 'SHEETS', id: 'piece-sheets', angle: -30 },
    { label: 'DASHBOARDS', id: 'piece-dashboards', angle: 30 },
    { label: 'AUTOMATION', id: 'piece-automation', angle: 90 },
    { label: 'ALERTS', id: 'piece-alerts', angle: 150 },
    { label: 'AI', id: 'piece-ai', angle: 210 }
  ];
  nodes.forEach(function (n) {
    var b = document.createElement('button');
    b.className = 'node-label';
    b.textContent = n.label;
    b.setAttribute('data-drawer', n.id);
    b.setAttribute('aria-label', n.label + ': open explainer');
    var rad = n.angle * Math.PI / 180;
    b.style.left = (50 + Math.cos(rad) * 50) + '%';
    b.style.top = (50 + Math.sin(rad) * 50) + '%';
    labelsBox.appendChild(b);
  });

  function goNetwork() {
    var target = document.getElementById('network');
    if (target) target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }
  wrap.addEventListener('click', function (e) {
    if (e.target.closest('.node-label')) return;
    goNetwork();
  });
  wrap.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target === wrap) { e.preventDefault(); goNetwork(); }
  });

  var visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(wrap);
  }
  function running() { return visible && !document.hidden; }

  /* Calm 2D fallback (also used if Three.js fails to load) */
  function draw2D(t) {
    var ctx = canvas.getContext('2d');
    var size = wrap.clientWidth;
    if (canvas.width !== size * 2) { canvas.width = size * 2; canvas.height = size * 2; }
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    var c = size / 2, R = size * 0.31;
    ctx.clearRect(0, 0, size, size);
    var glow = ctx.createRadialGradient(c, c, R * 0.2, c, c, R * 1.9);
    glow.addColorStop(0, 'rgba(60,212,255,.20)');
    glow.addColorStop(1, 'rgba(60,212,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
    /* one calm ring */
    ctx.beginPath();
    ctx.ellipse(c, c, R * 1.42, R * 0.52, -0.32, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(60,212,255,.4)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    /* sphere: latitude and longitude lines, slowly turning */
    var rot = reduced ? 0.4 : t * 0.00004;
    ctx.strokeStyle = 'rgba(120,220,255,.35)';
    ctx.lineWidth = 1;
    for (var i = -3; i <= 3; i++) {
      var y = i / 3.6, r = R * Math.sqrt(Math.max(0, 1 - y * y));
      ctx.beginPath();
      ctx.ellipse(c, c + y * R, r, r * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (var j = 0; j < 8; j++) {
      var a = rot + j * Math.PI / 8;
      ctx.beginPath();
      ctx.ellipse(c, c, Math.abs(Math.cos(a)) * R, R, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    /* soft core */
    var core = ctx.createRadialGradient(c - R * 0.3, c - R * 0.35, R * 0.1, c, c, R);
    core.addColorStop(0, 'rgba(168,236,255,.5)');
    core.addColorStop(0.55, 'rgba(60,212,255,.18)');
    core.addColorStop(1, 'rgba(10,30,48,.05)');
    ctx.beginPath();
    ctx.arc(c, c, R, 0, Math.PI * 2);
    ctx.fillStyle = core;
    ctx.fill();
    /* spokes to labels */
    ctx.strokeStyle = 'rgba(90,200,255,.22)';
    nodes.forEach(function (n) {
      var rad = n.angle * Math.PI / 180;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(rad) * R * 1.02, c + Math.sin(rad) * R * 1.02);
      ctx.lineTo(c + Math.cos(rad) * size * 0.5, c + Math.sin(rad) * size * 0.5);
      ctx.stroke();
    });
  }

  function startFallback() {
    if (reduced) { draw2D(0); window.addEventListener('resize', function () { draw2D(0); }); return; }
    (function loop(t) {
      if (running()) draw2D(t || 0);
      requestAnimationFrame(loop);
    })(0);
  }

  if (!window.THREE) { startFallback(); return; }

  try {
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.z = 6.4;

    var group = new THREE.Group();
    scene.add(group);

    /* particle sphere */
    var count = window.innerWidth < 700 ? 420 : 1100;
    var positions = new Float32Array(count * 3);
    for (var i = 0; i < count; i++) {
      var theta = Math.acos(2 * Math.random() - 1);
      var phi = Math.random() * Math.PI * 2;
      var r = 1.55;
      positions[i * 3] = r * Math.sin(theta) * Math.cos(phi);
      positions[i * 3 + 1] = r * Math.cos(theta);
      positions[i * 3 + 2] = r * Math.sin(theta) * Math.sin(phi);
    }
    var pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    var points = new THREE.Points(pGeo, new THREE.PointsMaterial({
      color: 0x7fdcff, size: 0.028, transparent: true, opacity: 0.75, depthWrite: false
    }));
    group.add(points);

    /* faint wireframe */
    var wire = new THREE.Mesh(
      new THREE.SphereGeometry(1.53, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0x3cd4ff, wireframe: true, transparent: true, opacity: 0.07 })
    );
    group.add(wire);

    /* soft core */
    var coreMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.1, 32, 24),
      new THREE.MeshBasicMaterial({ color: 0x0e3a55, transparent: true, opacity: 0.55 })
    );
    group.add(coreMesh);

    /* one calm ring */
    var ringPts = [];
    for (var k = 0; k <= 128; k++) {
      var a2 = k / 128 * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(a2) * 2.25, Math.sin(a2) * 0.82, 0));
    }
    var ring = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(ringPts),
      new THREE.LineBasicMaterial({ color: 0x3cd4ff, transparent: true, opacity: 0.45 })
    );
    ring.rotation.z = -0.32;
    scene.add(ring);

    /* spokes toward labels */
    var spokeMat = new THREE.LineBasicMaterial({ color: 0x5ac8ff, transparent: true, opacity: 0.22 });
    nodes.forEach(function (n) {
      var rad = n.angle * Math.PI / 180;
      var pts = [
        new THREE.Vector3(Math.cos(rad) * 1.6, -Math.sin(rad) * 1.6, 0),
        new THREE.Vector3(Math.cos(rad) * 2.55, -Math.sin(rad) * 2.55, 0)
      ];
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), spokeMat));
    });

    function resize() {
      var s = wrap.clientWidth;
      renderer.setSize(s, s, false);
    }
    resize();
    window.addEventListener('resize', resize);

    var tiltX = 0, tiltY = 0;
    if (!reduced) {
      wrap.addEventListener('pointermove', function (e) {
        var rect = wrap.getBoundingClientRect();
        tiltY = ((e.clientX - rect.left) / rect.width - 0.5) * 0.22;
        tiltX = ((e.clientY - rect.top) / rect.height - 0.5) * 0.16;
      });
      wrap.addEventListener('pointerleave', function () { tiltX = 0; tiltY = 0; });
    }

    function frame(t) {
      if (running()) {
        if (!reduced) {
          group.rotation.y = t * 0.000045;
          group.rotation.x += (tiltX - group.rotation.x) * 0.04;
          scene.rotation.y += (tiltY - scene.rotation.y) * 0.04;
          ring.rotation.z = -0.32 + Math.sin(t * 0.00012) * 0.03;
        }
        renderer.render(scene, camera);
      }
      if (!reduced) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  } catch (err) {
    startFallback();
  }
})();
