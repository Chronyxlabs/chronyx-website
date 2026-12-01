/* Chronyx logo as a machined object (CHR-8 mockup).
   The teardrop symbol is built as a Möbius band (one half twist) with lit collars, drawn in raw WebGL.
   Scrolling through the scene moves the camera from the whole logo to close-ups of the collars,
   one per step of an investigation: violet collars = records, amber = the variance, cyan = analyst review.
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

  /* ---------- the teardrop curve (matches the symbol: narrow top, full bottom, slight lean) ---------- */
  var LEAN = -0.2;
  function curve(t) {
    var s = Math.sin(t), c = Math.cos(t);
    var x = c * (1 - 0.2 * s), y = s * 1.1 - 0.04, z = 0.2 * Math.sin(2 * t + 0.6);
    var cl = Math.cos(LEAN), sl = Math.sin(LEAN);
    return [x * cl - y * sl, x * sl + y * cl, z];
  }
  /* Möbius band: a flat, machined ribbon swept along the teardrop with one half twist.
     After one lap the cross-section has turned 180 degrees, so the band has one face and one edge. */
  var SEGS = 14, R = 1, NU = 480, NV = 48, HW = 0.23, HT = 0.034, TWIST0 = Math.PI / 4;
  function frame(t) {
    var p = curve(t), T = norm(sub(curve(t + 1e-3), curve(t - 1e-3)));
    var Z = [0, 0, 1], B = norm(sub(Z, mul(T, dot(T, Z)))), N = cross(B, T);
    return { p: p, T: T, N: N, B: B };
  }
  // rounded-rectangle profile (superellipse), with outward 2D normals
  function prof(a) {
    var c = Math.cos(a), s = Math.sin(a), e = .22;
    var x = Math.sign(c) * Math.pow(Math.abs(c), e) * HW, y = Math.sign(s) * Math.pow(Math.abs(s), e) * HT;
    var nx = Math.sign(c) * Math.pow(Math.abs(c), 2 - e) / HW, ny = Math.sign(s) * Math.pow(Math.abs(s), 2 - e) / HT, l = Math.hypot(nx, ny) || 1;
    return [x, y, nx / l, ny / l];
  }

  var pos = [], ow = [], oh = [], nrm = [], uv = [], idx = [];
  for (var i = 0; i <= NU; i++) {
    var u = i / NU, t = u * Math.PI * 2, f = frame(t), ph = t / 2 + TWIST0;
    var e1 = add(mul(f.N, Math.cos(ph)), mul(f.B, Math.sin(ph))), e2 = add(mul(f.N, -Math.sin(ph)), mul(f.B, Math.cos(ph)));
    for (var j = 0; j <= NV; j++) {
      var q = prof(j / NV * Math.PI * 2), w = mul(e1, q[0]), h = mul(e2, q[1]), n = norm(add(mul(e1, q[2]), mul(e2, q[3])));
      pos.push(f.p[0], f.p[1], f.p[2]); ow.push(w[0], w[1], w[2]); oh.push(h[0], h[1], h[2]); nrm.push(n[0], n[1], n[2]);
      uv.push(u, j / NV);
    }
  }
  for (i = 0; i < NU; i++) for (j = 0; j < NV; j++) {
    var A = i * (NV + 1) + j, Bq = A + NV + 1;
    idx.push(A, Bq, A + 1, Bq, Bq + 1, A + 1);
  }

  /* collar roles: index -> 0 plain, 1 record, 2 variance (amber), 3 analyst (cyan) */
  var ROLE = { 2: 1, 3: 1, 4: 1, 5: 1, 7: 2, 11: 3 };
  var FOCUS = { records: 3.5, variance: 7, analyst: 11 };
  var cpos = [], ccol = [], crole = [];
  for (i = 0; i < SEGS; i++) {
    var fr = frame(i / SEGS * Math.PI * 2), role = ROLE[i] || 0;
    cpos.push(fr.p[0], fr.p[1], fr.p[2]);
    crole.push(role);
    var col = role === 2 ? [1, .72, .38] : role === 3 ? [.33, .87, 1] : role === 1 ? [.6, .48, 1] : [.45, .4, .95];
    ccol.push(col[0], col[1], col[2]);
  }

  /* ---------- shaders ---------- */
  var VS = [
    'attribute vec3 aP; attribute vec3 aW; attribute vec3 aH; attribute vec3 aD; attribute vec2 aUV;',
    'uniform mat4 uM, uV, uP; uniform float uR, uSegs;',
    'varying vec3 vN, vW; varying vec2 vUV; varying float vCol, vK;',
    'void main(){',
    '  float k = aUV.x * uSegs; float f = fract(k); float d = min(f, 1.0 - f);',
    '  float collar = 1.0 - smoothstep(0.009, 0.015, d);',
    '  float groove = (1.0 - smoothstep(0.015, 0.022, d)) - collar;',
    '  /* collars are raised ribs across the band: a little wider, much thicker */',
    '  vec3 off = aW * uR * (1.0 + collar * 0.04 - groove * 0.02) + aH * uR * (1.0 + collar * 1.1 - groove * 0.3);',
    '  vec3 w = (uM * vec4(aP + off, 1.0)).xyz;',
    '  vN = mat3(uM) * aD; vW = w; vUV = aUV; vCol = collar; vK = floor(k + 0.5);',
    '  gl_Position = uP * uV * vec4(w, 1.0);',
    '}'].join('\n');
  var FS = [
    'precision highp float;',
    'varying vec3 vN, vW; varying vec2 vUV; varying float vCol, vK;',
    'uniform vec3 uEye; uniform float uSegs, uTime; uniform vec4 uHi; /* x records, y variance, z analyst, w plain */',
    'vec3 roleCol(float k, out float lvl){',
    '  k = mod(k, uSegs);',
    '  if (abs(k-7.0)<.5){ lvl = 1.1 + uHi.y*2.4; return vec3(1.,.72,.38); }',
    '  if (abs(k-11.0)<.5){ lvl = 1.1 + uHi.z*2.4; return vec3(.33,.87,1.); }',
    '  if (k>1.5 && k<5.5){ lvl = .8 + uHi.x*1.8; return vec3(.6,.48,1.); }',
    '  lvl = .5; return mix(vec3(.48,.36,1.), vec3(.33,.87,1.), fract(k/uSegs));',
    '}',
    'void main(){',
    '  vec3 n = normalize(vN), v = normalize(uEye - vW);',
    '  vec3 L1 = normalize(vec3(-.5,.8,.9)), L2 = normalize(vec3(.9,-.2,-.6)), L3 = normalize(vec3(.2,-.9,.4));',
    '  float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);',
    '  vec3 base = vec3(.075,.085,.11);',
    '  vec3 c = base * (.25 + .9*max(dot(n,L1),0.));',
    '  c += vec3(.75,.8,.95) * pow(max(dot(n, normalize(L1+v)),0.), 64.) * .9;',
    '  c += vec3(.48,.36,1.) * pow(max(dot(n, normalize(L2+v)),0.), 18.) * .55;',
    '  c += vec3(.33,.87,1.) * pow(max(dot(n, normalize(L3+v)),0.), 30.) * .35;',
    '  c += mix(vec3(.05,.06,.12), vec3(.28,.22,.6), n.y*.5+.5) * fres * .8;',
    '  /* machined rings: fine lathe lines on the sleeves */',
    '  c *= .92 + .08*sin(vUV.x*uSegs*90.);',
    '  /* light strip: a dashed cyan line on the rim. A Mobius band has one edge, so it runs the full loop twice. */',
    '  float rim = min(min(vUV.y, 1.0 - vUV.y), abs(vUV.y - .5));',
    '  float line = (1.0 - smoothstep(.012,.03,rim)) * (1.0 - vCol);',
    '  /* one pulse travels the edge: the far rim is the same edge one lap later */',
    '  float lap = abs(vUV.y - .5) < .25 ? 1.0 : 0.0;',
    '  float sEdge = (vUV.x + lap) * .5;',
    '  float pulse = pow(1.0 - fract(sEdge - uTime*.045), 10.0);',
    '  c += vec3(.25,.65,1.) * line * (.18 + 1.1*pulse);',
    '  float lvl; vec3 rc = roleCol(vK, lvl);',
    '  c = mix(c, rc * lvl * (.75 + .5*fres) + c*.15, vCol);',
    '  gl_FragColor = vec4(c, 1.0);',
    '}'].join('\n');
  var GVS = [
    'attribute vec3 aP; attribute vec3 aC; attribute float aRole;',
    'uniform mat4 uM, uV, uP; uniform float uH; uniform vec4 uHi;',
    'varying vec3 vC; varying float vA;',
    'void main(){',
    '  vec4 c = uP * uV * uM * vec4(aP, 1.0); gl_Position = c;',
    '  float hi = aRole==1. ? uHi.x : aRole==2. ? uHi.y : aRole==3. ? uHi.z : 0.;',
    '  float base = aRole==0. ? .1 : .4;',
    '  vA = base + hi * .9; vC = aC;',
    '  gl_PointSize = uH * (0.28 + hi*.16) / c.w;',
    '}'].join('\n');
  var GFS = [
    'precision mediump float; varying vec3 vC; varying float vA;',
    'void main(){ vec2 q = gl_PointCoord*2.-1.; float d = dot(q,q); float a = exp(-d*5.) * vA; gl_FragColor = vec4(vC * a, a); }'].join('\n');

  function prog(vs, fs) {
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p;
  }
  var P1, P2;
  try { P1 = prog(VS, FS); P2 = prog(GVS, GFS); } catch (e) { console.error(e); document.documentElement.classList.add('no-gl'); showAllText(); return; }
  var ext = gl.getExtension('OES_element_index_uint');
  function buf(data, kind) { var b = gl.createBuffer(); gl.bindBuffer(kind || gl.ARRAY_BUFFER, b); gl.bufferData(kind || gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; }
  var bP = buf(new Float32Array(pos)), bW = buf(new Float32Array(ow)), bH = buf(new Float32Array(oh)), bD = buf(new Float32Array(nrm)), bUV = buf(new Float32Array(uv));
  var bI = buf(ext ? new Uint32Array(idx) : new Uint16Array(idx), gl.ELEMENT_ARRAY_BUFFER);
  var gP = buf(new Float32Array(cpos)), gC = buf(new Float32Array(ccol)), gR = buf(new Float32Array(crole));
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
  function collarWorld(k, M) { return xf(M, curve(k / SEGS * Math.PI * 2)); }
  function shot(k, M, dist, side) {
    var c = collarWorld(k, M), out = norm([c[0], c[1], 0]);
    var eye = add(c, mul(norm(add(add(mul(out, .9), [0, 0, 1.25]), [side, .25, 0])), dist));
    return { eye: eye, at: lerp3(c, [0, 0, 0], .12) };
  }

  var spin = 0, last = 0, running = false, raf = 0, t0 = performance.now();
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
    spin += dt * (reduce ? 0 : .22) * (1 - focus);
    var M = m4mul(rotX(.12 + py * .14 * (1 - focus * .6)), rotY(spin + px * .25 * (1 - focus * .6)));

    // hero framing: whole logo, offset right on desktop
    var overview = { eye: [0, .05, narrow ? 7.2 : 5.9], at: [0, 0, 0] };
    var s1 = shot(FOCUS.records, M, 3.0, -.35), s2 = shot(FOCUS.variance, M, 2.2, .4), s3 = shot(FOCUS.analyst, M, 2.5, .7);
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
    var sx = narrow ? 0 : lerp(-.68, -.34, focus), sy = narrow ? lerp(-.42, -.25, focus) : 0;
    Pm[8] = sx; Pm[9] = sy;

    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.useProgram(P1);
    attr(P1, 'aP', bP, 3); attr(P1, 'aW', bW, 3); attr(P1, 'aH', bH, 3); attr(P1, 'aD', bD, 3); attr(P1, 'aUV', bUV, 2);
    gl.uniformMatrix4fv(U(P1, 'uM'), false, M); gl.uniformMatrix4fv(U(P1, 'uV'), false, V); gl.uniformMatrix4fv(U(P1, 'uP'), false, Pm);
    gl.uniform1f(U(P1, 'uR'), R); gl.uniform1f(U(P1, 'uSegs'), SEGS); gl.uniform1f(U(P1, 'uTime'), (now - t0) / 1000);
    gl.uniform3fv(U(P1, 'uEye'), eye); gl.uniform4fv(U(P1, 'uHi'), hi);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bI);
    gl.drawElements(gl.TRIANGLES, idx.length, ext ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);

    // glow: additive sprites on the collars
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(P2);
    attr(P2, 'aP', gP, 3); attr(P2, 'aC', gC, 3); attr(P2, 'aRole', gR, 1);
    gl.uniformMatrix4fv(U(P2, 'uM'), false, M); gl.uniformMatrix4fv(U(P2, 'uV'), false, V); gl.uniformMatrix4fv(U(P2, 'uP'), false, Pm);
    gl.uniform1f(U(P2, 'uH'), H); gl.uniform4fv(U(P2, 'uHi'), hi);
    gl.drawArrays(gl.POINTS, 0, SEGS);
    // the three attribute slots used by the sprite pass must not leak into the tube pass
    gl.disableVertexAttribArray(gl.getAttribLocation(P2, 'aRole'));
  }

  if (reduce) { showAllText(); size(); running = false; requestAnimationFrame(draw); return; }
  var io = new IntersectionObserver(function (en) {
    var on = en[0].isIntersecting;
    if (on && !running) { running = true; last = 0; raf = requestAnimationFrame(draw); }
    if (!on) running = false;
  });
  io.observe(scene);
})();
