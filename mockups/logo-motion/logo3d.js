/* Chronyx logo in motion (CHR-8 mockup).
   The symbol is built as a smooth Möbius ribbon (one half twist, at the lower right where the logo folds),
   drawn in raw WebGL with a satin finish in the brand gradient.
   Scrolling moves the camera from the whole logo to three thin lit seams on the ribbon, one per step of an
   investigation: violet seams = records, amber = the variance, cyan = analyst review.
   No libraries. No scroll listener: one rAF loop reads the section position while the scene is on screen. */
(function () {
  'use strict';
  var scene = document.getElementById('scene');
  var cv = document.getElementById('logo3d');
  if (!scene || !cv) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  /* ---------- the symbol's path: a rounded triangle, narrow top, full bottom, slight lean ---------- */
  var LEAN = -0.16;
  function curve(t) {
    var s = Math.sin(t), c = Math.cos(t);
    var r = 1 + 0.035 * Math.cos(3 * t + Math.PI / 2);          // soft triangular silhouette
    var x = c * (1 - 0.24 * s) * r, y = (s * 1.08 - 0.05) * r, z = 0.1 * Math.sin(2 * t + 0.6);
    var cl = Math.cos(LEAN), sl = Math.sin(LEAN);
    return [x * cl - y * sl, x * sl + y * cl, z];
  }
  /* Möbius band drawn like the logo: a flat ribbon lying in the plane of the loop (seen from the front it
     reads as the symbol), wider at the bottom, with its one half twist gathered at the lower right where
     the logo folds. After one lap the cross-section has turned 180 degrees: one face, one edge. */
  var R = 1, NU = 720, NV = 40, HW = 0.165, HT = 0.016;
  var TW0 = 0.80, TW1 = 0.97;                                   // twist window (fraction of the lap)
  function twist(u) { var k = clamp((u - TW0) / (TW1 - TW0), 0, 1); return Math.PI * k * k * (3 - 2 * k); }
  function widthAt(t) { return 1 + 0.28 * Math.max(0, -Math.sin(t)); } // the ribbon fills out along the bottom
  function frame(t) {
    var p = curve(t), T = norm(sub(curve(t + 1e-3), curve(t - 1e-3)));
    var Z = [0, 0, 1], B = norm(sub(Z, mul(T, dot(T, Z)))), N = cross(B, T);
    return { p: p, T: T, N: N, B: B };
  }
  // rounded-rectangle profile (superellipse) with outward 2D normals; very thin, so the band reads as a sheet
  function prof(a, hw) {
    var c = Math.cos(a), s = Math.sin(a), e = .18;
    var x = Math.sign(c) * Math.pow(Math.abs(c), e) * hw, y = Math.sign(s) * Math.pow(Math.abs(s), e) * HT;
    var nx = Math.sign(c) * Math.pow(Math.abs(c), 2 - e) / hw, ny = Math.sign(s) * Math.pow(Math.abs(s), 2 - e) / HT, l = Math.hypot(nx, ny) || 1;
    return [x, y, nx / l, ny / l];
  }

  var pos = [], ow = [], oh = [], nrm = [], uv = [], idx = [];
  for (var i = 0; i <= NU; i++) {
    var u = i / NU, t = u * Math.PI * 2, f = frame(t), ph = twist(u), hw = HW * widthAt(t);
    var e1 = add(mul(f.N, Math.cos(ph)), mul(f.B, Math.sin(ph))), e2 = add(mul(f.N, -Math.sin(ph)), mul(f.B, Math.cos(ph)));
    for (var j = 0; j <= NV; j++) {
      var q = prof(j / NV * Math.PI * 2, hw), w = mul(e1, q[0]), h = mul(e2, q[1]), n = norm(add(mul(e1, q[2]), mul(e2, q[3])));
      pos.push(f.p[0], f.p[1], f.p[2]); ow.push(w[0], w[1], w[2]); oh.push(h[0], h[1], h[2]); nrm.push(n[0], n[1], n[2]);
      uv.push(u, j / NV);
    }
  }
  for (i = 0; i < NU; i++) for (j = 0; j < NV; j++) {
    var A = i * (NV + 1) + j, Bq = A + NV + 1;
    idx.push(A, Bq, A + 1, Bq, Bq + 1, A + 1);
  }

  /* Story seams: fine lit lines across the band, one per record (violet), one for the variance (amber),
     one for the analyst (cyan). Positions are fractions of the lap; the camera visits each in turn. */
  var SEAM = { r: [0.30, 0.335, 0.37, 0.405], v: 0.56, a: 0.70 };
  var FOCUS = { records: 0.3525, variance: SEAM.v, analyst: SEAM.a };

  /* ---------- shaders ---------- */
  var VS = [
    'attribute vec3 aP; attribute vec3 aW; attribute vec3 aH; attribute vec3 aD; attribute vec2 aUV;',
    'uniform mat4 uM, uV, uP; uniform float uR;',
    'varying vec3 vN, vW; varying vec2 vUV;',
    'void main(){',
    '  vec3 w = (uM * vec4(aP + (aW + aH) * uR, 1.0)).xyz;',
    '  vN = mat3(uM) * aD; vW = w; vUV = aUV;',
    '  gl_Position = uP * uV * vec4(w, 1.0);',
    '}'].join('\n');
  var FS = [
    'precision highp float;',
    'varying vec3 vN, vW; varying vec2 vUV;',
    'uniform vec3 uEye; uniform float uTime; uniform vec4 uHi; /* x records, y variance, z analyst */',
    'uniform vec4 uSeamR; uniform vec2 uSeamVA;',
    'const vec3 VIOLET = vec3(.478,.361,1.), CYAN = vec3(.333,.875,1.), AMBER = vec3(.957,.722,.376);',
    '/* soft studio: a wide overhead softbox, a cool rim from behind, a faint violet bounce from below */',
    'vec3 env(vec3 r){',
    '  float top = smoothstep(.25,.95, r.y) * smoothstep(-.9,.2, -abs(r.x+.25));',
    '  float rim = pow(max(dot(r, normalize(vec3(.85,.15,-.5))),0.), 6.);',
    '  float low = smoothstep(.1,-.8, r.y);',
    '  float key = pow(max(dot(r, normalize(vec3(-.35,.45,1.))),0.), 4.);   /* large front softbox, upper left */',
  '  return vec3(.92,.95,1.)*top*1.1 + vec3(1.)*key*.9 + CYAN*rim*.7 + VIOLET*low*.18 + vec3(.05,.055,.08);',
    '}',
    'float seam(float u, float at, float w){ float d = abs(u - at); d = min(d, 1. - d); return 1. - smoothstep(w*.35, w, d); }',
    'float halo(float u, float at, float w){ float d = abs(u - at); d = min(d, 1. - d); return exp(-d*d/(w*w)); }',
    'void main(){',
    '  vec3 n = normalize(vN), v = normalize(uEye - vW);',
    '  if (dot(n, v) < 0.) n = -n;',
    '  float u = vUV.x;',
    '  /* brand gradient along the ribbon: violet through cyan and back, so the loop has no seam */',
    '  float g = .5 - .5*cos(u*6.2831853 + .9);',
    '  vec3 alb = mix(VIOLET*.85, CYAN, g);',
    '  float ndv = max(dot(n, v), 0.);',
    '  float fres = .05 + .95*pow(1. - ndv, 5.);',
    '  vec3 L = normalize(vec3(-.45,.75,.6));',
    '  float wrap = max((dot(n, L) + .35) / 1.35, 0.);',
    '  vec3 c = alb * (.18 + .7*wrap);',
    '  vec3 r = reflect(-v, n);',
    '  c += env(r) * mix(alb*1.15, vec3(1.), fres) * .75;            /* coloured-metal reflection, white only at grazing angles */',
    '  c += vec3(1.) * pow(max(dot(n, normalize(L + v)), 0.), 220.) * .55;   /* one crisp clearcoat highlight */',
    '  /* the single edge: a hairline that catches light; one slow pulse travels it, both rims in one cycle */',
    '  float rim = min(min(vUV.y, 1. - vUV.y), abs(vUV.y - .5));',
    '  float edge = 1. - smoothstep(.006, .02, rim);',
    '  float lap = abs(vUV.y - .5) < .25 ? 1. : 0.;',
    '  float sEdge = (u + lap) * .5;',
    '  float pulse = pow(1. - fract(sEdge - uTime*.035), 24.);',
    '  c += mix(CYAN, vec3(1.), .35) * edge * (.10 + .9*pulse);',
    '  /* story seams: faintly etched at rest, lit while their step is on screen */',
    '  float sr = seam(u,uSeamR.x,.0028)+seam(u,uSeamR.y,.0028)+seam(u,uSeamR.z,.0028)+seam(u,uSeamR.w,.0028);',
    '  float hr = halo(u,uSeamR.x,.012)+halo(u,uSeamR.y,.012)+halo(u,uSeamR.z,.012)+halo(u,uSeamR.w,.012);',
    '  c += mix(VIOLET, vec3(1.), .25) * (sr*1.4*uHi.x + hr*.22*uHi.x);',
    '  c = mix(c, AMBER*(.5+.5*wrap) + AMBER*fres*.4, halo(u,uSeamVA.x,.022)*.85*uHi.y) + AMBER*seam(u,uSeamVA.x,.0035)*1.1*uHi.y;',
    '  c += CYAN * (seam(u,uSeamVA.y,.0035)*1.3*uHi.z + halo(u,uSeamVA.y,.022)*.4*uHi.z);',
    '  c = c / (1. + c*.55);                                    /* soft tone curve, no clipped whites */',
    '  c = pow(c, vec3(.95));',
    '  gl_FragColor = vec4(c, 1.0);',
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
  var bP = buf(new Float32Array(pos)), bW = buf(new Float32Array(ow)), bH = buf(new Float32Array(oh)), bD = buf(new Float32Array(nrm)), bUV = buf(new Float32Array(uv));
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
  function showAllText() { [].forEach.call(document.querySelectorAll('#scene [data-from]'), function (el) { el.style.opacity = 1; }); }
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

  var sway = 0, last = 0, running = false, raf = 0, t0 = performance.now();
  function progress() {
    var r = scene.getBoundingClientRect(), span = r.height - innerHeight;
    return span > 0 ? clamp(-r.top / span, 0, 1) : 0;
  }

  function draw(now) {
    raf = running ? requestAnimationFrame(draw) : 0;
    var dt = Math.min((now - (last || now)) / 1000, .05); last = now;
    var p = reduce ? 0 : progress();
    panelsAt(p);
    px += (tx - px) * .05; py += (ty - py) * .05;

    var focus = ease((p - .12) / .1);                 // 0 = whole logo, 1 = close-ups
    // A slow sway around the front view, not a full spin, so the symbol stays readable as the logo.
    sway += dt * (reduce ? 0 : 1);
    var yaw = Math.sin(sway * .32) * .62 * (1 - focus * .7) + px * .3 * (1 - focus * .6);
    var pitch = .1 + Math.sin(sway * .21) * .08 * (1 - focus) + py * .14 * (1 - focus * .6);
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
    var Pm = persp(narrow ? .78 : .62, W / H, .05, 40);
    // desktop: push the object right so the copy has the left half; mobile: lift it above the copy
    var sx = narrow ? 0 : lerp(-.6, -.36, focus), sy = narrow ? lerp(-.42, -.25, focus) : lerp(-.04, 0, focus);
    Pm[8] = sx; Pm[9] = sy;

    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.useProgram(P1);
    attr(P1, 'aP', bP, 3); attr(P1, 'aW', bW, 3); attr(P1, 'aH', bH, 3); attr(P1, 'aD', bD, 3); attr(P1, 'aUV', bUV, 2);
    gl.uniformMatrix4fv(U(P1, 'uM'), false, M); gl.uniformMatrix4fv(U(P1, 'uV'), false, V); gl.uniformMatrix4fv(U(P1, 'uP'), false, Pm);
    gl.uniform1f(U(P1, 'uR'), R); gl.uniform1f(U(P1, 'uTime'), (now - t0) / 1000);
    gl.uniform3fv(U(P1, 'uEye'), eye); gl.uniform4fv(U(P1, 'uHi'), hi);
    gl.uniform4fv(U(P1, 'uSeamR'), SEAM.r); gl.uniform2fv(U(P1, 'uSeamVA'), [SEAM.v, SEAM.a]);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bI);
    gl.drawElements(gl.TRIANGLES, idx.length, ext ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);
  }

  if (reduce) { showAllText(); size(); running = false; requestAnimationFrame(draw); return; }
  var io = new IntersectionObserver(function (en) {
    var on = en[0].isIntersecting;
    if (on && !running) { running = true; last = 0; raf = requestAnimationFrame(draw); }
    if (!on) running = false;
  });
  io.observe(scene);
})();
