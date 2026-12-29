/* World Sports 360 — athletics (running, jumping, throwing) and triathlon. */
(function () {
  'use strict';
  var H = window.S360, T = window.THREE, P = H.pl, OFF = H.official;
  function say(zh, en) { return zh + '|' + en; }
  var HS = 'pose';

  var IE = 'https://www.athleticsireland.ie/downloads/other/WA_Rule_Changes_2023-Reduced_Version_for_Gold_Online_Presentation_as_at_091123_1_.pdf';
  function wa(ok, no) { return ['世界田联 World Athletics（爱尔兰田协整理的规则修订）|World Athletics (rule changes as summarised by Athletics Ireland)', IE, ok, no + '2026版完整规则打不开，未核对。| The full 2026 rulebook could not be opened.']; }

  var finishPose = { p: { rh: [-0.45, 2.0, 0.1], lh: [0.45, 2.0, 0.1] }, dur: 3, hold: true, touch: false };
  function track(K, V, o) {
    o = o || {};
    V.ground({ tex: 'grass', color: '#4f9440', size: 320 });
    V.field({ w: 9.76, l: 130, margin: 0.8, tex: 'tartan', color: '#c4532f', y: 0.004, ppm: 22, draw: function (g) {
      for (var i = 0; i <= 8; i++) g.line(-4.88 + i * 1.22, -64, -4.88 + i * 1.22, 64, 0.05);
      if (o.start != null) g.line(-4.88, o.start, 4.88, o.start, 0.08);
      if (o.finish != null) { g.line(-4.88, o.finish, 4.88, o.finish, 0.12); }
      for (var n = 1; n <= 8; n++) if (o.start != null) g.text(String(n), -5.49 + n * 1.22, o.start + 2.2, 0.8, '#ffffff', 0);
    } });
    V.stands({ w: 16, l: 120, rows: 6, sides: 'w' });
    if (o.finish != null) { var M = K.m; [-5.6, 5.6].forEach(function (x) { K.cyl(0.05, 0.05, 2.4, M.gloss('#f8f9fa'), [x, 1.2, o.finish]); }); V.board('终点 FINISH', [0, 4.6, o.finish - 0.05], { w: 4 }); }
  }
  var LANE = function (n) { return -5.49 + n * 1.22; };
  var run = { long: false, sleeves: false };
  function R(id, team, lane, z, o) { var m = { face: 180 }, k; for (k in run) m[k] = run[k]; for (k in (o || {})) m[k] = o[k]; return P(id, team, [LANE(lane), z], m); }

  /* ---------- 100 m ---------- */
  H.sport({
    id: 'sprint-100m', fam: 'athletics', region: 'europe', e: '🏃', n: '100米短跑|100 m sprint',
    what: '在直道上用最快速度跑完100米，最先到终点的人胜。|Run 100 m in a straight line as fast as possible; first to the finish wins.',
    how: ['蹲在起跑器上。|Set up in the starting blocks.', '听“各就位、预备”，发令枪响才起跑。|"On your marks, set", then go on the gun.', '前30米身体前倾加速。|Drive forward, leaning, for the first 30 m.', '中段抬起身体，保持高速。|Run tall at top speed.', '胸部撞线。|Dip the chest at the line.'],
    rules: ['发令前起跑是抢跑，会被取消资格。|A false start leads to disqualification.', '全程在自己的跑道里。|Stay in your own lane.', '以躯干到达终点为准。|The finish is judged on the torso.', '超过一定顺风的成绩不算纪录（按一般知识为每秒2米）。|Records need a tailwind of no more than 2 m/s (general knowledge).'],
    score: '用时最短者胜。|Fastest time wins.',
    fouls: ['抢跑。|False start.', '跑进别人的跑道。|Running into another lane.', '阻挡或推人。|Obstructing another runner.'],
    field: '100米直道，每条跑道宽1.22米，通常8–9条。|A 100 m straight; lanes are 1.22 m wide, usually eight or nine.',
    equip: '钉鞋、起跑器。|Spikes and starting blocks.',
    squad: '个人项目。|Individual.',
    time: '一场约10–12秒。|About 10–12 seconds.',
    hist: '短跑是古希腊奥运会最早的项目形式之一；100米自1896年现代奥运会就有。|Sprinting goes back to ancient Olympia; the 100 m has been in the modern Games since 1896.',
    year: 1896, place: ['雅典, 希腊|Athens, Greece', 37.97, 23.74],
    comps: ['奥运会|Olympic Games', '世界田径锦标赛|World Athletics Championships', '钻石联赛|Diamond League'],
    safety: '先热身；冲线后慢慢减速，不要急停。|Warm up first; slow down gradually after the line.',
    tips: ['手臂前后摆，不要左右晃。|Swing arms back and forth, not across.', '用前脚掌着地。|Run on the balls of your feet.', '冲过终点再减速。|Run through the line.'],
    quiz: [['抢跑会怎样？|What happens after a false start?', '取消资格|Disqualification', '让别人先跑|Others start first', '加1秒|One second added', '现行规则下一次抢跑即出局。|One false start and you are out.'], ['以身体哪部分到线为准？|Which body part counts at the finish?', '躯干|Torso', '手|Hand', '脚|Foot', '所以运动员压胸冲线。|That is why sprinters dip.'], ['跑道宽多少？|How wide is a lane?', '1.22米|1.22 m', '2米|2 m', '0.5米|0.5 m', '标准跑道宽度。|The standard width.']],
    calls: [['发令枪还没响，一名选手的手离地冲出。|A runner leaves the blocks before the gun.', true, '抢跑。|False start.'], ['冲线时选手压低胸部。|A runner dips the chest at the line.', false, '合法技巧。|A normal technique.'], ['选手踩进旁边跑道并挡住别人。|A runner cuts into the next lane and blocks someone.', true, '出道阻挡。|Lane violation and obstruction.']],
    body: wa('抢跑可被取消资格、起跑仲裁抗议程序。|False starts can disqualify; start protest procedure.', '跑道宽度、风速限制、历史为一般知识。|Lane width, wind limit and history are general knowledge.'),
    cmp: [1, 100, 1.22, true], wiki: ['100 metres', '100米赛跑'], media: '100 metres sprint race',
    ctrlName: '起跑反应|Reaction', names: ['慢|Slow', '快|Quick', '抢跑|Too early'], results: ['第2名|2nd', '第1名|1st', '取消资格|Disqualified'],
    view: { at: [0, 0.9, 46], dist: 12, az: 52, el: 14 }, top: { at: [0, 0, 0], dist: 130 }, ump: [-7.5, 2.4, 50], eye: 'a', sound: 'crowd', shadow: 24,
    players: [R('a', 'r', 4, 50), R('b', 'b', 5, 50, { i: 3 }), R('c', 'r', 3, 50, { shirt: '#f59f00', i: 5 }), R('d', 'b', 6, 50, { shirt: '#2f9e44', i: 7 }), OFF('u', [6.4, 49], -100, { n: 0 })],
    venue: function (K, V) {
      track(K, V, { start: 50.4, finish: -50 });
      [3, 4, 5, 6].forEach(function (n) { K.box(0.5, 0.06, 0.7, K.m.metal('#64748b'), [LANE(n), 0.04, 50.75]); [-0.14, 0.14].forEach(function (x) { K.box(0.12, 0.18, 0.05, K.m.matte('#111827'), [LANE(n) + x, 0.1, 50.6 + (x < 0 ? 0.28 : 0)], { rx: -0.6 }); }); });
      K.label('起跑器|Starting blocks', [LANE(4), 0.3, 50.8], { to: 1 }); K.label('终点线|Finish line', [0, 0.3, -50], { from: 4 });
    },
    play: function (v) {
      var set = { a: [[0.01, [LANE(4), 50], { base: 'blocks' }]], b: [[0.01, [LANE(5), 50], { base: 'blocks' }]], c: [[0.01, [LANE(3), 50], { base: 'blocks' }]], d: [[0.01, [LANE(6), 50], { base: 'blocks' }]] };
      function go(t0, t1, za, zb, zc, zd, t0a) {
        var w = {}; [['a', 4, za], ['b', 5, zb], ['c', 3, zc], ['d', 6, zd]].forEach(function (r) { var s = r[0] === 'a' && t0a != null ? t0a : t0; w[r[0]] = [[s, [LANE(r[1]), 50], { base: 'blocks' }], [s + 0.01, null, { base: 'ready' }], [t1, [LANE(r[1]), r[2]], { ease: 'in' }]]; }); return w;
      }
      var mid = [[18.5, 17], [15, 17.6], [null, null]];
      var W = [{ c: '反应慢：起步晚了半拍，一路落后。|Slow reaction: left behind from the start.', b: '第 2 名 10.62|2nd in 10.62', col: '#e8590c', s: say('蓝方第1 10.48', 'Blue wins 10.48') },
        { c: '枪响就冲出：途中跑领先，第一个撞线！|Quick off the gun: leads through the middle and wins!', b: '第 1 名 10.41|1st in 10.41', col: '#2f9e44', s: say('红方第1 10.41', 'Red wins 10.41') },
        null][v - 1];
      var s1 = { d: 4.6, c: '起跑：各就位、预备——身体重心移到手上，等发令枪。|Start: "on your marks… set", weight forward, waiting for the gun.', shot: 0.4, who: set, score: [[0, say('100米决赛', '100 m final')]], snd: [[3.8, 'beep']], cam: { at: [LANE(4), 0.6, 49.8], az: 78, el: 10, dist: 6 } };
      var s2 = { d: 4.6, c: '加速：枪响！身体前倾蹬出，步子越来越大。|Drive: the gun! Push out low, stride by stride.', shot: 0.6, who: go(1.0, 4.4, 30, 30.6, 33, 32), snd: [[1.0, 'gun'], [2.2, 'cheer']], cam: { follow: 'a', az: 66, el: 10, dist: 9 } };
      var s3;
      if (v === 3) s3 = { d: 4.6, c: '抢跑：枪声前就冲出去了，发令员召回，该选手被取消资格。|False start: away before the gun. The field is recalled and the runner is disqualified.', shot: 0.6,
        who: { a: [[0.01, [LANE(4), 50], { base: 'blocks' }], [1.0, null, { base: 'ready' }], [2.6, [LANE(4), 42]], [4.4, [LANE(4), 45], { face: 0 }]], b: [[0.01, [LANE(5), 50], { base: 'blocks' }]], c: [[0.01, [LANE(3), 50], { base: 'blocks' }]], d: [[0.01, [LANE(6), 50], { base: 'blocks' }]], u: [[0.01, [6.4, 49]]] },
        snd: [[1.9, 'gun'], [2.2, 'whistle']], act: [[2.3, 'u', 'armUp', { touch: false }]], banner: [[2.2, '抢跑：取消资格|False start: disqualified', '#d6336c']], score: [[2.2, say('红方 DQ', 'Red DQ')]], cam: { at: [0, 1, 47], az: 60, el: 14, dist: 11 } };
      else s3 = { d: 5.4, c: W.c, slow: 0.7, shot: 0.75,
        who: { a: [[0.01, [LANE(4), v === 2 ? -40 : -38]], [2.6, [LANE(4), -51], { ease: 'linear' }], [4.4, [LANE(4), -57]]], b: [[0.01, [LANE(5), v === 2 ? -38.5 : -40]], [2.6, [LANE(5), v === 2 ? -49 : -52], { ease: 'linear' }], [4.4, [LANE(5), -56]]], c: [[0.01, [LANE(3), -35]], [3.4, [LANE(3), -52], { ease: 'linear' }]], d: [[0.01, [LANE(6), -36]], [3.4, [LANE(6), -51], { ease: 'linear' }]] },
        act: [[3.6, v === 2 ? 'a' : 'b', HS, finishPose]], banner: [[2.7, W.b, W.col]], score: [[2.7, W.s]], snd: [[2.5, 'cheer']], cam: { at: [0, 1, -48.5], az: 74, el: 9, dist: 11 } };
      return [s1, s2, s3,
        { d: 4.6, c: '犯规示例：跑进邻道挡住对手，会被取消成绩。|Foul: stepping into a rival’s lane and getting in the way means disqualification.', shot: 0.62,
          who: { a: [[0.01, [LANE(4), 20], { base: 'ready' }], [1.6, [LANE(4), 12], { ease: 'linear' }], [2.6, [LANE(5) - 0.45, 7], { ease: 'linear' }], [4.2, [LANE(5) - 0.45, -2]]], b: [[0.01, [LANE(5), 19]], [2.6, [LANE(5) + 0.1, 7.5], { ease: 'linear' }], [4.2, [LANE(5) + 0.2, 0]]], c: [[0.01, [LANE(3), 21]], [4.2, [LANE(3), 0]]], d: [[0.01, [LANE(6), 22]], [4.2, [LANE(6), 1]]], u: [[0.01, [6.4, 8]]] },
          ring: [[2.8, [LANE(5) - 0.4, 6], '#ff3b30', 1]], mark: [{ pts: [[LANE(4), 14], [LANE(5) - 0.45, 6]], color: '#ff3b30' }], act: [[3.0, 'u', 'armUp', { touch: false }]], banner: [[2.9, '串道阻挡|Lane violation', '#d6336c']], snd: [[2.9, 'whistle']], cam: { at: [0.6, 0.8, 8], az: 30, el: 24, dist: 12 } },
        { d: 4.8, c: '结束：按躯干过线的顺序和电子计时排名次。|The end: places go by torso order and electronic timing.', shot: 0.6,
          who: { a: [[0.01, [LANE(4), -56], { base: 'ready', face: 0 }], [2, [LANE(4), -53]]], b: [[0.01, [LANE(5), -55]], [2, [LANE(5), -53], { face: -90 }]], c: [[0.01, [LANE(3), -55], { face: 30 }]], d: [[0.01, [LANE(6), -55], { face: -30 }]], u: [[0.01, [6.4, -52]]] },
          act: [[1.6, 'a', 'cheer', { touch: false }]], score: [[0, say('终点计时', 'Photo finish')]], banner: [[0.8, '最快者夺金|Fastest takes gold', '#1668d6', 4]], snd: [[1.0, 'cheer']], cam: { at: [-0.5, 1.1, -53.5], az: 12, el: 10, dist: 7 } }
      ];
    }
  });

  /* ---------- hurdles ---------- */
  var HZ = []; for (var i = 0; i < 10; i++) HZ.push(36.3 - i * 9.14);
  function hurdleThing(n) {
    return { id: 'h' + n, pos: [LANE(4), 0, HZ[n]], face: 0, make: function (K) {
      var g = K.group([0, 0, 0]), M = K.m;
      [-0.55, 0.55].forEach(function (x) { K.box(0.04, 1.06, 0.04, M.metal('#cbd5e1'), [x, 0.53, 0], { p: g }); K.box(0.06, 0.03, 0.6, M.metal('#64748b'), [x, 0.02, 0.25], { p: g }); });
      K.box(1.18, 0.09, 0.03, M.gloss('#f8f9fa'), [0, 1.03, 0], { p: g }); [-0.35, 0, 0.35].forEach(function (x) { K.box(0.14, 0.092, 0.032, M.gloss('#111827'), [x, 1.03, 0], { p: g }); });
      return g; } };
  }
  function jumps(z0, z1, t0, t1, lane, noArc) {
    var keys = [], spd = (z0 - z1) / (t1 - t0);
    HZ.forEach(function (h) { if (h < z0 - 1.5 && h > z1 + 1.5) { var t = t0 + (z0 - h) / spd; keys.push([t - 1.35 / spd, [LANE(lane), 0, h + 1.35], { ease: 'linear' }]); keys.push([t, [LANE(lane), noArc ? 0 : 0.42, h], { ease: 'linear', rot: [noArc ? 0 : 0.45, 0, 0] }]); keys.push([t + 1.2 / spd, [LANE(lane), 0, h - 1.2], { ease: 'linear', rot: [0, 0, 0] }]); } });
    keys.push([t1, [LANE(lane), 0, z1], { ease: 'linear' }]); return keys;
  }
  var OVER = { p: { lf: [0.12, 0.95, 0.75], rf: [-0.6, 0.65, -0.1], rh: [-0.3, 1.2, 0.65], lh: [0.4, 1.0, -0.1], lean: 0.6 }, dur: 0.55, touch: false };
  function overs(id, z0, z1, t0, t1) { var spd = (z0 - z1) / (t1 - t0), out = []; HZ.forEach(function (h) { if (h < z0 - 1.5 && h > z1 + 1.5) out.push([t0 + (z0 - h) / spd, id, HS, OVER]); }); return out; }
  H.sport({
    id: 'hurdles', fam: 'athletics', region: 'europe', e: '🚧', n: '跨栏|Hurdles',
    what: '边冲刺边跨过一排栏架，最快到终点者胜。|A sprint over a line of barriers; fastest to the finish wins.',
    how: ['起跑后快速到第一个栏。|Sprint to the first hurdle.', '前腿伸直“攻栏”，后腿从侧面提拉过栏。|Lead leg attacks; trail leg comes round the side.', '落地马上继续跑。|Land and keep running.', '栏间通常跑三步。|Elite sprinters take three strides between hurdles.', '过最后一栏后冲刺撞线。|Sprint off the last hurdle to the line.'],
    rules: ['每人在自己的跑道过10个栏。|Ten hurdles in your own lane.', '不小心碰倒栏不算犯规。|Knocking a hurdle over by accident is allowed.', '故意用手或身体撞倒栏会被取消资格。|Deliberately knocking one down disqualifies.', '腿或脚不能从栏架外侧低于栏面绕过。|A foot or leg may not pass outside the hurdle below the bar.'],
    score: '用时最短者胜。|Fastest time wins.',
    fouls: ['从栏架旁边绕过。|Going around a hurdle.', '故意推倒栏。|Deliberately knocking it down.', '抢跑。|False start.'],
    field: '男子110米栏高约106.7厘米；女子100米栏高约83.8厘米；另有400米栏。|Men’s 110 m hurdles about 106.7 cm; women’s 100 m about 83.8 cm; there is also a 400 m event.',
    equip: '栏架、钉鞋、起跑器。|Hurdles, spikes, blocks.',
    squad: '个人项目。|Individual.',
    time: '约12–15秒（短栏）。|About 12–15 seconds for the sprint hurdles.',
    hist: '源自19世纪英国跨过羊圈栅栏的赛跑。|Grew from races over sheep barriers in 19th-century England.',
    year: 1896, place: ['牛津, 英国|Oxford, England', 51.75, -1.26],
    comps: ['奥运会|Olympic Games', '世界田径锦标赛|World Athletics Championships', '亚运会|Asian Games'],
    safety: '初学用低栏或泡沫栏；顺着栏架倒下的方向跨。|Beginners use low or foam hurdles; always jump them the way they tip.',
    tips: ['跨栏是“跑过去”，不是跳高。|Run over the hurdle, do not jump high.', '身体前倾。|Lean forward.', '先练三步节奏。|Practise the three-step rhythm.'],
    quiz: [['不小心碰倒栏会怎样？|Accidentally knocking a hurdle?', '不犯规|Allowed', '取消资格|Disqualified', '加1秒|One second added', '只要不是故意。|As long as it is not deliberate.'], ['一条跑道有几个栏？|Hurdles per lane?', '10|10', '5|5', '20|20', '110米和100米栏都是10个。|Ten in the sprint hurdles.'], ['栏间常跑几步？|Strides between hurdles?', '三步|Three', '一步|One', '十步|Ten', '高水平短栏的节奏。|The elite rhythm.']],
    calls: [['选手后脚碰倒了栏。|The trail foot clips a hurdle over.', false, '非故意，允许。|Accidental, so fair.'], ['选手伸手把栏推倒。|A runner pushes a hurdle over by hand.', true, '故意推倒。|Deliberate.'], ['选手绕过最后一个栏。|A runner goes around the last hurdle.', true, '必须跨过。|Every hurdle must be cleared.']],
    body: wa('这份修订摘要没有跨栏专门条款，仅有抢跑规定。|This summary has no hurdle clauses; only the start rules.', '栏高、10栏、碰倒规定均为一般知识。|Heights, ten hurdles and knock-down rules are general knowledge.'),
    cmp: [1, 110, 1.22, true], wiki: ['Hurdling', '跨栏'], media: 'hurdles race athletics',
    ctrlName: '过栏高度|Clearance', names: ['太低撞栏|Clips', '贴栏|Skims', '跳太高|Too high'], results: ['第2名|2nd', '第1名|1st', '第3名|3rd'],
    view: { at: [LANE(4), 0.9, 34], dist: 10, az: 72, el: 10 }, top: { at: [0, 0, 0], dist: 130 }, ump: [-7, 2.4, 30], eye: 'a', sound: 'crowd', shadow: 24,
    things: HZ.map(function (z, i) { return hurdleThing(i); }),
    players: [R('a', 'r', 4, 50), R('b', 'b', 6, 50, { i: 3 }), OFF('u', [6.4, 30], -90)],
    venue: function (K, V) {
      track(K, V, { start: 50.4, finish: -50 });
      HZ.forEach(function (z) { [3, 6].forEach(function (n) { [-0.55, 0.55].forEach(function (x) { K.box(0.04, 1.06, 0.04, K.m.metal('#cbd5e1'), [LANE(n) + x, 0.53, z]); }); K.box(1.18, 0.09, 0.03, K.m.gloss('#f8f9fa'), [LANE(n), 1.03, z]); }); });
      K.label('栏高 约1.07米（男子）|Hurdle about 1.07 m (men)', [LANE(4), 1.5, HZ[0]], { to: 2 }); K.label('终点|Finish', [0, 0.3, -50], { from: 4 });
    },
    play: function (v) {
      var up = v === 3 ? 0.75 : v === 1 ? 0.3 : 0.42;
      function arc(keys) { keys.forEach(function (k) { if (k[1][1] > 0) k[1][1] = up; }); return keys; }
      var W = [{ c: '过栏太低：脚撞倒了栏，节奏乱了（不犯规但变慢）。|Too low: the hurdle goes down. Legal, but it costs speed.', b: '碰栏：第 2 名|Clipped: 2nd', col: '#e8590c' },
        { c: '贴着栏顶掠过：几乎不减速，第一个撞线！|Skimming the bar: no speed lost, first to the line!', b: '第 1 名 13.02|1st in 13.02', col: '#2f9e44' },
        { c: '跳得太高：在空中停留久，落后了。|Too high: too long in the air, falls behind.', b: '第 3 名|3rd', col: '#d9480f' }][v - 1];
      var who3a = arc(jumps(-17, -36, 0.4, v === 2 ? 3.4 : 4.0, 4));
      var w3 = { a: [[0.01, [LANE(4), -17], { base: 'ready' }]].concat(who3a), b: [[0.01, [LANE(6), -18]], [v === 2 ? 3.9 : 3.2, [LANE(6), -37], { ease: 'linear' }]] };
      if (v === 1) { var t = 0.4 + (-17 - HZ[7]) / ((-17 + 36) / 3.6); w3.h7 = [[t - 0.1, [LANE(4), 0, HZ[7]]], [t + 0.5, null, { rot: [-1.45, 0, 0] }]]; }
      return [
        { d: 4.6, c: '起跑冲向第一个栏，大约跑八步。|Burst from the blocks to the first hurdle, about eight strides.', shot: 0.7, score: [[0, say('110米栏', '110 m hurdles')]], snd: [[0.8, 'gun']],
          who: { a: [[0.01, [LANE(4), 50], { base: 'blocks' }], [0.8, null], [0.81, null, { base: 'ready' }], [4.4, [LANE(4), 38.6], { ease: 'in' }]], b: [[0.01, [LANE(6), 50], { base: 'blocks' }], [0.8, null], [0.81, null, { base: 'ready' }], [4.4, [LANE(6), 38], { ease: 'in' }]] }, cam: { follow: 'a', az: 62, el: 14, dist: 9 } },
        { d: 4.4, c: '过栏：前腿先过，上身压低，后腿从侧面拉过去。|Clearance: lead leg first, chest down, trail leg round the side.', slow: 0.45, shot: 0.71,
          who: { a: [[0.01, [LANE(4), 38.6]]].concat(jumps(38.6, 24, 0.3, 3.9, 4)), b: [[0.01, [LANE(6), 38]], [3.9, [LANE(6), 24], { ease: 'linear' }]] }, act: overs('a', 38.6, 24, 0.3, 3.9), cam: { follow: 'a', az: 64, el: 12, dist: 7.5 } },
        { d: 5.2, c: W.c, slow: 0.65, shot: 0.4, who: w3, act: overs('a', -17, -36, 0.4, v === 2 ? 3.4 : 4.0), banner: [[4.0, W.b, W.col]], snd: v === 1 ? [[0.4 + (-17 - HZ[7]) / (19 / 3.6), 'clack']] : [[3.8, 'cheer']], cam: { follow: 'a', az: 60, el: 13, dist: 8 } },
        { d: 4.6, c: '犯规示例：伸手把栏推倒，属于故意，取消资格。|Foul: shoving a hurdle over with the hand is deliberate. Disqualified.', shot: 0.62,
          who: { a: [[0.01, [LANE(4), 2], { base: 'ready' }], [2.0, [LANE(4), HZ[4] + 0.8], { ease: 'linear' }], [4.2, [LANE(4), HZ[4] - 4]]], h4: [[1.9, [LANE(4), 0, HZ[4]]], [2.5, null, { rot: [-1.45, 0, 0] }]], u: [[0.01, [6.4, -1]]], b: [[0.01, [LANE(6), 1]], [4.2, [LANE(6), -12]]] },
          act: [[1.95, 'a', 'push', { touch: false }], [2.6, 'u', 'armUp', { touch: false }]], ring: [[2.1, [LANE(4), HZ[4]], '#ff3b30', 1]], banner: [[2.4, '故意推倒：犯规|Deliberate: disqualified', '#d6336c']], snd: [[2.0, 'clack'], [2.4, 'whistle']], cam: { at: [LANE(4), 0.9, HZ[4]], az: 62, el: 14, dist: 7.5 } },
        { d: 4.8, c: '结束：冲过终点，按时间排名。|The end: through the line, ranked by time.', shot: 0.55,
          who: { a: [[0.01, [LANE(4), -44], { base: 'ready', face: 180 }], [2.0, [LANE(4), -53]], [3.5, null, { face: 0 }]], b: [[0.01, [LANE(6), -43]], [2.6, [LANE(6), -52]], [3.6, null, { face: -40 }]], h4: [[0.01, null, { rot: [0, 0, 0] }]] },
          act: [[3.0, 'a', 'cheer', { touch: false }]], banner: [[2.0, '最快者胜|Fastest wins', '#1668d6', 4]], snd: [[2.0, 'cheer']], cam: { at: [0, 1.1, -52], az: 24, el: 10, dist: 9 } }
      ];
    }
  });

  /* ---------- marathon ---------- */
  function table(K, z) { var M = K.m; K.box(0.7, 0.05, 2.4, M.matte('#f8f9fa'), [4.6, 0.95, z]); [-1.1, 1.1].forEach(function (d) { K.box(0.6, 0.95, 0.05, M.metal('#94a3b8'), [4.6, 0.47, z + d]); }); for (var i = 0; i < 9; i++) K.cyl(0.04, 0.032, 0.11, M.gloss(i % 2 ? '#4dabf7' : '#ffffff'), [4.45 + (i % 2) * 0.25, 1.03, z - 1 + i * 0.25]); }
  H.sport({
    id: 'marathon', fam: 'athletics', region: 'europe', e: '🏅', n: '马拉松|Marathon',
    what: '在公路上跑42.195公里的长跑。|A road race of 42.195 km.',
    how: ['起点集体出发。|Everyone starts together.', '按自己的配速跑，别一开始太快。|Hold a steady pace; do not start too fast.', '在补给站喝水、补充能量。|Drink and refuel at the stations.', '后半程靠意志坚持。|The last part is a test of will.', '冲过终点，完赛即是胜利。|Cross the line; finishing is a win.'],
    rules: ['必须跑完规定路线。|Run the whole course.', '只能在指定补给站接受补给。|Take drinks only at official stations.', '不能搭乘任何交通工具。|No transport of any kind.', '不能接受他人推拉帮助。|No pushing or pulling help.'],
    score: '最先到终点者胜，以成绩排名。|First across the line wins; ranking is by time.',
    fouls: ['抄近路。|Cutting the course.', '补给站外接受补给。|Taking drinks outside stations.', '乘车或借力。|Riding or being helped along.'],
    field: '全程42.195公里公路。|42.195 km on roads.',
    equip: '跑鞋、号码布、计时芯片。|Running shoes, bib and timing chip.',
    squad: '个人参赛，可计团体成绩。|Individual, sometimes with team scoring.',
    time: '顶尖选手约2小时多，大众3–6小时。|A little over 2 hours for the best; 3–6 hours for most.',
    hist: '名称来自古希腊马拉松战役的传说；1896年首届现代奥运会设立。|Named after the legend of the battle of Marathon; first run at the 1896 Olympics.',
    year: 1896, place: ['马拉松, 希腊|Marathon, Greece', 38.15, 23.96],
    comps: ['奥运会|Olympic Games', '世界六大及以上马拉松大满贯|The World Marathon Majors', '吉隆坡渣打马拉松|Standard Chartered KL Marathon'],
    safety: '需长期训练和体检；胸痛、头晕立即停下。热天注意补水。|Train for months and check your health; stop with chest pain or dizziness; hydrate in heat.',
    tips: ['从5公里慢慢加起。|Build up from 5 km.', '比赛别穿新鞋。|Never race in brand-new shoes.', '每个补给站少量喝水。|Sip a little at each station.'],
    quiz: [['马拉松有多长？|How long is a marathon?', '42.195公里|42.195 km', '10公里|10 km', '100公里|100 km', '固定距离。|A fixed distance.'], ['哪里可以喝水？|Where may you take water?', '官方补给站|Official stations', '任何观众手里|From any spectator', '车上|From a car', '场外补给可能被取消成绩。|Outside help can disqualify.'], ['起点来自哪个国家的传说？|The legend comes from?', '希腊|Greece', '中国|China', '巴西|Brazil', '马拉松是希腊地名。|Marathon is a place in Greece.']],
    calls: [['选手从公园小路抄近道。|A runner cuts through a park.', true, '抄路线。|Course cutting.'], ['在补给站拿一杯水。|A runner takes a cup at a station.', false, '正常补给。|Normal.'], ['朋友骑车推着选手走一段。|A friend on a bike pushes a runner along.', true, '借力帮助。|Outside assistance.']],
    body: wa('这份修订摘要没有马拉松专门条款。|This summary has no marathon clauses.', '距离、补给与路线规定为一般知识。|Distance, refreshment and course rules are general knowledge.'),
    cmp: [1, null, null, true], wiki: ['Marathon', '马拉松'], media: 'marathon race road runners',
    ctrlName: '配速|Pace', names: ['太慢|Too slow', '均匀|Even', '太快|Too fast'], results: ['第2名|2nd', '第1名|1st', '后段掉队|Fades'],
    view: { at: [0, 0.9, 6], dist: 11, az: 40, el: 14 }, top: { at: [0, 0, 0], dist: 60 }, ump: [-7, 2.6, -2], eye: 'a', sound: 'crowd', shadow: 26,
    players: [P('a', 'r', [-0.9, 14], { face: 180, sleeves: false }), P('b', 'b', [0.4, 14.6], { face: 180, i: 3 }), P('c', 'r', [1.7, 14.2], { face: 180, shirt: '#f59f00', i: 5 }), P('d', 'b', [-2.2, 15], { face: 180, shirt: '#2f9e44', i: 7 }), P('e', 'r', [1.0, 16.2], { face: 180, shirt: '#7048e8', i: 2 }), OFF('u', [5.5, -1.6], -90)],
    venue: function (K, V) {
      V.ground({ tex: 'grass', color: '#62a04c', size: 300 });
      V.field({ w: 8, l: 160, margin: 1.6, tex: 'asphalt', color: '#6b7280', marginColor: '#c3c9d2', y: 0.004, ppm: 16, draw: function (g) { for (var z = -76; z < 78; z += 4) g.line(0, z, 0, z + 2, 0.12); g.line(-4, -80, -4, 80, 0.12, '#ffd43b'); g.line(4, -80, 4, 80, 0.12, '#ffd43b'); } });
      var M = K.m;
      table(K, 0); table(K, -3);
      for (var i = 0; i < 24; i++) { var z = -48 + i * 4.2, x = -8.5 - H.rnd(i) * 3; K.cyl(0.14, 0.2, 1.6, M.matte('#7a5a38'), [x, 0.8, z]); K.ball(1.1 + H.rnd(i + 5) * 0.4, M.matte(i % 2 ? '#3f9a48' : '#2f7d3a'), [x, 2.3, z]); }
      for (var j = 0; j < 7; j++) { var w = 5 + H.rnd(j + 40) * 3, h = 4 + H.rnd(j + 50) * 6; K.box(4, h, w, M.matte(['#e8d5b7', '#c9dcef', '#f3c9c0', '#d7e6c9'][j % 4]), [15, h / 2, -38 + j * 12]); }
      V.board('5 KM · 补水 WATER', [4.9, 2.2, 3], { w: 2.6, ry: -0.35 });
      K.label('补给站|Drink station', [4.6, 1.5, -1.5], { from: 2, to: 2 }); K.label('起点|Start', [0, 0.3, 13], { to: 0 });
    },
    play: function (v) {
      var ids = ['a', 'b', 'c', 'd', 'e'], xs = [-0.9, 0.4, 1.7, -2.2, 1.0];
      function pack(t0, t1, from, to) { var w = {}; ids.forEach(function (id, i) { w[id] = [[t0, [xs[i], from[i]], { base: 'ready', face: 180 }], [t1, [xs[i], to[i]], { ease: 'linear' }]]; }); return w; }
      var W = [{ c: '前面跑太慢：拉开了差距，最后只能第二。|Too cautious early: the gap is too big to close.', b: '第 2 名|2nd', col: '#e8590c', a: -30, b2: -34 },
        { c: '配速均匀：在补给站喝水后稳稳超越，领先！|Even pace: a sip at the station, then a steady pass into the lead!', b: '领先到终点|Takes the lead', col: '#2f9e44', a: -34, b2: -29 },
        { c: '开始太快：后半程体力耗尽，被大家超过。|Too fast early: the legs give out and everyone passes.', b: '掉队|Fading', col: '#d9480f', a: -16, b2: -34 }][v - 1];
      var w3 = pack(0.01, 4.8, [8, 6, 9, 10, 11], [W.a, W.b2, -27, -24, -25]); w3.a = [[0.01, [-0.9, 8]], [1.8, [3.7, -1], { ease: 'linear' }], [2.6, [3.0, -4], { ease: 'linear' }], [4.8, [-0.9, W.a], { ease: 'linear' }]];
      var st3 = { d: 5.4, c: W.c, shot: 0.34, who: w3, act: [[1.8, 'a', 'pickup', { touch: false }]], banner: [[3.6, W.b, W.col]], cam: { follow: 'a', az: -40, el: 12, dist: 9 } };
      return [
        { d: 4.6, c: '起跑：几千人一起出发，别被人群带得太快。|Start: thousands set off together. Do not get swept along.', shot: 0.6, score: [[0, say('0 公里', '0 km')]], snd: [[0.6, 'gun'], [1.4, 'cheer']], who: pack(0.6, 4.4, [14, 14.6, 14.2, 15, 16.2], [-3, -2, -2.5, -0.5, 1]), cam: { follow: 'b', az: 30, el: 16, dist: 10 } },
        { d: 4.8, c: '途中跑：步幅放松、节奏均匀，跟着领跑集团节省体力。|Cruising: relaxed, even strides; sheltering in the pack saves energy.', shot: 0.5, score: [[0, say('21 公里', '21 km')]], who: pack(0.01, 4.8, [16, 15.4, 16.6, 17, 18], [-8, -9, -7.5, -7, -6]), cam: { follow: 'a', az: 82, el: 8, dist: 8 } },
        st3,
        { d: 4.8, c: '犯规示例：离开赛道抄近路，会被取消成绩。|Foul: leaving the road to cut a corner means disqualification.', shot: 0.62,
          who: { a: [[0.01, [-0.9, 16], { base: 'ready', face: 180 }], [1.4, [-2.8, 9]], [2.8, [-7, 3], { ease: 'linear' }], [4.6, [-6.5, -8], { ease: 'linear' }]], b: [[0.01, [0.4, 15]], [4.6, [0.4, -5], { ease: 'linear' }]], c: [[0.01, [1.7, 17]], [4.6, [1.7, -3], { ease: 'linear' }]], d: [[0.01, [-2.2, 19]], [4.6, [-2.2, -1]]], e: [[0.01, [1, 20]], [4.6, [1, 0]]], u: [[0.01, [-5.5, -1], { face: 30 }]] },
          mark: [{ pts: [[-2.8, 9], [-7, 3], [-6.5, -8]], color: '#ff3b30' }], act: [[2.8, 'u', 'armUp', { touch: false }]], banner: [[2.6, '抄近路：取消成绩|Course cutting: disqualified', '#d6336c']], snd: [[2.6, 'whistle']], cam: { at: [-3, 0.8, 3], az: 20, el: 30, dist: 14 } },
        { d: 4.8, c: '结束：冲过终点线，领取完赛奖牌。|The end: across the line to collect a finisher’s medal.', shot: 0.6,
          who: { a: [[0.01, [-0.9, -30], { base: 'ready', face: 180 }], [2.4, [-0.9, -44]], [3.4, null, { face: 0 }]], b: [[0.01, [0.4, -26]], [3.2, [0.4, -43]], [4.0, null, { face: -40 }]], c: [[0.01, [1.7, -20]], [4.6, [1.7, -40]]], d: [[0.01, [-2.2, -18]]], e: [[0.01, [1, -16]]] },
          act: [[3.2, 'a', 'cheer', { touch: false }]], score: [[0, say('42.195 公里', '42.195 km')]], banner: [[2.4, '完赛！|Finished!', '#1668d6', 3]], snd: [[2.4, 'cheer']], cam: { at: [0, 1.1, -43], az: 16, el: 12, dist: 9 } }
      ];
    }
  });

  /* ---------- vertical jumps ---------- */
  function stands(K, z, h, half) { var M = K.m; [-half - 0.2, half + 0.2].forEach(function (x) { K.cyl(0.035, 0.035, h + 0.3, M.metal('#cbd5e1'), [x, (h + 0.3) / 2, z]); K.box(0.4, 0.05, 0.4, M.metal('#475569'), [x, 0.03, z]); }); }
  function barThing(h, half, z) { return { id: 'bar', pos: [0, h, z], face: 0, make: function (K) { var g = K.group([0, 0, 0]); K.rod([-half - 0.15, 0, 0], [half + 0.15, 0, 0], 0.018, K.m.gloss('#ffd43b'), { p: g }); for (var i = -3; i <= 3; i += 2) K.rod([i * half / 4 - 0.14, 0, 0], [i * half / 4 + 0.14, 0, 0], 0.02, K.m.gloss('#1d4ed8'), { p: g }); return g; } }; }
  function field(K, V) { V.ground({ tex: 'grass', color: '#4f9440', size: 200 }); V.stands({ w: 22, l: 34, rows: 5, sides: 'nw' }); }

  var ARCH = { p: { y: 0.93, lean: -0.55, head: -0.3, rh: [-0.35, 0.9, -0.15], lh: [0.35, 0.9, -0.15], rf: [-0.14, 0.2, -0.45], lf: [0.14, 0.2, -0.45] }, dur: 1.5, touch: false };
  H.sport({
    id: 'high-jump', fam: 'athletics', region: 'europe', e: '🤸', n: '跳高|High jump',
    what: '助跑后单脚起跳，越过横杆而不把它碰掉。|Run up, take off from one foot and clear the bar without knocking it off.',
    how: ['按J形路线助跑。|Run a J-shaped approach.', '单脚起跳。|Take off from one foot.', '背对横杆弓身越过（背越式）。|Arch over backwards (the Fosbury flop).', '收腿避免碰杆。|Flick the legs up to clear.', '背部落在海绵垫上。|Land on your back on the mat.'],
    rules: ['必须单脚起跳。|Take off from one foot.', '把杆碰掉算失败。|Knocking the bar off is a failure.', '连续三次失败出局。|Three failures in a row and you are out.', '不起跳却穿过杆下的立柱平面算失败。|Running under the bar plane without jumping is a failure.'],
    score: '越过的最高高度最好者胜；相同时比失败次数。|Highest height cleared wins; ties go on fewer failures.',
    fouls: ['双脚起跳。|Two-footed take-off.', '碰掉横杆。|Dislodging the bar.', '超时未试跳。|Running out of time.'],
    field: '助跑道和约6×4米的落地垫；横杆长约4米。|A run-up area and a landing mat of about 6 × 4 m; the bar is about 4 m.',
    equip: '横杆、立柱、落地垫、钉鞋。|Bar, uprights, mat, spikes.',
    squad: '个人项目。|Individual.',
    time: '比赛约1–2小时。|A competition lasts 1–2 hours.',
    hist: '19世纪初在苏格兰流行；背越式在1968年奥运会后普及。|Popular in Scotland in the early 1800s; the flop took over after the 1968 Olympics.',
    year: 1896, place: ['苏格兰|Scotland', 56.5, -4.0],
    comps: ['奥运会|Olympic Games', '世界田径锦标赛|World Athletics Championships', '钻石联赛|Diamond League'],
    safety: '背越式一定要有厚垫和教练指导。|Never try the flop without a thick mat and a coach.',
    tips: ['先练剪式跳。|Start with the scissors jump.', '最后几步加快。|Speed up the last steps.', '眼睛别盯着杆看。|Do not stare at the bar.'],
    quiz: [['怎样起跳？|How must you take off?', '单脚|One foot', '双脚|Two feet', '任意|Any way', '跳高必须单脚。|One foot only.'], ['连续失败几次出局？|Failures in a row before you are out?', '3|3', '1|1', '5|5', '高度可累计。|Across heights.'], ['现代主流跳法？|The main modern style?', '背越式|Fosbury flop', '剪式|Scissors', '鱼跃|Dive', '背对横杆越过。|Back-first.']],
    calls: [['双脚同时蹬地起跳。|A jumper takes off from both feet.', true, '必须单脚。|One foot only.'], ['身体擦到杆，杆晃了但没掉。|The body brushes the bar; it wobbles but stays.', false, '杆没掉就成功。|It stays up, so it counts.'], ['起跑后从杆下钻过。|A jumper runs under the bar.', true, '算一次失败。|A failed attempt.']],
    body: ['世界田联 World Athletics|World Athletics', 'https://worldathletics.org/disciplines/jumps/high-jump', '官方项目页：单脚起跳、不碰落横杆即成功、背越式、历史（1896年进奥运）。|Official discipline page: one-foot take-off, clearing without knocking the bar off, the flop, history.', '三次失败出局、场地与垫子尺寸为一般知识；完整规则未打开。|Three-failure rule and mat sizes are general knowledge; the full rulebook was not opened.'],
    cmp: [1, null, null, true], wiki: ['High jump', '跳高'], media: 'high jump fosbury flop',
    ctrlName: '起跳力量|Take-off', names: ['不足|Weak', '充分|Strong', '太早|Too early'], results: ['碰掉|Bar down', '过杆|Cleared', '碰掉|Bar down'],
    view: { at: [0, 1.2, 0.6], dist: 11, az: 32, el: 14 }, top: { dist: 24 }, ump: [-6.5, 2.2, 2], eye: 'a', sound: 'crowd', shadow: 14,
    things: [barThing(1.9, 2, 0)],
    players: [P('a', 'r', [-6, 7], { sleeves: false }), OFF('u', [-4.6, 0.6], 90)],
    venue: function (K, V) {
      field(K, V);
      V.field({ w: 18, l: 12, margin: 0, tex: 'tartan', color: '#c4532f', y: 0.004, ppm: 40, draw: function (g) { g.line(-2.2, 0.25, 2.2, 0.25, 0.05); } });
      var M = K.m;
      K.box(5.4, 0.5, 3, M.matte('#1d4ed8'), [0, 0.3, -1.9], { r: 0.12 }); K.box(5.2, 0.14, 2.8, M.matte('#2563eb'), [0, 0.6, -1.9], { r: 0.06 });
      stands(K, 0, 1.9, 2);
      K.label('横杆 1.90米|Bar 1.90 m', [2.2, 2.2, 0], { from: 1 }); K.label('落地垫|Landing mat', [2, 0.8, -2.4], { to: 1 });
    },
    play: function (v) {
      var run = [[0.01, [-6, 7], { base: 'ready' }], [1.2, [-5.6, 4], { ease: 'linear' }], [2.2, [-3.6, 2.0], { ease: 'linear' }], [2.9, [-1.3, 0.85], { ease: 'linear' }]];
      var peak = v === 2 ? 1.22 : v === 1 ? 0.82 : 1.15, px = v === 3 ? -0.9 : -0.1, pz = v === 3 ? 0.75 : 0.02;
      var R3 = [{ c: '力量不够：臀部撞到横杆，杆掉了。|Not enough lift: the hips hit the bar and it falls.', b: '掉杆：失败|Bar down', col: '#e8590c' },
        { c: '起跳充分：背越过杆，收腿，成功！|A strong take-off: back over, legs flick, cleared!', b: '过杆成功！|Cleared!', col: '#2f9e44' },
        { c: '起跳太早：上升最高点在杆前面，下落时碰掉横杆。|Too early: the peak comes before the bar and it is knocked off on the way down.', b: '掉杆：失败|Bar down', col: '#d9480f' }][v - 1];
      var jump = run.concat([[3.5, [px - 0.45, peak * 0.8, pz + 0.3], { base: 'stand', face: 55, rot: [-0.8, 0, 0], ease: 'out' }], [3.9, [px, peak, pz], { rot: [-1.55, 0, 0], ease: 'linear' }], [4.7, [0.55, 0.1, -1.5], { rot: [-1.6, 0, 0], ease: 'in' }]]);
      var fallBar = v === 2 ? [] : [[v === 1 ? 3.75 : 4.1, [0, 1.9, 0]], [v === 1 ? 4.6 : 4.9, [0.2, 0.72, -0.9], { rot: [0, 0, 0.12], ease: 'in' }]];
      var jumpStep = { d: 6, c: R3.c, slow: 0.45, shot: 0.64, who: { a: jump, bar: [[0.01, [0, 1.9, 0], { rot: [0, 0, 0] }]].concat(fallBar) }, act: [[3.9, 'a', HS, ARCH]], banner: [[4.7, R3.b, R3.col]], snd: [[4.6, v === 2 ? 'cheer' : 'clack']], cam: { at: [-0.2, 1.4, -0.1], az: -32, el: 9, dist: 7.5 } };
      var reset = [[0.01, [0, 1.9, 0], { rot: [0, 0, 0] }]];
      return [
        { d: 4.6, c: '准备：裁判举白旗示意可以开始，运动员看好助跑点。|Set up: the official signals and the jumper finds the starting mark.', shot: 0.5, score: [[0, say('横杆 1.90米 第1次', 'Bar 1.90 m, try 1')]], who: { a: [[0.01, [-6, 7], { face: 130, rot: [0, 0, 0] }]], bar: reset }, act: [[1.4, 'u', 'armUp', { touch: false }]], cam: { at: [-4.6, 1, 5.2], az: 28, el: 12, dist: 7.5 } },
        { d: 4.6, c: '助跑：先直线加速，再沿弧线切向横杆，身体向内倾。|Approach: straight and fast, then a curve towards the bar, leaning inwards.', shot: 0.6, who: { a: [[0.01, [-6, 7], { base: 'ready', face: 'move' }], [1.6, [-5.6, 4], { ease: 'linear' }], [3.0, [-3.6, 2.0], { ease: 'linear' }], [4.0, [-1.6, 1.0]]], bar: reset }, mark: [{ pts: [[-6, 7], [-5.6, 4], [-4.6, 2.8], [-3.6, 2.0], [-1.3, 0.85]], color: '#ffd43b' }], cam: { at: [-2.6, 0.7, 2.4], az: 10, el: 34, dist: 12 } },
        jumpStep,
        { d: 4.6, c: '犯规示例：双脚同时起跳不允许，这次算失败。|Foul: a two-footed take-off is not allowed; the try is a failure.', shot: 0.55,
          who: { a: [[0.01, [-1.6, 2.2], { base: 'crouch', face: 140, rot: [0, 0, 0] }], [1.6, [-1.3, 1.0]], [2.1, [-0.9, 0.5, 0.6], { base: 'stand', arc: 0.2 }], [2.8, [-1.3, 0, 1.1], { base: 'stand' }]], u: [[0.01, [-4.6, 0.6]]], bar: reset },
          act: [[1.5, 'a', 'hop', { touch: false }], [2.8, 'u', 'armUp', { touch: false }]], ring: [[1.6, [-1.3, 1.0], '#ff3b30', 0.45]], banner: [[2.4, '双脚起跳：犯规|Two-footed take-off', '#d6336c']], snd: [[2.6, 'beep']], cam: { at: [-1.2, 1, 0.8], az: 58, el: 8, dist: 6 } },
        { d: 4.8, c: '结束：跳得最高的人获胜；连续三次失败就出局。|The end: the highest jump wins; three failures in a row ends your turn.', shot: 0.6,
          who: { a: [[0.01, [1.6, -1], { base: 'ready', face: 0, rot: [0, 0, 0] }], [2.0, [-1.2, 3], { face: 20 }]], u: [[0.01, [-4.6, 0.6]]], bar: reset }, act: [[2.4, 'a', 'cheer', { touch: false }]], score: [[0, say('成绩 2.05米', 'Best 2.05 m')]], banner: [[0.8, '最高高度者胜|Highest clearance wins', '#1668d6', 4]], snd: [[1, 'cheer']], cam: { at: [-0.6, 1.1, 2], az: 12, el: 10, dist: 8 } }
      ];
    }
  });

  H.sport({
    id: 'pole-vault', fam: 'athletics', region: 'europe', e: '🎋', n: '撑竿跳高|Pole vault',
    what: '持长杆助跑，把杆插进插斗，撑起身体越过高高的横杆。|Run with a long pole, plant it in the box and swing over a very high bar.',
    how: ['双手持杆助跑。|Run up holding the pole.', '把杆头插进插斗。|Plant the tip in the box.', '起跳并随杆摆动。|Take off and swing with the pole.', '倒立、转体，推开撑杆。|Invert, turn and push off.', '背部落在垫子上。|Land on your back on the mat.'],
    rules: ['碰掉横杆算失败。|Knocking the bar off is a failure.', '连续三次失败出局。|Three failures in a row and you are out.', '离地后不能把下面的手移到上面手之上。|After take-off the lower hand may not move above the upper one.', '可以自带撑杆；借别人的杆要经同意。|Athletes use their own poles; borrowing needs the owner’s consent.'],
    score: '越过的最高高度最好者胜。|Highest height cleared wins.',
    fouls: ['碰掉横杆。|Dislodging the bar.', '不起跳却让杆或身体越过插斗后的垂直面。|Passing the plane beyond the box without clearing.', '超时。|Out of time.'],
    field: '助跑道约40米以上，插斗，大型落地垫。|A runway of at least about 40 m, a box and a big mat.',
    equip: '撑杆（玻璃纤维或碳纤维）、横杆、插斗。|Fibreglass or carbon pole, bar, box.',
    squad: '个人项目。|Individual.',
    time: '比赛约2–3小时。|A competition lasts 2–3 hours.',
    hist: '欧洲一些地方曾用长杆跨越水沟；19世纪成为体育比赛。|People once used poles to cross ditches; it became a sport in the 1800s.',
    year: 1896, place: ['英国|England', 52.2, -1.5],
    comps: ['奥运会|Olympic Games', '世界田径锦标赛|World Athletics Championships', '钻石联赛|Diamond League'],
    safety: '非常危险的项目，只能在专业教练和合格垫子下练习。|A high-risk event: only with a qualified coach and proper mats.',
    tips: ['先练持杆跑。|First learn to run with the pole.', '插杆时手臂高举。|Reach high at the plant.', '体操基础很有帮助。|Gymnastics skills help a lot.'],
    quiz: [['杆头插在哪里？|Where does the pole tip go?', '插斗|The box', '沙坑|The sand', '垫子|The mat', '地面的小斜槽。|A sloped slot in the ground.'], ['借别人的杆可以吗？|May you borrow a pole?', '经主人同意可以|Yes, with consent', '绝对不行|Never', '随便拿|Freely', '规则要求同意。|Consent is needed.'], ['连续几次失败出局？|Failures before you are out?', '3|3', '2|2', '6|6', '与跳高相同。|Same as high jump.']],
    calls: [['身体碰到横杆，杆掉下。|The body clips the bar and it falls.', true, '试跳失败。|A failure.'], ['运动员用同伴的杆，未经同意。|A vaulter uses a rival’s pole without asking.', true, '不允许。|Not allowed.'], ['过杆后撑杆向后倒回助跑道。|After clearing, the pole falls back onto the runway.', false, '只要杆没碰掉横杆就有效。|Fine if the bar stays up.']],
    body: wa('插杆换杆规定：可在起跳区方向调整横杆（最多80厘米）、借杆需经主人同意。|Bar position may move up to 80 cm towards the landing area; borrowed poles need consent.', '场地尺寸、三次失败、手位规定为一般知识。|Sizes, the three-failure and hand-position rules are general knowledge.'),
    cmp: [1, null, null, true], wiki: ['Pole vault', '撑竿跳高'], media: 'pole vault athletics',
    ctrlName: '助跑速度|Run-up speed', names: ['慢|Slow', '合适|Right', '推杆晚|Late push'], results: ['够不到|Short', '过杆|Cleared', '碰掉|Bar down'],
    view: { at: [0, 2.6, 2], dist: 18, az: 80, el: 8 }, top: { dist: 40 }, ump: [-7, 3, 5], eye: 'a', sound: 'crowd', shadow: 18,
    things: [barThing(4.5, 2.25, -0.4), { id: 'pole', pos: [0, 2.5, 10], face: 0, make: function (K) { var g = K.group([0, 0, 0]); K.cyl(0.028, 0.028, 4.6, K.m.gloss('#334155'), [0, 2.3, 0], { p: g }); K.cyl(0.033, 0.033, 0.7, K.m.gloss('#e03131'), [0, 3.95, 0], { p: g }); return g; } }],
    players: [P('a', 'r', [0, 16], { face: 180, sleeves: false }), OFF('u', [-4, 1], 90)],
    venue: function (K, V) {
      field(K, V);
      V.field({ w: 1.6, l: 34, margin: 0, tex: 'tartan', color: '#c4532f', y: 0.006, ppm: 40, draw: function (g) { g.line(-0.8, -14.6, 0.8, -14.6, 0.05); } });
      var M = K.m;
      K.box(0.6, 0.04, 1.0, M.metal('#94a3b8'), [0, 0.02, 0.3]);
      K.box(5, 0.9, 4, M.matte('#1d4ed8'), [0, 0.45, -3], { r: 0.14 }); [-1.8, 1.8].forEach(function (x) { K.box(1.3, 0.8, 1.8, M.matte('#2563eb'), [x, 0.4, -0.2], { r: 0.1 }); });
      stands(K, -0.4, 4.5, 2.25);
      K.label('插斗|Box', [0.5, 0.2, 0.4], { to: 1 }); K.label('横杆 4.50米|Bar 4.50 m', [2.6, 3.4, -0.4], { from: 1 });
    },
    play: function (v) {
      var CARRY = { p: { rh: [-0.22, 0.95, -0.05], lh: [0.05, 1.2, 0.35] }, dur: 8, hold: true, touch: false };
      var HANG = { p: { rh: [-0.12, 1.98, 0.05], lh: [0.12, 1.6, 0.12], rf: [-0.14, 0.25, -0.2], lf: [0.12, 0.45, 0.35] }, dur: 1.4, touch: false };
      var reset = [[0.01, [0, 4.5, -0.4], { rot: [0, 0, 0] }]];
      var R3 = [{ c: '速度不够：撑杆没能立直，人够不到横杆，落回垫子。|Too slow: the pole stalls and the vaulter drops short.', b: '高度不够|Short', col: '#e8590c', top: [0, 2.6, 0.6], end: [0, 0.6, 0.2] },
        { c: '速度够：撑杆立起，人倒立转体，推杆飞过横杆！|Enough speed: the pole rises, invert, turn, push off and clear!', b: '过杆！4.50米|Cleared 4.50 m!', col: '#2f9e44', top: [0, 4.35, -0.4], end: [0, 0.65, -3.0] },
        { c: '推杆太晚：胸口带落了横杆。|Late push-off: the chest takes the bar down.', b: '掉杆|Bar down', col: '#d9480f', top: [0, 3.95, -0.3], end: [0, 0.65, -2.6] }][v - 1];
      var a = [[0.01, [0, 16], { base: 'ready', face: 180, rot: [0, 0, 0] }], [2.4, [0, 4.0], { ease: 'in' }], [3.1, [0, 1.3, 2.3], { base: 'stand', rot: [-0.7, 0, 0], ease: 'linear' }], [3.8, [0, 2.9, 0.7], { rot: [-2.6, 0, 0], ease: 'linear' }], [4.4, R3.top, { rot: v === 1 ? [-1.2, 0, 0] : [-4.7, 0, 0], ease: 'out' }], [5.3, R3.end, { rot: v === 1 ? [-1.5, 0, 0] : [-7.85, 0, 0], ease: 'in' }]];
      var pole = [[0.01, [0, 2.5, 11.8], { rot: [1.9, 0, 0] }], [2.4, [0, 0.05, 0.25], { rot: [1.02, 0, 0], ease: 'linear' }], [3.1, null, { rot: [0.55, 0, 0] }], [3.8, null, { rot: [0.05, 0, 0] }]].concat(v === 1 ? [[5.3, null, { rot: [0.95, 0, 0], ease: 'in' }]] : [[4.4, null, { rot: [-0.05, 0, 0] }], [5.4, null, { rot: [1.35, 0, 0.12], ease: 'in' }]]);
      var bar = reset.concat(v === 3 ? [[4.4, [0, 4.5, -0.4]], [5.4, [0.3, 1.0, -1.6], { rot: [0, 0, 0.15], ease: 'in' }]] : []);
      return [
        { d: 4.4, c: '准备：双手握杆，杆头高高翘起。|Set up: both hands on the pole, tip held high.', shot: 0.5, score: [[0, say('横杆 4.50米', 'Bar 4.50 m')]], who: { a: [[0.01, [0, 16], { face: 180, rot: [0, 0, 0] }]], pole: [[0.01, [0, 4.0, 12.6], { rot: [2.35, 0, 0] }]], bar: reset }, act: [[2.0, 'a', HS, CARRY]], cam: { at: [0, 1.8, 14.5], az: 86, el: 6, dist: 8 } },
        { d: 4.8, c: '助跑插杆：越跑越快，杆头慢慢放低，插进插斗。|Run and plant: build speed, lower the tip and drive it into the box.', shot: 0.8, who: { a: [[0.01, [0, 16], { base: 'ready', face: 180 }], [4.4, [0, 4.0], { ease: 'in' }]], pole: [[0.01, [0, 4.0, 12.6], { rot: [2.35, 0, 0] }], [4.4, [0, 0.05, 0.25], { rot: [1.02, 0, 0], ease: 'in' }]], bar: reset }, act: [[2.4, 'a', HS, CARRY]], cam: { follow: 'a', az: 88, el: 5, dist: 9 } },
        { d: 6.2, c: R3.c, slow: 0.5, shot: 0.68, who: { a: a, pole: pole, bar: bar }, act: [[3.1, 'a', HS, HANG]], banner: [[5.2, R3.b, R3.col]], snd: [[2.4, 'thud'], [5.2, v === 2 ? 'cheer' : 'thud']], cam: { at: [0, 3, 0.9], az: 84, el: 4, dist: 13.5 } },
        { d: 4.6, c: '犯规示例：没起跳就从横杆下跑过去，也算一次试跳失败。|Foul: running through under the bar without clearing counts as a failed try.', shot: 0.62,
          who: { a: [[0.01, [0, 9], { base: 'ready', face: 180, rot: [0, 0, 0] }], [2.6, [0, -0.9]]], pole: [[0.01, [0, 2.2, 5], { rot: [1.8, 0, 0] }], [1.8, [0, 0.05, 0.25], { rot: [1.05, 0, 0] }], [3.0, null, { rot: [1.55, 0, 0.3] }]], bar: reset, u: [[0.01, [-4, 1]]] },
          act: [[1.0, 'a', HS, CARRY], [2.8, 'u', 'armUp', { touch: false }]], banner: [[2.6, '试跳失败|Failed attempt', '#d6336c']], snd: [[2.6, 'beep']], cam: { at: [0, 2, 0.6], az: 70, el: 10, dist: 12 } },
        { d: 4.8, c: '结束：能越过最高横杆的人获胜。|The end: whoever clears the greatest height wins.', shot: 0.6,
          who: { a: [[0.01, [0, -3], { base: 'ready', face: 180, rot: [0, 0, 0] }], [0.5, null, { face: 60 }], [2.4, [3.4, 2.5], { face: 45 }]], pole: [[0.01, [1.4, 0.05, 1], { rot: [1.57, 0, 0] }]], bar: reset, u: [[0.01, [-4, 1]]] }, act: [[2.8, 'a', 'cheer', { touch: false }]], banner: [[0.8, '最高高度者胜|Highest vault wins', '#1668d6', 4]], snd: [[1.2, 'cheer']], cam: { at: [2.2, 1.6, 1.6], az: 40, el: 10, dist: 9 } }
      ];
    }
  });

  /* ---------- long jump ---------- */
  H.sport({
    id: 'long-jump', fam: 'athletics', region: 'europe', e: '🦘', n: '跳远|Long jump',
    what: '助跑后在起跳板前起跳，跳进沙坑，比谁远。|Sprint, take off before the board’s edge and leap into the sand; farthest wins.',
    how: ['快速助跑。|Sprint down the runway.', '单脚踩起跳板起跳。|Hit the board with one foot.', '空中挺身或走步保持平衡。|Hang or hitch-kick in the air.', '双脚向前伸，落进沙坑。|Reach the feet forward into the sand.', '向前离开沙坑。|Leave the pit forwards.'],
    rules: ['起跳脚任何部分越过起跳线垂直面即犯规。|The take-off foot must not break the line’s vertical plane.', '从起跳线量到身体最近落点。|Measured from the line to the nearest mark in the sand.', '通常先跳3次，前几名再跳3次。|Usually three jumps each, then three more for the leaders.', '不能从起跳板两侧起跳。|No take-off beside the board.'],
    score: '最远的有效成绩胜。|The longest legal jump wins.',
    fouls: ['踩过起跳线。|Overstepping the board.', '落地后往回走出沙坑。|Walking back through the pit.', '超时。|Out of time.'],
    field: '助跑道至少约40米，起跳板，沙坑约长7–9米。|A runway of about 40 m or more, a take-off board and a sand pit of about 7–9 m.',
    equip: '起跳板、沙坑、钉鞋、红白旗。|Board, pit, spikes, red and white flags.',
    squad: '个人项目。|Individual.',
    time: '比赛约1小时。|About an hour.',
    hist: '古希腊奥运会就有跳远。|Long jumping was part of the ancient Olympics.',
    year: 1896, place: ['奥林匹亚, 希腊|Olympia, Greece', 37.64, 21.63],
    comps: ['奥运会|Olympic Games', '世界田径锦标赛|World Athletics Championships', '亚运会|Asian Games'],
    safety: '沙坑要翻松，没有石头；先热身。|Rake the pit and check it for stones; warm up.',
    tips: ['助跑步点要固定。|Fix your run-up marks.', '起跳向上向前。|Take off up and forward.', '落地时屈膝。|Bend your knees on landing.'],
    quiz: [['什么时候犯规？|When is it a foul?', '脚越过起跳线平面|The foot breaks the line’s plane', '鞋带越线|A loose lace crosses', '手越线|A hand crosses', '只看脚和鞋。|Only the foot or shoe counts.'], ['从哪里量？|Measured to?', '沙上离线最近的印子|The mark nearest the line', '最远的印子|The farthest mark', '人站立处|Where you stand up', '所以别向后坐。|So do not fall back.'], ['裁判举红旗表示？|A red flag means?', '无效|Foul', '有效|Good jump', '纪录|Record', '白旗有效。|White is good.']],
    calls: [['鞋尖越过了起跳线。|The shoe tip crosses the line.', true, '踩线。|Foot fault.'], ['松开的鞋带越过起跳线。|Only a loose shoelace crosses the line.', false, '不算犯规。|Not a failure.'], ['落地后手撑在身后更近处。|A hand touches the sand behind on landing.', false, '有效，但成绩按最近的手印量。|Legal, but measured to the nearer mark.']],
    body: wa('TR30.1.1：起跳脚鞋前端在起跳前越过垂直面即失败；松鞋带、手臂、帽子或首饰不算。|TR 30.1.1: the take-off foot or shoe breaking the plane is a failure; a loose lace, hands, a cap or jewellery are not.', '场地尺寸、试跳次数和测量方法为一般知识。|Sizes, number of trials and measuring are general knowledge.'),
    cmp: [1, null, null, true], wiki: ['Long jump', '跳远'], media: 'long jump athletics sand pit',
    ctrlName: '起跳点|Take-off point', names: ['太靠后|Far back', '正好|On the board', '踩过线|Over'], results: ['7.45米|7.45 m', '7.92米|7.92 m', '无效|Foul'],
    view: { at: [0, 1, -1], dist: 12, az: 74, el: 10 }, top: { at: [0, 0, 6], dist: 46 }, ump: [-5, 2.2, 1.5], eye: 'a', sound: 'crowd', shadow: 18,
    players: [P('a', 'r', [0, 18], { face: 180, sleeves: false }), OFF('u', [-2.4, 0.2], 90, { shirt: '#f8f9fa' })],
    venue: function (K, V) {
      field(K, V);
      V.field({ w: 1.22, l: 26, margin: 0, tex: 'tartan', color: '#c4532f', y: 0.006, ppm: 60, });
      var M = K.m;
      K.box(1.22, 0.02, 0.2, M.gloss('#f8f9fa'), [0, 0.02, 0.1], { r: 0 }); K.box(1.22, 0.022, 0.08, M.matte('#22c55e'), [0, 0.02, -0.04], { r: 0 });
      K.box(3, 0.04, 10, M.matte('#dcc290'), [0, 0.01, -7.6], { r: 0 }); [-1.6, 1.6].forEach(function (x) { K.box(0.18, 0.1, 10.2, M.matte('#e9ecef'), [x, 0.05, -7.6]); });
      for (var i = 0; i < 90; i++) K.ball(0.02 + H.rnd(i) * 0.02, M.matte('#c8a86f'), [-1.4 + H.rnd(i + 1) * 2.8, 0.035, -12.4 + H.rnd(i + 2) * 9.4]);
      for (var m = 6; m <= 8; m++) { K.box(0.5, 0.3, 0.02, M.matte('#1d4ed8'), [1.95, 0.18, -m]); }
      K.label('起跳板|Take-off board', [0.8, 0.15, 0.1], { to: 2 }); K.label('沙坑|Sand pit', [1.7, 0.4, -8.5], { from: 1 });
    },
    play: function (v) {
      var zt = [0.45, 0.2, -0.12][v - 1], zl = [-7.0, -7.72, -7.6][v - 1];
      function jump(t0) { return [[0.01, [0, 18], { base: 'ready', face: 180, rot: [0, 0, 0] }], [t0, [0, zt], { ease: 'in' }], [t0 + 0.55, [0, 0.75, (zt + zl) / 2], { base: 'stand', rot: [-0.2, 0, 0], ease: 'linear' }], [t0 + 1.1, [0, -0.45, zl], { base: 'sit', rot: [0, 0, 0], ease: 'linear' }]]; }
      var AIR = { p: { rh: [-0.3, 2.0, -0.15], lh: [0.3, 2.0, -0.15], rf: [-0.14, 0.15, -0.3], lf: [0.14, 0.25, -0.15], lean: -0.25 }, dur: 0.6, touch: false };
      var LAND = { p: { rh: [-0.3, 0.8, 0.7], lh: [0.3, 0.8, 0.7], rf: [-0.14, 0.55, 0.75], lf: [0.14, 0.55, 0.75], lean: 0.45 }, dur: 0.7, touch: false };
      var R3 = [{ c: '起跳点太靠后：动作好，但少算了一段距离。|Too far behind the board: a good jump, but distance is wasted.', b: '有效 7.45米|Good: 7.45 m', col: '#e8590c', s: say('7.45米', '7.45 m') },
        { c: '正好踩在板上：白旗，好成绩！|Right on the board: white flag and a fine jump!', b: '有效 7.92米|Good: 7.92 m', col: '#2f9e44', s: say('7.92米', '7.92 m') },
        { c: '脚踩过了起跳线：红旗，这一跳无效。|The foot goes past the line: red flag, no mark.', b: '犯规：无效|Foul: no mark', col: '#d6336c', s: say('无效 X', 'Foul X') }][v - 1];
      return [
        { d: 4.4, c: '准备：在步点上站好，看裁判示意。|Set up on the run-up mark and wait for the signal.', shot: 0.5, score: [[0, say('第3跳', 'Jump 3')]], who: { a: [[0.01, [0, 18], { face: 180, rot: [0, 0, 0] }]] }, cam: { at: [0, 1, 16.5], az: 40, el: 10, dist: 7 } },
        { d: 4.8, c: '助跑：步子逐渐加快，最后两步放低重心。|Run-up: faster and faster, dropping the hips on the last two steps.', shot: 0.6, who: { a: [[0.01, [0, 18], { base: 'ready', face: 180 }], [4.6, [0, 1.2], { ease: 'in' }]] }, cam: { follow: 'a', az: 82, el: 8, dist: 8 } },
        { d: 5.8, c: R3.c, slow: 0.5, shot: 0.52, who: { a: jump(2.4) }, act: [[2.95, 'a', HS, AIR], [3.5, 'a', HS, { p: LAND.p, dur: 1.4, hold: true, touch: false }], [4.2, 'u', 'armUp', { touch: false }]], banner: [[4.2, R3.b, R3.col]], score: [[4.2, R3.s]], snd: [[3.5, 'thud'], [4.2, v === 2 ? 'cheer' : v === 3 ? 'whistle' : 'beep']], mark: [{ pts: [[0, 0.1], [0, zl + 0.6]], color: '#ffd43b' }], cam: { at: [0, 0.9, -3.4], az: 86, el: 6, dist: 10 } },
        { d: 4.6, c: '犯规示例：脚尖超过起跳线，红旗。|Foul: the toe is over the take-off line. Red flag.', slow: 0.6, shot: 0.45, who: { a: [[0.01, [0, 5], { base: 'ready', face: 180, rot: [0, 0, 0] }], [2.0, [0, -0.15], { ease: 'linear' }], [2.6, [0, 0.6, -2.2], { base: 'stand' }], [3.3, [0, 0, -4.4], { base: 'crouch' }]] },
          ring: [[2.0, [0, -0.05], '#ff3b30', 0.4]], act: [[2.8, 'u', 'armUp', { touch: false }]], banner: [[2.4, '踩线犯规|Over the line', '#d6336c']], snd: [[2.4, 'whistle']], cam: { at: [0, 0.5, 0], az: 90, el: 12, dist: 4.5 } },
        { d: 4.8, c: '结束：量最远的有效成绩，最远者胜。|The end: the best legal measurement wins.', shot: 0.6, who: { a: [[0.01, [0, -8], { base: 'ready', face: 180, rot: [0, 0, 0] }], [1.4, [0, -10], {}], [3.0, [2.6, -9], { face: 60 }]] }, act: [[3.4, 'a', 'cheer', { touch: false }]], score: [[0, say('最佳 8.01米', 'Best 8.01 m')]], banner: [[0.8, '跳得最远者胜|Longest jump wins', '#1668d6', 4]], snd: [[1, 'cheer']], cam: { at: [1.4, 1, -9], az: 40, el: 14, dist: 8 } }
      ];
    }
  });

  /* ---------- throws ---------- */
  function throwVenue(K, V, o) {
    V.ground({ tex: 'grass', color: '#4f9440', size: 320 });
    V.field({ w: 90, l: 130, margin: 0, tex: 'grass', color: '#58a344', stripes: 9, y: 0.002, ppm: 9, draw: function (g) {
      var half = o.angle * Math.PI / 360, len = 68;
      [-1, 1].forEach(function (s) { g.line(0, 0, Math.sin(half) * len * s, -Math.cos(half) * len, 0.18); });
      o.marks.forEach(function (m) { g.arc(0, 0, m, -Math.PI / 2 - half, -Math.PI / 2 + half, { lw: 0.12, color: 'rgba(255,255,255,.75)' }); g.text(m + 'm', Math.sin(half) * m + 2, -Math.cos(half) * m, 1.8, '#ffffff', 0); });
    } });
    var M = K.m;
    if (o.r) { K.cyl(o.r, o.r, 0.012, M.matte('#b9bec7'), [0, 0.008, 0], { seg: 48 }); K.torus(o.r + 0.02, 0.022, M.gloss('#f8f9fa'), [0, 0.018, 0], { rx: Math.PI / 2 }); }
    V.stands({ w: 56, l: 60, rows: 5, sides: 'w' });
  }
  function cage(K) { var M = K.m, net = new T.MeshBasicMaterial({ color: '#475569', wireframe: true, transparent: true, opacity: 0.28 }); for (var i = 0; i < 9; i++) { var a = -2.45 + i * (4.9 / 8), x = Math.sin(a) * 3.6, z = Math.cos(a) * 3.6; K.cyl(0.05, 0.05, 5, M.metal('#64748b'), [x, 2.5, z]); if (i < 8) { var b = a + 4.9 / 8, x2 = Math.sin(b) * 3.6, z2 = Math.cos(b) * 3.6, m = new T.Mesh(new T.PlaneGeometry(Math.hypot(x2 - x, z2 - z), 5, 8, 18), net); m.position.set((x + x2) / 2, 2.5, (z + z2) / 2); m.rotation.y = Math.atan2(x2 - x, z2 - z) + Math.PI / 2; K.root.add(m); } } }

  function thrower(cfg) {
    var SPEC = {
      id: cfg.id, fam: 'athletics', region: cfg.region, e: cfg.e, n: cfg.n, what: cfg.what, how: cfg.how, rules: cfg.rules, score: cfg.score, fouls: cfg.fouls, field: cfg.field, equip: cfg.equip,
      squad: '个人项目。|Individual.', time: '每次试投约30秒到1分钟；整场约1–2小时。|Each attempt is under a minute; an event lasts 1–2 hours.', hist: cfg.hist, year: cfg.year, place: cfg.place,
      comps: ['奥运会|Olympic Games', '世界田径锦标赛|World Athletics Championships', '亚运会与东南亚运动会|Asian and SEA Games'],
      safety: '投掷区前方绝对不能有人；只有裁判口令后才能捡器械。|Nobody may stand in the landing sector; fetch implements only on command.', tips: cfg.tips, quiz: cfg.quiz, calls: cfg.calls, body: cfg.body,
      cmp: [1, null, null, true], wiki: cfg.wiki, media: cfg.media, ctrlName: '出手角度|Release angle', names: ['太低|Low', '合适|Good', '太高|High'], results: cfg.dist.map(function (d) { return d + ' 米|' + d + ' m'; }),
      view: { at: [0, 1.1, -3], dist: 14, az: 36, el: 16 }, top: { at: [0, 0, -26], dist: 90 }, ump: [-6, 2.4, -3], eye: 'a', sound: 'crowd', hitSound: 'thud', shadow: 18,
      ball: cfg.ball,
      players: [P('a', 'r', [0, cfg.start[1]], { face: 180, sleeves: false, i: 2 }), OFF('u', [-4.4, -1.5], 70, { shirt: '#f8f9fa' })],
      venue: function (K, V) { throwVenue(K, V, cfg.venue); if (cfg.venue.cage) cage(K); if (cfg.extra) cfg.extra(K, V); cfg.labels.forEach(function (l) { K.label(l[0], l[1], l[2]); }); },
      play: function (v) {
        var d = cfg.dist[v - 1], h = [cfg.arc * 0.45, cfg.arc, cfg.arc * 1.9][v - 1], land = [-d * 0.12, 0.06, -d], x = cfg.x;
        var R3 = [{ c: '出手太低：飞得平，很快落地。|Too flat: it comes down early.', col: '#e8590c' }, { c: '角度合适：划出漂亮弧线，落在扇形区内！|A good angle: a long arc landing inside the sector!', col: '#2f9e44' }, { c: '出手太高：飞得很高但不够远。|Too steep: lots of height, not enough distance.', col: '#d9480f' }][v - 1];
        var thr = cfg.throwing(), dur = thr.rel + 3.4;
        var step3 = { d: dur, c: R3.c, slow: 0.8, shot: (thr.rel + 0.3) / dur, ring: [[thr.rel + 0.2, [land[0], land[2]], R3.col, 1.6]], who: thr.who, act: thr.act.concat([[thr.rel + 2.5, 'u', 'armUp', { touch: false }]]),
          ball: thr.ball.concat([[thr.rel + 2.2, land, { h: h }], [thr.rel + 2.6, [land[0] - 0.1, 0.05, land[2] - (cfg.id === 'javelin' ? 0.3 : 1.2)]]]),
          banner: [[thr.rel + 2.2, d + ' 米|' + d + ' m', R3.col]], score: [[thr.rel + 2.2, say(d + ' 米', d + ' m')]], snd: [[thr.rel, 'swish'], [thr.rel + 2.2, 'thud'], [thr.rel + 2.4, v === 2 ? 'cheer' : 'beep']], cam: { follow: 'ball', az: cfg.venue.cage ? 110 : 58, el: 10, dist: cfg.follow } };
        var held = thr.ball[0][1];
        return [
          { d: 4.4, c: cfg.ready, shot: 0.6, score: [[0, say('第1次试投', 'Attempt 1')]], who: { a: cfg.walk ? [[0.01, [x, cfg.start[1] + 1.2], { base: 'ready', face: cfg.face0, rot: [0, 0, 0] }], [1.4, [x, cfg.start[1]]]] : [[0.01, [x, cfg.start[1]], { base: 'stand', face: cfg.face0, rot: [0, 0, 0] }]] }, ball: [[0.01, 'a:rh']], act: cfg.hold ? [[1.6, 'a', HS, cfg.hold]] : [], cam: { at: [x, 1.1, cfg.start[1]], az: cfg.camAz, el: 10, dist: 5 } },
          cfg.windup(),
          step3,
          cfg.foul(),
          { d: 4.8, c: '结束：每人多次试投，取最远的有效成绩排名。|The end: each thrower’s best legal attempt decides the places.', shot: 0.6, who: { a: [[0.01, [x, 2.2], { base: 'ready', face: 0, rot: [0, 0, 0] }], [2.0, [x, 4], {}]] }, ball: [[0.01, null]], act: [[2.4, 'a', 'cheer', { touch: false }]], score: [[0, say('最佳 ' + cfg.dist[1] + ' 米', 'Best ' + cfg.dist[1] + ' m')]], banner: [[0.8, '最远者胜|Farthest wins', '#1668d6', 4]], snd: [[1, 'cheer']], cam: { at: [x, 1.1, 3.4], az: cfg.venue.cage ? 146 : 14, el: 12, dist: 7 } }
        ];
      }
    };
    H.sport(SPEC);
  }

  var OUTFOUL = function (z, cap, ban, cage) {
    return function () { return { d: 4.6, c: cap, shot: 0.6, who: { a: [[0.01, [0, 0.2], { base: 'ready', face: 180, rot: [0, 0, 0] }], [1.6, [0.1, -0.5]], [2.6, [0.25, z]]], u: [[0.01, [-4.4, -1.5]]] }, ball: [[0.01, 'a:rh'], [1.5, 'a:rh'], [3.4, [-1, 0.06, -9], { h: 1.6 }]], act: [[1.5, 'a', 'throw'], [3.0, 'u', 'armUp', { touch: false }]], ring: [[2.6, [0.25, z], '#ff3b30', 0.45]], banner: [[2.8, ban, '#d6336c']], snd: [[2.8, 'whistle']], cam: { at: [0, 0.8, -0.8], az: cage ? 150 : 80, el: 20, dist: 6.5 } }; };
  };

  /* shot put */
  var NECK = { p: { rh: [-0.16, 1.46, 0.1], lh: [0.35, 1.3, 0.45] }, dur: 9, hold: true, touch: false };
  thrower({
    id: 'shot-put', region: 'europe', e: '⚫', n: '铅球|Shot put', x: 0, start: [0, 0.8], face0: 0, camAz: 40, arc: 2.6, dist: [15.2, 19.8, 16.4], follow: 6,
    what: '在圆圈里把沉重的铁球“推”出去，比谁远。|Push (not throw) a heavy ball as far as possible from a circle.',
    how: ['球贴着颈部下巴。|Hold the shot against your neck.', '背对投掷方向下蹲。|Start facing backwards, low.', '滑步或旋转过圆圈。|Glide or spin across the circle.', '蹬腿转髋，单手推出。|Drive with the legs and push with one arm.', '球落地后从圆圈后半部离开。|Leave from the back half after it lands.'],
    rules: ['球要从肩部单手推出，不能像扔棒球那样。|Put it from the shoulder with one hand, never thrown.', '不能踩圆圈边沿上面或圈外地面。|Do not touch the rim top or the ground outside.', '球必须落在扇形区内。|The shot must land inside the sector.', '男子球7.26公斤、女子4公斤。|7.26 kg for men, 4 kg for women.'],
    score: '最远的有效成绩胜。|The longest legal put wins.', fouls: ['踩到圈沿或出圈。|Touching outside the circle.', '球落在扇形区外。|Landing outside the sector.', '从圆圈前半部离开。|Leaving through the front half.'],
    field: '投掷圈直径约2.135米，前面有抵趾板；落地扇形约35度。|A circle about 2.135 m across with a toe board; a landing sector of about 35°.', equip: '铅球、抵趾板、量尺。|Shot, toe board, tape.',
    tips: ['球一直贴住脖子直到推出。|Keep the shot on your neck until the push.', '力量从腿开始。|Power starts in the legs.', '少年用轻球。|Juniors use lighter shots.'],
    hist: '从投掷石块和炮弹的力量比赛发展而来。|Grew from stone and cannonball putting contests.', year: 1896, place: ['苏格兰|Scotland', 56.5, -4.0],
    quiz: [['铅球怎样出手？|How is the shot released?', '从肩部推出|Pushed from the shoulder', '甩臂扔|Thrown overarm', '用脚踢|Kicked', '名字就叫“推铅球”。|It is a put.'], ['圈沿能踩吗？|May you step on top of the rim?', '不能|No', '能|Yes', '最后一次能|On the last try', '算失败。|It is a failure.'], ['从哪里离开圆圈？|Leave from which half?', '后半部|Back half', '前半部|Front half', '任意|Anywhere', '球落地后才走。|After it has landed.']],
    calls: [['脚踩到圈外地面。|A foot touches the ground outside the circle.', true, '出圈。|A failure.'], ['宽松的鞋带碰到圈沿上面。|A loose shoelace brushes the rim.', false, '不算犯规。|Not a failure.'], ['把球从身后甩出去。|The shot is slung from behind the shoulder.', true, '必须从肩部推。|It must be put from the shoulder.']],
    body: wa('TR32.14.2：触碰圈沿或圈外地面即失败，松鞋带、掉落的帽子首饰不算。|TR 32.14.2: touching the rim or ground outside is a failure; a loose lace or falling cap is not.', '球重量、圆圈和扇形尺寸为一般知识。|Weights, circle and sector sizes are general knowledge.'),
    wiki: ['Shot put', '铅球'], media: 'shot put athletics',
    ball: { type: 'shot', trail: 0.09, scale: 1.4 }, hold: NECK, venue: { angle: 34.92, r: 1.07, marks: [10, 15, 20] },
    extra: function (K) { K.box(1.2, 0.1, 0.12, K.m.gloss('#f8f9fa'), [0, 0.06, -1.14]); },
    labels: [['投掷圈 2.135米|Circle 2.135 m', [1.3, 0.1, 0.4], { to: 1 }], ['抵趾板|Toe board', [0.7, 0.3, -1.15], { to: 1 }]],
    ready: '准备：走进投掷圈，把球贴住下巴旁。|Set up: step into the circle and tuck the shot under your jaw.',
    windup: function () { return { d: 4.6, c: '滑步：背对场地蹲低，向抵趾板方向快速滑动，身体转开。|Glide: facing backwards and low, shoot across the circle and start to turn.', slow: 0.7, shot: 0.55, who: { a: [[0.01, [0, 0.8], { base: 'crouch', face: 0, rot: [0, 0, 0] }], [1.6, null], [2.6, [0, -0.35], { base: 'crouch', ease: 'linear' }], [3.8, [0, -0.45], { base: 'stand', face: 140 }]] }, ball: [[0.01, 'a:rh']], act: [[0.6, 'a', HS, NECK]], cam: { at: [0, 1, 0], az: 80, el: 12, dist: 5.5 } }; },
    throwing: function () { return { rel: 2.4, who: { a: [[0.01, [0, 0.8], { base: 'crouch', face: 0, rot: [0, 0, 0] }], [0.8, null], [1.6, [0, -0.35], { ease: 'linear' }], [2.4, [0, -0.5], { base: 'stand', face: 180 }], [3.4, [0.1, -0.55]]] }, ball: [[0.01, 'a:rh'], [2.4, 'a:rh']], act: [[2.4, 'a', 'push', { reachMove: 0.05 }]] }; },
    foul: OUTFOUL(-1.35, '犯规示例：出手后收不住，脚踏到抵趾板外面。|Foul: the thrower cannot stop and steps outside the circle.', '出圈犯规|Out of the circle')
  });

  /* discus */
  var SPINS = Math.PI * 2;
  var LOW = { p: { rh: [-0.75, 1.0, -0.2], lh: [0.55, 1.3, 0.3], rf: [-0.3, 0, 0], lf: [0.3, 0, 0], y: 0.82 }, dur: 9, hold: true, touch: false };
  var WIDE = { p: { rh: [-0.85, 1.35, -0.15], lh: [0.65, 1.3, 0.25], rf: [-0.3, 0, 0], lf: [0.3, 0, 0], y: 0.82 }, dur: 9, hold: true, touch: false };
  thrower({
    id: 'discus', region: 'europe', e: '🥏', n: '铁饼|Discus', x: 0, start: [0, 0.8], face0: 0, camAz: 152, arc: 4.5, dist: [44, 66, 50], follow: 7,
    what: '在圆圈里旋转身体，把扁圆的铁饼甩得尽量远。|Spin in a circle and sling a flat disc as far as you can.',
    how: ['四指扣住铁饼边缘。|Hold the rim with the finger pads.', '背对场地，先摆动。|Start facing backwards and swing.', '旋转约一圈半。|Turn about one and a half times.', '在肩高处从食指出手。|Release at shoulder height off the index finger.', '稳住身体留在圈内。|Stay balanced inside the circle.'],
    rules: ['在直径约2.5米的圈里投。|Throw from a circle about 2.5 m across.', '出手前后不能触圈沿上面或圈外。|Do not touch outside the circle.', '铁饼要落在扇形区内。|It must land inside the sector.', '男子2公斤、女子1公斤。|2 kg for men, 1 kg for women.'],
    score: '最远的有效成绩胜。|The longest legal throw wins.', fouls: ['出圈。|Stepping out.', '落在扇形区外或打到护笼后出界。|Landing outside the sector.', '铁饼落地前离开圆圈。|Leaving before it lands.'],
    field: '投掷圈直径约2.50米，带护笼；扇形约35度。|A circle of about 2.50 m with a safety cage; a sector of about 35°.', equip: '铁饼、护笼、量尺。|Discus, cage, tape.',
    tips: ['先练站立投。|Learn the standing throw first.', '手臂像鞭子一样放松。|Keep the arm long and loose.', '铁饼要旋转着飞。|The disc should spin.'],
    hist: '古希腊运动会的经典项目，有著名的《掷铁饼者》雕像。|A classic of the ancient Greek games, shown in the Discobolus statue.', year: 1896, place: ['雅典, 希腊|Athens, Greece', 37.97, 23.74],
    quiz: [['铁饼旋转约几圈？|Turns before release?', '一圈半左右|About one and a half', '十圈|Ten', '不转|None', '旋转带来速度。|The spin builds speed.'], ['护笼做什么？|What is the cage for?', '保护旁人|Protect people', '让铁饼飞更远|Add distance', '计分|Scoring', '铁饼可能偏出。|A discus can go astray.'], ['哪个古代文明有这个项目？|Which ancient culture threw it?', '希腊|Greece', '玛雅|Maya', '埃及|Egypt', '有名的掷铁饼者雕像。|See the Discobolus.']],
    calls: [['旋转时脚踩到圈外草地。|A foot lands on the grass outside the circle.', true, '出圈。|Failure.'], ['第一圈时脚在圈中线后面轻擦一下圈外，没借力。|An incidental touch behind the centre line on the first turn, no push from it.', false, '单凭这一点不算失败。|Not a failure by itself.'], ['铁饼落在扇形线外。|The disc lands outside the sector line.', true, '无效。|No mark.']],
    body: wa('TR32.14.2：触圈沿或圈外即失败；第一圈在圈中线后的无意轻触本身不算。|TR 32.14.2: touching outside is a failure; an incidental touch behind the centre line on the first turn is not by itself.', '重量、圆圈与扇形尺寸为一般知识。|Weights, circle and sector sizes are general knowledge.'),
    wiki: ['Discus throw', '铁饼'], media: 'discus throw athletics',
    ball: { type: 'discus', flat: true, trail: 0.09, scale: 1.7 }, hold: LOW, venue: { angle: 34.92, r: 1.25, marks: [30, 50, 70], cage: true },
    labels: [['护笼|Safety cage', [-3.4, 4, 1.2], { to: 1 }], ['投掷圈 2.50米|Circle 2.50 m', [1.5, 0.1, 0.5], { to: 1 }]],
    ready: '准备：背对落地区站在圈后部，拿好铁饼。|Set up at the back of the circle, facing away from the field.',
    windup: function () { return { d: 4.8, c: '旋转：低重心转动，铁饼手臂远远拖在身后。|Turn: stay low and spin, the throwing arm trailing far behind.', slow: 0.7, shot: 0.55, who: { a: [[0.01, [0, 0.85], { base: 'stand', face: 0, rot: [0, 0, 0] }], [1.0, null], [4.4, [0, -0.55], { rot: [0, SPINS * 1.5, 0], ease: 'in' }]] }, ball: [[0.01, 'a:rh']], act: [[0.5, 'a', HS, WIDE]], cam: { at: [0, 1, 0], az: 156, el: 24, dist: 6.5 } }; },
    throwing: function () { return { rel: 2.4, who: { a: [[0.01, [0, 0.85], { base: 'stand', face: 0, rot: [0, 0, 0] }], [0.5, null], [2.4, [0, -0.55], { rot: [0, SPINS * 1.5, 0], ease: 'in' }], [3.4, null, { rot: [0, SPINS * 1.9, 0], ease: 'out' }]] }, ball: [[0.01, 'a:rh'], [2.4, 'a:rh']], act: [[0.3, 'a', HS, { p: WIDE.p, dur: 2.1, touch: false }], [2.4, 'a', 'throw', { reachMove: 0.05 }]] }; },
    foul: OUTFOUL(-1.55, '犯规示例：旋转后失去平衡，脚踩出圆圈。|Foul: off balance after the spin, a foot lands outside.', '出圈犯规|Out of the circle', true)
  });

  /* hammer */
  function swing(t0, t1, turns, cx, cz, r) { var keys = [], n = Math.ceil(turns * 10); for (var i = 0; i <= n; i++) { var u = i / n, a = Math.PI * 0.5 + u * u * turns * Math.PI * 2; keys.push([t0 + u * (t1 - t0), [cx + Math.sin(a) * r, 1.0 + Math.sin(a) * 0.55 * 0.9 + 0.15, cz + Math.cos(a) * r], { ease: 'linear' }]); } return keys; }
  var BOTH = { p: { rh: [-0.06, 1.15, 0.62], lh: [0.06, 1.15, 0.62], rf: [-0.28, 0, 0], lf: [0.28, 0, 0], y: 0.82, lean: -0.1 }, dur: 9, hold: true, touch: false };
  thrower({
    id: 'hammer-throw', region: 'europe', e: '🔨', n: '链球|Hammer throw', x: 0, start: [0, 0.3], face0: 0, camAz: 152, arc: 7, dist: [52, 76, 60], follow: 7,
    what: '双手抡起带钢链的铁球旋转加速，再放手飞出。|Whirl a heavy ball on a wire with both hands, then let it fly.',
    how: ['双手握住把手。|Grip the handle with both hands.', '原地抡球两三圈。|Swing it round your head.', '身体跟着旋转3–4圈，越转越快。|Turn three or four times, faster and faster.', '在高点放手。|Release on the upward swing.', '稳住，留在圈内。|Brake and stay in the circle.'],
    rules: ['在带护笼的圈里投。|Thrown from a caged circle.', '可以戴手套保护手。|A protective glove is allowed.', '脚不能触圈外。|Feet may not touch outside the circle.', '男子球7.26公斤、女子4公斤。|7.26 kg for men, 4 kg for women.'],
    score: '最远的有效成绩胜。|The longest legal throw wins.', fouls: ['出圈。|Stepping out.', '链球打在护笼内无法落进扇形。|Hitting the cage and not reaching the sector.', '落在扇形区外。|Landing outside the sector.'],
    field: '投掷圈直径约2.135米，高护笼；扇形约35度。|A circle of about 2.135 m with a tall cage; a sector of about 35°.', equip: '链球（球、钢链、把手）、手套、护笼。|Hammer (ball, wire, handle), glove, cage.',
    tips: ['手臂伸直，让身体当轴。|Arms long; your body is the axle.', '眼睛看球。|Watch the ball.', '初学用轻器械、无旋转练习。|Start light, without turns.'],
    hist: '源自苏格兰和爱尔兰投掷铁匠锤的比赛。|From hammer-throwing contests in Scotland and Ireland.', year: 1900, place: ['爱尔兰|Ireland', 53.3, -7.7],
    quiz: [['几只手握链球？|How many hands?', '两只|Two', '一只|One', '用脚|Feet', '双手握把手。|Both hands on the handle.'], ['链球和什么相连？|The ball is joined to the handle by?', '钢丝链|A steel wire', '木柄|A wooden shaft', '绳子布带|A cloth strap', '名字虽叫锤，其实是球加钢丝。|Despite the name it is a ball on a wire.'], ['起源地？|Where did it start?', '苏格兰和爱尔兰|Scotland and Ireland', '日本|Japan', '巴西|Brazil', '来自掷锤子的游戏。|From throwing real hammers.']],
    calls: [['戴手套投掷。|A thrower wears a glove.', false, '链球允许手套。|Gloves are allowed in hammer.'], ['旋转中脚踩到圈外。|A foot steps outside during a turn.', true, '出圈。|Failure.'], ['链球落在扇形线外。|The hammer lands outside the sector.', true, '无效。|No mark.']],
    body: wa('TR32.14.2：触圈沿或圈外即失败（适用铅球、铁饼、链球）。|TR 32.14.2: touching outside is a failure (shot, discus and hammer).', '重量、尺寸、手套规定为一般知识。|Weights, sizes and the glove rule are general knowledge.'),
    wiki: ['Hammer throw', '链球'], media: 'hammer throw athletics',
    ball: { type: 'hammer', trail: 0.09, scale: 1.4 }, hold: BOTH, venue: { angle: 34.92, r: 1.07, marks: [40, 60, 80], cage: true },
    labels: [['护笼|Safety cage', [-3.4, 4, 1.2], { to: 1 }]],
    ready: '准备：背对落地区，把链球放在身后侧方。|Set up with your back to the field and the hammer behind you.',
    windup: function () { return { d: 5, c: '抡球与旋转：球划出倾斜的大圆，身体跟着越转越快。|Swings and turns: the ball traces a tilted circle while the body spins faster.', slow: 0.8, shot: 0.6, who: { a: [[0.01, [0, 0.3], { base: 'stand', face: 0, rot: [0, 0, 0] }], [1.2, null], [4.6, [0, -0.3], { rot: [0, SPINS * 3, 0], ease: 'in' }]] }, ball: swing(0.01, 4.6, 3, 0, 0, 1.75), act: [[0.4, 'a', HS, BOTH]], cam: { at: [0, 1, 0], az: 158, el: 30, dist: 7.5 } }; },
    throwing: function () { return { rel: 3.0, who: { a: [[0.01, [0, 0.3], { base: 'stand', face: 0, rot: [0, 0, 0] }], [0.6, null], [3.0, [0, -0.3], { rot: [0, SPINS * 2.5, 0], ease: 'in' }], [4.0, null, { rot: [0, SPINS * 2.85, 0], ease: 'out' }]] }, ball: swing(0.01, 2.9, 2.5, 0, 0, 1.75).concat([[3.0, [-0.4, 2.0, -1.4]]]), act: [[0.2, 'a', HS, { p: BOTH.p, dur: 2.8, touch: false }], [3.1, 'a', 'armUp', { touch: false }]] }; },
    foul: OUTFOUL(-1.4, '犯规示例：旋转收不住，脚踏出圆圈。|Foul: unable to stop after the turns, stepping outside.', '出圈犯规|Out of the circle', true)
  });

  /* javelin */
  var JAV = { p: { rh: [-0.3, 1.82, -0.05], lh: [0.25, 1.1, 0.4] }, dur: 9, hold: true, touch: false };
  thrower({
    id: 'javelin', region: 'europe', e: '📏', n: '标枪|Javelin', x: 0, start: [0, 16], face0: 180, walk: true, camAz: 60, arc: 6.5, dist: [60, 82, 66], follow: 7,
    what: '助跑后把长矛般的标枪投出，枪头先着地。|Run up and throw a spear so that it lands tip first.',
    how: ['握在绳把处，举过肩。|Grip the cord and carry it high.', '助跑加速。|Run up.', '交叉步，身体后仰。|Cross-steps and lean back.', '前腿撑住，从肩上方投出。|Block with the front leg and throw over the shoulder.', '停在投掷弧线后。|Stop behind the arc.'],
    rules: ['握绳把，从肩或投掷臂上方掷出。|Hold at the grip and throw over the shoulder or upper arm.', '投掷前不能完全背对落地区。|No full turn with your back to the field.', '金属枪头先着地才有效。|The metal head must hit first.', '不能踩到或越过投掷弧。|Do not touch or cross the throwing arc.'],
    score: '最远的有效成绩胜。|The longest legal throw wins.', fouls: ['踩线或越过投掷弧。|Crossing the arc.', '枪尾先着地或平着落。|Tail or flat landing.', '落在扇形区外。|Outside the sector.'],
    field: '助跑道约30米以上，弧形投掷线；扇形约29度。|A runway of about 30 m or more with a curved foul line; a sector of about 29°.', equip: '标枪（男约800克、女约600克）。|Javelin (about 800 g men, 600 g women).',
    tips: ['枪尖指向略高于目标。|Point the tip slightly up.', '先练原地投。|Start with standing throws.', '肩膀要热身。|Warm up the shoulder.'],
    hist: '从狩猎和作战的长矛发展而来，古希腊奥运会就有。|From hunting and war spears; part of the ancient Olympics.', year: 1908, place: ['芬兰与瑞典（现代传统）|Finland and Sweden, where the modern event grew', 60.2, 24.9],
    quiz: [['标枪怎样落地才有效？|How must it land?', '枪头先着地|Tip first', '平落|Flat', '枪尾先|Tail first', '否则无效。|Otherwise no mark.'], ['可以像铁饼一样旋转投吗？|May you spin like a discus thrower?', '不可以|No', '可以|Yes', '决赛可以|In finals', '太危险，规则禁止。|It is banned as unsafe.'], ['握哪里？|Where do you hold it?', '绳把|The cord grip', '枪尾|The tail', '枪头|The head', '规定握把处。|The grip is compulsory.']],
    calls: [['标枪平着拍在地上。|The javelin lands flat.', true, '枪头必须先着地（一般知识）。|The head must strike first.'], ['投后脚踩在弧线上。|A foot rests on the arc after the throw.', true, '踩线。|Foot fault.'], ['助跑中改变节奏。|A thrower changes pace in the run-up.', false, '允许。|Allowed.']],
    body: wa('TR38.10：2025年4月起女子700克标枪规格修改，鼓励枪头着地。|TR 38.10: the 700 g javelin specification changed from April 2025 to encourage tip-first landings.', '握法、落地、弧线、扇形和重量为一般知识。|Grip, landing, arc, sector and weights are general knowledge.'),
    wiki: ['Javelin throw', '标枪'], media: 'javelin throw athletics',
    ball: { type: 'javelin', point: true, trail: 0.04 }, hold: JAV, venue: { angle: 28.96, marks: [50, 70, 90] },
    extra: function (K, V) { V.field({ w: 4, l: 32, margin: 0, tex: 'tartan', color: '#c4532f', y: 0.006, ppm: 24, draw: function (g) {} }); var M = K.m; for (var i = -8; i <= 8; i++) { var a = i / 8 * 0.26; K.box(0.28, 0.012, 0.09, M.gloss('#f8f9fa'), [Math.sin(a) * 8, 0.02, 7.6 - Math.cos(a) * 8], { ry: -a, r: 0 }); } },
    labels: [['投掷弧|Foul arc', [2.4, 0.1, -0.2], { to: 2 }], ['助跑道|Runway', [2, 0.1, 10], { to: 1 }]],
    ready: '准备：在助跑道后端握好绳把，枪举到肩上。|Set up at the back of the runway, grip the cord and raise the javelin.',
    windup: function () { return { d: 5, c: '助跑与交叉步：加速后侧身交叉步，标枪向后引。|Run-up and cross-steps: speed up, turn side-on and draw the javelin back.', shot: 0.75, who: { a: [[0.01, [0, 16], { base: 'ready', face: 180, rot: [0, 0, 0] }], [4.6, [0, 2], { ease: 'linear' }]] }, ball: [[0.01, 'a:rh']], act: [[0.5, 'a', HS, JAV]], cam: { follow: 'a', az: 84, el: 8, dist: 7 } }; },
    throwing: function () { return { rel: 2.6, who: { a: [[0.01, [0, 14], { base: 'ready', face: 180, rot: [0, 0, 0] }], [2.4, [0, 1.6], { ease: 'linear' }], [3.2, [0, 0.6], { ease: 'out' }]] }, ball: [[0.01, 'a:rh'], [2.6, 'a:rh']], act: [[0.2, 'a', HS, { p: JAV.p, dur: 2.0, touch: false }], [2.6, 'a', 'throw', { reachMove: 0.05 }]] }; },
    foul: OUTFOUL(-1.0, '犯规示例：出手后刹不住，越过了投掷弧。|Foul: unable to stop, the thrower crosses the arc.', '越线犯规|Over the arc')
  });

  /* ---------- triathlon ---------- */
  H.bikeMake = function (color) {
    return function (K) {
      var g = K.group([0, 0, 0]), M = K.m, f = M.gloss(color), black = M.matte('#111827');
      [0.52, -0.52].forEach(function (z) { K.torus(0.33, 0.022, black, [0, 0.35, z], { p: g, ry: Math.PI / 2 }); K.torus(0.3, 0.008, M.metal('#cbd5e1'), [0, 0.35, z], { p: g, ry: Math.PI / 2 }); for (var i = 0; i < 6; i++) { var a = i * Math.PI / 6; K.rod([0, 0.35 + Math.sin(a) * 0.3, z + Math.cos(a) * 0.3], [0, 0.35 - Math.sin(a) * 0.3, z - Math.cos(a) * 0.3], 0.003, M.metal('#94a3b8'), { p: g }); } });
      var BB = [0, 0.32, -0.04], seat = [0, 0.82, -0.2], head = [0, 0.78, 0.34], rear = [0, 0.35, -0.52], front = [0, 0.35, 0.52];
      [[BB, seat], [BB, head], [seat, head], [rear, BB], [rear, seat], [head, front]].forEach(function (s) { K.rod(s[0], s[1], 0.018, f, { p: g }); });
      K.box(0.12, 0.04, 0.24, black, [0, 0.86, -0.22], { p: g }); K.rod([0, 0.78, 0.34], [0, 0.95, 0.38], 0.016, black, { p: g }); K.rod([-0.19, 0.95, 0.4], [0.19, 0.95, 0.4], 0.014, black, { p: g });
      K.torus(0.09, 0.012, M.metal('#64748b'), [0.03, 0.32, -0.04], { p: g, ry: Math.PI / 2 });
      return g; };
  };
  function buoy(K, p) { K.lathe([[0.001, 0], [0.45, 0.05], [0.38, 0.5], [0.001, 1.0]], K.m.gloss('#ff7a1a'), p, {}); }
  H.sport({
    id: 'triathlon', fam: 'athletics', region: 'europe', e: '🚴', n: '铁人三项|Triathlon',
    what: '游泳、自行车、跑步三项连续完成，总时间最短者胜。|Swim, bike and run back to back; the lowest total time wins.',
    how: ['在开放水域游泳。|Swim in open water.', '到换项区脱装备、戴头盔。|In transition, strip off and put the helmet on.', '骑自行车完成赛段。|Ride the bike leg.', '回换项区放车换跑鞋。|Rack the bike and change shoes.', '跑步冲终点。|Run to the finish.'],
    rules: ['取车前必须扣好头盔。|Fasten your helmet before touching the bike.', '过了上车线才能骑。|Mount only after the mount line.', '不允许尾随的比赛，要保持规定车距。|In non-drafting races, keep the required gap.', '违规罚时：短距离30秒、标准距离1分钟（尾随）。|Drafting penalty: 30 s in sprint, 1 min in standard distance.'],
    score: '总用时（含换项）最短者胜。|Shortest total time, transitions included.',
    fouls: ['违规尾随。|Illegal drafting.', '未扣头盔就取车。|Unfastened helmet.', '上下车越线。|Mounting or dismounting in the wrong place.'],
    field: '奥运标准距离：游1.5公里、骑40公里、跑10公里；短距离约为一半。|Olympic distance: 1.5 km swim, 40 km bike, 10 km run; sprint is half that.',
    equip: '泳衣（低水温可穿胶衣）、自行车、头盔、跑鞋。|Trisuit, wetsuit in cold water, bike, helmet, shoes.',
    squad: '个人赛和混合接力。|Individual and mixed relay.',
    time: '标准距离约2小时。|About 2 hours for the standard distance.',
    hist: '现代铁人三项1970年代在美国加州兴起，2000年进入奥运会。|The modern sport took off in California in the 1970s and joined the Olympics in 2000.',
    year: 1974, place: ['圣迭戈, 美国|San Diego, USA', 32.77, -117.23],
    comps: ['奥运会|Olympic Games', '世界铁人三项系列赛|World Triathlon Championship Series', '铁人世界锦标赛（超长距离）|Ironman World Championship'],
    safety: '开放水域必须有救生员；不要独自下水；注意补水。|Open water needs lifeguards; never swim alone; stay hydrated.',
    tips: ['提前练换项。|Practise transitions.', '游泳是新手最大难关。|The swim is the hardest part for beginners.', '从超短距离开始。|Start with super-sprint distance.'],
    quiz: [['三项顺序？|The order?', '游泳—自行车—跑步|Swim, bike, run', '跑步—游泳—自行车|Run, swim, bike', '自行车—跑步—游泳|Bike, run, swim', '固定顺序。|Always this order.'], ['什么时候扣头盔？|When to fasten the helmet?', '取车之前|Before touching the bike', '骑到一半|Halfway', '跑步时|While running', '安全规定。|A safety rule.'], ['标准距离短距赛尾随罚多久？|Sprint drafting penalty?', '30秒|30 seconds', '5分钟|5 minutes', '没有|None', '标准距离是1分钟。|One minute in standard distance.']],
    calls: [['选手紧贴前车后轮很久（禁止尾随的比赛）。|In a non-drafting race, a rider sits on a wheel for ages.', true, '违规尾随。|Illegal drafting.'], ['在上车线之后才骑上车。|A rider mounts after the mount line.', false, '正确。|Correct.'], ['头盔没扣就推车。|Taking the bike with the helmet unfastened.', true, '违规。|Not allowed.']],
    body: ['世界铁人三项联合会 World Triathlon|World Triathlon', 'https://www.triathlonmanitoba.ca/wp-content/uploads/World-Triathlon_Competition-Rules_20260429.pdf', '规则（2026-04版，加拿大曼尼托巴铁协网站副本）：尾随罚时短距离30秒、标准距离1分钟；上下车线违规有罚则。|2026 rules as hosted by Triathlon Manitoba: drafting penalty 30 s sprint, 1 min standard; mount-line penalties exist.', '头盔细则、赛段距离未读到，为一般知识。|Helmet wording and leg distances were not reached; general knowledge.'],
    cmp: [1, null, null, true], wiki: ['Triathlon', '铁人三项'], media: 'triathlon swim bike run',
    ctrlName: '换项速度|Transition', names: ['慢|Slow', '熟练|Quick', '忘扣头盔|No buckle'], results: ['第2名|2nd', '第1名|1st', '被罚|Penalty'], ctrlStep: 2,
    view: { at: [0, 0.8, 0], dist: 14, az: 56, el: 18 }, top: { dist: 56 }, ump: [-6, 2.6, -2], eye: 'a', sound: 'water', shadow: 22,
    things: [{ id: 'bike', pos: [2.4, 0, 2], face: 180, make: H.bikeMake('#c92a2a') }, { id: 'bike2', pos: [2.4, 0, -0.5], face: 180, make: H.bikeMake('#1d4ed8') }],
    players: [P('a', 'r', [-9, -0.93, 16], { face: 180, sleeves: false, cap: '#e03131', long: false }), P('b', 'b', [-7, -0.93, 17.5], { face: 180, sleeves: false, cap: '#1d4ed8', i: 3 }), OFF('u', [4.6, -4], -100)],
    venue: function (K, V) {
      var M = K.m;
      K.box(80, 0.4, 80, M.matte('#62a04c'), [36, -0.22, 0], { r: 0 });
      V.water({ size: 60, color: '#2f8fd0', amp: 0.04, y: -0.1 });
      K.box(0.5, 0.45, 46, M.matte('#d9c7a0'), [-3.9, -0.15, 0], { r: 0.05 });
      K.box(3.6, 0.05, 20, M.matte('#2563eb'), [-1.6, 0.0, 2], { r: 0 });
      K.box(5, 0.04, 18, M.matte('#8a919e'), [2.6, 0.01, 1], { r: 0 });
      K.box(5.2, 0.05, 60, M.matte('#4b5563'), [8.8, 0.0, -10], { r: 0 });
      [2, -0.5, 4.5].forEach(function (z) { K.rod([1.6, 1.0, z], [3.2, 1.0, z], 0.025, M.metal('#cbd5e1')); [1.6, 3.2].forEach(function (x) { K.rod([x, 0, z], [x, 1.0, z], 0.025, M.metal('#cbd5e1')); }); });
      K.box(5, 0.02, 0.16, M.matte('#ffd43b'), [2.6, 0.05, -7.5], { r: 0 });
      buoy(K, [-12, -0.1, 4]); buoy(K, [-12, -0.1, -10]);
      V.board('换项区 TRANSITION', [2.6, 2.4, 9.5], { w: 3.6, ry: Math.PI });
      K.label('游泳 1.5公里|Swim 1.5 km', [-9, 1.2, 8], { to: 0 }); K.label('换项区|Transition', [2.6, 1.6, 3], { from: 1, to: 2 }); K.label('上车线|Mount line', [4.6, 0.3, -7.5], { from: 2, to: 3 });
    },
    play: function (v) {
      var park = { bike: [[0.01, [2.4, 0, 2], { face: 180 }]], bike2: [[0.01, [2.4, 0, -0.5], { face: 180 }]] };
      function w(o) { var r = {}, k; for (k in park) r[k] = park[k]; for (k in o) r[k] = o[k]; return r; }
      function rider(face) { return { base: 'cycle', face: face }; }
      var R3 = [{ c: '换项慢吞吞：头盔和鞋弄了很久，被对手超过。|A slow transition: fumbling with helmet and shoes loses places.', b: '慢换项：第 2 名|Slow: 2nd', col: '#e8590c', t: 3.0 },
        { c: '动作熟练：扣好头盔再取车，推过上车线就骑！|Smooth: buckle the helmet, grab the bike, mount after the line!', b: '快速换项：领先|Fast transition: ahead', col: '#2f9e44', t: 1.4 },
        { c: '头盔没扣就取车：裁判吹哨，要停下扣好并受罚。|Helmet unfastened: the official stops the athlete and gives a penalty.', b: '头盔未扣：判罚|Unfastened helmet: penalty', col: '#d6336c', t: 1.4 }][v - 1];
      var t0 = R3.t;
      return [
        { d: 4.8, c: '游泳：自由泳绕过浮标，抬头看方向。|Swim: front crawl round the buoys, sighting as you go.', shot: 0.5, score: [[0, say('游泳段', 'Swim')]], snd: [[0.4, 'splash']], who: w({ a: [[0.01, [-9, -0.93, 14], { base: 'swim', face: 180 }], [4.6, [-9, -0.93, 3], { ease: 'linear' }]], b: [[0.01, [-7, -0.93, 15.5], { base: 'swim', face: 180 }], [4.6, [-7, -0.93, 6], { ease: 'linear' }]] }), cam: { follow: 'a', az: 68, el: 24, dist: 8 } },
        { d: 4.6, c: '第一次换项：上岸跑向自己的车位。|T1: out of the water and run to your bike.', shot: 0.6, score: [[0, say('换项 T1', 'T1')]], who: w({ a: [[0.01, [-5, -0.4, 6], { base: 'ready', face: 'move' }], [1.4, [-3, 0, 4]], [3.8, [1.2, 0, 2.2]], [4.2, null, { face: 90 }]], b: [[0.01, [-6.5, -0.93, 9], { base: 'swim', face: 130 }], [2.6, [-4.4, -0.93, 5]], [2.7, [-3.8, -0.2, 4.8], { base: 'ready', face: 'move' }], [4.4, [-1, 0, 1]]] }), cam: { at: [-1, 0.8, 3], az: 20, el: 24, dist: 11 } },
        { d: 6, c: R3.c, shot: v === 3 ? 0.4 : 0.55, score: [[0, say('换项 T1', 'T1')]], who: w({ a: [[0.01, [1.6, 0, 2.2], { base: 'ready', face: 90 }], [t0, [1.6, 0, 2.2]], [t0 + 1.4, [1.9, 0, -7.9], { face: 'move', ease: 'linear' }], [t0 + 1.45, [1.9, 0.06, -7.78], rider(180)], [5.9, [6, 0.06, -17.88], { face: 'move', ease: 'in' }]], bike: [[0.01, [2.4, 0, 2], { face: 180 }], [t0, null], [t0 + 1.4, [2.4, 0, -8], { ease: 'linear' }], [5.9, [6, 0, -18], { face: 'move', ease: 'in' }]], b: [[0.01, [-1, 0, -1]], [2.0, [1.6, 0, -0.5], { face: 90 }], [3.2, null], [4.6, [1.9, 0, -8], { face: 'move' }]] }),
          act: [[1.0, 'a', HS, { p: { rh: [-0.14, 1.68, 0.1], lh: [0.14, 1.68, 0.1] }, dur: v === 1 ? 2.4 : 0.9, touch: false }]].concat(v === 3 ? [[2.0, 'u', 'armUp', { touch: false }]] : []), banner: [[v === 3 ? 2.0 : t0 + 1.6, R3.b, R3.col]], snd: v === 3 ? [[2.0, 'whistle']] : [], cam: { at: [2, 0.8, -5], az: 66, el: 22, dist: 12 } },
        { d: 4.8, c: '犯规示例：禁止尾随的比赛中紧跟前车轮吸风，要罚时。|Foul: in a non-drafting race, sitting on a rival’s wheel earns a time penalty.', shot: 0.6, score: [[0, say('自行车段', 'Bike')]],
          who: { bike2: [[0.01, [8.6, 0, 10], { face: 180 }], [4.6, [8.6, 0, -14], { ease: 'linear' }]], bike: [[0.01, [8.6, 0, 13.6], { face: 180 }], [1.6, [8.6, 0, 3.4], { ease: 'linear' }], [4.6, [8.6, 0, -12.8], { ease: 'linear' }]], a: [[0.01, [8.6, 0.06, 13.72], rider(180)], [1.6, [8.6, 0.06, 3.52], { ease: 'linear' }], [4.6, [8.6, 0.06, -12.68], { ease: 'linear' }]], b: [[0.01, [8.6, 0.06, 10.12], rider(180)], [4.6, [8.6, 0.06, -13.88], { ease: 'linear' }]] },
          ring: [[2.2, [8.6, 1.5], '#ff3b30', 1.2]], banner: [[2.2, '尾随：罚时|Drafting: time penalty', '#d6336c']], snd: [[2.2, 'whistle']], cam: { follow: 'bike', az: 74, el: 12, dist: 7 } },
        { d: 5, c: '结束：放车后跑步冲线，总时间最短者胜。|The end: rack the bike, run, and the fastest total time wins.', shot: 0.6, score: [[0, say('跑步段', 'Run')]],
          who: w({ a: [[0.01, [8.6, 0, 12], { base: 'ready', face: 180 }], [2.6, [8.6, 0, -4], { ease: 'linear' }], [3.4, null, { face: 0 }]], b: [[0.01, [9.6, 0, 16], { base: 'ready', face: 180 }], [3.8, [9.6, 0, -2]]], bike: [[0.01, [2.4, 0, 2], { face: 180 }]] }), act: [[3.0, 'a', 'cheer', { touch: false }]], banner: [[2.4, '红方胜 1:49:12|Red wins in 1:49:12', '#1668d6', 3]], snd: [[2.4, 'cheer']], cam: { at: [9, 1, -3], az: 16, el: 12, dist: 8 } }
      ];
    }
  });
})();
