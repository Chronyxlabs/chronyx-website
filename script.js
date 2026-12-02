/* Chronyx Labs · chronyxlabs.com
   Mobile nav, scroll spy, reveal on entry, the investigation replay with linked citations,
   practice columns, contact form validation, and the Chronyx logo in motion (WebGL, at the end).
   No scroll listeners: reveals use IntersectionObserver; the logo scene reads its position inside
   its own rAF loop, which only runs while the scene is on screen. */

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

  /* Chronyx logo in motion (approved by Yona, CHR-8).
     The symbol is built as a solid Möbius band (a thick, round-edged cross-section with one half twist at the
     lower right where the logo folds), drawn in raw WebGL as anodised metal in the brand gradient, lit like a
     studio product shot and reflected on a dark floor.
     Scrolling moves the camera from the whole logo to three thin lit seams on the band, one per step of an
     investigation: violet seams = records, amber = the variance, cyan = analyst review.
     No libraries. No scroll listener: one rAF loop reads the section position while the scene is on screen.
     Why it moves: the logo is the brand's one bold object; the scroll camera walks the reader through the
     investigation one step at a time, and on the case page it only sways and leans toward the pointer.
     Reduced motion: one still frame, and the steps show as a plain list. */

  [].forEach.call(document.querySelectorAll('canvas[data-logo3d]'), function (cv) {
    if (!cv.getContext) return;
    var reduce = reduced, still = cv.dataset.logo3d !== 'scene';
    var scene = still ? (cv.closest('.case-hero') || cv.parentNode) : cv.closest('.scene');
    var gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false });
    if (!gl) { document.documentElement.classList.add('no-gl'); showAllText(); return; }

    /* ---------- math ---------- */
    function v3(x, y, z) { return [x, y, z]; }
    function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
    function mul(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
    function lerp(a, b, t) { return a + (b - a) * t; }
    function lerp3(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
    function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
    function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
    function m4mul(a, b) { var o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
    function persp(fov, asp, n, f) { var t = 1 / Math.tan(fov / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; }
    function lookAt(e, c, up) { var z = norm(sub(e, c)), x = norm(cross(up, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); }
    function rotY(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }
    function rotX(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }
    function xf(m, p) { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]; }

    /* ---------- the symbol's path: a rounded triangle, narrow top, full bottom, slight lean, real depth ---------- */
    var LEAN = -0.16;
    function curve(t) {
      var s = Math.sin(t), c = Math.cos(t);
      var r = 1 + 0.035 * Math.cos(3 * t + Math.PI / 2);          // soft triangular silhouette
      var x = c * (1 - 0.24 * s) * r, y = (s * 1.08 - 0.05) * r;
      var z = 0.24 * Math.sin(2 * t + 0.6) + 0.06 * Math.cos(t); // the loop is not planar: it bows toward and away from you
      var cl = Math.cos(LEAN), sl = Math.sin(LEAN);
      return [x * cl - y * sl, x * sl + y * cl, z];
    }
    /* Möbius band as a solid object: a thick band with softly rounded edges (a real cross-section, not a sheet),
       set at an angle like a ring so its depth shows, wider at the bottom, with its one half twist gathered at the
       lower right where the logo folds. After one lap the cross-section has turned 180 degrees: one face, one edge. */
    var NU = 900, NV = 56, HW = 0.17, HT = 0.072, CONE = 0.5;
    var TW0 = 0.72, TW1 = 0.995;                                   // twist window (fraction of the lap)
    function twist(u) { var k = clamp((u - TW0) / (TW1 - TW0), 0, 1); return CONE + Math.PI * k * k * (3 - 2 * k); }
    function widthAt(t) { return 1 + 0.26 * Math.max(0, -Math.sin(t)); } // the band fills out along the bottom
    function frame(t) {
      var p = curve(t), T = norm(sub(curve(t + 1e-3), curve(t - 1e-3)));
      var Z = [0, 0, 1], B = norm(sub(Z, mul(T, dot(T, Z)))), N = cross(B, T);
      return { p: p, T: T, N: N, B: B };
    }
    // rounded-rectangle cross-section (superellipse): flat faces, generously rounded edges
    function prof(a, hw) {
      var c = Math.cos(a), s = Math.sin(a), e = .42;
      return [Math.sign(c) * Math.pow(Math.abs(c), e) * hw, Math.sign(s) * Math.pow(Math.abs(s), e) * HT];
    }
    function P(i, j) {
      var u = i / NU, t = u * Math.PI * 2, f = frame(t), ph = twist(u), hw = HW * widthAt(t);
      var e1 = add(mul(f.N, Math.cos(ph)), mul(f.B, Math.sin(ph))), e2 = add(mul(f.N, -Math.sin(ph)), mul(f.B, Math.cos(ph)));
      var q = prof(j / NV * Math.PI * 2, hw);
      return { p: add(f.p, add(mul(e1, q[0]), mul(e2, q[1]))), out: norm(add(mul(e1, q[0] / hw), mul(e2, q[1] / HT))), c: f.p };
    }
    var pos = [], nrm = [], tan = [], ctr = [], uv = [], idx = [];
    for (var i = 0; i <= NU; i++) for (var j = 0; j <= NV; j++) {
      var a = P(i, j), du = sub(P(i + .25, j).p, P(i - .25, j).p), dv = sub(P(i, j + .25).p, P(i, j - .25).p);
      var n = norm(cross(du, dv)); if (dot(n, a.out) < 0) n = mul(n, -1);
      var tg = norm(du);
      pos.push(a.p[0], a.p[1], a.p[2]); nrm.push(n[0], n[1], n[2]); tan.push(tg[0], tg[1], tg[2]); ctr.push(a.c[0], a.c[1], a.c[2]);
      uv.push(i / NU, j / NV);
    }
    for (i = 0; i < NU; i++) for (j = 0; j < NV; j++) {
      var A = i * (NV + 1) + j, Bq = A + NV + 1;
      idx.push(A, Bq, A + 1, Bq, Bq + 1, A + 1);
    }

    /* Story seams: fine lit lines engraved around the band, one per record (violet), one for the variance (amber),
       one for the analyst (cyan). Positions are fractions of the lap; the camera visits each in turn. */
    var SEAM = { r: [0.30, 0.335, 0.37, 0.405], v: 0.56, a: 0.70 };
    var FOCUS = { records: 0.3525, variance: SEAM.v, analyst: SEAM.a };

    /* ---------- shaders ---------- */
    var VS = [
      'attribute vec3 aP; attribute vec3 aD; attribute vec3 aT; attribute vec3 aC; attribute vec2 aUV;',
      'uniform mat4 uM, uV, uP;',
      'varying vec3 vN, vW, vT, vO, vC; varying vec2 vUV;',
      'void main(){',
      '  vec3 w = (uM * vec4(aP, 1.0)).xyz;',
      '  vN = mat3(uM) * aD; vT = mat3(uM) * aT; vW = w; vO = aP; vC = aC; vUV = aUV;',
      '  gl_Position = uP * uV * vec4(w, 1.0);',
      '}'].join('\n');
    var FS = [
      'precision highp float;',
      'varying vec3 vN, vW, vT, vO, vC; varying vec2 vUV;',
      'uniform vec3 uEye; uniform vec4 uHi; /* x records, y variance, z analyst */',
      'uniform vec4 uSeamR; uniform vec2 uSeamVA; uniform float uRefl, uFloor;',
      'vec3 lin(vec3 c){ return c*c*(c*.31+.69); }   /* cheap sRGB to linear */',
      'vec3 VIOLET, CYAN, AMBER;',
      '/* photo studio: big overhead softbox, key softbox front left, cool strip light right, dark floor with a violet bounce */',
      'float box(vec3 r, vec3 d, float a, float b){ float k = dot(r, normalize(d)); return smoothstep(a, b, k); }',
      'vec3 env(vec3 r){',
      '  vec3 e = vec3(.010,.012,.020) + vec3(.03,.035,.05) * smoothstep(-.2,.6,r.y);',
      '  e += vec3(2.4,2.45,2.6) * box(r, vec3(-.1,1.,.15), .80, .93);',
      '  e += vec3(2.0) * box(r, vec3(-.55,.35,.75), .86, .95);',
      '  e += vec3(1.1,1.35,1.6) * box(r, vec3(1.,.05,-.25), .90, .97) * smoothstep(.55,.2,abs(r.y));',
      '  e += VIOLET * .25 * smoothstep(-.1,-.7,r.y);',
      '  return e;',
      '}',
      'float D_ggx(float nh, float a){ float a2 = a*a; float d = nh*nh*(a2-1.)+1.; return a2/(3.14159*d*d); }',
      'float seam(float u, float at, float w){ float d = abs(u - at); d = min(d, 1. - d); return 1. - smoothstep(w*.35, w, d); }',
      'float halo(float u, float at, float w){ float d = abs(u - at); d = min(d, 1. - d); return exp(-d*d/(w*w)); }',
      'vec3 light(vec3 n, vec3 v, vec3 t, vec3 L, vec3 col, vec3 F0, float rough){',
      '  vec3 h = normalize(L + v); float nl = max(dot(n, L), 0.), nh = max(dot(n, h), 0.), vh = max(dot(v, h), 0.);',
      '  vec3 F = F0 + (1. - F0) * pow(1. - vh, 5.);',
      '  float spec = D_ggx(nh, rough*rough) * .25;',
      '  float th = dot(t, h); float brushed = pow(max(1. - th*th, 0.), 60.) * .5;   /* fine brushing along the band */',
      '  return col * nl * F * (spec + brushed);',
      '}',
      'void main(){',
      '  VIOLET = lin(vec3(.53,.38,1.));   /* Quantum Violet, nudged so it stays violet in shadow */ CYAN = lin(vec3(.333,.875,1.)); AMBER = lin(vec3(.957,.722,.376));',
      '  vec3 n = normalize(vN), v = normalize(uEye - vW), t = normalize(vT);',
      '  if (dot(n, v) < 0.) n = -n;',
      '  float u = vUV.x, ndv = max(dot(n, v), 1e-3);',
      '  /* anodised metal in the brand gradient: violet through cyan and back, so the loop has no seam */',
      '  float g = .5 - .5*cos(u*6.2831853 + .9);',
      '  vec3 F0 = mix(VIOLET, CYAN*.85, g);',
      '  float rough = .34;',
      '  /* occlusion: faces turned into the loop and the narrow gaps by the twist sit in shadow */',
      '  vec3 inward = normalize(vec3(-vC.xy, 0.) + 1e-4);',
      '  vec3 no = normalize(vO - vC);',
      '  float ao = 1. - .55*smoothstep(-.2, .9, dot(no, inward));',
      '  vec3 r = reflect(-v, n);',
      '  vec3 rb = normalize(mix(r, n, rough*.65));',
      '  vec3 Fv = F0 + (1. - F0) * pow(1. - ndv, 5.);',
      '  vec3 c = env(rb) * Fv * ao;                                        /* blurred reflection of the studio */',
      '  c += F0 * .05 * ao * (.5 + .5*n.y);                                 /* a little body colour in the shadows */',
      '  c += light(n, v, t, normalize(vec3(-.5,.65,.6)), vec3(2.6), F0, rough) * mix(1., ao, .5);',
      '  c += light(n, v, t, normalize(vec3(.8,.1,-.35)), vec3(1.2,1.5,1.8), F0, rough);',
      '  /* thin clear lacquer on top: sharp, faint white reflections that sell the material */',
      '  float fc = .04 + .96*pow(1. - ndv, 5.);',
      '  c += env(r) * fc * .45 * mix(.6, 1., ao);',
      '  /* story seams: etched lines around the band, lit while their step is on screen */',
      '  float sr = seam(u,uSeamR.x,.0018)+seam(u,uSeamR.y,.0018)+seam(u,uSeamR.z,.0018)+seam(u,uSeamR.w,.0018);',
      '  float hr = halo(u,uSeamR.x,.010)+halo(u,uSeamR.y,.010)+halo(u,uSeamR.z,.010)+halo(u,uSeamR.w,.010);',
      '  float etch = sr + seam(u,uSeamVA.x,.003) + seam(u,uSeamVA.y,.003);',
      '  c *= 1. - .18*clamp(etch,0.,1.);                                     /* faint grooves at rest */',
      '  c += mix(VIOLET, vec3(1.), .3) * (sr*3.*uHi.x + hr*.35*uHi.x);',
      '  c = mix(c, AMBER*(.25 + 1.2*Fv.g) + env(r)*fc*.3, halo(u,uSeamVA.x,.02)*.85*uHi.y) + AMBER*seam(u,uSeamVA.x,.003)*2.5*uHi.y;',
      '  c += CYAN * (seam(u,uSeamVA.y,.003)*2.8*uHi.z + halo(u,uSeamVA.y,.02)*.5*uHi.z);',
      '  /* filmic tone curve, then back to sRGB */',
      '  c = (c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);',
      '  c = pow(clamp(c,0.,1.), vec3(1./2.2));',
      '  float a = 1.;',
      '  if (uRefl > 0.) a = uRefl * exp(-(uFloor - vW.y) * 3.2);   /* reflection on a dark glossy floor, fading with depth */',
      '  gl_FragColor = vec4(c, a);',
      '}'].join('\n');

    function prog(vs, fs) {
      function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
      var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p;
    }
    var P1;
    try { P1 = prog(VS, FS); } catch (e) { console.error(e); document.documentElement.classList.add('no-gl'); showAllText(); return; }
    var ext = gl.getExtension('OES_element_index_uint');
    function buf(data, kind) { var b = gl.createBuffer(); gl.bindBuffer(kind || gl.ARRAY_BUFFER, b); gl.bufferData(kind || gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; }
    var bP = buf(new Float32Array(pos)), bD = buf(new Float32Array(nrm)), bT = buf(new Float32Array(tan)), bC = buf(new Float32Array(ctr)), bUV = buf(new Float32Array(uv));
    var bI = buf(ext ? new Uint32Array(idx) : new Uint16Array(idx), gl.ELEMENT_ARRAY_BUFFER);
    function attr(p, name, b, n) { var l = gl.getAttribLocation(p, name); if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); }
    function U(p, n) { return gl.getUniformLocation(p, n); }

    /* ---------- sizing ---------- */
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), narrow = false;
    function size() {
      var r = cv.getBoundingClientRect(); W = Math.round(r.width * dpr); H = Math.round(r.height * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      narrow = r.width < 820;
    }
    window.addEventListener('resize', size); size();

    /* ---------- pointer: the object leans toward it ---------- */
    var px = 0, py = 0, tx = 0, ty = 0;
    scene.addEventListener('pointermove', function (e) { tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; });
    scene.addEventListener('pointerleave', function () { tx = ty = 0; });

    /* ---------- text panels fade by scroll progress ---------- */
    var panels = [].slice.call(scene.querySelectorAll('[data-from]'));
    function showAllText() { [].forEach.call(scene.querySelectorAll('[data-from]'), function (el) { el.style.opacity = 1; el.style.visibility = 'visible'; }); }
    function panelsAt(p) {
      panels.forEach(function (el) {
        var a = +el.dataset.from, b = +el.dataset.to, w = .04;
        var o = a <= 0 ? 1 - ease((p - (b - w)) / w) : ease((p - a) / w) * (1 - ease((p - (b - w)) / w));
        if (b > 1) o = ease((p - a) / w);
        el.style.opacity = o.toFixed(3);
        el.style.visibility = o < .01 ? 'hidden' : 'visible';
        var shift = (1 - o) * 18;
        if (!el.classList.contains('hero-copy')) el.style.transform = narrow ? 'translateY(' + shift + 'px)' : 'translateY(calc(-50% + ' + shift + 'px))';
      });
    }

    /* ---------- camera keyframes ---------- */
    function pointWorld(u, M) { return xf(M, curve(u * Math.PI * 2)); }
    function shot(u, M, dist, side, lift) {
      var c = pointWorld(u, M), out = norm([c[0], c[1], 0]);
      var eye = add(c, mul(norm(add(add(mul(out, .55), [0, 0, 1.5]), [side, lift, 0])), dist));
      return { eye: eye, at: lerp3(c, [0, 0, 0], .3) };
    }

    var FLOOR = -1.42;
    var sway = 0, last = 0, running = false, raf = 0, t0 = performance.now();
    function progress() {
      var r = scene.getBoundingClientRect(), span = r.height - innerHeight;
      return span > 0 ? clamp(-r.top / span, 0, 1) : 0;
    }

    function draw(now) {
      raf = running ? requestAnimationFrame(draw) : 0;
      var dt = Math.min((now - (last || now)) / 1000, .05); last = now;
      var p = (reduce || still) ? 0 : progress();
      if (!reduce && !still) panelsAt(p);
      px += (tx - px) * .05; py += (ty - py) * .05;

      var focus = ease((p - .12) / .1);                 // 0 = whole logo, 1 = close-ups
      // A slow sway around a three-quarter view, not a full spin: the symbol stays readable and its depth shows.
      sway += dt * (reduce ? 0 : 1);
      var yaw = -.28 + Math.sin(sway * .3) * .55 * (1 - focus * .7) + px * .3 * (1 - focus * .6);
      var pitch = .2 + Math.sin(sway * .21) * .08 * (1 - focus) + py * .14 * (1 - focus * .6);
      var M = m4mul(rotX(pitch), rotY(yaw));

      var overview = { eye: [0, .02, narrow ? 7.6 : 7.6], at: [0, 0, 0] };
      var s1 = shot(FOCUS.records, M, 3.3, -.15, .15), s2 = shot(FOCUS.variance, M, 2.9, .1, .05), s3 = shot(FOCUS.analyst, M, 3.1, .35, -.1);
      var keys = [[0, overview], [.2, s1], [.46, s2], [.72, s3], [1, s3]];
      var a = keys[0], b = keys[1];
      for (var i = 0; i < keys.length - 1; i++) if (p >= keys[i][0]) { a = keys[i]; b = keys[i + 1]; }
      var t = ease((p - (b[0] - .09)) / .09);  // hold on each shot while its text is up, travel in the gap before the next
      var eye = lerp3(a[1].eye, b[1].eye, t), at = lerp3(a[1].at, b[1].at, t);
      eye = add(eye, [px * .08 * focus, -py * .06 * focus, 0]);

      var hi = [
        ease((p - .2) / .05) * (1 - ease((p - .44) / .05)),
        ease((p - .46) / .05) * (1 - ease((p - .7) / .05)),
        ease((p - .72) / .05), 0];

      var V = lookAt(eye, at, [0, 1, 0]);
      var Pm = persp(still ? .5 : (narrow ? .78 : .62), W / H, .05, 40);
      // desktop: push the object right so the copy has the left half; mobile: lift it above the copy
      var sx = still ? 0 : narrow ? 0 : lerp(-.6, -.36, focus), sy = still ? -.02 : narrow ? lerp(-.42, -.25, focus) : lerp(-.04, 0, focus);
      Pm[8] = sx; Pm[9] = sy;

      gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(P1);
      attr(P1, 'aP', bP, 3); attr(P1, 'aD', bD, 3); attr(P1, 'aT', bT, 3); attr(P1, 'aC', bC, 3); attr(P1, 'aUV', bUV, 2);
      gl.uniformMatrix4fv(U(P1, 'uV'), false, V); gl.uniformMatrix4fv(U(P1, 'uP'), false, Pm);
      gl.uniform3fv(U(P1, 'uEye'), eye); gl.uniform4fv(U(P1, 'uHi'), hi);
      gl.uniform4fv(U(P1, 'uSeamR'), SEAM.r); gl.uniform2fv(U(P1, 'uSeamVA'), [SEAM.v, SEAM.a]);
      gl.uniform1f(U(P1, 'uFloor'), FLOOR);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bI);
      var n = idx.length, type = ext ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
      // 1. its reflection on a dark glossy floor, which grounds the object in a space (fades out for the close-ups)
      var refl = (narrow ? .22 : .3) * (1 - focus);
      if (refl > .005) {
        var Mr = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * FLOOR, 0, 1]);
        gl.uniformMatrix4fv(U(P1, 'uM'), false, m4mul(Mr, M)); gl.uniform1f(U(P1, 'uRefl'), refl);
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST);
        gl.drawElements(gl.TRIANGLES, n, type, 0);
        gl.clear(gl.DEPTH_BUFFER_BIT);
      }
      // 2. the object
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
      gl.uniformMatrix4fv(U(P1, 'uM'), false, M); gl.uniform1f(U(P1, 'uRefl'), 0);
      gl.drawElements(gl.TRIANGLES, n, type, 0);
    }

    if (reduce) { showAllText(); size(); running = false; requestAnimationFrame(draw); return; }
    if (!hasIO) { running = true; raf = requestAnimationFrame(draw); return; }
    var io = new IntersectionObserver(function (en) {
      var on = en[0].isIntersecting;
      if (on && !running) { running = true; last = 0; raf = requestAnimationFrame(draw); }
      if (!on) running = false;
    });
    io.observe(scene);
  });
}());
