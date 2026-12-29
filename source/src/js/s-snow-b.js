/* World Sports 360 — ski jumping, cross-country, biathlon, bobsleigh, figure / speed / short-track skating, ice hockey, curling. */
(function () {
  'use strict';
  var H = window.S360, T = window.THREE, P = H.pl, OFF = H.official, sc = H.sc, PI = Math.PI, TAU = PI * 2;
  function say(zh, en) { return zh + '|' + en; }
  function ps(p, dur, hold) { return { p: p, dur: dur, hold: hold !== false, touch: false }; }

  var prevEquip = H.equip;
  H.equip = function (K, type, spec) {
    if (type === 'skipole') { var g = new T.Group(), m = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, 1.35, 8), K.m.gloss('#1e293b')); m.position.y = -0.55; g.add(m); var d = new T.Mesh(new T.TorusGeometry(0.05, 0.008, 6, 14), K.m.gloss('#e03131')); d.rotation.x = PI / 2; d.position.y = -1.18; g.add(d); return { obj: g, reach: 0, up: 0 }; }
    if (type === 'broom') { var b = new T.Group(), s = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 1.3, 8), K.m.gloss('#f59f00')); s.position.y = 0.45; b.add(s); var head = new T.Mesh(new T.BoxGeometry(0.26, 0.06, 0.1), K.m.matte('#212529')); head.position.y = 1.12; b.add(head); return { obj: b, reach: 1.1, up: 0 }; }
    return prevEquip.apply(this, arguments);
  };
  function pine(K, x, z, y, h) { var M = K.m; K.cyl(0.12, 0.18, h * 0.3, M.matte('#6b4a2b'), [x, y + h * 0.15, z]); for (var i = 0; i < 3; i++) K.cyl(0.02, h * (0.3 - i * 0.06), h * 0.34, M.matte(i % 2 ? '#2b6b47' : '#245c3d'), [x, y + h * (0.38 + i * 0.22), z], { seg: 10 }); }
  function snow(K, V, size) { V.ground({ color: '#eef4fb', size: size || 300 }); }
  /* a ribbon surface following a profile: pts = [[x, y, z], ...], width w */
  function ribbon(K, pts, w, color, lift) {
    var pos = [], idx = [];
    pts.forEach(function (p, i) { var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || 1, nx = -dz / L * w / 2, nz = dx / L * w / 2; pos.push(p[0] + nx, p[1] + (lift || 0), p[2] + nz, p[0] - nx, p[1] + (lift || 0), p[2] - nz); if (i) { var k = (i - 1) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } });
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    var m = new T.Mesh(g, new T.MeshStandardMaterial({ color: color, roughness: 0.8, side: T.DoubleSide })); m.receiveShadow = true; K.root.add(m); return m;
  }

  /* ---------- ski jumping ---------- */
  function lerpProf(p, z) { for (var i = 1; i < p.length; i++) if (z >= p[i][0]) { var a = p[i - 1], b = p[i], u = (a[0] - z) / (a[0] - b[0]); return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, u)); } return p[p.length - 1][1]; }
  var INRUN = [[42, 24], [34, 18.5], [26, 13], [18, 9], [12, 7.6], [8, 7.4]];
  var LAND = [[8, 5.6], [2, 5.2], [-8, 3.7], [-18, 1.9], [-28, 0.7], [-38, 0.15], [-60, 0.02]];
  H.sport({
    id: 'ski-jumping', fam: 'snow', region: 'europe', e: '🎿', n: '跳台滑雪|Ski jumping',
    what: '沿助滑道高速下滑，从台端飞出，比飞行距离和姿势。|Speed down an inrun, fly off the take-off and be judged on distance and style.',
    how: ['坐在起点横杆上等信号。|Wait on the start bar for the signal.', '蹲低滑下助滑道。|Crouch low down the inrun.', '台端蹬伸起跳。|Spring at the take-off.', '身体前倾、雪板呈V字。|Lean forward with skis in a V.', '用弓步（Telemark）姿势落地。|Land in a telemark stance.'],
    rules: ['分数含距离分和姿势分。|Points come from distance and style.', '五名裁判独立打姿势分。|Five judges score style independently.', 'K点是着陆坡上的基准点。|The K-point is a reference point on the landing hill.', '装备尺寸有严格检查。|Suits and skis are strictly checked.'],
    score: '距离分＋姿势分（并按风和起点高度修正）。|Distance points plus style, adjusted for wind and gate.',
    fouls: ['超过起跳时间。|Starting too late.', '装备不合规被取消资格。|Illegal equipment: disqualification.', '落地摔倒（扣姿势分）。|Falling on landing loses style marks.'],
    field: '助滑道、起跳台和着陆坡；按“台高（HS）”分级。|Inrun, take-off and landing hill, classed by hill size (HS).', equip: '宽长雪板、连体服、头盔、护目镜。|Long wide skis, suit, helmet, goggles.',
    squad: '个人和团体。|Individual and team.', time: '每次飞行只有几秒。|Each flight lasts a few seconds.',
    hist: '起源于19世纪的挪威；1924年首届冬奥会就有。|Began in 19th-century Norway; in the first Winter Olympics of 1924.',
    year: 1866, place: ['泰勒马克, 挪威|Telemark, Norway', 59.4, 8.5],
    comps: ['冬奥会|Winter Olympics', 'FIS 世界杯|FIS World Cup', '四山赛|Four Hills Tournament'],
    safety: '只有经专业训练、在认证跳台上才能进行。|Only for trained jumpers on certified hills.',
    tips: ['从小跳台开始。|Start on tiny hills.', '起跳要对准时机。|Timing the take-off is everything.', '空中保持稳定。|Hold still in the air.'],
    quiz: [['雪板在空中呈什么形状？|Ski shape in flight?', 'V字|A V', '平行|Parallel', '交叉成X|Crossed', 'V型能增加升力。|It gives more lift.'], ['经典落地姿势叫？|The classic landing is the?', 'Telemark 弓步|Telemark', '蛙式|Frog', '坐式|Sit', '一脚前一脚后。|One foot ahead of the other.'], ['得分由什么组成？|Scores are made of?', '距离和姿势|Distance and style', '只看时间|Time only', '重量|Weight', '再按风等修正。|Then adjusted for wind and gate.']],
    calls: [['落地时一前一后、双臂张开。|A telemark with arms out.', false, '漂亮落地。|A fine landing.'], ['落地时手撑雪摔倒。|The jumper falls and touches down.', true, '扣姿势分。|Style marks are lost.'], ['连体服超出规定尺寸。|The suit is bigger than allowed.', true, '取消资格。|Disqualification.']],
    body: ['国际雪联 FIS 跳台滑雪规则|FIS International Competition Rules, Ski Jumping', 'https://assets.fis-ski.com/f/252177/x/c67426c343/icr-ski-jumping-2024_e_clean.pdf', '裁判独立评分、K点与台高（HS）的定义、测距办法。|Judges score independently; what K-point and hill size mean; how distance is measured.', '五名裁判、记分公式、修正项和装备细则为一般知识。|Five judges, the points formula, corrections and equipment detail are general knowledge.'],
    cmp: [1, null, null, true], wiki: ['Ski jumping', '跳台滑雪'], media: 'ski jumping hill flight',
    ctrlName: '起跳时机|Take-off timing', names: ['太早|Early', '正好|Perfect', '太晚|Late'], results: ['88米|88 m', '105米|105 m', '82米|82 m'],
    view: { at: [0, 6, 8], dist: 34, az: 78, el: 10 }, top: { at: [0, 0, -5], dist: 90 }, ump: [-18, 10, -6], eye: 'a', sound: 'wind', shadow: 30, sky: '#bcdcff',
    players: [P('a', 'r', [0, 24, 42], { face: 180, feet: 'skis', feetColor: '#e03131', helmet: '#c92a2a', goggles: '#111827', suit: '#c92a2a' }), OFF('u', [-7, 3.9, -8], 90)],
    venue: function (K, V) {
      snow(K, V, 340);
      function prof(p, n) { var out = []; for (var i = 0; i <= n; i++) { var z = p[0][0] + (p[p.length - 1][0] - p[0][0]) * i / n; out.push([0, lerpProf(p, z), z]); } return out; }
      ribbon(K, prof(INRUN, 70), 3, '#dbeafe'); ribbon(K, prof(LAND, 90), 14, '#d3e6fb', 0.02); [[-7, '#1d4ed8'], [7, '#e03131']].forEach(function (e) { ribbon(K, prof(LAND, 90).map(function (q) { return [e[0], q[1], q[2]]; }), 0.3, e[1], 0.05); }); for (var lz = 4; lz >= -34; lz -= 4) ribbon(K, [[-7, lerpProf(LAND, lz), lz], [0, lerpProf(LAND, lz), lz], [7, lerpProf(LAND, lz), lz]], 0.08, '#9fc1ea', 0.04);
      [-0.45, 0.45].forEach(function (x) { ribbon(K, prof(INRUN, 70).map(function (p) { return [x, p[1], p[2]]; }), 0.1, '#64748b', 0.03); });
      var M = K.m;
      INRUN.forEach(function (p) { [-1.6, 1.6].forEach(function (x) { K.rod([x, 0, p[0]], [x, p[1] - 0.1, p[0]], 0.14, M.metal('#94a3b8')); K.rod([x, p[1], p[0]], [x, p[1] + 0.9, p[0]], 0.04, M.gloss('#1d4ed8')); }); });
      [-1.6, 1.6].forEach(function (x) { for (var i = 1; i < INRUN.length; i++) K.rod([x, INRUN[i - 1][1] + 0.9, INRUN[i - 1][0]], [x, INRUN[i][1] + 0.9, INRUN[i][0]], 0.04, M.gloss('#1d4ed8')); });
      for (var z = -4; z >= -30; z -= 4) [-7, 7].forEach(function (x) { K.box(0.2, 0.25, 1.2, M.matte(z === -20 ? '#e03131' : '#1d4ed8'), [x, lerpProf(LAND, z) + 0.1, z]); });
      ribbon(K, [[-7, lerpProf(LAND, -20), -20], [0, lerpProf(LAND, -20), -20], [7, lerpProf(LAND, -20), -20]], 0.25, '#e03131', 0.06);
      for (var i = 0; i < 34; i++) { var s = i % 2 ? 1 : -1, pz = -58 + H.rnd(i) * 96; pine(K, s * (10 + H.rnd(i + 3) * 14), pz, 0, 3 + H.rnd(i + 8) * 3); }
      K.label('助滑道|Inrun', [0, 20, 34], { to: 1 }); K.label('起跳台|Take-off', [0, 9, 9], { from: 1, to: 1 }); K.label('K点|K-point', [7.5, 3, -20], { from: 2, to: 2 });
    },
    play: function (v) {
      var zl = [-13, -22, -9][v - 1];
      var R = [{ c: '起跳太早：身体先抬起，风阻大，飞得短。|Too early: upright too soon, the air brakes you and you land short.', b: '88 米|88 m', col: '#e8590c', s: say('88米 · 108.5分', '88 m · 108.5') },
        { c: '时机完美：身体贴着雪板，V字飞得又远又稳！|Perfect: flat over a wide V, a long steady flight!', b: '105 米！|105 m!', col: '#2f9e44', s: say('105米 · 138.0分', '105 m · 138.0') },
        { c: '起跳太晚：错过蹬伸，高度不够，很快落地。|Too late: the spring is missed and the flight is low.', b: '82 米|82 m', col: '#d9480f', s: say('82米 · 99.0分', '82 m · 99.0') }][v - 1];
      var TUCKP = { y: 0.55, lean: 1.0, head: -0.7, rh: [-0.3, 0.7, -0.45], lh: [0.3, 0.7, -0.45], rf: [-0.16, 0, 0], lf: [0.16, 0, 0] };
      var FLY = { y: 0.93, lean: 0.15, head: -0.6, pitch: 1.1, rh: [-0.38, 0.85, -0.12], lh: [0.38, 0.85, -0.12], rf: [-0.55, 0, 0], lf: [0.55, 0, 0] };
      var TELE = { y: 0.68, lean: 0.1, rh: [-0.85, 1.4, 0], lh: [0.85, 1.4, 0], rf: [-0.14, 0, -0.45], lf: [0.14, 0, 0.45] };
      function inrun(t0, t1, z0, z1) { var out = []; for (var i = 0; i <= 14; i++) { var u = i / 14, z = z0 + (z1 - z0) * u * u; out.push([t0 + (t1 - t0) * u, [0, lerpProf(INRUN, z), z], { face: 180, ease: 'linear' }]); } return out; }
      function outrun(t0, t1, z0, z1) { var out = []; for (var i = 0; i <= 8; i++) { var u = i / 8, z = z0 + (z1 - z0) * (1 - (1 - u) * (1 - u)); out.push([t0 + (t1 - t0) * u, [0, lerpProf(LAND, z), z], { ease: 'linear' }]); } return out; }
      function flight(t0, t1) { var out = [], y0 = lerpProf(INRUN, 8), y1 = lerpProf(LAND, zl), h = [1.3, 2.6, 0.5][v - 1]; for (var i = 1; i <= 10; i++) { var u = i / 10, z = 8 + (zl - 8) * u; out.push([t0 + (t1 - t0) * u, [0, Math.max(lerpProf(LAND, z) + 0.05, y0 + (y1 - y0) * u + h * 4 * u * (1 - u)), z], { ease: 'linear' }]); } return out; }
      var w3 = [[0.01, [0, lerpProf(INRUN, 16), 16], { face: 180 }]].concat(inrun(0.02, 1.0, 16, 8), flight(1.0, 3.6), outrun(3.6, 5.6, zl, zl - 16));
      return [
        { d: 4.6, c: '出发：坐在起点横杆上，看灯号和风向旗。|Start: on the bar, watching the lights and the wind.', shot: 0.6, score: [[0, say('试跳', 'Jump')]], who: { a: [[0.01, [0, 24, 42], { face: 180 }]], u: [[0.01, [-7.4, lerpProf(LAND, -8), -8]]] }, act: [[0.1, 'a', 'pose', ps({ y: 0.55, lean: 0.35, rh: [-0.3, 0.55, 0.1], lh: [0.3, 0.55, 0.1], rf: [-0.16, 0, 0.4], lf: [0.16, 0, 0.4] }, 5)]], cam: { at: [0, 24, 41], az: 66, el: 8, dist: 7 } },
        { d: 4.6, c: '助滑与起跳：蹲低减小阻力，台端猛然蹬伸。|Inrun and take-off: tuck tight, then spring at the lip.', slow: 0.8, shot: 0.84, who: { a: inrun(0.01, 3.9, 42, 8).concat([[4.5, [0, 8.6, 3], { ease: 'linear' }]]) }, act: [[0.1, 'a', 'pose', ps(TUCKP, 3.6)], [4.3, 'a', 'pose', ps(FLY, 0.8)]], cam: { follow: 'a', az: 84, el: 6, dist: 9 } },
        { d: 6, c: R.c, slow: 0.65, shot: 0.4, who: { a: w3 }, act: [[0.1, 'a', 'pose', ps(TUCKP, 1.0)], [1.7, 'a', 'pose', ps(FLY, 2.0)], [3.7, 'a', 'pose', ps(TELE, 1.4)], [4.6, 'u', 'armUp', { touch: false }]], banner: [[3.9, R.b, R.col]], score: [[3.9, R.s]], snd: [[1.0, 'swish'], [3.6, 'thud'], [3.9, v === 2 ? 'cheer' : 'beep']], cam: { follow: 'a', az: 86, el: 5, dist: 11 } },
        { d: 4.8, c: '失误示例：落地不稳摔倒，姿势分大幅扣除。|Error: a fall on landing costs heavy style marks.', shot: 0.62, who: { a: [[0.01, [0, 6.4, -4], { face: 180 }], [1.4, [0, lerpProf(LAND, -18), -18], { ease: 'linear' }], [2.6, [0.4, lerpProf(LAND, -24) - 0.55, -24], { base: 'sit', rot: [-0.9, 0, 0.3], ease: 'linear' }], [3.8, [0.6, lerpProf(LAND, -30) - 0.55, -30], { rot: [-1.1, 0, 0.4], ease: 'out' }]] }, act: [[0.6, 'a', 'pose', ps(FLY, 1.0, false)], [3.4, 'u', 'armUp', { touch: false }]], banner: [[2.8, '摔倒：扣姿势分|Fall: style marks lost', '#d6336c']], snd: [[1.6, 'thud'], [2.8, 'beep']], cam: { follow: 'a', az: 60, el: 14, dist: 10 } },
        { d: 4.8, c: '结束：滑到缓冲区停下，向观众挥手。|The end: glide into the outrun, stop and wave.', shot: 0.7, who: { a: [[0.01, [0, lerpProf(LAND, -34), -34], { base: 'stand', face: 180, rot: [0, 0, 0] }], [2.2, [0, lerpProf(LAND, -46), -46], { ease: 'out' }], [2.8, null, { face: 90 }]] }, act: [[3.3, 'a', 'cheer', { touch: false }]], banner: [[0.8, '两轮总分最高者胜|Best two-jump total wins', '#1668d6', 3]], snd: [[2.4, 'cheer']], cam: { at: [0, 1.4, -45], az: 82, el: 10, dist: 8 } }
      ];
    }
  });

  /* ---------- cross-country & biathlon ---------- */
  var XCA = { y: 0.82, lean: 0.4, head: -0.3, rh: [-0.3, 1.45, 0.55], lh: [0.3, 0.8, -0.35], rf: [-0.12, 0.08, -0.55], lf: [0.12, 0, 0.3] };
  var XCB = { y: 0.82, lean: 0.4, head: -0.3, lh: [0.3, 1.45, 0.55], rh: [-0.3, 0.8, -0.35], lf: [0.12, 0.08, -0.55], rf: [-0.12, 0, 0.3] };
  var DP = { y: 0.75, lean: 0.95, head: -0.7, rh: [-0.28, 0.6, -0.1], lh: [0.28, 0.6, -0.1], rf: [-0.14, 0, 0], lf: [0.14, 0, 0.05] };
  function stride(id, t0, t1, rate, start) { var out = [], i = start || 0; for (var t = t0 + rate; t < t1 + 0.01; t += rate, i++) out.push([t, id, 'pose', ps(i % 2 ? XCA : XCB, rate)]); return out; }
  function poles() { return [{ type: 'skipole', hand: 'r', dir: [0, 1, -0.45] }, { type: 'skipole', hand: 'l', dir: [0, 1, -0.45] }]; }
  function XC(id, team, pos, o) { var m = { face: 180, feet: 'xc', feetColor: team === 'r' ? '#e03131' : '#1c7ed6', long: true, sleeves: true, cap: team === 'r' ? '#e03131' : '#1c7ed6', eq: poles() }, k; for (k in o) m[k] = o[k]; return P(id, team, pos, m); }
  function trail(K, z0, z1, x) { [-0.12, 0.12].forEach(function (d) { ribbon(K, [[x + d, 0.0, z0], [x + d, 0.0, (z0 + z1) / 2], [x + d, 0.0, z1]], 0.07, '#b9cbe2', 0.004); }); }
  function glide(t0, t1, x0, z0, x1, z1, o) { var k = { ease: 'linear' }; for (var n in o) k[n] = o[n]; return [[t0, [x0, 0, z0], { face: 180 }], [t1, [x1, 0, z1], k]]; }
  H.sport({
    id: 'cross-country-skiing', fam: 'snow', region: 'europe', e: '⛷️', n: '越野滑雪|Cross-country skiing',
    what: '靠自身力量在雪地上长距离滑行竞速。|A long-distance race on skis powered only by the athlete.',
    how: ['传统式：沿雪槽交替蹬滑。|Classic: stride in the set tracks.', '自由式：像滑冰一样蹬雪。|Free: skate on the skis.', '平路用双杖同时撑。|Double-pole on the flats.', '上坡缩短步幅。|Shorten the stride uphill.', '冲线时伸出雪板。|Lunge a boot across the line.'],
    rules: ['传统技术赛不能用蹬冰动作。|No skating in a classic race.', '必须按规定赛道滑完全程。|Follow the marked course.', '不能阻挡他人。|Do not obstruct others.', '超越时快者自行绕过。|A faster skier finds a way past.'],
    score: '最先完赛或用时最短者胜。|First across, or fastest time, wins.',
    fouls: ['传统赛中用自由式。|Skating in a classic race.', '抄近路。|Cutting the course.', '阻挡。|Obstruction.'],
    field: '雪地赛道，有上坡、下坡和平路。|A snow course with climbs, descents and flats.', equip: '细长雪板、长雪杖、轻便靴。|Narrow skis, long poles, light boots.',
    squad: '个人、接力、团体冲刺。|Individual, relay and team sprint.', time: '冲刺几分钟，长距离可超过1小时。|Minutes for sprints, over an hour for distance races.',
    hist: '滑雪是北欧几千年的交通方式；1924年进冬奥会。|Skiing was transport in the north for millennia; Olympic since 1924.',
    year: 1924, place: ['挪威|Norway', 61.0, 10.5],
    comps: ['冬奥会|Winter Olympics', 'FIS 世界杯|FIS World Cup', '瓦萨长距离赛|Vasaloppet'],
    safety: '穿保暖分层衣物，注意失温和冻伤。|Dress in layers and watch for cold injuries.',
    tips: ['先练不拿杖滑行。|Practise gliding without poles.', '重心完全移到滑行腿。|Shift your weight fully onto the gliding ski.', '用腹部带动撑杖。|Pole with your core.'],
    quiz: [['两种技术是？|The two techniques?', '传统式与自由式|Classic and free', '蛙式与蝶式|Breast and fly', '正手与反手|Forehand and backhand', '自由式常用滑冰步。|Free usually means skating.'], ['传统赛的雪道有什么？|Classic courses have?', '压好的雪槽|Set tracks', '冰面|Ice', '沙子|Sand', '雪板在槽里走。|Skis run in the grooves.'], ['动力来自？|Power comes from?', '自己的腿和手臂|Legs and arms', '缆车|A lift', '发动机|An engine', '纯人力。|Human power only.']],
    calls: [['传统赛里在直道上蹬冰滑行。|Skating on a straight in a classic race.', true, '技术犯规。|Technique violation.'], ['两杖同时撑雪滑行。|Double-poling along the track.', false, '传统式允许。|Legal in classic.'], ['故意横在后面选手前面。|Deliberately cutting in front of a rival.', true, '阻挡。|Obstruction.']],
    body: ['国际雪联 FIS 越野滑雪规则|FIS International Competition Rules, Cross-Country', 'https://assets.fis-ski.com/f/252177/x/8d80ac5c93/icr-crosscountry-2025_clean.pdf', '只打开到目录与总则部分，确认这是现行规则书。|Only the contents and general parts were reached.', '技术、阻挡、超越等条款没读到，均为一般知识。|Technique, obstruction and overtaking clauses were not reached; general knowledge.'],
    cmp: [1, null, null, true], wiki: ['Cross-country skiing', '越野滑雪'], media: 'cross-country skiing race',
    ctrlName: '滑行节奏|Rhythm', names: ['慢|Slow', '高效|Efficient', '太急|Frantic'], results: ['第2名|2nd', '第1名|1st', '耗尽|Spent'],
    view: { at: [0, 0.9, 0], dist: 9, az: 62, el: 12 }, top: { at: [0, 0, 0], dist: 60 }, ump: [-6, 2.4, -4], eye: 'a', sound: 'wind', shadow: 20, sky: '#bcdcff',
    players: [XC('a', 'r', [-0.9, 0, 10]), XC('b', 'b', [0.9, 0, 11], { i: 3 }), OFF('u', [-5, -6], 90)],
    venue: function (K, V) {
      snow(K, V, 340); trail(K, 60, -90, -0.9); trail(K, 60, -90, 0.9); trail(K, 60, -90, 2.7);
      var M = K.m;
      for (var i = 0; i < 46; i++) { var s = i % 2 ? 1 : -1; pine(K, s * (10 + H.rnd(i) * 12), -80 + H.rnd(i + 5) * 120, 0, 3 + H.rnd(i + 9) * 3); }
      for (var z = 20; z > -60; z -= 6) [-3.2, 4].forEach(function (x) { K.cyl(0.03, 0.03, 0.8, M.gloss('#e03131'), [x, 0.4, z]); });
      [-3, 4].forEach(function (x) { K.cyl(0.07, 0.07, 3, M.gloss('#1d4ed8'), [x, 1.5, -40]); }); V.board('终点 FINISH', [0.5, 3.2, -40], { w: 5 });
      K.label('传统式雪槽|Classic tracks', [-0.9, 0.3, 4], { to: 0 });
    },
    play: function (v) {
      var R = [{ c: '节奏太慢：滑行虽省力，但被对手超过。|Too slow: economical but the rival gets away.', b: '第 2 名|2nd', col: '#e8590c', a: -41, o: -46 },
        { c: '长滑行配快撑杖：冲刺超过，先到终点！|Long glides and sharp poling: past them and first to the line!', b: '第 1 名！|1st!', col: '#2f9e44', a: -46, o: -42 },
        { c: '开始太猛，最后手脚发软。|Too fast too soon: the arms and legs give out.', b: '体力耗尽|Spent', col: '#d9480f', a: -36, o: -46 }][v - 1];
      return [
        { d: 4.6, c: '起滑：两人并排出发，先用双杖撑出速度。|Start: side by side, double-poling up to speed.', shot: 0.6, score: [[0, say('10公里 传统式', '10 km classic')]], who: { a: glide(0.01, 4.4, -0.9, 14, -0.9, 2), b: glide(0.01, 4.4, 0.9, 15, 0.9, 4) }, act: [[0.6, 'a', 'pose', ps(DP, 0.6)], [1.3, 'a', 'pose', ps(XCA, 0.6)], [2.0, 'a', 'pose', ps(DP, 0.6)], [2.8, 'a', 'pose', ps(XCA, 0.6)], [3.6, 'a', 'pose', ps(DP, 0.7)], [0.7, 'b', 'pose', ps(DP, 0.6)], [1.6, 'b', 'pose', ps(XCB, 0.7)], [2.4, 'b', 'pose', ps(DP, 0.6)], [3.3, 'b', 'pose', ps(XCB, 0.8)]], cam: { follow: 'a', az: 62, el: 14, dist: 8 } },
        { d: 5, c: '交替滑行：蹬住一只板，重心移到另一只板上滑出去。|Diagonal stride: kick with one ski, glide on the other.', slow: 0.6, shot: 0.5, who: { a: glide(0.01, 4.8, -0.9, 2, -0.9, -10), b: glide(0.01, 4.8, 0.9, 4, 0.9, -8) }, act: stride('a', 0, 4.8, 0.7).concat(stride('b', 0.2, 4.8, 0.7, 1)), cam: { follow: 'a', az: 88, el: 6, dist: 6 } },
        { d: 5.6, c: R.c, shot: 0.72, who: { a: glide(0.01, 4.6, -0.9, -24, -0.9, R.a), b: glide(0.01, 4.6, 0.9, -23, 0.9, R.o) }, act: stride('a', 0, 3.8, v === 2 ? 0.45 : v === 3 ? 0.9 : 0.75).concat(stride('b', 0.1, 3.8, 0.55, 1)).concat(v === 2 ? [[4.8, 'a', 'cheer', { touch: false }]] : []), banner: [[4.0, R.b, R.col]], snd: [[4.0, v === 2 ? 'cheer' : 'beep']], cam: { at: [0, 1, -38], az: 62, el: 14, dist: 14 } },
        { d: 4.8, c: '犯规示例：传统式比赛里做蹬冰滑行动作。|Foul: skating on skis during a classic race.', shot: 0.55, who: { a: [[0.01, [-0.9, 0, 0], { face: 180 }], [1.2, [-0.3, 0, -3], { face: 160, ease: 'linear' }], [2.4, [-1.5, 0, -6], { face: 200, ease: 'linear' }], [3.6, [-0.3, 0, -9], { face: 160, ease: 'linear' }]], b: glide(0.01, 4.6, 0.9, 2, 0.9, -9), u: [[0.01, [-5, -6]]] }, act: [[1.2, 'a', 'pose', ps({ y: 0.75, lean: 0.5, rf: [-0.55, 0.05, -0.2], lf: [0.12, 0, 0.1], rh: [-0.3, 0.8, -0.3], lh: [0.3, 0.8, -0.3] }, 1.0)], [2.4, 'a', 'pose', ps({ y: 0.75, lean: 0.5, lf: [0.55, 0.05, -0.2], rf: [-0.12, 0, 0.1], rh: [-0.3, 1.3, 0.5], lh: [0.3, 1.3, 0.5] }, 1.0)], [3.6, 'a', 'pose', ps({ y: 0.75, lean: 0.5, rf: [-0.55, 0.05, -0.2], lf: [0.12, 0, 0.1] }, 1.0)], [3.0, 'u', 'armUp', { touch: false }]], ring: [[2.4, [-1.5, -6], '#ff3b30', 1]], banner: [[2.7, '蹬冰动作：犯规|Skating: technique foul', '#d6336c']], snd: [[2.7, 'whistle']], cam: { at: [-0.8, 0.8, -6], az: 20, el: 26, dist: 10 } },
        { d: 4.8, c: '结束：把雪板向前一伸，冲过终点。|The end: lunge the boot across the line.', shot: 0.62, who: { a: glide(0.01, 3.4, -0.9, -32, -0.9, -46), b: glide(0.01, 4.0, 0.9, -31, 0.9, -44), u: [[0.01, [-5, -40]]] }, act: stride('a', 0, 2.0, 0.6).concat([[2.5, 'a', 'pose', ps({ y: 0.6, lean: 0.2, rf: [-0.12, 0, -0.4], lf: [0.12, 0.05, 0.75] }, 0.8)], [3.8, 'a', 'cheer', { touch: false }]], stride('b', 0, 3.4, 0.6, 1)), banner: [[0.8, '最快者胜|Fastest wins', '#1668d6', 3]], snd: [[2.4, 'cheer']], cam: { at: [0, 1, -42], az: 60, el: 12, dist: 9 } }
      ];
    }
  });

  var TG = [-0.8, -0.4, 0, 0.4, 0.8];
  H.sport({
    id: 'biathlon', fam: 'snow', region: 'europe', e: '🎯', n: '冬季两项|Biathlon',
    what: '越野滑雪加射击：滑得快还要打得准。|Cross-country skiing plus rifle shooting: ski fast and shoot straight.',
    how: ['滑到靶场。|Ski to the range.', '调整呼吸，卧射或立射。|Calm your breathing; shoot prone or standing.', '每次打5个靶。|Five targets at each visit.', '脱靶就滑罚圈或加时间。|Misses mean penalty loops or added time.', '滑回终点。|Ski to the finish.'],
    rules: ['靶距50米。|Targets are 50 m away.', '卧射靶直径4.5厘米，立射11.5厘米。|Prone targets are 4.5 cm, standing 11.5 cm.', '每个脱靶罚滑150米（多数项目）。|A miss costs a 150 m loop in most events.', '个人赛脱靶加1分钟。|In the individual, a miss adds one minute.', '使用.22口径步枪。|A .22 rifle is used.'],
    score: '总时间（含罚时/罚圈）最短者胜。|Shortest total time, penalties included.',
    fouls: ['少滑罚圈。|Skiing too few penalty loops.', '枪支操作不安全。|Unsafe rifle handling.', '射错靶位。|Shooting at the wrong lane.'],
    field: '滑雪赛道＋50米射击场＋150米罚圈。|Ski course, a 50 m range and a 150 m penalty loop.', equip: '滑雪板、雪杖、背带步枪。|Skis, poles and a carried rifle.',
    squad: '个人、接力、追逐、集体出发。|Individual, relay, pursuit and mass start.', time: '约20–60分钟。|About 20–60 minutes.',
    hist: '源自北欧冬季狩猎和军事巡逻；1960年进冬奥会。|From winter hunting and military patrols in the north; Olympic since 1960.',
    year: 1960, place: ['挪威|Norway', 60.6, 11.0],
    comps: ['冬奥会|Winter Olympics', 'IBU 世界杯|IBU World Cup', '冬季两项世锦赛|IBU World Championships'],
    safety: '射击只在靶场进行，枪口永远朝向靶区。|Shoot only on the range; muzzle always downrange.',
    tips: ['进靶场前稍微放慢。|Ease off before the range.', '两次呼吸之间扣扳机。|Fire between breaths.', '先练静态射击。|Learn to shoot rested first.'],
    quiz: [['每次射几个靶？|Targets per visit?', '5|5', '3|3', '10|10', '五个黑靶打中变白。|Black discs turn white.'], ['多数项目脱靶罚滑多长？|Usual penalty loop?', '150米|150 m', '5公里|5 km', '10米|10 m', '超级短距离赛是75米。|75 m in super sprint.'], ['靶距多远？|Range distance?', '50米|50 m', '10米|10 m', '300米|300 m', '卧射靶更小。|Prone targets are smaller.']],
    calls: [['脱靶两个只滑了一个罚圈。|Two misses but only one loop skied.', true, '要受罚。|Penalised.'], ['卧射时趴在垫子上。|Lying on the mat to shoot prone.', false, '正确。|Correct.'], ['滑行时枪口指向别人。|A rifle pointed at others.', true, '严重违规。|Serious breach.']],
    body: ['国际冬季两项联盟 IBU|International Biathlon Union (biathlonworld)', 'https://www.biathlonworld.com/discover-biathlon/how-it-works/rules-overview', '卧射与立射、50米靶与尺寸、每组5靶、.22步枪、150米罚圈与罚时。|Prone and standing, 50 m targets and sizes, five targets, .22 rifle, 150 m loops and time penalties.', '历史和安全细节为一般知识。场景里的靶距按比例缩短。|History and safety detail are general knowledge. The range is shortened in the scene.'],
    cmp: [1, null, null, true], wiki: ['Biathlon', '冬季两项'], media: 'biathlon shooting range',
    ctrlName: '呼吸控制|Breathing', names: ['急喘|Panting', '平稳|Calm', '太慢|Too long'], results: ['中3发|3/5', '全中|5/5', '中4发|4/5'],
    view: { at: [0, 0.8, -4], dist: 13, az: 30, el: 20 }, top: { at: [0, 0, 0], dist: 46 }, ump: [-6, 2.4, 3], eye: 'a', sound: 'wind', shadow: 20, sky: '#bcdcff',
    players: [P('a', 'r', [0, 0, 12], { face: 180, feet: 'xc', feetColor: '#e03131', cap: '#e03131', eq: { type: 'rifle', hand: 'r', dir: [0, 0.1, 1] } }), OFF('u', [-3.6, 2], 90)],
    venue: function (K, V) {
      snow(K, V, 260);
      var M = K.m;
      K.box(2.4, 0.03, 2.2, M.matte('#334155'), [0, 0.0, -0.3], { r: 0 });
      [-2.6, 0, 2.6].forEach(function (x, lane) { K.box(2.3, 1.2, 0.12, M.gloss('#f8f9fa'), [x, 1.1, -14]); K.box(0.12, 1.2, 0.12, M.metal('#64748b'), [x - 1.1, 0.4, -14.05]); K.box(0.12, 1.2, 0.12, M.metal('#64748b'), [x + 1.1, 0.4, -14.05]); });
      var discs = [];
      [-2.6, 0, 2.6].forEach(function (x, lane) { TG.forEach(function (d, i) { var m = new T.MeshBasicMaterial({ color: '#111827', toneMapped: false }), c = new T.Mesh(new T.CircleGeometry(0.15, 24), m); c.position.set(x + d, 1.1, -13.93); K.root.add(c); if (lane === 1) discs.push(m); }); });
      K.on(function (S) { discs.forEach(function (m, i) { var hit = false; if (S.step === 2) { var miss = [[1, 3], [], [4]][S.v - 1]; hit = S.tau > 0.9 + i * 0.75 && miss.indexOf(i) < 0; } m.color.set(hit ? '#ffffff' : '#111827'); }); });
      var loop = []; for (var i = 0; i <= 40; i++) { var a = i / 40 * TAU; loop.push([9 + Math.sin(a) * 4, 0.0, 6 + Math.cos(a) * 8]); } ribbon(K, loop, 2.2, '#9fc1ea', 0.006);
      for (var j = 0; j < 40; j++) { var s = j % 2 ? 1 : -1; pine(K, s * (15 + H.rnd(j) * 10), -34 + H.rnd(j + 5) * 60, 0, 3 + H.rnd(j + 9) * 3); }
      for (var k = -6; k <= 6; k++) pine(K, k * 3.2, -22 - H.rnd(k + 20) * 4, 0, 4);
      K.label('靶 50米（场景缩短）|Targets, 50 m (shortened here)', [0, 2.4, -14], { from: 1, to: 2 }); K.label('罚圈 150米|Penalty loop 150 m', [12.6, 0.6, 6], { from: 3, to: 3 });
    },
    play: function (v) {
      var R = [{ c: '气喘没平复就开枪：5发只中3发。|Shooting while panting: only 3 of 5.', b: '中 3 发：罚2圈|3/5: two loops', col: '#d9480f', s: say('脱靶 2', '2 misses') },
        { c: '呼气后停一下再扣扳机：5发全中！|Fire on the pause after breathing out: five from five!', b: '全中！直接出发|Clean: off you go!', col: '#2f9e44', s: say('脱靶 0', '0 misses') },
        { c: '憋气太久手发抖：最后一发偏了。|Holding too long makes the hands shake: the last misses.', b: '中 4 发：罚1圈|4/5: one loop', col: '#e8590c', s: say('脱靶 1', '1 miss') }][v - 1];
      var LIE = { y: 0.93, pitch: 1.45, head: -1.1, rh: [-0.12, 1.55, 0.28], lh: [0.04, 1.95, 0.22], rf: [-0.35, 0.05, 0], lf: [0.25, 0.05, 0] };
      var down = [[0.01, [0, -0.72, 0.6], { base: 'stand', face: 180, rot: [0, 0, 0] }]];
      var shots = [0, 1, 2, 3, 4].map(function (i) { return [0.9 + i * 0.75, 'gun']; });
      return [
        { d: 4.6, c: '滑进靶场：放慢节奏，让心跳降下来。|Ski into the range, easing off to bring the heart rate down.', shot: 0.55, score: [[0, say('第1次射击', 'First shoot')]], who: { a: [[0.01, [0, 0, 12], { face: 180 }], [4.2, [0, 0, 1.2], { ease: 'out' }]] }, act: stride('a', 0, 3.6, 0.6), cam: { follow: 'a', az: 56, el: 14, dist: 8 } },
        { d: 4.6, c: '卧射：趴在垫子上，肘部撑稳，瞄准50米外的小靶。|Prone: lie on the mat, settle the elbows and aim at the small targets.', shot: 0.8, who: { a: down }, act: [[0.2, 'a', 'pose', ps(LIE, 5)]], cam: { at: [0, 0.4, 0], az: 56, el: 20, dist: 5 } },
        { d: 5.4, c: R.c, shot: 0.95, who: { a: down }, act: [[0.05, 'a', 'pose', ps(LIE, 0.1)]], snd: shots, banner: [[4.5, R.b, R.col]], score: [[4.5, R.s]], mark: [{ pts: [[0, 0.3, -0.8], [0, 1.1, -13.8]], color: '#ffb400' }], cam: { at: [0, 0.9, -9], az: 14, el: 10, dist: 9 } },
        { d: 5, c: '处罚：每脱一靶要多滑一个150米罚圈。|Penalty: each miss means one extra 150 m loop.', shot: 0.45, who: { a: [[0.01, [6, 0, 12], { base: 'ready', face: 'move', rot: [0, 0, 0] }], [1.2, [5, 0, 6]], [2.4, [9, 0, -2]], [3.6, [13, 0, 6]], [4.8, [9, 0, 14]]], u: [[0.01, [4, 2]]] }, act: stride('a', 0, 4.8, 0.55).concat([[2.0, 'u', 'point', { touch: false }]]), banner: [[1.4, '脱靶罚圈|Miss = penalty loop', '#d6336c']], snd: [[1.4, 'beep']], mark: [{ pts: [[5, 6], [9, -2], [13, 6], [9, 14]], color: '#ff3b30' }], cam: { at: [9, 0.6, 6], az: 0, el: 42, dist: 22 } },
        { d: 4.8, c: '结束：冲回终点，总时间最短者胜。|The end: race home; the shortest total time wins.', shot: 0.7, who: { a: [[0.01, [-6, 0, 16], { base: 'ready', face: 180, rot: [0, 0, 0] }], [2.6, [-6, 0, 4]], [3.2, null, { face: 40 }]] }, act: stride('a', 0, 2.6, 0.5).concat([[3.6, 'a', 'cheer', { touch: false }]]), score: [[0, say('总时间 25:14', 'Total 25:14')]], banner: [[1.0, '最快者胜|Fastest wins', '#1668d6', 3]], snd: [[2.8, 'cheer']], cam: { at: [-6, 1, 5], az: 30, el: 12, dist: 7 } }
      ];
    }
  });

  /* ---------- bobsleigh ---------- */
  function cx(z) { return z > -20 ? 0 : -(1 - Math.cos(Math.min(1, (-20 - z) / 40) * PI)) * 4; }
  function sled(color) { return function (K) { var g = K.group([0, 0, 0]), M = K.m; K.box(0.72, 0.42, 2.5, M.gloss(color), [0, 0.36, 0], { p: g, r: 0.18 }); var nose = K.ball(0.36, M.gloss(color), [0, 0.38, 1.25], { p: g }); nose.scale.set(1, 0.65, 1.3); K.box(0.5, 0.06, 1.3, M.matte('#111827'), [0, 0.58, -0.35], { p: g, r: 0 }); [-0.32, 0.32].forEach(function (x) { K.box(0.05, 0.09, 2.7, M.metal('#cbd5e1'), [x, 0.07, 0], { p: g, r: 0 }); K.rod([x * 1.2, 0.55, -1.0], [x * 1.2, 0.92, -1.3], 0.02, M.chrome(), { p: g }); }); K.rod([-0.4, 0.92, -1.3], [0.4, 0.92, -1.3], 0.02, M.chrome(), { p: g }); return g; }; }
  H.sport({
    id: 'bobsleigh', fam: 'snow', region: 'europe', e: '🛷', n: '雪车|Bobsleigh',
    what: '推车起步后跳进雪车，沿弯曲冰道高速滑下。|Push a sled, jump aboard and hurtle down a twisting ice track.',
    how: ['全队一起猛推起步。|The crew pushes hard together.', '依次跳进车内。|Jump in one by one.', '舵手选择过弯路线。|The pilot picks the line through bends.', '队员低头缩身减阻。|Heads down to cut drag.', '过终点后刹车手刹车。|The brakeman stops after the line.'],
    rules: ['有单人、双人和四人项目。|Monobob, two-man and four-man events.', '车加人有最大重量限制。|Sled plus crew has a maximum weight.', '出发区须在60秒内触发计时。|Start the clock within 60 seconds.', '翻车后须全员带车过终点才算成绩。|After a crash the whole crew must finish with the sled.'],
    score: '多次滑行总时间最短者胜。|Lowest total time over the runs.',
    fouls: ['超重。|Over the weight limit.', '超时未出发。|Missing the start window.', '过终点时队员不齐。|Crew missing at the finish.'],
    field: '人工冰道，有多个倾斜弯道。|An artificial ice track with banked curves.', equip: '雪车、钉鞋、头盔。|Sled, spiked shoes, helmets.',
    squad: '1、2或4人。|Crews of one, two or four.', time: '一次滑行约1分钟。|A run takes about a minute.',
    hist: '19世纪后期在瑞士圣莫里茨发展起来；1924年进冬奥会。|Grew up in St Moritz, Switzerland, in the late 1800s; Olympic since 1924.',
    year: 1890, place: ['圣莫里茨, 瑞士|St Moritz, Switzerland', 46.5, 9.84],
    comps: ['冬奥会|Winter Olympics', 'IBSF 世界锦标赛|IBSF World Championships', 'IBSF 世界杯|IBSF World Cup'],
    safety: '速度可超过每小时130公里，必须专业训练和头盔。|Speeds pass 130 km/h: helmets and training are essential.',
    tips: ['起步快0.1秒很关键。|A tenth at the start matters.', '舵手要记熟每个弯。|Pilots memorise every bend.', '身体保持不动。|Ride still.'],
    quiz: [['四人车最大总重？|Four-man maximum weight?', '630公斤|630 kg', '100公斤|100 kg', '2000公斤|2,000 kg', '含队员。|Including the crew.'], ['起步先赢0.1秒，终点约领先？|0.1 s gained at the start becomes about?', '0.2秒|0.2 s', '0秒|Nothing', '10秒|10 s', 'IBSF 的经验说法。|IBSF’s rule of thumb.'], ['翻车了还能有成绩吗？|Ranked after a crash?', '全员带车过线才算|Only if all finish with the sled', '一定没有|Never', '舵手到就行|Pilot only', '队员不能少。|Everyone must arrive.']],
    calls: [['双人车称重超过上限。|A two-man sled weighs over the limit.', true, '取消资格。|Disqualified.'], ['翻车后全队带着车走过终点。|The crew drags the sled over the line after a crash.', false, '可以计成绩。|They are ranked.'], ['到出发区超过60秒还没启动计时。|Not starting within 60 seconds.', true, '超时。|Out of time.']],
    body: ['国际雪车联合会 IBSF|International Bobsleigh and Skeleton Federation (IBSF)', 'https://www.ibsf.org/en/our-sports/bobsleigh', 'IBSF 项目页：单/双/四人、重量上限、推车起步；2026规则另载60秒出发与翻车过线规定。|IBSF sport page: crews, weight limits, push start; the 2026 rules add the 60 s start and crash-finish rules.', '赛道细节、速度与历史为一般知识。|Track detail, speeds and history are general knowledge.'],
    cmp: [4, null, null, true], wiki: ['Bobsleigh', '雪车'], media: 'bobsleigh track run',
    ctrlName: '过弯路线|Line through the bend', names: ['太低|Low', '理想|Ideal', '太高|High'], results: ['撞壁|Bump', '最快|Fastest', '减速|Slow'],
    view: { at: [0, 0.8, 4], dist: 12, az: 56, el: 20 }, top: { at: [-3, 0, -20], dist: 90 }, ump: [-8, 4, -10], eye: 'a', sound: 'ice', shadow: 24, sky: '#bcdcff',
    things: [{ id: 'sled', pos: [0, 0, 8], face: 180, make: sled('#c92a2a') }],
    players: [P('a', 'r', [0.55, 0, 7.6], { face: 180, helmet: '#c92a2a', suit: '#c92a2a' }), P('b', 'r', [0, 0, 9.8], { face: 180, helmet: '#f8f9fa', suit: '#c92a2a', i: 3 }), OFF('u', [-4.4, 6], 90)],
    venue: function (K, V) {
      snow(K, V, 260);
      var c = []; for (var z = 30; z >= -80; z -= 1.5) c.push([cx(z), 0.0, z]);
      ribbon(K, c, 1.7, '#cfe8fb', 0.012);
      [-1, 1].forEach(function (s) {
        var wall = [], lip = []; c.forEach(function (p) { var bend = p[2] < -20 && p[2] > -60 ? Math.sin((-20 - p[2]) / 40 * PI) : 0, h = 0.55 + bend * (s > 0 ? 1.6 : 0.15); wall.push([p[0] + s * 1.0, h, p[2]]); lip.push([p[0] + s * 1.12, h + 0.04, p[2]]); });
        var pos = [], idx = []; c.forEach(function (p, i) { pos.push(p[0] + s * 0.85, 0.012, p[2], wall[i][0], wall[i][1], wall[i][2]); if (i) { var k = (i - 1) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } });
        var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); K.root.add(new T.Mesh(g, new T.MeshStandardMaterial({ color: '#a9d3f5', roughness: 0.25, metalness: 0.1, side: T.DoubleSide })));
        ribbon(K, lip, 0.25, '#e03131');
      });
      for (var i = 0; i < 40; i++) { var s2 = i % 2 ? 1 : -1, pz = -75 + H.rnd(i + 2) * 105; pine(K, cx(pz) + s2 * (6 + H.rnd(i) * 9), pz, 0, 3 + H.rnd(i + 9) * 3); }
      K.label('推车起步区|Push start', [1.4, 1.4, 8], { to: 0 }); K.label('倾斜弯道|Banked curve', [cx(-40) + 2, 3, -40], { from: 2, to: 2 });
    },
    play: function (v) {
      function ride(t0, t1, z0, z1, high) { var out = [], n = 16; for (var i = 0; i <= n; i++) { var u = i / n, z = z0 + (z1 - z0) * u, bend = z < -20 && z > -60 ? Math.sin((-20 - z) / 40 * PI) : 0; out.push([t0 + (t1 - t0) * u, [cx(z) + bend * high, Math.max(0, bend * high * 0.75), z], { face: 'move', ease: 'linear', rot: [0, 0, bend * high * 0.55] }]); } return out; }
      function seat(sk, dz, y) { return sk.map(function (k) { return [k[0], [k[1][0], k[1][1] + y, k[1][2] + dz], k[2]]; }); }
      var high = [-0.25, 0.5, 1.05][v - 1];
      var R = [{ c: '走线太低：离心力把车甩向外墙，撞一下掉速。|Too low: the sled slides up late and clips the wall.', b: '撞壁掉速 +0.21秒|Bump: +0.21 s', col: '#e8590c' },
        { c: '路线理想：顺着弯壁爬升再平稳滑下！|The ideal line: up the banking and smoothly off it!', b: '最快分段！-0.15秒|Fastest split: −0.15 s', col: '#2f9e44' },
        { c: '走得太高：路程变长，出弯掉速。|Too high: a longer path and a slow exit.', b: '偏高 +0.12秒|High: +0.12 s', col: '#d9480f' }][v - 1];
      var SIT = { base: 'sit', face: 180 };
      var push = [[0.01, [0, 0, 8], { face: 180, rot: [0, 0, 0] }], [1.0, [0, 0, 8]], [4.4, [0, 0, -4], { ease: 'in' }]];
      var ran = { a: [[0.01, [0.55, 0, 7.8], { base: 'ready', face: 180, rot: [0, 0, 0] }], [1.0, null], [4.4, [0.55, 0, -4.2], { ease: 'in' }]], b: [[0.01, [0, 0, 9.85], { base: 'ready', face: 180, rot: [0, 0, 0] }], [1.0, null], [4.4, [0, 0, -2.2], { ease: 'in' }]] };
      var HANDS = { lean: 0.75, head: -0.5, rh: [-0.3, 0.92, 0.55], lh: [0.3, 0.92, 0.55] };
      function full(z0, z1, t1, h) { var s = ride(0.01, t1, z0, z1, h); return { sled: s, a: seat(s, -0.25, -0.06).map(function (k) { k[2] = { base: 'sit', face: 'move', rot: k[2].rot, ease: 'linear' }; return k; }), b: seat(s, 0.55, -0.06).map(function (k) { k[2] = { base: 'sit', face: 'move', rot: k[2].rot, ease: 'linear' }; return k; }) }; }
      var s3 = full(-12, -68, 5.0, high);
      return [
        { d: 4.6, c: '推车起步：两人俯身用力猛推，越跑越快。|The push: bend low and drive the sled, faster and faster.', shot: 0.6, score: [[0, say('第1轮', 'Run 1')]], who: { sled: push, a: ran.a, b: ran.b, u: [[0.01, [-4.4, 6]]] }, act: [[0.2, 'a', 'pose', ps({ y: 0.75, lean: 0.8, rh: [-0.1, 0.8, 0.45], lh: [0.55, 0.9, 0.3] }, 5)], [0.2, 'b', 'pose', ps({ y: 0.75, lean: 0.85, rh: HANDS.rh, lh: HANDS.lh, head: -0.5 }, 5)]], snd: [[1.0, 'beep']], cam: { follow: 'sled', az: 66, el: 16, dist: 9 } },
        { d: 4.4, c: '上车：舵手先跳入，刹车手最后坐稳。|Loading: the pilot hops in first, the brakeman last.', slow: 0.7, shot: 0.8, who: { sled: ride(0.01, 4.0, -4, -20, 0), a: [[0.01, [0.55, 0, -4.2], { base: 'ready', face: 180 }], [1.0, [0.5, 0, -7.8], { ease: 'linear' }], [1.6, [0, 0.45, -9], { base: 'sit', arc: 0.3 }], [4.0, [0, -0.06, -20.25], { ease: 'linear' }]], b: [[0.01, [0, 0, -2.2], { base: 'ready', face: 180 }], [2.0, [0, 0, -10.8], { ease: 'linear' }], [2.7, [0, -0.06, -12.4], { base: 'sit', arc: 0.7 }], [4.0, [0, -0.06, -19.45], { ease: 'linear' }]] }, cam: { follow: 'sled', az: 80, el: 14, dist: 7.5 } },
        { d: 5.4, c: R.c, slow: 0.8, shot: 0.5, who: s3, banner: [[3.6, R.b, R.col]], snd: v === 1 ? [[2.6, 'clack'], [3.6, 'beep']] : [[3.6, v === 2 ? 'cheer' : 'beep']], cam: { follow: 'sled', az: 24, el: 28, dist: 11 } },
        { d: 5, c: '事故示例：翻车了，只有全员带车过线才有成绩。|Crash: they are ranked only if everyone finishes with the sled.', shot: 0.62, who: { sled: [[0.01, [0, 0, -2], { face: 180, rot: [0, 0, 0] }], [1.6, [0.2, 0, -10], { rot: [0, 0, 0], ease: 'linear' }], [2.2, [0.2, 0.35, -13], { rot: [0, 0, 1.57], ease: 'linear' }], [3.8, [0.2, 0.35, -18], { rot: [0, 0, 1.57], ease: 'out' }]], a: [[0.01, [0, -0.06, -1.75], { base: 'sit', face: 180, rot: [0, 0, 0] }], [1.6, [0.2, -0.06, -9.75], { ease: 'linear' }], [2.6, [-0.6, -0.2, -14], { base: 'lie', ease: 'linear' }], [3.8, [-0.6, -0.2, -17]]], b: [[0.01, [0, -0.06, -0.95], { base: 'sit', face: 180, rot: [0, 0, 0] }], [1.6, [0.2, -0.06, -8.95], { ease: 'linear' }], [2.6, [0.5, -0.2, -11], { base: 'lie', ease: 'linear' }], [3.8, [0.5, -0.2, -13]]], u: [[0.01, [-4, -14]]] }, act: [[3.0, 'u', 'armUp', { touch: false }]], banner: [[2.6, '翻车！|Crash!', '#d6336c']], snd: [[2.2, 'thud'], [2.6, 'whistle']], cam: { at: [0, 0.6, -13], az: 56, el: 30, dist: 10 } },
        { d: 4.8, c: '结束：过终点后刹车停下，多轮总时间最短者胜。|The end: brake after the line; lowest total over all runs wins.', shot: 0.75, who: { sled: [[0.01, [0, 0, 16], { face: 180, rot: [0, 0, 0] }], [2.6, [0, 0, 2], { ease: 'out' }]], a: [[0.01, [0, -0.06, 16.25], { base: 'sit', face: 180, rot: [0, 0, 0] }], [2.6, [0, -0.06, 2.25], { ease: 'out' }], [3.4, [1.6, 0, 2], { base: 'stand', face: 90, arc: 0.3 }]], b: [[0.01, [0, -0.06, 17.05], { base: 'sit', face: 180, rot: [0, 0, 0] }], [2.6, [0, -0.06, 3.05], { ease: 'out' }], [3.6, [1.6, 0, 3.6], { base: 'stand', face: 90, arc: 0.3 }]], u: [[0.01, [-4.4, 4]]] }, act: [[4.0, 'a', 'cheer', { touch: false }], [4.1, 'b', 'cheer', { touch: false }]], score: [[0, say('总时间 3:39.86', 'Total 3:39.86')]], banner: [[1.0, '总时间最短者胜|Lowest total wins', '#1668d6', 3]], snd: [[2.8, 'cheer']], cam: { at: [0.6, 0.9, 2.6], az: 70, el: 14, dist: 7 } }
      ];
    }
  });

  /* ---------- skating ---------- */
  function SK(id, team, pos, o) { var m = { face: 180, feet: 'skates', long: true, sleeves: true, base: 'skate' }, k; for (k in o) m[k] = o[k]; return P(id, team, pos, m); }
  function rink(K, V, w, l, draw, sides) { V.ground({ tex: 'concrete', color: '#b9c3d4', size: 120 }); V.field({ w: w, l: l, margin: 0, tex: 'ice', color: '#eaf5ff', y: 0.004, ppm: 16, draw: draw }); V.hall({ w: w + 22, l: l + 14, h: 9 }); V.stands({ w: w + 5, l: l + 5, rows: 4, sides: sides || 'nw' }); }
  function boards(K, w, l, r) { var M = K.m, pts = []; var cxr = w / 2 - r, czr = l / 2 - r; [[cxr, czr, 0], [-cxr, czr, PI / 2], [-cxr, -czr, PI], [cxr, -czr, PI * 1.5]].forEach(function (c) { for (var i = 0; i <= 8; i++) { var a = c[2] + i / 8 * PI / 2; pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); } }); pts.push(pts[0]); for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.01) continue; K.box(len + 0.05, 1.0, 0.12, M.gloss('#f8f9fa'), [(a[0] + b[0]) / 2, 0.5, (a[1] + b[1]) / 2], { r: 0, ry: -Math.atan2(b[1] - a[1], b[0] - a[0]) }); K.rod([a[0], 1.02, a[1]], [b[0], 1.02, b[1]], 0.05, M.gloss('#1d4ed8')); } }

  H.sport({
    id: 'figure-skating', fam: 'snow', region: 'europe', e: '⛸️', n: '花样滑冰|Figure skating',
    what: '在冰上伴着音乐完成跳跃、旋转和舞步。|Jumps, spins and step sequences on ice, set to music.',
    how: ['随音乐滑出开场造型。|Open in a pose as the music starts.', '加速后起跳旋转。|Build speed, take off and rotate.', '单脚稳稳落冰。|Land cleanly on one blade.', '原地高速旋转。|Spin on the spot.', '结束造型。|Hit the final pose.'],
    rules: ['分技术分和节目内容分。|A technical score and program components.', '摔倒要扣分。|Falls are deducted.', '节目有时间要求。|Programs have a set length.', '短节目和自由滑两部分。|A short program and a free skate.'],
    score: '技术分＋内容分－扣分。|Technical elements plus components, minus deductions.',
    fouls: ['摔倒。|A fall.', '超时。|Over time.', '服装或道具违规。|Costume or prop violations.'],
    field: '冰场约30×60米。|A rink of about 30 × 60 m.', equip: '带刀齿的冰刀、比赛服。|Skates with toe picks, costume.',
    squad: '男单、女单、双人滑、冰舞、团体。|Men, women, pairs, ice dance and team.', time: '短节目约2分40秒，自由滑约4分钟。|Short program about 2:40, free skate about 4 minutes.',
    hist: '19世纪在欧美发展；1908年就进入奥运会。|Developed in Europe and America in the 1800s; in the Olympics from 1908.',
    year: 1908, place: ['维也纳, 奥地利|Vienna, Austria', 48.2, 16.37],
    comps: ['冬奥会|Winter Olympics', '世界花样滑冰锦标赛|World Figure Skating Championships', 'ISU 大奖赛|ISU Grand Prix'],
    safety: '初学戴护臀和头盔，学会安全摔倒。|Beginners wear padding and learn to fall safely.',
    tips: ['先学前后滑和刹车。|Learn to glide and stop first.', '眼睛看前方。|Look ahead.', '跳跃先在陆地练。|Drill jumps off the ice.'],
    quiz: [['得分由什么组成？|The score has?', '技术分和内容分|Technical and components', '只看速度|Speed only', '进球数|Goals', '再减扣分。|Less deductions.'], ['冰场大约多大？|Rink size?', '30×60米|30 × 60 m', '10×10米|10 × 10 m', '400米跑道|A 400 m oval', '与冰球场相近。|Similar to hockey.'], ['摔倒会怎样？|A fall?', '扣分|Deduction', '加分|Bonus', '重做|Redo', '继续滑。|Skate on.']],
    calls: [['跳跃落冰后坐在冰上。|Sitting down on a jump landing.', true, '摔倒扣分。|A fall deduction.'], ['单脚向后滑出落冰。|A clean one-foot backward landing.', false, '标准落冰。|A proper landing.'], ['节目明显超过规定时间。|The program runs well over time.', true, '时间扣分。|Time deduction.']],
    body: ['国际滑冰联盟 ISU|International Skating Union (ISU)', 'https://isu.org/figure-skating-rules', 'ISU 规则页的评分说明：技术分、节目内容分、摔倒扣分。|ISU rules page: technical element score, program components, deduction for falls.', '扣分数值、节目时长、冰场尺寸为一般知识。|Deduction values, program length and rink size are general knowledge.'],
    cmp: [1, 60, 30, true], wiki: ['Figure skating', '花样滑冰'], media: 'figure skating jump',
    ctrlName: '旋转收紧|Tuck in the air', names: ['松|Loose', '收紧|Tight', '打开太晚|Late opening'], results: ['周数不足|Short', '完美|Clean', '摔倒|Fall'],
    view: { at: [0, 1, 0], dist: 12, az: 40, el: 16 }, top: { dist: 70 }, ump: [-17, 2.4, 0], eye: 'a', sound: 'ice', hitSound: 'clack', shadow: 14,
    players: [SK('a', 'r', [0, 0, 6], { skirt: '#c92a2a', long: false, hairLong: true }), OFF('u', [-13, 0], 90)],
    venue: function (K, V) { rink(K, V, 30, 60, function (g) { g.circle(0, 0, 4.5, { lw: 0.08, color: '#93c5fd' }); }); boards(K, 30, 60, 8); K.label('冰场 30×60米|Rink 30 × 60 m', [10, 1.6, -10], { to: 0 }); },
    play: function (v) {
      var R = [{ c: '手臂没收紧：转得慢，落冰时周数不足。|Arms loose: too slow a spin, landing short.', b: '周数不足：扣分|Under-rotated', col: '#e8590c', s: say('跳跃 6.20', 'Jump 6.20') },
        { c: '收紧身体快速旋转，单脚稳稳落冰！|Pulled tight, a fast rotation and a clean one-foot landing!', b: '完美落冰！|Clean landing!', col: '#2f9e44', s: say('跳跃 12.40', 'Jump 12.40') },
        { c: '打开太晚：还在旋转就触冰，摔倒了。|Opening late: still spinning at touchdown, a fall.', b: '摔倒 −1.00|Fall −1.00', col: '#d9480f', s: say('跳跃 4.10', 'Jump 4.10') }][v - 1];
      var ARMS = { rh: [-0.8, 1.45, 0], lh: [0.8, 1.45, 0], rf: [-0.14, 0, 0], lf: [0.14, 0, 0] };
      var TIGHT = { rh: [-0.06, 1.3, 0.2], lh: [0.06, 1.3, 0.2], rf: [-0.05, 0.02, 0.05], lf: [0.05, 0.1, -0.02] };
      var LANDP = { y: 0.78, lean: 0.25, rh: [-0.85, 1.35, 0], lh: [0.75, 1.4, 0.2], lf: [0.14, 0.35, -0.7], rf: [-0.08, 0, 0.05] };
      var turns = v === 1 ? 2.6 : 3;
      var jumpKeys = [[0.01, [7, 0, 6], { base: 'skate', face: 'move', rot: [0, 0, 0] }], [1.6, [1, 0, 2], { ease: 'linear' }], [2.0, [-0.2, 0, 1.2], { base: 'stand', ease: 'linear' }], [2.55, [-1.6, 0.75, 0.1], { rot: [0, TAU * turns * 0.55, 0], ease: 'linear' }], [3.1, [-3, 0.02, -1], { rot: [0, TAU * turns, 0], ease: 'linear' }]];
      jumpKeys = jumpKeys.concat(v === 3 ? [[3.6, [-3.9, -0.7, -1.7], { base: 'sit', rot: [-0.4, TAU * turns + 0.6, 0.3] }], [5.0, [-4.4, -0.7, -2.0]]] : [[4.8, [-6.5, 0, -4], { base: 'skate', face: 'move', rot: [0, TAU * turns, 0], ease: 'out' }]]);
      return [
        { d: 4.6, c: '开场滑行：沿弧线加速，舒展手臂。|Opening: gather speed on long curves with open arms.', shot: 0.6, score: [[0, say('短节目', 'Short program')]], who: { a: [[0.01, [6, 0, -4], { base: 'skate', face: 'move', rot: [0, 0, 0] }], [1.4, [6, 0, 3]], [2.8, [1, 0, 7]], [4.4, [-5, 0, 3]]] }, act: [[1.2, 'a', 'pose', ps({ rh: [-0.75, 1.9, 0.1], lh: [0.85, 1.35, -0.1], y: 0.86 }, 1.4)], [3.2, 'a', 'pose', ps({ y: 0.8, lean: 0.55, lf: [0.12, 0.85, -0.85], rf: [-0.1, 0, 0.05], rh: [-0.8, 1.35, 0.1], lh: [0.8, 1.35, 0.1] }, 2)]], mark: [{ pts: [[6, -4], [6, 3], [1, 7], [-5, 3]], color: '#93c5fd' }], cam: { follow: 'a', az: 46, el: 14, dist: 8 } },
        { d: 4.8, c: '旋转：重心定在一点，收手臂越转越快。|Spin: stay on one point and pull the arms in to speed up.', slow: 0.8, shot: 0.6, who: { a: [[0.01, [0, 0, 0], { base: 'stand', face: 40, rot: [0, 0, 0] }], [1.0, null], [4.6, null, { rot: [0, TAU * 7, 0] }]] }, act: [[0.6, 'a', 'pose', ps(ARMS, 1.0)], [2.6, 'a', 'pose', ps(TIGHT, 2)]], cam: { at: [0, 1, 0], az: 30, el: 12, dist: 5.5 } },
        { d: 5.6, c: R.c, slow: 0.55, shot: v === 3 ? 0.68 : 0.46, who: { a: jumpKeys }, act: [[1.9, 'a', 'pose', ps(ARMS, 0.5, false)], [2.6, 'a', 'pose', ps(v === 1 ? { rh: [-0.45, 1.35, 0.25], lh: [0.45, 1.35, 0.25] } : TIGHT, 0.8, false)]].concat(v === 3 ? [] : [[3.4, 'a', 'pose', ps(LANDP, 2.2)]]), banner: [[3.7, R.b, R.col]], score: [[3.7, R.s]], snd: [[2.0, 'swish'], [3.1, v === 3 ? 'thud' : 'clack'], [3.7, v === 2 ? 'cheer' : 'beep']], cam: { at: [-2, 1.2, 0], az: 30, el: 10, dist: 7.5 } },
        { d: 4.8, c: '违规示例：节目超时还在表演，要扣时间分。|Fault: still skating after the time limit costs a deduction.', shot: 0.6, who: { a: [[0.01, [-4, 0, -4], { base: 'skate', face: 'move', rot: [0, 0, 0] }], [2.4, [2, 0, -6]], [4.4, [5, 0, -1]]], u: [[0.01, [-13, 0]]] }, act: [[2.6, 'u', 'armUp', { touch: false }]], banner: [[2.6, '超时扣分|Time deduction', '#d6336c']], snd: [[2.0, 'bell'], [2.6, 'beep']], cam: { follow: 'a', az: 20, el: 18, dist: 9 } },
        { d: 4.8, c: '结束：定格造型，到等分区看成绩。|The end: hold the final pose, then await the scores.', shot: 0.65, who: { a: [[0.01, [0, 0, 0], { base: 'stand', face: 0, rot: [0, 0, 0] }]] }, act: [[1.0, 'a', 'pose', ps({ y: 0.55, lean: -0.2, rh: [-0.75, 2.0, -0.1], lh: [0.55, 1.5, 0.45], lf: [0.14, 0.05, -0.65], rf: [-0.14, 0, 0.3] }, 3.6)]], score: [[0, say('总分 218.45', 'Total 218.45')]], banner: [[2.0, '短节目＋自由滑总分最高者胜|Best short + free total wins', '#1668d6', 3]], snd: [[2.0, 'cheer']], cam: { at: [0, 0.9, 0], az: 10, el: 12, dist: 6 } }
      ];
    }
  });

  /* oval path: s metres anticlockwise along a track with straights L and bend radius R */
  function oval(s, L, R) { var C = 2 * L + TAU * R; s = ((s % C) + C) % C; if (s < L) return [R, L / 2 - s, 0]; s -= L; if (s < PI * R) { var a = s / R; return [R * Math.cos(a), -L / 2 - R * Math.sin(a), 1]; } s -= PI * R; if (s < L) return [-R, -L / 2 + s, 0]; s -= L; var b = s / R; return [-R * Math.cos(b), L / 2 + R * Math.sin(b), 1]; }
  function lap(s0, s1, t0, t1, L, R, lean) { var n = Math.max(6, Math.ceil(Math.abs(s1 - s0) / 1.2)), out = []; for (var i = 0; i <= n; i++) { var u = i / n, s = s0 + (s1 - s0) * u, rr = typeof R === 'function' ? R(u, s) : R, p = oval(s, L, rr); out.push([i ? t0 + (t1 - t0) * u : t0, [p[0], 0, p[1]], { face: 'move', ease: 'linear', rot: [0, 0, p[2] ? -lean : 0] }]); } return out; }

  var SL = 112, SRi = 27, SRo = 31;
  H.sport({
    id: 'speed-skating', fam: 'snow', region: 'europe', e: '🏁', n: '速度滑冰|Speed skating',
    what: '在400米椭圆冰道上两人一组比速度。|Skaters race in pairs against the clock on a 400 m ice oval.',
    how: ['两人分别在内外道起跑。|A pair starts, one in each lane.', '低姿蹬冰、摆臂加速。|Stay low and push sideways.', '弯道交叉步。|Cross over in the bends.', '换道直道上内外道交换。|Swap lanes on the crossing straight.', '冰刀先到终点。|Get your blade over the line first.'],
    rules: ['标准冰道400米。|The standard track is 400 m.', '每圈在换道直道交换内外道。|Change lanes each lap on the crossing straight.', '从内道换出的人不能妨碍从外道换入的人。|Moving out from the inner lane, you must not hinder the skater coming in.', '第一次抢跑警告，再犯取消资格。|One false start is warned; the next disqualifies.'],
    score: '按用时排名。|Ranked by time.',
    fouls: ['换道时阻挡对方。|Obstructing at the crossing.', '抢跑两次。|A second false start.', '没有换道。|Failing to change lanes.'],
    field: '400米双车道椭圆冰场。|A 400 m two-lane oval.', equip: '长冰刀（有脱跟的 klapskate）、连体服。|Long blades, often klapskates, and a skinsuit.',
    squad: '个人、团体追逐、集体出发。|Individual, team pursuit and mass start.', time: '500米约35秒，10000米约13分钟。|About 35 s for 500 m, 13 minutes for 10,000 m.',
    hist: '荷兰人很早就在运河上滑冰竞速；1924年进冬奥会。|The Dutch raced on frozen canals; Olympic since 1924.',
    year: 1924, place: ['弗里斯兰, 荷兰|Friesland, Netherlands', 53.2, 5.8],
    comps: ['冬奥会|Winter Olympics', 'ISU 世界锦标赛|ISU World Championships', 'ISU 世界杯|ISU World Cup'],
    safety: '冰刀锋利，戴手套和护踝；不要在野外薄冰上滑。|Blades are sharp: wear gloves; never skate on thin ice.',
    tips: ['膝盖弯、背放平。|Bend the knees, flatten the back.', '蹬冰向侧面。|Push out to the side.', '弯道身体向内倾。|Lean into the bends.'],
    quiz: [['标准冰道一圈？|Length of the standard oval?', '400米|400 m', '111米|111 m', '1公里|1 km', '短道是111米左右。|Short track is about 111 m.'], ['每圈要做什么？|Each lap skaters?', '换道|Change lanes', '换冰鞋|Change skates', '停一下|Stop', '保证两人路程相同。|So both cover the same distance.'], ['第二次抢跑？|A second false start?', '取消资格|Disqualified', '加1秒|One second added', '没事|Nothing', '第一次是警告。|The first is a warning.']],
    calls: [['换道时内道选手硬挤，挡住外道换入者。|The inner skater blocks the one crossing in.', true, '阻挡，取消资格。|Obstruction: disqualified.'], ['弯道里双脚交叉蹬冰。|Crossovers through the bend.', false, '正确技术。|Normal technique.'], ['发令枪前第二次移动。|Moving before the gun a second time.', true, '取消资格。|Disqualified.']],
    body: ['国际滑冰联盟 ISU 速度滑冰竞赛规则（2026）|ISU Speed Skating Sports Rules (2026)', 'https://isudam.blob.core.windows.net/isudamcontainer/2026-Speed-Skating-Sports-Rules-20260514-FINAL-as-of-1-June-2026-1780065543-5014.pdf', '400米赛道、距离项目、换道直道与换道避让、抢跑处罚。|400 m track, distances, changing lanes at the crossing straight, false starts.', '用时、装备和历史为一般知识。|Times, equipment and history are general knowledge.'],
    cmp: [1, 180, 70, true], wiki: ['Speed skating', '速度滑冰'], media: 'speed skating oval race',
    ctrlName: '弯道技术|Cornering', names: ['直立|Upright', '压低倾斜|Low lean', '过度倾斜|Too far'], results: ['第2名|2nd', '第1名|1st', '滑倒|Slip'],
    view: { at: [27, 1, 20], dist: 16, az: -40, el: 20 }, top: { at: [0, 0, 0], dist: 260 }, ump: [20, 3, 0], eye: 'a', sound: 'ice', shadow: 24,
    players: [SK('a', 'r', [27, 0, 40], { suit: '#c92a2a', cap: '#c92a2a' }), SK('b', 'b', [31, 0, 36], { suit: '#1c7ed6', cap: '#1c7ed6', i: 3 }), OFF('u', [22, 0], 90)],
    venue: function (K, V) {
      V.ground({ tex: 'concrete', color: '#b9c3d4', size: 420 });
      V.field({ w: 76, l: 190, margin: 0, tex: 'ice', color: '#eaf5ff', y: 0.004, ppm: 8, draw: function (g) {
        [25, 29, 33].forEach(function (r, n) { var last = null; for (var i = 0; i <= 160; i++) { var p = oval(i / 160 * (2 * SL + TAU * r), SL, r); if (last) g.line(last[0], last[1], p[0], p[1], 0.18, n === 1 ? '#1d4ed8' : '#64748b'); last = p; } });
        g.line(25, -4, 33, -4, 0.35, '#e03131'); g.line(-33, 0, -25, 0, 0.35, '#e03131');
      } });
      var M = K.m;
      for (var z = -54; z <= 54; z += 4) { K.ball(0.12, M.gloss('#f8f9fa'), [29, 0.1, z]); K.ball(0.12, M.gloss('#f8f9fa'), [-29, 0.1, z]); }
      V.stands({ w: 74, l: 186, rows: 5, sides: 'w' });
      K.label('换道直道|Crossing straight', [-29, 2.4, 0], { from: 2, to: 2 }); K.label('终点|Finish', [29, 2.4, -4], {});
    },
    play: function (v) {
      var L = SL;
      function s(z) { return L / 2 - z; }
      var R = [{ c: '过弯身体太直：被离心力甩向外侧，速度慢。|Too upright: drifting wide in the bend and losing speed.', b: '第 2 名|2nd', col: '#e8590c', lean: 0.12, ra: 28.5, ea: 2.0 },
        { c: '压低向内倾、连续交叉步：切弯超过对手！|Low, leaning in with crossovers: a tight bend and past the rival!', b: '第 1 名 34.62|1st in 34.62', col: '#2f9e44', lean: 0.42, ra: 27, ea: 2.6 },
        { c: '倾斜过度：冰刀打滑摔出赛道。|Too much lean: the blade slips out.', b: '滑倒|Slip and fall', col: '#d9480f', lean: 0.75, ra: 27, ea: 2.0 }][v - 1];
      var home = s(40);
      var st = { a: [[0.01, [27, 0, 40], { base: 'ready', face: 180, rot: [0, 0, 0] }]], b: [[0.01, [31, 0, 36], { base: 'ready', face: 180, rot: [0, 0, 0] }]] };
      var bendA = lap(s(-40), s(-40) + PI * 27 + 16, 0.01, 4.6, L, R.ra, R.lean), bendB = lap(s(-42), s(-42) + PI * 29 + (v === 2 ? 4 : 18), 0.01, 4.6, L, SRo, 0.25);
      if (v === 3) { var cut = lap(s(-40), s(-40) + PI * 27 * 0.5, 0.01, 2.6, L, 27, R.lean); var e = cut[cut.length - 1][1]; bendA = cut.concat([[3.4, [e[0] + 3, -0.55, e[2] - 4], { base: 'lie', rot: [0, 0, -0.3] }], [4.6, [e[0] + 5, -0.55, e[2] - 7]]]); }
      return [
        { d: 4.6, c: '起跑：内外道两人蹲好，枪响后小步快蹬。|Start: one in each lane; short quick strokes on the gun.', shot: 0.65, score: [[0, say('500米', '500 m')]], who: { a: [[0.01, [27, 0, 40], { base: 'ready', face: 180, rot: [0, 0, 0] }], [1.0, null], [1.05, null, { base: 'skate' }], [4.4, [27, 0, 16], { ease: 'in' }]], b: [[0.01, [31, 0, 36], { base: 'ready', face: 180 }], [1.0, null], [1.05, null, { base: 'skate' }], [4.4, [31, 0, 13], { ease: 'in' }]] }, snd: [[1.0, 'gun']], cam: { follow: 'a', az: -54, el: 14, dist: 9 } },
        { d: 4.6, c: '直道滑行：身体压低，向侧后方蹬冰，摆臂。|Straights: stay low, push to the side and swing the arms.', slow: 0.7, shot: 0.5, who: { a: [[0.01, [27, 0, 16], { base: 'skate', face: 180, rot: [0, 0, 0] }], [4.4, [27, 0, -30], { ease: 'linear' }]], b: [[0.01, [31, 0, 14], { base: 'skate', face: 180 }], [4.4, [31, 0, -31], { ease: 'linear' }]] }, cam: { follow: 'a', az: -82, el: 8, dist: 7 } },
        { d: 5.6, c: R.c, shot: 0.55, who: { a: bendA, b: bendB }, banner: [[3.8, R.b, R.col]], snd: [[3.4, v === 3 ? 'thud' : v === 2 ? 'cheer' : 'beep']], cam: { follow: 'a', az: 10, el: 24, dist: 9.5 } },
        { d: 5, c: '换道犯规示例：内道换出时挡住了外道换入的对手。|Crossing foul: moving out, the inner skater blocks the one coming in.', shot: 0.55, who: { a: [[0.01, [-27, 0, -30], { base: 'skate', face: 0, rot: [0, 0, 0] }], [2.2, [-29.6, 0, 0], { ease: 'linear' }], [4.6, [-31, 0, 28], { ease: 'linear' }]], b: [[0.01, [-31, 0, -28], { base: 'skate', face: 0 }], [2.2, [-30.4, 0, 0.5], { ease: 'linear' }], [2.9, [-32.2, 0, 4], { ease: 'linear' }], [4.6, [-29, 0, 18]]], u: [[0.01, [-22, 2], { face: -90 }]] }, ring: [[2.2, [-30, 0.3], '#ff3b30', 2]], act: [[2.8, 'u', 'armUp', { touch: false }]], banner: [[2.6, '换道阻挡：犯规|Obstruction at the crossing', '#d6336c']], snd: [[2.6, 'whistle']], cam: { at: [-30, 0.8, 1], az: 62, el: 26, dist: 14 } },
        { d: 4.8, c: '结束：冰刀过线计时停止，按成绩排名。|The end: the blade crosses, the clock stops, times decide.', shot: 0.6, who: { a: [[0.01, [27, 0, 14], { base: 'skate', face: 180, rot: [0, 0, 0] }], [1.6, [27, 0, -4], { ease: 'linear' }], [4.6, [26, 0, -30], { ease: 'out' }]], b: [[0.01, [31, 0, 19], { base: 'skate', face: 180 }], [2.0, [31, 0, -4], { ease: 'linear' }], [4.6, [31, 0, -25], { ease: 'out' }]], u: [[0.01, [22, 0], { face: 90 }]] }, act: [[3.0, 'a', 'cheer', { touch: false }]], score: [[0, say('红 34.62 · 蓝 34.90', 'Red 34.62 · Blue 34.90')]], banner: [[1.8, '红方胜|Red wins', '#1668d6', 3]], snd: [[1.8, 'cheer']], cam: { follow: 'a', az: -30, el: 14, dist: 10 } }
      ];
    }
  });

  var ST_L = 28.85, ST_R = 8.5;
  H.sport({
    id: 'short-track', fam: 'snow', region: 'americas', e: '🌀', n: '短道速滑|Short track speed skating',
    what: '多名选手在约111米的小冰道上直接对抗，先过线者胜。|A pack races round a tight oval of about 111 m; first over the line wins.',
    how: ['几人并排起跑。|A small group lines up together.', '抢占内道位置。|Fight for the inside position.', '弯道手扶冰面。|Touch the ice with the hand in bends.', '找空当超越。|Pick a gap and pass.', '冰刀先过终点。|First blade across wins.'],
    rules: ['500米4.5圈，1000米9圈，1500米13.5圈。|500 m is 4.5 laps, 1000 m is 9, 1500 m is 13.5.', '不能切线阻挡或推人。|No cutting off, pushing or arm blocks.', '犯规者取消成绩，被害者可能晋级。|Offenders are penalised; the victim may be advanced.', '危险动作吃黄牌或红牌。|Dangerous play earns yellow or red cards.'],
    score: '按过线顺序，不比时间。|Decided by finishing order, not time.',
    fouls: ['阻挡、切线。|Impeding or cutting in.', '推人、手臂拦挡。|Pushing or arm blocking.', '抢跑。|False start.'],
    field: '在30×60米冰场内的约111米跑道。|A track of about 111 m inside a 30 × 60 m rink.', equip: '弯刀冰鞋、头盔、防切服、护颈。|Curved blades, helmet, cut-resistant suit and neck guard.',
    squad: '个人与接力（含混合接力）。|Individual and relays, including mixed.', time: '500米约40秒。|About 40 s for 500 m.',
    hist: '20世纪初在北美室内冰场兴起；1992年进冬奥会。|Grew up on North American indoor rinks; Olympic since 1992.',
    year: 1992, place: ['加拿大与美国|Canada and the United States', 46.8, -71.2],
    comps: ['冬奥会|Winter Olympics', 'ISU 世界短道锦标赛|World Short Track Championships', 'ISU 世界巡回赛|ISU World Tour'],
    safety: '碰撞和冰刀很危险：全套护具、场边厚软垫。|Collisions and blades are dangerous: full kit and thick crash mats.',
    tips: ['先学弯道交叉步。|Master crossovers first.', '保持低重心。|Stay low.', '超越要看准空当。|Pass only into a real gap.'],
    quiz: [['500米要滑几圈？|Laps in 500 m?', '4.5圈|4.5', '2圈|2', '50圈|50', '每圈约111米。|About 111 m a lap.'], ['胜负看什么？|What decides it?', '过线顺序|Finishing order', '最快单圈|Fastest lap', '裁判打分|Judges’ marks', '冰刀先过线。|First blade over.'], ['两张黄牌等于？|Two yellow cards mean?', '红牌|A red card', '加时|Extra time', '晋级|Advancement', '被取消整个赛事资格。|Out of the whole event.']],
    calls: [['超越时突然切到对手前面，让对方失去平衡。|A sharp cut across a rival while passing.', true, '阻挡。|Impeding.'], ['弯道里手扶冰面保持平衡。|A hand on the ice in the bend.', false, '正常技术。|Normal.'], ['用手臂拦住超车的人。|An arm stuck out to stop a pass.', true, '手臂阻挡。|Arm block.']],
    body: ['国际滑冰联盟 ISU（isu-skating.com 规则说明）|ISU, short track rules explainer on isu-skating.com', 'https://isu-skating.com/en/news/short-track-rules-regulations-and-disqualifications/', '圈数、阻挡与接触犯规、黄牌红牌、抢跑、冰刀先到为胜。|Lap counts, impeding and contact, yellow and red cards, false starts, first blade wins.', '正式规则书未打开；赛道长度、装备和历史为一般知识。|The formal rulebook was not opened; track length, kit and history are general knowledge.'],
    cmp: [4, 60, 30, true], wiki: ['Short track speed skating', '短道速滑'], media: 'short track speed skating race',
    ctrlName: '超越时机|Passing', names: ['外道绕|Wide outside', '内道穿越|Inside gap', '强行挤入|Forced'], results: ['第2名|2nd', '第1名|1st', '犯规|Penalty'],
    view: { at: [0, 0.8, 0], dist: 24, az: 36, el: 30 }, top: { dist: 66 }, ump: [-13, 3, 6], eye: 'a', sound: 'ice', hitSound: 'clack', shadow: 20,
    players: [SK('a', 'r', [8.5, 0, 10], { suit: '#c92a2a', helmet: '#c92a2a' }), SK('b', 'b', [8.5, 0, 7.6], { suit: '#1c7ed6', helmet: '#1c7ed6', i: 3 }), SK('c', 'r', [8.5, 0, 12.4], { suit: '#f59f00', helmet: '#f59f00', i: 5 }), SK('d', 'b', [8.5, 0, 14.8], { suit: '#2f9e44', helmet: '#2f9e44', i: 7 }), OFF('u', [0, 0], 90)],
    venue: function (K, V) {
      rink(K, V, 30, 60, function (g) { g.line(6, 4, 11, 4, 0.14, '#e03131'); g.line(-11, -4, -6, -4, 0.14, '#1d4ed8'); });
      boards(K, 30, 60, 8);
      var M = K.m; for (var i = 0; i < 44; i++) { var p = oval(i / 44 * (2 * ST_L + TAU * ST_R), ST_L, ST_R - 0.5); K.cyl(0.05, 0.11, 0.09, M.gloss('#111827'), [p[0], 0.045, p[1]]); }
      [-14.2, 14.2].forEach(function (x) { K.box(0.5, 0.9, 40, M.matte('#2563eb'), [x, 0.45, 0], { r: 0.2 }); });
      K.label('一圈约111米|About 111 m a lap', [0, 1.6, -17], { to: 0 });
    },
    play: function (v) {
      var L = ST_L, C = 2 * L + TAU * ST_R;
      function s(z) { return L / 2 - z; }
      function skater(s0, d, T1, rf) { return lap(s0, s0 + d, 0.01, T1, L, rf || ST_R, 0.42); }
      var R = [{ c: '从外道绕：路程更长，只能跟在第二。|Around the outside: a longer way, stuck in second.', b: '第 2 名|2nd', col: '#e8590c' },
        { c: '看准内道空当，贴着标记穿过去！|Spotting the gap, slipping through on the inside!', b: '超越成功：第 1！|Passed: first!', col: '#2f9e44' },
        { c: '硬挤内道撞倒对手：阻挡犯规。|Forcing in and clipping the leader: impeding.', b: '犯规：取消成绩|Penalty', col: '#d9480f' }][v - 1];
      var s0 = s(0);
      var aPass = v === 1 ? skater(s0 - 2.4, 36, 5.0, function (u) { return ST_R + Math.sin(Math.min(1, u * 1.3) * PI) * 1.8; }) : skater(s0 - 2.4, v === 2 ? 44 : 30, 5.0, function (u) { return ST_R - Math.sin(u * PI) * (v === 2 ? 1.2 : 1.0); });
      var bLead = v === 3 ? skater(s0, 18, 2.9).concat([[3.8, [-9.5, -0.55, -17], { base: 'lie', rot: [0, 0.8, -0.3] }], [5.0, [-12, -0.55, -19]]]) : skater(s0, 38, 5.0);
      return [
        { d: 4.6, c: '起跑：一声枪响，几人争抢内道。|Start: the gun goes and everyone fights for the inside.', shot: 0.6, score: [[0, say('500米 半决赛', '500 m semi-final')]], who: { a: skater(s(8), 20, 4.4), b: skater(s(5.6), 21, 4.4), c: skater(s(10.4), 19, 4.4), d: skater(s(12.8), 18, 4.4), u: [[0.01, [0, 0]]] }, snd: [[0.1, 'gun']], cam: { follow: 'a', az: 30, el: 30, dist: 13 } },
        { d: 5, c: '弯道：身体深深内倾，左手轻触冰面。|The bend: lean deep and brush the ice with a hand.', slow: 0.6, shot: 0.5, who: { a: skater(s(-14), 27, 4.8), b: skater(s(-16.4), 27, 4.8), c: skater(s(-11.6), 26, 4.8), d: skater(s(-9.2), 26, 4.8) }, act: [[0.3, 'a', 'pose', ps({ y: 0.55, lean: 0.75, head: -0.6, lh: [0.55, 0.15, 0.25], rh: [-0.35, 0.9, -0.4], rf: [-0.3, 0, -0.1], lf: [0.12, 0, 0.1] }, 5)], [0.3, 'b', 'pose', ps({ y: 0.55, lean: 0.75, head: -0.6, lh: [0.55, 0.15, 0.25], rh: [-0.35, 0.9, -0.4] }, 5)]], cam: { follow: 'a', az: 10, el: 22, dist: 8 } },
        { d: 5.4, c: R.c, slow: 0.7, shot: 0.55, who: { a: aPass, b: bLead, c: skater(s0 - 6, 34, 5.0), d: skater(s0 - 9, 34, 5.0), u: [[0.01, [0, 0]]] }, act: v === 3 ? [[3.6, 'u', 'armUp', { touch: false }]] : [], banner: [[4.0, R.b, R.col]], snd: [[v === 3 ? 2.9 : 4.0, v === 3 ? 'thud' : v === 2 ? 'cheer' : 'beep'], [4.0, v === 3 ? 'whistle' : 'beep']], cam: { follow: 'a', az: 24, el: 34, dist: 11 } },
        { d: 4.8, c: '犯规示例：伸手臂拦住想超车的对手。|Foul: throwing out an arm to stop a pass.', shot: 0.5, who: { b: skater(s(12), 24, 4.6), a: skater(s(14), 25, 4.6, function () { return ST_R + 1.2; }), c: skater(s(18), 20, 4.6), d: skater(s(21), 20, 4.6), u: [[0.01, [0, 0]]] }, act: [[2.2, 'b', 'pose', ps({ rh: [-0.95, 1.35, -0.1], lean: 0.35, y: 0.7 }, 2.2)], [3.2, 'u', 'armUp', { touch: false }]], banner: [[2.4, '手臂阻挡|Arm block: penalty', '#d6336c']], snd: [[2.4, 'whistle']], cam: { follow: 'b', az: 4, el: 34, dist: 9 } },
        { d: 4.8, c: '结束：伸出冰刀冲线，按名次决定晋级。|The end: kick the blade forward; order decides who goes through.', shot: 0.55, who: { a: skater(s(4) - 14, 30, 4.6), b: skater(s(4) - 17, 30, 4.6), c: skater(s(4) - 19, 29, 4.6), d: skater(s(4) - 21, 28, 4.6), u: [[0.01, [0, 0]]] }, act: [[2.4, 'a', 'pose', ps({ y: 0.6, lean: 0.1, lf: [0.14, 0.08, 0.8], rf: [-0.14, 0, -0.3], rh: [-0.6, 1.2, -0.3], lh: [0.6, 1.2, -0.3] }, 0.9, false)], [4.0, 'a', 'cheer', { touch: false }]], banner: [[2.6, '红方第一过线|Red crosses first', '#1668d6', 3]], snd: [[2.6, 'cheer']], cam: { follow: 'a', az: 50, el: 20, dist: 11 } }
      ];
    }
  });

  /* ---------- ice hockey ---------- */
  function IH(id, team, x, z, o) { var m = { face: 'ball', feet: 'skates', long: true, sleeves: true, helmet: team === 'r' ? '#c92a2a' : '#1c7ed6', base: 'ready', eq: { type: 'icehockey' } }, k; for (k in o) m[k] = o[k]; return P(id, team, [x, 0, z], m); }
  var HK = { a: [0, -12], a2: [-7, -15], a3: [7, -14], b: [-1, -17], b2: [3, -19], g: [0, -25.4], k: [0, 25.4], a4: [-3, -2] };
  function hk(o) { var w = {}, k; for (k in HK) w[k] = [[0.01, [HK[k][0], 0, HK[k][1]], {}]]; for (k in o) w[k] = o[k]; return w; }
  H.sport({
    id: 'ice-hockey', fam: 'snow', region: 'americas', e: '🏒', n: '冰球|Ice hockey',
    what: '两队在冰上用球杆争夺橡胶冰球射门。|Two teams on skates use sticks to drive a rubber puck into the net.',
    how: ['裁判在中圈争球开赛。|A face-off starts play.', '带球滑行、传球。|Skate, stickhandle and pass.', '进攻区射门。|Shoot in the attacking zone.', '守门员扑挡。|The goaltender stops shots.', '进球多者胜。|Most goals wins.'],
    rules: ['场上每队6人（含守门员）。|Six players each including the goalie.', '打3节，每节20分钟。|Three periods of 20 minutes.', '进攻队员不能先于冰球进入进攻区（越位）。|Offside: no attacker may enter the zone before the puck.', '小罚下场2分钟。|A minor penalty is two minutes.', '可随时换人。|Players change on the fly.'],
    score: '冰球整个越过门线得1分。|A goal counts when the whole puck crosses the line.',
    fouls: ['绊人。|Tripping.', '高杆。|High-sticking.', '从背后冲撞。|Checking from behind.'],
    field: '国际冰场约60×26到30米。|An international rink is about 60 × 26–30 m.', equip: '球杆、冰球、头盔、全套护具。|Stick, puck, helmet and full padding.',
    squad: '守门员1、后卫2、前锋3。|One goalie, two defenders, three forwards.', time: '3节×20分钟净时间。|Three 20-minute periods of play.',
    hist: '现代冰球在19世纪的加拿大成形；首场公开室内比赛1875年在蒙特利尔。|The modern game formed in 19th-century Canada; the first organised indoor game was in Montreal in 1875.',
    year: 1875, place: ['蒙特利尔, 加拿大|Montreal, Canada', 45.5, -73.57],
    comps: ['冬奥会|Winter Olympics', 'IIHF 世界锦标赛|IIHF World Championship', 'NHL 斯坦利杯|NHL Stanley Cup'],
    safety: '必须全套护具；青少年限制身体冲撞。|Full protective kit is a must; checking is limited for juniors.',
    tips: ['先学滑冰再拿杆。|Learn to skate first.', '抬头带球。|Keep your head up.', '杆刃贴冰。|Keep the blade on the ice.'],
    quiz: [['场上每队几人？|Players per side on the ice?', '6|6', '11|11', '4|4', '含守门员。|Including the goalie.'], ['小罚时间？|A minor penalty lasts?', '2分钟|2 minutes', '10秒|10 seconds', '一节|A period', '少一人作战。|The team plays short.'], ['一场几节？|Periods in a game?', '3|3', '2|2', '4|4', '每节20分钟。|Twenty minutes each.']],
    calls: [['用球杆勾倒对手。|A player hooks the stick round an opponent’s legs.', true, '绊人。|Tripping.'], ['冰球先进区，进攻队员随后进入。|The puck enters the zone first, then the attacker.', false, '不越位。|Onside.'], ['球杆举过肩击中对手。|A stick above the shoulders hits a player.', true, '高杆。|High-sticking.']],
    body: ['USA Hockey 官方规则网站（IIHF 成员）|USA Hockey officiating rulebook site (an IIHF member)', 'https://www.usahockeyrulebook.com/page/7783/casebook-rule-630-offside', '只打开到规则网站页面，没有读到具体条文。|Only the rulebook site page could be opened; no rule text was read.', '本页所有冰球规则与尺寸都是一般知识，未经核对（IIHF 网站拒绝自动访问）。|Every ice hockey rule and size here is unchecked general knowledge (the IIHF site refused automated access).'],
    cmp: [6, 60, 26, true], wiki: ['Ice hockey', '冰球'], media: 'ice hockey game shot',
    ctrlName: '射门高度|Shot height', names: ['贴冰正面|Low, at goalie', '上角|Top corner', '太高|Too high'], results: ['扑出|Saved', '进球|Goal', '打飞|Over'],
    view: { at: [0, 0.6, -16], dist: 17, az: 34, el: 24 }, top: { dist: 70 }, ump: [-14, 2.6, -14], eye: 'a', sound: 'ice', hitSound: 'clack', shadow: 22,
    ball: { type: 'puck', flat: true, scale: 2, trail: 0.06 },
    players: [IH('a', 'r', 0, -12), IH('a2', 'r', -7, -15), IH('a3', 'r', 7, -14), IH('a4', 'r', -3, -2), IH('b', 'b', -1, -17, { i: 3 }), IH('b2', 'b', 3, -19, { i: 5 }), IH('g', 'b', 0, -25.4, { i: 2, scale: 1.08 }), IH('k', 'r', 0, 25.4, { i: 6 }), OFF('u', [9, -8], -90, { feet: 'skates', shirt: '#f8f9fa' })],
    venue: function (K, V) {
      rink(K, V, 28, 60, function (g) {
        g.line(-14, 0, 14, 0, 0.3, '#e03131'); [-7.6, 7.6].forEach(function (z) { g.line(-14, z, 14, z, 0.3, '#1d4ed8'); });
        [-26, 26].forEach(function (z) { g.line(-13, z, 13, z, 0.06, '#e03131'); g.arc(0, z, 1.8, z < 0 ? 0 : PI, z < 0 ? PI : TAU, { lw: 0.08, color: '#e03131', fill: '#bfe0ff' }); });
        g.circle(0, 0, 4.5, { lw: 0.08, color: '#1d4ed8' }); [[-7, -20], [7, -20], [-7, 20], [7, 20]].forEach(function (p) { g.circle(p[0], p[1], 4.5, { lw: 0.08, color: '#e03131' }); g.spot(p[0], p[1], 0.3, '#e03131'); });
      });
      boards(K, 28, 60, 8.5);
      V.goal({ w: 1.83, h: 1.22, d: 1.0, z: -26, dir: -1, color: '#e03131', r: 0.04 }); V.goal({ w: 1.83, h: 1.22, d: 1.0, z: 26, dir: 1, color: '#e03131', r: 0.04 });
      K.label('蓝线（越位线）|Blue line (offside)', [11, 0.4, -7.6], { to: 0 }); K.label('球门 1.83×1.22米|Goal 1.83 × 1.22 m', [0, 2, -26], { from: 2, to: 2 });
    },
    play: function (v) {
      var tgt = [[-0.1, 0.25, -25.2], [0.72, 1.0, -26.5], [0.4, 2.4, -28]][v - 1];
      var R = [{ c: '贴冰正面射门：守门员用护腿挡出。|Low and central: the goalie kicks it away.', b: '扑出|Saved', col: '#e8590c', s: sc(1, 1) },
        { c: '射向上角：越过手套直挂网窝！|Top corner, over the glove and in!', b: '进球 GOAL!|Goal!', col: '#2f9e44', s: sc(2, 1) },
        { c: '打得太高：飞过球门打在挡板玻璃上。|Too high: over the net and off the boards.', b: '打飞|Over the net', col: '#d9480f', s: sc(1, 1) }][v - 1];
      return [
        { d: 4.8, c: '进攻：冰球先过蓝线，队友随后进入进攻区。|Attack: the puck crosses the blue line first, then the forwards.', shot: 0.5, score: [[0, sc(1, 1)]], who: hk({ a4: [[0.01, [-3, 0, -2]], [1.6, [-4, 0, -7]], [4.6, [-4, 0, -10]]], a2: [[0.01, [-9, 0, -5]], [3.0, [-7, 0, -14]]], a: [[0.01, [2, 0, -5]], [3.0, [0, 0, -12]]], a3: [[0.01, [9, 0, -5]], [3.0, [7, 0, -14]]] }), ball: [[0.01, [-3, 0.05, -3]], [1.6, [-4, 0.05, -8]], [3.0, [-6.6, 0.05, -14.6], {}]], act: [[1.6, 'a4', 'stick'], [3.0, 'a2', 'stick']], cam: { at: [-2, 0.6, -9], az: 32, el: 28, dist: 18 } },
        { d: 4.4, c: '传切：边路传到中路，射手滑到门前。|Cross-ice passing sets up the shooter in the slot.', shot: 0.6, who: hk({ a: [[0.01, [0, 0, -12]], [3.6, [0, 0, -17]]] }), ball: [[0.01, [-6.6, 0.05, -14.6]], [1.0, [-6.6, 0.05, -14.6]], [2.0, [6.6, 0.05, -14.4]], [2.6, [6.6, 0.05, -14.4]], [3.7, [-0.4, 0.05, -17.2]]], act: [[1.0, 'a2', 'stick'], [2.0, 'a3', 'stick'], [2.6, 'a3', 'stick'], [3.7, 'a', 'stick']], cam: { at: [0, 0.6, -17], az: 30, el: 28, dist: 15 } },
        { d: 5, c: R.c, slow: 0.6, shot: 0.62, who: hk({ a: [[0.01, [0, 0, -16.6]], [1.6, [0, 0, -17.6]]], g: v === 2 ? [[0.01, [0, 0, -25.4]], [2.2, [-0.5, 0, -25.4]]] : [[0.01, [0, 0, -25.4]]], b: [[0.01, [-2.4, 0, -19]]], b2: [[0.01, [3.4, 0, -20]]] }), ball: [[0.01, [-0.4, 0.05, -18]], [1.6, [-0.4, 0.05, -18]], [2.5, tgt, { h: v === 1 ? 0 : 0.3 }], [3.6, v === 1 ? [3, 0.05, -22] : v === 2 ? [0.7, 0.05, -26.6] : [2.5, 0.05, -29]]], act: [[1.6, 'a', 'stick'], [2.5, 'g', v === 1 ? 'kick' : 'block', { touch: false }]].concat(v === 2 ? [[3.4, 'a', 'cheer', { touch: false }]] : []), banner: [[2.7, R.b, R.col]], score: [[2.7, R.s]], snd: [[1.6, 'clack'], [2.6, v === 2 ? 'cheer' : 'thud']], cam: { at: [0, 0.8, -21.5], az: 28, el: 18, dist: 11 } },
        { d: 4.8, c: '犯规示例：伸杆绊倒带球的对手，罚下2分钟。|Foul: tripping the puck carrier with the stick earns two minutes.', shot: 0.55, who: hk({ a: [[0.01, [3, 0, -8]], [1.8, [1, 0, -14], { ease: 'linear' }], [2.6, [0.4, -0.6, -16], { base: 'lie', rot: [0.3, 0, 0.4] }], [4.6, [0.2, -0.6, -16.8]]], b: [[0.01, [-1, 0, -15]], [1.8, [0, 0, -14.6]]], u: [[0.01, [6, 0, -12], { face: -90 }]] }), ball: [[0.01, [3, 0.05, -9]], [1.8, [1, 0.05, -15.2]], [3.4, [-3, 0.05, -18]]], act: [[1.8, 'b', 'stick', { touch: false }], [2.8, 'u', 'armUp', { touch: false }]], ring: [[2.0, [0.5, -15], '#ff3b30', 1.2]], banner: [[2.6, '绊人：小罚2分钟|Tripping: two minutes', '#d6336c']], snd: [[2.0, 'thud'], [2.6, 'whistle']], cam: { at: [0.4, 0.5, -15], az: 46, el: 22, dist: 9 } },
        { d: 4.8, c: '结束：三节打完进球多者胜，平局则加时。|The end: most goals after three periods; ties go to overtime.', shot: 0.6, who: hk({ a: [[0.01, [-1.5, 0, -10], { face: 0 }]], a2: [[0.01, [-4, 0, -12]], [1.6, [-2.8, 0, -10], { face: 0 }]], a3: [[0.01, [4, 0, -12]], [1.6, [0, 0, -10], { face: 0 }]] }), ball: [[0.01, [6, 0.05, -10]]], act: [[1.8, 'a', 'cheer', { touch: false }], [2.0, 'a2', 'cheer', { touch: false }], [2.0, 'a3', 'cheer', { touch: false }]], score: [[0, sc(4, 3)]], banner: [[0.8, '红方 4:3 胜|Red wins 4–3', '#1668d6', 4]], snd: [[0.6, 'whistle'], [1.0, 'cheer']], cam: { at: [-1.4, 0.9, -10], az: 12, el: 14, dist: 9 } }
      ];
    }
  });

  /* ---------- curling ---------- */
  var TEE = -17.4, HOG = -11.0, HOG2 = 11.0, HACK = 20.0;
  function stone(color) { return function (K) { var g = K.group([0, 0, 0]), M = K.m; K.lathe([[0.001, 0], [0.11, 0.005], [0.145, 0.045], [0.145, 0.08], [0.11, 0.115], [0.001, 0.12]], M.stone ? M.stone('#9aa3ad') : M.matte('#9aa3ad'), null, { p: g, seg: 28 }); K.cyl(0.1, 0.1, 0.02, M.gloss(color), [0, 0.125, 0], { p: g }); K.rod([0, 0.13, -0.05], [0, 0.19, -0.05], 0.018, M.gloss(color), { p: g }); K.rod([0, 0.19, -0.05], [0, 0.19, 0.08], 0.022, M.gloss(color), { p: g }); return g; }; }
  H.sport({
    id: 'curling', fam: 'snow', region: 'europe', e: '🥌', n: '冰壶|Curling',
    what: '把花岗岩冰壶滑向圆形大本营，比谁离圆心近。|Slide granite stones towards a target; closest to the centre scores.',
    how: ['投壶手蹬起踏器滑出。|Push out of the hack.', '在前掷线前松手。|Release before the hog line.', '队友刷冰控制距离和弧度。|Teammates sweep to guide the stone.', '可占位、也可击走对方壶。|Guard or take out stones.', '一局结束数分。|Count the score after each end.'],
    rules: ['每队4人，各用8个壶。|Four players and eight stones a team.', '壶必须在前掷线前脱手。|The stone must be released before the hog line.', '可以向任何方向刷冰。|Sweeping may be in any direction.', '移动中的壶不能被触碰。|Do not touch a moving stone.', '开局阶段有自由防守区保护。|Early stones in the free guard zone are protected.'],
    score: '每局只有一方得分：比对方最近壶更靠圆心的壶数。|One side scores each end: its stones closer than the other’s best.',
    fouls: ['过前掷线才松手。|Releasing past the hog line.', '碰到移动中的壶。|Touching a moving stone.', '过早移除受保护的壶。|Removing a protected guard early.'],
    field: '冰道长至少45.72米，宽最多4.75米。|The sheet is at least 45.72 m long and at most 4.75 m wide.', equip: '冰壶、冰刷、专用鞋。|Stones, brooms and special shoes.',
    squad: '一垒、二垒、三垒、四垒；另有混双。|Lead, second, third, skip; also mixed doubles.', time: '约2小时（8–10局）。|About 2 hours, 8–10 ends.',
    hist: '起源于16世纪的苏格兰冰面游戏。|Began on frozen ponds in 16th-century Scotland.',
    year: 1541, place: ['佩斯利, 苏格兰|Paisley, Scotland', 55.85, -4.42],
    comps: ['冬奥会|Winter Olympics', '世界冰壶锦标赛|World Curling Championships', '亚冬会|Asian Winter Games'],
    safety: '冰面很滑，穿对鞋；搬壶注意腰和脚。|Wear proper shoes; mind your back and feet.',
    tips: ['先练平衡滑出。|Practise the balanced slide.', '出手给一点旋转。|Give the handle a gentle turn.', '听队长喊刷冰。|Listen to the skip.'],
    quiz: [['每队几个壶？|Stones per team?', '8|8', '4|4', '16|16', '四人各投两个。|Two each for four players.'], ['壶要在哪里前松手？|Release before?', '前掷线|The hog line', '大本营|The house', '另一端挡板|The far board', '否则无效。|Or it is removed.'], ['刷冰有什么用？|Why sweep?', '让壶走更远更直|Carry further and straighter', '清洁场地|Cleaning', '降低温度|Cooling', '减小摩擦。|Less friction.']],
    calls: [['投壶手过了前掷线才松手。|The stone is released after the hog line.', true, '犯规，移走该壶。|The stone is removed.'], ['刷冰员的刷子碰到了滑动中的壶。|A broom touches a moving stone.', true, '“烧壶”。|A burned stone.'], ['队友在壶前快速刷冰。|Sweepers brush hard ahead of the stone.', false, '正常战术。|Normal.']],
    body: ['世界冰壶联合会 World Curling|World Curling', 'https://worldcurling.org/wp-content/uploads/2026/08/Rules2026.pdf', '2026规则：4人队、8个壶、前掷线前脱手、刷冰、烧壶、自由防守区、冰道尺寸。|Rules 2026: four players, eight stones, hog-line release, sweeping, burned stones, free guard zone, sheet size.', '局数用时、历史和赛事为一般知识。|Game length, history and events are general knowledge.'],
    cmp: [4, 45.7, 4.75, true], wiki: ['Curling', '冰壶'], media: 'curling stones sweeping',
    ctrlName: '出手力度|Weight', names: ['偏轻|Light', '正好|Draw weight', '偏重|Heavy'], results: ['停在营外|Short', '进圆心|On the button', '滑过|Through'],
    view: { at: [0, 0.4, 14], dist: 12, az: 34, el: 20 }, top: { at: [0, 0, 0], dist: 80 }, ump: [-4, 2.4, -17], eye: 'a', sound: 'ice', hitSound: 'clack', shadow: 14,
    things: [{ id: 's1', pos: [0, 0.01, 19.4], face: 180, make: stone('#e03131') }, { id: 'o1', pos: [0.45, 0.01, -16.9], face: 0, make: stone('#ffd43b') }, { id: 'o2', pos: [-1.0, 0.01, -17.9], face: 0, make: stone('#ffd43b') }, { id: 'g1', pos: [0.5, 0.01, -13.4], face: 0, make: stone('#e03131') }],
    players: [P('a', 'r', [0, 0, 19.9], { face: 180, long: true, sleeves: true }), P('w1', 'r', [-0.75, 0, 16.5], { face: 90, long: true, sleeves: true, eq: { type: 'broom', two: true, dir: [0, -1, 0.5] }, i: 3 }), P('w2', 'r', [0.75, 0, 15.7], { face: -90, long: true, sleeves: true, eq: { type: 'broom', two: true, dir: [0, -1, 0.5] }, i: 5 }), P('b', 'b', [1.9, 0, -20], { face: 0, long: true, sleeves: true, i: 6 })],
    venue: function (K, V) {
      rink(K, V, 4.75, 45.8, function (g) {
        [TEE, -TEE].forEach(function (z) { [[1.83, '#1d4ed8'], [1.22, '#f8fbff'], [0.61, '#e03131'], [0.15, '#f8fbff']].forEach(function (r) { g.circle(0, z, r[0], { fill: r[1], line: false }); }); g.line(-2.37, z, 2.37, z, 0.03, '#334155'); });
        g.line(-2.37, HOG, 2.37, HOG, 0.12, '#e03131'); g.line(-2.37, HOG2, 2.37, HOG2, 0.12, '#e03131'); g.line(0, -22, 0, 22, 0.02, '#334155');
      }, 'w');
      var M = K.m; [-2.45, 2.45].forEach(function (x) { K.box(0.12, 0.12, 45.8, M.matte('#475569'), [x, 0.06, 0], { r: 0 }); });
      [HACK, -HACK].forEach(function (z) { K.box(0.4, 0.09, 0.16, M.matte('#111827'), [0.12, 0.05, z]); });
      K.label('起踏器|Hack', [0.7, 0.4, HACK], { to: 0 }); K.label('前掷线|Hog line', [2.3, 0.4, HOG2], { to: 1 }); K.label('大本营|House', [0, 0.8, TEE - 2], { from: 2 });
    },
    play: function (v) {
      var endz = [-13.9, TEE + 0.05, -21.4][v - 1], endx = [-0.15, -0.02, -0.1][v - 1];
      var R = [{ c: '力度偏轻：壶停在大本营外面。|Too light: the stone stops short of the house.', b: '停在营外|Short', col: '#e8590c', s: sc(3, 2) },
        { c: '刷冰配合完美：绕过防守壶，停在圆心！|Great sweeping: curls round the guard onto the button!', b: '正中圆心！|On the button!', col: '#2f9e44', s: sc(4, 2) },
        { c: '力度太重：滑过大本营出界。|Too heavy: straight through the house.', b: '滑过头|Through', col: '#d9480f', s: sc(3, 2) }][v - 1];
      var reset = { o1: [[0.01, [0.45, 0.01, -16.9]]], o2: [[0.01, [-1.0, 0.01, -17.9]]], g1: [[0.01, [0.5, 0.01, -13.4]]] };
      function w(o) { var r = {}, k; for (k in reset) r[k] = reset[k]; for (k in o) r[k] = o[k]; return r; }
      var CROUCH = { y: 0.55, lean: 0.6, head: -0.3, rh: [-0.2, 0.2, 0.7], lh: [0.55, 0.8, 0.2], rf: [-0.14, 0, -0.35], lf: [0.14, 0, 0.3] };
      var SLIDE = { y: 0.45, lean: 0.55, head: -0.3, rh: [-0.15, 0.2, 0.75], lh: [0.65, 0.75, 0.2], lf: [0.05, 0, 0.45], rf: [-0.2, 0.08, -0.9] };
      function sweep(id, t0, t1) { var out = []; var i = id === 'w2' ? 1 : 0; for (var t = t0 + 0.22; t < t1; t += 0.22, i++) out.push([t, id, 'pose', ps({ y: 0.82, lean: 0.55, rh: [-0.15, 0.85, i % 2 ? 0.55 : 0.3], lh: [0.12, 1.1, i % 2 ? 0.4 : 0.2] }, 0.22)]); return out; }
      function path(t0, t1) { var out = [], n = 16; for (var i = 0; i <= n; i++) { var u = i / n, e = 1 - (1 - u) * (1 - u), z = 12 + (endz - 12) * e, x = (z > -13 ? 0.95 * Math.sin(Math.min(1, (12 - z) / 25) * PI / 2) : 0.95 + (endx - 0.95) * Math.min(1, (-13 - z) / Math.max(1, -13 - endz))); if (v === 1) x = endx + (1 - u) * 0.3; out.push([i ? t0 + (t1 - t0) * u : t0, [x, 0.01, z], { ease: 'linear' }]); } return out; }
      function beside(p, dx, dz) { return p.map(function (k) { return [k[0], [k[1][0] + dx, 0, k[1][2] + dz], { ease: 'linear' }]; }); }
      var stonePath = path(0.01, 5.0);
      return [
        { d: 4.6, c: '准备：脚蹬起踏器蹲好，看队长指的落点。|Set: foot in the hack, eyes on the skip’s broom.', shot: 0.7, score: [[0, sc(3, 2)]], who: w({ a: [[0.01, [0, 0, 19.9], { face: 180 }]], s1: [[0.01, [0, 0.01, 19.2], { face: 180 }]], w1: [[0.01, [-0.75, 0, 16.5]]], w2: [[0.01, [0.75, 0, 15.7]]], b: [[0.01, [1.9, 0, -20]]] }), act: [[0.4, 'a', 'pose', ps(CROUCH, 5)]], cam: { at: [0, 0.6, 19], az: 60, el: 14, dist: 5 } },
        { d: 4.6, c: '滑出出手：低身随壶滑行，在前掷线前轻轻旋转放手。|Delivery: slide with the stone and release with a gentle turn before the line.', slow: 0.7, shot: 0.55, who: w({ a: [[0.01, [0, 0, 19.9], { face: 180 }], [1.0, null], [3.0, [0, 0, 14], { ease: 'in' }], [4.4, [0, 0, 12.8], { ease: 'out' }]], s1: [[0.01, [0, 0.01, 19.2]], [1.0, [0, 0.01, 19.2]], [3.0, [0, 0.01, 13.2], { ease: 'in' }], [4.4, [0.12, 0.01, 8.5], { ease: 'linear' }]], w1: [[0.01, [-0.75, 0, 14]], [3.0, null], [4.4, [-0.65, 0, 8.6]]], w2: [[0.01, [0.75, 0, 13]], [3.0, null], [4.4, [0.85, 0, 7.6]]] }), act: [[0.3, 'a', 'pose', ps(CROUCH, 0.7)], [2.0, 'a', 'pose', ps(SLIDE, 2.4)]], cam: { follow: 's1', az: 66, el: 16, dist: 6.5 } },
        { d: 6, c: R.c, shot: 0.86, who: w({ a: [[0.01, [0, 0, 12.8], { face: 180 }]], s1: stonePath, w1: beside(stonePath, -0.7, -0.5), w2: beside(stonePath, 0.7, -1.2) }), act: sweep('w1', 0, 4.4).concat(sweep('w2', 0, 4.4), v === 2 ? [[5.6, 'w1', 'cheer', { touch: false }]] : []), banner: [[5.1, R.b, R.col]], score: [[5.1, R.s]], snd: [[0.6, 'swish'], [1.6, 'swish'], [2.6, 'swish'], [5.1, v === 2 ? 'cheer' : 'beep']], cam: { follow: 's1', az: 26, el: 30, dist: 8.5 } },
        { d: 4.8, c: '犯规示例：刷子碰到正在滑动的壶（烧壶）。|Foul: a broom touches the moving stone (a burned stone).', shot: 0.55, who: w({ s1: [[0.01, [0.2, 0.01, 4]], [4.6, [0.4, 0.01, -6], { ease: 'out' }]], w1: [[0.01, [-0.55, 0, 3.6]], [2.2, [-0.2, 0, -1.2]], [4.6, [-0.7, 0, -5]]], w2: [[0.01, [0.95, 0, 3]], [4.6, [1.2, 0, -7]]], a: [[0.01, [0, 0, 8], { face: 180 }]] }), act: sweep('w1', 0, 2.0).concat(sweep('w2', 0, 4.4), [[2.2, 'w1', 'pose', ps({ y: 0.7, lean: 0.8, rh: [-0.05, 0.4, 0.75], lh: [0.1, 0.9, 0.45] }, 1.6)]]), ring: [[2.2, [0.3, -1.4], '#ff3b30', 0.6]], banner: [[2.5, '碰到移动的壶：犯规|Burned stone', '#d6336c']], snd: [[2.2, 'clack'], [2.5, 'whistle']], cam: { follow: 's1', az: 60, el: 26, dist: 5 } },
        { d: 4.8, c: '结束：打满局数总分高者胜，双方握手。|The end: most points after all ends; the teams shake hands.', shot: 0.65, who: w({ s1: [[0.01, [0, 0.01, TEE]]], a: [[0.01, [-1.5, 0, -13]], [2.0, [-0.55, 0, -14.6], { face: 90 }]], b: [[0.01, [1.5, 0, -13]], [2.0, [0.55, 0, -14.6], { face: -90 }]], w1: [[0.01, [-1.8, 0, -15]]], w2: [[0.01, [1.8, 0, -15.6]]] }), act: [[2.5, 'a', 'pose', ps({ rh: [-0.05, 1.15, 0.55] }, 2)], [2.5, 'b', 'pose', ps({ rh: [-0.05, 1.15, 0.55] }, 2)]], score: [[0, sc(7, 5)]], banner: [[0.8, '红方 7:5 胜|Red wins 7–5', '#1668d6', 4]], snd: [[0.8, 'cheer']], cam: { at: [0, 0.8, -15.5], az: 18, el: 24, dist: 8 } }
      ];
    }
  });
})();
