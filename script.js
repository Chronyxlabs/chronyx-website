/* Chronyx Labs — chronyxlabs.com
   Mobile nav, capability accordion, scroll spy, reveal-on-scroll,
   Mobius hero canvas, and contact form validation. */

(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile navigation ---------- */

  var toggle = document.querySelector('.nav__toggle');
  var menu = document.getElementById('nav-menu');

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      menu.hidden = open;
    });

    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        toggle.setAttribute('aria-expanded', 'false');
        menu.hidden = true;
      }
    });
  }

  /* ---------- Capability accordion (one open at a time) ---------- */

  var accordion = document.querySelector('[data-accordion]');

  if (accordion) {
    var heads = Array.prototype.slice.call(accordion.querySelectorAll('.accordion__head'));

    heads.forEach(function (head) {
      head.addEventListener('click', function () {
        var isOpen = head.getAttribute('aria-expanded') === 'true';

        heads.forEach(function (other) {
          var body = document.getElementById(other.getAttribute('aria-controls'));
          var sign = other.querySelector('.accordion__sign');
          var open = other === head && !isOpen;
          other.setAttribute('aria-expanded', String(open));
          if (body) body.hidden = !open;
          if (sign) sign.textContent = open ? '\u2212' : '+';
        });
      });
    });
  }

  /* ---------- Scroll spy on the desktop nav ---------- */

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));

  if (navLinks.length && 'IntersectionObserver' in window) {
    var sections = navLinks
      .map(function (link) { return document.getElementById(link.dataset.nav); })
      .filter(Boolean);

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.dataset.nav === entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (section) { spy.observe(section); });
  }

  /* ---------- Reveal on scroll ---------- */

  var reveals = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));

  if (reveals.length) {
    if (reduced || !('IntersectionObserver' in window)) {
      reveals.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.04 });

      reveals.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- Hero canvas: a Mobius band, one slow rotation ---------- */

  var canvas = document.getElementById('hero-canvas');

  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var size = { w: 0, h: 0 };
    var raf = null;

    function fit() {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width) return;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = { w: rect.width, h: rect.height };
    }

    var TAU = Math.PI * 2;
    var TILT = 0.62;

    function render(a) {
      if (!size.w) return;

      var w = size.w;
      var h = size.h;
      var cx = w / 2;
      var cy = h / 2;
      var R = Math.min(w, h) * 0.31;
      var band = R * 0.36;

      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';

      function project(x, y, z) {
        var X = x * Math.cos(a) + z * Math.sin(a);
        var Z = -x * Math.sin(a) + z * Math.cos(a);
        var Y = y * Math.cos(TILT) - Z * Math.sin(TILT);
        var depth = y * Math.sin(TILT) + Z * Math.cos(TILT);
        var k = 1 + depth / (R * 7);
        return [cx + X * k, cy + Y * k, k];
      }

      function point(u, v) {
        var rr = R + v * band * Math.cos(u / 2);
        return project(rr * Math.cos(u), rr * Math.sin(u), v * band * Math.sin(u / 2));
      }

      var RIBS = 90;
      for (var i = 0; i < RIBS; i++) {
        var u = (i / RIBS) * TAU;
        var p1 = point(u, -1);
        var p2 = point(u, 1);
        var depth = (p1[2] + p2[2]) / 2;
        var alpha = Math.max(0.03, Math.min(0.22, (depth - 0.86) * 1.4));
        ctx.strokeStyle = 'rgba(122,92,255,' + alpha.toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.stroke();
      }

      [-1, 1].forEach(function (v) {
        ctx.beginPath();
        var N = 300;
        for (var i = 0; i <= N; i++) {
          var p = point((i / N) * TAU, v);
          if (i) ctx.lineTo(p[0], p[1]);
          else ctx.moveTo(p[0], p[1]);
        }
        ctx.strokeStyle = 'rgba(184,194,209,0.26)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      for (var n = 0; n < 5; n++) {
        var uu = ((a * 2.4 + (n / 5) * TAU) % TAU + TAU) % TAU;
        var node = point(uu, Math.sin(a * 1.3 + n) * 0.85);
        var na = Math.max(0.2, Math.min(0.9, (node[2] - 0.86) * 4));
        ctx.fillStyle = 'rgba(85,223,255,' + na.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(node[0], node[1], 2.1, 0, TAU);
        ctx.fill();
      }
    }

    fit();
    window.addEventListener('resize', fit);
    render(0.6); // paint once, so a background tab is never an empty box

    if (!reduced) {
      // Pause the loop when the hero scrolls out of view.
      var loop = function (t) {
        render(t * 0.00013);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);

      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && raf === null) {
              raf = requestAnimationFrame(loop);
            } else if (!entry.isIntersecting && raf !== null) {
              cancelAnimationFrame(raf);
              raf = null;
            }
          });
        }, { threshold: 0 }).observe(canvas);
      }
    }
  }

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

    function show(field, message) {
      field.err.textContent = message;
      field.err.hidden = !message;
      if (message) field.input.setAttribute('aria-invalid', 'true');
      else field.input.removeAttribute('aria-invalid');
    }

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

      if (firstBad) {
        firstBad.focus();
        return;
      }

      // TODO: point this at the real endpoint before launch.
      // Until then the submission falls back to a prefilled email.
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
