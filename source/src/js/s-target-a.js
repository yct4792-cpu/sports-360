/* World Sports 360 — precision and target sports: ten-pin, lawn bowls, petanque, snooker, pool, archery, air pistol, darts. */
(function () {
  'use strict';
  var H = window.S360, T = window.THREE, P = H.pose, PI = Math.PI;

  function sc(a, b) { return '红 ' + a + ' : ' + b + ' 蓝|Red ' + a + ' : ' + b + ' Blue'; }
  /* is the ball held by somebody at this moment? */
  function held(S, play) {
    var k = play.steps()[S.step].ball, r = false;
    for (var i = 0; i < k.length; i++) if (k[i][0] <= S.tau) r = typeof k[i][1] === 'string';
    return r;
  }
  var UP = new T.Vector3(0, 1, 0), ta = new T.Vector3(), tb = new T.Vector3(), tq = new T.Quaternion(), tq2 = new T.Quaternion();
  /* a thin rod whose ends can be moved every frame */
  function stretch(m, a, b) { ta.copy(b).sub(a); var L = ta.length() || 0.001; m.position.copy(a).addScaledVector(ta, 0.5); m.scale.y = L; m.quaternion.setFromUnitVectors(UP, ta.normalize()); }
  function keyAt(list, t) { var r = null; list.forEach(function (k) { if (k[0] <= t) r = k; }); return r; }

  /* ================================================================ cue sports */
  var BED = 0.82, CUE_X = -0.08, TIP = 1.22, GRIP = 1.12;
  H.loops.cueAim = function (t) { return P({ y: 0.9, lean: 1.2, twist: -0.12, head: -0.45, rh: [CUE_X, 0.965, 0.06 + Math.sin(t * 5) * 0.035], lh: [CUE_X + 0.03, 0.875, 0.88], rf: [-0.18, 0, -0.32], lf: [0.12, 0, 0.1] }); };
  H.loops.cueStand = function (t) { return P({ y: 0.93 + Math.sin(t * 2) * 0.004, rh: [-0.34, 1.08, 0.2], lh: [0.27, 0.85, 0.08], rf: [-0.15, 0, 0], lf: [0.15, 0, 0.05] }); };
  H.actions.cueStroke = { dur: 1.7, limb: 'none', wind: { rh: [CUE_X, 0.965, -0.17] }, hit: { rh: [CUE_X, 0.955, 0.1] }, follow: { rh: [CUE_X, 0.95, 0.24] } };
  /* where a player stands to strike ball b=[x,z] towards aim=[x,z] */
  function stance(b, aim, r) {
    var dx = aim[0] - b[0], dz = aim[1] - b[1], L = Math.hypot(dx, dz); dx /= L; dz /= L;
    var th = Math.atan2(dx, dz), k = TIP + r + 0.004;
    return { pos: [b[0] - dx * k - CUE_X * Math.cos(th), b[1] - dz * k + CUE_X * Math.sin(th)], face: th * 180 / PI };
  }
  function cueFor(K, id) {
    var g = K.group([0, 0, 0]), M = K.m;
    K.cyl(0.0065, 0.011, 1.0, M.wood('#e3c08c'), [0, GRIP - 0.52, 0], { p: g, seg: 14 });
    K.cyl(0.011, 0.0155, 0.5, M.gloss('#5a2316'), [0, -0.13, 0], { p: g, seg: 14 });
    K.cyl(0.0067, 0.0067, 0.014, M.matte('#2f7fd0'), [0, GRIP - 0.012, 0], { p: g, seg: 12 });
    var dir = new T.Vector3(0, -0.115, TIP - 0.1).normalize(), h = new T.Vector3();
    K.on(function (S, play) {
      var r = play.actors[id], tr = r.track; if (!tr) return;
      r.a.world('rh', h);
      var aim = tr.base === 'cueAim' ? H.ease(tr.baseU) : tr.prevBase === 'cueAim' ? 1 - H.ease(tr.baseU) : 0;
      ta.copy(dir).applyQuaternion(r.obj.quaternion);
      tq.setFromUnitVectors(UP, ta); tq2.set(0, 0, 0, 1).slerp(tq, aim);
      g.quaternion.copy(tq2); g.position.copy(h); g.position.y = h.y * aim + 0.4 * (1 - aim);
    });
  }
  function table(K, V, o) {
    var M = K.m, w = o.w, l = o.l, top = BED + 0.042, cw = 0.05, rw = o.rail || 0.11, pr = o.pr, cloth = M.matte(o.cushion), wood = M.wood(o.wood);
    V.field({ w: w + 0.09, l: l + 0.09, margin: 0, y: BED, tex: 'felt', color: o.cloth, ppm: 1700 / l, draw: o.draw });
    var c = o.cut, m = o.mid, half = l / 2;
    /* cushions, with gaps at the pockets */
    [-1, 1].forEach(function (s) {
      K.box(w - c * 2, 0.042, cw, cloth, [0, BED + 0.021, s * (half + cw / 2)], { r: 0.012 });
      [-1, 1].forEach(function (q) { var L = half - c - m; K.box(cw, 0.042, L, cloth, [s * (w / 2 + cw / 2), BED + 0.021, q * (m + L / 2)], { r: 0.012 }); });
      K.box(w + cw * 2 + rw * 2, 0.1, rw, wood, [0, top - 0.045, s * (half + cw + rw / 2)], { r: 0.02 });
      K.box(rw, 0.1, l + cw * 2, wood, [s * (w / 2 + cw + rw / 2), top - 0.045, 0], { r: 0.02 });
    });
    K.box(w + 0.16, 0.2, l + 0.16, wood, [0, BED - 0.12, 0], { r: 0.03 });
    /* pockets */
    [-1, 0, 1].forEach(function (z) { [-1, 1].forEach(function (x) {
      var px = x * (w / 2 + (z ? 0.022 : 0.045)), pz = z * (half + 0.022);
      K.cyl(pr, pr, 0.004, M.matte('#08090b'), [px, top + 0.0055, pz], { seg: 30, cast: false });
      K.cyl(pr, pr, 0.002, M.matte('#08090b'), [px, BED + 0.002, pz], { seg: 30, cast: false });
      var a = K.torus(pr * 1.04, 0.008, o.metal || M.brass(), [px, top + 0.004, pz], { rx: PI / 2 }); a.castShadow = false;
    }); });
    var legs = o.legs || [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]];
    legs.forEach(function (p) {
      if (o.turned) K.lathe([[0.05, 0], [0.065, 0.03], [0.045, 0.08], [0.075, 0.2], [0.05, 0.36], [0.08, 0.42], [0.08, 0.66]], wood, [p[0] * (w / 2 - 0.05), 0, p[1] * (half - 0.12)], { seg: 24 });
      else K.box(0.16, 0.66, 0.16, wood, [p[0] * (w / 2 - 0.05), 0.33, p[1] * (half - 0.12)], { r: 0.03 });
    });
    /* lamp over the table: thin, high, out of the way */
    K.pockets = null;
  }
  function numBall(K, n, color, stripe, r) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 128; var g = c.getContext('2d');
    g.fillStyle = stripe ? '#fbf8ef' : color; g.fillRect(0, 0, 256, 128);
    if (stripe) { g.fillStyle = color; g.fillRect(0, 34, 256, 60); }
    [64, 192].forEach(function (x) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 64, 17, 19, 0, 0, 7); g.fill(); g.fillStyle = '#111'; g.font = 'bold 24px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), x, 65); });
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding;
    var gr = K.group([0, 0, 0]), m = K.ball(r, new T.MeshPhysicalMaterial({ map: t, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08 }), [0, 0, 0], { p: gr });
    m.rotation.set(0.5 + n * 0.37, n * 1.7, 0.4); return gr;
  }
  var GONE = [0, -1, 0];

  /* ---------------------------------------------------------------- snooker */
  (function () {
    var W = 1.778, L = 3.569, R = 0.0315, Y = BED + R, BZ = L / 2 - 0.737;
    var col = { yel: ['#f2c70f', [0.292, BZ]], grn: ['#0f7a3d', [-0.292, BZ]], brn: ['#7a4320', [0, BZ]], blu: ['#1c5fd0', [0, 0]], pnk: ['#f490b0', [0, -L / 4]], blk: ['#15171b', [0, -L / 2 + 0.324]] };
    var things = [], spot = {}, reds = [];
    function add(id, c, p) { spot[id] = [p[0], Y, p[1]]; things.push({ id: id, pos: spot[id], make: function (K) { var g = K.group([0, 0, 0]); K.ball(R, K.m.gloss(c), [0, 0, 0], { p: g }); return g; } }); }
    for (var k in col) add(k, col[k][0], col[k][1]);
    var n = 0, z0 = -L / 4 - 2 * R - 0.003;
    for (var row = 0; row < 5; row++) for (var i = 0; i <= row; i++) { var id = 'r' + n++; reds.push(id); add(id, '#c81f25', [(i * 2 - row) * R * 1.01, z0 - row * R * 1.76]); }
    function set(map) { var w = {}; for (var k in map) w[k] = [[0.01, map[k]]]; return w; }
    var open = { r14: [0.62, Y, -1.55], r10: [-0.7, Y, -0.75], r13: [0.35, Y, -1.5], r9: [0.42, Y, -0.8], r12: [-0.4, Y, 0.2], r11: [0.4, Y, 0.2] };

    H.item({
      id: 'snooker', fam: 'precision', region: 'asia', e: '🎱',
      n: '斯诺克|Snooker',
      what: '在大球台上用球杆击打白球，把红球和彩球按顺序打进袋里，分高者胜这一局。|On a large table, players strike the white cue ball to pot reds and colours in turn. The higher score wins the frame.',
      how: ['从开球区（D形区）内放好白球，轻轻碰散红球堆。|Place the white inside the “D” and gently touch the pack of reds.',
        '先打进一颗红球（1分），再打一颗自己选的彩球。|Pot a red (1 point), then any colour you name.',
        '打进的彩球会放回原位，红球不再放回。|A potted colour goes back on its spot; reds stay off the table.',
        '一直红、彩、红、彩交替，直到打丢为止。|Keep alternating red and colour until you miss.',
        '红球打完后，按黄、绿、棕、蓝、粉、黑的顺序打完。|After the last red, pot yellow, green, brown, blue, pink and black in that order.'],
      rules: ['15颗红球，每颗1分；黄2、绿3、棕4、蓝5、粉6、黑7。|15 reds at 1 point each; yellow 2, green 3, brown 4, blue 5, pink 6, black 7.',
        '白球必须先碰到“该打的球”。|The white must first hit the ball that is “on”.',
        '犯规至少罚4分，分数加给对手；涉及更高分值的球，罚分更高。|A foul gives the opponent at least 4 points, more if a higher-value ball is involved.',
        '犯规后若被障碍球挡住，裁判会宣布“自由球”。|If you are snookered after a foul, the referee calls a free ball.',
        '只剩黑球且同分时，黑球放回置球点再决胜。|If scores are level when only the black is left, it is re-spotted for a decider.'],
      score: '一次上场连续得到的分叫“单杆”。红、黑交替全打进再清彩球，单杆147分满分。|Points scored in one visit are a “break”. Fifteen reds with fifteen blacks, then all the colours, makes 147.',
      fouls: ['白球落袋。|Potting the white (an “in-off”).', '白球没有先碰到该打的球，或什么球也没碰到。|Hitting the wrong ball first, or nothing at all.', '击球时双脚都离开地面。|Both feet off the floor while striking.', '用手、衣服或球杆碰到球。|Touching a ball with hand, clothing or cue by accident.', '推杆：杆头与白球持续接触。|A push stroke: the tip stays in contact with the white.'],
      field: '台面比赛区约3569×1778毫米，台高约864毫米；D形区半径292毫米。|Playing area about 3,569 × 1,778 mm, table height about 864 mm; the “D” has a radius of 292 mm.',
      equip: '球杆、巧克粉、22颗球（52.5毫米）、架杆。|Cue, chalk, 22 balls (52.5 mm), rests.',
      squad: '通常一对一；也有双打和团体赛。|Usually one against one; doubles and team events exist.',
      time: '不限时。业余一局约20–40分钟；比赛先赢规定局数者胜。|No fixed time. A frame takes about 20–40 minutes for club players; first to a set number of frames wins.',
      hist: '约1875年由驻印度的英国军官在台球桌上加入彩球发展而来，英国的职业比赛让它流行全球。|Developed about 1875 by British officers in India, who added coloured balls to a billiards table; professional events in Britain later made it popular worldwide.',
      year: 1875, place: ['贾巴尔普尔, 印度|Jabalpur, India', 23.17, 79.95],
      comps: ['世界斯诺克锦标赛|World Snooker Championship', '英国锦标赛与大师赛|UK Championship and the Masters', '亚洲运动会（部分届次）|Asian Games (some editions)'],
      safety: '走动时球杆尖朝上拿；别坐在台边；孩子可用短一点的球杆。|Walk with the cue upright; don’t sit on the table; children can use a shorter cue.',
      tips: ['身体压低，下巴靠近球杆。|Get down low, chin close to the cue.', '架手要稳，出杆要直。|Keep the bridge hand still and the cue straight.', '先想好白球停在哪里。|Decide where the white should stop before you play.'],
      quiz: [['黑球值多少分？|How many points is the black?', ['7分|7', '5分|5', '1分|1'], 0, '黑球7分，是最高的。|The black is worth 7, the most.'],
        ['打进红球后，下一杆打什么？|After potting a red, what do you play next?', ['一颗彩球|A colour', '又一颗红球|Another red', '白球|The white'], 0, '红球和彩球要交替打。|Reds and colours alternate.'],
        ['白球落袋会怎样？|What happens if the white is potted?', ['犯规，对手至少得4分|Foul: at least 4 to the opponent', '得1分|1 point', '重打|Play again'], 0, '最低罚4分。|The minimum penalty is four points.']],
      calls: [['白球先碰到蓝球，再碰到该打的红球。|The white hits the blue first, then the red that was “on”.', true, '必须先碰到该打的球；涉及蓝球，罚5分。|The ball “on” must be hit first; with the blue involved the penalty is 5.'],
        ['打进红球后，又打进了自己指定的黑球。|After a red, the player pots the black they named.', false, '合法，得7分，黑球放回原位。|Legal: 7 points, and the black is re-spotted.'],
        ['为了够到球，球员双脚都离了地。|To reach a ball, the player lifts both feet off the floor.', true, '击球时至少一只脚要着地。|At least one foot must be on the floor.']],
      body: { n: '世界职业台球与斯诺克协会 WPBSA|World Professional Billiards and Snooker Association (WPBSA)', url: 'https://www.wpbsa.com/wp-content/uploads/2198_WPBSA-Rulebook-2024-25.pdf',
        ok: '台面尺寸与台高、D形区、球的直径与分值、击球顺序、最低罚4分、自由球、黑球重置、双脚离地犯规（2024–25版规则书，协会网站称为现行版）。|Table size and height, the D, ball size and values, order of play, minimum 4-point foul, free ball, re-spotted black, both feet off the floor (2024–25 rulebook, which the WPBSA site calls current).',
        no: '业余局的时长、历史年份与地点属一般知识；动画里的球比实际略大，方便看清。|Club frame length, date and place of origin are general knowledge; balls in the animation are drawn slightly larger than real.' },
      cmp: { side: 1, len: 3.569, wid: 1.778, olympic: false },
      wiki: ['Snooker', '斯诺克'], media: 'snooker table player',
      ctrl: { n: '出杆力量|Cue power', min: 1, max: 3, step: 1, val: 2, names: ['太轻|Too soft', '刚好|Just right', '太大|Too hard'] },
      out: function (v) { return [['蓝球|Blue ball', ['停在袋口前|Stops short', '落袋：5分|Potted: 5', '被袋角弹出|Rattles out'][v - 1]], ['单杆|Break', ['1', '6', '1'][v - 1]]]; },
      view: { at: [0.1, 0.75, 0.1], dist: 5.0, az: 28, el: 34 }, top: { dist: 6.2, at: [0, 0.8, 0] }, ref: [-2.1, 1.75, -1.2], ump: [-2.1, 1.75, -1.2], eye: 'a', look: [0, 0.8, 0], sound: 'quiet', hitSound: 'clack', shadow: 6,
      ball: { type: 'billiard', color: '#fdfaf0', scale: R / 0.0286, trail: 0.012, at: [0.15, Y, BZ + 0.05] },
      things: things,
      players: [
        { id: 'a', pos: [0.6, 2.7], face: 180, base: 'cueStand', shirt: '#d62f36', longSleeves: true, vest: '#1b1e27', shorts: '#1b1e27', long: true, shoes: '#111' },
        { id: 'b', pos: [-1.75, 0.9], face: 90, base: 'cueStand', shirt: '#2b6fd6', longSleeves: true, vest: '#1b1e27', shorts: '#1b1e27', long: true, shoes: '#111', i: 3 },
        { id: 'u', pos: [-1.6, -1.6], face: 45, base: 'stand', shirt: '#f8f9fa', longSleeves: true, vest: '#1b1e27', shorts: '#1b1e27', long: true, shoes: '#111', gloves: '#ffffff', gloveR: 0.05, noDisc: true, i: 2 }
      ],
      venue: function (K, V) {
        V.ground({ tex: 'plain', color: '#7c2f3a', size: 40 });
        table(K, V, { w: W, l: L, cloth: '#17834b', cushion: '#0f6b3b', wood: '#6b3a1e', pr: 0.052, cut: 0.055, mid: 0.055, turned: true, legs: [[-1, -1], [1, -1], [-1, -0.34], [1, -0.34], [-1, 0.34], [1, 0.34], [-1, 1], [1, 1]],
          draw: function (g) {
            g.line(-W / 2, BZ, W / 2, BZ, 0.005, '#f4f7ee'); g.arc(0, BZ, 0.292, 0, PI, { lw: 0.005, color: '#f4f7ee' });
            for (var k in col) g.spot(col[k][1][0], col[k][1][1], 0.007, '#f4f7ee');
          } });
        V.hall({ w: 13, l: 14, h: 4.5, color: '#3a4458', stripe: '#1d2433' }); V.stands({ w: 8, l: 9, rows: 3, sides: 'nw' });
        cueFor(K, 'a'); cueFor(K, 'b');
        K.label('D 形开球区|The “D”', [0, BED, BZ + 0.29], { to: 0 });
        K.label('红球 15 颗 · 各 1 分|15 reds · 1 point each', [0, BED + 0.03, -1.1], { to: 0 });
        K.label('蓝球 5 分|Blue 5', [0, BED + 0.05, 0], { from: 2, to: 2 });
        K.label('黑球 7 分|Black 7', spot.blk, { from: 0 });
        K.label('裁判（白手套）|Referee (white gloves)', [-1.6, 1.95, -1.6], { from: 3 });
      },
      play: function (v) {
        var A = R * 2, s1 = stance([0.15, BZ + 0.05], [0.18, -1.14], R), s2 = stance([0.35, 0.55], [-0.341, 0.223], R), s3 = stance([0.45, 0.03], [A, 0.004], R), s4 = stance([-0.35, 0.55], [0.341, 0.223], R), s5 = stance([0.4675, -1.2825], [0.06, -1.437], R);
        var w1 = { a: [[0.01, s1.pos, { face: s1.face, base: 'cueAim' }], [2.6, null, {}], [3.4, [0.95, 2.6], { base: 'cueStand', face: 180 }]],
          r14: [[2.32, spot.r14], [3.6, open.r14, { ease: 'out' }]], r10: [[2.34, spot.r10], [3.8, open.r10, { ease: 'out' }]], r13: [[2.34, spot.r13], [3.3, open.r13, { ease: 'out' }]], r9: [[2.34, spot.r9], [3.7, open.r9, { ease: 'out' }]] };
        var w2 = set(open); w2.a = [[0.01, s2.pos, { face: s2.face, base: 'cueAim' }]]; w2.r12 = [[0.01, open.r12], [1.85, open.r12], [2.35, [-0.9, Y, 0.0], { ease: 'linear' }], [2.5, [-0.92, 0.6, 0]]];
        var blu = v === 1 ? [[1.72, spot.blu], [3.2, [-0.6, Y, 0], { ease: 'out' }]] : v === 2 ? [[1.72, spot.blu], [2.2, [-0.9, Y, 0], { ease: 'linear' }], [2.35, [-0.92, 0.6, 0]], [3.7, [-0.92, 0.6, 0]], [3.72, spot.blu]]
          : [[1.7, spot.blu], [1.98, [-0.85, Y, 0.045], { ease: 'linear' }], [2.06, [-0.84, Y, -0.03], { ease: 'linear' }], [3.4, [-0.35, Y, -0.42], { ease: 'out' }]];
        var res = [['太轻：蓝球滚到袋口前停住，单杆结束，换蓝方。|Too soft: the blue stops just short of the pocket. The break ends and Blue comes to the table.', '没进|Missed', '#e8590c', sc(23, 18), [-0.6, Y - 0.02, 0]],
          ['力量刚好：蓝球进中袋，再得5分！裁判把蓝球放回原位。|Just right: the blue drops in the middle pocket for 5 more points! The referee puts it back on its spot.', '蓝球进袋 +5|Blue potted +5', '#2f9e44', sc(28, 18), [-0.9, BED + 0.02, 0]],
          ['太大力：蓝球撞到袋角弹了出来，没有得分。|Too hard: the blue rattles in the jaws and jumps out. No points.', '弹出袋口|Rattled out', '#d9480f', sc(23, 18), [-0.85, BED + 0.02, 0]]][v - 1];
        var w5 = {}; for (var k in spot) if (k !== 'blk') w5[k] = [[0.01, GONE]];
        w5.blk = [[0.01, spot.blk], [1.93, spot.blk], [2.75, [-0.9, Y, -1.8], { ease: 'linear' }], [2.9, [-0.91, 0.6, -1.81]]];
        w5.a = [[0.01, s5.pos, { face: s5.face, base: 'cueAim' }], [3.4, [1.75, -0.3], { base: 'cueStand', face: -120 }], [4.6, [-0.15, 2.45], { face: -90 }]]; w5.b = [[0.01, [-1.8, 1.2], { base: 'cueStand', face: 90 }], [3.4, null], [4.6, [-0.95, 2.45], { face: 90 }]];
        w5.u = [[0.01, [-1.75, -0.6]]];
        return [
          { d: 5.5, c: '开球：白球放在D形区里，轻擦红球堆的边，再回到开球区，不给对手机会。|Break-off: the white starts in the “D”, brushes the edge of the reds and travels back, leaving the opponent little to shoot at.', shot: 0.25,
            score: [[0, sc(0, 0)]], who: w1, act: [[1.4, 'a', 'cueStroke', { touch: false, snd: 'clack' }]],
            ball: [[0.01, [0.15, Y, BZ + 0.05]], [1.4, [0.15, Y, BZ + 0.05]], [2.32, [0.18, Y, -1.13]], [2.65, [0.32, Y, -1.74]], [3.05, [0.85, Y, -1.1]], [5.0, [0.3, Y, 1.55], { ease: 'out' }]],
            snd: [[2.32, 'clack']], cam: { at: [0.1, 0.8, 0.5], az: 24, el: 30, dist: 4.9 } },
          { d: 4.6, c: '进攻：先打进一颗红球，得1分。白球往回拉，停在好位置，准备打彩球。|Attack: pot a red first for 1 point. The white screws back to a good spot for the next colour.', shot: 0.44,
            score: [[0, sc(22, 18)], [2.45, sc(23, 18)]], who: w2, act: [[1.4, 'a', 'cueStroke', { touch: false, snd: 'clack' }]],
            ball: [[0.01, [0.35, Y, 0.55]], [1.4, [0.35, Y, 0.55]], [1.85, [-0.342, Y, 0.223]], [3.4, [0.45, Y, 0.03], { ease: 'out' }]], snd: [[1.85, 'clack'], [2.45, 'thud']],
            banner: [[2.5, '红球进袋 +1|Red potted +1', '#c92a2a', 1.8]], mark: [{ pts: [[-0.4, BED + 0.01, 0.2], [-0.88, BED + 0.01, 0.01]], color: '#ffffff' }], cam: { at: [0.1, 0.8, 0.25], az: 12, el: 30, dist: 3.6 } },
          { d: 5, c: res[0], slow: 0.6, shot: v === 2 ? 0.42 : 0.4,
            who: { a: [[0.01, s3.pos, { face: s3.face, base: 'cueAim' }], [3.2, null], [4, null, { base: 'cueStand' }]], blu: blu, u: [[0.01, [-1.55, -1.0]]] },
            act: [[1.4, 'a', 'cueStroke', { touch: false, snd: 'clack' }]], ball: [[0.01, [0.45, Y, 0.03]], [1.4, [0.45, Y, 0.03]], [1.72, [A, Y, 0.004]], [2.6, [v === 1 ? 0.02 : v === 2 ? 0.05 : -0.2, Y, 0.05], { ease: 'out' }]], snd: [[1.72, 'clack']],
            banner: [[2.5, res[1], res[2]]], score: [[2.5, res[3]]], ring: [[2.3, res[4], res[2], 0.09]],
            cam: { at: [-0.15, 0.82, 0.05], az: 14, el: 30, dist: 3.2 }, close: { follow: 'ball', az: 25, el: 28, dist: 1.5 } },
          { d: 5, c: '犯规示例：蓝方打红球没进，白球却自己掉进袋里。罚4分，加给红方。|Foul: Blue misses the red and the white drops into the pocket instead. Four penalty points go to Red.', shot: 0.52,
            who: Object.assign({ b: [[0.01, s4.pos, { face: s4.face, base: 'cueAim' }], [3.4, null], [4.2, null, { base: 'cueStand' }]], a: [[0.01, [1.75, -0.9], { base: 'cueStand', face: -90 }]], blu: [[0.01, spot.blu]], u: [[0.01, [1.35, 1.25], { face: -140 }]], r12: [[0.01, GONE]] },
              { r11: [[0.01, open.r11], [1.85, open.r11], [2.15, [0.84, Y, 0.09], { ease: 'linear' }], [3.5, [0.5, Y, 0.5], { ease: 'out' }]] }),
            act: [[1.4, 'b', 'cueStroke', { touch: false, snd: 'clack' }], [3.3, 'u', 'point']], ball: [[0.01, [-0.35, Y, 0.55]], [1.4, [-0.35, Y, 0.55]], [1.85, [0.342, Y, 0.223]], [2.6, [0.9, Y, 0.0]], [2.75, [0.92, 0.6, 0]], [2.76, null]],
            ring: [[2.4, [0.9, BED + 0.02, 0], '#ff3b30', 0.1]], banner: [[2.7, '犯规：白球落袋|Foul: white potted', '#d6336c']], score: [[2.8, sc(v === 2 ? 32 : 27, 18)]], snd: [[1.85, 'clack'], [2.7, 'thud']], cam: { at: [0.1, 0.85, 0.3], az: -14, el: 30, dist: 3.7 } },
          { d: 6, c: '结束：清完彩球，最后打进黑球（7分），红方赢下这一局，双方握手。|The end: with all the other colours cleared, the last black goes in for 7. Red wins the frame and they shake hands.', shot: 0.4,
            who: w5, act: [[1.4, 'a', 'cueStroke', { touch: false, snd: 'clack' }], [5.0, 'a', 'pose', { p: { lh: [0.02, 1.12, 0.42] }, dur: 1.6, hold: true }], [5.0, 'b', 'pose', { p: { lh: [0.02, 1.12, 0.42] }, dur: 1.6, hold: true }]],
            ball: [[0.01, [0.4675, Y, -1.2825]], [1.4, [0.4675, Y, -1.2825]], [1.93, [0.06, Y, -1.437]], [3, [-0.12, Y, -1.25], { ease: 'out' }]], score: [[0, sc(64, 41)], [2.85, sc(71, 41)]], snd: [[1.93, 'clack'], [2.9, 'cheer']],
            banner: [[3.0, '黑球进袋：红方赢下这一局|Black potted: frame to Red', '#1668d6', 4]], cam: { at: [0.1, 0.85, -0.5], az: 32, el: 28, dist: 4.4 } }
        ];
      }
    });
  })();

  /* ---------------------------------------------------------------- pool (8-ball) */
  (function () {
    var W = 1.27, L = 2.54, R = 0.0315, Y = BED + R, FS = -L / 4;
    var C = ['', '#f2c21a', '#1c4fc0', '#d9302c', '#5b2a86', '#ef7d1a', '#12794a', '#7d1f2a', '#15171b'], things = [], rack = {}, after = {};
    var order = [1, 11, 5, 2, 8, 10, 9, 7, 14, 4, 6, 15, 13, 3, 12], q = 0;
    for (var row = 0; row < 5; row++) for (var i = 0; i <= row; i++) { rack['n' + order[q++]] = [(i * 2 - row) * R * 1.01, Y, FS - row * R * 1.76]; }
    var AF = { 1: [-0.45, 0.55], 2: [0, 0.1], 3: [0.28, 0.13], 4: [0.45, -1.0], 6: [-0.2, -0.95], 7: [0.5, 0.8], 8: [-0.25, -0.5], 9: [-0.52, 0.25], 10: [0.08, -0.38], 11: [0.2, -0.3], 12: [0.35, 0.55], 13: [0.15, -1.12], 14: [-0.52, 1.0], 15: [0.52, -0.7] };
    for (var n = 1; n <= 15; n++) (function (n) {
      after['n' + n] = AF[n] ? [AF[n][0], Y, AF[n][1]] : GONE;
      things.push({ id: 'n' + n, pos: rack['n' + n], make: function (K) { return numBall(K, n, C[n > 8 ? n - 8 : n], n > 8, R); } });
    })(n);
    function layout(m, skip) { var w = {}; for (var k in m) if (!skip || skip.indexOf(k) < 0) w[k] = [[0.01, m[k]]]; return w; }
    H.item({
      id: 'pool', fam: 'precision', region: 'americas', e: '🎱', n: '美式八球（普尔）|Pool (Eight-ball)',
      what: '一人打1–7号全色球，另一人打9–15号花色球；先清完自己的球再合法打进8号黑球就赢。|One player takes the solids (1–7), the other the stripes (9–15). Clear your group, then legally pot the 8-ball to win.',
      how: ['15颗球摆成三角形，8号球在中间。|Rack the 15 balls in a triangle with the 8-ball in the middle.', '从开球线后用力开球。|Break hard from behind the head string.', '开球后球台“开放”，先合法打进哪一组，就打那一组。|After the break the table is open; the group you legally pot first becomes yours.', '每一杆都要先说好打哪颗球、进哪个袋。|On every shot, call the ball and the pocket.', '清完自己的7颗球，再指定袋口打进8号球。|Clear your seven balls, then call a pocket and pot the 8.'],
      rules: ['开球没进球时，至少要有4颗球碰到库边。|If nothing is potted on the break, at least four balls must reach a cushion.', '白球要先碰到自己那一组的球。|The cue ball must first hit a ball of your own group.', '碰到球后，要有球进袋或有球碰库。|After contact, a ball must be potted or some ball must hit a cushion.', '犯规后，对手拿“自由球”，可把白球放在台面任何地方。|After a foul the opponent has ball in hand anywhere on the table.', '提前打进8号球，或打8号球时犯规，直接输掉这一局。|Potting the 8 too early, or fouling while potting it, loses the rack.'],
      score: '一局定一分，没有球的分值；先赢到约定局数的人赢比赛（例如抢7）。|Each rack counts one; balls have no points. First to the agreed number of racks wins, for example a race to 7.',
      fouls: ['白球落袋（俗称“洗袋”）或飞出台面。|Potting the cue ball (a scratch) or driving it off the table.', '先碰到对方的球。|Hitting the opponent’s group first.', '碰球后没有任何球碰库或进袋。|No ball reaches a cushion or pocket after contact.', '击球时没有一只脚着地，或碰动台上的球。|No foot on the floor while shooting, or touching a ball on the table.'],
      field: '9尺球台：比赛区约2.54×1.27米，6个袋。|A 9-foot table: playing area about 2.54 × 1.27 m with six pockets.', equip: '球杆、巧克粉、白球和15颗号码球、三角框。|Cue, chalk, cue ball and 15 numbered balls, triangle rack.',
      squad: '一对一；也有双打和团体。|One against one; also doubles and teams.', time: '不限时，一局通常约5–15分钟；比赛可设每杆限时。|No fixed time; a rack usually takes about 5–15 minutes. Events may use a shot clock.',
      hist: '由欧洲台球传到美国后发展而成；八球大约在1900年前后出现，后来成为最普及的玩法。|Grew in the United States out of European billiards; eight-ball appeared around 1900 and became the most widely played form.', year: 1900, place: ['纽约, 美国|New York, USA', 40.71, -74.0],
      comps: ['WPA 世界八球锦标赛|WPA World Eight-ball Championship', 'WPA 世界九球锦标赛|WPA World Nine-ball Championship', '世界运动会|The World Games'],
      safety: '开球时别站在球台另一头；球杆用完放回架子。|Don’t stand at the far end during the break; put cues back in the rack.', tips: ['开球时瞄准最前面那颗球的正中间。|On the break, aim for the middle of the front ball.', '力量够用就好，太大力白球容易跟着落袋。|Use only as much power as you need, or the white may follow into the pocket.', '先想好下一颗球，再打这一颗。|Plan the next ball before you play this one.'],
      quiz: [['几号球要留到最后打？|Which ball is potted last?', ['8号|The 8', '1号|The 1', '15号|The 15'], 0, '清完自己那组后才打8号。|The 8 comes after your own group.'], ['花色球是哪几号？|Which balls are stripes?', ['9–15号|9–15', '1–7号|1–7', '只有8号|Only 8'], 0, '全色1–7，花色9–15。|Solids are 1–7, stripes 9–15.'], ['对手犯规后你可以怎样？|After the opponent’s foul, you may…', ['把白球放在台面任何地方|Place the cue ball anywhere', '多打两颗球|Pot two extra balls', '直接赢|Win at once'], 0, '这叫自由球（手中球）。|This is called ball in hand.']],
      calls: [['还剩两颗全色球时，全色方就打进了8号球。|Solids still has two balls left but pots the 8.', true, '提前打进8号球，直接输掉这一局。|Potting the 8 early loses the rack.'], ['开球时打进了一颗球，没有犯规。|A ball is potted on the break without a foul.', false, '合法，开球者继续打，球台仍开放。|Legal: the breaker carries on and the table stays open.'], ['打全色球的人，白球先碰到了花色球。|A player on solids hits a stripe first.', true, '先碰错组是犯规，对手拿自由球。|Wrong ball first is a foul: ball in hand.']],
      body: { n: '世界普尔台球协会 WPA|World Pool-Billiard Association (WPA)', url: 'https://wpapool.com/wp-content/uploads/2026/10/WPA-Rules-2026-10-21-211.pdf', ok: '八球的摆球、开球4颗碰库、开放球台、指定球袋、标准犯规与自由球、输掉一局的情况（2026年10月21日生效版）。|Eight-ball rack, four balls to a cushion on the break, open table, called shots, standard fouls and ball in hand, loss of rack (edition effective 21 October 2026).', no: '球台尺寸、每局时长、历史和比赛名称属一般知识；动画里的球比实际略大。|Table size, rack length, history and event names are general knowledge; balls are drawn slightly larger than real.' },
      cmp: { side: 1, len: 2.54, wid: 1.27, olympic: false }, wiki: ['Eight-ball', '八號球'], media: 'eight-ball pool table',
      ctrl: { n: '出杆力量|Cue power', min: 1, max: 3, step: 1, val: 2, names: ['太轻|Too soft', '刚好|Just right', '太大|Too hard'] },
      out: function (v) { return [['6号球|The 6-ball', ['停在袋口前|Stops short', '进袋|Potted', '进袋|Potted'][v - 1]], ['白球|Cue ball', ['留在台面|Stays on table', '停在好位置|Good position', '跟着落袋：犯规|Follows in: foul'][v - 1]]]; },
      view: { at: [0, 0.78, 0], dist: 4.1, az: 28, el: 34 }, top: { dist: 4.6, at: [0, 0.8, 0] }, ref: [-1.7, 1.75, -1.0], ump: [-1.7, 1.75, -1.0], eye: 'a', look: [0, 0.8, 0], sound: 'quiet', hitSound: 'clack', shadow: 6,
      ball: { type: 'billiard', color: '#fdfaf0', scale: R / 0.0286, trail: 0.012, at: [0.1, Y, 0.75] }, things: things,
      players: [
        { id: 'a', pos: [0.6, 2.2], face: 180, base: 'cueStand', shirt: '#d62f36', shorts: '#20242e', long: true, shoes: '#111' },
        { id: 'b', pos: [-1.45, 0.4], face: 90, base: 'cueStand', shirt: '#2b6fd6', shorts: '#20242e', long: true, shoes: '#111', i: 3 },
        { id: 'u', pos: [-1.35, -1.35], face: 45, base: 'stand', shirt: '#f1f3f5', shorts: '#20242e', long: true, noDisc: true, i: 2 }
      ],
      venue: function (K, V) {
        V.ground({ tex: 'plain', color: '#58616f', size: 40 });
        table(K, V, { w: W, l: L, cloth: '#1f78b8', cushion: '#175f95', wood: '#3a2a22', pr: 0.064, cut: 0.068, mid: 0.07, rail: 0.13, metal: K.m.metal('#8c949f'), legs: [[-1, -0.9], [1, -0.9], [-1, 0.9], [1, 0.9]],
          draw: function (g) { g.line(-W / 2, L / 4, W / 2, L / 4, 0.004, 'rgba(255,255,255,.75)'); g.spot(0, FS, 0.008, '#fff'); g.spot(0, L / 4, 0.008, '#fff'); } });
        for (var i = 1; i < 8; i++) if (i !== 4) [-1, 1].forEach(function (s) { K.ball(0.008, K.m.white(), [s * (W / 2 + 0.115), BED + 0.045, -L / 2 + L * i / 8], { s: [1, 0.3, 1] }); });
        V.hall({ w: 12, l: 13, h: 4.2, color: '#d9d2c4', stripe: '#8a5a2a' }); V.stands({ w: 7.5, l: 8.5, rows: 3, sides: 'nw' });
        cueFor(K, 'a'); cueFor(K, 'b');
        K.label('开球线|Head string', [0.5, BED, L / 4], { to: 0 }); K.label('8号球在中间|8-ball in the middle', [0, BED + 0.05, FS - 0.11], { to: 0 });
        K.label('6个袋|Six pockets', [0.66, BED + 0.05, 0], { to: 1 }); K.label('8号球|8-ball', after.n8, { from: 1 });
      },
      play: function (v) {
        var s1 = stance([0.1, 0.75], [0.004, FS + 0.06], R), s2 = stance([-0.2, 0.32], [0.222, 0.153], R), s3 = stance([0.2, -0.65], [-0.15, -0.912], R), s4 = stance([-0.3, 0.7], [-0.028, 0.156], R), s5 = stance([0.03, -0.85], [-0.21, -0.549], R);
        var w1 = { a: [[0.01, s1.pos, { face: s1.face, base: 'cueAim' }], [3, null], [3.7, null, { base: 'cueStand' }]] };
        for (var k in rack) { var to = after[k], n = +k.slice(1); if (n === 5) { w1[k] = [[2.0, rack[k]], [2.9, [0.65, Y, -1.28], { ease: 'linear' }], [3.05, [0.66, 0.6, -1.3]], [3.1, GONE]]; continue; }
          var mid = [H.clamp(to[0] * 1.35 + (n % 3 - 1) * 0.12, -0.6, 0.6), Y, H.clamp(to[2] * 1.1 + (n % 2 ? 0.14 : -0.12), -1.23, 1.23)]; w1[k] = [[2.0, rack[k]], [2.6 + (n % 4) * 0.08, mid, { ease: 'linear' }], [4.2 + (n % 5) * 0.12, to, { ease: 'out' }]]; }
        var w2 = layout(after, ['n3']); w2.n3 = [[0.01, after.n3], [1.75, after.n3], [2.2, [0.645, Y, 0], { ease: 'linear' }], [2.35, [0.67, 0.6, 0]], [2.4, GONE]]; w2.a = [[0.01, s2.pos, { face: s2.face, base: 'cueAim' }], [4, null]]; w2.b = [[0.01, [1.5, -0.7], { face: -90 }]];
        var n6 = v === 1 ? [[1.78, after.n6], [3.3, [-0.47, Y, -1.155], { ease: 'out' }]] : [[1.78, after.n6], [v === 2 ? 2.35 : 2.1, [-0.65, Y, -1.285], { ease: 'linear' }], [v === 2 ? 2.5 : 2.25, [-0.66, 0.6, -1.295]], [v === 2 ? 2.55 : 2.3, GONE]];
        var cb = [[0.01, [0.2, Y, -0.65]], [1.4, [0.2, Y, -0.65]], [1.78, [-0.149, Y, -0.913]]].concat(v === 1 ? [[2.6, [-0.2, Y, -0.93], { ease: 'out' }]] : v === 2 ? [[2.9, [-0.32, Y, -0.8], { ease: 'out' }]] : [[2.75, [-0.65, Y, -1.285]], [2.9, [-0.66, 0.6, -1.295]], [2.92, null]]);
        var res = [['太轻：6号球没滚到袋口，轮到蓝方。|Too soft: the 6 doesn’t reach the pocket. Blue’s turn.', '没进|Missed', '#e8590c'], ['力量刚好：6号球进袋，白球停在好位置，红方继续打。|Just right: the 6 drops, the cue ball stops in a good place and Red keeps shooting.', '进袋，继续！|Potted, shoot again!', '#2f9e44'], ['太大力：6号球进了，但白球也跟着落袋。犯规，蓝方拿自由球。|Too hard: the 6 drops but the cue ball follows it in. Foul: Blue has ball in hand.', '白球落袋：犯规|Scratch: foul', '#d9480f']][v - 1];
        var w5 = {}; for (var j = 1; j <= 15; j++) if ([8, 9, 12].indexOf(j) < 0) w5['n' + j] = [[0.01, GONE]];
        w5.n8 = [[0.01, after.n8], [1.75, after.n8], [2.4, [-0.645, Y, -0.01], { ease: 'linear' }], [2.55, [-0.67, 0.6, 0]], [2.6, GONE]]; w5.n9 = [[0.01, after.n9]]; w5.n12 = [[0.01, after.n12]];
        w5.a = [[0.01, s5.pos, { face: s5.face, base: 'cueAim' }], [3, null], [3.7, null, { base: 'cueStand' }]]; w5.b = [[0.01, [-1.5, 0.75], { face: 100, base: 'cueStand' }]];
        return [
          { d: 5.5, c: '开球：红方从开球线后用力把球堆打散，5号球进袋，可以继续打。|The break: from behind the head string Red smashes the rack apart. The 5 drops, so Red carries on.', shot: 0.44, score: [[0, sc(4, 4)]], who: w1, act: [[1.4, 'a', 'cueStroke', { touch: false, snd: 'clash' }]],
            ball: [[0.01, [0.1, Y, 0.75]], [1.4, [0.1, Y, 0.75]], [2.0, [0.004, Y, FS + 0.063]], [2.6, [-0.1, Y, -0.2], { ease: 'out' }], [4.4, [-0.2, Y, 0.32], { ease: 'out' }]], snd: [[2.0, 'clash']], cam: { at: [0, 0.78, 0.25], az: 28, el: 32, dist: 4.4 } },
          { d: 4.8, c: '选组：红方打进3号全色球，从此打全色球；蓝方打花色球。|Groups: Red pots the 3, a solid. Red now has the solids and Blue the stripes.', shot: 0.42, who: w2, act: [[1.4, 'a', 'cueStroke', { touch: false, snd: 'clack' }]],
            ball: [[0.01, [-0.2, Y, 0.32]], [1.4, [-0.2, Y, 0.32]], [1.75, [0.221, Y, 0.153]], [2.5, [0.6, Y, -0.25]], [3.6, [0.2, Y, -0.65], { ease: 'out' }]], snd: [[1.75, 'clack'], [2.3, 'thud']], banner: [[2.4, '红方：全色球 1–7|Red has solids 1–7', '#c92a2a']],
            mark: [{ pts: [[0.28, BED + 0.01, 0.13], [0.63, BED + 0.01, 0.01]], color: '#fff' }], cam: { at: [0, 0.8, 0], az: 5, el: 32, dist: 3.4 } },
          { d: 5, c: res[0], slow: 0.6, shot: 0.42, who: { a: [[0.01, s3.pos, { face: s3.face, base: 'cueAim' }], [3.4, null], [4.1, null, { base: 'cueStand' }]], b: [[0.01, [-1.5, 0.6], { face: 100 }]], n3: [[0.01, GONE]], n6: n6 }, act: [[1.4, 'a', 'cueStroke', { touch: false, snd: 'clack' }]], ball: cb,
            snd: [[1.78, 'clack'], [2.45, v === 1 ? 'swish' : 'thud']], banner: [[2.9, res[1], res[2]]], ring: [[2.2, [-0.65, BED + 0.02, -1.285], res[2], 0.1]], cam: { at: [0, 0.8, -0.6], az: 20, el: 32, dist: 3.4 }, close: { follow: 'ball', az: 25, el: 30, dist: 1.5 } },
          { d: 5, c: '犯规示例：蓝方该打花色球，白球却先碰到2号全色球。红方拿自由球。|Foul: Blue is on stripes but the cue ball hits the 2, a solid, first. Red gets ball in hand.', shot: 0.4,
            who: { b: [[0.01, s4.pos, { face: s4.face, base: 'cueAim' }], [3.4, null], [4.1, null, { base: 'cueStand' }]], a: [[0.01, [1.45, -0.5], { face: -90, base: 'cueStand' }]], n6: [[0.01, GONE]], n2: [[1.78, after.n2], [3.0, [0.2, Y, -0.13], { ease: 'out' }]] }, act: [[1.4, 'b', 'cueStroke', { touch: false, snd: 'clack' }], [2.9, 'u', 'armUp']],
            ball: [[0.01, [-0.3, Y, 0.7]], [1.4, [-0.3, Y, 0.7]], [1.78, [-0.028, Y, 0.156]], [3.0, [-0.2, Y, -0.1], { ease: 'out' }]], ring: [[1.7, [0, BED + 0.02, 0.1], '#ff3b30', 0.09]], snd: [[1.78, 'clack']], banner: [[2.0, '犯规：先碰错球|Foul: wrong ball first', '#d6336c']], cam: { at: [-0.1, 0.85, 0.3], az: 24, el: 32, dist: 3.9 } },
          { d: 5.5, c: '结束：红方清完全色球，指定中袋，打进8号球，赢下这一局！|The end: with the solids cleared, Red calls the side pocket and pots the 8-ball to win the rack!', shot: 0.38, who: w5, act: [[1.4, 'a', 'cueStroke', { touch: false, snd: 'clack' }], [4.6, 'a', 'armUp', { touch: false }]],
            ball: [[0.01, [0.03, Y, -0.85]], [1.4, [0.03, Y, -0.85]], [1.75, [-0.211, Y, -0.55]], [2.8, [-0.3, Y, -0.32], { ease: 'out' }]], snd: [[1.75, 'clack'], [2.6, 'cheer']], score: [[2.7, sc(5, 4)]], banner: [[2.7, '8号球进袋：红方赢这一局|8-ball in: Red wins the rack', '#1668d6', 4]],
            mark: [{ pts: [[-0.25, BED + 0.01, -0.5], [-0.63, BED + 0.01, -0.03]], color: '#fff' }], cam: { at: [0, 0.85, -0.4], az: 40, el: 30, dist: 4.1 } }
        ];
      }
    });
  })();

  /* ================================================================ darts */
  (function () {
    var BZ = -1.2, OC = BZ + 2.37, BY = 1.73;
    H.loops.dartAim = function (t) { return P({ y: 0.93, twist: 0.55, lean: 0.12, rh: [-0.1, 1.68, 0.36 + Math.sin(t * 5) * 0.02], lh: [0.28, 1.02, 0.12], rf: [-0.05, 0, 0.18], lf: [0.12, 0, -0.24] }); };
    H.loops.dartStand = function (t) { return P({ y: 0.93 + Math.sin(t * 2) * 0.004, rh: [-0.2, 1.05, 0.28], lh: [0.12, 1.02, 0.28] }); };
    H.actions.dartThrow = { dur: 1.1, limb: 'none', wind: { rh: [-0.09, 1.7, 0.24] }, hit: { rh: [-0.1, 1.77, 0.62], lean: 0.18 }, follow: { rh: [-0.1, 1.62, 0.74], lean: 0.2 } };
    function boardTex() {
      var c = document.createElement('canvas'); c.width = c.height = 1024; var g = c.getContext('2d'), k = 512 / 0.2255, N = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
      g.fillStyle = '#16181c'; g.fillRect(0, 0, 1024, 1024); g.translate(512, 512);
      N.forEach(function (n, i) {
        var a0 = (i - 0.5) * PI / 10 - PI / 2, a1 = a0 + PI / 10, dark = i % 2 === 0;
        [[0.170, dark ? '#d3242b' : '#12894a'], [0.162, dark ? '#1b1c1f' : '#f3e3bd'], [0.107, dark ? '#d3242b' : '#12894a'], [0.099, dark ? '#1b1c1f' : '#f3e3bd']].forEach(function (r) { g.fillStyle = r[1]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r[0] * k, a0, a1); g.fill(); });
        g.strokeStyle = '#c9ced6'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a0) * 0.17 * k, Math.sin(a0) * 0.17 * k); g.stroke();
        var am = a0 + PI / 20; g.fillStyle = '#f5f6f8'; g.font = 'bold 62px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), Math.cos(am) * 0.197 * k, Math.sin(am) * 0.197 * k);
      });
      [0.17, 0.162, 0.107, 0.099].forEach(function (r) { g.beginPath(); g.arc(0, 0, r * k, 0, 7); g.stroke(); });
      g.fillStyle = '#12894a'; g.beginPath(); g.arc(0, 0, 0.0159 * k, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#d3242b'; g.beginPath(); g.arc(0, 0, 0.0064 * k, 0, 7); g.fill();
      var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
    }
    function dart(K, col) { /* tip at the origin, body along -y */
      var g = K.group([0, 0, 0]), M = K.m;
      K.cyl(0.0012, 0.0012, 0.04, M.steel(), [0, -0.02, 0], { p: g, seg: 8 }); K.cyl(0.004, 0.0035, 0.055, M.metal('#c8a24a'), [0, -0.067, 0], { p: g, seg: 14 }); K.cyl(0.0022, 0.0026, 0.04, M.black(), [0, -0.114, 0], { p: g, seg: 10 });
      [0, PI / 2].forEach(function (a) { K.extrude([[-0.019, -0.128], [0.019, -0.128], [0.019, -0.155], [0.005, -0.172], [-0.005, -0.172], [-0.019, -0.155]], 0.0012, M.gloss(col), [0, 0, 0], { p: g, ry: a, bevel: 0 }); });
      g.scale.setScalar(1.15); return g;
    }
    var T20 = [0.006, BY + 0.103], S20 = [-0.012, BY + 0.135], D20 = [-0.006, BY + 0.166];
    H.item({
      id: 'darts', fam: 'precision', region: 'europe', e: '🎯', n: '飞镖|Darts',
      what: '站在投掷线后，把飞镖投向圆形镖靶。常见玩法是从501分往下减，先刚好减到0的人赢。|Stand behind the oche and throw darts at a round board. In 501 you count down; the first to reach exactly zero wins.',
      how: ['双方各投一镖，离靶心近的人先开始。|Each player throws one dart at the bull; the closer one starts.', '站在投掷线后，每轮投三镖。|Stand behind the oche and throw three darts per turn.', '从501分减去这三镖的得分。|Subtract the three-dart score from 501.', '瞄准三倍区能很快减分：三倍20是60分。|Aim at trebles to score fast: treble 20 is 60.', '最后一镖要投中“双倍”，并且刚好减到0。|The last dart must land in a double and bring the score to exactly zero.'],
      rules: ['靶心高1.73米；投掷线离靶面2.37米。|The bull is 1.73 m high; the oche is 2.37 m from the face of the board.', '最外窄圈是双倍，中间窄圈是三倍。|The thin outer ring scores double, the inner thin ring treble.', '内靶心50分，外靶心25分。|The inner bull scores 50, the outer bull 25.', '掉下来的镖不能重投，也不算分。|A dart that falls out scores nothing and is not thrown again.', '减过头、剩1分或没用双倍结束，叫“爆镖”，本轮作废。|Going below zero, leaving 1, or not ending on a double is a “bust”: the turn doesn’t count.'],
      score: '一轮最高180分（三个三倍20）。减到0赢一“局”（leg），再按规定局数或盘数定胜负。|The most in one turn is 180 (three treble 20s). Reaching zero wins a leg; matches are played over legs or sets.',
      fouls: ['脚踩到或越过投掷线。|A foot on or over the oche.', '没轮到自己就投，或一轮投超过三镖。|Throwing out of turn, or more than three darts in a turn.', '取镖前用手碰分。|Touching the darts before the score is recorded.'],
      field: '投掷线到靶面2.37米；镖靶直径约45厘米，得分区直径约34厘米。|2.37 m from oche to board; the board is about 45 cm across, with a scoring area of about 34 cm.', equip: '三支飞镖（每支最重50克）、镖靶、投掷垫。|Three darts (each no more than 50 g), a board, a throwing mat.',
      squad: '一对一；也有双打和团体。|One against one; also pairs and teams.', time: '不限时，一局501通常约5–15分钟。|No fixed time; a leg of 501 usually takes about 5–15 minutes.', hist: '起源于英国的酒馆游戏；现在的数字排列一般认为在1896年左右出现，20世纪传遍世界。|Grew up as a pub game in Britain; today’s order of numbers is usually dated to about 1896, and the game spread worldwide in the 20th century.', year: 1896, place: ['兰开夏, 英国|Lancashire, England', 53.75, -2.48],
      comps: ['PDC 世界锦标赛|PDC World Championship', 'WDF 世界锦标赛与世界杯|WDF World Championships and World Cup', '超级联赛|Premier League'], safety: '投镖时，靶前和两侧不能有人；小孩用磁吸或软头飞镖。|Nobody stands in front of or beside the board; children should use magnetic or soft-tip darts.',
      tips: ['身体不动，只动前臂。|Keep your body still; only the forearm moves.', '每次用同样的力气和节奏。|Use the same force and rhythm every time.', '投完手指指向目标。|Finish with your fingers pointing at the target.'],
      quiz: [['三倍20是多少分？|How much is treble 20?', ['60分|60', '40分|40', '20分|20'], 0, '20×3=60。|20 × 3 = 60.'], ['501的最后一镖要投中什么？|What must the last dart of 501 hit?', ['双倍区|A double', '三倍区|A treble', '任何地方|Anywhere'], 0, '必须用双倍刚好减到0，内靶心也算双倍。|You must finish on a double; the inner bull counts as one.'], ['投掷线离靶面多远？|How far is the oche from the board?', ['2.37米|2.37 m', '1米|1 m', '5米|5 m'], 0, '标准距离是2.37米。|The standard distance is 2.37 m.']],
      calls: [['剩32分，一镖投中双倍16。|32 left, and the dart lands in double 16.', false, '刚好到0又是双倍，赢了。|Exactly zero on a double: leg won.'], ['剩20分，却投中了三倍20。|20 left, but the dart hits treble 20.', true, '超过了，爆镖，回到20分。|Too many: a bust. The score goes back to 20.'], ['裁判警告过后，脚还是踩过投掷线。|After a warning, a foot is still over the oche.', true, '这样投出的镖不算分。|Darts thrown like that do not score.']],
      body: { n: '世界飞镖联合会 WDF|World Darts Federation (WDF)', url: 'https://site.dartswdf.com/wp-content/uploads/2020/05/2018-02-28_WDF_Playing_and_Tournament_Rules_rev20.pdf', ok: '靶心高度、2.37米、三镖一轮、双倍结束、爆镖、掉镖、越线处理、镖的重量上限（第20修订版）。|Bull height, 2.37 m, three darts a turn, double finish, bust, fallen darts, foot over the oche, maximum dart weight (20th revised edition).', no: '这是2018年的版本，没找到更新版来核对；镖靶直径和历史属一般知识。|That is the 2018 edition and no later one was checked; board diameter and history are general knowledge.' },
      cmp: { side: 1, len: 2.37, wid: 0.9, olympic: false }, wiki: ['Darts', '飛鏢'], media: 'darts player dartboard',
      ctrl: { n: '投掷力量|Throw strength', min: 1, max: 3, step: 1, val: 2, names: ['太轻|Too soft', '刚好|Just right', '太大|Too hard'] },
      out: function (v) { return [['落点|Lands in', ['单倍3|Single 3', '三倍20|Treble 20', '靶外|Off the scoring area'][v - 1]], ['这一镖|This dart', ['3', '60', '0'][v - 1]]]; },
      view: { at: [0.05, 1.3, 0.1], dist: 4.1, az: 48, el: 12 }, top: { dist: 5.5, at: [0, 1, 0.3] }, ref: [1.2, 1.7, -0.6], ump: [1.2, 1.7, -0.6], eye: 'a', look: [0, 1.75, BZ], sound: 'crowd', hitSound: 'thud', shadow: 6,
      ball: { type: 'none', trail: 0.006, point: true },
      players: [
        { id: 'a', pos: [-0.1, OC + 0.42], face: 180, base: 'dartAim', shirt: '#d62f36', shorts: '#1b1e27', long: true, shoes: '#111', n: 1 },
        { id: 'b', pos: [-1.0, 2.75], face: 160, base: 'dartStand', shirt: '#2b6fd6', shorts: '#1b1e27', long: true, shoes: '#111', n: 2, i: 3 },
        { id: 'u', pos: [-1.25, -0.85], face: 60, base: 'stand', shirt: '#f1f3f5', shorts: '#1b1e27', vest: '#2b2f3a', long: true, noDisc: true, i: 2 }
      ],
      venue: function (K, V) {
        var M = K.m;
        V.ground({ tex: 'plain', color: '#49505e', size: 30 });
        K.box(1.1, 0.02, 3.4, M.rubber('#1f2330'), [0, 0.0, 0.45], { r: 0 });
        K.box(0.92, 0.038, 0.05, M.gloss('#f2c21a'), [0, 0.03, OC - 0.025]);
        K.box(4.2, 2.9, 0.1, M.matte('#22355c'), [0, 1.45, BZ - 0.13], { r: 0 }); K.box(4.2, 0.1, 0.16, M.gloss('#f2c21a'), [0, 2.95, BZ - 0.12]);
        K.cyl(0.36, 0.36, 0.05, M.matte('#c0272d'), [0, BY, BZ - 0.05], { rx: PI / 2 }); K.cyl(0.2255, 0.2255, 0.038, M.matte('#16181c'), [0, BY, BZ - 0.02], { rx: PI / 2 });
        var f = new T.Mesh(new T.CircleGeometry(0.2255, 64), new T.MeshStandardMaterial({ map: boardTex(), roughness: 0.85 })); f.position.set(0, BY, BZ + 0.0005); f.receiveShadow = true; K.root.add(f);
        K.torus(0.42, 0.018, M.glow('#fff6da', 0.9), [0, BY, BZ + 0.16]); [0.8, 2.35, 3.9, 5.5].forEach(function (a) { K.rod([Math.cos(a) * 0.42, BY + Math.sin(a) * 0.42, BZ + 0.16], [Math.cos(a) * 0.42, BY + Math.sin(a) * 0.42, BZ - 0.08], 0.008, M.metal()); });
        /* scoreboard drawn live */
        K.screen(0.95, 0.75, function (g, w, h, S) {
          var a = [[501], [441], [421], [S.v === 1 ? 418 : S.v === 2 ? 361 : 421], [40]][S.step][0]; if (S.step === 0 && S.tau > 2.1) a = 441; if (S.step === 1 && S.tau > 1.9) a = 421; if (S.step === 2) a = S.tau > 1.9 ? [418, 361, 421][S.v - 1] : 421; if (S.step === 3) a = 180; if (S.step === 4) a = S.tau > 2 ? 0 : 40;
          g.fillStyle = '#0f1624'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 54px sans-serif'; g.fillStyle = '#ff6b6b'; g.fillText('红 Red', w * 0.27, 60); g.fillStyle = '#74a9ff'; g.fillText('蓝 Blue', w * 0.74, 60); g.fillStyle = '#ffd43b'; g.font = 'bold 130px sans-serif'; g.fillText(String(a), w * 0.27, h * 0.6); g.fillText(S.step < 3 ? '501' : S.step === 3 ? '220' : '84', w * 0.74, h * 0.6);
        }, [1.25, 1.95, BZ - 0.07]);
        V.hall({ w: 12, l: 14, h: 4.5, color: '#4a546b', stripe: '#1d2433' }); V.stands({ w: 7, l: 8.4, rows: 3, sides: 'nw' });
        K.box(0.6, 0.95, 0.4, M.wood('#7a4a26'), [-0.85, 0.475, 1.6]);
        /* darts already in the board, by step */
        var fixed = [[0, 1], [2.2, 9]].length && [{ p: T20, s: [1, 2] }, { p: S20, s: [2] }, { p: [0.03, BY - 0.02], s: [3] }].map(function (o) { var d = dart(K, '#d62f36'); d.position.set(o.p[0], o.p[1], BZ - 0.012); d.rotation.x = -PI / 2 - 0.08; return [d, o.s]; });
        var live = dart(K, '#ff4d4d'), added = false, dir = new T.Vector3();
        K.on(function (S, play) {
          fixed.forEach(function (f) { f[0].visible = f[1].indexOf(S.step) >= 0; });
          if (!added) { play.ball.obj.add(live); added = true; live.position.set(0, 0, 0); }
          var h = held(S, play), p0 = play.ballAt(S.step, Math.max(0, S.tau - 0.02)), p1 = play.bp;
          dir.set(0, 0, -1); if (h) { dir.set(0, 0.12, -1); live.position.set(0, 0.085, 0); } else { live.position.set(0, 0, 0); dir.set(0, -0.08, -1); if (p0 && p1 && p1.distanceTo(p0) > 0.01) dir.copy(p1).sub(p0); }
          play.ball.obj.quaternion.setFromUnitVectors(UP, dir.normalize());
        });
        K.label('靶心高 1.73 米|Bull 1.73 m high', [0.25, BY, BZ + 0.05], { to: 0 }); K.label('投掷线 2.37 米|Oche 2.37 m', [0.4, 0.06, OC], { to: 0 });
        K.label('三倍区|Treble ring', [0.103, BY + 0.01, BZ + 0.02], { from: 1, to: 2 }); K.label('双倍区|Double ring', [0.166, BY - 0.02, BZ + 0.02], { from: 4 }); K.label('投掷线|Oche', [0.4, 0.06, OC], { from: 3, to: 3 });
      },
      play: function (v) {
        var rel = [-0.005, 1.785, OC + 0.42 - 0.72];
        function fly(p, h, t) { return [[0.01, 'a:rh'], [1.4, 'a:rh'], [1.43, rel], [1.43 + (t || 0.42), [p[0], p[1], BZ - 0.012], { h: h }]]; }
        var tgt = [[0.01, BY - 0.125], [0.012, BY + 0.101], [0.03, BY + 0.275]][v - 1];
        var res = [['太轻：飞镖往下掉，只投中下面的单倍3。|Too soft: the dart drops and hits only single 3 at the bottom.', '3分|3', '#e8590c'], ['力量刚好：又一支三倍20，60分！这一轮共140分。|Just right: another treble 20 for 60! That makes 140 for the turn.', '三倍20：60分！|Treble 20: 60!', '#2f9e44'], ['太大力：飞镖飞高，插在得分区外，0分。|Too hard: the dart sails high and sticks outside the scoring area. No score.', '0分|No score', '#d9480f']][v - 1];
        var left = [418, 361, 421][v - 1], bc = { at: [0, 1.7, -0.95], az: 24, el: 6, dist: 1.35 };
        return [
          { d: 4.4, c: '开始：红方站在投掷线后，瞄准三倍20，投出第一镖，得60分。|Start: behind the oche, Red aims at treble 20 and throws the first dart: 60 points.', shot: 0.335, score: [[0, '红 501 : 501 蓝|Red 501 : 501 Blue'], [2.0, '红 441 : 501 蓝|Red 441 : 501 Blue']], act: [[1.42, 'a', 'dartThrow', { touch: false, snd: 'swish' }]], ball: fly(T20, 0.05), snd: [[1.85, 'thud']], banner: [[2.1, '三倍20 = 60|Treble 20 = 60', '#c92a2a', 1.8]], cam: { at: [0.05, 1.3, 0.2], az: 58, el: 9, dist: 3.6 } },
          { d: 4.2, c: '第二镖：投中单倍20。501分是往下减的，现在剩421分。|Second dart: a single 20. In 501 you count down, so 421 are left.', shot: 0.6, act: [[1.42, 'a', 'dartThrow', { touch: false, snd: 'swish' }]], ball: fly(S20, 0.05), snd: [[1.85, 'thud']], score: [[1.9, '红 421 : 501 蓝|Red 421 : 501 Blue']], cam: bc },
          { d: 4.6, c: res[0], slow: 0.5, shot: 0.55, act: [[1.42, 'a', 'dartThrow', { touch: false, snd: 'swish' }]].concat(v === 2 ? [[3.4, 'a', 'cheer']] : []), ball: fly(tgt, v === 1 ? 0.12 : v === 2 ? 0.05 : 0.02, v === 1 ? 0.55 : v === 2 ? 0.42 : 0.32), snd: [[1.85, 'thud']].concat(v === 2 ? [[2.1, 'cheer']] : []), banner: [[2.0, res[1], res[2]]], score: [[2.0, '红 ' + left + ' : 501 蓝|Red ' + left + ' : 501 Blue']], ring: [[2.0, [tgt[0], tgt[1] - 0.04, BZ + 0.03], res[2], 0.001]], cam: bc, close: { follow: 'ball', az: 28, el: 6, dist: 0.75 } },
          { d: 4.8, c: '犯规示例：红方身体前倾，脚越过了投掷线。警告后再这样投，飞镖不算分。|Foul: Red leans in and a foot crosses the oche. After a warning, darts thrown like this do not count.', shot: 0.5, who: { a: [[0.01, [-0.1, OC + 0.42]], [1.2, [-0.1, OC + 0.02]], [4.4, [-0.1, OC + 0.42]]] },
            act: [[2.0, 'a', 'dartThrow', { touch: false, snd: 'swish' }], [2.9, 'u', 'armOut']], ball: [[0.01, 'a:rh'], [1.98, 'a:rh'], [2.01, [-0.005, 1.785, OC - 0.68]], [2.35, [-0.09, BY + 0.05, BZ - 0.012], { h: 0.03 }]], score: [[0, '红 180 : 220 蓝|Red 180 : 220 Blue']], ring: [[1.2, [0.02, 0.05, OC - 0.14], '#ff3b30', 0.2]], banner: [[2.4, '越线：不算分|Over the oche: no score', '#d6336c']], snd: [[2.5, 'whistle']], cam: { at: [0, 0.75, 0.75], az: 62, el: 8, dist: 2.9 } },
          { d: 5, c: '结束：红方剩40分，一镖投中双倍20，刚好减到0，赢下这一局！|The end: with 40 left, Red hits double 20. Exactly zero, and the leg is won!', shot: 0.62, who: { a: [[0.01, [-0.1, OC + 0.42]]], b: [[2.8, [-1.0, 2.75]], [3.8, [-0.8, 2.3]]] }, act: [[1.42, 'a', 'dartThrow', { touch: false, snd: 'swish' }], [3.1, 'a', 'cheer']], ball: fly(D20, 0.05),
            score: [[0, '红 40 : 84 蓝|Red 40 : 84 Blue'], [2.0, '红 0 : 84 蓝|Red 0 : 84 Blue']], snd: [[1.85, 'thud'], [2.1, 'cheer']], banner: [[2.0, '双倍20！红方赢这一局|Double 20! Red wins the leg', '#1668d6', 4]], cam: { at: [0.05, 1.45, 0.3], az: 38, el: 10, dist: 3.7 } }
        ];
      }
    });
  })();
  //NEXT
})();
