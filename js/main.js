/* SLAIC Systems Revision 2 main: drawer system, content registry, clock, contact */
/* Sections: DRAWER / HERO PIECES / OUTCOMES / PROCESS / WHY / CONTACT */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var registry = {};
  var drawer = document.getElementById('drawer');
  var scrim = document.getElementById('drawerScrim');
  var drawerBody = document.getElementById('drawerBody');
  var drawerTitle = document.getElementById('drawerTitle');
  var drawerKicker = document.getElementById('drawerKicker');
  var drawerTag = document.getElementById('drawerTag');
  var drawerClose = document.getElementById('drawerClose');
  var openId = null;
  var lastFocus = null;

  function register(id, content) { registry[id] = content; }

  function render(id) {
    var c = typeof registry[id] === 'function' ? registry[id]() : registry[id];
    if (!c) return false;
    drawerKicker.textContent = c.kicker || 'Detail';
    drawerTitle.textContent = c.title || 'Detail';
    drawerTag.hidden = !c.demo;
    drawerBody.innerHTML = c.html || '';
    drawerBody.scrollTop = 0;
    return true;
  }

  function show(id) {
    if (!render(id)) return false;
    if (!openId) lastFocus = document.activeElement;
    openId = id;
    scrim.hidden = false;
    requestAnimationFrame(function () { scrim.classList.add('show'); });
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
    drawerClose.focus({ preventScroll: true });
    return true;
  }

  function hide() {
    if (!openId) return;
    openId = null;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    scrim.classList.remove('show');
    document.body.classList.remove('drawer-open');
    setTimeout(function () { if (!openId) scrim.hidden = true; }, reduced ? 0 : 360);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function openDrawer(id) {
    if (!registry[id]) return;
    if (location.hash === '#' + id) { show(id); }
    else { location.hash = id; }
  }

  function closeDrawer() {
    if (!openId) return;
    if (location.hash === '#' + openId) {
      history.pushState(null, '', location.pathname + location.search);
    }
    hide();
  }

  function syncFromHash() {
    var id = location.hash.replace('#', '');
    if (id && registry[id]) { show(id); }
    else if (openId) { hide(); }
  }
  window.addEventListener('hashchange', syncFromHash);
  drawerClose.addEventListener('click', closeDrawer);
  scrim.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openId) closeDrawer();
  });

  /* Delegated clicks: drawer openers and drawer actions */
  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-drawer]');
    if (opener) { openDrawer(opener.getAttribute('data-drawer')); return; }
    var demoBtn = e.target.closest('[data-goto-demo]');
    if (demoBtn) {
      var name = demoBtn.getAttribute('data-goto-demo');
      closeDrawer();
      setTimeout(function () {
        if (window.SLAIC.activateDemo) window.SLAIC.activateDemo(name);
        document.getElementById('demos').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      }, reduced ? 0 : 120);
      return;
    }
    var talkBtn = e.target.closest('[data-talk]');
    if (talkBtn) {
      var topic = talkBtn.getAttribute('data-talk');
      closeDrawer();
      setTimeout(function () { talkAbout(topic); }, reduced ? 0 : 120);
      return;
    }
    var flowBtn = e.target.closest('[data-goto-flow]');
    if (flowBtn && window.SLAIC.gotoFlow) {
      var flow = flowBtn.getAttribute('data-goto-flow');
      closeDrawer();
      setTimeout(function () { window.SLAIC.gotoFlow(flow); }, reduced ? 0 : 120);
    }
  });

  /* CONTACT topic chips */
  var topicMessages = {
    'Dashboard': 'Hi, I would like a dashboard that shows ',
    'Lead tracking': 'Hi, I keep losing track of inquiries. I would like ',
    'Inventory': 'Hi, I need a better way to track stock. Right now ',
    'Automation': 'Hi, I spend too much time on ',
    'Not sure yet': 'Hi, I am not sure what I need yet. The thing eating my time is '
  };
  var selectedTopic = '';
  function setTopic(topic, fill) {
    selectedTopic = topic;
    document.querySelectorAll('.chip').forEach(function (chip) {
      chip.classList.toggle('selected', chip.getAttribute('data-topic') === topic);
      chip.setAttribute('aria-pressed', chip.getAttribute('data-topic') === topic ? 'true' : 'false');
    });
    var msg = document.getElementById('contactMessage');
    if (fill && topicMessages[topic] && (!msg.value || Object.values(topicMessages).indexOf(msg.value) !== -1)) {
      msg.value = topicMessages[topic];
    }
  }
  document.querySelectorAll('.chip').forEach(function (chip) {
    chip.setAttribute('aria-pressed', 'false');
    chip.addEventListener('click', function () { setTopic(chip.getAttribute('data-topic'), true); });
  });
  function talkAbout(topic) {
    setTopic(topic, true);
    document.getElementById('contact').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    setTimeout(function () { document.getElementById('contactMessage').focus({ preventScroll: true }); }, reduced ? 0 : 650);
  }

  /* CONTACT form: in-page send, no secrets in source */
  var form = document.getElementById('contactForm');
  var status = document.getElementById('formStatus');
  var sendBtn = document.getElementById('sendBtn');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = new FormData(form);
    var name = (data.get('name') || '').trim();
    var email = (data.get('email') || '').trim();
    var message = (data.get('message') || '').trim();
    if (!name || !email || !message || email.indexOf('@') === -1) {
      status.className = 'form-status err';
      status.textContent = 'Please add your name, a valid email, and a short message.';
      return;
    }
    sendBtn.disabled = true;
    sendBtn.textContent = 'Sending...';
    status.className = 'form-status';
    status.textContent = '';
    fetch('https://formsubmit.co/ajax/slaic.hq@gmail.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        name: name,
        business: (data.get('business') || '').trim(),
        email: email,
        topic: selectedTopic || 'General',
        message: message,
        _subject: 'SLAIC Systems inquiry' + (selectedTopic ? ': ' + selectedTopic : '')
      })
    }).then(function (res) {
      if (!res.ok) throw new Error('send failed');
      return res.json();
    }).then(function () {
      status.className = 'form-status ok';
      status.textContent = 'Message sent. We will be in touch soon.';
      sendBtn.textContent = 'Message sent';
      form.reset();
      setTopic('', false);
      setTimeout(function () { sendBtn.disabled = false; sendBtn.textContent = 'Send message'; }, 4000);
    }).catch(function () {
      status.className = 'form-status err';
      status.innerHTML = 'That did not go through. Email <a href="mailto:slaic.hq@gmail.com">slaic.hq@gmail.com</a> or call <a href="tel:+13152444155">(315) 244-4155</a> and we will pick it up there.';
      sendBtn.disabled = false;
      sendBtn.textContent = 'Send message';
    });
  });

  /* Clock: real Potsdam time */
  function tickClock() {
    try {
      var now = new Date();
      var time = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit', second: '2-digit' }).format(now);
      var date = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).format(now);
      document.getElementById('hudClock').textContent = time + ' ET';
      document.getElementById('hudDate').textContent = date + ' · Potsdam, NY';
      document.getElementById('footerClock').textContent = time + ' ET';
    } catch (err) { /* leave static labels */ }
  }
  tickClock();
  setInterval(tickClock, 1000);
  document.getElementById('year').textContent = new Date().getFullYear();

  /* One gentle fade per section, once */
  var sections = document.querySelectorAll('.section');
  if (!reduced && 'IntersectionObserver' in window) {
    sections.forEach(function (s) { s.classList.add('fade'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.06 });
    sections.forEach(function (s) { io.observe(s); });
  }

  /* Count up once when in view (used by demos) */
  function countUp(el, target, opts) {
    opts = opts || {};
    var prefix = opts.prefix || '', suffix = opts.suffix || '', decimals = opts.decimals || 0;
    function fmt(v) {
      return prefix + v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
    }
    if (reduced) { el.textContent = fmt(target); return; }
    var start = null, dur = 1100;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function countWhenVisible(el, target, opts) {
    if (!('IntersectionObserver' in window)) { countUp(el, target, opts); return; }
    var done = false;
    var obs = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting && !done) { done = true; countUp(el, target, opts); obs.disconnect(); }
    }, { threshold: 0.4 });
    obs.observe(el);
  }

  /* ---------- Content registry ---------- */
  function demoButtons(demo, topic) {
    return '<button class="btn btn-gold btn-small" data-goto-demo="' + demo + '">See it in a demo</button>' +
      '<button class="btn btn-ghost btn-small" data-talk="' + topic + '">Talk about this</button>';
  }

  var pieces = {
    'piece-forms': { title: 'Forms', demo: 'leads', topic: 'Lead tracking',
      what: 'A form is where a request starts: a catering inquiry, a service booking, a quote request. Instead of landing in an inbox and waiting, the answers go straight into your system.',
      example: 'A customer fills in a catering form at 9 PM. The lead is in the tracker, you have an alert, and the customer has a reply before you open the shop.',
      sees: 'You see a new row in your tracker with the name, date, and what they asked for. Nothing to copy.' },
    'piece-sheets': { title: 'Sheets', demo: 'inventory', topic: 'Dashboard',
      what: 'A Google Sheet is where your data lives. It is the same spreadsheet you already know, kept tidy by automation instead of by hand.',
      example: 'Every sale updates the stock sheet. The dashboard and the low-stock alerts read from that one sheet, so the numbers always agree.',
      sees: 'You can open and edit it like normal. Your data stays yours, in your account.' },
    'piece-dashboards': { title: 'Dashboards', demo: 'pulse', topic: 'Dashboard',
      what: 'A dashboard is one screen that shows what matters today: sales, jobs, leads, stock. Built around your business, not a generic template.',
      example: 'Morning coffee, one glance: yesterday\u2019s revenue, today\u2019s jobs, two leads waiting, one item running low.',
      sees: 'The numbers you check most, live, on your phone or the shop computer.' },
    'piece-automation': { title: 'Automation', demo: 'leads', topic: 'Automation',
      what: 'Automation is the wiring between your tools. When one thing happens, the next thing happens on its own: a form fills a sheet, a sheet updates a dashboard, an alert reaches you.',
      example: 'A job is marked done, the invoice list updates, and the customer gets a thank-you note. Nobody retyped anything.',
      sees: 'Less copy and paste. Fewer things falling through the cracks.' },
    'piece-alerts': { title: 'Alerts', demo: 'inventory', topic: 'Automation',
      what: 'An alert is a short email or text when something needs you: a new lead, low stock, a job running late. Silence the rest of the time.',
      example: 'Stock on a fast-moving item drops under your reorder point. You get one message with the item and the count, before you run out.',
      sees: 'Only the moments that need a decision, with the details attached.' },
    'piece-ai': { title: 'AI tools', demo: 'pulse', topic: 'Automation',
      what: 'AI handles the reading and sorting: pulling vendor, date, and amount off a receipt photo, sorting requests by type, summarizing your week in plain words.',
      example: 'Snap a photo of a supplier receipt. The expense sheet fills itself in, and the monthly summary is ready when you are.',
      sees: 'Paperwork that mostly does itself, with you checking the result.' }
  };
  Object.keys(pieces).forEach(function (id) {
    var p = pieces[id];
    register(id, {
      kicker: 'The pieces', title: p.title,
      html: '<h3>What it is</h3><p>' + p.what + '</p>' +
        '<h3>An example</h3><p>' + p.example + '</p>' +
        '<h3>What you see</h3><p>' + p.sees + '</p>' + demoButtons(p.demo, p.topic)
    });
  });

  function beforeAfter(messy, clean) {
    var rows = messy.map(function (r) {
      return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
    }).join('');
    var cleanRows = clean.map(function (r) {
      return '<div class="ba-row"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>';
    }).join('');
    return '<div class="before-after">' +
      '<div class="ba-box ba-messy"><h4>Before</h4><table class="ba-table">' + rows + '</table></div>' +
      '<div class="ba-box ba-clean"><h4>After</h4>' + cleanRows + '</div></div>';
  }
  function miniPreview(label, bars, note) {
    var max = Math.max.apply(null, bars);
    var cols = bars.map(function (v, i) {
      return '<i class="' + (v === max ? 'hot' : '') + '" style="height:' + Math.round(v / max * 100) + '%"></i>';
    }).join('');
    return '<div class="mini-preview"><span class="demo-tag">DEMO DATA</span> <b style="color:var(--text)">' + label + '</b>' +
      '<div class="mini-bars">' + cols + '</div><p style="margin:10px 0 0">' + note + '</p></div>';
  }

  var outcomes = {
    'outcome-glance': { title: 'See everything at a glance', demo: 'pulse', topic: 'Dashboard',
      problem: 'The numbers you need are scattered across five spreadsheets, an inbox, and a notebook.',
      build: 'One live dashboard fed by the tools you already use, showing sales, jobs, leads, or stock on a single screen.',
      messy: [['sales_FINAL2', '??', 'old'], ['jobs (copy)', 'Tue?', ''], ['leads', 'check email', ''], ['stock', 'count Fri', '']],
      clean: [['Revenue today', '$1,284'], ['Jobs today', '6'], ['Leads waiting', '2'], ['Low stock', '1 item']],
      preview: ['Business Pulse, this week', [42, 55, 48, 70, 64, 92, 78], 'Revenue by day, drawn from your own records.'] },
    'outcome-leads': { title: 'Never lose a lead', demo: 'leads', topic: 'Lead tracking',
      problem: 'Inquiries land in email, voicemail, and social messages, and some never get answered.',
      build: 'Every inquiry is captured into a pipeline tracker, you get an alert, the customer gets a reply, and follow-ups are scheduled.',
      messy: [['inbox', '3 unread', ''], ['sticky note', 'call back?', ''], ['DM', 'seen', ''], ['form', 'somewhere', '']],
      clean: [['New', '3 leads'], ['Contacted', '2'], ['Quoted', '1'], ['Booked', '4']],
      preview: ['Lead pipeline, this month', [18, 24, 21, 30, 27, 36, 33], 'Inquiries by week, with none left sitting.'] },
    'outcome-busywork': { title: 'Cut the busywork', demo: 'leads', topic: 'Automation',
      problem: 'The same information gets typed into three places, every day, by hand.',
      build: 'Forms fill your sheets, sheets update your dashboards, and alerts reach you. Entered once, used everywhere.',
      messy: [['form answers', 'retype', ''], ['sheet A', 'copy to B', ''], ['email', 'forward', ''], ['list', 'update Fri', '']],
      clean: [['Entered once', 'form'], ['Filed', 'sheet'], ['Shown', 'dashboard'], ['Sent', 'alert']],
      preview: ['Hours of retyping, per week', [9, 8, 7, 5, 4, 3, 2], 'The trend you want: down and staying down.'] },
    'outcome-inventory': { title: 'Know what is running low', demo: 'inventory', topic: 'Inventory',
      problem: 'You find out an item is gone when a customer asks for it.',
      build: 'A stock tracker that updates as you sell and warns you at your reorder point, with a ready reorder list.',
      messy: [['shelf count', 'last month', ''], ['order pad', 'half full', ''], ['supplier', 'call?', ''], ['stock', 'guess', '']],
      clean: [['In stock', '142 items'], ['Low', '4 items'], ['Reorder list', 'ready'], ['Next delivery', 'Thu']],
      preview: ['Stock levels, top movers', [80, 72, 65, 58, 44, 38, 30], 'Bars turn amber, then red, before you run out.'] },
    'outcome-alerts': { title: 'The right alert at the right time', demo: 'inventory', topic: 'Automation',
      problem: 'Either everything pings you, or nothing does, and the important thing slips by.',
      build: 'Alerts tuned to your rules: new lead, low stock, job done. One clear message, then silence.',
      messy: [['notifications', '47', ''], ['important', 'buried', ''], ['low stock', 'missed', ''], ['lead', '2 days old', '']],
      clean: [['New lead', 'alert sent'], ['Low stock', '1 item'], ['Jobs done', '5 today'], ['Noise', 'none']],
      preview: ['Alerts per day', [22, 18, 15, 11, 9, 7, 6], 'Fewer, better alerts. Each one worth opening.'] },
    'outcome-ai': { title: 'AI that actually helps', demo: 'pulse', topic: 'Automation',
      problem: 'Receipts, requests, and reports pile up because reading and sorting them takes time.',
      build: 'AI tools that read receipts into your expense sheet, sort incoming requests, and summarize your week.',
      messy: [['receipts', 'shoebox', ''], ['requests', 'unsorted', ''], ['week', 'no summary', ''], ['expenses', 'behind', '']],
      clean: [['Receipts read', '18'], ['Requests sorted', '24'], ['Weekly summary', 'ready'], ['Expenses', 'current']],
      preview: ['Receipts processed, per week', [6, 9, 11, 14, 16, 18, 21], 'Photographed, read, and filed automatically.'] }
  };
  Object.keys(outcomes).forEach(function (id) {
    var o = outcomes[id];
    register(id, {
      kicker: 'Outcome module', title: o.title, demo: true,
      html: '<h3>The problem</h3><p>' + o.problem + '</p>' +
        '<h3>What we build</h3><p>' + o.build + '</p>' +
        beforeAfter(o.messy, o.clean) +
        miniPreview(o.preview[0], o.preview[1], o.preview[2]) +
        demoButtons(o.demo, o.topic)
    });
  });

  var steps = {
    'step-talk': { title: 'Talk', what: 'A plain conversation about what is eating your time. No jargon, no pitch deck. We look at how information moves through your business today and where it gets stuck.',
      provide: 'Thirty minutes and honesty about the annoying parts. Examples help: the spreadsheet you dread, the inbox you dig through.',
      timeline: 'One conversation to start. You will know quickly whether there is a fit.' },
    'step-map': { title: 'Map', what: 'We sketch how your information should flow: where it starts, where it lives, who needs to see it, and what should happen automatically.',
      provide: 'A look at the tools you already use, like your email, calendar, and any sheets you keep.',
      timeline: 'A short follow-up with the sketch, so you can react before anything is built.' },
    'step-build': { title: 'Build', what: 'We build it on tools you already use, mostly Google: Forms, Sheets, Gmail, Calendar, plus a dashboard that ties it together. You see it working with sample data before it goes live.',
      provide: 'Feedback on the sample version and access to the accounts it connects to. Your data stays in your accounts.',
      timeline: 'Depends on the size of the build. Small trackers come together fast; bigger systems are built in stages you can use along the way.' },
    'step-run': { title: 'Run', what: 'You get a live dashboard and alerts that match how you work. We keep it running, adjust it as your business changes, and add pieces when you are ready.',
      provide: 'Tell us when something feels off or when a new need shows up.',
      timeline: 'Ongoing, at your pace. Start with one tracker and grow from there.' }
  };
  Object.keys(steps).forEach(function (id) {
    var s = steps[id];
    register(id, {
      kicker: 'Process', title: s.title,
      html: '<h3>What happens</h3><p>' + s.what + '</p>' +
        '<h3>What we need from you</h3><p>' + s.provide + '</p>' +
        '<h3>Rough timeline</h3><p>' + s.timeline + '</p>' +
        '<button class="btn btn-gold btn-small" data-talk="Not sure yet">Talk about this</button>'
    });
  });

  var why = {
    'why-local': { title: 'Local', html: '<p>SLAIC Systems is based in Potsdam and serves St. Lawrence County and the North Country. That matters because local businesses run on local rhythms: seasonal rushes, small teams wearing many hats, and customers who expect a person, not a portal.</p><p>When something needs adjusting, you are talking to someone in your time zone who knows the difference between Canton and Massena.</p>' },
    'why-tools': { title: 'Built on what you have', html: '<p>Most builds run on Google tools you already use: Forms for intake, Sheets for records, Gmail for alerts, Calendar for schedules. That keeps costs down and means there is no expensive new software to learn.</p><p>Your data stays in your own accounts. If we ever part ways, everything keeps working and stays yours.</p>' },
    'why-custom': { title: 'Made for you', html: '<p>Every build fits your business, not a template. A diner taking catering leads, a hardware store watching stock, and an auto shop booking jobs all need different screens, different alerts, and different rules.</p><p>We start from how you actually work, then shape the dashboard and automation around it.</p>' },
    'slic-history': { title: 'The name', html: '<p>SLAIC stands for St. Lawrence AI Connections. The name is a nod to SLIC, St. Lawrence Internet Connections, one of the region\u2019s early internet providers, which helped connect North Country homes and businesses when getting online was still new.</p><p>The idea carries over: connect local businesses to the tools of the moment, in a way that fits how they already work.</p>' }
  };
  Object.keys(why).forEach(function (id) {
    register(id, { kicker: 'Why SLAIC', title: why[id].title, html: why[id].html +
      '<button class="btn btn-gold btn-small" data-talk="Not sure yet">Talk about this</button>' });
  });

  register('service-area', {
    kicker: 'Service area', title: 'St. Lawrence County and the North Country',
    html: '<p>Based in Potsdam, NY, serving businesses across St. Lawrence County and the wider North Country. Most work happens remotely with tools you already use, so distance is rarely a barrier.</p>' +
      '<div class="map-box"><svg viewBox="0 0 440 280" role="img" aria-label="Simple map of the service area towns">' +
      '<path d="M30 60 Q150 10 300 40 T420 90 L400 230 Q260 275 120 250 T25 170 Z" fill="rgba(60,212,255,.07)" stroke="rgba(90,200,255,.4)"/>' +
      '<path d="M20 55 Q200 25 430 70" fill="none" stroke="rgba(168,236,255,.35)" stroke-width="7" stroke-linecap="round"/>' +
      '<text x="300" y="38" fill="#8fb0c4" font-size="11">St. Lawrence River</text>' +
      '<g font-family="Inter,sans-serif" font-size="13" fill="#e6f6ff">' +
      '<circle cx="205" cy="150" r="6" fill="#ffc857"/><text x="218" y="155" font-weight="700">Potsdam</text>' +
      '<circle cx="250" cy="132" r="4.5" fill="#3cd4ff"/><text x="262" y="137">Canton</text>' +
      '<circle cx="345" cy="82" r="4.5" fill="#3cd4ff"/><text x="320" y="70">Massena</text>' +
      '<circle cx="105" cy="105" r="4.5" fill="#3cd4ff"/><text x="60" y="92">Ogdensburg</text>' +
      '<circle cx="285" cy="185" r="4" fill="#3cd4ff"/><text x="297" y="190">Gouverneur</text>' +
      '<circle cx="150" cy="205" r="4" fill="#3cd4ff"/><text x="105" y="228">Star Lake</text>' +
      '</g></svg></div>' +
      '<h3>Towns we serve</h3><ul><li>Potsdam and Canton</li><li>Massena and Ogdensburg</li><li>Gouverneur, Star Lake, and communities across the county</li></ul>' +
      '<button class="btn btn-gold btn-small" data-talk="Not sure yet">Talk about this</button>'
  });

  window.SLAIC = window.SLAIC || {};
  window.SLAIC.openDrawer = openDrawer;
  window.SLAIC.closeDrawer = closeDrawer;
  window.SLAIC.registerDrawer = register;
  window.SLAIC.talkAbout = talkAbout;
  window.SLAIC.countUp = countUp;
  window.SLAIC.countWhenVisible = countWhenVisible;
  window.SLAIC.reducedMotion = reduced;

  /* Deep link: open drawer if the hash names one (after demos/flows register theirs) */
  window.addEventListener('load', function () { setTimeout(syncFromHash, 60); });
})();
