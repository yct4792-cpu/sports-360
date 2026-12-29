/* World Sports 360 — road and track cycling, BMX racing, skateboarding, show jumping, polo.
   Also defines the helpers s-motor.js uses: S360.ride (paths, key-making, riding poses). */
(function () {
  'use strict';
  var H = window.S360, T = window.THREE, PI = Math.PI, D = 180 / PI;
  var R = (H.ride = {});
  function say(zh, en) { return zh + '|' + en; }
  R.say = say;

  /* riding poses */
  H.loops.sitbike = function () { return H.pose({ y: 0.98, lean: 0.8, head: -0.5, rh: [-0.21, 0.98, 0.62], lh: [0.21, 0.98, 0.62], rf: [-0.11, 0.18, 0.22], lf: [0.11, 0.48, 0.05] }); };
  H.loops.sprintbike = function (t) { var a = t * 12; return H.pose({ y: 1.05, lean: 1.05, head: -0.7, tilt: Math.sin(a) * 0.07, rh: [-0.2, 0.96, 0.62], lh: [0.2, 0.96, 0.62], rf: [-0.11, 0.3 + Math.sin(a) * 0.17, 0.12 + Math.cos(a) * 0.17], lf: [0.11, 0.3 - Math.sin(a) * 0.17, 0.12 - Math.cos(a) * 0.17] }); };
  H.loops.winbike = function () { return H.pose({ y: 1.0, lean: 0.15, rh: [-0.55, 2.0, 0.15], lh: [0.55, 2.0, 0.15], rf: [-0.11, 0.18, 0.22], lf: [0.11, 0.48, 0.05] }); };
  H.loops.jockey = function (t) { return H.pose({ y: 1.02 + Math.sin(t * 9) * 0.03, lean: 0.75, head: -0.5, rh: [-0.14, 1.12, 0.66], lh: [0.14, 1.12, 0.66], rf: [-0.4, 0.36, 0.14], lf: [0.4, 0.36, 0.14] }); };
  H.loops.seat = function (t) { return H.pose({ y: 0.9 + Math.sin(t * 9) * 0.03, lean: 0.12, rh: [-0.14, 1.08, 0.36], lh: [0.14, 1.08, 0.36], rf: [-0.4, 0.36, 0.2], lf: [0.4, 0.36, 0.2] }); };

  /* a path made of straights and arcs, travelled by distance s.  start = [x, z, headingDeg] */
  R.path = function (start, segs) {
    var list = [], x = start[0], z = start[1], h = start[2] * PI / 180, len = 0;
    segs.forEach(function (g) {
      var L = g[0] === 'l' ? g[1] : Math.abs(g[2]) * PI / 180 * g[1];
      list.push({ k: g[0], x: x, z: z, h: h, s: len, L: L, r: g[1], a: g[0] === 'a' ? g[2] * PI / 180 : 0 });
      if (g[0] === 'l') { x += Math.sin(h) * L; z += Math.cos(h) * L; }
      else { var sg = g[2] > 0 ? 1 : -1, cx = x + Math.cos(h) * g[1] * sg, cz = z - Math.sin(h) * g[1] * sg; h += g[2] * PI / 180; x = cx - Math.cos(h) * g[1] * sg; z = cz + Math.sin(h) * g[1] * sg; }
      len += L;
    });
    var P = { len: len, closed: true };
    /* off>0 is to the right of travel. returns {x,z,h(rad, unwrapped),turn(+1 left,-1 right,0),r} */
    P.at = function (s, off) {
      var laps = Math.floor(s / len), u = s - laps * len, i = 0; off = off || 0;
      while (i < list.length - 1 && u > list[i].s + list[i].L) i++;
      var g = list[i], d = u - g.s, hh, px, pz, turn = 0, total = 0;
      list.forEach(function (q) { total += q.a; });
      if (g.k === 'l') { hh = g.h; px = g.x + Math.sin(hh) * d; pz = g.z + Math.cos(hh) * d; }
      else { turn = g.a > 0 ? 1 : -1; var cx = g.x + Math.cos(g.h) * g.r * turn, cz = g.z - Math.sin(g.h) * g.r * turn; hh = g.h + turn * d / g.r; px = cx - Math.cos(hh) * g.r * turn; pz = cz + Math.sin(hh) * g.r * turn; }
      return { x: px - Math.cos(hh) * off, z: pz + Math.sin(hh) * off, h: hh + laps * total, turn: turn, r: g.r };
    };
    return P;
  };
  /* keyframes following a path: pts = [[t, s, off], ...]; o.y(s,off) height; o.roll(s,off,speed) */
  R.keys = function (P, pts, o) {
    o = o || {}; var out = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], span = b[0] - a[0], n = Math.max(1, Math.ceil(span / 0.12));
      for (var j = i ? 1 : 0; j <= n; j++) {
        var u = j / n, t = a[0] + span * u, s = a[1] + (b[1] - a[1]) * u, off = (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * (u * u * (3 - 2 * u)), p = P.at(s, off);
        var y = o.y ? o.y(s, off, p) : 0, sp = (b[1] - a[1]) / Math.max(0.01, span);
        out.push([Math.max(0.01, t), [p.x, y, p.z], { face: p.h * D, rot: [o.pitch ? o.pitch(s, off) : 0, 0, o.roll ? o.roll(s, off, sp, p) : 0], ease: 'linear' }]);
      }
    }
    return out;
  };
  /* lean angle for flat corners */
  R.lean = function (max) { return function (s, off, sp, p) { return p.turn ? -p.turn * Math.min(max, Math.atan(sp * sp / (9.81 * p.r))) : 0; }; };
  /* flat road surface following a path */
  R.ribbon = function (K, P, w, y, mat, s0, s1, off, bank) {
    var n = Math.max(2, Math.ceil((s1 - s0) / 1.5)), pos = [], idx = [], uv = [];
    for (var i = 0; i <= n; i++) {
      var s = s0 + (s1 - s0) * i / n;
      [-w / 2, w / 2].forEach(function (d, j) { var p = P.at(s, (off || 0) + d); pos.push(p.x, y + (bank ? bank(s, (off || 0) + d) : 0), p.z); uv.push(j, s / 4); });
      if (i < n) { var a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    var m = new T.Mesh(g, mat); m.material.side = T.DoubleSide; m.receiveShadow = true; K.root.add(m); return m;
  };
  R.dist = function (play, id) { var a = play.actors[id]; return a && a.track ? a.track.dist : 0; };

  /* ---------- machines and animals (all original, no brands) ---------- */
  R.bike = function (id, color, o) {
    o = o || {};
    return function (K) {
      var g = K.group([0, 0, 0]), M = K.m, f = M.gloss(color), black = M.matte('#111827'), r = o.r || 0.33, wheels = [];
      [0.52, -0.52].forEach(function (z) {
        var w = K.group([0, r + 0.02, z], { p: g }); wheels.push(w);
        K.torus(r, o.fat ? 0.035 : 0.022, black, [0, 0, 0], { p: w, ry: PI / 2 }); K.torus(r - 0.035, 0.008, M.metal('#cbd5e1'), [0, 0, 0], { p: w, ry: PI / 2 });
        if (o.disc && z < 0) K.cyl(r - 0.03, r - 0.03, 0.012, M.gloss(color), [0, 0, 0], { p: w, rz: PI / 2, seg: 28 });
        else for (var i = 0; i < 5; i++) { var a = i * PI / 5; K.rod([0, Math.sin(a) * (r - 0.04), Math.cos(a) * (r - 0.04)], [0, -Math.sin(a) * (r - 0.04), -Math.cos(a) * (r - 0.04)], 0.004, M.metal('#94a3b8'), { p: w }); }
      });
      var y = r + 0.02, BB = [0, y - 0.04, -0.04], seat = [0, o.low ? 0.66 : 0.82, -0.2], head = [0, o.low ? 0.7 : 0.78, 0.34], rear = [0, y, -0.52], front = [0, y, 0.52];
      [[BB, seat], [BB, head], [seat, head], [rear, BB], [rear, seat], [head, front]].forEach(function (s) { K.rod(s[0], s[1], 0.02, f, { p: g }); });
      K.box(0.12, 0.04, 0.24, black, [0, seat[1] + 0.04, -0.22], { p: g });
      var hy = o.low ? 0.96 : 0.95; K.rod(head, [0, hy, 0.38], 0.016, black, { p: g }); K.rod([-0.22, hy, 0.4], [0.22, hy, 0.4], 0.014, black, { p: g });
      K.torus(0.09, 0.012, M.metal('#64748b'), [0.03, y - 0.04, -0.04], { p: g, ry: PI / 2 });
      K.on(function (S, play) { var a = R.dist(play, id) / r; wheels[0].rotation.x = a; wheels[1].rotation.x = a; });
      return g;
    };
  };
  R.horse = function (id, coat, o) {
    o = o || {};
    return function (K) {
      var g = K.group([0, 0, 0]), M = K.m, c = M.matte(coat), dark = M.matte(o.mane || '#2b1a10');
      var body = K.ball(1, c, [0, 1.27, 0], { p: g }); body.scale.set(0.33, 0.37, 0.8);
      K.ball(0.35, c, [0, 1.3, 0.5], { p: g }); K.ball(0.37, c, [0, 1.3, -0.52], { p: g });
      var neck = K.cyl(0.13, 0.22, 0.8, c, [0, 1.68, 0.86], { p: g, rx: 0.68 });
      var head = K.ball(1, c, [0, 1.97, 1.27], { p: g }); head.scale.set(0.13, 0.15, 0.32); head.rotation.x = 0.55;
      K.ball(0.09, dark, [0, 1.82, 1.49], { p: g });
      [-0.08, 0.08].forEach(function (x) { K.cyl(0.005, 0.045, 0.16, c, [x, 2.17, 1.12], { p: g }); K.ball(0.022, M.gloss('#111111'), [x * 1.6, 2.02, 1.3], { p: g }); });
      for (var i = 0; i < 6; i++) K.box(0.05, 0.16, 0.14, dark, [0, 1.62 + i * 0.09, 0.66 + i * 0.085], { p: g, rx: 0.68 });
      var tail = K.group([0, 1.45, -0.85], { p: g }); K.cyl(0.05, 0.11, 0.8, dark, [0, -0.3, -0.16], { p: tail, rx: 0.5 });
      K.box(0.5, 0.04, 0.55, M.matte(o.cloth || '#1d4ed8'), [0, 1.645, 0], { p: g }); K.box(0.26, 0.09, 0.42, M.matte('#4a2f1a'), [0, 1.68, 0], { p: g });
      [-0.335, 0.335].forEach(function (x) { K.box(0.02, 0.3, 0.42, M.matte(o.cloth || '#1d4ed8'), [x, 1.48, 0], { p: g }); });
      var legs = [[0.19, 0.5, 0], [-0.19, 0.5, 0.7], [0.2, -0.55, PI], [-0.2, -0.55, PI + 0.7]].map(function (L, n) {
        var hip = K.group([L[0], 1.13, L[1]], { p: g }); K.cyl(0.1, 0.055, 0.58, c, [0, -0.25, 0], { p: hip });
        var knee = K.group([0, -0.54, 0], { p: hip }); K.ball(0.062, c, [0, 0, 0], { p: knee }); K.cyl(0.05, 0.04, 0.52, c, [0, -0.27, 0], { p: knee }); K.cyl(0.055, 0.075, 0.1, M.matte('#17120d'), [0, -0.55, 0], { p: knee });
        return { hip: hip, knee: knee, off: L[2], front: n < 2 };
      });
      K.on(function (S, play) {
        var a = play.actors[id]; if (!a || !a.track) return;
        var tr = a.track, ph = tr.dist * 1.55, amp = Math.min(1, tr.speed / 4), air = tr.pos[1] > 0.12;
        legs.forEach(function (L) {
          var s = Math.sin(ph + L.off), c2 = Math.cos(ph + L.off);
          if (air) { L.hip.rotation.x = L.front ? -0.9 : 0.75; L.knee.rotation.x = L.front ? 2.0 : -0.3; return; }
          L.hip.rotation.x = s * 0.55 * amp; L.knee.rotation.x = Math.max(0, -c2) * (L.front ? 1.3 : -0.9) * amp;
        });
        tail.rotation.x = 0.35 * amp;
      });
      return g;
    };
  };

  function marshal(id, pos, face, o) { return H.official(id, pos, face, o); }
  R.marshal = marshal;
  function tree(K, x, z, h) { K.cyl(0.14, 0.2, h * 0.5, K.m.wood('#7a5230'), [x, h * 0.25, z]); K.ball(h * 0.3, K.m.matte('#3f8f3a'), [x, h * 0.68, z]); }
  function barrier(K, x, z0, z1) { for (var z = z0; z > z1; z -= 2) { K.box(0.06, 0.9, 1.9, K.m.matte('#e2e8f0'), [x, 0.45, z - 1]); K.box(0.07, 0.18, 1.9, K.m.matte('#1d4ed8'), [x, 0.75, z - 1]); } }
  R.tree = tree; R.barrier = barrier;
  function flag(K, p, col) { K.rod([p[0], 0, p[2]], [p[0], p[1], p[2]], 0.025, K.m.metal('#cbd5e1')); K.box(0.02, 0.35, 0.55, K.m.matte(col), [p[0], p[1] - 0.18, p[2] - 0.28]); }
  R.flag = flag;
  function rider(id, team, on, o) { var p = H.pl(id, team, [0, 0, 0], { base: 'sitbike', face: 0, noDisc: true }); p.on = on; p.pos = [0, 0.06, -0.12]; for (var k in o) p[k] = o[k]; return p; }
  R.rider = rider;
  /* a key list with a riding base set at its first key */
  function base(t, b) { return [t, null, { base: b }]; }
  R.base = base;

  /* ================= road cycling ================= */
  var ROAD = R.path([0, 8, 180], [['l', 600]]);
  H.sport({
    id: 'road-cycling', fam: 'wheels', region: 'europe', e: '🚴', n: '公路自行车|Road cycling',
    what: '在公路上长距离骑行比赛，团队合作破风，终点冲刺定胜负。|Long races on open roads where teams share the wind and finishes are often sprints.',
    how: ['车手在起点集结出发。|Riders set off together from the start.', '跟在别人后面省力（破风）。|Sit in another rider’s slipstream to save energy.', '队友轮流在前面领骑。|Team-mates take turns at the front.', '找时机突围或为冲刺手引路。|Attack, or lead out your sprinter.', '前轮先过线者胜。|The first front wheel across the line wins.'],
    rules: ['不准抓车或借车辆推进。|No holding on to or pushing off vehicles.', '垃圾和水瓶只能丢在指定区域。|Litter and bottles go only in marked zones.', '终点直道至少200米。|The finishing straight is at least 200 m.', '冲刺时保持自己的路线。|Hold your line in the sprint.', '必须戴头盔。|Helmets are compulsory.'],
    score: '用时最短/最先过线者胜；多日赛按总时间。|First across the line wins; stage races use total time.',
    fouls: ['冲刺时突然变线挤人。|Swerving across another rider in a sprint.', '借助车辆。|Taking help from a vehicle.', '走捷径。|Cutting the course.'],
    field: '封闭或半封闭公路；一天赛常见100–250公里。|Closed roads; one-day races are commonly 100–250 km.', equip: '公路车、头盔、骑行服、锁鞋。|Road bike, helmet, kit and clip-in shoes.',
    squad: '车队参赛，也有个人计时赛。|Teams; also individual time trials.', time: '数小时；大环赛约三周。|Hours; Grand Tours last about three weeks.',
    hist: '19世纪后期在欧洲兴起；1896年进入奥运会。|Took off in Europe in the late 1800s; in the 1896 Olympics.',
    year: 1868, place: ['巴黎, 法国|Paris, France', 48.86, 2.35],
    comps: ['环法自行车赛|Tour de France', '世界公路锦标赛|UCI Road World Championships', '环兰卡威赛（马来西亚）|Le Tour de Langkawi'],
    safety: '上路遵守交通规则，戴头盔、开车灯。|Obey traffic rules, wear a helmet, use lights.',
    tips: ['先把座高调对。|Set your saddle height.', '练习稳定踏频。|Practise a steady cadence.', '跟骑时看前方而不是前车后轮。|Look ahead, not at the wheel.'],
    quiz: [['跟在后面为什么省力？|Why does drafting help?', '前面的人挡风|The rider ahead breaks the wind', '车更轻|The bike gets lighter', '路变下坡|The road tilts', '空气阻力小很多。|Much less air resistance.'], ['怎样算先到？|What decides the finish?', '前轮先过线|First front wheel', '手先过线|First hand', '后轮过线|Rear wheel', '看终点摄影。|Photo finish.'], ['环法大约几周？|How long is the Tour de France?', '约三周|About three weeks', '一天|One day', '半年|Six months', '分多个赛段。|It has many stages.']],
    calls: [['跟在对手后面破风。|Riding in a rival’s slipstream.', false, '公路赛允许。|Allowed in road racing.'], ['抓住队车门把手被拖着走。|Holding a team car to be towed.', true, '违规。|Not allowed.'], ['冲刺时突然横插挡人。|Swerving across a rival in the sprint.', true, '不规则冲刺，降名次。|Irregular sprint: relegated.']],
    body: ['国际自行车联盟 UCI 规则 第2部分 公路赛（2026-10版）|UCI Regulations Part 2, road races (October 2026)', 'https://assets.ctfassets.net/761l7gh5x5an/6FEzFHeA2oKMBGb5sdIvQ7/e70a2168a479d28d0edcc43f18ec3346/2-ROA-20261019-E.pdf', '终点直道≥200米、不得借车辆、丢弃区、车队车辆。|Finishing straight of 200 m or more, no help from vehicles, litter zones, team vehicles.', '冲刺变线、判定终点、头盔细则为一般知识。|Sprint deviation, how the finish is judged and helmet wording are general knowledge.'],
    cmp: [null, null, null, true], wiki: ['Road bicycle racing', '公路自行车赛'], media: 'road cycling sprint finish', ctrlName: '冲刺时机|Sprint timing', names: ['太早|Too early', '刚好|Just right', '太晚|Too late'], results: ['被反超|Caught', '夺冠|Wins', '来不及|Too late'],
    view: { at: [0, 0.9, 0], dist: 9, az: 58, el: 16 }, top: { dist: 40 }, ump: [5.6, 2.4, -92], eye: 'a', sound: 'crowd', shadow: 26,
    things: [{ id: 'ba', pos: [-0.8, 0, 8], face: 180, make: R.bike('ba', '#c92a2a') }, { id: 'bb', pos: [0.8, 0, 8], face: 180, make: R.bike('bb', '#1d4ed8') }, { id: 'bc', pos: [-0.8, 0, 9.8], face: 180, make: R.bike('bc', '#2f9e44') }, { id: 'bd', pos: [0.8, 0, 9.8], face: 180, make: R.bike('bd', '#f08c00') }],
    players: [rider('a', 'r', 'ba', { cap: '#e03131' }), rider('b', 'b', 'bb', { cap: '#1d4ed8', i: 3 }), rider('c', 'r', 'bc', { cap: '#2f9e44', shirt: '#2f9e44', i: 2 }), rider('d', 'b', 'bd', { cap: '#f08c00', shirt: '#f08c00', i: 1 }), marshal('u', [4.6, 6], -90)],
    venue: function (K, V) {
      var M = K.m;
      V.ground({ tex: 'grass', color: '#69a94c', size: 700 });
      K.box(8, 0.04, 260, M.matte('#555d6b'), [0, 0.005, -110], { r: 0 });
      [-3.8, 3.8].forEach(function (x) { K.box(0.14, 0.012, 260, M.matte('#f8f9fa'), [x, 0.035, -110], { r: 0 }); });
      for (var z = 14; z > -220; z -= 6) K.box(0.12, 0.012, 2.4, M.matte('#ffd43b'), [0, 0.035, z], { r: 0 });
      for (var i = 0; i < 26; i++) { tree(K, -9 - H.rnd(i) * 8, 10 - i * 8.5, 3.4 + H.rnd(i + 3) * 2); tree(K, 10 + H.rnd(i + 7) * 9, 6 - i * 8.5, 3.2 + H.rnd(i + 9) * 2); }
      barrier(K, -4.6, -60, -108); barrier(K, 4.6, -60, -108);
      K.box(8, 0.012, 0.5, M.matte('#f8f9fa'), [0, 0.045, -96], { r: 0 });
      [-4.3, 4.3].forEach(function (x) { K.rod([x, 0, -96], [x, 4.2, -96], 0.14, M.gloss('#c92a2a')); }); K.box(8.8, 0.8, 0.2, M.gloss('#c92a2a'), [0, 4.3, -96]);
      V.board('终点 FINISH', [0, 4.3, -95.85], { w: 4 });
      K.label('破风区|Slipstream', [1.6, 1.8, -20], { from: 1, to: 1 }); K.label('终点线|Finish line', [3, 0.3, -96], { from: 2, to: 2 });
    },
    play: function (v) {
      function go(x, pts) { return R.keys(ROAD, pts.map(function (p) { return [p[0], p[1], p.length > 2 ? p[2] : x]; })); }
      function all(a, b, c, d) { var r = {}; [['ba', 'a', a], ['bb', 'b', b], ['bc', 'c', c], ['bd', 'd', d]].forEach(function (q) { r[q[0]] = q[2]; }); return r; }
      function riders(o, ba, bases) { ['a', 'b', 'c', 'd'].forEach(function (id) { o[id] = [base(0.01, bases[id] || bases.all)]; }); return o; }
      var sprint = [{ c: '冲得太早：迎风骑太久，最后被蓝车反超。|Too early: too long in the wind, and Blue comes past.', b: '被反超|Caught on the line', col: '#e8590c', a: [[0.01, 62], [1.4, 74], [3.2, 92], [4.8, 108]], bb: [[0.01, 60], [2.4, 76], [3.4, 95], [4.8, 114]], win: 'b' },
        { c: '一直躲在后面，最后200米才冲出来，第一个过线！|Shelter until the last moment, then jump and take the line first!', b: '冲线夺冠！|Victory!', col: '#2f9e44', a: [[0.01, 60], [1.8, 76], [3.3, 97], [4.8, 116]], bb: [[0.01, 62], [1.8, 78], [3.4, 94], [4.8, 108]], win: 'a' },
        { c: '出手太晚：终点到了，还没超过前面的人。|Too late: the line arrives before the pass is done.', b: '差半轮：第2|Second by half a wheel', col: '#e8590c', a: [[0.01, 58], [2.8, 82], [3.5, 95], [4.8, 112]], bb: [[0.01, 62], [2.8, 86], [3.5, 97.5], [4.8, 113]], win: 'b' }][v - 1];
      var w1 = { ba: go(-0.8, [[0.01, 0], [1.4, 0], [4.8, 14]]), bb: go(0.8, [[0.01, 0], [1.4, 0], [4.8, 14.4]]), bc: go(-0.8, [[0.01, -1.8], [1.6, -1.8], [4.8, 11.4]]), bd: go(0.8, [[0.01, -1.8], [1.6, -1.8], [4.8, 11]]) };
      w1.a = [base(0.01, 'sitbike'), base(1.4, 'cycle')]; w1.b = w1.a.slice(); w1.c = w1.a.slice(); w1.d = w1.a.slice();
      var w2 = riders({ ba: go(0, [[0.01, 16, -0.2], [2, 26, -0.2], [3, 30, 1.6], [5.6, 41.4, -0.2]]), bb: go(0, [[0.01, 14.2, -0.2], [2.4, 28, -0.2], [3.4, 34, -0.2], [5.6, 45, -0.2]]), bc: go(0, [[0.01, 12.4, -0.2], [3, 27, -0.2], [5.6, 39.6, -0.2]]), bd: go(0, [[0.01, 10.6, -0.2], [3, 25, -0.2], [5.6, 37.8, -0.2]]) }, 0, { all: 'cycle' });
      var w3 = riders({ ba: go(-0.6, sprint.a), bb: go(0.9, sprint.bb), bc: go(-2, [[0.01, 56], [4.8, 101]]), bd: go(2.2, [[0.01, 55], [4.8, 100]]) }, 0, { all: 'sprintbike' });
      var w4 = riders({ ba: go(0, [[0.01, 70, -1], [1.6, 82, -1], [2.6, 89, 0.7], [5, 100, 0.7]]), bb: go(0, [[0.01, 68.8, 0.8], [1.8, 82, 0.8], [2.6, 85, 2.2], [5, 94, 2.2]]), bc: go(-2.4, [[0.01, 64], [5, 92]]), bd: go(2.6, [[0.01, 62], [5, 88]]) }, 0, { all: 'sprintbike' });
      var w5 = riders({ ba: go(0, [[0.01, 98, -0.4], [3, 114, -0.2], [5, 118, 0]]), bb: go(1.4, [[0.01, 94], [5, 112]]), bc: go(-1.6, [[0.01, 90], [5, 110]]), bd: go(2.2, [[0.01, 88], [5, 108]]) }, 0, { all: 'cycle' });
      w5.a = [base(0.01, 'cycle'), base(0.8, 'winbike')];
      return [
        { d: 4.8, c: '出发：车手并排起步，裁判挥旗。|Start: the riders roll out together as the flag drops.', shot: 0.6, score: [[0, say('距离 120 公里', '120 km to go')]], who: w1, act: [[1.3, 'u', 'armUp', { touch: false }]], snd: [[1.3, 'whistle']], cam: { follow: 'a', az: 52, el: 16, dist: 8 } },
        { d: 5.6, c: '集团与破风：跟车省力；领骑者让到一边，换下一个人顶风。|Drafting: following saves effort; the leader swings off and the next rider takes the wind.', shot: 0.55, score: [[0, say('距离 40 公里', '40 km to go')]], who: w2, cam: { follow: 'bc', az: 68, el: 24, dist: 12 } },
        { d: 4.8, c: sprint.c, shot: 0.68, slow: 0.6, score: [[0, say('最后 200 米', 'Last 200 m')]], banner: [[3.5, sprint.b, sprint.col]], snd: [[3.4, 'cheer']], who: w3, cam: { follow: 'a', az: 72, el: 12, dist: 8 } },
        { d: 5, c: '犯规：红车冲刺时突然横插到蓝车前面，逼对手刹车。裁判判降名次。|Foul: Red swerves across Blue in the sprint, forcing a brake. Red is relegated.', shot: 0.55, banner: [[3.0, '危险变线：降名次|Irregular sprint: relegated', '#d6336c']], ring: [[2.4, [0.8, 1, -77], '#ff3b30', 0.9, 1.4]], snd: [[3.0, 'whistle']], who: w4, cam: { follow: 'bb', az: 32, el: 24, dist: 8 } },
        { d: 5, c: '结束：冠军过线后举起双手庆祝。|The finish: the winner sits up and raises both arms.', shot: 0.55, score: [[0, say('冠军：红车', 'Winner: Red')]], banner: [[1.2, '红车夺冠|Red wins', '#1668d6', 3]], snd: [[1.0, 'cheer']], who: w5, cam: { follow: 'a', az: 30, el: 12, dist: 7 } }
      ];
    }
  });

  /* ================= track cycling ================= */
  var TR = 21, TL = (250 - 2 * PI * TR) / 2;
  /* travel anticlockwise seen from above: left turns. start on the home straight (x = +TR) heading -z */
  var VEL = R.path([TR, TL / 2, 180], [['l', TL], ['a', TR, -180], ['l', TL], ['a', TR, -180]]);
  VEL = R.path([TR, TL / 2, 180], [['l', TL], ['a', TR, 180], ['l', TL], ['a', TR, 180]]);
  function beta(s) {
    var half = 125, u = ((s % half) + half) % half, lo = 12 * PI / 180, hi = 42 * PI / 180, bl = 12, e;
    if (u < TL - bl / 2) e = u < bl / 2 ? (bl / 2 - u) / bl : 0; else if (u < TL + bl / 2) e = (u - (TL - bl / 2)) / bl; else e = u > half - bl / 2 ? (half + bl / 2 - u) / bl : 1;
    return lo + (hi - lo) * Math.max(0, Math.min(1, e));
  }
  /* offsets: positive = to the right of travel = up the banking */
  function bankY(s, off) { return 0.02 + Math.max(0, off) * Math.tan(beta(s)); }
  var IN = [[0, -TL / 2], [0, TL / 2]];
  function vk(pts) { return R.keys(VEL, pts, { y: function (s, off) { return bankY(s, off); }, roll: function (s, off) { return -beta(s) * 0.9; } }); }
  H.sport({
    id: 'track-cycling', fam: 'wheels', region: 'europe', e: '🚲', n: '场地自行车|Track cycling',
    what: '在倾斜的椭圆赛道上，用没有刹车、没有变速的固定齿自行车比赛。|Racing on a banked oval with fixed-gear bikes that have no brakes.',
    how: ['起跑后先慢速周旋。|A sprint begins slowly, riders watching each other.', '利用倾斜赛道居高临下。|Use the height of the banking.', '突然俯冲加速。|Dive down and accelerate.', '最后一圈全力冲刺。|Sprint flat out on the last lap.', '前轮先过线者胜。|First front wheel across the line.'],
    rules: ['争先赛2至4人，短赛道骑3圈。|Sprints are 2–4 riders, three laps on tracks under 333 m.', '不能从左侧超越在“争先道”内的对手。|No passing on the left of a rider in the sprinter’s lane.', '最后冲刺须保持车道，除非领先一个车身。|Hold your lane in the final sprint unless a length clear.', '团体追逐4人，4公里。|Team pursuit: four riders over 4 km.', '场地车无刹车。|Track bikes have no brakes.'],
    score: '争先赛先过线胜；追逐赛比时间。|First across wins a sprint; pursuits are timed.',
    fouls: ['挤压对手。|Crowding a rival.', '擅离车道挡人。|Leaving the lane to block.', '突然减速造成危险。|Sudden slowing on the pass.'],
    field: '椭圆赛道，顶级赛事为250米，弯道倾角约40度以上。|An oval track; top events use 250 m with bends banked over 40°.', equip: '场地车、流线型头盔、锁鞋。|Track bike, aero helmet, clip-in shoes.',
    squad: '个人或2–4人团队。|Individuals or teams of 2–4.', time: '争先赛几分钟内结束。|A sprint takes a few minutes.',
    hist: '19世纪的自行车场馆运动，1896年进入奥运会。|Velodrome racing dates from the 1800s; in the 1896 Olympics.',
    year: 1870, place: ['伦敦, 英国|London, UK', 51.55, -0.01],
    comps: ['奥运会|Olympic Games', '世界场地锦标赛|UCI Track World Championships', '亚洲场地锦标赛|Asian Track Championships'],
    safety: '场地车不能刹车，必须先上培训课再上赛道。|No brakes: take an induction course before riding a velodrome.',
    tips: ['速度够快才不会在坡上打滑。|Keep your speed up on the banking.', '超车前回头看。|Look before moving across.', '减速靠反向踩踏。|Slow by resisting the pedals.'],
    quiz: [['场地车有刹车吗？|Do track bikes have brakes?', '没有|No', '前后都有|Two', '只有前刹|Front only', '固定齿，靠脚控速。|Fixed gear.'], ['顶级赛道一圈多长？|Lap length at top level?', '250米|250 m', '1公里|1 km', '50米|50 m', '弯道很斜。|With steep bends.'], ['团体追逐几人一队？|Riders in a team pursuit?', '4人|4', '2人|2', '8人|8', '按第三人过线计时。|Timed on the third rider.']],
    calls: [['在争先道内从对手左侧硬挤过去。|Passing on the left inside the sprinter’s lane.', true, '违规。|Not allowed.'], ['慢速时骑到赛道高处观察。|Riding high on the banking to watch.', false, '常见战术。|A normal tactic.'], ['冲刺中忽然向上拐挡住对手。|Swinging up to block in the sprint.', true, '降名次或取消资格。|Relegation or disqualification.']],
    body: ['国际自行车联盟 UCI 规则 第3部分 场地赛（2026-01版）|UCI Regulations Part 3, track races (January 2026)', 'https://assets.ctfassets.net/761l7gh5x5an/7IE4WjTvQLqeRF5aniDP34/6a48689b99f3ac31c190fb46513ca56f/PART_3_E_-_As_of_01.01.2026.pdf', '争先赛人数与圈数、争先道超越与变线、团体追逐。|Sprint numbers and laps, sprinter’s-lane passing and line changes, team pursuit.', '赛道倾角、无刹车等装备规定和历史为一般知识。|Banking angle, equipment rules such as no brakes, and history are general knowledge.'],
    cmp: [1, null, null, true], wiki: ['Track cycling', '场地自行车'], media: 'velodrome track cycling sprint', ctrlName: '出击时机|Launch', names: ['太早|Too early', '刚好|Just right', '太晚|Too late'], results: ['被超|Passed', '获胜|Wins', '落后|Behind'],
    view: { at: [0, 1, 0], dist: 11, az: 40, el: 24 }, top: { dist: 140 }, ump: [12, 4, 0], eye: 'a', sound: 'crowd', shadow: 40, close: { follow: 'a', toward: IN, az: 0, el: 12, dist: 6 },
    things: [{ id: 'ba', pos: [TR + 2, 0, TL / 2], face: 180, make: R.bike('ba', '#c92a2a', { disc: true }) }, { id: 'bb', pos: [TR + 3.4, 0, TL / 2], face: 180, make: R.bike('bb', '#1d4ed8', { disc: true }) }],
    players: [rider('a', 'r', 'ba', { cap: '#e03131' }), rider('b', 'b', 'bb', { cap: '#1d4ed8', i: 3 }), marshal('u', [TR - 2.2, -2], 90)],
    venue: function (K, V) {
      var M = K.m;
      V.ground({ tex: 'concrete', color: '#b9c0cc', size: 260 });
      var wood = M.wood('#e3bd85');
      R.ribbon(K, VEL, 7.2, 0.012, wood, 0, VEL.len, 3.4, bankY);
      R.ribbon(K, VEL, 1.2, 0.014, M.matte('#2f8fd0'), 0, VEL.len, -0.9);
      [[0.2, '#111827'], [0.9, '#c92a2a'], [2.6, '#1d4ed8']].forEach(function (l) { R.ribbon(K, VEL, 0.06, 0.03, M.matte(l[1]), 0, VEL.len, l[0], bankY); });
      var z = TL / 2;
      K.box(7, 0.02, 0.1, M.matte('#111827'), [TR + 3.4, bankY(0, 3.4) + 0.02, z - 3], { rz: 12 * PI / 180, r: 0 });
      /* outer fence follows the top of the banking */
      for (var s = 0; s < VEL.len; s += 3) { var p = VEL.at(s, 7.2), y = bankY(s, 7.2); K.box(0.08, 0.9, 3.05, M.matte(s % 6 < 3 ? '#e2e8f0' : '#cbd5e1'), [p.x, y + 0.45, p.z], { ry: p.h, r: 0 }); K.box(0.4, y, 3.0, M.matte('#8b95a5'), [p.x, y / 2 - 0.02, p.z], { ry: p.h, r: 0 }); }
      V.board('250 m 场地 VELODROME', [0, 3.4, -40], { w: 9 });
      K.label('争先道|Sprinter’s lane', [TR + 0.7, 0.6, 2], { from: 1, to: 3 }); K.label('倾斜赛道 约42°|Banked bends, about 42°', [TR - 2, 8, -TL / 2 - 18], { to: 0 });
    },
    play: function (v) {
      function two(a, b, ba, bb) { return { ba: vk(a), bb: vk(b), a: [base(0.01, ba)], b: [base(0.01, bb || ba)] }; }
      var fin = [{ c: '出手太早：红车顶风骑了整整一圈，最后被蓝车超过。|Too early: Red leads into the wind all the way and is passed late.', b: '蓝车胜|Blue wins', col: '#e8590c', a: [[0.01, 150, 1.6], [1.0, 162, 0.6], [4.0, 208, 0.6], [6, 236, 0.6]], bb: [[0.01, 147, 2.4], [2.2, 176, 0.9], [4.0, 206, 2.0], [6, 240, 1.6]] },
        { c: '从高处俯冲借力，贴着蓝车超过，最后一圈第一个过线！|Dive off the banking, sling past Blue and cross first!', b: '红车胜！|Red wins!', col: '#2f9e44', a: [[0.01, 147, 4.6], [1.6, 165, 5.2], [2.8, 188, 1.6], [4.4, 218, 1.4], [6, 243, 0.8]], bb: [[0.01, 150, 0.8], [2.0, 175, 0.6], [4.4, 215, 0.4], [6, 238, 0.4]] },
        { c: '出手太晚：追不回差距了。|Too late: the gap cannot be closed.', b: '蓝车胜|Blue wins', col: '#e8590c', a: [[0.01, 144, 4.0], [2.8, 180, 4.0], [4.2, 204, 1.6], [6, 236, 1.4]], bb: [[0.01, 150, 0.6], [1.6, 170, 0.6], [6, 242, 0.5]] }][v - 1];
      return [
        { d: 4.8, c: '出发：两名车手在起点线起步，裁判鸣枪。|Start: two riders roll off the line at the gun.', shot: 0.6, score: [[0, say('争先赛 3圈', 'Sprint, 3 laps')]], who: two([[0.01, 0, 2], [1.4, 0, 2], [4.8, 14, 1.6]], [[0.01, 0, 3.4], [1.4, 0, 3.4], [4.8, 12, 3.2]], 'sitbike'), act: [[1.3, 'u', 'armUp', { touch: false }]], snd: [[1.3, 'whistle']], cam: { follow: 'a', toward: IN, az: 28, el: 20, dist: 9 } },
        { d: 6, c: '斗智：放慢速度，盯着对手；后车骑到弯道高处，等待俯冲机会。|Cat and mouse: they crawl and watch each other; the second rider climbs the banking.', shot: 0.6, score: [[0, say('第2圈', 'Lap 2')]], who: two([[0.01, 62, 1.2], [3, 76, 1.0], [6, 94, 1.2]], [[0.01, 59, 2.6], [3, 71, 6], [6, 90, 5.2]], 'cycle'), cam: { follow: 'a', toward: IN, az: 24, el: 30, dist: 13 } },
        { d: 6, c: fin.c, shot: 0.62, slow: 0.65, score: [[0, say('最后一圈', 'Final lap')]], banner: [[4.6, fin.b, fin.col]], snd: [[0.2, 'beep'], [4.6, 'cheer']], who: two(fin.a, fin.bb, 'sprintbike'), cam: { follow: 'a', toward: IN, az: 22, el: 18, dist: 9 } },
        { d: 5.4, c: '犯规：红车离开争先道往上拐，把正在超车的蓝车挤向高处——降名次。|Foul: Red swings up out of the sprinter’s lane and pushes the passing Blue high. Relegated.', shot: 0.55, banner: [[3.2, '挤压对手：降名次|Crowding: relegated', '#d6336c']], snd: [[3.2, 'whistle']], who: two([[0.01, 160, 0.5], [2.0, 182, 0.6], [3.2, 196, 3.6], [5.4, 222, 4.2]], [[0.01, 157, 2.0], [2.0, 181, 2.0], [3.2, 194, 5.0], [5.4, 216, 5.6]], 'sprintbike'), cam: { follow: 'bb', toward: IN, az: 30, el: 28, dist: 10 } },
        { d: 5, c: '结束：胜者举臂绕场，裁判确认成绩。|The end: the winner raises an arm on the lap of honour.', shot: 0.6, score: [[0, say('胜者：红车', 'Winner: Red')]], banner: [[1.4, '红车晋级|Red goes through', '#1668d6', 3]], snd: [[1.0, 'cheer']], who: { ba: vk([[0.01, 244, 1.4], [5, 272, 1.6]]), bb: vk([[0.01, 236, 3.0], [5, 260, 3.0]]), a: [base(0.01, 'cycle'), base(0.8, 'winbike')], b: [base(0.01, 'cycle')] }, cam: { follow: 'a', toward: IN, az: 26, el: 18, dist: 8 } }
      ];
    }
  });

  /* ================= BMX racing ================= */
  var BMXP = R.path([0, 12, 180], [['l', 200]]);
  function hill(z) {
    if (z > 7) return Math.min(2.4, (z - 7) * 0.48);
    var y = 0; [[-2, 1.6, 0.6], [-8, 1.8, 0.75], [-12.5, 1.6, 0.75], [-20, 2.6, 0.95]].forEach(function (b) { var u = (z - b[0]) / b[1]; if (Math.abs(u) < 1) y = Math.max(y, b[2] * (1 + Math.cos(u * PI)) / 2); });
    return y;
  }
  function bk(off, pts, air) {
    var keys = R.keys(BMXP, pts.map(function (p) { return [p[0], p[1], off]; }), { y: function (s, o, p) { var y = hill(p.z) + 0.02; if (air) air.forEach(function (j) { var u = (s - j[0]) / (j[1] - j[0]); if (u > 0 && u < 1) y += 4 * j[2] * u * (1 - u); }); return y; } });
    keys.forEach(function (k, i) { var a = keys[Math.max(0, i - 1)][1], b = keys[Math.min(keys.length - 1, i + 1)][1], dz = Math.abs(b[2] - a[2]); if (dz > 0.02) k[2].rot = [-Math.atan2(b[1] - a[1], dz), 0, 0]; });
    return keys;
  }
  H.sport({
    id: 'bmx-racing', fam: 'wheels', region: 'americas', e: '🚵', n: '小轮车竞速（BMX）|BMX racing',
    what: '最多八人从起跑坡同时冲下，越过土坡和弯道，先到终点者胜。|Up to eight riders drop off a start ramp and race over jumps and berms.',
    how: ['前轮顶住起跑门。|Front wheel against the start gate.', '门一落下立刻发力。|Explode as the gate drops.', '在土坡上“压泵”或飞跃。|Pump or jump the rollers.', '在倾斜弯道抢内线。|Take the inside of the berms.', '前轮胎先触及终点线者胜。|First front tyre to the line wins.'],
    rules: ['每组最多8人。|Heats have at most eight riders.', '出发前前轮须贴住起跑门并静止。|Front wheel against the gate and still during the call.', '全覆式头盔、长袖、长裤或护膝、全指手套。|Full-face helmet, long sleeves, long or armoured trousers, full-finger gloves.', '以前轮胎触及终点线为准。|The leading tyre decides the finish.', '比赛中摘头盔视为未完赛。|Removing your helmet in a heat means DNF.'],
    score: '预赛按名次积分晋级，决赛先到者胜。|Placings in motos qualify riders; first in the final wins.',
    fouls: ['故意撞人、挡线。|Deliberately hitting or blocking.', '占错起跑位。|Using the wrong gate position.', '装备不合规。|Non-compliant kit.'],
    field: '土质赛道，带起跑坡、跳台和倾斜弯道，长约几百米。|A dirt track with a start hill, jumps and banked turns, a few hundred metres long.', equip: '20寸或24寸小轮车、全覆式头盔、护具。|20 or 24 inch BMX, full-face helmet and protectors.',
    squad: '个人赛。|Individual.', time: '一组约30–45秒。|A heat lasts about 30–45 seconds.',
    hist: '1960–70年代在美国加州由孩子模仿摩托越野而来，2008年进入奥运会。|Began with Californian children copying motocross around 1970; Olympic since 2008.',
    year: 1970, place: ['加利福尼亚, 美国|California, USA', 34.05, -118.24],
    comps: ['奥运会|Olympic Games', 'UCI BMX 世界锦标赛|UCI BMX Racing World Championships', 'UCI BMX 世界杯|UCI BMX Racing World Cup'],
    safety: '从小坡开始学，护具一件不能少。|Start on small jumps and wear every protector.',
    tips: ['起步练爆发。|Drill your gate starts.', '过坡时重心灵活。|Stay loose over jumps.', '眼看前方下一个坡。|Look at the next obstacle.'],
    quiz: [['每组最多几人？|Most riders in a heat?', '8人|8', '2人|2', '30人|30', '一起从起跑门出发。|All from one gate.'], ['什么决定名次？|What decides the finish?', '前轮胎触线|The leading tyre', '头盔过线|The helmet', '后轮过线|The rear wheel', '人和车要一起过线。|Rider and bike cross together.'], ['头盔要求？|Helmet rule?', '必须全覆式|Full-face', '可以不戴|Optional', '棒球帽即可|A cap', '开放式头盔不允许。|Open-face is not allowed.']],
    calls: [['跳台上飞得比别人高。|Jumping higher than the others.', false, '没问题。|Fine.'], ['故意用肘把旁边车手顶出赛道。|Elbowing a rival off the track.', true, '可取消资格。|Can be disqualified.'], ['比赛中途摘掉头盔。|Taking the helmet off mid-heat.', true, '记为未完赛。|Did not finish.']],
    body: ['国际自行车联盟 UCI 规则 第6部分 BMX 竞速（2026版）|UCI Regulations Part 6, BMX racing (2026)', 'https://assets.ctfassets.net/761l7gh5x5an/122Ylx2XJjbqzh6xPCu7sK/fe762381d62cd065d5549e7d7bdacfb8/6-BMX-20260101-E.pdf', '每组8人、起跑门程序、终点判定、取消资格情形、护具。|Heats of eight, gate procedure, finish rule, disqualification cases, protective kit.', '赛道长度、起跑坡高度、用时和历史为一般知识。场景只画4人。|Track length, ramp height, times and history are general knowledge. The scene shows four riders.'],
    cmp: [null, null, null, true], wiki: ['BMX racing', '小轮车'], media: 'BMX racing olympics', ctrlName: '过坡技术|Over the jump', names: ['撞坡|Cased', '贴地飞过|Low and fast', '飞太高|Too high'], results: ['掉速第3|3rd', '第1|1st', '第2|2nd'],
    view: { at: [0, 1.2, 0], dist: 10, az: 66, el: 16 }, top: { dist: 56 }, ump: [7, 3, -18], eye: 'a', sound: 'crowd', shadow: 30,
    things: [{ id: 'ba', pos: [-1.5, 2.4, 12], face: 180, make: R.bike('ba', '#c92a2a', { r: 0.26, fat: true, low: true }) }, { id: 'bb', pos: [0, 2.4, 12], face: 180, make: R.bike('bb', '#1d4ed8', { r: 0.26, fat: true, low: true }) }, { id: 'bc', pos: [1.5, 2.4, 12], face: 180, make: R.bike('bc', '#2f9e44', { r: 0.26, fat: true, low: true }) },
      { id: 'gate', pos: [0, 2.4, 11.2], make: function (K) { var g = K.group([0, 0, 0]); K.box(4.8, 0.55, 0.08, K.m.metal('#e2e8f0'), [0, 0.28, 0], { p: g }); K.box(4.8, 0.1, 0.1, K.m.gloss('#f08c00'), [0, 0.52, 0], { p: g }); return g; } }],
    players: [rider('a', 'r', 'ba', { cap: '#e03131', long: true, longSleeves: true }), rider('b', 'b', 'bb', { cap: '#1d4ed8', long: true, longSleeves: true, i: 3 }), rider('c', 'r', 'bc', { cap: '#2f9e44', shirt: '#2f9e44', long: true, longSleeves: true, i: 2 }), marshal('u', [4.6, 6], -90)],
    venue: function (K, V) {
      var M = K.m;
      V.ground({ tex: 'grass', color: '#74a857', size: 300 });
      var dirt = M.matte('#b9804f');
      for (var z = 17; z > -52; z -= 0.4) { var y = hill(z), y2 = hill(z - 0.4), L = Math.hypot(0.4, y2 - y); K.box(6.4, 0.16, L + 0.03, dirt, [0, (y + y2) / 2 - 0.08, z - 0.2], { rx: Math.atan2(y2 - y, 0.4), r: 0 }); if (y > 0.1) K.box(6.3, y, 0.42, M.matte('#8f5f38'), [0, y / 2 - 0.12, z - 0.2], { r: 0 }); }
      K.box(6.4, 2.3, 3, M.matte('#8f5f38'), [0, 1.14, 15.4], { r: 0 }); K.box(6.4, 0.1, 3, dirt, [0, 2.36, 13.4], { r: 0 });
      [-3.35, 3.35].forEach(function (x) { for (var q = 12; q > -50; q -= 3) K.cyl(0.14, 0.14, 0.5, M.matte(q % 2 ? '#f8f9fa' : '#c92a2a'), [x, hill(q) + 0.2, q]); });
      K.box(6.4, 0.02, 0.4, M.matte('#f8f9fa'), [0, 0.02, -30], { r: 0 });
      [-3.4, 3.4].forEach(function (x) { K.rod([x, 0, -30], [x, 3.2, -30], 0.08, M.gloss('#1d4ed8')); }); V.board('终点 FINISH', [0, 3.2, -30], { w: 4 });
      for (var i = 0; i < 14; i++) { tree(K, -10 - H.rnd(i) * 6, 14 - i * 5, 3 + H.rnd(i + 2) * 2); tree(K, 11 + H.rnd(i + 5) * 6, 12 - i * 5, 3 + H.rnd(i + 4) * 2); }
      K.label('起跑坡|Start hill', [-3.4, 3.4, 12], { to: 0 }); K.label('跳台|Jump', [-3.4, 1.6, -20], { from: 1, to: 2 });
    },
    play: function (v) {
      function three(a, b, c, airA) { return { ba: bk(-1.5, a, airA), bb: bk(0, b, [[18, 24, 0.3], [30, 34.5, 0.5]]), bc: bk(1.5, c, [[18, 24, 0.25]]), a: [base(0.01, 'sprintbike')], b: [base(0.01, 'sprintbike')], c: [base(0.01, 'sprintbike')] }; }
      var res = [{ c: '过坡太短：后轮撞上坡顶，速度掉了，掉到第三。|Cased it: the back wheel clips the crest and speed drains away.', b: '掉到第3|Down to third', col: '#e8590c', a: [[0.01, 24], [1.4, 32], [2.6, 34.5], [4.8, 48]], air: [[30, 33.4, 0.25]] },
        { c: '贴着坡顶低飞，落在下坡上继续加速——第一个过线！|Low and long over the jump, landing on the downslope: first to the line!', b: '冠军！|Winner!', col: '#2f9e44', a: [[0.01, 25], [1.4, 34], [3.0, 43], [4.8, 55]], air: [[30, 35, 0.6]] },
        { c: '飞得太高：滞空太久，被贴地的对手追上。|Too high: long hang time lets the low rider through.', b: '第2名|Second', col: '#e8590c', a: [[0.01, 25], [1.0, 30], [2.6, 35.5], [4.8, 50]], air: [[29.5, 36, 1.8]] }][v - 1];
      var w1 = three([[0.01, -0.2], [2.0, -0.2], [4.8, 9]], [[0.01, -0.2], [2.0, -0.2], [4.8, 8.6]], [[0.01, -0.2], [2.0, -0.2], [4.8, 8.2]]);
      w1.gate = [[0.01, [0, 2.4, 11.2]], [2.0, [0, 2.4, 11.2]], [2.25, [0, 1.8, 11.2], { rot: [-PI / 2, 0, 0] }]];
      w1.a = w1.b = w1.c = [base(0.01, 'sitbike'), base(2.0, 'sprintbike')];
      var down = { gate: [[0.01, [0, 1.8, 11.2], { rot: [-PI / 2, 0, 0] }]] };
      function g(o) { for (var k in down) o[k] = down[k]; return o; }
      return [
        { d: 4.8, c: '出发：车手前轮顶住起跑门，“Watch the gate”后门落下。|Start: wheels against the gate; after “Watch the gate” it drops.', shot: 0.62, score: [[0, say('决赛', 'Final')]], snd: [[1.0, 'beep'], [1.4, 'beep'], [2.0, 'whistle']], who: w1, cam: { follow: 'a', az: 70, el: 20, dist: 9 } },
        { d: 5, c: '越过连续土坡：小坡“压泵”贴地走，大坡飞过去。|Rollers and jumps: pump the small ones, fly the big ones.', shot: 0.5, who: g(three([[0.01, 7], [2.5, 16], [5, 27]], [[0.01, 6.5], [2.5, 16.6], [5, 28]], [[0.01, 6], [2.5, 14.8], [5, 25]], [[18, 24, 0.45]])), cam: { follow: 'a', az: 82, el: 12, dist: 9 } },
        { d: 4.8, c: res.c, shot: 0.42, slow: 0.55, banner: [[3.4, res.b, res.col]], snd: [[3.4, 'cheer']], who: g(three(res.a, [[0.01, 24.5], [1.4, 32.5], [3.2, 42], [4.8, 52]], [[0.01, 22], [4.8, 46]], res.air)), cam: { follow: 'a', az: 86, el: 8, dist: 9 } },
        { d: 5, c: '犯规：蓝车故意横过来挤倒旁边的车手，裁判判取消资格。|Foul: Blue cuts sideways into a rival on purpose and is disqualified.', shot: 0.55, banner: [[2.8, '故意冲撞：取消资格|Deliberate contact: DSQ', '#d6336c']], snd: [[2.2, 'thud'], [2.8, 'whistle']], who: g({ ba: R.keys(BMXP, [[0.01, 34, -0.8], [2.2, 44, -0.6], [5, 48, -2.6]], { y: function (s, o, p) { return hill(p.z) + 0.02; }, roll: function (s) { return s > 45 ? 1.2 : 0; } }), bb: R.keys(BMXP, [[0.01, 33.6, 0.6], [1.4, 39.6, 0.6], [2.2, 43.8, -0.3], [5, 55, 0]], { y: function (s, o, p) { return hill(p.z) + 0.02; } }), bc: bk(1.8, [[0.01, 31], [5, 52]]), a: [base(0.01, 'sprintbike'), base(2.4, 'sitbike')], b: [base(0.01, 'sprintbike')], c: [base(0.01, 'sprintbike')] }), cam: { follow: 'bb', az: 40, el: 24, dist: 8 } },
        { d: 4.8, c: '结束：按终点摄影确定名次，胜者庆祝。|The end: the order is confirmed and the winner celebrates.', shot: 0.6, score: [[0, say('冠军：红车', 'Winner: Red')]], banner: [[1.2, '红车夺冠|Red wins', '#1668d6', 3]], snd: [[1.0, 'cheer']], who: g({ ba: bk(-1.2, [[0.01, 43], [4.8, 56]]), bb: bk(0.6, [[0.01, 39], [4.8, 52]]), bc: bk(1.8, [[0.01, 37], [4.8, 50]]), a: [base(0.01, 'cycle'), base(0.8, 'winbike')], b: [base(0.01, 'cycle')], c: [base(0.01, 'cycle')] }), cam: { follow: 'a', az: 34, el: 14, dist: 7 } }
      ];
    }
  });

  /* ================= skateboarding ================= */
  function board(id) {
    return function (K) {
      var g = K.group([0, 0, 0]), M = K.m, wheels = [];
      K.box(0.22, 0.025, 0.66, M.matte('#1f2430'), [0, 0.1, 0], { p: g });
      K.box(0.2, 0.012, 0.62, M.gloss('#e8590c'), [0, 0.083, 0], { p: g });
      [-1, 1].forEach(function (s) { K.box(0.21, 0.025, 0.12, M.matte('#1f2430'), [0, 0.125, s * 0.37], { p: g, rx: -s * 0.4 }); K.box(0.14, 0.03, 0.05, M.metal('#cbd5e1'), [0, 0.065, s * 0.22], { p: g }); [-0.085, 0.085].forEach(function (x) { wheels.push(K.cyl(0.03, 0.03, 0.035, M.gloss('#f8f9fa'), [x, 0.035, s * 0.22], { p: g, rz: PI / 2 })); }); });
      return g;
    };
  }
  var STANCE = { y: 0.86, lean: 0.2, twist: 0, head: -0.1, rh: [-0.55, 1.15, 0.05], lh: [0.55, 1.15, 0.05], rf: [-0.24, 0.14, 0], lf: [0.24, 0.14, 0] };
  H.loops.stance = function (t) { var p = {}; for (var k in STANCE) p[k] = STANCE[k]; p.y = 0.86 + Math.sin(t * 3) * 0.02; return H.pose(p); };
  H.loops.lowstance = function () { var p = {}; for (var k in STANCE) p[k] = STANCE[k]; p.y = 0.6; p.lean = 0.45; return H.pose(p); };
  H.loops.airstance = function () { return H.pose({ y: 0.72, lean: 0.25, rh: [-0.65, 1.45, 0.05], lh: [0.65, 1.45, 0.05], rf: [-0.25, 0.3, 0.05], lf: [0.25, 0.3, 0.05] }); };
  H.sport({
    id: 'skateboarding', fam: 'wheels', region: 'americas', e: '🛹', n: '滑板|Skateboarding',
    what: '在街式或碗池场地上做动作，由裁判按难度和完成度打分。|Tricks on a street course or park bowl, judged for difficulty and execution.',
    how: ['站稳，蹬地滑行。|Stand on the board and push.', '蹲下蓄力做豚跳（ollie）。|Crouch and ollie.', '在台阶、扶手上做滑行或翻板。|Grind rails and flip the board over stairs.', '落地保持平衡。|Land with the wheels down and roll away.', '裁判打分，取最好成绩。|Judges score; the best counts.'],
    rules: ['街式单次滑行45–60秒，另有单招。|Street runs last 45–60 s, often with single tricks.', '碗池单次30–50秒。|Park runs last 30–50 s.', '五名裁判0–100分，去掉最高最低。|Five judges score 0–100; high and low are dropped.', '动作须在结束哨前起跳才算。|A trick must start before the horn.', '碗池必须戴头盔；街式未满18岁必须戴。|Helmets: all park skaters, and street skaters under 18.'],
    score: '最好一次滑行（加最好单招）的分数。|Best run score, plus best trick(s) in street.',
    fouls: ['超时后的动作不计。|Tricks after the horn do not count.', '摔下的动作只得低分。|A bailed trick scores low.', '要求戴头盔却不戴。|Skipping a required helmet.'],
    field: '街式场地有台阶、扶手、斜面；碗池为弧形深池。|Street courses have stairs, rails and banks; parks are deep bowls.', equip: '滑板、头盔、护具、滑板鞋。|Board, helmet, pads, flat shoes.',
    squad: '个人项目。|Individual.', time: '每次滑行不到1分钟。|Each run is under a minute.',
    hist: '1950年代由美国冲浪者发明“陆地冲浪”，2021年东京奥运会首次入奥。|Californian surfers took to boards in the 1950s; Olympic debut in Tokyo 2021.',
    year: 1955, place: ['洛杉矶, 美国|Los Angeles, USA', 34.05, -118.24],
    comps: ['奥运会|Olympic Games', '世界滑板巡回赛|World Skate Tour', '世界滑板锦标赛|World Skateboarding Championships'],
    safety: '戴头盔护腕；先学会摔倒；避开车流。|Wear a helmet and wrist guards, learn to fall, stay away from traffic.',
    tips: ['先练滑行和刹停。|Learn to push and stop first.', '膝盖弯着更稳。|Keep your knees bent.', '在草地上先练站立。|Practise standing on grass.'],
    quiz: [['几名裁判打分？|How many judges?', '5名|5', '1名|1', '20名|20', '去掉最高最低取平均。|Drop high and low, average the rest.'], ['基础起跳动作叫？|The basic jump is?', 'ollie 豚跳|Ollie', 'dribble|Dribble', 'serve|Serve', '几乎所有动作的基础。|The base of most tricks.'], ['哨响后才起跳的动作？|A trick started after the horn?', '不计分|Does not count', '加倍|Counts double', '照算|Counts', '必须在哨前起跳。|It must start before the horn.']],
    calls: [['哨响前起跳，落地在哨响后。|Popped before the horn, landed after.', false, '有效。|It counts.'], ['哨响后才起跳。|Popped after the horn.', true, '不计分。|Not scored.'], ['16岁街式选手不戴头盔。|A 16-year-old street skater without a helmet.', true, '必须戴。|A helmet is required.']],
    body: ['World Skate 滑板 街式与碗池竞赛规则（2025版）|World Skate Skateboarding Street and Park Competition Rules (2025)', 'https://www.worldskate.org/skateboarding/about/regulations.html?download=7687%3Askateboarding-street-and-park-competition-rules', '滑行时长、赛制、五裁判0–100分、哨响规则、头盔。|Run lengths, formats, five judges 0–100, the horn rule, helmets.', '历史和动作说明为一般知识。场景为街式。|History and trick descriptions are general knowledge. The scene shows street.'],
    cmp: [1, null, null, true], wiki: ['Skateboarding', '滑板'], media: 'skateboarding street competition', ctrlName: '翻板速度|Flip speed', names: ['太慢|Too slow', '刚好|Just right', '太快|Too fast'], results: ['摔倒|Bail', '干净落地|Clean', '踩偏|Sketchy'],
    view: { at: [0, 0.9, 0], dist: 8, az: 68, el: 14 }, top: { dist: 30 }, ump: [5.5, 2.2, -2], eye: 'a', sound: 'crowd', hitSound: 'clack', shadow: 14,
    things: [{ id: 'sb', pos: [0, 0.62, 9], face: 180, make: board('sb') }],
    players: [H.pl('a', 'r', [0, 9], { face: 90, base: 'stance', cap: '#1d2b45', long: true }), marshal('u', [4.2, -4], -90), marshal('u2', [4.2, -5.4], -90, { shirt: '#e9ecef' })],
    venue: function (K, V) {
      var M = K.m;
      V.ground({ tex: 'concrete', color: '#cfd4dc', size: 120 });
      var con = M.matte('#b8c0cc'), steel = M.metal('#64748b');
      /* raised deck, three stairs with a rail, a ledge and a quarter pipe */
      K.box(5, 0.6, 6, con, [0, 0.3, 7], { r: 0.02 });
      for (var i = 0; i < 3; i++) K.box(5, 0.45 - i * 0.15, 0.36, M.matte(i % 2 ? '#aab3c0' : '#c3cad4'), [0, (0.45 - i * 0.15) / 2, 3.82 - i * 0.36], { r: 0.005 });
      K.rod([1.5, 1.3, 4.4], [1.5, 0.75, 2.6], 0.04, steel); K.rod([1.5, 0.6, 4.2], [1.5, 1.24, 4.2], 0.03, steel); K.rod([1.5, 0, 2.7], [1.5, 0.78, 2.7], 0.03, steel);
      K.box(0.7, 0.42, 4, M.matte('#94a3b8'), [-1.9, 0.21, -3.2], { r: 0.03 }); K.box(0.06, 0.05, 4, steel, [-1.55, 0.43, -3.2], { r: 0 });
      for (var a = 0; a < 8; a++) { var t0 = a / 8 * 1.25, t1 = (a + 1) / 8 * 1.25, y0 = 2.2 * (1 - Math.cos(t0)), y1 = 2.2 * (1 - Math.cos(t1)), z0 = -9 - 2.2 * Math.sin(t0), z1 = -9 - 2.2 * Math.sin(t1); K.box(6, 0.08, Math.hypot(y1 - y0, z1 - z0) + 0.03, M.matte('#d9a066'), [0, (y0 + y1) / 2, (z0 + z1) / 2], { rx: Math.atan2(y1 - y0, z0 - z1), r: 0 }); }
      K.box(6, 1.5, 0.6, M.matte('#8b95a5'), [0, 0.75, -11.4], { r: 0.02 }); K.rod([-3, 1.53, -11.1], [3, 1.53, -11.1], 0.04, steel);
      V.board('街式赛 STREET', [-6, 2, -4], { w: 4, ry: PI / 2 });
      V.stands({ w: 14, l: 24, rows: 4, sides: 'w' });
      K.label('扶手|Rail', [1.5, 1.6, 3.4], { to: 2 }); K.label('长凳障碍|Ledge', [-1.9, 1, -3.2], { from: 1, to: 1 });
    },
    play: function (v) {
      function f(t, p, o) { var r = { base: 'stance', face: 90, ease: 'linear' }; for (var k in o) r[k] = o[k]; return [t, p, r]; }
      function b(t, p, o) { var r = { face: 180, ease: 'linear' }; for (var k in o) r[k] = o[k]; return [t, p, r]; }
      var res = [{ c: '翻板转得太慢，脚踩到板边——摔了（bail）。|The board flips too slowly and the feet miss: a bail.', b: '摔倒：低分|Bail: low score', col: '#d9480f', sc: '31.20' },
        { c: '跃下台阶，板在脚下翻一整圈，稳稳踩住滑走！|Off the stairs, a full flip under the feet, caught and rolled away!', b: '干净落地 92.50|Clean: 92.50', col: '#2f9e44', sc: '92.50' },
        { c: '翻得过快，脚踩偏了一点，手扶地勉强滑出。|Over-flipped: a sketchy landing with a hand down.', b: '落地不稳 68.40|Sketchy: 68.40', col: '#e8590c', sc: '68.40' }][v - 1];
      var turns = [0.6, 1, 1.5][v - 1];
      var bt = [b(0.01, [0, 0.62, 8]), b(1.2, [0, 0.62, 5]), b(1.55, [0, 0.62, 4.1]), [1.9, [0, 1.35, 3.4], { rot: [-0.25, 0, turns * PI], face: 180, ease: 'linear' }], [2.25, [0, 0.85, 2.7], { rot: [0.1, 0, turns * PI * 2], face: 180, ease: 'linear' }]];
      var rt = [f(0.01, [0, 0.62, 8]), f(1.2, [0, 0.62, 5]), f(1.55, [0, 0.62, 4.1], { base: 'lowstance' }), f(1.9, [0, 1.65, 3.4], { base: 'airstance' }), f(2.25, [0, 1.0, 2.7], { base: 'airstance' })];
      if (v === 1) { bt = bt.concat([b(2.65, [0.5, 0, 1.4], { rot: [0, 0, PI] }), b(3.6, [1.2, 0.03, -1.5], { rot: [0, 0, PI] })]); rt = rt.concat([f(2.65, [-0.1, 0, 1.6], { base: 'stand' }), f(3.2, [-0.5, 0, 0.6], { base: 'kneel' })]); }
      else { bt = bt.concat([b(2.6, [0, 0, 1.6], { rot: [0, 0, turns > 1 ? PI * 2 : PI * 2] }), b(4.8, [0, 0, -3.6], { rot: [0, 0, PI * 2] })]); rt = rt.concat([f(2.6, [0, 0, 1.6], { base: 'lowstance' }), v === 3 ? f(3.1, [0.15, 0, 0.6], { base: 'crouch' }) : f(3.2, [0, 0, 0.2]), f(4.8, [0, 0, -3.6])]); }
      var deck = function (z0, z1, t1) { return { sb: [b(0.01, [0, 0.6, z0]), b(t1, [0, 0.6, z1])], a: [f(0.01, [0, 0.6, z0]), f(t1, [0, 0.6, z1])] }; };
      return [
        { d: 4.8, c: '开始：计时响起，选手从高台蹬地出发。|Start: the clock begins and the skater pushes off the deck.', shot: 0.55, score: [[0, say('滑行 45秒', '45 s run')]], snd: [[0.6, 'beep']], who: deck(9.2, 4.6, 4.6), cam: { follow: 'a', az: 70, el: 14, dist: 6.5 } },
        { d: 5.4, c: '豚跳上长凳边缘，让轮架在铁边上滑行（grind）。|Ollie onto the ledge and grind its steel edge on the trucks.', shot: 0.5, slow: 0.7, who: { sb: [b(0.01, [-0.6, 0, 1.4]), b(1.3, [-1.45, 0, -0.9]), b(1.75, [-1.55, 0.42, -1.6], { rot: [-0.2, 0, 0] }), b(3.6, [-1.55, 0.42, -4.6], { rot: [0, 0, 0] }), b(4.2, [-1.0, 0, -5.8]), b(5.4, [-0.3, 0, -7.6])], a: [f(0.01, [-0.6, 0, 1.4]), f(1.3, [-1.45, 0, -0.9], { base: 'lowstance' }), f(1.75, [-1.55, 0.55, -1.6], { base: 'airstance' }), f(2.1, [-1.55, 0.44, -2.1]), f(3.6, [-1.55, 0.44, -4.6], { base: 'lowstance' }), f(4.2, [-1.0, 0.05, -5.8]), f(5.4, [-0.3, 0, -7.6])] }, snd: [[1.8, 'clack'], [2.4, 'swish'], [4.2, 'clack']], cam: { follow: 'a', az: 74, el: 14, dist: 5.6 } },
        { d: 4.8, c: res.c, shot: v === 1 ? 0.66 : 0.4, slow: 0.45, banner: [[2.9, res.b, res.col]], score: [[2.9, res.sc]], snd: [[1.55, 'clack'], [2.55, 'clack'], [3.0, v === 2 ? 'cheer' : 'beep']], who: { sb: bt, a: rt }, cam: { at: [0, 0.9, 3], az: 84, el: 8, dist: 6 } },
        { d: 5, c: '违规示例：哨响以后才起跳的动作，不计分。|Not counted: the trick is popped after the horn.', shot: 0.5, banner: [[2.9, '超时起跳：不计分|After the horn: no score', '#d6336c']], snd: [[1.6, 'whistle'], [2.5, 'clack']], score: [[0, say('时间到 0:00', 'Time 0:00')]], who: { sb: [b(0.01, [0, 0, 2]), b(2.2, [0, 0, -2]), b(2.55, [0, 0.45, -2.8], { rot: [-0.3, 0, 0] }), b(2.9, [0, 0, -3.6], { rot: [0, 0, 0] }), b(5, [0, 0, -7.4])], a: [f(0.01, [0, 0, 2]), f(2.2, [0, 0, -2], { base: 'lowstance' }), f(2.55, [0, 0.65, -2.8], { base: 'airstance' }), f(2.9, [0, 0, -3.6], { base: 'lowstance' }), f(5, [0, 0, -7.4])] }, cam: { follow: 'a', az: 76, el: 14, dist: 6 } },
        { d: 4.8, c: '结束：裁判亮分，最好成绩决定名次。|The end: judges post scores and the best counts.', shot: 0.6, score: [[0, say('最好成绩 92.50', 'Best score 92.50')]], banner: [[1.6, '最高分夺冠|Top score wins', '#1668d6', 3]], snd: [[1.6, 'cheer']], who: { sb: [b(0.01, [0.45, 0, -3], { face: 90 })], a: [[0.01, [0, 0, -3], { base: 'stand', face: 90 }]] }, act: [[1.6, 'a', 'cheer', { touch: false }]], cam: { at: [0.5, 1, -3], az: 74, el: 10, dist: 5.6 } }
      ];
    }
  });

  /* ================= show jumping ================= */
  function fence(K, x, z, col, spread) {
    var M = K.m;
    [0, spread || 0].forEach(function (dz, i) { if (i && !spread) return; [-2, 2].forEach(function (px) { K.box(0.16, 1.6, 0.16, M.matte('#f8f9fa'), [x + px, 0.8, z - dz]); K.box(0.5, 0.06, 0.5, M.matte('#e2e8f0'), [x + px, 0.03, z - dz]); }); [0.42, 0.72].forEach(function (y, j) { for (var q = 0; q < 8; q++) K.cyl(0.05, 0.05, 0.5, M.matte((q + j) % 2 ? col : '#ffffff'), [x - 1.75 + q * 0.5, y, z - dz], { rz: PI / 2 }); }); });
  }
  function rail(col) { return function (K) { var g = K.group([0, 0, 0]); for (var q = 0; q < 8; q++) K.cyl(0.055, 0.055, 0.5, K.m.matte(q % 2 ? col : '#ffffff'), [-1.75 + q * 0.5, 0, 0], { p: g, rz: PI / 2 }); return g; }; }
  var ARC = R.path([0, 24, 180], [['l', 200]]);
  function jumpY(s) { var y = 0; [[12.2, 19], [24.2, 31]].forEach(function (j) { var u = (s - j[0]) / (j[1] - j[0]); if (u > 0 && u < 1) y = 4 * 0.95 * u * (1 - u); }); return y; }
  H.sport({
    id: 'show-jumping', fam: 'wheels', region: 'europe', e: '🏇', n: '马术障碍赛|Show jumping',
    what: '人马合作按顺序跳过障碍，比失误少、速度快。|Horse and rider clear a course of fences with as few faults as possible, against the clock.',
    how: ['先步行勘察路线。|Walk the course first.', '铃响后在45秒内起步。|Start within 45 seconds of the bell.', '按编号顺序跳障碍。|Jump the fences in number order.', '控制步幅和起跳点。|Control stride and take-off.', '通过终点线。|Pass through the finish.'],
    rules: ['撞落横杆罚4分。|A knockdown costs 4 penalties.', '第一次拒跳罚4分，第二次淘汰。|First refusal 4 penalties, second means elimination.', '骑手落马即淘汰。|A fall of the rider eliminates.', '超过规定时间每秒（不足一秒按一秒）罚1分。|1 penalty for each second or part over time.', '男女同场竞技。|Men and women compete together.'],
    score: '罚分最少者胜；平分比时间。|Fewest penalties, then fastest time.',
    fouls: ['撞落、拒跳、跑错路线。|Knockdown, refusal, wrong course.', '落马。|Falling.', '超时。|Exceeding the time.'],
    field: '大型沙地或草地场地，10多道障碍，高度最高约1.6米。|A large arena with a dozen or so fences up to about 1.6 m.', equip: '马鞍、缰绳、头盔、长靴。|Saddle, bridle, helmet, boots.',
    squad: '个人与团体。|Individual and team.', time: '一轮约1–2分钟。|A round takes 1–2 minutes.',
    hist: '源自欧洲骑猎，1900年起进入奥运会。|Grew from riding across country in Europe; Olympic since 1900.',
    year: 1900, place: ['巴黎, 法国|Paris, France', 48.86, 2.35],
    comps: ['奥运会|Olympic Games', 'FEI 世界锦标赛|FEI World Championships', '国家杯系列赛|Nations Cup series'],
    safety: '必须戴马术头盔，建议护背心；善待马匹。|Wear a riding helmet and body protector; put the horse’s welfare first.',
    tips: ['眼睛看下一道障碍。|Look to the next fence.', '跟随马的节奏。|Move with the horse.', '从地杆练起。|Start over ground poles.'],
    quiz: [['撞落一根横杆罚几分？|A knockdown costs?', '4分|4', '1分|1', '10分|10', '拒跳第一次也是4分。|So does a first refusal.'], ['第二次拒跳？|A second refusal?', '淘汰|Elimination', '再罚4分继续|4 more and carry on', '没有处罚|Nothing', '本轮结束。|The round ends.'], ['男女分开比吗？|Are men and women separated?', '不分|No', '分|Yes', '只有团体分|Teams only', '同场竞技。|They compete together.']],
    calls: [['马蹄碰了横杆但没掉。|The horse rubs a pole that stays up.', false, '不罚分。|No penalty.'], ['马在障碍前停住不跳。|The horse stops in front of a fence.', true, '拒跳，罚4分。|Refusal: 4 penalties.'], ['撞落最上面的横杆。|The top rail falls.', true, '罚4分。|4 penalties.']],
    body: ['国际马术联合会 FEI 场地障碍规则（2025版）|FEI Jumping Rules (2025 edition)', 'https://inside.fei.org/sites/default/files/Jumping_Rules_2025_clean.pdf', '撞落与拒跳罚分、淘汰条件、超时罚分、障碍高度上限、45秒起步。|Penalties for knockdowns and disobediences, elimination, time faults, fence heights, the 45-second start.', '勘察路线、装备和历史为一般知识。|Course walking, equipment and history are general knowledge.'],
    cmp: [1, null, null, true], wiki: ['Show jumping', '场地障碍'], media: 'show jumping horse olympic', ctrlName: '进障速度|Approach speed', names: ['太慢|Too slow', '节奏好|Good rhythm', '太快|Too fast'], results: ['拒跳 4分|Refusal 4', '清障 0分|Clear 0', '撞杆 4分|Knockdown 4'],
    view: { at: [0, 1.4, 0], dist: 9, az: 74, el: 12 }, top: { dist: 56 }, ump: [9, 3, 6], eye: 'a', sound: 'crowd', hitSound: 'clack', shadow: 30,
    things: [{ id: 'h', pos: [0, 0, 24], face: 180, make: R.horse('h', '#8a4b22') }, { id: 'p1', pos: [0, 1.05, 8.5], make: rail('#c92a2a') }, { id: 'p2', pos: [0, 1.15, -3.5], make: rail('#1d4ed8') }],
    players: [H.pl('a', 'r', [0, 0.75, -0.05], { base: 'seat', face: 0, on: 'h', noDisc: true, long: true, longSleeves: true, shirt: '#14213d', shorts: '#f8f9fa', shoes: '#111111', cap: '#111111' }), marshal('u', [7, 4], -90)],
    venue: function (K, V) {
      var M = K.m;
      V.ground({ tex: 'grass', color: '#6aa84f', size: 260 });
      K.box(26, 0.05, 66, M.matte('#d8bd8a'), [0, 0.0, -4], { r: 0 });
      for (var z = 29; z > -38; z -= 3) [-13, 13].forEach(function (x) { K.box(0.1, 1, 0.1, M.matte('#f8f9fa'), [x, 0.5, z]); K.box(0.06, 0.1, 3, M.matte('#f8f9fa'), [x, 0.85, z - 1.5]); });
      fence(K, 0, 8.5, '#c92a2a'); fence(K, 0, -3.5, '#1d4ed8', 0.9);
      [[-7, -8, '#2f9e44'], [7, -16, '#f08c00'], [-6, 16, '#7048e8']].forEach(function (f) { fence(K, f[0], f[1], f[2]); });
      [['1', 8.5], ['2', -3.5]].forEach(function (n) { K.label(n[0] + ' 号障碍|Fence ' + n[0], [2.8, 1.9, n[1]], { to: 2 }); });
      for (var i = 0; i < 16; i++) { tree(K, -20 - H.rnd(i) * 8, 26 - i * 5, 4 + H.rnd(i) * 2); }
      V.board('障碍赛 SHOW JUMPING', [-12.7, 2, -10], { w: 6, ry: PI / 2 });
    },
    play: function (v) {
      function hk(pts, y) { return R.keys(ARC, pts.map(function (p) { return [p[0], p[1], 0]; }), { y: function (s) { return y === false ? 0 : jumpY(s); }, pitch: function (s) { if (y === false) return 0; var d = (jumpY(s + 0.4) - jumpY(s - 0.4)) / 0.8; return -Math.atan(d) * 0.75; } }); }
      function rb(list) { var o = []; list.forEach(function (q) { o.push(base(Math.max(0.01, q[0]), q[1])); }); return o; }
      var rest = { p1: [[0.01, [0, 1.05, 8.5]]], p2: [[0.01, [0, 1.15, -3.5]]] };
      var s3;
      if (v === 1) s3 = { c: '太慢、没底气：马在第二道障碍前突然停住——拒跳，罚4分。|Too slow: the horse stops dead at fence two. Refusal, 4 penalties.', b: '拒跳：罚4分|Refusal: 4 faults', col: '#d9480f', sc: say('罚分 4', 'Faults 4'), who: { h: hk([[0.01, 19], [1.6, 24], [2.2, 25.4], [5.2, 25.4]], false), a: rb([[0.01, 'seat']]), p2: rest.p2, p1: rest.p1 }, shot: 0.55, snd: [[2.2, 'beep']] };
      else if (v === 2) s3 = { c: '节奏正好：在恰当的起跳点起跳，四蹄高高越过双横木。|Good rhythm: take off at the right spot and sail clean over the oxer.', b: '清障！0分|Clear! 0 faults', col: '#2f9e44', sc: say('罚分 0', 'Faults 0'), who: { h: hk([[0.01, 19], [3.4, 34], [5.2, 39]]), a: rb([[0.01, 'seat'], [1.0, 'jockey'], [2.8, 'seat']]), p1: rest.p1, p2: rest.p2 }, shot: 0.37, snd: [[1.2, 'swish'], [2.6, 'thud'], [3.2, 'cheer']] };
      else s3 = { c: '冲得太快、起跳太晚：后蹄带落了最上面的横杆，罚4分。|Too fast and flat: the hind hooves take the top rail down.', b: '撞落横杆：罚4分|Rail down: 4 faults', col: '#d9480f', sc: say('罚分 4', 'Faults 4'), who: { h: hk([[0.01, 19], [2.6, 34], [5.2, 41]]), a: rb([[0.01, 'seat'], [0.8, 'jockey'], [2.2, 'seat']]), p1: rest.p1, p2: [[0.01, [0, 1.15, -3.5]], [1.4, [0, 1.15, -3.5]], [2.1, [0, 0.06, -5.6], { ease: 'in', rot: [3.4, 0.25, 0] }]] }, shot: 0.42, snd: [[1.4, 'clack'], [2.1, 'clack']] };
      return [
        { d: 4.8, c: '开始：铃声响起，骑手须在45秒内通过起点。|Start: the bell rings and the rider has 45 seconds to cross the start line.', shot: 0.6, score: [[0, say('时间 0.0秒', 'Time 0.0 s')]], snd: [[0.6, 'beep']], who: { h: hk([[0.01, -2], [1.4, -2], [4.8, 7]]), a: rb([[0.01, 'seat']]), p1: rest.p1, p2: rest.p2 }, cam: { follow: 'h', az: 70, el: 14, dist: 7.5 } },
        { d: 4.8, c: '跳第一道：收缰保持节奏，起跳时身体前倾让开马背。|Fence one: keep the rhythm, fold forward at take-off.', shot: 0.62, slow: 0.6, who: { h: hk([[0.01, 7], [3.2, 19], [4.8, 22]]), a: rb([[0.01, 'seat'], [1.4, 'jockey'], [3.4, 'seat']]), p1: rest.p1, p2: rest.p2 }, snd: [[1.8, 'swish'], [3.2, 'thud']], cam: { follow: 'h', az: 90, el: 7, dist: 7.5 } },
        { d: 5.2, c: s3.c, shot: s3.shot, slow: 0.5, banner: [[v === 1 ? 2.3 : 2.9, s3.b, s3.col]], score: [[v === 1 ? 2.3 : 2.9, s3.sc]], snd: s3.snd, who: s3.who, cam: { at: [0, 1.3, -3], az: 90, el: 8, dist: 9 } },
        { d: 5.2, c: '拒跳与绕圈：马避开障碍记一次不服从（4分）；再犯就淘汰。|Disobedience: running out past a fence is 4 penalties; a second one eliminates.', shot: 0.55, banner: [[2.6, '绕开障碍：罚4分|Run-out: 4 faults', '#d6336c']], snd: [[2.6, 'whistle']], who: { h: R.keys(ARC, [[0.01, 6, 0], [1.6, 13, 0.2], [2.6, 16, 4.4], [5.2, 25, 5.0]]), a: rb([[0.01, 'seat']]), p1: rest.p1, p2: rest.p2 }, cam: { at: [1.5, 1.2, 8], az: 40, el: 22, dist: 11 } },
        { d: 4.8, c: '结束：通过终点线，计时停止，拍拍马颈表示奖励。|The end: through the finish, the clock stops, a pat for the horse.', shot: 0.6, score: [[0, say('清障 0罚分', 'Clear round, 0 faults')]], banner: [[1.4, '罚分最少者胜|Fewest faults wins', '#1668d6', 3]], snd: [[1.4, 'cheer']], who: { h: hk([[0.01, 33], [2.4, 41], [4.8, 43]], false), a: rb([[0.01, 'seat']]), p1: rest.p1, p2: rest.p2 }, act: [[2.6, 'a', 'armUp', { touch: false }]], cam: { follow: 'h', az: 58, el: 12, dist: 7 } }
      ];
    }
  });

  /* ================= polo ================= */
  function ponyRider(id, horse, team, o) { var p = H.pl(id, team, [0, 0, 0], { base: 'seat', face: 0, on: horse, noDisc: true, long: true, shorts: '#f8f9fa', shoes: '#4a2f1a', cap: team === 'r' ? '#c92a2a' : '#1c4fd6' }); p.pos = [0, 0.75, -0.05]; for (var k in o) p[k] = o[k]; return p; }
  /* mallets: placed in the right hand every frame; swing(S) returns the angle from straight down */
  function mallets(K, ids, swing) {
    var list = ids.map(function (id) { var g = K.group([0, 0, 0]); K.cyl(0.012, 0.016, 1.3, K.m.wood('#d9a066'), [0, -0.65, 0], { p: g }); K.cyl(0.045, 0.045, 0.22, K.m.wood('#8a5a2b'), [0, -1.3, 0], { p: g, rz: PI / 2 }); return g; });
    var v = new T.Vector3(), q = new T.Quaternion(), e = new T.Euler();
    K.on(function (S, play) {
      ids.forEach(function (id, i) {
        var a = play.actors[id].a, horse = play.actors[play.actors[id].def.on].obj;
        horse.updateMatrixWorld(true); a.limbs.rh.hand.getWorldPosition(v); list[i].position.copy(v);
        var ang = swing(S, id); e.set(ang, horse.rotation.y, 0, 'YXZ'); list[i].quaternion.setFromEuler(e);
      });
    });
  }
  var PA = R.path([0, 30, 180], [['l', 300]]);
  H.sport({
    id: 'polo', fam: 'wheels', region: 'asia', e: '🏑', n: '马球|Polo',
    what: '两队骑在马上用长柄球槌把球打进对方球门。|Two mounted teams drive a ball into the goal with long mallets.',
    how: ['裁判把球抛入两队之间。|The umpire throws the ball in between the lines.', '沿“球的路线”追击。|Ride along the line of the ball.', '用右手挥槌传球射门。|Swing the mallet with the right hand.', '可以勾对手的球槌、并肩挤开。|Hook mallets or ride an opponent off.', '每进一球交换场地。|Teams change ends after every goal.'],
    rules: ['每队4人。|Four players a side.', '一节（chukka）最长7分半，一场4–6节。|A chukka lasts up to 7½ minutes; 4–6 per match.', '不得在有优先权的球员前方危险地横穿。|Never cross dangerously in front of the player with right of way.', '只能从球同侧或正后方勾槌。|Hook only from the ball side or directly behind.', '每次进球后换边。|Change ends after each goal.'],
    score: '球从两门柱之间过线得1球。|A goal is scored between the posts.',
    fouls: ['横穿球路。|Crossing the line of the ball.', '危险勾槌。|Dangerous hooking.', '危险骑行。|Dangerous riding.'],
    field: '长约275米、宽146–183米，球门宽7.3米。|About 275 m long, 146–183 m wide; goals 7.3 m wide.', equip: '球槌、球、头盔、护膝、马匹（称pony）。|Mallet, ball, helmet, knee guards and ponies.',
    squad: '每队4人。|4 per side.', time: '4–6节，每节最长7.5分钟。|4–6 chukkas of up to 7½ minutes.',
    hist: '起源于两千多年前的波斯一带中亚地区；现代规则由驻印度的英国人定型。|Played over 2,000 years ago around Persia and Central Asia; the British in India shaped the modern game.',
    year: -500, place: ['波斯（伊朗）|Persia (Iran)', 32.65, 51.67],
    comps: ['世界马球锦标赛（FIP）|FIP World Polo Championship', '阿根廷公开赛|Argentine Open', '英国金杯赛|The Gold Cup, England'],
    safety: '高速与硬球，必须戴头盔护具，接受训练。|Fast horses and a hard ball: helmets, pads and training are essential.',
    tips: ['先练好骑术。|Learn to ride well first.', '用木马练挥槌。|Practise swings on a wooden horse.', '眼睛盯球。|Keep your eye on the ball.'],
    quiz: [['一节叫什么？|A period is called?', 'chukka|Chukka', 'quarter|Quarter', 'inning|Inning', '最长7分半。|Up to 7½ minutes.'], ['每队几人？|Players per side?', '4人|4', '11人|11', '2人|2', '全部骑马。|All mounted.'], ['进球后？|After a goal?', '两队换边|Teams change ends', '原地继续|No change', '比赛结束|Match ends', '保证场地公平。|It evens out the pitch.']],
    calls: [['沿球路并肩把对手挤开。|Riding an opponent off shoulder to shoulder.', false, '合法。|Legal.'], ['在对方前面突然横穿球路。|Cutting across the line just in front of a rider.', true, '严重犯规。|A serious foul.'], ['从马的另一侧越过马身勾槌。|Hooking across the pony’s body.', true, '违规。|Not allowed.']],
    body: ['南非马球协会 2026 规则蓝皮书|South African Polo Association Blue Book rules 2026', 'https://www.sapolo.co.za/wp-content/uploads/2026/03/2026-Blue-Book-Rules-WEB.pdf', '场地与球门尺寸、节数时长、4人制、球路优先权、横穿、勾槌、换边、罚则。|Ground and goal sizes, chukkas, four a side, line of the ball, crossing, hooking, changing ends, penalties.', '各国协会规则略有不同；历史为一般知识。场景只画每队2人。|National rules differ a little; history is general knowledge. The scene shows two riders a side.'],
    cmp: [4, 275, 183, false], wiki: ['Polo', '马球'], media: 'polo match horses', ctrlName: '挥槌方向|Shot line', names: ['偏左|Wide left', '正中|Straight', '被勾槌|Hooked'], results: ['出界|Wide', '进球|Goal', '没打出去|Hooked'],
    view: { at: [0, 1.4, 0], dist: 12, az: 66, el: 16 }, top: { dist: 70, at: [0, 0, 0] }, ump: [12, 3, -10], eye: 'a', sound: 'crowd', hitSound: 'clack', shadow: 44, ball: { type: 'polo', r: 0.06, at: [0, 0.06, 18] },
    things: [{ id: 'h1', pos: [-2, 0, 24], face: 180, make: R.horse('h1', '#8a4b22', { cloth: '#c92a2a' }) }, { id: 'h2', pos: [2, 0, 14], face: 0, make: R.horse('h2', '#3b2418', { cloth: '#1c4fd6' }) }, { id: 'h3', pos: [6, 0, 16], face: 180, make: R.horse('h3', '#c9a27e', { cloth: '#c92a2a' }) }, { id: 'h4', pos: [-6, 0, 8], face: 0, make: R.horse('h4', '#5b5b5b', { cloth: '#1c4fd6' }) }, { id: 'hu', pos: [9, 0, 20], face: -90, make: R.horse('hu', '#d9d2c5', { cloth: '#222222' }) }],
    players: [ponyRider('a', 'h1', 'r'), ponyRider('b', 'h2', 'b', { i: 3 }), ponyRider('c', 'h3', 'r', { i: 2 }), ponyRider('d', 'h4', 'b', { i: 1 }), ponyRider('u', 'hu', 'r', { shirt: '#f1c40f', cap: '#111111', i: 4 })],
    venue: function (K, V) {
      var M = K.m;
      V.ground({ tex: 'grass', color: '#5f9e45', size: 700 });
      /* true size: back lines 137.5 m from the centre, yard lines 30, 40 and 60 yards from them. The pitch slides between steps so the throw-in is at the centre and the shot is at a real goal. */
      var pitch = V.field({ w: 146, l: 275, margin: 4, tex: 'grass', color: '#63a84a', marginColor: '#569341', y: 0.004, draw: function (g) { g.box(0, 0, 146, 275, { lw: 0.3, color: '#ffffff' }); g.line(-73, 0, 73, 0, 0.2, '#ffffff'); [82.5, 101, 110].forEach(function (d) { [-d, d].forEach(function (z) { g.line(-73, z, 73, z, 0.2, '#ffffff'); }); }); } });
      var goals = K.group([0, 0, 0]);
      [-137.5, 137.5].forEach(function (z) { [-3.65, 3.65].forEach(function (x) { K.cyl(0.14, 0.14, 3.4, M.gloss('#c92a2a'), [x, 1.7, z], { p: goals }); K.cyl(0.15, 0.15, 0.5, M.matte('#ffffff'), [x, 2.6, z], { p: goals }); }); });
      K.on(function (S) { var dz = S.step === 0 ? 18 : S.step === 3 ? 60 : 113.5; pitch.position.z = dz; goals.position.z = dz; });
      V.stands({ w: 40, l: 70, rows: 5, sides: 'w' });
      K.label('球门宽 7.3米|Goal 7.3 m wide', [0, 3.8, -24], { from: 2, to: 2 }); K.label('球的路线|Line of the ball', [0, 0.3, 4], { from: 1, to: 3 });
    },
    play: function (v) {
      function hk(pts) { return R.keys(PA, pts); }
      var hits = [[], [1.9], [1.6], [], []];
      /* swing: wind back then through at each hit time of the step; the hooked shot stops short */
      return (function () {
        var sh = [{ c: '挥偏了一点：球从门柱外侧滚出。|A touch off line: the ball slides wide of the post.', b: '射偏|Wide', col: '#e8590c', to: [-7.5, 0.06, -30], sc: '0 - 0' },
          { c: '正中球心，球穿过两门柱——进球！|Struck clean between the posts: goal!', b: '进球！|Goal!', col: '#2f9e44', to: [0.4, 0.06, -34], sc: say('红 1 : 0 蓝', 'Red 1 : 0 Blue') },
          { c: '蓝方从后面勾住红方球槌，射门没打出去——这是合法的勾槌。|Blue hooks Red’s mallet from behind: a legal hook, and no shot.', b: '合法勾槌|Legal hook', col: '#1971c2', to: [0, 0.06, -10], sc: '0 - 0' }][v - 1];
        var swingAt = { 1: { a: 2.0 }, 2: { a: 2.0 }, 3: {} };
        hits = [{}, { c: 1.3, a: 3.9 }, v === 3 ? {} : { a: 2.0 }, {}, {}];
        var steps = [
          { d: 4.8, c: '开球：裁判骑马把球滚入两队之间。|Throw-in: the mounted umpire rolls the ball between the teams.', shot: 0.6, score: [[0, say('第1节 7:00', 'Chukka 1, 7:00')]], who: { h1: hk([[0.01, 6, -2], [1.6, 6, -2], [4.6, 11.4, -0.8]]), h2: [[0.01, [2, 0, 14]], [1.6, [2, 0, 14]], [4.6, [1.0, 0, 17], { face: 0 }]], h3: hk([[0.01, 12, 6], [4.8, 14, 5]]), h4: [[0.01, [-6, 0, 8]], [4.8, [-4, 0, 11]]], hu: [[0.01, [9, 0, 18], { face: -90 }], [4.8, [9, 0, 18]]] }, ball: [[0.01, [8, 1.6, 18]], [1.2, [8, 1.6, 18]], [2.6, [0, 0.06, 18], { arc: 0.6 }]], snd: [[1.2, 'whistle']], cam: { at: [0, 1.2, 18], az: 62, el: 20, dist: 14 } },
          { d: 5.6, c: '沿球路传球：队友把球打到前方，前锋追着球骑过去。|Along the line: a team-mate hits the ball forward and the striker rides it down.', shot: 0.55, who: { h1: hk([[0.01, 12, -0.8], [3.9, 30, -0.8], [5.6, 37, -0.8]]), h3: hk([[0.01, 14, 3], [1.3, 17.4, 0.8], [5.6, 31, 3]]), h2: hk([[0.01, 10, 2.2], [5.6, 33, 1.6]]), h4: [[0.01, [-6, 0, 8]], [5.6, [-6, 0, -12], { face: 180 }]], hu: hk([[0.01, 8, 10], [5.6, 32, 10]]) }, ball: [[0.01, [0, 0.06, 13.2]], [1.3, [0, 0.06, 13.2]], [3.2, [0, 0.06, -1], { ease: 'out' }], [3.9, [0, 0.06, -1.6]], [5.6, [0, 0.06, -10], { ease: 'out' }]], snd: [[1.3, 'clack'], [3.9, 'clack']], cam: { follow: 'h1', az: 66, el: 22, dist: 13 } },
          { d: 5.2, c: sh.c, shot: 0.52, slow: 0.55, banner: [[3.2, sh.b, sh.col]], score: [[3.2, sh.sc]], who: { h1: hk([[0.01, 34, -0.8], [2.0, 42, -0.8], [5.2, 50, -0.8]]), h2: hk([[0.01, 31, 1.2], [2.0, 40.6, 0.3], [5.2, 49, 1.6]]), h3: hk([[0.01, 30, 5], [5.2, 46, 5]]), h4: [[0.01, [-6, 0, -12], { face: 180 }], [5.2, [-7, 0, -18]]], hu: hk([[0.01, 30, 10], [5.2, 45, 10]]) }, ball: v === 3 ? [[0.01, [0, 0.06, -11.6]], [5.2, [0, 0.06, -12.4]]] : [[0.01, [0, 0.06, -11.6]], [2.0, [0, 0.06, -12.4]], [3.4, sh.to, { ease: 'out' }]], snd: [[2.0, 'clack'], [3.2, v === 2 ? 'cheer' : 'beep']], cam: { at: [0, 1, -17], az: v === 3 ? 60 : 16, el: 17, dist: 17 } },
          { d: 5.4, c: '犯规：蓝方在红方正前方横穿球路，非常危险，裁判判罚球。|Foul: Blue cuts across the line right in front of Red. Dangerous: a penalty hit.', shot: 0.5, slow: 0.7, banner: [[2.8, '横穿球路：犯规|Crossing the line: foul', '#d6336c']], ring: [[2.3, [0, 1.4, -5], '#ff3b30', 1.4, 1.4]], snd: [[2.7, 'whistle']], who: { h1: hk([[0.01, 22, -0.8], [2.4, 33, -0.8], [5.4, 36, -0.8]]), h2: [[0.01, [8, 0, -5], { face: -90 }], [2.4, [0.5, 0, -5]], [5.4, [-9, 0, -5]]], h3: hk([[0.01, 18, 6], [5.4, 33, 6]]), h4: [[0.01, [-6, 0, -14]], [5.4, [-6, 0, -16]]], hu: [[0.01, [9, 0, 2], { face: -90 }], [5.4, [6, 0, -1]]] }, ball: [[0.01, [0, 0.06, 0]], [2.6, [0, 0.06, -9], { ease: 'out' }]], cam: { at: [0, 1.2, -3], az: 38, el: 28, dist: 17 } },
          { d: 5, c: '结束：最后一节哨响，进球多者胜；进一球就换边。|The end: at the final bell more goals wins; ends change after each goal.', shot: 0.55, score: [[0, say('红 1 : 0 蓝 全场结束', 'Full time: Red 1 : 0')]], banner: [[1.4, '红队胜|Red wins', '#1668d6', 3]], snd: [[1.0, 'cheer']], who: { h1: [[0.01, [-3, 0, 2], { face: 180 }], [3.2, [-1.4, 0, -3], { face: 0 }]], h2: [[0.01, [3, 0, -8], { face: 0 }], [3.2, [1.4, 0, -5]]], h3: [[0.01, [6, 0, 6], { face: -90 }]], h4: [[0.01, [-7, 0, -4], { face: 90 }]], hu: [[0.01, [8, 0, -3], { face: -90 }]] }, ball: [[0.01, [0, 0.06, 4]]], act: [[1.8, 'a', 'armUp', { touch: false }], [2.0, 'c', 'armUp', { touch: false }]], cam: { at: [0, 1.4, -2], az: 74, el: 14, dist: 14 } }
        ];
        return steps;
      })();
    }
  });
  var poloItem = H.byId.polo, poloVenue = poloItem.venue, poloPlay = poloItem.play, cur = { v: 2 };
  poloItem.play = function (v) { cur.v = v; return poloPlay(v); };
  poloItem.venue = function (K, V) {
    poloVenue(K, V);
    mallets(K, ['a', 'b', 'c', 'd'], function (S, id) {
      var t = null;
      if (S.step === 1) t = id === 'c' ? 1.3 : id === 'a' ? 3.9 : null;
      if (S.step === 2) t = id === 'a' ? 2.0 : id === 'b' && cur.v === 3 ? 2.0 : null;
      if (t == null) return -0.55;
      var u = S.tau - t;
      if (cur.v === 3 && S.step === 2 && u > -0.02) return id === 'a' ? 0.7 : -0.1;
      /* positive angle points the head backwards (up and behind on the wind-up) */
      return u < -0.8 ? -0.55 : u < -0.25 ? -0.55 + (u + 0.8) / 0.55 * 2.75 : u < 0.2 ? 2.2 - (u + 0.25) / 0.45 * 3.4 : u < 0.9 ? -1.2 + (u - 0.2) / 0.7 * 0.65 : -0.55;
    });
  };
})();
