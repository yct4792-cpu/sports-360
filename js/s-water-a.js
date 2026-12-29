/* World Sports 360 — water sports: swimming, diving, water polo, artistic swimming, rowing, canoe sprint, sailing, surfing, dragon boat. */
(function () {
  'use strict';
  var T = window.THREE, H = window.S360, P = H.pose, L = H.loops, PI = Math.PI, TAU = PI * 2;
  var sin = Math.sin, cos = Math.cos, clamp = H.clamp, ease = H.ease, rnd = H.rnd, lerp = H.lerp;

  /* ---------- shared helpers ---------- */
  /* extra body positions for this file (names start with w-) */
  var POINT = {}; /* bases in which the toes are pointed */
  function pose(name, f, point) { L[name] = typeof f === 'function' ? f : function () { return P(f); }; if (point) POINT[name] = 1; }
  var UPARMS = { rh: [-0.05, 2.0, 0.02], lh: [0.05, 2.0, 0.02], rf: [-0.05, 0.02, 0], lf: [0.05, 0.02, 0] };
  pose('w-line', UPARMS, true);
  pose('w-tuck', { lean: 0.95, head: 0.5, rh: [-0.16, 0.86, 0.44], lh: [0.16, 0.86, 0.44], rf: [-0.08, 0.6, 0.27], lf: [0.08, 0.6, 0.27] }, true);
  pose('w-pike', { lean: 1.75, head: 0.4, rh: [-0.12, 0.95, 0.72], lh: [0.12, 0.95, 0.72], rf: [-0.05, 0.84, 0.86], lf: [0.05, 0.84, 0.86] }, true);
  pose('w-twist', { rh: [-0.06, 1.42, 0.2], lh: [0.02, 1.62, 0.16], rf: [-0.05, 0.02, 0], lf: [0.05, 0.02, 0] }, true);
  pose('w-long', { rh: [-0.2, 0.75, 0.04], lh: [0.2, 0.75, 0.04], rf: [-0.05, 0.02, 0], lf: [0.05, 0.02, 0] }, true);
  /* any orientation as [pitch, yaw, roll]: first turn about the long axis (twist), then about the hips (somersault) */
  var qa = new T.Quaternion(), qb = new T.Quaternion(), eu = new T.Euler(), X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0);
  function near(v, p) { return v + Math.round((p - v) / TAU) * TAU; }
  function euler(pitch, tw, prev) {
    qa.setFromAxisAngle(X, pitch).multiply(qb.setFromAxisAngle(Y, tw)); eu.setFromQuaternion(qa, 'YXZ');
    var A = [near(eu.x, prev[0]), near(eu.y, prev[1]), near(eu.z, prev[2])], B = [near(PI - eu.x, prev[0]), near(eu.y + PI, prev[1]), near(eu.z + PI, prev[2])];
    function d(q) { return Math.abs(q[0] - prev[0]) + Math.abs(q[1] - prev[1]) + Math.abs(q[2] - prev[2]); }
    return d(A) <= d(B) ? A : B;
  }
  /* keys for a flight: a, b = hip positions; h = extra arc; p = [from,to] somersault angle; w = [from,to] twist; tw = [u0,u1] part of the flight in which the twist happens; bases = [[u,name]] */
  function tumble(o) {
    var n = o.n || 24, keys = [], prev = o.prev || [o.p[0], 0, 0], bi = 0, bs = o.bases || [], w = o.w || [0, 0], tw = o.tw || [0.15, 0.85];
    for (var i = 0; i <= n; i++) {
      var u = i / n, pr = o.prof ? o.prof(u) : u, tt = clamp((u - tw[0]) / (tw[1] - tw[0]));
      prev = euler(o.p[0] + (o.p[1] - o.p[0]) * pr, w[0] + (w[1] - w[0]) * tt, prev);
      var opt = { rot: prev.slice(), ease: 'linear' };
      while (bi < bs.length && bs[bi][0] <= u + 1e-6) { opt.base = bs[bi][1]; bi++; }
      keys.push([o.t0 + (o.t1 - o.t0) * u, [lerp(o.a[0], o.b[0], u), lerp(o.a[1], o.b[1], u) + 4 * (o.h || 0) * u * (1 - u) - 0.93, lerp(o.a[2], o.b[2], u)], opt]);
    }
    keys.end = prev;
    return keys;
  }
  /* slow start and finish, quick in the middle: like tucking in and opening out */
  function tuckProf(a, b, edge) { return function (u) { return u < a ? edge * (u / a) * (u / a) * 0.5 + edge * 0.5 * u / a : u > b ? 1 - edge * (1 - u) / (1 - b) * (0.5 + 0.5 * (1 - u) / (1 - b)) : edge + (1 - 2 * edge) * (u - a) / (b - a); }; }
  /* point the toes of anyone in one of the POINT positions */
  function toes(K) {
    var rx = new T.Quaternion().setFromAxisAngle(X, 1.15), q = new T.Quaternion();
    K.on(function (S, play) {
      for (var id in play.actors) {
        var r = play.actors[id];
        if (!r.a || !r.track || !POINT[r.track.base]) continue;
        var body = r.a.root.children[0];
        ['rf', 'lf'].forEach(function (k) { var m = r.a.limbs[k]; q.copy(body.quaternion).multiply(m.sh.quaternion).multiply(m.el.quaternion).multiply(rx); m.foot.quaternion.copy(q); });
      }
    });
  }
  /* splashes written in the steps as spl: [[t, [x,y,z], size]] */
  function splashes(K, n) {
    var list = [];
    K.on(function (S, play) { list = (play.steps()[S.step].spl || []).filter(function (e) { var a = S.tau - e[0]; return a > 0 && a < 1.5; }).map(function (e) { return [e[1], S.tau - e[0], e[2] || 1]; }); });
    K.particles(n || 320, '#ffffff', 0.17, function (i, v) {
      if (!list.length) return false;
      var e = list[i % list.length], a = e[1], k = e[2], an = rnd(i) * TAU, up = (1.6 + rnd(i + 5) * 3.4) * Math.sqrt(k), out = (0.25 + rnd(i + 9) * 1.3) * k;
      v.set(e[0][0] + cos(an) * out * a, e[0][1] + up * a - 4.9 * a * a, e[0][2] + sin(an) * out * a);
      return v.y > -0.05;
    }, { tex: 'drop', o: 0.95 });
  }
  /* white water: src(S, play) -> list of [x,y,z, dx,dz (drift over its life), spread, height] */
  function foam(K, n, size, src, o) {
    var list = [];
    K.on(function (S, play) { list = src(S, play) || []; });
    return K.particles(n, '#ffffff', size, function (i, v, S) {
      if (!list.length) return false;
      var e = list[i % list.length], u = H.frac(S.t * (0.55 + rnd(i) * 0.5) + rnd(i + 3)), sp = e[5] * (0.35 + u);
      v.set(e[0] + e[3] * u + (rnd(i + 7) - 0.5) * 2 * sp, e[1] + (e[6] || 0) * 4 * u * (1 - u) * rnd(i + 13), e[2] + e[4] * u + (rnd(i + 11) - 0.5) * 2 * sp);
    }, { o: 0.75, tex: (o && o.tex) || 'soft' });
  }
  function atWorld(r, limb, out) { return r.a.world(limb, out); }
  function hips(p, y) { return [p[0], (y || 0) - 0.93, p[1]]; }
  function towel(K, pos, c) { K.box(0.5, 0.06, 0.9, K.m.fabric(c), pos); }

  /* ---------- 1 swimming ---------- */
  function stroke(t, ph) { return ph ? ph * 1.02 : t * 4.4; }
  pose('w-free', function (t, ph) {
    var a = stroke(t, ph), k = t * 15;
    return P({ head: -0.35, twist: sin(a) * 0.45, rh: [-0.2, 1.42 + cos(a) * 0.6, 0.02 + sin(a) * 0.42], lh: [0.2, 1.42 - cos(a) * 0.6, 0.02 - sin(a) * 0.42], rf: [-0.08, 0.03, sin(k) * 0.15], lf: [0.08, 0.03, -sin(k) * 0.15] });
  }, true);
  pose('w-dolphin', function (t) { var s = sin(t * 11); return P({ lean: s * 0.12, rh: [-0.04, 2.0, 0], lh: [0.04, 2.0, 0], rf: [-0.04, 0.04, 0.04 + s * 0.2], lf: [0.04, 0.04, 0.04 + s * 0.2] }); }, true);
  pose('w-mark', { y: 0.72, lean: 1.5, head: -0.2, rh: [-0.2, 0.03, 0.34], lh: [0.2, 0.03, 0.34], rf: [-0.1, 0.12, -0.38], lf: [0.12, 0, 0.18] });
  pose('w-plant', { lean: 0.35, rh: [-0.05, 1.96, 0.25], lh: [0.05, 1.96, 0.25], rf: [-0.14, 0.42, 0.1], lf: [0.14, 0.42, 0.1] });
  pose('w-reach', function (t) { var k = t * 15; return P({ head: -0.5, twist: -0.3, rh: [-0.12, 2.02, 0.02], lh: [0.24, 0.85, 0.06], rf: [-0.08, 0.03, sin(k) * 0.12], lf: [0.08, 0.03, -sin(k) * 0.12] }); }, true);
  pose('w-upright', function (t) { return P({ lean: 0.1, rh: [-0.42, 1.36 + sin(t * 3) * 0.04, 0.3], lh: [0.42, 1.36 - sin(t * 3) * 0.04, 0.3], rf: [-0.18, 0.25 + sin(t * 5) * 0.12, 0.1], lf: [0.18, 0.25 - sin(t * 5) * 0.12, 0.1] }); }, true);

  var PRONE = 1.52;
  function block(K, x, z, n) {
    var M = K.m, g = K.group([x, 0, z]);
    K.box(0.34, 0.62, 0.34, M.metal('#c7ccd4'), [0, 0.31, 0.1], { p: g });
    K.box(0.55, 0.07, 0.72, M.plastic('#f1f3f5'), [0, 0.68, 0], { p: g, rx: 0.1 });
    K.box(0.5, 0.02, 0.62, M.rubber('#1864ab'), [0, 0.722, 0], { p: g, rx: 0.1 });
    K.box(0.46, 0.05, 0.16, M.rubber('#343a40'), [0, 0.83, 0.33], { p: g, rx: -0.5 });
    K.rod([-0.2, 0.55, -0.34], [0.2, 0.55, -0.34], 0.015, M.chrome(), { p: g });
    var c = K.group([0, 0.35, 0.28], { p: g });
    K.box(0.3, 0.3, 0.02, M.plastic('#1c6dd0'), [0, 0, 0], { p: c });
    K.text(String(n), 0.26, 0.26, [0, 0, 0.02], { p: c });
  }
  H.item({
    id: 'swimming', fam: 'water', region: 'europe', e: '🏊',
    n: '竞技游泳|Swimming',
    what: '在分道的泳池里，用规定的泳姿比谁先游完全程并触壁。|A race in a pool with lanes: swim the set distance in the set stroke and touch the wall first.',
    how: ['哨声后站上出发台；听到“各就各位”弯腰抓住台沿，静止不动。|Step up on the whistle. On “take your marks”, bend, hold the edge and stay still.',
      '出发信号响，蹬台入水，身体拉成一条线。|On the signal, dive in with the body stretched into one line.',
      '水下用海豚腿滑行，最多15米就要出水。|Glide with dolphin kicks; the head must surface by 15 m.',
      '四种泳姿：自由泳、仰泳、蛙泳、蝶泳。|Four strokes: freestyle, backstroke, breaststroke and butterfly.',
      '到池边转身：自由泳翻滚蹬壁，蛙泳和蝶泳要双手同时触壁。|Turn at the wall: tumble turn in freestyle; a two-hand touch in breaststroke and butterfly.',
      '游完全程后触到电子触板，计时停止。|At the end, touch the electronic pad to stop the clock.'],
    rules: ['发令前起动即取消资格，没有第二次机会。|Starting before the signal means disqualification; there is no second chance.',
      '自由泳、仰泳、蝶泳出发和转身后，头要在15米前露出水面。|In freestyle, backstroke and butterfly the head must break the surface by 15 m after the start and each turn.',
      '蛙泳、蝶泳每次转身和到终点都要双手同时触壁。|Breaststroke and butterfly need a touch with both hands together at every turn and at the finish.',
      '自由泳每一趟都要用身体某个部位碰到池壁。|In freestyle some part of the body must touch the wall on every length.',
      '个人混合泳顺序：蝶、仰、蛙、自。混合接力顺序：仰、蛙、蝶、自。|Individual medley order: fly, back, breast, free. Medley relay order: back, breast, fly, free.'],
    score: '不计分，比时间：先触壁者胜，成绩精确到百分之一秒。|No points: the first to touch wins. Times are given to a hundredth of a second.',
    fouls: ['抢跳：信号响以前开始出发动作。|False start: starting to move off before the signal.', '蛙泳或蝶泳只用一只手触壁。|A one-hand touch in breaststroke or butterfly.', '潜泳超过15米。|Staying under water past 15 m.', '接力时，前一人还没触壁，下一人双脚已离台。|In a relay, leaving the block before the teammate has touched.', '拉泳道绳或妨碍别人。|Pulling the lane rope or getting in another swimmer’s way.'],
    field: '长池50米（短池25米）；大赛池宽25米、每条泳道宽2.5米；水深一般2米以上。|Long course 50 m (short course 25 m); a championship pool is 25 m wide with 2.5 m lanes, usually 2 m deep or more.',
    equip: '泳衣或泳裤、泳帽、泳镜。|Swimsuit, cap and goggles.',
    squad: '个人项目每条泳道1人，决赛通常8人；接力每队4人。|One swimmer per lane, usually eight in a final; relays have four.',
    time: '50米约20多秒，100米约1分钟，1500米约15分钟以上。|50 m takes a little over 20 seconds, 100 m about a minute and 1500 m around 15 minutes or more.',
    hist: '游泳古来就有；19世纪30年代伦敦开始办室内比赛，1896年成为首届现代奥运会项目。|People have always swum. Indoor races began in London in the 1830s, and swimming was in the first modern Olympics in 1896.',
    year: 1837, place: ['伦敦, 英国|London, England', 51.51, -0.13],
    comps: ['奥运会（1896年起）|Olympic Games (since 1896)', '世界游泳锦标赛|World Aquatics Championships', '世界短池游泳锦标赛|World Short Course Championships', '东南亚运动会|SEA Games'],
    safety: '只在有救生员和大人看着的地方游；浅水区绝不能跳水；下水前先热身。|Swim only where a lifeguard and an adult are watching. Never dive into shallow water. Warm up first.',
    tips: ['身体放平，眼睛看池底。|Lie flat and look at the pool floor.', '转头换气，不要抬头。|Turn the head to breathe; do not lift it.', '每次蹬壁后都要收紧成流线型。|Squeeze into a tight streamline after every push-off.'],
    quiz: [
      ['自由泳出发后，头最迟几米要出水？|After a freestyle start, by what distance must the head surface?', ['15米|15 m', '25米|25 m', '没有限制|No limit'], 0, '规则写明15米前头要破水。|The rule says the head must break the surface by the 15 m mark.'],
      ['蛙泳转身时怎样触壁？|How do you touch the wall in breaststroke?', ['一只手|One hand', '双手同时|Both hands together', '用脚|With the feet'], 1, '蛙泳和蝶泳都要双手同时触壁。|Breaststroke and butterfly need both hands at the same time.'],
      ['个人混合泳第一个泳姿是？|Which stroke comes first in the individual medley?', ['仰泳|Backstroke', '自由泳|Freestyle', '蝶泳|Butterfly'], 2, '顺序是蝶、仰、蛙、自。|The order is fly, back, breast, free.']
    ],
    calls: [
      ['运动员在出发信号响之前就起跳。|A swimmer dives before the starting signal.', true, '抢跳，取消资格。|A false start: disqualified.'],
      ['自由泳转身时没有用手，只用脚碰到池壁。|In a freestyle turn the swimmer touches only with the feet.', false, '自由泳用身体任何部位碰壁都可以。|In freestyle any part of the body may touch.'],
      ['蝶泳到终点时右手先触壁，左手后到。|At a butterfly finish the right hand touches first and the left later.', true, '必须双手同时触壁。|Both hands must touch at the same time.']
    ],
    body: { n: '世界泳联 World Aquatics|World Aquatics', url: 'https://media.specialolympics.org/resources/sports-essentials/swimming/m-e-r-c/World-Aquatics-Swimming-Rules-EN.pdf',
      ok: '出发、15米、双手触壁、自由泳触壁、接力出发和混合泳顺序（世界泳联游泳规则文本，由特奥会网站提供）；另查了2026年8月世界泳联规则说明中的抢跳条款。|Starts, 15 m, two-hand touch, freestyle touch, relay take-over and medley order (World Aquatics swimming rules hosted by Special Olympics); also the false-start article in World Aquatics’ commentary of August 2026.',
      no: '那份规则文本没有写明版本日期；泳池和泳道尺寸、人数与用时按一般知识。|That rules text shows no edition date. Pool and lane sizes, numbers and typical times are from general knowledge.' },
    cmp: { side: 1, len: 50, wid: 25, olympic: true },
    wiki: ['Swimming (sport)', '游泳'], media: 'swimming race freestyle pool',
    ctrl: { n: '转身时机|Timing of the turn', min: 1, max: 3, step: 1, val: 2, names: ['太早|Too early', '刚好|Just right', '太晚|Too late'] },
    out: function (v) { return [['蹬壁|Push-off', ['脚够不到墙|Feet miss the wall', '有力，滑得远|Strong and long', '腿太挤，没力|Cramped and weak'][v - 1]], ['名次|Place', ['第三|3rd', '第一|1st', '第二|2nd'][v - 1]]]; },
    view: { at: [0, 0.2, 21], dist: 14, az: 52, el: 24 }, top: { dist: 62, at: [0, 0, 0] }, ref: [9.5, 2.0, -21], ump: [9.5, 2.0, -21], look: [1.25, -0.6, 0], eye: 'a', sound: 'splash',
    players: [
      { id: 'a', pos: [1.25, 0.74, 25.25], face: 180, base: 'stand', skin: '#e9b48c', shirt: '#e9b48c', shorts: '#c92a2a', hair: '#e03131', goggles: '#212529', bare: true, i: 0 },
      { id: 'b', pos: [-1.25, 0.74, 25.25], face: 180, base: 'stand', skin: '#7a4a2f', shirt: '#7a4a2f', shorts: '#1c4fa0', hair: '#1c6dd0', goggles: '#212529', bare: true, i: 3 },
      { id: 'c', pos: [3.75, 0.74, 25.25], face: 180, base: 'stand', skin: '#c98d63', shirt: '#c98d63', shorts: '#2b8a3e', hair: '#f59f00', goggles: '#212529', bare: true, i: 1 },
      { id: 'd', pos: [-3.75, 0.74, 25.25], face: 180, base: 'stand', skin: '#f2c6a0', shirt: '#f2c6a0', shorts: '#343a40', hair: '#12b886', goggles: '#212529', bare: true, i: 4 },
      { id: 'u', pos: [-13.4, 0.02, 21.5], face: 90, base: 'stand', shirt: '#f8f9fa', shorts: '#f1f3f5', long: true, noDisc: true, i: 2 }
    ],
    venue: function (K, V) {
      var M = K.m;
      V.ground({ color: '#cfd6df', size: 120, y: -2.6 });
      V.pool({ w: 25, l: 50, lanes: 10, depth: 2.5, deck: 5 });
      V.stands({ w: 34, l: 60, rows: 5, sides: 'nw' });
      for (var k = 0; k < 10; k++) { var x = -11.25 + k * 2.5; block(K, x, 25.42, k); block(K, x, -25.42, k); [[24.98, 1], [-24.98, -1]].forEach(function (q) { K.box(2.3, 0.75, 0.02, M.plastic('#ffe066'), [x, -0.28, q[0]], { r: 0 }); K.box(2.3, 0.06, 0.03, M.black(), [x, -0.5, q[0] - q[1] * 0.005], { r: 0 }); }); }
      /* backstroke flags 5 m from each end */
      [20, -20].forEach(function (z) {
        [-13, 13].forEach(function (s) { K.cyl(0.04, 0.04, 2, M.metal(), [s, 1, z]); });
        K.rod([-13, 1.9, z], [13, 1.9, z], 0.008, M.white(), { cast: false });
        for (var i = 0; i < 40; i++) K.mesh(new T.ConeGeometry(0.13, 0.3, 3, 1, true), M.matte(['#e03131', '#f8f9fa', '#1c6dd0', '#ffd43b'][i % 4], { side: T.DoubleSide }), [-12.6 + i * 0.645, 1.74, z], { rx: PI, cast: false });
      });
      K.cyl(0.05, 0.05, 1.1, M.metal(), [-12.9, 0.55, 21.2]); K.box(0.4, 0.28, 0.2, M.black(), [-12.9, 1.15, 21.2]);
      K.label('出发台|Starting block', [3.75, 1.2, 25.4], { to: 0 });
      K.label('泳道宽 2.5 米|Lane 2.5 m', [0, 0.1, 19.5], { to: 1 });
      K.label('触板|Touch pad', [3.75, 0.05, -25], { from: 2, to: 2 });
      K.label('触板停表|Touch pad stops the clock', [3.75, 0.05, 25], { from: 4 });
      K.label('发令员|Starter', [-13.4, 2.1, 21.5], { from: 3, to: 3 });
      toes(K); splashes(K);
      foam(K, 260, 0.2, function (S, play) {
        var out = [], v = new T.Vector3();
        ['a', 'b', 'c', 'd'].forEach(function (id) {
          var r = play.actors[id], t = r.track; if (!/w-free|w-reach/.test(t.base) || t.pos[1] < -1.25) return;
          var dir = t.dir ? Math.sign(t.dir[1]) : 0;
          atWorld(r, 'rf', v); out.push([v.x, 0.03, v.z, 0, -dir * 1.6, 0.22, 0.28]);
          ['rh', 'lh'].forEach(function (h) { atWorld(r, h, v); if (v.y < 0.12 && v.y > -0.35) out.push([v.x, 0.03, v.z, 0, -dir * 0.8, 0.12, 0.2]); });
        });
        return out;
      });
    },
    play: function (v) {
      var ids = ['a', 'b', 'c', 'd'], X0 = { a: 1.25, b: -1.25, c: 3.75, d: -3.75 };
      function start(id, t, dist) {
        var x = X0[id], k = [[0.9, null, { base: 'w-mark' }], [t, [x, 0.86, 25.1], { base: 'w-line' }]];
        return k.concat(tumble({ t0: t + 0.02, t1: t + 0.75, a: [x, 1.55, 24.7], b: [x, 0.12, 21.6], h: 0.35, p: [0.75, 1.95], n: 10 }),
          [[t + 1.2, [x, -1.95, 19.6], { rot: [1.5, 0, 0], base: 'w-dolphin', ease: 'linear' }], [6, [x, -1.75, dist], { ease: 'linear', rot: [1.45, 0, 0] }]]);
      }
      var w1 = {}; ids.forEach(function (id, i) { w1[id] = start(id, 2.75 + [0.02, 0, 0.09, 0.05][i], [13.6, 13.9, 14.4, 14.1][i]); });
      var spl1 = ids.map(function (id, i) { return [3.42 + [0.02, 0, 0.09, 0.05][i], [X0[id], 0, 20.7], 0.8]; });
      var w2 = {}; ids.forEach(function (id, i) { w2[id] = [[0.01, [X0[id], -1.7, [12.6, 12.9, 13.4, 13.1][i]], { rot: [1.45, 0, 0], base: 'w-dolphin' }], [1.0, [X0[id], -0.95, [10.4, 10.6, 11.3, 11][i]], { rot: [PRONE, 0, 0], base: 'w-free', ease: 'linear' }], [5.4, [X0[id], -0.93, [0.2, 0.0, 1.6, 0.9][i]], { ease: 'linear' }]]; });
      /* tumble turn: hips stop at zt, feet are planted on the wall at -25 */
      function turn(id, z0, t0, zt, away, t2) {
        var x = X0[id];
        return [[0.01, [x, -0.93, z0], { rot: [PRONE, 0, 0], base: 'w-free' }], [t0, [x, -0.93, zt + 1.1], { ease: 'linear', base: 'w-long' }]]
          .concat(tumble({ t0: t0 + 0.02, t1: t0 + 0.85, a: [x, 0, zt + 1.1], b: [x, -0.42, zt], p: [PRONE, PRONE + PI], n: 14, bases: [[0.08, 'w-tuck'], [0.72, 'w-plant']] }),
            [[t0 + 1.12, null, { base: 'w-line' }]],
            tumble({ t0: t0 + 1.14, t1: t2, a: [x, -0.42, zt], b: [x, -0.55, away], p: [PRONE + PI, PRONE + PI], w: [0, PI], tw: [0.1, 0.55], prev: [PRONE + PI, 0, 0], prof: function (u) { return u; }, n: 14 }));
      }
      var zt = [-23.35, -24.42, -24.72][v - 1], aw = [-22.0, -18.4, -20.7][v - 1];
      var res = [
        { c: '转身太早：翻滚后脚够不到墙，蹬了个空，只能回头碰壁再走，掉到第三。|Turned too early: the feet miss the wall. The swimmer must go back to touch it and drops to third.', b: '没碰到墙|Missed the wall', col: '#e8590c' },
        { c: '转身刚好：离墙一臂多就翻滚，双脚蹬住墙，收紧身体滑得又快又远。|Just right: tumble a little over an arm’s length out, plant both feet, then glide fast in a tight line.', b: '漂亮的转身！|A great turn!', col: '#2f9e44' },
        { c: '转身太晚：离墙太近，腿挤成一团，蹬不出力，被蓝帽超过。|Turned too late: jammed against the wall, the legs have no room to push. Blue goes past.', b: '太近了，没力|Too close, no power', col: '#e8590c' }][v - 1];
      var w3 = { a: turn('a', -18.6, 1.45, zt, aw, 4.9), b: turn('b', -18.3, 1.5, -24.42, -19.4, 4.9), c: turn('c', -17.6, 1.95, -24.42, -20.2, 5.3), d: turn('d', -17.9, 1.8, -24.42, -20, 5.3) };
      if (v === 1) w3.a = w3.a.slice(0, 18).concat([[3.2, [1.25, -1.35, -24.35], { ease: 'linear' }], [3.6, null, { base: 'w-line' }]], tumble({ t0: 3.62, t1: 5.4, a: [1.25, -0.42, -24.35], b: [1.25, -0.55, -22], p: [PRONE + PI, PRONE + PI], w: [0, PI], tw: [0.1, 0.5], prev: [PRONE + PI, 0, 0], n: 12 }));
      var w4 = {}; ids.forEach(function (id) { w4[id] = [[0.01, [X0[id], 0.74, 25.25], { rot: [0, 0, 0], base: 'stand', face: 180 }]]; });
      w4.a.push([0.7, null, { base: 'w-mark' }], [3.4, null, { base: 'stand' }]); w4.c.push([0.75, null, { base: 'w-mark' }], [3.5, null, { base: 'stand' }]); w4.d.push([0.65, null, { base: 'w-mark' }], [3.6, null, { base: 'stand' }]);
      w4.b = w4.b.concat(start('b', 1.75, 14).slice(0, 13), [[4.2, [-1.25, -0.93, 18.8], { rot: [0.1, 0, 0], base: 'w-upright' }]]);
      w4.b[1][0] = 0.7;
      /* the last metres back to the start wall */
      var tf = { a: [3.05, 2.35, 2.75][v - 1], b: [2.6, 2.75, 2.45][v - 1], c: 2.9, d: 3.3 }, w5 = {};
      ids.forEach(function (id, i) { w5[id] = [[0.01, [X0[id], -0.93, 23.86 - tf[id] * 2.15], { rot: [PRONE, 0, 0], base: 'w-free', face: 0 }], [tf[id] - 0.3, [X0[id], -0.93, 23.86 - 0.62], { ease: 'linear', base: 'w-reach' }], [tf[id], [X0[id], -0.93, 23.88], { ease: 'linear' }], [tf[id] + 0.5, null], [tf[id] + 1.2, [X0[id], -1.22, 24.1], { rot: [0, 0, 0], base: 'w-upright' }], [tf[id] + 1.7, null, { face: 250 }]]; });
      return [
        { d: 6, c: '出发：“各就各位”后静止，信号一响立刻蹬台，身体拉直入水。|The start: hold still after “take your marks”, then drive off the block and enter in a straight line.', who: w1, spl: spl1, shot: 0.52, score: [[0, '100米自由泳|100 m freestyle']],
          act: [[1.2, 'u', 'armUp', { dur: 3 }]], snd: [[2.65, 'beep'], [3.45, 'splash']], cam: { at: [0, 0.7, 22.6], dist: 11.5, az: 58, el: 15 } },
        { d: 5.4, c: '出水后划水：双臂轮流划，双腿上下打水，转头换气。15米前头要露出水面。|Surface and swim: arms pull in turn, legs flutter, the head turns to breathe. The head must be up by 15 m.', who: w2, shot: 0.6, snd: [[1, 'splash']],
          cam: { follow: 'a', dist: 8.5, az: 62, el: 26 } },
        { d: 5.6, c: res.c, who: w3, shot: 0.415, slow: 0.6, banner: [[2.9, res.b, res.col, 2.2]], snd: [[2.6, 'thud']], ring: [[2.2, [1.25, -0.45, -24.9], res.col, 0.5, 1.4]],
          cam: { at: [1.0, -0.5, -22.6], dist: 8, az: 74, el: 27 }, close: { follow: 'a', az: 84, el: 22, dist: 3.6 }, score: [[0, '50米转身|50 m turn']] },
        { d: 5, c: '犯规示例：信号还没响，蓝帽先跳了。抢跳直接取消资格，没有第二次机会。|Foul: Blue dives before the signal. A false start means disqualification, with no second chance.', who: w4, spl: [[2.42, [-1.25, 0, 20.7], 0.9]], shot: 0.42,
          act: [[2.6, 'u', 'armUp', { dur: 3 }]], banner: [[2.3, '抢跳：取消资格|False start: disqualified', '#d6336c', 2.6]], snd: [[2.3, 'whistle'], [2.42, 'splash']], ring: [[1.8, [-1.25, 0.8, 25.2], '#ff3b30', 0.6]],
          cam: { at: [0, 0.8, 23], dist: 11.5, az: 50, el: 16 } },
        { d: 6, c: ['终点：手碰到触板，计时停止。转身失误的红帽第三个到。|The finish: the hand hits the pad and the clock stops. After the poor turn Red is third.', '终点：红帽伸直手臂最先碰到触板，赢得比赛！|The finish: Red stretches out and hits the pad first. Red wins!', '终点：蓝帽先触壁；转身太挤的红帽只差一点，第二。|The finish: Blue touches first. Red, slowed by the cramped turn, is just second.'][v - 1], who: w5, shot: 0.43,
          act: [[4.4, v === 2 ? 'a' : 'b', 'cheer', { dur: 2.4 }]], spl: ids.map(function (id) { return [tf[id], [X0[id], 0, 24.8], 0.35]; }), snd: [[2.4, 'cheer'], [2.4, 'splash']],
          score: [[0, '最后几米|Last metres'], [3.3, ['1 蓝  2 黄  3 红|1 Blue  2 Yellow  3 Red', '1 红  2 蓝  3 黄|1 Red  2 Blue  3 Yellow', '1 蓝  2 红  3 黄|1 Blue  2 Red  3 Yellow'][v - 1]]], banner: [[3.0, v === 2 ? '红帽第一！|Red wins!' : '蓝帽第一|Blue wins', '#1668d6', 3]], cam: { at: [0, 0.2, 22.6], dist: 11, az: 58, el: 26 } }
      ];
    }
  });
})();
