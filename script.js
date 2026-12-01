/* Chronyx Labs · chronyxlabs.com
   Mobile nav, scroll spy, reveal on entry, the hero strand (pointer-aware),
   stat count-up, statement word lighting, the investigation replay with
   linked citations, practice columns, and contact form validation.
   No scroll listeners: everything scroll-driven uses IntersectionObserver. */

(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Mobile navigation ---------- */

  var toggle = $('.nav__toggle');
  var menu = document.getElementById('nav-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      menu.hidden = open;
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) { toggle.setAttribute('aria-expanded', 'false'); menu.hidden = true; }
    });
  }

  /* ---------- Scroll spy ---------- */

  var navLinks = $$('[data-nav]');
  if (navLinks.length && hasIO) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle('on', a.dataset.nav === en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) { var t = document.getElementById(a.dataset.nav); if (t) spy.observe(t); });
  }

  /* ---------- Run once when an element enters view ---------- */

  function onView(el, fn, margin) {
    if (!el) return;
    if (!hasIO) { fn(el); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); fn(en.target); } });
    }, { rootMargin: margin || '0px 0px -10% 0px', threshold: 0.05 });
    io.observe(el);
  }

  /* ---------- Reveal on entry ---------- */

  $$('[data-reveal]').forEach(function (el) {
    if (reduced) { el.classList.add('is-visible'); return; }
    onView(el, function (t) { t.classList.add('is-visible'); });
  });

  /* ---------- Hero strand ----------
     The procure-to-pay chain as a slowly turning double strand. Violet nodes are
     records, the amber one is the mismatch, the cyan one is analyst review. Moving the pointer turns the strand
     and names the record under it, so the visual explains itself on contact. */

  var c = document.getElementById('helix');
  if (c && c.getContext) {
    var x = c.getContext('2d');
    var hero = c.closest('.hero') || c.parentNode;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, raf = null, ph = 0.9, last = 0, visible = true;
    var tilt = 0, tiltTo = 0, speed = 1, speedTo = 1;
    var ptr = null, hover = -1;
    var LABELS = {
      0: 'PR-1180 · requisition', 3: 'PO-7781 · 1,000 units', 6: 'GR-2291 · 600 received',
      9: 'GR-2307 · 340 received', 12: 'Variance · Rp 6,720,000', 15: 'INV-5530 · 1,000 billed',
      18: 'PP-0412 · payment proposal', 21: 'Analyst review', 24: 'Payment run'
    };

    var fit = function () {
      var r = c.getBoundingClientRect();
      W = r.width; H = r.height;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    var draw = function (p) {
      if (!W) return;
      x.clearRect(0, 0, W, H);
      var N = 26, ax = -0.42 + tilt, len = Math.hypot(W, H) * 0.95, R = Math.min(W, H) * 0.17;
      var cx = W * 0.55, cy = H * 0.46, ca = Math.cos(ax), sa = Math.sin(ax);
      var P = function (t, s) {
        var a = t * Math.PI * 5.2 + p + s * Math.PI, d = Math.cos(a);
        var along = t * len, off = Math.sin(a) * R, k = 1 + d * 0.18;
        return { x: cx + along * ca - off * sa * k, y: cy + along * sa + off * ca * k, d: d, k: k };
      };
      var fadeAt = function (px) { return 1 - Math.min(1, Math.abs((px - W * 0.55) / (W * 0.75))); };
      var segs = [], nodes = [];

      for (var s = 0; s < 2; s++) for (var i = 0; i < 160; i++) {
        (function (a, b, s) {
          segs.push({ z: (a.d + b.d) / 2, f: function () {
            var z = (a.d + b.d) / 2, fade = fadeAt(a.x);
            x.strokeStyle = (s === 0 ? 'rgba(' + (z > 0 ? '150,128,255' : '84,70,170') : 'rgba(' + (z > 0 ? '196,184,255' : '96,86,160')) + ',' + (0.16 + 0.5 * (z + 1) / 2) * fade + ')';
            x.lineWidth = (2 + 5 * (z + 1) / 2) * a.k; x.lineCap = 'round';
            x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke();
          } });
        })(P(i / 160 - 0.5, s), P((i + 1) / 160 - 0.5, s), s);
      }

      for (var j = 0; j < N; j++) {
        (function (A, B, j) {
          var m = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
          if (j % 3 === 0) nodes.push({ j: j, x: m.x, y: m.y, fade: fadeAt(A.x) });
          segs.push({ z: (A.d + B.d) / 2 - 0.01, f: function () {
            var fade = fadeAt(A.x);
            x.strokeStyle = 'rgba(184,194,209,' + 0.2 * fade + ')'; x.lineWidth = 1.4;
            x.beginPath(); x.moveTo(A.x, A.y); x.lineTo(B.x, B.y); x.stroke();
            if (j % 3 === 0) {
              var hit = (j === 12), on = (j === hover), r = hit ? 7 : (on ? 5 : 3.2), glow = r * (hit ? 7 : 5);
              var g = x.createRadialGradient(m.x, m.y, 0, m.x, m.y, glow);
              var rgb = hit ? '244,184,96' : (j === 21 ? '85,223,255' : '122,92,255');
              g.addColorStop(0, 'rgba(' + rgb + ',' + (hit || on ? 0.55 : 0.3) * fade + ')');
              g.addColorStop(1, 'rgba(' + rgb + ',0)');
              x.fillStyle = g; x.beginPath(); x.arc(m.x, m.y, glow, 0, 6.283); x.fill();
              x.fillStyle = 'rgba(' + (hit ? '255,214,150' : (j === 21 ? '160,236,255' : '196,184,255')) + ',' + (hit || on ? 1 : 0.85) * fade + ')';
              x.beginPath(); x.arc(m.x, m.y, r, 0, 6.283); x.fill();
            }
          } });
        })(P(j / N - 0.5 + 0.5 / N, 0), P(j / N - 0.5 + 0.5 / N, 1), j);
      }

      segs.sort(function (a, b) { return a.z - b.z; }).forEach(function (sg) { sg.f(); });

      // Name the record nearest the pointer.
      hover = -1;
      if (ptr) {
        var best = 46, pick = null;
        nodes.forEach(function (n) {
          if (n.fade < 0.25) return;
          var d = Math.hypot(n.x - ptr.x, n.y - ptr.y);
          if (d < best) { best = d; pick = n; }
        });
        if (pick) {
          hover = pick.j;
          var label = LABELS[pick.j] || '';
          x.font = '500 12px "IBM Plex Mono", ui-monospace, monospace';
          var tw = x.measureText(label).width, lx = pick.x + 16, ly = pick.y - 28;
          if (lx + tw + 20 > W) lx = pick.x - tw - 36;
          x.fillStyle = 'rgba(9,11,16,.88)';
          x.strokeStyle = pick.j === 12 ? 'rgba(244,184,96,.8)' : (pick.j === 21 ? 'rgba(85,223,255,.8)' : 'rgba(122,92,255,.6)');
          x.lineWidth = 1;
          x.beginPath(); x.rect(lx, ly, tw + 20, 26); x.fill(); x.stroke();
          x.fillStyle = pick.j === 12 ? '#F4B860' : (pick.j === 21 ? '#55DFFF' : '#F7F9FC');
          x.fillText(label, lx + 10, ly + 17);
        }
      }
    };

    var frame = function (t) {
      if (last) ph += (t - last) * 0.00018 * speed;
      last = t;
      tilt += (tiltTo - tilt) * 0.06;
      speed += (speedTo - speed) * 0.08;
      draw(ph);
      raf = requestAnimationFrame(frame);
    };
    var start = function () { if (raf === null && !reduced) { last = 0; raf = requestAnimationFrame(frame); } };
    var stop = function () { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } };

    fit(); draw(ph);
    window.addEventListener('resize', function () { fit(); draw(ph); });

    // Pointer: tilt toward the pointer, slow down so the label is readable.
    var move = function (e) {
      var r = c.getBoundingClientRect();
      ptr = { x: e.clientX - r.left, y: e.clientY - r.top };
      var hr = hero.getBoundingClientRect();
      tiltTo = ((e.clientY - hr.top) / hr.height - 0.5) * 0.22;
      speedTo = 0.25;
      if (reduced) draw(ph);
    };
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerdown', move);
    hero.addEventListener('pointerleave', function () {
      ptr = null; tiltTo = 0; speedTo = 1;
      if (reduced) draw(ph);
    });

    start();
    if (hasIO) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { visible = en.isIntersecting; if (visible) start(); else stop(); });
      }).observe(c);
    }
  }

  /* ---------- Stat count-up ----------
     Why: the figure resolves the way the agent's arithmetic does, from zero to the answer. */

  $$('[data-count]').forEach(function (el) {
    var to = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec || '0', 10);
    var pre = el.dataset.pre || '', post = el.dataset.post || '';
    if (reduced || isNaN(to)) return;
    el.textContent = pre + (0).toFixed(dec) + post;
    onView(el, function () {
      var t0 = null, dur = 1100;
      var tick = function (t) {
        if (t0 === null) t0 = t;
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = pre + (to * e).toFixed(dec) + post;
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, '0px');
  });

  /* ---------- Statement: words light up line by line ---------- */

  $$('[data-words] p').forEach(function (p) {
    if (reduced || !hasIO) return;
    var words = [];
    var split = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var w = document.createElement('span'); w.className = 'w'; w.textContent = part;
            words.push(w); frag.appendChild(w);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) { split(n); }
      });
    };
    split(p);
    var io = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (en) { return en.isIntersecting; })
        .map(function (en) { return en.target; })
        .sort(function (a, b) { return words.indexOf(a) - words.indexOf(b); });
      batch.forEach(function (w, i) {
        io.unobserve(w);
        setTimeout(function () { w.classList.add('on'); }, i * 45);
      });
    }, { rootMargin: '0px 0px -30% 0px' });
    words.forEach(function (w) { io.observe(w); });
  });

  /* ---------- Investigation screen ----------
     Replays the investigation in the order the agent works: gather, compute,
     explain, then wait for the analyst. Citations and records light each other. */

  $$('.screen[data-play]').forEach(function (screen) {
    var status = $('[data-status]', screen);
    var idle = status ? status.textContent : '';
    var recs = $$('.recs li', screen);
    var nums = $$('.nums div', screen);
    var why = $$('.why, .act', screen);
    var gate = $('.gate', screen);
    var replay = $('.replay', screen);
    var timers = [];
    var all = [].concat(recs, nums, why, gate ? [gate] : []);

    var later = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
    var say = function (txt) { if (status) status.textContent = txt; };

    var finish = function () {
      all.forEach(function (el) { el.classList.add('is-in'); });
      screen.classList.remove('is-running'); screen.classList.add('is-done');
      say('Waiting for analyst');
    };

    var run = function () {
      timers.forEach(clearTimeout); timers = [];
      if (reduced) { finish(); return; }
      all.forEach(function (el) { el.classList.remove('is-in'); });
      if (gate) gate.classList.remove('is-ask');
      screen.classList.remove('is-done'); screen.classList.add('is-running');
      var t = 150;
      say('Gathering records');
      recs.forEach(function (li) { later(t, function () { li.classList.add('is-in'); }); t += 260; });
      t += 200; later(t, function () { say('Computing expected amount'); });
      nums.forEach(function (row) { t += 320; later(t, function () { row.classList.add('is-in'); }); });
      t += 380; later(t, function () { say('Explaining the variance'); });
      why.forEach(function (el) { t += 380; later(t, function () { el.classList.add('is-in'); }); });
      t += 200; later(t, function () { light('2,3', true); });
      t += 900; later(t, function () { light('2,3', false); });
      t += 200; later(t, function () {
        if (gate) { gate.classList.add('is-in', 'is-ask'); }
        screen.classList.remove('is-running'); screen.classList.add('is-done');
        say('Waiting for analyst');
      });
    };

    // Linked citations: hovering [2,3] lights receipts 2 and 3, and the other way round.
    var cites = $$('[data-cite]', screen);
    var light = function (ids, on) {
      var list = String(ids).split(',');
      recs.forEach(function (li) { if (list.indexOf(li.dataset.rec) > -1) li.classList.toggle('is-lit', on); });
      cites.forEach(function (s) {
        var mine = s.dataset.cite.split(',');
        if (mine.some(function (m) { return list.indexOf(m) > -1; })) s.classList.toggle('is-lit', on);
      });
    };
    cites.forEach(function (s) {
      s.tabIndex = 0;
      ['pointerenter', 'focus'].forEach(function (ev) { s.addEventListener(ev, function () { light(s.dataset.cite, true); }); });
      ['pointerleave', 'blur'].forEach(function (ev) { s.addEventListener(ev, function () { light(s.dataset.cite, false); }); });
    });
    recs.forEach(function (li) {
      li.addEventListener('pointerenter', function () { light(li.dataset.rec, true); });
      li.addEventListener('pointerleave', function () { light(li.dataset.rec, false); });
    });

    if (replay) replay.addEventListener('click', run);
    if (reduced || !hasIO) finish();
    else { say(idle); onView(screen, run, '0px 0px -20% 0px'); }
  });

  /* ---------- Stage glow follows the pointer ---------- */

  $$('.stage').forEach(function (stage) {
    if (reduced) return;
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      stage.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      stage.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100 + 25).toFixed(1) + '%');
    });
    stage.addEventListener('pointerleave', function () {
      stage.style.removeProperty('--gx'); stage.style.removeProperty('--gy');
    });
  });

  /* ---------- Practice columns: click, tap or Enter opens one ---------- */

  $$('.cols').forEach(function (cols) {
    var items = $$('.col', cols);
    var open = function (col) { items.forEach(function (c2) { c2.classList.toggle('is-open', c2 === col); }); };
    items.forEach(function (col) {
      col.addEventListener('click', function () { open(col); });
      col.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(col); }
      });
    });
  });

  /* ---------- Contact form ---------- */

  var form = document.getElementById('contact-form');
  var done = document.getElementById('contact-done');

  if (form && done) {
    var fields = {
      name: {
        input: document.getElementById('cx-name'),
        err: document.getElementById('cx-name-err'),
        check: function (v) { return v ? '' : 'Please tell us your name.'; }
      },
      email: {
        input: document.getElementById('cx-email'),
        err: document.getElementById('cx-email-err'),
        check: function (v) {
          if (!v) return 'Please add an email address so we can reply.';
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'That email address does not look complete.';
          return '';
        }
      },
      brief: {
        input: document.getElementById('cx-brief'),
        err: document.getElementById('cx-brief-err'),
        check: function (v) { return v.length < 12 ? 'A sentence or two is enough.' : ''; }
      }
    };

    var show = function (field, message) {
      field.err.textContent = message;
      field.err.hidden = !message;
      if (message) field.input.setAttribute('aria-invalid', 'true');
      else field.input.removeAttribute('aria-invalid');
    };

    Object.keys(fields).forEach(function (key) {
      var field = fields[key];
      field.input.addEventListener('input', function () {
        if (field.input.hasAttribute('aria-invalid')) show(field, field.check(field.input.value.trim()));
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      Object.keys(fields).forEach(function (key) {
        var field = fields[key];
        var message = field.check(field.input.value.trim());
        show(field, message);
        if (message && !firstBad) firstBad = field.input;
      });
      if (firstBad) { firstBad.focus(); return; }

      // No form backend yet: the message goes out as a prefilled email.
      var name = fields.name.input.value.trim();
      var email = fields.email.input.value.trim();
      var brief = fields.brief.input.value.trim();
      var mailto = document.getElementById('contact-mailto');
      if (mailto) {
        mailto.href = 'mailto:hello@chronyxlabs.com'
          + '?subject=' + encodeURIComponent('Conversation request from ' + name)
          + '&body=' + encodeURIComponent(name + '\n' + email + '\n\n' + brief);
      }
      form.hidden = true;
      done.hidden = false;
    });

    var again = document.getElementById('contact-again');
    if (again) {
      again.addEventListener('click', function () {
        form.reset();
        Object.keys(fields).forEach(function (key) { show(fields[key], ''); });
        done.hidden = true;
        form.hidden = false;
        fields.name.input.focus();
      });
    }
  }
}());
