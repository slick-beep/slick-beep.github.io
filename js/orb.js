/* SLAIC Systems orb: Three.js particle sphere with 2D canvas fallback */
/* Section: HERO ORB */
(function () {
  'use strict';
  var wrap = document.getElementById('orbWrap');
  var canvas = document.getElementById('orbCanvas');
  if (!wrap || !canvas) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nodes = Array.prototype.slice.call(wrap.querySelectorAll('.orb-node'));
  var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  var visible = true;

  wrap.addEventListener('pointermove', function (e) {
    var r = wrap.getBoundingClientRect();
    mouse.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    mouse.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  wrap.addEventListener('pointerleave', function () { mouse.tx = 0; mouse.ty = 0; });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    }, { threshold: 0.05 }).observe(wrap);
  }

  /* Data packets traveling from node labels to the orb center */
  var packets = nodes.map(function () {
    var p = document.createElement('span');
    p.setAttribute('aria-hidden', 'true');
    p.style.cssText = 'position:absolute;width:8px;height:8px;border-radius:50%;background:#ffc857;' +
      'box-shadow:0 0 12px #ffc857;pointer-events:none;transform:translate(-50%,-50%);z-index:3';
    wrap.appendChild(p);
    return { el: p, t: Math.random(), speed: 0.0028 + Math.random() * 0.002 };
  });
  function nodeCenter(node) {
    var wr = wrap.getBoundingClientRect();
    var nr = node.getBoundingClientRect();
    return {
      x: nr.left - wr.left + nr.width / 2,
      y: nr.top - wr.top + nr.height / 2,
      w: wr.width,
      h: wr.height
    };
  }
  function drawPackets() {
    packets.forEach(function (p, i) {
      if (!reduced) {
        p.t += p.speed;
        if (p.t > 1) p.t = 0;
      }
      var c = nodeCenter(nodes[i]);
      var x = c.x + (c.w / 2 - c.x) * p.t;
      var y = c.y + (c.h / 2 - c.y) * p.t;
      p.el.style.left = x + 'px';
      p.el.style.top = y + 'px';
      p.el.style.opacity = String(Math.sin(p.t * Math.PI));
    });
    /* Lines from nodes to center, drawn on a lightweight overlay canvas */
    if (lineCtx) {
      var r = wrap.getBoundingClientRect();
      if (lineCanvas.width !== Math.round(r.width)) {
        lineCanvas.width = Math.round(r.width);
        lineCanvas.height = Math.round(r.height);
      }
      lineCtx.clearRect(0, 0, lineCanvas.width, lineCanvas.height);
      lineCtx.strokeStyle = 'rgba(60,212,255,.30)';
      lineCtx.lineWidth = 1;
      lineCtx.setLineDash([5, 7]);
      lineCtx.lineDashOffset = reduced ? 0 : -(performance.now() / 45) % 12;
      nodes.forEach(function (node) {
        var c = nodeCenter(node);
        lineCtx.beginPath();
        lineCtx.moveTo(c.x, c.y);
        lineCtx.lineTo(c.w / 2, c.h / 2);
        lineCtx.stroke();
      });
      lineCtx.setLineDash([]);
    }
  }
  var lineCanvas = document.createElement('canvas');
  lineCanvas.setAttribute('aria-hidden', 'true');
  lineCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
  wrap.insertBefore(lineCanvas, canvas.nextSibling);
  var lineCtx = lineCanvas.getContext ? lineCanvas.getContext('2d') : null;

  /* ================= THREE.JS ORB ================= */
  function startThree() {
    var THREE = window.THREE;
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
    camera.position.z = 7.4;

    var group = new THREE.Group();
    scene.add(group);

    var isPhone = window.innerWidth < 760;
    var count = isPhone ? 400 : 1500;
    var positions = new Float32Array(count * 3);
    var colors = new Float32Array(count * 3);
    var cyan = new THREE.Color('#3cd4ff');
    var ice = new THREE.Color('#a8ecff');
    var green = new THREE.Color('#3dffa2');
    var gold = new THREE.Color('#ffc857');
    for (var i = 0; i < count; i += 1) {
      var phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      var theta = Math.PI * (1 + Math.sqrt(5)) * i;
      var radius = 1.85 + (Math.random() - 0.5) * 0.06;
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi);
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
      var c = Math.random() > 0.94 ? gold : (Math.random() > 0.72 ? green : (Math.random() > 0.45 ? cyan : ice));
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    var points = new THREE.Points(geo, new THREE.PointsMaterial({
      size: 0.045, vertexColors: true, transparent: true, opacity: 0.95,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    group.add(points);

    var wire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.78, 2),
      new THREE.MeshBasicMaterial({ color: 0x1b6f8f, wireframe: true, transparent: true, opacity: 0.28 })
    );
    group.add(wire);

    var core = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0x07293d, transparent: true, opacity: 0.72 })
    );
    group.add(core);

    function makeRing(radius, color, opacity, dashes) {
      var pts = [];
      var segments = 180;
      for (var j = 0; j <= segments; j += 1) {
        var a = (j / segments) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
      }
      var g = new THREE.BufferGeometry().setFromPoints(pts);
      var m = dashes
        ? new THREE.LineDashedMaterial({ color: color, transparent: true, opacity: opacity, dashSize: 0.16, gapSize: 0.1 })
        : new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: opacity });
      var line = new THREE.Line(g, m);
      line.computeLineDistances();
      return line;
    }
    function makeTicks(radius, color) {
      var pts = [];
      for (var j = 0; j < 72; j += 1) {
        var a = (j / 72) * Math.PI * 2;
        var inner = j % 6 === 0 ? radius - 0.16 : radius - 0.08;
        pts.push(new THREE.Vector3(Math.cos(a) * inner, Math.sin(a) * inner, 0));
        pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
      }
      var g = new THREE.BufferGeometry().setFromPoints(pts);
      return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: 0.75 }));
    }
    var ring1 = new THREE.Group();
    ring1.add(makeRing(2.45, 0x3cd4ff, 0.85, false));
    ring1.add(makeTicks(2.45, 0xa8ecff));
    ring1.rotation.x = Math.PI / 2.35;
    group.add(ring1);

    var ring2 = new THREE.Group();
    ring2.add(makeRing(2.8, 0x3dffa2, 0.6, true));
    ring2.add(makeTicks(2.8, 0x3dffa2));
    ring2.rotation.x = Math.PI / 1.75;
    ring2.rotation.y = 0.5;
    group.add(ring2);

    var ring3 = new THREE.Group();
    ring3.add(makeRing(3.12, 0xffc857, 0.4, true));
    ring3.rotation.x = Math.PI / 2.8;
    ring3.rotation.y = -0.65;
    group.add(ring3);

    var satellites = [];
    [[2.45, 0xffc857, 0], [2.8, 0x3cd4ff, 2.1], [3.12, 0x3dffa2, 4.2]].forEach(function (cfg, idx) {
      var sat = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 16, 16),
        new THREE.MeshBasicMaterial({ color: cfg[1] })
      );
      group.add(sat);
      satellites.push({ mesh: sat, radius: cfg[0], phase: cfg[2], ring: [ring1, ring2, ring3][idx] });
    });

    /* Drifting background particles */
    var bgCount = isPhone ? 90 : 260;
    var bgPos = new Float32Array(bgCount * 3);
    for (var b = 0; b < bgCount; b += 1) {
      bgPos[b * 3] = (Math.random() - 0.5) * 13;
      bgPos[b * 3 + 1] = (Math.random() - 0.5) * 9;
      bgPos[b * 3 + 2] = -2 - Math.random() * 4;
    }
    var bgGeo = new THREE.BufferGeometry();
    bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3));
    var bgPoints = new THREE.Points(bgGeo, new THREE.PointsMaterial({
      color: 0x3cd4ff, size: 0.035, transparent: true, opacity: 0.5,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    scene.add(bgPoints);

    function resize() {
      var r = wrap.getBoundingClientRect();
      var size = Math.max(220, Math.min(r.width, r.height || r.width));
      renderer.setSize(size, size, false);
      camera.aspect = 1;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    var start = performance.now();
    function frame(now) {
      var t = (now - start) / 1000;
      if (visible && !document.hidden) {
        mouse.x += (mouse.tx - mouse.x) * 0.045;
        mouse.y += (mouse.ty - mouse.y) * 0.045;
        if (!reduced) {
          points.rotation.y = t * 0.16;
          points.rotation.x = Math.sin(t * 0.22) * 0.14;
          wire.rotation.y = -t * 0.1;
          wire.rotation.z = t * 0.05;
          ring1.rotation.z = t * 0.32;
          ring2.rotation.z = -t * 0.22;
          ring3.rotation.z = t * 0.13;
          bgPoints.rotation.y = t * 0.018;
          satellites.forEach(function (sat, idx) {
            var a = sat.phase + t * (0.55 - idx * 0.11) * (idx === 1 ? -1 : 1);
            var v = new THREE.Vector3(Math.cos(a) * sat.radius, Math.sin(a) * sat.radius, 0);
            v.applyEuler(sat.ring.rotation);
            sat.mesh.position.copy(v);
          });
        }
        var breathe = reduced ? 1 : 1 + Math.sin(t * 1.7) * 0.025;
        group.scale.setScalar(breathe);
        group.rotation.y = mouse.x * 0.32;
        group.rotation.x = mouse.y * 0.22;
        renderer.render(scene, camera);
        drawPackets();
      }
      if (!reduced) window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
    if (reduced) window.setTimeout(function () { frame(performance.now()); }, 60);
  }

  /* ================= 2D FALLBACK ORB ================= */
  function start2d() {
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var angle = 0;
    function draw() {
      var r = wrap.getBoundingClientRect();
      var size = Math.max(220, Math.min(r.width, r.height || r.width));
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(size * dpr)) {
        canvas.width = Math.round(size * dpr);
        canvas.height = Math.round(size * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      var cx = size / 2, cy = size / 2, R = size * 0.27;
      var glow = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 1.9);
      glow.addColorStop(0, 'rgba(168,236,255,.95)');
      glow.addColorStop(0.35, 'rgba(60,212,255,.75)');
      glow.addColorStop(0.7, 'rgba(10,60,90,.55)');
      glow.addColorStop(1, 'rgba(5,8,13,0)');
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.9, 0, Math.PI * 2); ctx.fillStyle = glow; ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(7,41,61,.85)'; ctx.fill();
      ctx.strokeStyle = 'rgba(168,236,255,.9)'; ctx.lineWidth = 1.6; ctx.stroke();
      for (var i = 0; i < 220; i += 1) {
        var phi = Math.acos(1 - (2 * (i + 0.5)) / 220);
        var theta = Math.PI * (1 + Math.sqrt(5)) * i + angle;
        var x = Math.sin(phi) * Math.cos(theta);
        var y = Math.cos(phi);
        var z = Math.sin(phi) * Math.sin(theta);
        if (z < -0.15) continue;
        ctx.beginPath();
        ctx.arc(cx + x * R, cy + y * R, 1.7, 0, Math.PI * 2);
        ctx.fillStyle = i % 17 === 0 ? '#ffc857' : (i % 5 === 0 ? '#3dffa2' : '#a8ecff');
        ctx.fill();
      }
      [[1.32, '#3cd4ff', 1], [1.52, '#3dffa2', -1], [1.7, '#ffc857', 1]].forEach(function (cfg, idx) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((idx - 1) * 0.32 + mouse.x * 0.08);
        ctx.beginPath();
        ctx.ellipse(0, 0, R * cfg[0], R * cfg[0] * 0.34, 0, 0, Math.PI * 2);
        ctx.strokeStyle = cfg[1];
        ctx.globalAlpha = 0.65;
        ctx.setLineDash(idx === 0 ? [] : [7, 6]);
        ctx.lineDashOffset = reduced ? 0 : -angle * 30 * cfg[2];
        ctx.stroke();
        ctx.restore();
        ctx.globalAlpha = 1;
        ctx.setLineDash([]);
      });
      drawPackets();
      if (!reduced) {
        angle += 0.008;
        if (visible && !document.hidden) window.requestAnimationFrame(draw);
        else window.setTimeout(function () { window.requestAnimationFrame(draw); }, 350);
      }
    }
    draw();
    window.addEventListener('resize', draw);
  }

  if (typeof window.THREE !== 'undefined') {
    try { startThree(); } catch (e) { start2d(); }
  } else {
    start2d();
  }
})();
