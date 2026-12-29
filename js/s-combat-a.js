/* World Sports 360 — combat sports. Two bodies in contact need exact hands and feet, so these scenes use a small
   choreographer (S360.cbt) instead of who/act: each step has cho:{playerId:[[t,{p:[x,z],f:yawDeg,b:'basePose',...pose, RH:[otherId,part,[x,y,z]]}],...]}.
   A key means "be like this at time t"; missing fields carry over. RH/LH/RF/LF lock a hand or foot onto a body part of the other athlete. */
(function () {
  'use strict';
  var H = window.S360, T = window.THREE;
  if (H.cbt) return;
  var C = (H.cbt = {}), PI = Math.PI, W = C.POSE = {
    stand: {},
    attn: { rh: [-0.24, 0.8, 0.02], lh: [0.24, 0.8, 0.02], rf: [-0.07, 0, 0], lf: [0.07, 0, 0] },
    bow: { lean: 0.55, head: 0.25, rh: [-0.2, 0.72, 0.22], lh: [0.2, 0.72, 0.22], rf: [-0.07, 0, 0], lf: [0.07, 0, 0] },
    guard: { y: 0.87, lean: 0.1, twist: -0.32, rh: [-0.1, 1.42, 0.26], lh: [0.13, 1.45, 0.4], rf: [-0.17, 0, -0.26], lf: [0.14, 0, 0.24] },
    jab: { y: 0.86, lean: 0.14, twist: -0.6, rh: [-0.1, 1.44, 0.24], lh: [0.02, 1.52, 0.82], rf: [-0.16, 0, -0.28], lf: [0.14, 0, 0.32] },
    cross: { y: 0.85, lean: 0.2, twist: 0.55, rh: [-0.02, 1.5, 0.84], lh: [0.1, 1.46, 0.28], rf: [-0.15, 0.03, -0.24], lf: [0.14, 0, 0.32] },
    cover: { y: 0.84, lean: 0.12, twist: 0, rh: [-0.09, 1.55, 0.25], lh: [0.09, 1.55, 0.25], rf: [-0.17, 0, -0.26], lf: [0.14, 0, 0.2] },
    ref: { y: 0.9, lean: 0.12, rh: [-0.27, 0.98, 0.25], lh: [0.27, 0.98, 0.25], rf: [-0.2, 0, -0.08], lf: [0.2, 0, 0.1] },
    refUp: { rh: [-0.24, 2.08, 0.05] }, refUpL: { lh: [0.24, 2.08, 0.05] },
    refOut: { rh: [-0.8, 1.42, 0.1] }, refOutL: { lh: [0.8, 1.42, 0.1] },
    refFwd: { rh: [-0.2, 1.42, 0.68] }, refStop: { rh: [-0.18, 1.42, 0.62], lh: [0.18, 1.42, 0.62], lean: 0.1 },
    refPart: { rh: [-0.75, 1.3, 0.3], lh: [0.75, 1.3, 0.3], lean: 0.15 },
    lie: { pitch: -1.5, lift: -0.78, head: 0.25, rh: [-0.55, 0.95, 0.0], lh: [0.55, 0.95, 0.0], rf: [-0.18, 0.12, 0.22], lf: [0.18, 0.05, 0.05] }
  };
  var LIMB = { RH: 'rh', LH: 'lh', RF: 'rf', LF: 'lf' };
  function clone(s) { var o = {}, k; for (k in s) o[k] = s[k]; o.pose = H.pose(s.pose); o.lock = {}; for (k in s.lock) o.lock[k] = s.lock[k]; return o; }
  /* state after a key */
  function step(prev, k) {
    var s = clone(prev), f;
    if (k.p) s.p = k.p.length === 2 ? [k.p[0], s.p[1], k.p[1]] : k.p.slice();
    if (k.f != null) s.f = k.f;
    if (k.b) { s.pose = H.pose(W[k.b]); s.lock = {}; s.dir = null; }
    for (f in k) {
      if (LIMB[f]) { if (k[f]) s.lock[LIMB[f]] = k[f]; else delete s.lock[LIMB[f]]; }
      else if (s.pose[f] != null && f !== 'p') s.pose[f] = Array.isArray(k[f]) ? k[f].slice() : k[f];
    }
    if (k.dir !== undefined) s.dir = k.dir;
    return s;
  }
  function parts(a) {
    var l = a.limbs, torso = l.rh.sh.parent;
    return { torso: torso, body: torso.parent, head: a.headG, re: l.rh.el, le: l.lh.el, rk: l.rf.el, lk: l.lf.el, rh: l.rh.hand, lh: l.lh.hand, rf: l.rf.foot, lf: l.lf.foot, rs: l.rh.sh, ls: l.lh.sh, rt: l.rf.sh, lt: l.lf.sh, root: a.root };
  }
  C.parts = parts;
  var ez = H.ease, tw = new T.Vector3(), mi = new T.Matrix4();
  function prep(steps, rec) {
    var id = rec.id, d = rec.def, s = { p: d.pos.length === 2 ? [d.pos[0], 0, d.pos[1]] : d.pos.slice(), f: typeof d.face === 'number' ? d.face : 0, pose: H.pose(W[d.b0 || 'stand']), lock: {}, dir: null };
    steps.forEach(function (st) {
      var list = [[-1, s, {}]];
      ((st.cho || {})[id] || []).forEach(function (k) { s = step(s, k[1]); list.push([k[0], s, k[1]]); });
      (st._c = st._c || {})[id] = list;
    });
  }
  function solve(list, t) {
    var i = 0; while (i + 1 < list.length && list[i + 1][0] <= t) i++;
    var A = list[i], B = list[i + 1];
    if (!B) return { p: A[1].p, f: A[1].f, pose: H.pose(A[1].pose), lk: A[1].lock, dir: A[1].dir, sp: 0, dist: 0, u: 1 };
    var t0 = Math.max(0, A[0]), span = Math.max(0.001, B[0] - t0), u = H.clamp((t - t0) / span), o = B[2], e = o.e === 'lin' ? u : o.e === 'in' ? u * u : o.e === 'out' ? 1 - (1 - u) * (1 - u) : ez(u), a = A[1], b = B[1];
    var L = function (x, y) { return x + (y - x) * e; }, d = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
    var r = { p: [L(a.p[0], b.p[0]), L(a.p[1], b.p[1]) + (o.arc ? 4 * o.arc * u * (1 - u) : 0), L(a.p[2], b.p[2])], f: L(a.f, b.f), pose: H.pose(e <= 0 ? a.pose : e >= 1 ? b.pose : H.mixPose(a.pose, b.pose, e)), dir: a.dir && b.dir ? [0, 1, 2].map(function (j) { return L(a.dir[j], b.dir[j]); }) : b.dir || a.dir, lk: {}, sp: o.slide ? 0 : d / span * Math.min(1, 6 * u * (1 - u)), dist: d * e, u: u };
    ['rh', 'lh', 'rf', 'lf'].forEach(function (k) {
      var la = a.lock[k], lb = b.lock[k];
      if (la || lb) r.lk[k] = la && lb ? (la === lb || (la[0] === lb[0] && la[1] === lb[1]) ? [lb[0], lb[1], [0, 1, 2].map(function (j) { return L(la[2][j], lb[2][j]); }), 1] : e < 0.5 ? la : lb) : lb ? [lb[0], lb[1], lb[2], e] : [la[0], la[1], la[2], 1 - e];
    });
    return r;
  }
  /* call inside venue(): gear = {playerId:[function(K,parts){...}]}, extra(S,play,parts) runs every frame */
  C.go = function (K, gear, extra) {
    var ready = false, ids = [], G = {};
    K.on(function (S, play) {
      var steps = play.steps(), id, st;
      if (!ready) {
        ready = true;
        for (id in play.actors) if (!play.actors[id].thing) { G[id] = parts(play.actors[id].a); (gear[id] || []).forEach(function (f) { f(K, G[id]); }); if (steps.some(function (s) { return s.cho && s.cho[id]; })) ids.push(id); }
      }
      ids.forEach(function (k) { if (!steps[0]._c || !steps[0]._c[k]) prep(steps, play.actors[k]); });
      st = steps[S.step];
      var now = {};
      ids.forEach(function (k, n) {
        var r = play.actors[k], a = r.a, q = (now[k] = solve(st._c[k], S.tau)), p = q.pose, up = Math.abs(p.pitch) < 0.3 && Math.abs(p.roll) < 0.3 && p.lift > -0.1;
        if (up) {
          p.y += Math.sin(S.t * 4.6 + n * 2) * 0.006;
          var w = H.clamp((q.sp - 0.3) / 1.6), ph = q.dist * 3.6;
          if (w > 0 && p.lift < 0.1 && q.p[1] < 1.3) { var rn = H.loops.run(0, ph, Math.max(1.2, q.sp)); ['rf', 'lf'].forEach(function (f) { if (!q.lk[f]) for (var j = 0; j < 3; j++) p[f][j] += (rn[f][j] - p[f][j]) * w * (j === 1 ? 0.8 : 0.65); }); }
        }
        a.root.position.set(q.p[0], q.p[1], q.p[2]); a.root.rotation.set(0, q.f * PI / 180, 0); a.root.updateMatrix();
        if (a.equip[0] && q.dir) a.equip[0].dir = (a.equip[0].dir || new T.Vector3()).set(q.dir[0], q.dir[1], q.dir[2]).normalize();
        if (q.dir && r.def.two) { var dl = Math.hypot(q.dir[0], q.dir[1], q.dir[2]); for (var j = 0; j < 3; j++) p.lh[j] = p.rh[j] - q.dir[j] / dl * 0.23; }
        a.apply(p);
      });
      for (var pass = 0; pass < 2; pass++) ids.forEach(function (k) {
        var q = now[k], any = false, a = play.actors[k].a, g = G[k];
        for (var f in q.lk) {
          var l = q.lk[f], src = l[0] === 'w' ? null : G[l[0]][l[1]];
          if (src) { src.updateWorldMatrix(true, false); tw.set(l[2][0], l[2][1], l[2][2]).applyMatrix4(src.matrixWorld); } else tw.set(l[2][0], l[2][1], l[2][2]);
          g.body.updateWorldMatrix(true, false); mi.copy(g.body.matrixWorld).invert(); tw.applyMatrix4(mi);
          var wt = l[3] == null ? 1 : l[3], v = [tw.x, tw.y + q.pose.y - (f === 'rf' || f === 'lf' ? 0.055 : 0), tw.z], b0 = (q.b0 = q.b0 || {})[f] || (q.b0[f] = q.pose[f].slice());
          for (var j = 0; j < 3; j++) q.pose[f][j] = b0[j] + (v[j] - b0[j]) * wt;
          any = true;
        }
        if (any) a.apply(q.pose);
      });
      if (extra) extra(S, play, G);
    });
  };

  /* ---------- clothing and safety gear ---------- */
  var sh = function (p) { return { p: p, shell: true }; };
  function lath(K, prof, col, par, sz, pos) { var m = K.lathe(prof, K.m.matte(col, { side: T.DoubleSide }), pos || [0, 0, 0], { p: par, shell: true, seg: 22 }); m.scale.z = sz || 1; return m; }
  C.gi = function (col, belt, o) { o = o || {}; var edge = o.edge || (col === '#1f4fb0' ? '#17408f' : '#cfd4da'); return function (K, g) {
    lath(K, [[0.155, 0.1], [0.172, 0], [0.2, -0.2]], col, g.body, 0.8);
    [-1, 1].forEach(function (s) { K.tube([[s * 0.085, 0.575, 0.03], [s * 0.07, 0.5, 0.125], [-s * 0.005, 0.3, 0.122], [-s * 0.045, 0.12, 0.105]], 0.015, K.m.matte(edge), sh(g.torso)); });
    [g.re, g.le].forEach(function (e) { lath(K, [[0.052, 0.02], [0.062, -0.12], [0.068, -(o.sleeve || 0.22)]], col, e); });
    [g.rk, g.lk].forEach(function (e) { lath(K, [[0.066, 0.06], [0.078, -0.1], [0.088, -(o.leg || 0.34)]], col, e); });
    [g.rt, g.lt].forEach(function (e) { lath(K, [[0.095, -0.05], [0.09, -0.25], [0.072, -0.44]], col, e); });
    if (belt) {
      var b = K.m.matte(belt), t = K.torus(0.148, 0.024, b, [0, 0.09, 0], { p: g.torso, rx: PI / 2, shell: true }); t.scale.y = 0.78;
      K.ball(0.032, b, [0, 0.09, 0.118], sh(g.torso)); [-1, 1].forEach(function (s) { K.box(0.034, 0.24, 0.012, b, [s * 0.045, -0.03, 0.142], { p: g.torso, rz: s * 0.28, rx: -0.12, shell: true }); });
    }
  }; };
  /* padded head guard with an open face */
  C.headguard = function (col, o) { o = o || {}; return function (K, g) {
    var h = K.group([0, 0, 0], { p: g.head }), mat = K.m.gloss(col, { side: T.DoubleSide });
    var m = K.mesh(new T.SphereGeometry(0.142, 30, 18, PI / 2 + 0.85, PI * 2 - 1.7, 0.18, PI * 0.62), mat, [0, 0.012, -0.004], sh(h)); m.scale.set(0.98, 1.06, 1.02);
    K.torus(0.128, 0.026, mat, [0, 0.075, 0.002], { p: h, rx: PI / 2 - 0.12, shell: true });
    if (o.cheek !== false) [-1, 1].forEach(function (s) { var c = K.ball(0.045, mat, [s * 0.088, -0.045, 0.07], sh(h)); c.scale.set(0.6, 1.2, 0.9); });
    K.torus(0.062, 0.012, mat, [0, -0.105, 0.03], { p: h, shell: true, rx: 1.15 });
    g.headguard = h;
  }; };
  C.wrap = function (keys, col, r, len, y) { return function (K, g) { keys.forEach(function (k) { lath(K, [[r * 0.8, y || -0.02], [r, (y || -0.02) - len * 0.3], [r * 0.92, (y || -0.02) - len]], col, g[k]); }); }; };
  C.trunk = function (col, o) { o = o || {}; return function (K, g) {
    lath(K, [[0.166, 0.07], [0.176, 0.2], [0.2, 0.36], [0.212, 0.47], [0.185, 0.53]], col, g.torso, 0.76);
    if (o.spot) { var c = K.cyl(0.075, 0.075, 0.012, K.m.matte(o.spot), [0, 0.33, 0.15], { p: g.torso, rx: PI / 2 - 0.06, shell: true }); c.castShadow = false; }
    [-1, 1].forEach(function (s) { K.tube([[s * 0.13, 0.5, 0.1], [s * 0.12, 0.6, 0.01], [s * 0.12, 0.5, -0.1]], 0.022, K.m.matte(col), sh(g.torso)); });
  }; };
  C.feet = function (col) { return function (K, g) { [g.rf, g.lf].forEach(function (f) { var b = K.ball(0.066, K.m.matte(col), [0, 0.012, 0.05], sh(f)); b.scale.set(0.9, 0.72, 1.55); }); }; };
  C.tie = function (K, g) { K.box(0.04, 0.2, 0.012, K.m.matte('#1d2b45'), [0, 0.42, 0.133], sh(g.torso)); K.box(0.075, 0.035, 0.03, K.m.matte('#1d2b45'), [0, 0.55, 0.09], sh(g.torso)); };
  C.bowtie = function (K, g) { [-1, 1].forEach(function (s) { K.box(0.05, 0.035, 0.014, K.m.matte('#111827'), [s * 0.028, 0.55, 0.095], sh(g.torso)); }); };
  C.chair = function (K, x, z, ry, col, y) { var g = K.group([x, y || 0, z], { ry: ry || 0 }); K.box(0.46, 0.05, 0.44, K.m.plastic(col || '#495057'), [0, 0.44, 0], { p: g }); K.box(0.46, 0.46, 0.04, K.m.plastic(col || '#495057'), [0, 0.7, -0.22], { p: g }); [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(function (p) { K.rod([p[0], 0, p[1]], [p[0], 0.44, p[1]], 0.015, K.m.metal('#8a919c'), { p: g }); }); return g; };
  C.table = function (K, x, z, w, ry, col, y) { var g = K.group([x, y || 0, z], { ry: ry || 0 }); K.box(w, 0.05, 0.6, K.m.wood('#c99a66'), [0, 0.74, 0], { p: g }); K.box(w - 0.04, 0.7, 0.03, K.m.matte(col || '#1c4f9c'), [0, 0.37, 0.26], { p: g }); return g; };
  C.sc = function (a, b) { return '红 ' + a + ' : ' + b + ' 蓝|Red ' + a + ' : ' + b + ' Blue'; };
})();

(function () {
  'use strict';
  var H = window.S360, C = H.cbt;
  /* ================= boxing ================= */
  H.item({
    id: 'boxing', fam: 'combat', region: 'europe', e: '🥊', n: '拳击|Boxing',
    what: '两人戴手套在方形擂台上，只用拳头打对方的正面头部和上身来得分。讲究步法、距离和防守。|Two boxers in padded gloves score with clean punches to the front of the head and upper body in a roped ring. Footwork, distance and defence decide it.',
    how: ['双方听裁判说明后碰拳，铃响开始。|After the referee’s instructions the boxers touch gloves; the bell starts the round.', '站侧身架势，双手护住脸和身体。|Stand side-on with both hands guarding the face and body.', '前手刺拳量距离，后手直拳得分。|The lead-hand jab measures distance; the rear-hand cross scores.', '用格挡、闪躲和步法不让对方打中。|Block, slip and step so the other punches miss.', '每回合由裁判员评分，三回合后分高者胜。|Judges score every round; the better card after three rounds wins.'],
    rules: ['成年组每场3回合，每回合3分钟，中间休息1分钟。|Elite bouts: 3 rounds of 3 minutes, with 1 minute’s rest between them.', '5名评分裁判在台边打分，台上主裁不打分。|Five judges score from ringside; the referee in the ring does not score.', '采用“10分必给制”：赢的一方10分，另一方9分或更少。|“10-point must”: the round’s winner gets 10, the other boxer 9 or fewer.', '被击倒或明显受影响时，主裁数到8。|After a knockdown, or if a boxer looks unsteady, the referee counts to eight.', '警告一次会在每张评分卡上扣1分，第三次警告取消资格。|Each warning takes a point off every card; a third warning means disqualification.'],
    score: '看清晰有效的击中次数，再看技术战术和积极性，赢一回合得10分。|Quality clean punches first, then technique and tactics, then competitiveness. Win a round and you get 10.',
    fouls: ['打腰带以下、后脑或背部。|Hitting below the belt, the back of the head or the back.', '搂抱、拉住或推对方。|Holding, clinching or pushing.', '用头、肘、前臂，或用拳套内侧打人。|Using the head, elbow or forearm, or hitting with the inside of the glove.', '对方倒地后还出拳。|Hitting an opponent who is down.', '转身背对对手，或消极不打。|Turning your back or avoiding the contest.'],
    field: '方形擂台，围绳内约6.1×6.1米，台高约1米，四道围绳；红角和蓝角相对。|A square ring about 6.1 × 6.1 m inside the ropes, about 1 m high, with four ropes; red and blue corners face each other.',
    equip: '拳套（284或340克）、护齿、护手绷带、护裆；女子和青少年要戴头盔，成年男子不戴。|Gloves (284 or 340 g), mouthguard, hand wraps, groin guard. Women and youths wear a head guard; elite men do not.',
    squad: '1对1，按体重分级。主裁1人，评分裁判5人。|One against one, in weight classes. One referee and five judges.',
    time: '3×3分钟，连休息约11分钟。|3 × 3 minutes: about 11 minutes with rests.',
    hist: '古希腊奥运会已有拳击；戴手套、分回合的现代规则在19世纪60年代的英国成形。|Boxing was in the ancient Greek Olympics; modern rules with gloves and timed rounds took shape in England in the 1860s.',
    year: 1867, place: ['伦敦, 英国|London, England', 51.51, -0.13],
    comps: ['奥运会（1904年起，1912年除外）|Olympic Games (since 1904, except 1912)', '世界拳击锦标赛|World Boxing Championships', '东南亚运动会、亚运会|SEA Games and Asian Games'],
    safety: '一定要有教练看着练；戴护齿、头盔和合适的手套；头部不舒服马上停。孩子可以只练步法和打沙包。|Only train with a coach; wear a mouthguard, head guard and proper gloves; stop at once if the head hurts. Children can enjoy footwork and bag work alone.',
    tips: ['出拳后马上收回护脸。|Bring the hand straight back to guard after every punch.', '力量从后脚转动开始。|Power starts from turning the back foot.', '打完就走一步，别站着不动。|Step away after you punch; don’t stand still.'],
    quiz: [['谁给每回合打分？|Who scores each round?', ['5名台边裁判|Five ringside judges', '台上主裁|The referee', '观众|The crowd'], 0, '主裁只管规则和安全。|The referee only controls rules and safety.'],
      ['赢一回合得几分？|How many points for winning a round?', ['10分|10', '1分|1', '3分|3'], 0, '叫“10分必给制”。|It is called the 10-point must system.'],
      ['哪里不能打？|Where may you not hit?', ['腰带以下|Below the belt', '脸的正面|Front of the face', '上身正面|Front of the body'], 0, '腰带以下是犯规。|Below the belt is a foul.']],
    calls: [['拳头打在对方手套上被挡住了。|The punch lands on the opponent’s gloves.', false, '合法，但不得分。|Legal, but it does not score.'], ['累了抱住对方不放。|A tired boxer hugs the other and won’t let go.', true, '搂抱犯规，会被提醒或警告。|Holding is a foul: a caution or a warning.'], ['对方滑倒了，还继续出拳。|Punching after the opponent has slipped down.', true, '对方倒地时必须停手。|You must stop when the opponent is down.']],
    body: { n: '世界拳击联合会 World Boxing|World Boxing', url: 'https://swebox.se/wp-content/uploads/2026/01/229567_WBTR_webb.pdf', ok: '回合数和时间、5名裁判、10分必给制、数8、警告扣分、犯规清单、拳套重量、头盔规定（World Boxing 竞赛规则2024年11月版，瑞典拳击协会网站）。|Rounds, five judges, 10-point must, eight count, warnings, foul list, glove weights and head-guard rule (World Boxing Competition Rules, November 2024 edition, on the Swedish federation’s site).', no: '擂台尺寸出自西澳政府的场地指南（引用旧AIBA规则），没有在World Boxing文本中核对到；也没有确认是否有更新版本。|Ring size comes from a Western Australian government guide quoting older AIBA rules; we did not find it in the World Boxing text, nor confirm whether a newer edition exists.' },
    cmp: { side: 1, len: 6.1, wid: 6.1, olympic: true }, wiki: ['Boxing', '拳击'], media: 'amateur boxing match ring',
    ctrl: { n: '出拳距离|Punch distance', min: 1, max: 3, step: 1, val: 2, names: ['太远|Too far', '刚好|Just right', '太近|Too close'] },
    out: function (v) { return [['结果|Result', ['打空了|Misses', '清晰击中|Clean hit', '搂在一起|Clinch'][v - 1]], ['裁判怎么看|Judges’ view', ['不算分|Does not count', '有效击中|Scoring punch', '分开再打|Break, box on'][v - 1]]]; },
    view: { at: [0, 1.95, 0], dist: 6.4, az: 62, el: 9 }, top: { dist: 10.5, at: [0, 1, 0] }, ump: [-2.1, 2.7, 1.1], ref: [-2.1, 2.7, 1.1], look: [0, 2.35, -0.8], eye: 'a', sound: 'crowd', hitSound: 'hit',
    close: { follow: 'a', az: 78, el: 5, dist: 3.9 },
    players: [
      { id: 'a', pos: [0, 1, 1.5], face: 180, shirt: '#d7263d', shorts: '#b81d30', gloves: '#d7263d', shoes: '#ffffff', hairLong: true, i: 0 },
      { id: 'b', pos: [0, 1, -1.5], face: 0, shirt: '#1c6dd0', shorts: '#1757a8', gloves: '#1c6dd0', shoes: '#ffffff', hairLong: true, i: 2 },
      { id: 'u', pos: [-1.5, 1, 0], face: 90, shirt: '#f4f6f8', shorts: '#1d2230', long: true, shoes: '#22262e', i: 4, noDisc: true },
      { id: 'j1', pos: [-5.35, 0.32, 0.9], face: 90, base: 'sit', shirt: '#2b3547', shorts: '#20242e', long: true, i: 1, noDisc: true },
      { id: 'j2', pos: [0.6, 0.32, -5.35], face: 0, base: 'sit', shirt: '#2b3547', shorts: '#20242e', long: true, i: 5, noDisc: true }
    ],
    venue: function (K, V) {
      V.ground({ tex: 'concrete', color: '#7f8894', size: 70 }); V.hall({ w: 30, l: 30, h: 9 }); V.stands({ w: 15, l: 15, rows: 5, sides: 'nw' });
      K.box(7.8, 0.96, 7.8, K.m.matte('#1d3f7c'), [0, 0.49, 0]);
      V.field({ w: 6.1, l: 6.1, margin: 0.85, y: 1, tex: 'canvas', color: '#4d8fd6', marginColor: '#2f6fb8', draw: function (g) { g.poly([[3.05, 3.05], [3.05, 2.1], [2.1, 3.05]], { fill: '#d7263d', line: false }); g.poly([[-3.05, -3.05], [-3.05, -2.1], [-2.1, -3.05]], { fill: '#1b4fa3', line: false }); g.poly([[-3.05, 3.05], [-3.05, 2.1], [-2.1, 3.05]], { fill: '#e8edf3', line: false }); g.poly([[3.05, -3.05], [3.05, -2.1], [2.1, -3.05]], { fill: '#e8edf3', line: false }); } });
      V.ring({ size: 6.1, h: 1, ropes: 4 });
      [[1, 1, '#d7263d'], [-1, -1, '#1c6dd0'], [1, -1, '#f1f3f5'], [-1, 1, '#f1f3f5']].forEach(function (c) { K.box(0.24, 1.1, 0.24, K.m.matte(c[2]), [c[0] * 2.95, 1.95, c[1] * 2.95], { ry: Math.PI / 4 }); });
      for (var i = 0; i < 4; i++) K.box(1.1, 0.24, 0.3, K.m.metal('#aeb6c2'), [-3.0, 0.12 + i * 0.24, 4.95 - i * 0.3]);
      C.table(K, -4.75, 0.9, 1.1, Math.PI / 2, '#22324f', 0.32); C.chair(K, -5.4, 0.9, Math.PI / 2, '#343a40', 0.32); K.box(1.6, 0.32, 1.6, K.m.matte('#59616e'), [-5.1, 0.16, 0.9]);
      C.table(K, 0.6, -4.75, 1.1, 0, '#22324f', 0.32); C.chair(K, 0.6, -5.4, 0, '#343a40', 0.32); K.box(1.6, 0.32, 1.6, K.m.matte('#59616e'), [0.6, 0.16, -5.1]);
      K.label('围绳内约 6.1 米|About 6.1 m inside ropes', [0, 1.05, 3.0], { to: 1 }); K.label('红角|Red corner', [3.05, 2.6, 3.05], { to: 0 }); K.label('蓝角|Blue corner', [-3.05, 2.6, -3.05], { to: 0 }); K.label('主裁|Referee', [-1.5, 3.0, 0], { to: 1 }); K.label('评分裁判（共5名）|Judges (5 in all)', [-5.2, 1.9, 0.9], { from: 1 }); K.label('头盔：女子和青少年|Head guard: women, youth', [0, 3.0, 0.7], { from: 1, to: 1 });
      C.go(K, { a: [C.headguard('#d7263d'), C.wrap(['re', 'le'], '#f4f4f4', 0.047, 0.08, -0.17)], b: [C.headguard('#1c6dd0'), C.wrap(['re', 'le'], '#f4f4f4', 0.047, 0.08, -0.17)], u: [C.bowtie] });
    },
    play: function (v) {
      var hit = ['b', 'head', [0, -0.02, 0.19]];
      var three = [
        { c: '太远：后手直拳伸到尽头也差一截，打空了，不得分。|Too far: the cross is fully stretched and still falls short. No score.', bn: '打空|Missed', col: '#e8590c',
          a: [[0, { b: 'guard', p: [0, 0.95], f: 180 }], [1.4, { p: [0, 0.85] }], [1.9, { b: 'cross', p: [0, 0.8], e: 'in' }], [2.5, { b: 'guard', p: [0, 1.0] }]], b: [[0, { b: 'guard', p: [0, -0.7], f: 0 }], [1.8, { lean: -0.12 }], [2.8, { lean: 0.1 }]] },
        { c: '距离刚好：先上步，再转后脚打出直拳，清楚打中头盔正面，裁判记为有效击中。|Just right: step in, turn the back foot, and the cross lands cleanly on the front of the head guard. A scoring punch.', bn: '有效击中！|Scoring punch!', col: '#2f9e44',
          a: [[0, { b: 'guard', p: [0, 0.95], f: 180 }], [0.9, { p: [0, 0.62] }], [1.4, { lh: [0.05, 1.45, 0.5] }], [1.85, { b: 'cross', p: [0, 0.47], RH: hit, e: 'in' }], [2.05, {}], [2.6, { b: 'guard', p: [0, 0.62] }], [3.6, { p: [0.3, 1.0] }]], b: [[0, { b: 'guard', p: [0, -0.55], f: 0 }], [1.75, { rh: [-0.2, 1.3, 0.3], lh: [0.24, 1.32, 0.34] }], [2.05, { lean: -0.12, head: -0.15 }], [3.0, { b: 'guard', p: [0, -0.8] }]] },
        { c: '太近：手臂伸不直，两人撞在一起互相搂住，主裁喊“分开”。|Too close: no room to punch, so they end up in a clinch and the referee calls “break”.', bn: '分开|Break', col: '#e8590c',
          a: [[0, { b: 'guard', p: [0, 0.95], f: 180 }], [1.4, { p: [0, 0.32] }], [1.9, { lean: 0.22, rh: [-0.22, 1.35, 0.45], lh: [0.24, 1.35, 0.45], RH: ['b', 'torso', [0.24, 0.3, 0.02]], LH: ['b', 'torso', [-0.24, 0.3, 0.02]] }], [3.0, {}], [3.8, { b: 'guard', p: [0, 0.95] }]], b: [[0, { b: 'guard', p: [0, -0.55], f: 0 }], [1.4, { p: [0, -0.28] }], [1.9, { lean: 0.2, RH: ['a', 'torso', [0.26, 0.42, -0.02]], LH: ['a', 'torso', [-0.26, 0.42, -0.02]] }], [3.0, {}], [3.8, { b: 'guard', p: [0, -0.8] }]] }
      ][v - 1];
      return [
        { d: 5, shot: 0.5, c: '开始：主裁把双方叫到台中央，两人碰拳致意，铃响开打。|Start: the referee brings them to the centre, they touch gloves, and the bell rings.', score: [[0, '第1回合|Round 1']], snd: [[3.4, 'bell']],
          cho: { a: [[0, { b: 'attn', p: [0, 1.6], f: 180 }], [1.8, { p: [0, 0.55] }], [2.3, { lh: [0.2, 1.1, 0.25], RH: ['w', '', [0.0, 2.3, 0.08]], lean: 0.1 }], [2.9, {}], [3.4, { b: 'guard', p: [0, 0.8] }], [4.8, { p: [0.15, 0.75] }]], b: [[0, { b: 'attn', p: [0, -1.6], f: 0 }], [1.8, { p: [0, -0.55] }], [2.3, { lh: [0.2, 1.1, 0.25], RH: ['w', '', [0.0, 2.3, -0.08]], lean: 0.1 }], [2.9, {}], [3.4, { b: 'guard', p: [0, -0.8] }], [4.8, { p: [-0.15, -0.75] }]], u: [[0, { b: 'ref', p: [-1.1, 0], f: 90 }], [1.6, { b: 'refPart' }], [2.8, {}], [3.3, { b: 'refFwd', p: [-1.3, 0] }], [3.9, { b: 'ref', p: [-1.8, 0] }]] } },
        { d: 5, shot: 0.36, c: '典型进攻：红方用前手刺拳试探距离，蓝方双手抬高格挡，再滑步移开。|Typical attack: Red probes with the lead-hand jab; Blue covers up, then steps away.', snd: [[1.8, 'hit'], [3.1, 'hit']],
          cho: { a: [[0, { b: 'guard', p: [0.15, 0.75], f: 180 }], [1.3, { p: [0.05, 0.6] }], [1.8, { b: 'jab', p: [0, 0.5], LH: ['b', 'torso', [0.02, 0.68, 0.32]], e: 'in' }], [2.3, { b: 'guard', p: [0, 0.6] }], [3.1, { b: 'jab', p: [0, 0.5], LH: ['b', 'torso', [0, 0.68, 0.32]], e: 'in' }], [3.6, { b: 'guard', p: [0, 0.65] }], [4.8, { p: [-0.35, 0.8], f: 165 }]], b: [[0, { b: 'guard', p: [-0.15, -0.75], f: 0 }], [1.3, { p: [0, -0.6] }], [1.7, { b: 'cover' }], [2.2, {}], [3.4, {}], [4.0, { b: 'guard' }], [4.8, { p: [0.45, -0.7], f: -15 }]], u: [[0, { b: 'ref', p: [-1.8, 0], f: 90 }], [4.8, { p: [-1.7, 0.4], f: 100 }]] } },
        { d: 5, shot: v === 2 ? 0.39 : v === 1 ? 0.38 : 0.45, slow: 0.5, c: three.c, banner: [[2.0, three.bn, three.col]], score: [[2.0, v === 2 ? '第2回合：红方有效击中|Round 2: Red scores' : '第2回合|Round 2']], snd: v === 2 ? [[1.85, 'hit'], [2.1, 'cheer']] : [[1.9, 'swish']],
          cho: { a: three.a, b: three.b, u: [[0, { b: 'ref', p: [-1.7, 0.4], f: 100 }], [2.4, { p: [-1.5, 0], f: 90 }]].concat(v === 3 ? [[2.8, { b: 'refPart', p: [-0.85, 0] }], [3.8, {}], [4.6, { b: 'ref', p: [-1.5, 0] }]] : []) }, close: { follow: 'a', az: 78, el: 5, dist: 4.1 } },
        { d: 5.5, shot: 0.72, c: '犯规示例：蓝方累了，抱住红方不放。主裁叫停、分开两人并警告，蓝方每张评分卡扣1分。|Foul: a tired Blue holds on and won’t let go. The referee parts them and warns Blue: a point off every card.', banner: [[2.9, '犯规：搂抱|Foul: holding', '#d6336c']], snd: [[2.6, 'whistle']], ring: [[1.4, [0, 2.45, 0], '#ff3b30', 0.42, 1.3]],
          cho: { a: [[0, { b: 'guard', p: [0, 0.85], f: 180 }], [1.3, { p: [0, 0.3] }], [2.7, { rh: [-0.3, 1.1, 0.2], lh: [0.3, 1.1, 0.2] }], [3.6, { b: 'guard', p: [0.2, 1.15] }], [5, { b: 'stand' }]], b: [[0, { b: 'guard', p: [0, -0.8], f: 0 }], [1.3, { p: [0, -0.2], lean: 0.25, y: 0.84 }], [1.6, { RH: ['a', 'torso', [0.12, 0.42, -0.19]], LH: ['a', 'torso', [-0.12, 0.36, -0.19]] }], [2.8, {}], [3.6, { b: 'stand', p: [0.1, -1.1] }]], u: [[0, { b: 'ref', p: [-1.6, 0], f: 90 }], [2.4, { p: [-0.75, 0] }], [2.9, { b: 'refPart' }], [3.6, { p: [-0.6, -0.1] }], [4.0, { b: 'refFwd', p: [-0.6, -0.4], f: 150 }]] } },
        { d: 5.5, shot: 0.62, c: '结束：三回合打完，五名裁判统计评分，主裁举起胜者的手。双方握手感谢对方。|The end: after three rounds the five cards are added up and the referee raises the winner’s hand. Both thank each other.', score: [[0, '裁判评分 5 : 0 红方胜|Cards 5–0: Red wins']], banner: [[2.2, '红方点数胜|Red wins on points', '#1668d6', 3.2]], snd: [[0.2, 'bell'], [2.3, 'cheer']], cam: { at: [0, 1.95, 0], az: 90, el: 7, dist: 6 },
          cho: { a: [[0, { b: 'attn', p: [0.2, 1.3], f: 180 }], [1.5, { p: [0.1, 0.62], f: 90 }], [2.4, { RH: null, lh: [0.3, 0.9, 0.1], rh: [-0.2, 0.8, 0.05] }], [2.5, {}], [3.0, { lh: [0.5, 1.9, 0.05], rh: [-0.4, 1.95, 0.05] }]], b: [[0, { b: 'attn', p: [0.2, -1.3], f: 0 }], [1.5, { p: [0.1, -0.62], f: 90 }], [3.2, { rh: [-0.05, 1.25, 0.32], lh: [0.05, 1.25, 0.32], head: 0.1 }]], u: [[0, { b: 'stand', p: [-0.9, 0], f: 90 }], [1.5, { p: [0, 0] }], [2.4, { RH: ['a', 'lh', [0, 0.02, 0]], LH: ['b', 'rh', [0, 0.02, 0]] }], [2.5, {}], [3.0, { LH: null }]] } }
      ];
    }
  });
  /* ================= judo ================= */
  H.item({
    id: 'judo', fam: 'combat', region: 'asia', e: '🥋', n: '柔道|Judo',
    what: '两人穿柔道服互相抓住衣服，用巧劲把对方摔成背部着地，或在地面压住对方。意思是“柔和之道”。|Two players in jackets grip each other and use balance and timing to throw the other onto the back, or hold them down on the mat. The name means “the gentle way”.',
    how: ['上场、行礼，听“开始（Hajime）”再动。|Walk on, bow, and start on “Hajime”.', '抓住对方的衣领和袖子。|Take a grip on the collar and sleeve.', '先拉或推，破坏对方的重心。|Pull or push to break the other’s balance.', '转身进到对方身下，把人摔过去。|Turn in under the opponent and throw.', '对方没摔成一本，就继续在地面压制。|If it is not a full score, carry on with a hold on the ground.'],
    rules: ['成年和青年比赛净时间4分钟。|Senior and junior contests last 4 minutes of real time.', '一本（Ippon）直接获胜；两个技有（Waza-ari）等于一本。|Ippon wins at once; two waza-ari make an ippon.', '有效（Yuko）是最小的分，再多也不会变成技有。|Yuko is the smallest score and never adds up to a waza-ari.', '压制：5–9秒有效，10–19秒技有，20秒一本。|Hold-downs: 5–9 s yuko, 10–19 s waza-ari, 20 s ippon.', '平分就进入金分加时，先得分者胜，不限时间。|If level, golden score: first score wins, with no time limit.', '三次指导（Shido）就犯规输。|Three shido penalties mean you lose.'],
    score: '有力、有速度、有控制地把对方摔成背部着地＝一本；侧身落地＝技有或有效。|Throw with force, speed and control flat onto the back = ippon; onto the side = waza-ari or yuko.',
    fouls: ['站立时用手抓、抱或挡对方的腿。|Using the hands to grab or block the legs while standing.', '消极不进攻，或一直躲抓握。|Not attacking, or avoiding a grip.', '故意走出比赛区。|Deliberately leaving the contest area.', '用熊抱（双手扣成圈）去摔。|A bear hug with the hands clasped.', '头先扎向垫子：直接取消资格。|Diving head-first at the mat: disqualification.'],
    field: '榻榻米垫：比赛区通常8×8到10×10米，外面有安全区。|Tatami mats: contest area usually 8 × 8 to 10 × 10 m, with a safety area around it.',
    equip: '白色和蓝色柔道服、腰带（颜色表示级别），赤脚。|A white or blue judogi, a belt whose colour shows the grade, bare feet.',
    squad: '1对1，按体重分级；也有男女混合团体赛。|One against one in weight classes; there is also a mixed team event.',
    time: '4分钟净时间，加金分。|4 minutes of real time, plus golden score.',
    hist: '1882年，嘉纳治五郎把古老的柔术改成安全又能育人的柔道，创办讲道馆。|In 1882 Jigoro Kano turned old jujutsu into a safe, educational sport and founded the Kodokan in Tokyo.',
    year: 1882, place: ['东京, 日本|Tokyo, Japan', 35.71, 139.75],
    comps: ['奥运会（1964年起）|Olympic Games (since 1964)', 'IJF 世界锦标赛|IJF World Championships', '世界巡回赛与大满贯赛|World Judo Tour and Grand Slams'],
    safety: '先学受身（倒地拍垫），再学摔；剪短指甲；拍垫认输时马上松手。|Learn to fall and slap the mat before you learn to throw; keep nails short; let go at once when someone taps.',
    tips: ['先破坏重心，再进身。|Break the balance first, then turn in.', '膝盖弯低，腰在对方腰下面。|Bend the knees so your hips are below theirs.', '倒地时收下巴，用手臂拍垫。|When you fall, tuck the chin and slap the mat.'],
    quiz: [['背部重重平着落地是什么分？|A strong, clean landing flat on the back scores…', ['一本，立刻赢|Ippon: wins at once', '有效|Yuko', '不得分|Nothing'], 0, '一本就结束比赛。|Ippon ends the contest.'], ['压制多久是一本？|How long a hold gives ippon?', ['20秒|20 s', '5秒|5 s', '60秒|60 s'], 0, '10秒技有，20秒一本。|10 s is waza-ari and 20 s ippon.'], ['站着时可以用手抓腿吗？|May you grab the legs while standing?', ['不可以|No', '可以|Yes', '只有蓝方可以|Only Blue may'], 0, '会得到指导（Shido）。|It earns a shido.']],
    calls: [['抓住对方的衣领和袖子。|Gripping the collar and a sleeve.', false, '这是最基本的抓法。|That is the basic grip.'], ['站立时用手去抱对方大腿。|Reaching down to grab the thigh while standing.', true, '用手攻击腿部会被判指导。|Hands on the legs earn a shido.'], ['摔倒对方后继续压在上面。|Following a throw into a hold on the ground.', false, '从站立转入地面技是允许的。|Moving on into groundwork is allowed.']],
    body: { n: '国际柔道联合会 IJF|International Judo Federation (IJF)', url: 'https://www.judoontario.ca/_files/ugd/4e882e_5d2adebea6464c519b9420f1b0752c7c.pdf', ok: '4分钟、一本/技有/有效的定义、压制秒数、金分、三次指导、站立禁止抓腿（IJF《竞赛规则》裁判部分，安大略柔道网站，2025–2028周期）。|4 minutes, ippon/waza-ari/yuko, hold times, golden score, three shido, no leg grabs (refereeing part of the IJF rules for the 2025–2028 cycle, on Judo Ontario’s site).', no: '比赛区尺寸按一般知识；文件本身没有写明日期，也没确认之后有没有小改动。|Mat size is general knowledge; the document carries no date, and later small changes were not checked.' },
    cmp: { side: 1, len: 8, wid: 8, olympic: true }, wiki: ['Judo', '柔道'], media: 'judo competition throw',
    ctrl: { n: '破坏重心的拉力|Pull to break balance', min: 1, max: 3, step: 1, val: 3, names: ['太小|Too weak', '中等|Medium', '充分|Full'] },
    out: function (v) { return [['摔的结果|Throw', ['被顶住，没摔动|Blocked', '侧身落地|Lands on the side', '背部平落|Flat on the back'][v - 1]], ['裁判判定|Decision', ['不得分|No score', '技有|Waza-ari', '一本，比赛结束|Ippon, contest over'][v - 1]]]; },
    view: { at: [0, 0.85, 0.2], dist: 6, az: 66, el: 12 }, top: { dist: 14, at: [0, 0, 0] }, ump: [-2.6, 1.65, 0.6], ref: [-2.6, 1.65, 0.6], look: [0, 1.3, -1], eye: 'a', sound: 'crowd', hitSound: 'thud', close: { follow: 'a', az: 84, el: 7, dist: 4.4 },
    players: [
      { id: 'a', pos: [0, 2], face: 180, shirt: '#f7f7f3', shorts: '#f7f7f3', long: true, longSleeves: true, bare: true, i: 0 },
      { id: 'b', pos: [0, -2], face: 0, shirt: '#1f4fb0', shorts: '#1f4fb0', long: true, longSleeves: true, bare: true, i: 1 },
      { id: 'u', pos: [-2.4, 0], face: 90, shirt: '#2a3140', shorts: '#6b7280', long: true, longSleeves: true, shoes: '#2b2f38', i: 4, noDisc: true }
    ],
    venue: function (K, V) {
      V.ground({ tex: 'concrete', color: '#8d97a5', size: 70 }); V.hall({ w: 32, l: 32, h: 9 }); V.stands({ w: 18, l: 18, rows: 4, sides: 'nw' });
      V.field({ w: 8, l: 8, margin: 3, tex: 'mat', color: '#f0c93a', marginColor: '#c8392f', draw: function (g) { for (var x = -7; x <= 7; x++) for (var z = -7; z <= 7; z += 2) { var o = x % 2 ? 1 : 0; g.box(x + 0.5, z + o, 1, 2, { color: 'rgba(60,40,0,.22)', lw: 0.015 }); } g.box(0, 0, 8, 8, { color: 'rgba(120,30,20,.8)', lw: 0.04 }); g.line(-0.25, 2, 0.25, 2, 0.06, '#ffffff'); g.line(-0.25, -2, 0.25, -2, 0.06, '#1f4fb0'); } });
      C.table(K, -7.6, 0, 3, Math.PI / 2, '#1d3f7c'); V.board('IPPON · WAZA-ARI · YUKO', [-8.1, 2.4, 0], { w: 3.6, ry: Math.PI / 2 });
      K.label('比赛区 8–10 米见方|Contest area 8–10 m square', [2.6, 0.05, 3.2], { to: 1 }); K.label('安全区|Safety area', [0.6, 0.05, 4.9], { to: 0 }); K.label('抓领|Collar grip', [0.1, 1.75, 0], { from: 1, to: 1 }); K.label('主裁|Referee', [-2.4, 2.1, 0], { to: 1 }); K.label('受身：拍垫|Breakfall: slap the mat', [0.7, 0.1, 1.5], { from: 2, to: 2 });
      C.go(K, { a: [C.gi('#f7f7f3', '#1b1d22')], b: [C.gi('#1f4fb0', '#1b1d22')], u: [C.tie] });
    },
    play: function (v) {
      /* grips: right hand on the lapel, left hand on the sleeve */
      var ga = { RH: ['b', 'torso', [0.09, 0.44, 0.13]], LH: ['b', 're', [-0.03, 0.0, 0.05]] }, gb = { RH: ['a', 'torso', [0.09, 0.44, 0.13]], LH: ['a', 're', [-0.03, 0.0, 0.05]] };
      function g(o, w) { var r = {}, k; for (k in w) r[k] = w[k]; for (k in o) r[k] = o[k]; return r; }
      var grip = { b: 'stand', y: 0.86, lean: 0.24, rf: [-0.2, 0, 0.08], lf: [0.2, 0, -0.1] };
      var load = { b: 'stand', y: 0.62, lean: 0.35, rf: [-0.18, 0, 0.0], lf: [0.18, 0, 0.0], head: 0.1 };
      function thr(roll, bz) { /* red turns in (180 -> 360) and lifts blue over the back */
        return {
          a: [[0, g(grip, ga)].concat([]), [0.01, g({ p: [0, 0.4], f: 180 }, {})], [1.2, { p: [0, 0.48], lean: 0.05, y: 0.88 }], [1.9, g({ b: 'stand', p: [0, 0.12], f: 350, y: 0.66, lean: 0.25, rf: [-0.18, 0, 0], lf: [0.18, 0, 0], RH: ['b', 'rs', [0.02, -0.1, -0.06]], LH: ['b', 're', [0, -0.05, 0.04]] }, {})], [2.4, { f: 360, y: 0.8, lean: 0.95, head: 0.2 }], [2.95, { y: 0.72, lean: 1.05 }], [3.6, { b: 'stand', y: 0.72, lean: 0.7, p: [0, 0.12], rh: [-0.2, 0.55, 0.45], LH: ['b', 're', [0, -0.1, 0.04]] }], [4.6, { b: 'stand', y: 0.88, lean: 0.3 }]],
          b: [[0, g(grip, gb)], [0.01, { p: [0, -0.4], f: 0 }], [1.2, { p: [0, -0.34], lean: 0.42, rf: [-0.18, 0.05, -0.12], lf: [0.18, 0.05, -0.12] }], [1.9, { b: 'stand', p: [0, -0.24], y: 0.95, lean: 0.35, rf: [-0.15, 0.06, -0.15], lf: [0.15, 0.06, -0.15], rh: [-0.15, 1.2, 0.5], lh: [0.3, 1.2, 0.35] }], [2.4, { p: [0, 0.02], pitch: 1.5, lift: 0.18, y: 0.93, lean: 0.1, rh: [-0.2, 1.4, 0.3], lh: [0.35, 1.2, 0.3], rf: [-0.14, 0.05, -0.1], lf: [0.14, 0.12, 0.05] }], [2.75, { p: [0, 0.6], pitch: 3.3, lift: 0.05, rf: [-0.16, 0.1, 0.1], lf: [0.16, 0.05, 0.1] }], [3.05, { p: [0, 1.0], pitch: 4.75, lift: -0.79, roll: roll, lean: -0.05, head: 0.35, rh: [-0.35, 1.15, 0.2], lh: [0.62, 0.95, -0.02], rf: [-0.18, 0.08, 0.2], lf: [0.2, 0.05, 0.3], e: 'in' }], [4.6, {}]]
        };
      }
      var t3 = v === 1 ? { a: [[0, g(grip, ga)], [0.01, { p: [0, 0.4], f: 180 }], [1.3, { p: [0, 0.42] }], [2.0, { b: 'stand', p: [0, 0.15], f: 350, y: 0.74, lean: 0.2, rf: [-0.18, 0, 0], lf: [0.18, 0, 0], RH: ['b', 'rs', [0.02, -0.1, -0.06]], LH: ['b', 're', [0, -0.05, 0.04]] }], [2.8, { lean: 0.4 }], [3.3, { lean: 0.25 }], [4.2, g({ b: 'stand', p: [0, 0.45], f: 540, y: 0.86, lean: 0.22 }, ga)]], b: [[0, g(grip, gb)], [0.01, { p: [0, -0.4], f: 0 }], [2.0, { b: 'stand', p: [0, -0.3], y: 0.68, lean: -0.12, rf: [-0.28, 0, 0.12], lf: [0.28, 0, -0.18], LH: ['a', 'body', [-0.17, 0.05, -0.05]], rh: [-0.2, 1.2, 0.45] }], [3.4, {}], [4.2, g(grip, gb)]] } : thr(v === 2 ? 0.75 : 0);
      var res = [{ c: '拉得太小：蓝方重心没动，沉低身体顶住，红方转身也摔不动，不得分。|Too weak: Blue’s balance never moves. Blue sinks low and blocks, so the throw goes nowhere. No score.', bn: '没有得分|No score', col: '#e8590c', sc: '白 0 : 0 蓝|White 0 : 0 Blue' },
        { c: '重心破了一半：对方转成侧身落地，判“技有”。两个技有合成一本。|Balance only half broken: the opponent turns and lands on the side. Waza-ari. Two of them make an ippon.', bn: '技有 Waza-ari|Waza-ari', col: '#1971c2', sc: '白：技有 1|White: 1 waza-ari' },
        { c: '充分破势，背负投：转身、屈膝、把对方背过肩，整个背部平落——一本，立刻获胜！|Full pull, shoulder throw: turn in, bend the knees and roll the opponent over the back to land flat. Ippon, contest over!', bn: '一本！Ippon|Ippon!', col: '#2f9e44', sc: '白：一本|White: ippon' }][v - 1];
      return [
        { d: 5, shot: 0.42, c: '开始：双方站在标记线后互相鞠躬，主裁喊“Hajime（开始）”。|Start: both stand behind their marks and bow; the referee calls “Hajime”.', score: [[0, '4:00']], cho: { a: [[0, { b: 'attn', p: [0, 1.8], f: 180 }], [1.3, {}], [2.0, { b: 'bow' }], [2.5, {}], [3.1, { b: 'attn' }], [3.6, { b: 'stand', y: 0.87, lean: 0.2, rh: [-0.25, 1.25, 0.4], lh: [0.25, 1.2, 0.4] }], [4.9, { p: [0, 0.75] }]], b: [[0, { b: 'attn', p: [0, -1.8], f: 0 }], [1.3, {}], [2.0, { b: 'bow' }], [2.5, {}], [3.1, { b: 'attn' }], [3.6, { b: 'stand', y: 0.87, lean: 0.2, rh: [-0.25, 1.25, 0.4], lh: [0.25, 1.2, 0.4] }], [4.9, { p: [0, -0.75] }]], u: [[0, { b: 'attn', p: [-2.4, 0], f: 90 }], [3.1, {}], [3.5, { b: 'refFwd' }], [4.4, { b: 'attn' }]] } },
        { d: 5, shot: 0.6, c: '抓握：右手抓衣领，左手抓袖子，边走边拉，找对方重心不稳的一刻。|Gripping: right hand on the collar, left on the sleeve. They move and pull, looking for a moment off balance.', cho: { a: [[0, { b: 'stand', y: 0.87, lean: 0.2, rh: [-0.25, 1.25, 0.4], lh: [0.25, 1.2, 0.4], p: [0, 0.75], f: 180 }], [1.0, g(g({ p: [0, 0.42], f: 180 }, grip), ga)], [2.2, { p: [0.18, 0.4], f: 195, tilt: 0.06 }], [3.2, { p: [0.12, 0.42], f: 190, lean: 0.12 }], [4.4, { p: [0, 0.4], f: 180, tilt: 0, lean: 0.24 }]], b: [[0, { b: 'stand', y: 0.87, lean: 0.2, rh: [-0.25, 1.25, 0.4], lh: [0.25, 1.2, 0.4], p: [0, -0.75], f: 0 }], [1.0, g(g({ p: [0, -0.42], f: 0 }, grip), gb)], [2.2, { p: [-0.05, -0.42], f: 15, tilt: -0.06 }], [3.2, { p: [-0.05, -0.38], f: 10, lean: 0.36 }], [4.4, { p: [0, -0.4], f: 0, tilt: 0, lean: 0.24 }]], u: [[0, { b: 'stand', p: [-2.4, 0], f: 90 }], [4, { p: [-2.3, 0.5], f: 100 }]] }, close: { follow: 'a', az: 84, el: 7, dist: 4.2 } },
        { d: 5.6, shot: v === 1 ? 0.4 : 0.435, slow: 0.5, c: res.c, banner: [[3.2, res.bn, res.col]], score: [[3.2, res.sc]], snd: v === 1 ? [] : [[3.05, 'thud'], [3.3, 'cheer']], cho: { a: t3.a, b: t3.b, u: [[0, { b: 'stand', p: [-2.3, 0.5], f: 95 }], [3.1, {}], [3.6, v === 3 ? { b: 'refUp' } : v === 2 ? { b: 'refOut' } : {}]] }, cam: { at: [0, 0.8, 0.35], az: 66, el: 10, dist: 5.6 }, close: { follow: 'a', az: 84, el: 7, dist: 4.4 } },
        { d: 5, shot: 0.45, c: '犯规示例：蓝方站着就用手去抱腿，这是禁止的。主裁喊停，判一次“指导”；三次就输。|Foul: Blue reaches down to grab the leg while standing. That is not allowed: one shido. Three and you lose.', banner: [[2.7, '指导 Shido：抓腿|Shido: leg grab', '#d6336c']], ring: [[1.6, [0, 0.6, 0.3], '#ff3b30', 0.3, 1.6]], snd: [[2.6, 'whistle']],
          cho: { a: [[0, { b: 'stand', y: 0.87, lean: 0.15, rh: [-0.25, 1.25, 0.4], lh: [0.25, 1.2, 0.4], p: [0, 0.75], f: 180 }], [1.6, { p: [0, 0.5], y: 0.84, lean: 0.3, RH: ['b', 'torso', [0.1, 0.5, -0.06]], lh: [0.25, 1.05, 0.4], lf: [0.16, 0, 0.2], rf: [-0.18, 0, -0.2] }], [2.6, {}], [3.4, { b: 'attn', p: [0, 1.1] }]], b: [[0, { b: 'stand', y: 0.87, lean: 0.2, rh: [-0.25, 1.25, 0.4], lh: [0.25, 1.2, 0.4], p: [0, -0.75], f: 0 }], [1.6, { p: [0.12, -0.32], y: 0.62, lean: 0.75, head: -0.3, rf: [-0.2, 0, 0.18], lf: [0.2, 0, -0.25], RH: ['a', 'lk', [0.0, 0.1, -0.08]], LH: ['a', 'lt', [0.09, -0.3, 0]] }], [2.6, {}], [3.4, { b: 'attn', p: [0, -1.1] }]], u: [[0, { b: 'stand', p: [-2.1, 0.2], f: 95 }], [2.4, {}], [2.8, { b: 'refFwd', p: [-1.7, 0], f: 90 }], [3.6, {}], [4.0, { b: 'refFwd', f: 140 }]] } },
        { d: 5.2, shot: 0.7, c: '结束：双方整理好衣服回到标记线，主裁举手指向胜者，互相鞠躬致谢。|The end: both tidy their jackets and return to the marks. The referee raises a hand towards the winner; they bow.', score: [[0, '白方胜|White wins']], banner: [[1.8, '白方胜|White wins', '#1668d6', 3]], snd: [[1.8, 'cheer']], cam: { at: [-0.4, 0.95, 0], az: 74, el: 10, dist: 6.6 }, cho: { a: [[0, { b: 'attn', p: [0, 1.5], f: 180 }], [3.0, {}], [3.5, { b: 'bow' }], [4.4, {}], [5, { b: 'attn' }]], b: [[0, { b: 'attn', p: [0, -1.5], f: 0 }], [3.0, {}], [3.5, { b: 'bow' }], [4.4, {}], [5, { b: 'attn' }]], u: [[0, { b: 'attn', p: [-1.6, 0], f: 90 }], [1.4, {}], [1.9, { lh: [0.5, 1.85, 0.25] }], [4.4, {}], [5, { b: 'attn' }]] } }
      ];
    }
  });
})();
