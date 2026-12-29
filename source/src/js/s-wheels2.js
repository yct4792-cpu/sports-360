/* World Sports 360 — formula racing, motorcycle racing, karting. Uses the path helpers in s-wheels.js (S360.ride). */
(function () {
  'use strict';
  var H = window.S360, T = window.THREE, PI = Math.PI, R = H.ride, say = R.say, base = R.base;

  function wheel(K, g, x, y, z, r, w) {
    var h = K.group([x, y, z], { p: g }), M = K.m;
    K.cyl(r, r, w, M.matte('#15171c'), [0, 0, 0], { p: h, rz: PI / 2, seg: 22 });
    K.cyl(r * 0.55, r * 0.55, w + 0.012, M.metal('#cbd5e1'), [0, 0, 0], { p: h, rz: PI / 2, seg: 14 });
    K.box(w + 0.03, r * 1.0, r * 0.14, M.matte('#475569'), [0, 0, 0], { p: h });
    return h;
  }
  function spin(K, id, list, r) { K.on(function (S, play) { var a = R.dist(play, id) / r; list.forEach(function (w) { w.rotation.x = a; }); }); }
  function car(id, col, helm) {
    return function (K) {
      var g = K.group([0, 0, 0]), M = K.m, c = M.gloss(col), dk = M.matte('#1b1f27');
      K.box(0.9, 0.24, 3.0, c, [0, 0.36, -0.2], { p: g, r: 0.08 }); K.box(0.4, 0.18, 1.6, c, [0, 0.34, 2.0], { p: g, r: 0.08 });
      [-0.62, 0.62].forEach(function (x) { K.box(0.44, 0.3, 1.5, c, [x, 0.38, -0.45], { p: g, r: 0.14 }); });
      K.box(1.9, 0.05, 0.55, dk, [0, 0.14, 2.75], { p: g }); [-0.95, 0.95].forEach(function (x) { K.box(0.05, 0.24, 0.55, c, [x, 0.24, 2.75], { p: g }); });
      K.box(1.3, 0.06, 0.5, c, [0, 0.98, -2.05], { p: g }); [-0.66, 0.66].forEach(function (x) { K.box(0.05, 0.5, 0.6, dk, [x, 0.78, -2.05], { p: g }); });
      K.box(0.5, 0.42, 1.1, c, [0, 0.66, -1.05], { p: g, r: 0.16 }); K.box(0.52, 0.06, 0.8, dk, [0, 0.5, 0.25], { p: g });
      K.ball(0.17, M.gloss(helm), [0, 0.72, 0.1], { p: g }); K.box(0.22, 0.07, 0.05, dk, [0, 0.73, 0.26], { p: g });
      K.tube([[-0.26, 0.6, -0.3], [-0.2, 0.92, 0.2], [0, 0.94, 0.55], [0.2, 0.92, 0.2], [0.26, 0.6, -0.3]], 0.035, dk, { p: g }); K.rod([0, 0.45, 0.55], [0, 0.94, 0.55], 0.03, dk, { p: g });
      var w = [wheel(K, g, -0.82, 0.34, 1.9, 0.34, 0.36), wheel(K, g, 0.82, 0.34, 1.9, 0.34, 0.36), wheel(K, g, -0.85, 0.35, -1.6, 0.35, 0.44), wheel(K, g, 0.85, 0.35, -1.6, 0.35, 0.44)];
      [1.9, -1.6].forEach(function (z) { K.rod([-0.72, 0.36, z], [0.72, 0.36, z], 0.03, dk, { p: g }); });
      spin(K, id, w, 0.34);
      return g;
    };
  }
  function moto(id, col) {
    return function (K) {
      var g = K.group([0, 0, 0]), M = K.m, c = M.gloss(col), dk = M.matte('#1b1f27');
      var w = [wheel(K, g, 0, 0.31, 0.72, 0.3, 0.12), wheel(K, g, 0, 0.31, -0.72, 0.3, 0.19)];
      var body = K.ball(1, c, [0, 0.66, 0.12], { p: g }); body.scale.set(0.2, 0.27, 0.62);
      var nose = K.ball(1, c, [0, 0.82, 0.62], { p: g }); nose.scale.set(0.18, 0.2, 0.22);
      K.box(0.2, 0.14, 0.14, M.matte('#8ab6d6'), [0, 1.0, 0.6], { p: g, rx: -0.6 });
      K.box(0.26, 0.14, 0.6, c, [0, 0.76, -0.55], { p: g, rx: -0.2, r: 0.06 }); K.box(0.22, 0.08, 0.34, dk, [0, 0.8, -0.3], { p: g });
      K.box(0.28, 0.24, 0.5, dk, [0, 0.4, 0.02], { p: g, r: 0.06 });
      [-0.09, 0.09].forEach(function (x) { K.rod([x, 0.31, 0.72], [x, 0.9, 0.5], 0.028, M.metal('#cbd5e1'), { p: g }); K.rod([x, 0.31, -0.72], [x, 0.45, -0.1], 0.03, dk, { p: g }); });
      K.rod([-0.3, 0.9, 0.5], [0.3, 0.9, 0.5], 0.016, dk, { p: g }); K.rod([0.15, 0.36, -0.2], [0.16, 0.52, -0.95], 0.045, M.metal('#94a3b8'), { p: g });
      spin(K, id, w, 0.3);
      return g;
    };
  }
  function kart(id, col) {
    return function (K) {
      var g = K.group([0, 0, 0]), M = K.m, c = M.gloss(col), dk = M.matte('#1b1f27'), tube = M.metal('#64748b');
      K.box(0.8, 0.03, 1.5, dk, [0, 0.09, 0], { p: g });
      [-0.36, 0.36].forEach(function (x) { K.rod([x, 0.11, -0.7], [x, 0.11, 0.7], 0.025, tube, { p: g }); K.box(0.2, 0.14, 0.75, c, [x * 1.7, 0.17, -0.02], { p: g, r: 0.05 }); });
      K.box(0.85, 0.12, 0.3, c, [0, 0.16, 0.83], { p: g, r: 0.05 }); K.box(0.36, 0.26, 0.05, c, [0, 0.34, 0.5], { p: g, rx: -0.5 }); K.box(1.0, 0.07, 0.14, c, [0, 0.14, -0.84], { p: g });
      K.box(0.36, 0.06, 0.34, dk, [0, 0.17, -0.3], { p: g }); K.box(0.36, 0.34, 0.06, dk, [0, 0.34, -0.5], { p: g, rx: -0.3 });
      K.rod([0, 0.12, 0.42], [0, 0.52, 0.2], 0.018, tube, { p: g }); K.torus(0.14, 0.02, dk, [0, 0.54, 0.19], { p: g, rx: -0.9 });
      K.box(0.2, 0.2, 0.3, tube, [0.34, 0.22, -0.55], { p: g });
      var w = [wheel(K, g, -0.5, 0.13, 0.55, 0.13, 0.14), wheel(K, g, 0.5, 0.13, 0.55, 0.13, 0.14), wheel(K, g, -0.55, 0.15, -0.55, 0.15, 0.2), wheel(K, g, 0.55, 0.15, -0.55, 0.15, 0.2)];
      spin(K, id, w, 0.14);
      return g;
    };
  }
  H.loops.moto = function () { return H.pose({ y: 0.9, lean: 0.95, head: -0.75, rh: [-0.24, 0.9, 0.62], lh: [0.24, 0.9, 0.62], rf: [-0.2, 0.34, -0.18], lf: [0.2, 0.34, -0.18] }); };
  H.loops.motoknee = function () { var p = H.loops.moto(); p.tilt = -0.35; p.rf = [-0.5, 0.45, 0.05]; return p; };
  H.loops.motoup = function () { return H.pose({ y: 0.95, lean: 0.25, rh: [-0.55, 1.9, 0.1], lh: [0.22, 0.95, 0.55], rf: [-0.2, 0.34, -0.1], lf: [0.2, 0.34, -0.1] }); };
  H.loops.kartsit = function () { return H.pose({ y: 0.32, lean: -0.2, head: 0.15, rh: [-0.14, 0.55, 0.3], lh: [0.14, 0.55, 0.3], rf: [-0.14, 0.14, 0.62], lf: [0.14, 0.14, 0.62] }); };

  /* a rounded-rectangle circuit driven anticlockwise; home straight on x=+half width */
  function circuit(S1, S2, rad) {
    var X = S2 / 2 + rad, P = R.path([X, S1 / 2, 180], [['l', S1], ['a', rad, 90], ['l', S2], ['a', rad, 90], ['l', S1], ['a', rad, 90], ['l', S2], ['a', rad, 90]]);
    P.S1 = S1; P.S2 = S2; P.rad = rad; P.X = X; P.q = PI / 2 * rad;
    return P;
  }
  function track(K, V, P, w, o) {
    var M = K.m, i;
    V.ground({ tex: 'grass', color: '#6aa84f', size: o.size || 500 });
    R.ribbon(K, P, w, 0.03, M.matte('#5b6170'), 0, P.len);
    [-w / 2 + 0.15, w / 2 - 0.15].forEach(function (d) { R.ribbon(K, P, 0.18, 0.04, M.matte('#f8f9fa'), 0, P.len, d); });
    /* red and white kerbs on the corners */
    var c0 = [P.S1, P.S1 + P.q + P.S2, 2 * P.S1 + 2 * P.q + P.S2, 2 * P.S1 + 3 * P.q + 2 * P.S2];
    c0.forEach(function (s0) { for (i = 0; i < P.q; i += o.kerb) { var col = M.matte(Math.round(i / o.kerb) % 2 ? '#f8f9fa' : '#d62828'); R.ribbon(K, P, o.kw, 0.045, col, s0 + i, s0 + i + o.kerb, -w / 2 - o.kw / 2); R.ribbon(K, P, o.kw, 0.045, col, s0 + i, s0 + i + o.kerb, w / 2 + o.kw / 2); } });
    for (i = 0; i < 8; i++) K.box(w / 8, 0.012, o.kw, M.matte(i % 2 ? '#111111' : '#f8f9fa'), [P.X - w / 2 + w / 16 + i * w / 8, 0.05, o.line], { r: 0 });
    for (i = 0; i < 8; i++) K.box(w / 8, 0.012, o.kw, M.matte(i % 2 ? '#f8f9fa' : '#111111'), [P.X - w / 2 + w / 16 + i * w / 8, 0.05, o.line - o.kw], { r: 0 });
    for (i = -6; i <= 6; i++) { R.tree(K, P.X + w + o.tree + H.rnd(i + 8) * 8, i * P.S1 / 11, 4 + H.rnd(i + 20) * 3); R.tree(K, (H.rnd(i + 3) - 0.5) * P.S2 * 0.6, i * P.S1 / 14, 3.5 + H.rnd(i + 30) * 2); }
  }
  /* start lights: five red lamps come on one by one in step 1, then all go out */
  function lights(K, x, y, z, go) {
    var M = K.m; K.box(2.6, 0.5, 0.2, M.matte('#111827'), [x, y, z]);
    var on = [0, 1, 2, 3, 4].map(function (i) { return K.ball(0.16, new T.MeshBasicMaterial({ color: '#ff2d2d' }), [x - 1 + i * 0.5, y, z + 0.12]); });
    [0, 1, 2, 3, 4].forEach(function (i) { K.ball(0.14, M.matte('#3b0d0d'), [x - 1 + i * 0.5, y, z + 0.08]); });
    K.on(function (S) { on.forEach(function (b, i) { b.visible = S.step === 0 && S.tau > 0.5 + i * 0.45 && S.tau < go; }); });
  }
  function gantry(K, x, w, z, h) { [-w / 2 - 0.5, w / 2 + 0.5].forEach(function (d) { K.rod([x + d, 0, z], [x + d, h + 0.4, z], 0.14, K.m.metal('#94a3b8')); }); K.box(w + 1.4, 0.25, 0.25, K.m.metal('#94a3b8'), [x, h + 0.4, z]); }
  function chequered(K, x, y, z) {
    var g = K.group([x, y, z]), M = K.m; K.rod([0, 0, 0], [0, 1.4, 0], 0.03, M.metal('#cbd5e1'), { p: g });
    for (var i = 0; i < 5; i++) for (var j = 0; j < 4; j++) K.box(0.02, 0.18, 0.18, M.matte((i + j) % 2 ? '#111111' : '#ffffff'), [0, 1.35 - j * 0.18, 0.1 + i * 0.18], { p: g });
    K.on(function (S) { g.visible = S.step === 4; g.rotation.z = Math.sin(S.t * 6) * 0.45; });
  }
  function offKeys(P, pts, o) { return R.keys(P, pts, o); }

  /* one racing sport: the same five moments, with each machine's own numbers */
  function race(cfg) {
    var P = cfg.P, W = cfg.w, S1 = P.S1, q = P.q, sc = cfg.scale, o = cfg.o || {};
    var ids = ['va', 'vb', 'vc'], cols = ['#c92a2a', '#1d4ed8', '#f08c00'];
    var gridS = S1 / 2 - cfg.line, grid = [[gridS, -W / 5], [gridS - cfg.gap, W / 5], [gridS - cfg.gap * 2, -W / 5]];
    var spec = cfg.info;
    var players = cfg.riders ? ids.map(function (id, i) { var p = H.pl(['a', 'b', 'c'][i], i === 1 ? 'b' : 'r', [0, 0, 0], { base: cfg.riders, face: 0, on: id, noDisc: true, long: true, longSleeves: true, shirt: cols[i], shorts: cols[i], gloves: '#111827', shoes: '#111827', cap: cols[i], i: i }); p.pos = cfg.seat; return p; }) : [];
    players.push(R.marshal('u', [P.X - W / 2 - cfg.kw - 0.8, cfg.line - 2], 90));
    var things = ids.map(function (id, i) { var g = P.at(grid[i][0], grid[i][1]); return { id: id, pos: [g.x, 0, g.z], face: 180, make: cfg.make(id, cols[i], ['#ffd43b', '#f8f9fa', '#111827'][i]) }; });
    for (var k in o) spec[k] = o[k];
    Object.assign(spec, {
      things: things, players: players, eye: cfg.riders ? 'a' : 'va', sound: 'crowd', shadow: 30,
      view: { at: [0, 0.8, 0], dist: cfg.dist, az: 40, el: 18 }, top: { dist: cfg.topDist, at: [0, 0, 0] }, ump: [P.X - W - 4, 3, cfg.line], close: { follow: 'va', az: 66, el: 14, dist: cfg.dist * 0.6 },
      venue: function (K, V) {
        track(K, V, P, W, { kerb: cfg.kerb, kw: cfg.kw, line: cfg.line, size: cfg.size, tree: cfg.tree });
        gantry(K, P.X, W, cfg.line - 1, cfg.gantry); lights(K, P.X, cfg.gantry, cfg.line - 1, 3.4); chequered(K, P.X - W / 2 - cfg.kw - 0.3, 1, cfg.line);
        V.board(cfg.board, [P.X + W / 2 + cfg.kw + 4, 2.2, -6], { w: 7, ry: -PI / 2 });
        (cfg.labels || []).forEach(function (l) { K.label(l[0], l[1], l[2]); });
      },
      play: function (v) {
        function who(list, extra) { var r = {}; ids.forEach(function (id, i) { r[id] = offKeys(P, list[i], { roll: cfg.lean }); }); if (cfg.riders) ['a', 'b', 'c'].forEach(function (id, i) { r[id] = [base(0.01, (extra && extra[id]) || cfg.riders)]; }); return r; }
        var x = W * 0.36, c1 = S1, v1 = cfg.speed;
        /* 1: start */
        var w1 = who(grid.map(function (g, i) { return [[0.01, g[0], g[1]], [3.4 + i * 0.05, g[0], g[1]], [5.4, g[0] + v1 * 0.9 * (1 - i * 0.05), g[1]]]; }));
        /* 2: the racing line through a corner: outside, apex, outside */
        var s0 = c1 - v1 * 1.6, t2 = 5.4, lap = function (d, off) { return [[0.01, s0 - d, x + off * 0.2], [1.4, c1 - d - q * 0.05, x + off * 0.1], [1.4 + q * 0.55 / (v1 * 0.62), c1 - d + q * 0.5, -x + off * 0.1], [1.4 + q * 1.1 / (v1 * 0.62), c1 - d + q * 1.05, x * 0.9 + off * 0.1], [t2 + 0.6, c1 - d + q * 1.05 + (t2 + 0.6 - 1.4 - q * 1.1 / (v1 * 0.62)) * v1, x * 0.6]]; };
        var w2 = who([lap(0, 0), lap(cfg.gap * 1.2, 0.3), lap(cfg.gap * 2.4, -0.3)], cfg.knee ? { a: cfg.knee, b: cfg.knee, c: cfg.knee } : null);
        /* 3: overtake under braking */
        var b0 = c1 - v1 * 1.9, mid = c1 + q * 0.5, out = c1 + q * 1.05;
        var res = [cfg.late, cfg.good, cfg.early][v - 1];
        var A = [[[0.01, b0 - cfg.gap, x], [1.3, c1 - v1 * 0.5, -x], [2.6, c1 + q * 0.35, -x * 0.4], [3.6, mid + q * 0.3, W * 0.5 + cfg.kw], [5.4, out + v1 * 0.7, x]],
          [[0.01, b0 - cfg.gap, x], [1.4, c1 - v1 * 0.45, -x], [2.7, mid, -x], [3.8, out + v1 * 0.15, x * 0.3], [5.4, out + v1 * 1.45, x * 0.6]],
          [[0.01, b0 - cfg.gap, x], [1.5, c1 - v1 * 0.8, x * 0.4], [3.0, mid - q * 0.25, -x * 0.5], [5.4, out + v1 * 0.55, x * 0.7]]][v - 1];
        var B = [[0.01, b0, x], [1.4, c1 - v1 * 0.35, x], [2.9, mid, x * (v === 2 ? 0.7 : -0.8)], [4.0, out, x], [5.4, out + v1 * (v === 2 ? 0.85 : 1.1), x * 0.7]];
        var w3 = who([A, B, [[0.01, b0 - cfg.gap * 2.6, x], [5.4, c1 + q * 0.6, -x * 0.6]]]);
        /* 4: foul */
        var f = cfg.foul, w4 = who(f.paths(P, W, x, v1, grid), f.bases);
        /* 5: finish */
        var lineS = gridS + cfg.lineAhead;
        var w5 = who([[[0.01, lineS - v1 * 1.6, x * 0.3], [5, lineS + v1 * 2.2, x * 0.3]], [[0.01, lineS - v1 * 1.6 - cfg.gap, -x * 0.4], [5, lineS + v1 * 2.0 - cfg.gap, -x * 0.4]], [[0.01, lineS - v1 * 1.6 - cfg.gap * 2.4, x * 0.5], [5, lineS + v1 * 1.8 - cfg.gap * 2.4, x * 0.5]]], cfg.win ? { a: cfg.win } : null);
        var d = cfg.dist;
        return [
          { d: 5.4, c: cfg.startText, shot: 0.7, score: [[0, say('起步', 'Start')]], snd: [[0.5, 'beep'], [0.95, 'beep'], [1.4, 'beep'], [1.85, 'beep'], [2.3, 'beep'], [3.4, 'whistle']], who: w1, cam: { follow: 'va', az: 28, el: 20, dist: d * 1.15 } },
          { d: t2 + 0.6, c: cfg.lineText, shot: 0.36, slow: 0.7, who: w2, score: [[0, say('走线', 'Racing line')]], cam: { follow: 'va', az: 24, el: 30, dist: d * 1.35 } },
          { d: 5.4, c: res[0], shot: v === 1 ? 0.62 : 0.55, slow: 0.6, banner: [[3.6, res[1], v === 2 ? '#2f9e44' : '#e8590c']], snd: [[1.3, 'swish'], [3.6, v === 2 ? 'cheer' : 'beep']], who: w3, cam: { follow: 'va', az: -10, el: 30, dist: d * 1.4 } },
          { d: f.d || 5.4, c: f.c, shot: f.shot || 0.55, score: [[0, say('裁判裁定', 'Stewards')]], banner: [[f.t, f.b, '#d6336c']], snd: [[f.t, 'whistle']], who: w4, cam: f.cam },
          { d: 5, c: cfg.endText, shot: 0.42, score: [[0, say('冠军：红色', 'Winner: Red')]], banner: [[2.2, '方格旗：红色获胜|Chequered flag: Red wins', '#1668d6', 3]], snd: [[2.0, 'cheer']], who: w5, cam: { at: [P.X, 0.8, cfg.line - 2], az: cfg.endAz || -34, el: 16, dist: d * 1.5 } }
        ];
      }
    });
    H.sport(spec);
  }

  /* ---------- formula racing ---------- */
  var FP = circuit(150, 50, 24);
  race({
    P: FP, w: 14, line: 30, gap: 8, speed: 24, scale: 1, kerb: 3, kw: 1.2, lineAhead: 0, gantry: 6, dist: 13, topDist: 250, size: 700, tree: 6, make: function (id, col, helm) { return car(id, col, helm); }, board: '方程式赛车 FORMULA', lean: null,
    labels: [['起步灯|Start lights', [FP.X, 7, 29], { to: 0 }], ['弯心 apex|Apex', [FP.X - 26, 1, -76], { from: 1, to: 1 }]],
    startText: '起步：五盏红灯逐一亮起，全部熄灭的瞬间出发。|Start: five red lights come on one by one; go the instant they all go out.', lineText: '赛车线：弯前走外侧，切向弯心，出弯再放到外侧，让弯道半径最大。|Racing line: wide on entry, clip the apex, run wide on exit to straighten the corner.',
    late: ['刹车太晚：红车冲过弯心、跑到路肩外，让出了位置。|Braked too late: Red overshoots the apex and runs off, losing the place.', '冲出赛道|Runs wide'], good: ['晚刹车但刚好：从内侧切入，抢到弯心，完成超车！|Late but perfect: Red dives inside, owns the apex and completes the pass!', '超车成功|Overtake!'], early: ['刹车太早：没能靠近前车，超车机会错过。|Braked too early: Red never gets alongside.', '没超过|No pass'],
    foul: { t: 3.0, shot: 0.52, c: '赛道限制：四个轮子都离开赛道白线，抄近路获利——罚时。|Track limits: all four wheels leave the track and gain time, so a time penalty.', b: '超出赛道限制：罚时|Track limits: time penalty', cam: { follow: 'va', az: -20, el: 42, dist: 22 },
      paths: function (P, W, x, v1) { var c = P.S1; return [[[0.01, c - v1 * 1.4, x], [1.6, c, -x], [2.8, c + P.q * 0.5, -W / 2 - 4], [4.0, c + P.q, -x * 0.2], [5.4, c + P.q + v1 * 1.3, x * 0.5]], [[0.01, c - v1 * 1.1, x * 0.4], [5.4, c + P.q + v1 * 1.0, x * 0.4]], [[0.01, c - v1 * 2.4, x * 0.6], [5.4, c + P.q * 0.4, -x * 0.4]]]; } },
    endText: '结束：第一辆冲过终点线，方格旗挥动。|Finish: the first car across the line takes the chequered flag.',
    info: {
      id: 'formula-racing', fam: 'motor', region: 'europe', e: '🏎️', n: '方程式赛车|Formula racing',
      what: '单座开轮赛车在赛道上竞速，F1是最高级别。|Single-seat open-wheel cars racing on circuits; Formula One is the top level.',
      how: ['排位赛决定发车顺序。|Qualifying sets the grid.', '红灯全灭起步。|Start when the red lights go out.', '沿赛车线过弯。|Follow the racing line.', '刹车区超车。|Overtake under braking.', '进站换胎，冲线。|Pit for tyres, then take the flag.'],
      rules: ['正赛是超过305公里的最少圈数（摩纳哥260公里）。|A race is the fewest laps over 305 km (260 km in Monaco).', '正赛通常限时2小时。|There is a two-hour limit.', '黄旗要减速并准备停车。|Yellow flags mean slow down and be ready to stop.', '维修区限速80公里/小时。|The pit lane limit is 80 km/h.', '必须留在赛道内。|Drivers must stay within the track.'],
      score: '前十名得分，冠军25分。|The top ten score; the winner gets 25.',
      fouls: ['超出赛道限制。|Exceeding track limits.', '抢跑。|Jumping the start.', '危险驾驶、维修区超速。|Dangerous driving or pit-lane speeding.'],
      field: '封闭赛道，每圈约3–7公里。|Closed circuits, roughly 3–7 km per lap.', equip: '赛车、头盔、防火服、头颈保护。|Car, helmet, fireproof suit, head-and-neck restraint.',
      squad: '每支车队两辆车。|Two cars per team.', time: '约1.5–2小时。|About 1.5–2 hours.',
      hist: 'F1世界锦标赛1950年开始。|The Formula One World Championship began in 1950.',
      year: 1950, place: ['银石, 英国|Silverstone, England', 52.07, -1.02],
      comps: ['F1 世界锦标赛|FIA Formula One World Championship', 'F2、F3 锦标赛|FIA Formula 2 and Formula 3', '新加坡与阿布扎比夜赛|Night races such as Singapore'],
      safety: '只在合法赛道上、有执照和装备时驾驶。|Race only on circuits with a licence and full kit, never on public roads.',
      tips: ['从卡丁车开始。|Start in karts.', '练习平顺刹车和油门。|Practise smooth braking and throttle.', '眼睛看弯道出口。|Look to the corner exit.'],
      quiz: [['起步信号？|The start signal?', '红灯全部熄灭|All red lights go out', '绿旗挥动|A green flag', '喇叭响|A horn', '五盏红灯。|Five red lights.'], ['冠军得几分？|Points for a win?', '25分|25', '10分|10', '100分|100', '第十名1分。|Tenth gets one.'], ['维修区限速？|Pit lane limit?', '80公里/小时|80 km/h', '200公里/小时|200 km/h', '不限|None', '超速要受罚。|Speeding is punished.']],
      calls: [['晚刹车从内侧超车，给对方留了空间。|A late-braking pass leaving the rival room.', false, '合法超车。|A fair pass.'], ['四轮离开赛道抄近路超车。|Passing with all four wheels off the track.', true, '需归还名次或受罚。|Give it back or be penalised.'], ['黄旗区全速超车。|Overtaking flat out under yellows.', true, '严重违规。|Serious offence.']],
      body: ['国际汽车联合会 FIA 2026 F1 赛事规则（B部分）|FIA 2026 Formula One Sporting Regulations, Section B', 'https://www.fia.com/system/files/documents/fia_2026_f1_regulations_-_section_b_sporting_-_iss_05_-_2026-02-27.pdf', '比赛距离与时限、黄旗、维修区限速、赛道限制。|Race distance and time limit, yellow flags, pit-lane limit, track limits.', '积分、抢跑处罚和历史为一般知识。|Points, false-start penalty and history are general knowledge.'],
      cmp: [null, null, null, false], wiki: ['Formula One', '一级方程式赛车'], media: 'Formula One overtaking', ctrlName: '刹车点|Braking point', names: ['太晚|Too late', '刚好|Just right', '太早|Too early'], results: ['冲出弯|Runs wide', '超车|Pass', '没超过|No pass']
    }
  });

  /* ---------- motorcycle racing ---------- */
  var MP = circuit(130, 40, 20);
  race({
    P: MP, w: 12, line: 26, gap: 4.5, speed: 21, scale: 1, kerb: 2.5, kw: 1, lineAhead: 0, gantry: 5, dist: 9, topDist: 220, size: 600, tree: 5, make: function (id, col) { return moto(id, col); }, riders: 'moto', knee: 'motoknee', win: 'motoup', seat: [0, 0, -0.18], lean: R.lean(0.95), board: '摩托车赛 MOTORCYCLE',
    labels: [['起步灯|Start lights', [MP.X, 6, 25], { to: 0 }], ['压弯膝盖贴地|Knee down', [MP.X - 24, 1.6, -66], { from: 1, to: 1 }]],
    startText: '起步：暖胎圈后回到发车格，红灯熄灭时弹射起步。|Start: after the warm-up lap, riders launch when the red light goes out.', lineText: '压弯：车手把身体挂向弯内，车身大角度倾斜，膝盖几乎擦地。|Cornering: the rider hangs off inside, the bike leans hard and the knee skims the ground.',
    late: ['刹车太晚：车头推出去，跑大了弯。|Too late on the brakes: the bike runs wide.', '跑大弯|Runs wide'], good: ['刹车恰到好处：从内侧穿过，完成超车！|Braking just right: straight up the inside for the pass!', '超车成功|Overtake!'], early: ['刹车太早：被拉开，没有机会。|Too early: no chance to pass.', '没超过|No pass'],
    foul: { t: 1.6, shot: 0.42, d: 5, c: '抢跑：红灯还没熄灭车就动了——要跑两次“长圈”处罚。|Jump start: moving before the red light goes out means two long-lap penalties.', b: '抢跑：两次长圈|Jump start: two long laps', cam: { at: [MP.X, 0.8, 26], az: -46, el: 18, dist: 13 },
      paths: function (P, W, x, v1, grid) { return grid.map(function (g, i) { return i === 0 ? [[0.01, g[0], g[1]], [1.0, g[0], g[1]], [1.7, g[0] + 2.2, g[1]], [2.6, g[0] + 2.8, g[1]], [3.4, g[0] + 2.8, g[1]], [5, g[0] + 14, g[1]]] : [[0.01, g[0], g[1]], [3.4, g[0], g[1]], [5, g[0] + 13, g[1]]]; }); } },
    endText: '结束：冠军冲线，单手举起庆祝。|Finish: the winner takes the flag and raises a hand.',
    info: {
      id: 'motorcycle-racing', fam: 'motor', region: 'europe', e: '🏍️', n: '摩托车公路赛|Motorcycle road racing',
      what: '摩托车在赛道上竞速，MotoGP是最高级别。|Motorcycles racing on circuits; MotoGP is the top class.',
      how: ['排位赛决定发车格。|Qualifying sets the grid.', '暖胎圈后起步。|Warm-up lap, then the start.', '弯前刹车、身体挂出。|Brake, then hang off into the corner.', '出弯加油拉直车身。|Pick the bike up and open the throttle.', '最先冲线者胜。|First to the flag wins.'],
      rules: ['红灯熄灭才能起步。|No moving until the red light goes out.', '抢跑默认罚两次长圈。|A jump start normally costs two long-lap penalties.', '长圈处罚须在通知后5圈内完成。|Long laps must be served within 5 laps.', '接到黑旗须离开赛道。|A black flag means leave the race.', '发车格禁止加油。|No refuelling on the grid.'],
      score: '按名次得分，冠军25分。|Points by position; 25 for a win.',
      fouls: ['抢跑。|Jumping the start.', '超出赛道限制。|Exceeding track limits.', '危险超车。|Dangerous passes.'],
      field: '封闭公路赛道，每圈约4–6公里。|Closed circuits of about 4–6 km.', equip: '赛车、全盔、带护具的连体皮衣（气囊）。|Bike, full-face helmet, airbag leathers, boots and gloves.',
      squad: '车队，多为每队两名车手。|Teams, usually two riders.', time: '约40–45分钟。|About 40–45 minutes.',
      hist: '公路摩托车世锦赛1949年创立。|The road racing World Championship started in 1949.',
      year: 1949, place: ['马恩岛|Isle of Man', 54.15, -4.48],
      comps: ['MotoGP 世界锦标赛（含雪邦站）|MotoGP, including Sepang', 'Moto2 与 Moto3|Moto2 and Moto3', '世界超级摩托车锦标赛|World Superbike Championship'],
      safety: '危险性高：只在赛道、穿全套护具；街头飙车违法。|High risk: tracks and full kit only; street racing is illegal and deadly.',
      tips: ['先上正规驾校与赛道课。|Take training and track courses.', '看向要去的地方。|Look where you want to go.', '操作要平顺。|Be smooth with every input.'],
      quiz: [['抢跑通常怎么罚？|Usual jump-start penalty?', '两次长圈|Two long laps', '取消成绩|Disqualified', '罚款而已|A fine only', '5圈内完成。|Within 5 laps.'], ['最高级别叫？|The top class?', 'MotoGP|MotoGP', 'Moto3|Moto3', 'F1|F1', 'F1是汽车。|F1 is cars.'], ['冠军得几分？|Points for a win?', '25|25', '5|5', '50|50', '前15名得分。|The top 15 score.']],
      calls: [['膝盖擦地过弯。|Dragging a knee in the corner.', false, '正常技术。|Normal technique.'], ['红灯未灭就起步。|Moving before the light goes out.', true, '抢跑。|Jump start.'], ['故意撞开对手过弯。|Ramming a rider aside.', true, '危险驾驶。|Dangerous riding.']],
      body: ['国际摩托车联合会 FIM 2026 大奖赛规则|FIM 2026 Grand Prix World Championship Regulations', 'https://www.fim-moto.com/fileadmin/FIM_2026_MotoGP__Moto2___Moto3_World_Championship_Regulations__Updates_20_Nov26.pdf?t=1795614857', '起步程序、抢跑处罚、长圈、发车格。|Start procedure, jump-start penalty, long laps, grid.', '积分、赛道长度和历史为一般知识。|Points, circuit length and history are general knowledge.'],
      cmp: [null, null, null, false], wiki: ['Grand Prix motorcycle racing', '摩托车大奖赛'], media: 'MotoGP cornering', ctrlName: '刹车点|Braking point', names: ['太晚|Too late', '刚好|Just right', '太早|Too early'], results: ['跑大弯|Runs wide', '超车|Pass', '没超过|No pass']
    }
  });

  /* ---------- karting ---------- */
  var KP = circuit(44, 16, 9);
  race({
    P: KP, w: 7, line: 9, gap: 2.4, speed: 10, scale: 0.5, kerb: 1.2, kw: 0.6, lineAhead: 0, gantry: 3.2, dist: 6.5, topDist: 90, size: 260, tree: 4, make: function (id, col) { return kart(id, col); }, riders: 'kartsit', seat: [0, 0, -0.32], lean: null, board: '卡丁车 KARTING',
    labels: [['起步灯|Start lights', [KP.X, 4, 8], { to: 0 }]],
    startText: '起步：排好发车格，信号灯熄灭后出发（有的比赛是滚动发车）。|Start: from the grid when the lights go out; some events use a rolling start.', lineText: '走线：外—内—外，方向打得越少越快。|Line: out, in, out. The less you turn the wheel, the faster you go.',
    late: ['刹车太晚：卡丁车打滑冲到外侧。|Too late: the kart slides wide.', '滑出弯|Slides wide'], good: ['刹车正好：内线超车成功！|Braked just right: up the inside and past!', '超车成功|Overtake!'], early: ['刹车太早：丢了动力，超不过去。|Too early: momentum lost, no pass.', '没超过|No pass'],
    foul: { t: 2.4, shot: 0.5, d: 5, c: '追尾顶人：撞击使前保险杠移位，冲线时位置不对自动加罚5秒。|Bumping: the front fairing is knocked out of place, which adds an automatic 5 seconds.', b: '前杠移位：+5秒|Fairing out: +5 s', cam: { follow: 'va', az: 40, el: 26, dist: 9 },
      paths: function (P, W, x, v1) { var s = 6; return [[[0.01, s, 0], [2.0, s + 19, 0], [2.4, s + 20.6, 0], [5, s + 40, x * 0.4]], [[0.01, s + 3.4, 0], [2.0, s + 20.4, 0], [2.4, s + 22.4, 0.2], [3.2, s + 28, 2.4], [5, s + 40, 2.4]], [[0.01, s - 6, x * 0.5], [5, s + 32, x * 0.5]]]; } },
    endText: '结束：方格旗挥动，检查车辆与前杠位置后确认成绩。|Finish: the chequered flag, then checks before results are confirmed.',
    info: {
      id: 'karting', fam: 'motor', region: 'europe', e: '🏁', n: '卡丁车|Karting',
      what: '小型四轮赛车，是很多赛车手的起点。|Small four-wheel racers, where many racing drivers begin.',
      how: ['坐稳，调好座位。|Sit low with the seat fitted.', '信号后起步。|Start on the signal.', '弯前直线刹车。|Brake in a straight line.', '走外内外线。|Take the out-in-out line.', '冲过方格旗。|Take the chequered flag.'],
      rules: ['黄旗减速、禁止超车。|Yellow flag: slow down, no overtaking.', '蓝旗表示后面有更快车。|Blue flag: a faster kart is coming.', '前保险杠移位自动罚5秒。|A dislodged front fairing costs 5 seconds.', '全程穿戴规定装备。|Wear the required kit at all times.', '停车后多数组别只能在第一圈再启动一次。|Most classes allow one restart, on lap one only.'],
      score: '预赛决定决赛发车位，先冲线者胜。|Heats set the final grid; first across wins.',
      fouls: ['撞人、推挤。|Bumping and pushing.', '无视旗号。|Ignoring flags.', '外人帮助重启。|Outside help to restart.'],
      field: '专用赛道，一般长几百米到一千多米。|Purpose-built tracks of a few hundred to over a thousand metres.', equip: '卡丁车、头盔、赛车服、手套、护肋。|Kart, helmet, suit, gloves, rib protector.',
      squad: '个人赛，也有耐力团体赛。|Individual; also team endurance.', time: '一节约8–20分钟。|A heat lasts about 8–20 minutes.',
      hist: '1956年在美国加州出现第一批卡丁车。|The first karts appeared in California in 1956.',
      year: 1956, place: ['加利福尼亚, 美国|California, USA', 34.1, -117.9],
      comps: ['CIK-FIA 卡丁车世界锦标赛|CIK-FIA Karting World Championships', 'FIA Karting 世界杯|FIA Karting World Cup', '亚太与各国锦标赛|Asia-Pacific and national series'],
      safety: '长发和围巾要收好，以免卷入；听从场地指挥。|Tie back hair and loose clothing and follow the marshals.',
      tips: ['先跟着好车手学线路。|Follow a good driver to learn the line.', '方向要柔。|Steer gently.', '视线放远。|Look well ahead.'],
      quiz: [['蓝旗意思？|A blue flag means?', '后面有更快的车|A faster kart is coming', '比赛结束|Race over', '油污|Oil on track', '准备让行。|Be ready to be passed.'], ['前杠移位罚多少？|Dislodged fairing penalty?', '5秒|5 seconds', '1圈|One lap', '没有|None', '自动处罚。|It is automatic.'], ['现代卡丁车起源？|Where did karting start?', '美国加州|California', '中国|China', '巴西|Brazil', '1950年代。|In the 1950s.']],
      calls: [['在刹车区干净地从内侧超车。|A clean pass up the inside under braking.', false, '合法。|Fair.'], ['从后面顶前车把它推开。|Shoving the kart ahead from behind.', true, '违规。|Not allowed.'], ['黄旗区超车。|Overtaking under a yellow flag.', true, '违规。|Not allowed.']],
      body: ['国际汽联卡丁委员会 CIK-FIA 总则 2026|CIK-FIA Karting General Prescriptions 2026', 'https://www.fiakarting.com/sites/default/files/2026-01/4.1_Pr%C3%A9pa%20PG2026.pdf', '旗号、起步方式、前杠5秒罚时、重启限制。|Flags, start types, the 5-second fairing penalty, restart limits.', '赛道长度、时长和历史为一般知识。娱乐场规则各不相同。|Track length, durations and history are general knowledge; rental tracks have their own rules.'],
      cmp: [1, null, null, false], wiki: ['Kart racing', '卡丁车'], media: 'kart racing track', ctrlName: '刹车点|Braking point', names: ['太晚|Too late', '刚好|Just right', '太早|Too early'], results: ['滑出|Slides wide', '超车|Pass', '没超过|No pass']
    }
  });
})();
