/* World Sports 360 — snow and sliding sports: alpine skiing, snowboarding, ski jumping, cross-country, biathlon, bobsleigh. */
(function () {
  'use strict';
  var EQ = {
    /* ski pole: grip in the hand, tip on (or trailing over) the snow */
    xsPole: function (K, g, out, o) {
      var M = K.m, L = o.len || 1.2;
      K.rod([0, -0.02, 0], [0, L, 0], 0.011, M.metal(o.color || '#3b4252'), { p: g });
      K.rod([0, -0.06, 0], [0, 0.12, 0], 0.02, M.rubber('#20242c'), { p: g });
      K.cyl(0.045, 0.045, 0.012, M.plastic('#f1f3f5'), [0, L - 0.07, 0], { p: g, seg: 14 });
      g.userData.pole = { L: L, mode: o.mode || 'plant', s: o.hand === 'l' ? 1 : -1 };
      (K.xsPoles || (K.xsPoles = [])).push(g);
    },
    /* biathlon rifle held for shooting; barrel along +z */
    xsRifle: function (K, g) { rifle(K, g); g.userData.rifle = true; (K.xsRifles || (K.xsRifles = [])).push(g); },
    xsFlag: function (K, g, out, o) { K.rod([0, -0.1, 0], [0, 0.8, 0], 0.012, K.m.wood('#c99a55'), { p: g }); K.box(0.5, 0.36, 0.012, K.m.matte(o.color || '#f08c00'), [0.25, 0.62, 0], { p: g, r: 0 }); out.up = 1; }
  };
  function rifle(K, g) {
    var M = K.m;
    K.box(0.045, 0.1, 0.42, M.wood('#a9713c'), [0, -0.01, -0.12], { p: g, r: 0.01 });
    K.box(0.04, 0.055, 0.5, M.wood('#a9713c'), [0, 0.0, 0.3], { p: g, r: 0.01 });
    K.rod([0, 0.045, 0.0], [0, 0.045, 0.85], 0.012, M.metal('#2b2f36'), { p: g });
    K.box(0.02, 0.05, 0.05, M.black(), [0, 0.08, 0.82], { p: g, r: 0 }); K.box(0.02, 0.06, 0.05, M.black(), [0, 0.09, -0.1], { p: g, r: 0 });
    K.box(0.05, 0.04, 0.16, M.plastic('#1c6dd0'), [0, -0.05, 0.42], { p: g, r: 0 });
  }
  var T = window.THREE, H = window.S360, PI = Math.PI, rnd = H.rnd;
  function lerp(a, b, u) { return a + (b - a) * u; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sm(u) { u = cl(u, 0, 1); return u * u * (3 - 2 * u); }

  /* ---------- moving vehicles / riders: sample a path into dense keys with true 3D orientation ---------- */
  var eo = new T.Euler(0, 0, 0, 'YXZ'), mb = new T.Matrix4();
  function v3(a) { return new T.Vector3(a[0], a[1], a[2]); }
  function rotOf(f, u, prev) {
    var z = f.clone().normalize(), x = u.clone().cross(z).normalize(), y = z.clone().cross(x);
    mb.makeBasis(x, y, z); eo.setFromRotationMatrix(mb, 'YXZ');
    function near(r) { return prev ? r.map(function (v, i) { return v + Math.round((prev[i] - v) / (2 * PI)) * 2 * PI; }) : r; }
    function far(r) { return prev ? Math.abs(r[0] - prev[0]) + Math.abs(r[1] - prev[1]) + Math.abs(r[2] - prev[2]) : 0; }
    var a = near([eo.x, eo.y, eo.z]), b = near([PI - eo.x, eo.y + PI, eo.z + PI]);
    return far(b) < far(a) - 1e-6 ? b : a;
  }
  /* fn(t) -> {p:Vector3, f:forward, u:up}; returns `who` keys from t0 to t1 */
  function ride(t0, t1, fn, dt) {
    var keys = [], prev = null, n = Math.max(1, Math.round((t1 - t0) / (dt || 0.08)));
    for (var i = 0; i <= n; i++) {
      var t = lerp(t0, t1, i / n), s = fn(t), r = rotOf(s.f, s.u, prev); prev = r;
      keys.push([t, [s.p.x, s.p.y, s.p.z], { rot: r, ease: 'linear', face: 0 }]);
    }
    return keys;
  }
  /* a rider on ground h(x,z): path(t) -> [x,z]; leans into turns. o = {lean:k, dir:[x,z] when standing still, lift, extra(t)->roll} */
  function onGround(h, path, o) {
    o = o || {};
    var last = o.dir ? new T.Vector3(o.dir[0], 0, o.dir[1]).normalize() : new T.Vector3(0, 0, 1);
    return function (t) {
      var e = 0.06, a = path(t - e), b = path(t), c = path(t + e);
      var vx = (c[0] - a[0]) / (2 * e), vz = (c[1] - a[1]) / (2 * e), sp = Math.hypot(vx, vz);
      if (sp > 0.25) last = new T.Vector3(vx / sp, 0, vz / sp);
      var ax = (c[0] - 2 * b[0] + a[0]) / (e * e), az = (c[1] - 2 * b[1] + a[1]) / (e * e);
      var left = new T.Vector3(last.z, 0, -last.x), al = sp > 1 ? ax * left.x + az * left.z : 0;
      var g = 0.25, n = new T.Vector3(-(h(b[0] + g, b[1]) - h(b[0] - g, b[1])) / (2 * g), 1, -(h(b[0], b[1] + g) - h(b[0], b[1] - g)) / (2 * g)).normalize();
      var dirv = o.head ? o.head(t, last) : last;
      var f = dirv.clone().addScaledVector(n, -dirv.dot(n)).normalize();
      var ln = cl(Math.atan(al / 9.8) * (o.lean == null ? 1 : o.lean), -0.95, 0.95) + (o.extra ? o.extra(t) : 0);
      var l2 = n.clone().cross(f).normalize(), up = n.clone().multiplyScalar(Math.cos(ln)).addScaledVector(l2, Math.sin(ln));
      return { p: new T.Vector3(b[0], h(b[0], b[1]) + (o.lift || 0), b[1]), f: f, u: up };
    };
  }

  /* ---------- surfaces ---------- */
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  /* free-form surface: fn(u,v) -> [x,y,z], u,v 0..1. o = {color(u,v,p)->css, uv(u,v,p)->[a,b], map, side} */
  function surf(K, nu, nv, fn, matp, o) {
    o = o || {};
    var pos = [], col = [], uv = [], idx = [], c = new T.Color(), i, j;
    for (j = 0; j <= nv; j++) for (i = 0; i <= nu; i++) {
      var u = i / nu, v = j / nv, p = fn(u, v); pos.push(p[0], p[1], p[2]);
      if (o.color) { c.set(o.color(u, v, p)); col.push(c.r, c.g, c.b); }
      var q = o.uv ? o.uv(u, v, p) : [p[0] / 4, p[2] / 4]; uv.push(q[0], q[1]);
    }
    for (j = 0; j < nv; j++) for (i = 0; i < nu; i++) { var a = j * (nu + 1) + i, b = a + 1, d = a + nu + 1, e = d + 1; idx.push(a, d, b, b, d, e); }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    if (o.color) g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    var mp = { roughness: 0.9, side: T.DoubleSide, vertexColors: !!o.color }, k;
    for (k in matp) mp[k] = matp[k];
    var m = new T.Mesh(g, new T.MeshStandardMaterial(mp));
    m.receiveShadow = true; m.castShadow = !!o.cast; (o.p || K.root).add(m); return m;
  }
  function snowTex() {
    var c = canvas(256, 256), g = c.getContext('2d'), i;
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
    for (i = 0; i < 256; i += 16) { g.fillStyle = 'rgba(90,125,170,.13)'; g.fillRect(i, 0, 5, 256); }
    for (i = 0; i < 900; i++) { g.fillStyle = i % 2 ? 'rgba(80,110,150,.10)' : 'rgba(255,255,255,.5)'; g.fillRect(rnd(i) * 256, rnd(i + 9) * 256, 3, 3); }
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  }
  function netTex(col) {
    var c = canvas(64, 64), g = c.getContext('2d'); g.strokeStyle = col; g.lineWidth = 9; g.strokeRect(0, 0, 64, 64);
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  }
  function signTex(str, bg, fg, w) {
    var c = canvas(w || 512, 128), g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, 128);
    g.fillStyle = fg; g.font = 'bold 72px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, c.width / 2, 68, c.width - 24);
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  }
  function sign(K, str, w, h, pos, o) {
    o = o || {};
    var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: signTex(str, o.bg || '#1668d6', o.fg || '#ffffff', Math.round(128 * w / h)), side: T.DoubleSide, toneMapped: false }));
    m.position.set(pos[0], pos[1], pos[2]); m.rotation.y = o.ry || 0; (o.p || K.root).add(m); return m;
  }
  /* a wall of net or cloth along pts [[x,y,z],..] */
  function fence(K, pts, h, o) {
    o = o || {};
    var n = pts.length - 1, L = 0; for (var i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]);
    var mat = o.solid ? { color: o.color || '#1c6dd0', roughness: 0.7 } : { map: netTex(o.color || '#f76707'), transparent: true, depthWrite: false, alphaTest: 0.05 };
    var m = surf(K, n, 1, function (u, v) { var p = pts[Math.round(u * n)]; return [p[0], p[1] + v * h, p[2]]; }, mat, { uv: function (u, v) { return [u * L / 0.35, v * h / 0.35]; } });
    if (!o.solid) for (i = 0; i < pts.length; i += o.every || 2) K.rod([pts[i][0], pts[i][1] - 0.1, pts[i][2]], [pts[i][0], pts[i][1] + h + 0.05, pts[i][2]], 0.025, K.m.plastic(o.post || '#e8590c'), { cast: false });
    return m;
  }
  function crowd(K, spots) {
    var cols = ['#c0504d', '#3b6fb5', '#d9a441', '#4c8b57', '#dfe3ea', '#7d5a9c', '#3c4250', '#e07b39'];
    var body = new T.InstancedMesh(new T.CapsuleGeometry(0.2, 0.75, 3, 8), new T.MeshStandardMaterial({ roughness: 0.9 }), spots.length);
    var head = new T.InstancedMesh(new T.SphereGeometry(0.14, 8, 6), new T.MeshStandardMaterial({ color: '#c98d63', roughness: 0.8 }), spots.length);
    var hat = new T.InstancedMesh(new T.SphereGeometry(0.15, 8, 5, 0, PI * 2, 0, PI * 0.5), new T.MeshStandardMaterial({ roughness: 0.9 }), spots.length);
    var m = new T.Matrix4(), c = new T.Color();
    spots.forEach(function (s, i) {
      m.makeTranslation(s[0], s[1] + 0.75, s[2]); body.setMatrixAt(i, m); c.set(cols[Math.floor(rnd(i + 3) * 8) % 8]); body.setColorAt(i, c);
      m.makeTranslation(s[0], s[1] + 1.5, s[2]); head.setMatrixAt(i, m); m.makeTranslation(s[0], s[1] + 1.53, s[2]); hat.setMatrixAt(i, m); c.set(cols[Math.floor(rnd(i + 17) * 8) % 8]); hat.setColorAt(i, c);
    });
    K.root.add(body, head, hat);
  }
  function trees(K, spots) {
    var n = spots.length, m = new T.Matrix4(), q = new T.Quaternion(), s3 = new T.Vector3(), p = new T.Vector3();
    [[1.5, 2.6, 1.9, '#2f5d46'], [1.15, 2.2, 3.4, '#38694f'], [0.75, 1.9, 4.8, '#4a7a60'], [0.42, 0.8, 5.55, '#eef4fa'], [0.16, 1.2, 0.5, '#5b4030']].forEach(function (d, k) {
      var g = k === 4 ? new T.CylinderGeometry(d[0], d[0], d[1], 6) : new T.ConeGeometry(d[0], d[1], 9);
      var im = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: d[3], roughness: 0.95 }), n);
      spots.forEach(function (s, i) { var z = 0.75 + rnd(i + 2) * 0.8; p.set(s[0], s[1] + d[2] * z, s[2]); s3.set(z, z, z); m.compose(p, q, s3); im.setMatrixAt(i, m); });
      im.castShadow = true; K.root.add(im);
    });
  }
  function mountains(K, list) {
    list.forEach(function (d, k) {
      var R = d[3], h = d[4], g = new T.ConeGeometry(R, h, 28, 9), a = g.attributes.position, col = [], c = new T.Color();
      for (var i = 0; i < a.count; i++) {
        var y = a.getY(i) / h + 0.5, an = Math.atan2(a.getZ(i), a.getX(i)), w = 1 + (y < 0.98 ? 0.22 * Math.sin(an * 5 + k * 2) * (1 - y) + 0.1 * Math.sin(an * 11 + y * 9 + k) : 0);
        a.setX(i, a.getX(i) * w); a.setZ(i, a.getZ(i) * w); a.setY(i, a.getY(i) + (y > 0.02 && y < 0.98 ? Math.sin(an * 7 + y * 12) * h * 0.02 : 0));
        c.set(y > 0.45 + 0.12 * Math.sin(an * 6 + k) ? '#eaf1f9' : y > 0.2 ? '#93a5bd' : '#7b94a8'); col.push(c.r, c.g, c.b);
      }
      g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
      var m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })); m.position.set(d[0], d[1] + h / 2, d[2]); K.root.add(m);
    });
  }

  /* ---------- extra hand equipment for snow and ice, added on top of the shared set ---------- */
  var equip0 = H.equip;
  H.equip = function (K, type, o) {
    if (EQ[type]) { var g = new T.Group(), out = { obj: g, reach: 0, up: 0, two: false }; EQ[type](K, g, out, o || {}); return out; }
    return equip0(K, type, o);
  };

  var UPV = new T.Vector3(0, 1, 0), dv = new T.Vector3();
  /* poles reach the snow (or trail behind in a tuck) */
  function poles(K) {
    K.on(function (S, play) {
      (K.xsPoles || []).forEach(function (g) {
        var u = g.userData.pole, h = g.position.y, md = u.mode;
        if (u.id && play.actors[u.id].track.base === 'xsTuck') md = 'trail';
        if (md === 'trail') dv.set(u.s * 0.12, -0.2, -1); else { var y = cl(h / u.L, 0.25, 0.985); dv.set(u.s * 0.08, -y, -Math.sqrt(1 - y * y)); }
        g.quaternion.setFromUnitVectors(UPV, dv.normalize());
      });
    });
  }
  /* snow thrown up behind a moving thing */
  function spray(K, id, o) {
    o = o || {};
    var v0 = new T.Vector3();
    K.particles(o.n || 60, '#ffffff', o.size || 0.5, function (i, v, S, play) {
      var a = K.xsPlay && K.xsPlay.actors[id]; if (!a || !a.track) return false;
      var sp = a.track.speed; if (sp < (o.min || 3) || (o.when && !o.when(S))) return false;
      var age = H.frac(i / (o.n || 60) + S.t * 1.7), r = a.obj.rotation.z, side = Math.abs(r) > 0.12 ? (r > 0 ? 1 : -1) : (i % 2 ? 1 : -1), k = o.k || cl(Math.abs(r) * 1.6 + 0.12, 0, 1);
      v.set(side * (0.15 + age * 1.5 * k * (0.4 + rnd(i))), age * 1.3 * k * (0.3 + rnd(i + 7)) - age * age * 0.9 * k, -0.3 - age * (0.6 + sp * 0.16) + rnd(i + 5) * 0.8);
      a.obj.updateMatrix(); v.applyMatrix4(a.obj.matrix);
    }, { o: 0.75 });
    if (!K.xsHook) { K.xsHook = true; K.updates.unshift(function (S, play) { K.xsPlay = play; }); }
  }
  H.loops.xsCarve = function (t) { return H.pose({ y: 0.68, lean: 0.62, head: -0.35, rh: [-0.4, 0.86 + Math.sin(t * 5) * 0.02, 0.5], lh: [0.4, 0.86 - Math.sin(t * 5) * 0.02, 0.5], rf: [-0.15, 0, -0.04], lf: [0.15, 0, 0.04] }); };
  H.loops.xsTuck = function () { return H.pose({ y: 0.5, lean: 1.2, head: -0.75, rh: [-0.09, 0.68, 0.78], lh: [0.09, 0.68, 0.78], rf: [-0.15, 0, 0.0], lf: [0.15, 0, 0.0] }); };
  H.loops.xsStand = function (t) { return H.pose({ y: 0.88, lean: 0.12, rh: [-0.36, 0.95 + Math.sin(t * 2) * 0.01, 0.3], lh: [0.36, 0.95, 0.3], rf: [-0.14, 0, 0], lf: [0.14, 0, 0] }); };
  H.loops.xsPush = function (t) { var s = Math.sin(t * 7), a = (s + 1) / 2; return H.pose({ y: 0.82 - a * 0.1, lean: 0.35 + a * 0.55, head: -0.3 - a * 0.3, rh: [-0.3, 1.28 - a * 0.6, 0.55 - a * 0.75], lh: [0.3, 1.28 - a * 0.6, 0.55 - a * 0.75], rf: [-0.14, 0, -0.05], lf: [0.14, 0, 0.05] }); };
  var FALL = { y: 0.9, lift: -0.68, roll: 1.35, lean: 0.2, rh: [-0.6, 1.2, 0.2], lh: [0.5, 1.5, 0.4], rf: [-0.25, 0.25, 0.25], lf: [0.2, 0.05, -0.2] };
  function carrier(id, pos) { return { id: id, pos: pos || [0, 0, 0], face: 0, make: function (K) { return K.group([0, 0, 0]); } }; }
  function skier(id, on, o) { var p = { id: id, on: on, pos: [0, 0, 0], face: 0, base: 'xsCarve', long: true, longSleeves: true, feet: 'skis', gloves: '#22262e', gloveR: 0.055, goggles: '#1b1f27', eq: [{ type: 'xsPole', color: o && o.pc }, { type: 'xsPole', hand: 'l', color: o && o.pc }] }; for (var k in o) p[k] = o[k]; return p; }

  /* ================================ ALPINE SKIING (giant slalom) ================================ */
  (function () {
    function f0(z) { return z >= 46 ? 0 : z > 16 ? 0.3 * (46 - z) * (46 - z) / 60 : 4.5 + 0.3 * (16 - z); }
    function hy(x, z) { var e = Math.max(0, Math.abs(x) - 11), flat = z > 40 ? 0.35 : 1; return f0(z) + 0.18 * Math.sin(z * 0.16 + 1) * (z < 30 ? 1 : 0) * cl((30 - z) / 10, 0, 1) + e * e * 0.02 * flat; }
    var G = []; for (var i = 0; i < 7; i++) G.push({ z: -70 + i * 16, s: i % 2 ? -1 : 1, red: i % 2 === 0 });
    function line(z, A) { return A * Math.cos(PI * (z + 70) / 16) * cl((32 - z) / 10, 0, 1); }
    var A0 = 3.5;
    function run(t0, t1, z0, z1, A, more) { return ride(t0, t1, onGround(hy, function (t) { var z = lerp(z0, z1, (t - t0) / (t1 - t0)); return [more ? more(z, t) : line(z, A), z]; }, { lean: 0.8 }), 0.07); }
    var item = {
      id: 'alpine-skiing', fam: 'snow', region: 'europe', e: '⛷️',
      n: '高山滑雪|Alpine skiing',
      what: '踩双板从雪山上滑下来，绕过一道道旗门，用时最短的人赢。这里看的是大回转。|Racing down a snowy mountain on two skis through a set of gates. The fastest time wins. This scene shows giant slalom.',
      how: ['比赛前选手看线路，记住每道旗门的位置。|Racers inspect the course first and memorise the gates.',
        '听到倒数后推杖出发，小腿碰开计时杆，开始计时。|After the countdown, push out with the poles; the shin opens the start wand and the clock starts.',
        '左右转弯，按顺序通过红、蓝旗门。|Turn left and right through the red and blue gates in order.',
        '转弯时压低身体、立起板刃；直路上缩成一团减少风阻。|In turns, get low and tip the skis on edge; on straights, tuck to cut air drag.',
        '回转和大回转要滑两轮，时间相加，最快的赢。|Slalom and giant slalom have two runs; the times are added and the fastest total wins.'],
      rules: ['世界杯的回转和大回转滑两轮；滑降通常只滑一轮。|World Cup slalom and giant slalom have two runs; downhill normally has one.',
        '世界杯第一轮前30名进入第二轮，并且倒序出发。|In the World Cup the best 30 from run one race again, in reverse order.',
        '双脚和板尖都要从旗门正确的两根杆之间通过。|Both feet and ski tips must pass correctly between the gate poles.',
        '计时到百分之一秒。|Times are taken to one hundredth of a second.',
        '碰到旗门杆不算犯规，只要路线正确。|Touching a gate is fine as long as you pass on the correct side.'],
      score: '没有分数，只比时间：总用时最短的人获胜。|No points in the race itself: the shortest total time wins.',
      fouls: ['漏过一道旗门，或从错误的一边通过。|Missing a gate or passing on the wrong side.', '一只板从杆子的外侧过去（骑杆）。|Straddling: one ski goes on the wrong side of the pole.', '不在规定时间内出发。|Not starting within the allowed time.', '使用不合规的雪板、雪鞋或比赛服。|Using skis, boots or a suit that break the equipment rules.'],
      field: '大回转落差约250–450米，旗门宽约4–8米；图中只画出最后一段约115米长的雪道。|Giant slalom drops about 250–450 m, with gates about 4–8 m wide. The scene shows only a final stretch about 115 m long.',
      equip: '双板、雪鞋和固定器、雪杖、头盔、护目镜、紧身比赛服。|Skis, boots and bindings, poles, helmet, goggles, race suit.',
      squad: '个人项目，一次一人出发；也有混合团体平行赛。|Individual: one racer at a time. There are team events too.',
      time: '大回转一轮约1分多钟，滑降约1.5–2分半钟。|A giant slalom run takes a little over a minute; downhill about 1.5–2.5 minutes.',
      hist: '滑雪在北欧和中亚已有几千年历史；现代回转赛20世纪20年代初在瑞士阿尔卑斯山成形。|People have skied for thousands of years; the modern slalom race took shape in the Swiss Alps in the early 1920s.',
      year: 1922, place: ['米伦, 瑞士|Mürren, Switzerland', 46.56, 7.89],
      comps: ['冬季奥运会（1936年起）|Winter Olympics (since 1936)', 'FIS 高山滑雪世界杯|FIS Alpine Ski World Cup', 'FIS 高山世界锦标赛|FIS Alpine World Ski Championships'],
      safety: '初学者先请教练学刹车和摔倒；一定戴头盔，不要滑出划定的雪道。|Beginners should learn to stop and fall with an instructor. Always wear a helmet and stay on marked runs.',
      tips: ['眼睛看下一道门，不要盯着脚下。|Look ahead to the next gate, not at your skis.', '小腿压住雪鞋前面。|Keep your shins pressing the front of the boots.', '双手一直放在身体前面。|Keep both hands in front of you.'],
      quiz: [
        ['大回转怎样决定胜负？|How is giant slalom won?', ['两轮时间相加最短|Shortest total of two runs', '姿势最美|Best style', '碰到最多旗门|Most gates touched'], 0, '两轮的时间相加，最快的赢。|The two times are added and the fastest wins.'],
        ['滑过旗门时碰到了杆子，会怎样？|You brush a gate pole. What happens?', ['没事，继续滑|Nothing, carry on', '加10秒|10 seconds added', '重滑|Start again'], 0, '只要路线正确，碰杆不罚。|Touching is allowed if you pass correctly.'],
        ['世界杯第一轮第30名，第二轮第几个出发？|You are 30th after run one in the World Cup. When do you start run two?', ['第一个|First', '最后一个|Last', '抽签|By draw'], 0, '前30名倒序出发，所以第30名先滑。|The top 30 start in reverse order, so 30th goes first.']],
      calls: [
        ['选手的肩膀撞歪了旗门，但双脚从正确的一边通过。|A racer’s shoulder bends the gate, but both feet pass on the correct side.', false, '碰门不犯规。|Hitting the gate is allowed.'],
        ['选手漏了一道旗门，继续滑到终点。|A racer misses a gate and skis on to the finish.', true, '漏门取消成绩。|Missing a gate means disqualification.'],
        ['选手一只板从杆子内侧，另一只从外侧通过。|One ski passes inside the pole and the other outside.', true, '这叫骑杆，不算通过。|That is a straddle; the gate does not count.']],
      body: { n: '国际滑雪和单板滑雪联合会 FIS|International Ski and Snowboard Federation (FIS)', url: 'https://assets.fis-ski.com/f/252177/x/99871d1514/al_wc-rules-2627_final_21-07-2026.pdf',
        ok: '2026/27 高山世界杯规则：回转和大回转两轮、滑降通常一轮、前30名进入第二轮并倒序出发。|2026/27 Alpine World Cup rules: two runs in slalom and giant slalom, normally one in downhill, best 30 in run two in reverse order.',
        no: '过门细则、旗门宽度、落差和计时精度：官方规则全书（2026年11月版）只读到前面部分，这些按一般知识。|Gate-passage details, gate widths, vertical drop and timing precision: only the first part of the full rulebook (November 2026) could be read, so these are general knowledge.' },
      cmp: { side: 1, olympic: true }, wiki: ['Alpine skiing', '高山滑雪'], media: 'giant slalom ski race',
      ctrl: { n: '进攻程度|How hard to attack', min: 1, max: 3, step: 1, val: 2, names: ['太保守|Too careful', '刚好|Just right', '太冒险|Too risky'] },
      out: function (v) { return [['结果|Result', ['慢了0.84秒|0.84 s behind', '快了0.21秒，第一|0.21 s ahead: 1st', '摔倒，没有成绩|Crash: no result'][v - 1]], ['路线|Line', ['绕得太远|Too wide', '贴着旗门|Close to the gates', '太直，来不及转|Too straight to turn'][v - 1]]]; },
      sky: '#a9cdf0', view: { at: [0, 6, -4], dist: 34, az: 22, el: 9 }, top: { dist: 74, at: [0, 6, 8] }, ref: [7.5, hy(7.5, 17) + 1.8, 17], ump: [7.5, hy(7.5, 17) + 1.8, 17],
      eye: 'a', sound: 'wind', hitSound: 'swish',
      things: [carrier('ca', [0, hy(0, -86), -86]), carrier('cb', [6, 0, 54])],
      players: [
        skier('a', 'ca', { suit: '#e03131', helmet: '#f8f9fa', shoes: '#f8f9fa', feetColor: '#ffd43b', n: 7, pc: '#e03131' }),
        skier('b', 'cb', { suit: '#1c6dd0', helmet: '#1c6dd0', shoes: '#f1f3f5', feetColor: '#f8f9fa', n: 3, i: 3, pc: '#1c6dd0', base: 'xsStand' }),
        { id: 'j', pos: [8.6, hy(8.6, -36), -36], face: -90, base: 'stand', shirt: '#f59f00', shorts: '#22262e', long: true, longSleeves: true, cap: '#22262e', i: 2, eq: { type: 'xsFlag', color: '#ffd43b' }, noDisc: true }],
      venue: function (K, V) {
        poles(K); spray(K, 'ca'); spray(K, 'cb');
        var M = K.m, tx = snowTex();
        surf(K, 70, 90, function (u, v) { var x = lerp(-70, 70, u), z = lerp(-100, 75, v), e = Math.max(0, Math.abs(x) - 18); return [x, hy(x, z) * 1 + (e > 0 ? Math.sin(x * 0.4 + z * 0.13) * Math.min(1.2, e * 0.1) - e * e * 0.012 : 0), z]; }, { map: tx }, { color: function (u, v, p) { return Math.abs(p[0]) < 11.5 ? '#b9d0ea' : '#d3e2f3'; } });
        mountains(K, [[-120, -6, -210, 110, 120], [40, -6, -260, 140, 150], [170, -8, -190, 100, 95], [-230, -10, -120, 100, 80], [230, -10, -60, 90, 70]]);
        var tr = []; for (var i = 0; i < 90; i++) { var s = i % 2 ? 1 : -1, x = s * (17 + rnd(i) * 40), z = -98 + rnd(i + 40) * 130; tr.push([x, hy(x, z) - Math.pow(Math.max(0, Math.abs(x) - 18), 2) * 0.012 - 0.3, z]); } trees(K, tr);
        G.forEach(function (g, i) {
          var c = g.red ? '#e03131' : '#1c6dd0', mk = function (x, d) {
            [0, 0.75].forEach(function (k) { var X = x + d * k, y = hy(X, g.z); K.rod([X, y - 0.1, g.z], [X, y + 1.8, g.z], 0.02, M.plastic(c), {}); });
            K.box(0.75, 0.55, 0.012, M.matte(c), [x + d * 0.375, hy(x, g.z) + 1.35, g.z], { r: 0 });
          };
          mk(g.s * (A0 - 0.95), -g.s); mk(g.s * (A0 + 3.6), g.s);
        });
        [-1, 1].forEach(function (s) { var p = []; for (var z = -84; z <= 36; z += 3) p.push([s * 12.5, hy(s * 12.5, z), z]); fence(K, p, 1.6, { color: s < 0 ? '#f76707' : '#2f7fe0' }); });
        /* blue dye lines that show the edge of the piste */
        [-1, 1].forEach(function (s) { surf(K, 1, 60, function (u, v) { var z = lerp(-80, 38, v), x = s * (9.6 + u * 0.25); return [x, hy(x, z) + 0.04, z]; }, { color: '#3b8be0' }); });
        /* start house and ramp */
        var ys = hy(0, -87); K.box(4.6, 0.3, 4, M.wood('#b98a58'), [0, ys - 0.12, -88.2]); [[-2.1, -90], [2.1, -90], [-2.1, -86.6], [2.1, -86.6]].forEach(function (p) { K.rod([p[0], ys, p[1]], [p[0], ys + 3, p[1]], 0.07, M.metal('#dfe3ea')); });
        K.box(4.8, 0.14, 4.2, M.plastic('#e03131'), [0, ys + 3.05, -88.3]); sign(K, '出发 START', 4.4, 0.6, [0, ys + 2.65, -86.1], { bg: '#e03131' });
        K.rod([-0.55, ys, -85.4], [-0.55, ys + 0.75, -85.4], 0.03, M.metal('#222')); var wand = K.group([-0.55, ys + 0.6, -85.4]); K.rod([0, 0, 0], [1.1, 0, 0], 0.014, M.plastic('#ffd43b'), { p: wand });
        K.on(function (S) { wand.rotation.y = S.step === 0 && S.tau < 2.0 ? 0 : -1.3; });
        /* finish */
        surf(K, 1, 1, function (u, v) { return [lerp(-8, 8, u), hy(0, 44) + 0.09, 44 + v * 0.5]; }, { color: '#e03131' });
        [-8.4, 8.4].forEach(function (x) { K.cyl(0.35, 0.4, 4.6, M.plastic('#e03131'), [x, 2.3, 44.2]); }); K.box(17.6, 1.2, 0.5, M.plastic('#e03131'), [0, 4.9, 44.2]);
        sign(K, '终点 FINISH', 9, 1.05, [0, 4.9, 44.47], { bg: '#e03131' }); sign(K, '终点 FINISH', 9, 1.05, [0, 4.9, 43.93], { bg: '#e03131', ry: PI });
        var cr = []; for (i = 0; i < 130; i++) { var sd = i % 3; cr.push(sd === 0 ? [-13.5 - rnd(i) * 5, 0.2, 36 + rnd(i + 5) * 24] : sd === 1 ? [13.5 + rnd(i) * 5, 0.2, 36 + rnd(i + 5) * 24] : [-13 + rnd(i) * 26, 0, 65 + rnd(i + 3) * 5]); } crowd(K, cr);
        fence(K, [[-12.5, 0, 37], [-12.5, 0, 50], [-12.5, 0, 63], [0, 0, 63], [12.5, 0, 63], [12.5, 0, 50], [12.5, 0, 37]], 1.1, { solid: true, color: '#1668d6' });
        K.label('出发门|Start gate', [0, ys + 3.4, -86], { to: 0 });
        K.label('旗门（两组杆之间通过）|Gate: pass between', [G[4].s * (A0 + 1.4), hy(3, G[4].z) + 2.2, G[4].z], { from: 1, to: 2 });
        K.label('安全网|Safety net', [-12.5, hy(12, -10) + 1.8, -10], { from: 1, to: 2 });
        K.label('旗门裁判|Gate judge', [8.6, hy(8.6, -36) + 2.2, -36], { from: 3, to: 3 });
        K.on(function (S, play) { var c = play.actors[S.step === 3 ? 'cb' : 'ca'].obj.position, z = c.z + 9; item.look = [line(z, 2), hy(0, z) + 0.8, z]; item.view.at = [c.x, c.y + 0.9, c.z]; item.eye = S.step === 3 ? 'b' : 'a'; });
      },
      play: function (v) {
        var A = [4.7, A0, 2.9][v - 1], crash = v === 3;
        var zc = 12, tf = 5.6;
        var r3 = v === 1 ? run(0, 5.6, -13, 49, 4.9) : v === 2 ? run(0, 5.0, -13, 49, A0)
          : run(0, 2.0, -13, zc, 3.0, function (z) { return line(z, 3.0); }).concat(ride(2.0, 4.0, onGround(hy, function (t) { var u = (t - 2) / 2, k = 1 - (1 - u) * (1 - u); return [lerp(line(zc, 3.0), -8.2, k), lerp(zc, zc + 13, k)]; }, { lean: 0, extra: function () { return 0; }, head: function (t) { return new T.Vector3(Math.sin(-0.4 - (t - 2) * 1.5), 0, Math.cos(-0.4 - (t - 2) * 1.5)); } }), 0.08));
        var res = [
          { c: '太保守：弯转得又宽又慢，到终点落后0.84秒，只排第五。|Too careful: the turns are wide and slow. 0.84 s behind at the finish: only fifth.', b: '落后 +0.84|Behind +0.84', col: '#e8590c', s: '1:12.95（第5）|1:12.95 (5th)' },
          { c: '贴着旗门立刃转弯，再缩身冲线：快了0.21秒，暂列第一！|Tight turns close to the gates, then a tuck to the line: 0.21 s ahead and into the lead!', b: '领先 −0.21，第一！|−0.21: into 1st!', col: '#2f9e44', s: '1:11.90（第1）|1:11.90 (1st)' },
          { c: '太冒险：路线太直，来不及转弯，板刃打滑摔倒，没有成绩。|Too risky: too straight to make the turn. The edges slip, a crash, and no result.', b: '摔倒：未完成|Crash: did not finish', col: '#d9480f', s: '未完成|DNF' }][v - 1];
        var tw = [5.2, 4.65, 2.2][v - 1];
        return [
          { d: 5, shot: 0.62, c: '出发：倒数后双杖用力一推，小腿碰开黄色计时杆，计时开始。|Start: after the countdown, push hard with both poles. The shin opens the yellow wand and the clock starts.',
            score: [[0, '倒数 3、2、1|3, 2, 1'], [2, '计时中 0:00|Clock running 0:00']], snd: [[0.2, 'beep'], [0.8, 'beep'], [1.4, 'beep'], [2, 'cheer']],
            who: { ca: [[0, [0, hy(0, -86), -86], { rot: [0.16, 0, 0], face: 0 }]].concat(run(1.7, 5, -86, -66, A0, function (z) { return line(z, A0) * cl((z + 86) / 14, 0, 1); })), a: [[0, null, { base: 'xsStand' }], [1.5, null, { base: 'xsPush' }], [3.6, null, { base: 'xsCarve' }]], j: [[0, null, { face: [0, -40] }]] },
            cam: { follow: 'ca', az: 28, el: 9, dist: 7.5 } },
          { d: 5, shot: 0.32, c: '转弯：在红、蓝旗门之间左右转。身体压低，板刃咬住雪面。|Turning: left and right through red and blue gates. The body leans in and the ski edges bite the snow.',
            score: [[0, '分段计时 0:41.30|Split 0:41.30']],
            who: { ca: run(0, 5, -62, -14, A0) }, cam: { follow: 'ca', az: 14, el: 10, dist: 8.5 }, close: { follow: 'ca', az: 60, el: 6, dist: 6 } },
          { d: 6, shot: crash ? 0.45 : 0.345, slow: 0.6, c: res.c, who: { ca: r3, a: crash ? [] : [[2.9, null, { base: 'xsTuck' }], [tw + 0.15, null, { base: 'xsStand' }]], cb: [[0, [7.5, 0, 56], { rot: [0, PI, 0], face: 0 }]], b: [[0, null, { base: 'xsStand' }]] },
            act: crash ? [[2.5, 'a', 'pose', { p: FALL, dur: 1.0, hold: true }]] : v === 2 ? [[5.4, 'a', 'cheer']] : [],
            banner: [[tw, res.b, res.col]], score: [[0, '计时中…|Clock running…'], [tw, res.s]], snd: [[tw, crash ? 'thud' : 'beep']].concat(v === 2 ? [[tw + 0.1, 'cheer']] : []),
            cam: { follow: 'ca', az: 14, el: 11, dist: 9.5 }, close: { follow: 'ca', az: 62, el: 6, dist: 5.5 }, top: { dist: 46, at: [0, 5, 12] } },
          { d: 5.5, shot: 0.44, c: '犯规示例：蓝方速度太快，从旗门的外面滑了过去。漏门，取消成绩。|Foul: Blue is going too fast and skis past the outside of the gate. Missed gate: disqualified.',
            who: { cb: run(0, 4.6, -58, -12, A0, function (z) { var k = sm((z + 56) / 12) * (1 - sm((z + 30) / 14)); return lerp(line(z, A0), 1.0, k); }), b: [[0, null, { base: 'xsCarve' }], [4.0, null, { base: 'xsStand' }]], ca: [[0, [0, 0, 57], { rot: [0, PI, 0] }]], a: [[0, null, { base: 'xsStand' }]] },
            act: [[2.8, 'j', 'armUp']], ring: [[1.6, [(A0 + 1.3), hy(4, -38) + 0.1, -38], '#ff3b30', 2]],
            banner: [[2.2, '漏过旗门：取消成绩|Missed gate: disqualified', '#d6336c']], score: [[2.2, '取消成绩|DSQ']], snd: [[2.2, 'whistle']],
            cam: { at: [1.5, hy(0, -36) + 1, -36], az: 24, el: 15, dist: 14 }, close: { follow: 'cb', az: 40, el: 8, dist: 7 } },
          { d: 5, shot: 0.55, c: '结束：第二轮后总时间最短的人获胜。选手在终点区举杖庆祝。|The end: after run two the shortest total time wins. The racers celebrate in the finish area.',
            who: { ca: [[0, [-0.8, 0, 54], { rot: [0, 0.3, 0] }], [1.6, [-0.7, 0, 56.5], { rot: [0, 0.3, 0] }]], cb: [[0, [3, 0, 56.4], { rot: [0, -0.5, 0] }], [2, [1.2, 0, 56.4], { rot: [0, -0.8, 0] }]], a: [[0, null, { base: 'xsStand' }]], b: [[0, null, { base: 'xsStand' }]] },
            act: [[2.4, 'a', 'cheer', { dur: 2.6 }], [3.6, 'b', 'armUp']], score: [[0, '总时间 2:23.64（第1）|Total 2:23.64 (1st)']], banner: [[0.4, '比赛结束：红方夺冠|Race over: Red wins', '#1668d6', 4]], snd: [[0.3, 'cheer']],
            cam: { at: [0.2, 1.5, 56], az: 16, el: 6, dist: 8.5 } }];
      }
    };
    if (true) H.item(item);
  })();

  /* ================================ SNOWBOARDING (halfpipe) ================================ */
  (function () {
    var SL = 0.3, HW = 9.5, R = 6.4, DK = 0.35; /* slope, half width at the lip, wall height */
    var flat = HW - R;
    /* cross-section by arc length s from the centre: gives [x, y, wall angle] */
    var LIP = flat + R * PI / 2 * 0.96;
    function sec(s) { var a = Math.abs(s), g = s < 0 ? -1 : 1; if (a <= flat) return [s, 0, 0]; var th = Math.min(PI / 2 * 0.96, (a - flat) / R); return [g * (flat + R * Math.sin(th)), R * (1 - Math.cos(th)), th * g]; }
    function gy(z) { return -z * SL; }
    var TOP = sec(LIP);
    H.loops.xsBoard = function (t) { return H.pose({ y: 0.68 + Math.sin(t * 3) * 0.015, lean: 0.38, twist: 0.35, head: -0.1, rh: [-0.6, 0.95, 0.2], lh: [0.62, 1.02, 0.22], rf: [-0.29, 0.02, 0], lf: [0.29, 0.02, 0] }); };
    H.loops.xsBoardStand = function (t) { return H.pose({ y: 0.88 + Math.sin(t * 2) * 0.004, lean: 0.08, rh: [-0.34, 0.95, 0.15], lh: [0.34, 0.95, 0.15], rf: [-0.29, 0.02, 0], lf: [0.29, 0.02, 0] }); };
    var GRAB = { y: 0.46, lean: 0.75, twist: 0.2, head: -0.3, rh: [-0.02, 0.1, 0.2], lh: [0.7, 1.15, 0.0], rf: [-0.29, 0.02, 0], lf: [0.29, 0.02, 0] };
    var dn = new T.Vector3(0, -SL, 1).normalize(), un = new T.Vector3(0, 1, SL).normalize(), ex = new T.Vector3(1, 0, 0);
    /* surface frame at arc length s, distance z down the pipe */
    function surfAt(s, z) { var c = sec(s), th = c[2]; return { p: new T.Vector3(c[0], gy(z) + c[1], z), n: un.clone().multiplyScalar(Math.cos(th)).addScaledVector(ex, -Math.sin(th)), t: ex.clone().multiplyScalar(Math.cos(th)).addScaledVector(un, Math.sin(th)) }; }
    /* one crossing: from wall -side to wall side, dur Tc; then air of time Ta with spin (radians) */
    var Tc = 1.35, Vz = 4.6;
    function trip(side, z0, t) { /* t 0..Tc on snow */
      var u = t / Tc, s = side * LIP * (-Math.cos(PI * u * 0.86 + PI * 0.07) / Math.cos(PI * 0.07));
      var ds = side * LIP * Math.sin(PI * u * 0.86 + PI * 0.07) * PI * 0.86 / Math.cos(PI * 0.07) / Tc;
      var z = z0 + Vz * t, fr = surfAt(s, z), f = fr.t.clone().multiplyScalar(ds).addScaledVector(dn, Vz);
      return { p: fr.p, f: f, u: fr.n };
    }
    function air(side, z0, t, Ta, hgt, spin, flip) {
      var u = t / Ta, up = 4 * hgt * u * (1 - u), z = z0 + Vz * t, tr = surfAt(side * LIP, z);
      var p = tr.p.clone(); p.y += up; p.x -= side * (0.25 * Math.sin(PI * u) + 0.0);
      /* the heading turns over from up the wall to down the wall, plus the trick rotation */
      var ang = PI * u, f0 = tr.t.clone().multiplyScalar(side).normalize(), q = new T.Quaternion().setFromAxisAngle(tr.n, -side * (ang + spin * sm(u)));
      var st = f0.clone().multiplyScalar(4.5).addScaledVector(dn, Vz).normalize();
      var f = st.applyQuaternion(q), n = tr.n.clone();
      if (Math.abs(spin % PI) < 0.01) { var fe = f0.clone().multiplyScalar(-4.5).addScaledVector(dn, Vz).normalize(), k = sm((u - 0.8) / 0.2); f.lerp(Math.round(spin / PI) % 2 ? fe.clone().negate() : fe, k).normalize(); }
      if (flip) { var ax = f.clone(); n.applyAxisAngle(ax, Math.sin(PI * u) * flip); }
      return { p: p, f: f, u: n };
    }
    var item = {
      id: 'snowboarding', fam: 'snow', region: 'americas', e: '🏂',
      n: '单板滑雪|Snowboarding',
      what: '双脚横着站在一块板上滑雪。图中是U型池：在两边雪墙之间来回滑，飞出墙顶做空中动作。|Riding down snow sideways on one board. The scene shows the halfpipe: ride wall to wall and fly above the lip to do tricks.',
      how: ['从U型池顶端滑入，获得速度。|Drop in at the top of the pipe to gain speed.',
        '滑上雪墙，从墙顶边缘（池沿）飞起。|Ride up the wall and take off from its top edge, the lip.',
        '在空中抓板、转体或翻转。|In the air, grab the board, spin or flip.',
        '落回墙面上方，板要贴着斜面，保住速度。|Land high on the wall with the board matching the slope, to keep speed.',
        '左右来回做5到6个动作，裁判给整轮打分。|Do about five or six tricks from wall to wall; judges score the whole run.'],
      rules: ['每位裁判给0到100分的整数分，看整体表现。|Each judge gives a whole-number score from 0 to 100 for the overall run.',
        '五项标准：完成质量、难度、高度、多样性、创新。|Five criteria: execution, difficulty, amplitude, variety and progression.',
        '有6到7位打分裁判时，去掉最高分和最低分再平均。|With 6 or 7 scoring judges, the highest and lowest scores are dropped, then the rest averaged.',
        '只算最好的一轮，不是几轮相加。|Only the best run counts; runs are not added up.',
        '摔倒、手扶雪、停下都会扣分。|Falls, hand touches and stops lower the score.'],
      score: '满分100分，取各裁判平均分；最好一轮分数最高的人赢。|Out of 100, averaged over the judges. The highest best-run score wins.',
      fouls: ['摔倒或臀部着地：U型池里重大失误每位裁判约扣21–25分。|A crash or heavy butt check: about 21–25 points off per judge in the halfpipe.', '手长时间拖着雪面：中等失误，约扣11–20分。|A long hand drag: a medium mistake, about 11–20 points off.', '重复同一个动作：多样性分低。|Repeating a trick lowers the variety mark.', '没轮到就出发，或使用不合规装备。|Starting out of turn or using illegal equipment.'],
      field: '大型U型池墙高约6.7米（22英尺），宽约19–22米，长约150–200米，坡度约17–18度。|A big halfpipe has walls about 6.7 m (22 ft) high, is about 19–22 m wide and 150–200 m long, on a slope of about 17–18°.',
      equip: '单板、固定器、软雪鞋、头盔、护目镜、手套。|Snowboard, bindings, soft boots, helmet, goggles, gloves.',
      squad: '个人项目，一次一人；另有坡面障碍、大跳台、障碍追逐和平行大回转等项目。|Individual, one rider at a time. Other events: slopestyle, big air, snowboard cross and parallel giant slalom.',
      time: 'U型池一轮约30–40秒。|A halfpipe run lasts about 30–40 seconds.',
      hist: '1965年美国密歇根州有人把两块滑雪板绑在一起给孩子玩，叫“Snurfer”；1998年进入冬奥会。|In 1965 in Michigan, USA, two skis were joined as a toy called the “Snurfer”. It became a Winter Olympic sport in 1998.',
      year: 1965, place: ['马斯基根, 美国密歇根州|Muskegon, Michigan, USA', 43.23, -86.25],
      comps: ['冬季奥运会（1998年起）|Winter Olympics (since 1998)', 'FIS 单板滑雪世界杯|FIS Snowboard World Cup', 'FIS 世界锦标赛|FIS World Championships', 'X Games 冬季极限运动会|Winter X Games'],
      safety: '初学者很容易向后坐倒：戴头盔和护腕，先在平缓坡学。不要自己尝试U型池。|Beginners often fall backwards: wear a helmet and wrist guards and learn on a gentle slope. Do not try a halfpipe alone.',
      tips: ['膝盖弯曲，像弹簧一样。|Bend your knees like springs.', '眼睛和前肩指向要去的方向。|Point your eyes and front shoulder where you want to go.', '抓板时把板提到手边，不要弯腰去够。|To grab, bring the board up to your hand instead of reaching down.'],
      quiz: [
        ['U型池怎样排名？|How are halfpipe riders ranked?', ['最好一轮的分数|By their best run', '最快时间|By fastest time', '几轮分数相加|By adding all runs'], 0, '只取最好的一轮。|Only the best run counts.'],
        ['“高度”指什么？|What does “amplitude” mean?', ['飞出池沿多高|How high above the lip', '板有多长|Board length', '雪墙多厚|Wall thickness'], 0, '裁判从池沿往上看高度。|Judges measure it upward from the lip.'],
        ['落地时应该落在哪里？|Where is the best place to land?', ['雪墙上部的斜面|High on the wall', '池底平地|The flat bottom', '池沿平台|The deck'], 0, '落在墙上部才能保住速度，也更安全。|Landing high on the wall keeps speed and is safer.']],
      calls: [
        ['落地时手轻轻碰了一下雪，继续滑。|On landing, a hand lightly touches the snow and the rider goes on.', true, '可以继续，但会小扣分。|The run goes on, but a small deduction applies.'],
        ['选手第二轮摔倒，第一轮得了90分。|A rider crashes in run two after scoring 90 in run one.', false, '取最好一轮，90分仍然有效。|The best run counts, so the 90 stands.'],
        ['选手倒着滑进来起跳（反脚）。|A rider takes off riding backwards (“switch”).', false, '反脚更难，可以加分。|Riding switch is allowed and is harder.']],
      body: { n: '国际滑雪和单板滑雪联合会 FIS|International Ski and Snowboard Federation (FIS)', url: 'https://assets.fis-ski.com/f/252177/298852da13/fis_sb_fk-judgeshandbook_clean-fall-2023.pdf',
        ok: 'FIS 裁判手册（2023年秋版）：0–100整数分、五项标准、6–7名裁判去掉最高最低、U型池扣分范围。另在2025年秋版世界杯规则看到取最好一轮。|FIS Judges Handbook (fall 2023): 0–100 whole scores, five criteria, dropping high and low with 6–7 judges, halfpipe deduction ranges. Best-run format seen in the World Cup rules (fall 2025).',
        no: 'U型池尺寸、动作数量、时长和出发规定：2026年秋版规则全书只读到前面部分，这些按一般知识。|Pipe sizes, number of tricks, run length and start rules: only the first part of the fall 2026 rulebook could be read, so these are general knowledge.' },
      cmp: { side: 1, len: 170, wid: 20, olympic: true }, wiki: ['Half-pipe', '單板滑雪'], media: 'snowboard halfpipe competition',
      ctrl: { n: '起飞速度|Take-off speed', min: 1, max: 3, step: 1, val: 2, names: ['太慢|Too slow', '刚好|Just right', '太快|Too fast'] },
      out: function (v) { return [['飞出池沿|Height above lip', ['约1米|about 1 m', '约4米|about 4 m', '约5.5米，失控|about 5.5 m, out of control'][v - 1]], ['裁判分|Judges’ score', ['58.25', '91.50', '24.00'][v - 1]]]; },
      sky: '#9fc8ef', view: { at: [0, 4, 0], dist: 30, az: 8, el: 24 }, top: { dist: 46, at: [0, 0, 2] }, ref: [0, gy(24) + 9.5, 26], ump: [0, gy(24) + 9.5, 26],
      eye: 'a', sound: 'wind', hitSound: 'swish',
      things: [{ id: 'ba', pos: [0, gy(-34) + TOP[1], -34], make: function (K) { return board(K, '#ffd43b', '#e03131'); } }, { id: 'bb', pos: [TOP[0] + 2.6, gy(-22) + TOP[1], -22], make: function (K) { return board(K, '#1c6dd0', '#f8f9fa'); } }],
      players: [
        { id: 'a', on: 'ba', pos: [0, 0, 0], face: -90, base: 'xsBoard', shirt: '#e03131', shorts: '#343a40', long: true, longSleeves: true, helmet: '#f8f9fa', goggles: '#1b1f27', gloves: '#22262e', gloveR: 0.055, shoes: '#22262e', n: 5 },
        { id: 'b', on: 'bb', pos: [0, 0, 0], face: -90, base: 'xsBoardStand', shirt: '#1c6dd0', shorts: '#e9ecef', long: true, longSleeves: true, helmet: '#1c6dd0', goggles: '#1b1f27', gloves: '#22262e', gloveR: 0.055, shoes: '#22262e', n: 8, i: 3 },
        { id: 'j1', pos: [-1.6, gy(27) + 6.1, 26.4], face: 180, base: 'sit', shirt: '#343a40', shorts: '#222b3a', long: true, longSleeves: true, i: 1, noDisc: true },
        { id: 'j2', pos: [0, gy(27) + 6.1, 26.4], face: 180, base: 'sit', shirt: '#495057', shorts: '#222b3a', long: true, longSleeves: true, cap: '#1668d6', i: 2, noDisc: true },
        { id: 'j3', pos: [1.6, gy(27) + 6.1, 26.4], face: 180, base: 'sit', shirt: '#343a40', shorts: '#222b3a', long: true, longSleeves: true, i: 4, noDisc: true }],
      venue: function (K, V) {
        var M = K.m, tx = snowTex(), i;
        spray(K, 'ba', { size: 0.4, when: function () { return !K.xsAir; } });
        /* the pipe: floor, curved walls and decks in one surface */
        surf(K, 72, 44, function (u, v) {
          var z = lerp(-36, 20, v), a = (u - 0.5) * 2, w = 0.78;
          if (Math.abs(a) <= w) { var c = sec(a / w * LIP); return [c[0], gy(z) + c[1], z]; }
          var k = (Math.abs(a) - w) / (1 - w), g = a < 0 ? -1 : 1; return [g * (TOP[0] + 0.05 + k * 7), gy(z) + TOP[1] + 0.02 - k * k * 1.5, z];
        }, { map: tx }, { color: function (u) { var a = Math.abs(u - 0.5) * 2; return a > 0.78 ? '#d8e6f5' : a > 0.7 ? '#a9c6e6' : a < 0.24 ? '#c3d8ee' : '#b3cce8'; }, uv: function (u, v, p) { return [u * 9, p[2] / 4]; } });
        /* blue painted lines along both lips, and the outside slope */
        [-1, 1].forEach(function (s) { K.tube([[s * TOP[0], gy(-36) + TOP[1] + 0.05, -36], [s * TOP[0], gy(20) + TOP[1] + 0.05, 20]], 0.09, M.matte('#1c6dd0'), { sharp: true }); });
        surf(K, 40, 40, function (u, v) { var x = lerp(-90, 90, u), z = lerp(-60, 60, v), in_ = Math.abs(x) < 17 && z > -40 && z < 24; return [x, gy(z) + (in_ ? -1.2 : 1.6 + Math.sin(x * 0.2) * 0.8), z]; }, { map: tx }, { color: function () { return '#d3e2f3'; } });
        surf(K, 1, 1, function (u, v) { return [lerp(-17, 17, u), gy(-36) + TOP[1] + (v ? 0.0 : 2.5), v ? -36 : -52]; }, { color: '#d8e6f5' });
        mountains(K, [[-120, -10, -190, 100, 120], [60, 0, -230, 130, 150], [190, -20, -140, 100, 100], [-210, -30, -60, 90, 90]]);
        var tr = []; for (i = 0; i < 70; i++) { var sd = i % 2 ? 1 : -1, x = sd * (24 + rnd(i) * 45), z = -58 + rnd(i + 30) * 85; tr.push([x, gy(z) + 1.2, z]); } trees(K, tr);
        /* flags on the lip, spectators on the far deck */
        for (i = 0; i < 9; i++) [-1, 1].forEach(function (s) { var z = -32 + i * 6; K.rod([s * (TOP[0] + 4.6), gy(z) + TOP[1] - 0.6, z], [s * (TOP[0] + 4.6), gy(z) + TOP[1] + 1.4, z], 0.02, M.plastic('#e8590c')); });
        var cr = []; for (i = 0; i < 90; i++) { var q = i % 2 ? 1 : -1, zz = -34 + rnd(i) * 50, off = 5 + rnd(i + 9) * 1.6; cr.push([q * (TOP[0] + off), gy(zz) + TOP[1] - 0.95, zz]); } crowd(K, cr);
        [-1, 1].forEach(function (s) { fence(K, [-34, -24, -14, -4, 6, 16].map(function (z) { return [s * (TOP[0] + 4.6), gy(z) + TOP[1] - 0.6, z]; }), 0.9, { color: '#f76707', every: 9 }); });
        /* start arch */
        var ys = gy(-36) + TOP[1]; [-4, 4].forEach(function (x) { K.cyl(0.25, 0.3, 3.6, M.plastic('#1668d6'), [x, ys + 1.7, -37]); }); K.box(8.5, 0.9, 0.4, M.plastic('#1668d6'), [0, ys + 3.7, -37]); sign(K, 'U型池 HALFPIPE', 7, 0.8, [0, ys + 3.7, -36.77], { bg: '#1668d6' });
        /* judges' cabin at the bottom of the pipe */
        var yj = gy(27) + 6; K.box(5.4, 0.2, 3, M.wood('#b98a58'), [0, yj, 27]); [[-2.5, 25.8], [2.5, 25.8], [-2.5, 28.2], [2.5, 28.2]].forEach(function (p) { K.rod([p[0], yj - 7, p[1]], [p[0], yj + 2.4, p[1]], 0.08, M.metal('#8d99a8')); });
        K.box(5.6, 0.14, 3.2, M.plastic('#1668d6'), [0, yj + 2.45, 27]); K.box(5, 0.75, 0.08, M.plastic('#f1f3f5'), [0, yj + 0.45, 25.75]);
        K.label('池沿|Lip', [-TOP[0], gy(-10) + TOP[1] + 0.2, -10], { to: 1 });
        K.label('雪墙高约6.7米|Wall about 6.7 m high', [TOP[0] - 1, gy(-2) + 3.4, -2], { to: 2 });
        K.label('裁判席|Judges', [0, yj + 2.8, 25.6], { from: 2 });
        K.on(function (S, play) { var o = play.actors[S.step === 3 ? 'bb' : 'ba'].obj.position, a = play.actors; ['a', 'b'].forEach(function (k) { a[k].a.neck.rotation.y = 0.75; });
          item.view.at = [o.x, o.y + 0.6, o.z]; item.look = [o.x * 0.3, o.y - 3, o.z + 9]; K.xsAir = o.y > gy(o.z) + TOP[1] - 1.6; });
      },
      play: function (v) {
        var hg = [1.1, 4.1, 5.4][v - 1], Ta = [0.95, 1.8, 2.06][v - 1], spin = [0, 2 * PI, 2 * PI][v - 1];
        /* step 1: drop in from the deck and cross to the right wall */
        var z1 = -30, s1 = ride(1.5, 1.5 + Tc, function (t) { return trip(1, z1, t - 1.5); }, 0.05), za = z1 + Vz * Tc;
        s1 = s1.concat(ride(1.5 + Tc + 0.01, 1.5 + Tc + 1.3, function (t) { return air(1, za, t - 1.5 - Tc, 1.3, 2.1, 0); }, 0.05));
        var zb = za + Vz * 1.3;
        var s2 = ride(0, Tc, function (t) { return trip(-1, -22, t); }, 0.05), zc = -22 + Vz * Tc; s2 = s2.concat(ride(Tc + 0.01, Tc + 1.6, function (t) { return air(-1, zc, t - Tc, 1.6, 3.2, 0); }, 0.05), ride(Tc + 1.62, 2 * Tc + 1.6, function (t) { return trip(1, zc + Vz * 1.6, t - Tc - 1.6); }, 0.05));
        var z3 = -14, zd = z3 + Vz * Tc, ze = zd + Vz * Ta;
        var s3 = ride(0, Tc, function (t) { return trip(1, z3, t); }, 0.05).concat(ride(Tc + 0.01, Tc + Ta, function (t) { return air(1, zd, t - Tc, Ta, hg, spin, v === 1 ? 0 : 0.6); }, 0.04));
        var end3 = Tc + Ta;
        if (v !== 3) s3 = s3.concat(ride(end3 + 0.02, end3 + Tc, function (t) { return trip(-1, ze, t - end3); }, 0.05));
        else s3 = s3.concat(ride(end3 + 0.02, end3 + 1.6, function (t) { var u = (t - end3) / 1.6, s = LIP * (1 - sm(u * 1.15)) + 1.2 * sm(u), fr = surfAt(s, ze + 5 * (1 - (1 - u) * (1 - u))); return { p: fr.p, f: dn.clone().multiplyScalar(Math.cos(u * 3)).addScaledVector(fr.t, -Math.sin(u * 3 + 0.8)), u: fr.n }; }, 0.05));
        var res = [
          { c: '速度太慢：只飞出池沿约1米，做不出转体，分数低。|Too slow: only about 1 m above the lip, no time to spin, so a low score.', b: '58.25 分|58.25 points', col: '#e8590c' },
          { c: '速度刚好：飞出约4米，抓板转体360度，稳稳落在墙上部。裁判给高分！|Just right: about 4 m above the lip, a grabbed 360 and a clean landing high on the wall. Big score!', b: '91.50 分！|91.50 points!', col: '#2f9e44' },
          { c: '速度太快：飞得太高、转过了头，落地摔倒，每位裁判都重扣分。|Too fast: too high and out of control. A crash on landing means big deductions from every judge.', b: '摔倒：24.00 分|Crash: 24.00 points', col: '#d9480f' }][v - 1];
        /* blue's run in step 4 ends sitting in the snow */
        var zf = -14 + Vz * Tc, s4 = ride(0, Tc, function (t) { return trip(1, -14, t); }, 0.05).concat(ride(Tc + 0.01, Tc + 1.5, function (t) { return air(1, zf, t - Tc, 1.5, 2.6, 0); }, 0.05), ride(Tc + 1.52, Tc + 3, function (t) { var u = (t - Tc - 1.5) / 1.5, s = LIP * (1 - u * (2 - u)), fr = surfAt(s, zf + Vz * 1.5 + 5 * u * (2 - u)), d = fr.t.clone().multiplyScalar(-5 * (1 - u)).addScaledVector(dn, 2.4); return { p: fr.p, f: d, u: fr.n }; }, 0.05));
        var mid = (Tc + Ta / 2);
        return [
          { d: 5.2, shot: 0.2, c: '入池：红方从平台滑进U型池，沿着雪墙冲下去加速，再冲上对面的墙。|Drop in: Red rides off the deck, down one wall for speed and up the other.',
            score: [[0, '第二轮：目前最好 84.00|Run 2: best so far 84.00']],
            who: { ba: [[0, [-TOP[0] - 1.0, gy(-31) + TOP[1] + 0.02, -31], { rot: [0.05, 1.2, 0], face: 0 }], [1.4, [-TOP[0], gy(-30) + TOP[1], -30], { rot: [0.35, 1.3, 0], ease: 'in' }]].concat(s1), a: [[0, null, { base: 'xsBoardStand' }], [1.0, null, { base: 'xsBoard' }]] },
            act: [[1.5 + Tc + 0.65, 'a', 'pose', { p: GRAB, dur: 1.1 }]], cam: { follow: 'ba', az: 18, el: 16, dist: 15 } },
          { d: 4.6, shot: 0.47, c: '空中动作：飞出池沿，后手抓住板边，保持身体稳定。|Trick: fly above the lip, grab the edge of the board with the back hand and stay steady.',
            who: { ba: s2 }, act: [[Tc + 0.8, 'a', 'pose', { p: GRAB, dur: 1.35 }]], cam: { follow: 'ba', az: 14, el: 6, dist: 12 }, close: { follow: 'ba', az: 60, el: 8, dist: 5.5 } },
          { d: 5.4, slow: 0.6, shot: (Tc + Ta * 0.5) / 5.4, c: res.c, who: { ba: s3 },
            act: [[mid, 'a', 'pose', { p: v === 1 ? { y: 0.55, lean: 0.5 } : GRAB, dur: Ta * 0.95 }]].concat(v === 3 ? [[end3 + 0.45, 'a', 'pose', { p: { y: 0.9, lift: -0.62, roll: 0, pitch: -1.25, lean: 0.3, rh: [-0.7, 1.2, 0.2], lh: [0.7, 1.3, 0.1] }, dur: 0.9, hold: true }]] : v === 2 ? [[4.9, 'a', 'armUp']] : []),
            banner: [[end3 + 0.5, res.b, res.col]], score: [[0, '红方这一轮打分中…|Red: run being judged…'], [end3 + 0.5, '红 ' + ['58.25', '91.50', '24.00'][v - 1] + '|Red ' + ['58.25', '91.50', '24.00'][v - 1]]], snd: [[Tc, 'swish'], [end3, v === 3 ? 'thud' : 'cheer']],
            cam: { follow: 'ba', az: -10, el: 7, dist: 13 }, close: { follow: 'ba', az: -55, el: 6, dist: 5 }, top: { dist: 34, at: [2, 0, -4] } },
          { d: 5, shot: 0.72, c: '失误示例：蓝方落地时重心太靠后，臀部坐到雪上滑下来。重大失误，扣21–25分。|Mistake: Blue lands too far back and slides down on the seat. A major mistake: 21–25 points off.',
            who: { bb: s4, b: [[0, null, { base: 'xsBoard' }]] }, act: [[Tc + 0.75, 'b', 'pose', { p: GRAB, dur: 1.2 }], [Tc + 2.0, 'b', 'pose', { p: { y: 0.24, lean: -0.35, twist: 0, head: 0.2, rh: [-0.55, 0.12, -0.35], lh: [0.55, 0.3, -0.3], rf: [-0.29, 0.03, 0.42], lf: [0.29, 0.03, 0.42] }, dur: 1.0, hold: true }]],
            banner: [[3.1, '重大失误：扣21–25分|Major mistake: −21 to −25', '#d6336c']], score: [[0, '蓝方出场|Blue’s run'], [3.4, '蓝 52.75|Blue 52.75']], snd: [[2.9, 'thud']],
            cam: { follow: 'bb', az: -6, el: 16, dist: 12 } },
          { d: 5, shot: 0.6, c: '结束：三轮滑完，每人取最好一轮。红方分数最高，获得冠军。|The end: after the runs, each rider’s best one counts. Red has the highest score and wins.',
            who: { ba: [[0, [-2.4, gy(6), 6], { rot: [0.29, 1.35, 0], face: 0 }], [2.4, [-0.9, gy(13), 13], { rot: [0.05, 1.45, 0.28], ease: 'out' }]], bb: [[0, [1.4, gy(14.2), 14.2], { rot: [0.02, 1.7, 0.28] }]], a: [[0, null, { base: 'xsBoardStand' }]], b: [[0, null, { base: 'xsBoardStand' }]] },
            act: [[3.0, 'a', 'cheer', { dur: 2.4 }], [3.4, 'b', 'armUp'], [2.6, 'j2', 'cheer']], score: [[0, '最好一轮：红 ' + (v === 2 ? '91.50' : '84.00') + '　蓝 79.25|Best run: Red ' + (v === 2 ? '91.50' : '84.00') + ', Blue 79.25']], banner: [[0.4, '比赛结束：红方夺冠|Contest over: Red wins', '#1668d6', 4]], snd: [[0.3, 'cheer']],
            cam: { at: [0, gy(13) + 1, 13], az: 62, el: 10, dist: 9 } }];
      }
    };
    function board(K, c1, c2) {
      var g = K.group([0, 0, 0]), M = K.m, m = K.box(0.27, 0.018, 1.2, M.gloss(c1), [0, 0.012, 0], { p: g, r: 0.004 });
      [-1, 1].forEach(function (s) { var t = K.cyl(0.135, 0.135, 0.018, M.gloss(c2), [0, 0.035, s * 0.63], { p: g, seg: 24 }); t.rotation.x = -s * 0.28; K.box(0.2, 0.05, 0.12, M.black(), [0, 0.045, s * 0.29], { p: g }); K.box(0.27, 0.02, 0.16, M.gloss(c2), [0, 0.013, s * 0.5], { p: g, r: 0 }); });
      return g;
    }
    H.item(item);
  })();
})();
