/* World Sports 360 — big-field ball sports, part A: football, futsal, handball, rugby union, rugby league,
   American football, Australian rules, Gaelic football. */
(function () {
  'use strict';
  var H = window.S360, T = window.THREE, PI = Math.PI;
  var RED = '#e03131', BLUE = '#1c6dd0', NAVY = '#1d2b45', DARK = '#111827';

  /* ---------- small helpers for scripting ---------- */
  function sc(a, b) { return '红 ' + a + ' : ' + b + ' 蓝|Red ' + a + ' : ' + b + ' Blue'; }
  /* hold a pose from time t on; it fades in during the `fade` seconds before t */
  function pose(t, id, p, fade) { var d = (fade || 0.35) / 0.3; return [t + 0.2 * d, id, 'pose', { p: p, dur: d, hold: true }]; }
  function free(t, id) { return pose(t, id, {}, 0.3); }
  function carry(t, id) { return pose(t, id, { rh: [-0.13, 1.1, 0.3], lh: [0.13, 1.1, 0.3] }, 0.3); }
  function tuck(t, id) { return pose(t, id, { rh: [-0.2, 1.12, 0.2] }, 0.3); }
  function prone(t, id, fade) { return pose(t, id, { pitch: 1.42, lift: -0.72, y: 0.9, head: -0.5, rh: [-0.2, 1.6, 0.15], lh: [0.25, 1.5, 0.15], rf: [-0.14, 0.05, -0.1], lf: [0.14, 0.1, -0.05] }, fade || 0.5); }
  function wrap(t, id, fade) { return pose(t, id, { pitch: 0.85, lift: -0.28, y: 0.86, head: -0.4, rh: [-0.24, 1.5, 0.35], lh: [0.24, 1.5, 0.35], rf: [-0.16, 0.05, -0.3], lf: [0.14, 0.2, 0.05] }, fade || 0.4); }
  function lat(t, id, dir) { return [t, id, 'pose', { p: { twist: dir * 0.7, lean: 0.2, rh: [dir * 0.42 - 0.1, 1.12, 0.32], lh: [dir * 0.42 + 0.1, 1.12, 0.32] }, dur: 0.7 }]; }
  /* full-length keeper dive, hands at height y; dir = +1 towards the keeper's left. Put the keeper 1 m short of the ball. */
  function dive(t, id, dir, y) {
    return [pose(t, id, { roll: -dir * 1.2, y: 0.9, lift: Math.max(-0.55, y - 0.39 - 0.9), head: -0.1, rh: [-0.1, 1.98, 0.16], lh: [0.1, 1.98, 0.16], rf: [-0.2, 0.05, -0.2], lf: [0.16, 0.2, 0.1] }, 0.35),
      pose(t + 0.75, id, { roll: -dir * 1.5, y: 0.9, lift: -0.7, head: -0.1, rh: [-0.1, 1.9, 0.2], lh: [0.1, 1.9, 0.2], rf: [-0.16, 0.05, -0.15], lf: [0.14, 0.1, 0.1] }, 0.4)];
  }
  function hands(t, id) { return pose(t, id, { rh: [-0.05, 1.12, 0.52], lean: 0.12 }, 0.5); }
  /* after every update: a held ball sits in the real hand and does not spin; long balls point the way they fly.
     step.grip = [[t0, t1, playerId, 'rh'|'lh'|'hands']] */
  function live(K, long) {
    var v = new T.Vector3(), a = new T.Vector3(), Z = new T.Vector3(0, 0, 1), q = new T.Quaternion();
    K.on(function (S, play) {
      var st = play.steps()[S.step], g = null, b = play.ball;
      (st.grip || []).forEach(function (x) { if (S.tau >= x[0] && S.tau <= x[1]) g = x; });
      if (g && b) {
        var ac = play.actors[g[2]];
        ac.a.world(g[3] || 'hands', v);
        b.obj.visible = true; b.obj.position.copy(v); if (play.bp) play.bp.copy(v); else play.bp = v.clone();
        b.obj.rotation.set(0, ac.obj.rotation.y + (g[4] || 0), 0);
      } else if (long && b && b.obj.visible) {
        var n = play.ballAt(S.step, S.tau + 0.03), p = play.ballAt(S.step, Math.max(0, S.tau - 0.03));
        if (n && p) {
          a.copy(n).sub(p);
          if (a.length() < 0.03) b.obj.rotation.set(st.tee ? -PI / 2 + 0.25 : 0, 0.5, 0);
          else if (st.spiral) { q.setFromUnitVectors(Z, a.normalize()); b.obj.quaternion.copy(q); }
          else b.obj.rotation.set(-S.tau * 9, Math.atan2(a.x, a.z), 0);
        }
      }
    });
  }
  function R(id, pos, n, o) { var p = { id: id, pos: pos, face: 180, shirt: RED, shorts: NAVY, socks: RED, n: n, i: n % 6 }; for (var k in o) p[k] = o[k]; return p; }
  function B(id, pos, n, o) { var p = { id: id, pos: pos, face: 0, shirt: BLUE, shorts: '#f1f3f5', socks: BLUE, n: n, i: (n + 3) % 6 }; for (var k in o) p[k] = o[k]; return p; }
  function U(pos, o) { var p = { id: 'u', pos: pos, base: 'stand', shirt: '#212529', shorts: '#212529', long: true, noDisc: true, i: 4 }; for (var k in o) p[k] = o[k]; return p; }
  function at(p, o) { return [0.01, p, o]; }

  /* ================= FOOTBALL ================= */
  H.item({
    id: 'football', fam: 'ball', region: 'europe', e: '⚽',
    n: '足球|Football (Soccer)',
    what: '两队各11人，用脚、头和身体把球送进对方球门。除守门员外不能用手。|Two teams of 11 use feet, head and body to put the ball in the other goal. Only the goalkeeper may use hands.',
    how: ['在中圈开球，双方各站在自己的半场。|Kick off from the centre spot with each team in its own half.', '用传球和带球向前推进。|Move forward by passing and dribbling.', '从边路传中，或从中路直塞给前锋。|Cross from the wing or slide a pass through the middle to a striker.', '射门或头球攻门。|Shoot, or head the ball at goal.', '丢球后马上回防；时间到，进球多的一队赢。|After losing the ball, get back and defend. When time is up, more goals wins.'],
    rules: ['每队最多11人上场，其中1人是守门员；少于7人不能比赛。|Up to 11 a side including one goalkeeper; no match with fewer than 7.', '球的整体越过两门柱之间、横梁之下的球门线才算进球。|The whole ball must cross the goal line between the posts and under the bar.', '2026/27赛季起：掷界外球或球门球故意拖延，裁判用手势倒数5秒，超时换对方掷球，或判角球。|From 2026/27: if a throw-in or goal kick is deliberately delayed, the referee counts down 5 seconds; too late means the other side’s throw or a corner.', '守门员用手控球超过8秒，判给对方角球。|A goalkeeper who holds the ball for over 8 seconds gives away a corner.', '越位：传球瞬间，进攻球员比球和倒数第二名防守者更靠近对方球门线，并参与比赛。|Offside: when the pass is played, an attacker is nearer the goal line than the ball and the second-last defender, and joins in play.'],
    score: '球整体越过球门线得1分（1球）。|A goal, worth 1, counts when the whole ball crosses the line.',
    fouls: ['绊人、推人、拉人或踢人：直接任意球。|Tripping, pushing, holding or kicking an opponent: direct free kick.', '在自己罚球区内犯这些规：罚点球。|The same foul inside your own penalty area: penalty kick.', '故意手球。|Deliberate handball.', '越位：间接任意球。|Offside: indirect free kick.', '危险或反复犯规：黄牌；严重犯规：红牌。|Reckless or repeated fouls: yellow card. Serious foul play: red card.'],
    field: '国际比赛场地长100–110米、宽64–75米（常见105×68米）；球门宽7.32米、高2.44米；罚球点距球门11米。|International pitch 100–110 m by 64–75 m (often 105 × 68 m); goal 7.32 × 2.44 m; penalty mark 11 m out.',
    equip: '足球（5号）、球衣、护腿板、足球鞋；守门员戴手套。|Size 5 ball, kit, shin guards, boots; gloves for the goalkeeper.',
    squad: '每队11人：守门员、后卫、中场、前锋。正式比赛最多换5人。|11 a side: goalkeeper, defenders, midfielders, forwards. Up to 5 substitutes in official competitions.',
    time: '上下半场各45分钟，加补时；中场休息最多15分钟。|Two 45-minute halves plus added time; half-time up to 15 minutes.',
    hist: '古代许多地方都有踢球游戏，例如中国的蹴鞠。现代规则1863年在伦敦统一。|Kicking games are ancient, such as China’s cuju. The modern rules were agreed in London in 1863.',
    year: 1863, place: ['伦敦, 英国|London, England', 51.51, -0.12],
    comps: ['国际足联世界杯（男、女）|FIFA World Cup (men and women)', '奥运会|Olympic Games', '洲际杯赛，如亚洲杯、欧洲杯|Continental cups such as the Asian Cup and the Euros', '各国联赛|National leagues'],
    safety: '戴护腿板；热身大腿和脚踝；头部被撞后立刻停止比赛。球门一定要固定好。|Wear shin guards; warm up thighs and ankles; stop at once after a knock to the head. Goals must be anchored.',
    tips: ['传球用脚内侧，支撑脚对准目标。|Pass with the inside of the foot; point the standing foot at the target.', '射门时身体稍向前压，球就不会飞高。|Lean slightly over the ball when shooting to keep it down.', '接球前先抬头看一眼。|Look up before the ball reaches you.'],
    quiz: [['球压在球门线上，还有一小部分没过线，算进球吗？|The ball is on the goal line with a small part not over. Goal?', ['不算|No goal', '算|Goal', '重踢|Replay'], 0, '整个球都要越过球门线。|The whole ball must be over the line.'],
      ['守门员用手抱球太久（超过8秒）会怎样？|What happens if a keeper holds the ball for more than 8 seconds?', ['对方开角球|Corner to the other side', '点球|Penalty', '没事|Nothing'], 0, '现在的规则是判角球。|The current law gives a corner kick.'],
      ['点球离球门多远？|How far is the penalty mark from goal?', ['11米|11 m', '9.15米|9.15 m', '16.5米|16.5 m'], 0, '罚球点距球门线11米。|The mark is 11 m from the goal line.']],
    calls: [['防守球员铲球先碰到球，动作不鲁莽，对方没有被绊倒。|A defender slides, plays the ball first without being careless, and nobody is tripped.', false, '干净的抢球不是犯规。|A clean tackle is not a foul.'],
      ['防守者在罚球区内没碰到球，却绊倒了前锋。|Inside the area, a defender misses the ball and trips the striker.', true, '判罚点球。|It is a penalty kick.'],
      ['球员直接接队友掷的界外球时站在“越位位置”。|A player receives a throw-in straight from a team-mate while in an “offside position”.', false, '直接接界外球没有越位。|There is no offside directly from a throw-in.']],
    body: { n: '国际足球协会理事会 IFAB|The International Football Association Board (IFAB)', url: 'https://downloads.theifab.com/downloads/laws-of-the-game-202627-double-pages?l=en',
      ok: '2026/27版：场地和球门尺寸、11人与最少7人、两个45分钟、5名替补、整球过线、8秒角球；5秒倒数见IFAB修改页面。|2026/27 edition: pitch and goal sizes, 11 players and minimum 7, two 45-minute halves, 5 substitutes, whole ball over the line, 8-second corner; the 5-second countdown is from IFAB’s law-changes page.',
      no: '越位和犯规条款（第11、12章）的原文没有读到，按一般知识写。|The full text of Laws 11 and 12 (offside, fouls) was not read; those points are general knowledge.' },
    cmp: { side: 11, len: 105, wid: 68, olympic: true },
    wiki: ['Association football', '足球'], media: 'association football match',
    ctrl: { n: '射门力量|Shot power', min: 1, max: 3, step: 1, val: 2, names: ['太轻|Too soft', '刚好|Just right', '太大|Too hard'] },
    out: function (v) { return [['结果|Result', ['守门员接住|Saved', '进球|Goal', '高出横梁|Over the bar'][v - 1]], ['球的高度|Ball height', ['贴地滚动|Along the ground', '约1.9米|About 1.9 m', '高过2.44米|Above 2.44 m'][v - 1]]]; },
    view: { at: [0, 1, -44], dist: 14, az: 28, el: 14 }, top: { dist: 46, at: [0, 0, -38] }, ref: [9, 1.75, -36], ump: [9, 1.75, -36], look: [0, 1.2, -52],
    eye: 'a', sound: 'crowd', hitSound: 'kick', ball: { type: 'football', scale: 1.15, trail: 0.09 },
    players: [R('a', [0.5, 0.6], 9, { face: 90 }), R('b', [-1, 8.5], 8), R('w', [12, 3], 7), R('e', [-9, 2], 11),
      B('d', [4, -11], 4), B('m', [-4, -11], 6), B('h', [9, -14], 3), B('g', [0, -51.8], 1, { shirt: '#f59f00', shorts: '#212529', socks: '#212529', longSleeves: true, gloves: '#f8f9fa', gloveR: 0.06 }), U([6.5, 5], { shirt: '#f2d024' })],
    venue: function (K, V) {
      V.ground({ tex: 'grass', color: '#3f7f33', size: 260 });
      V.field({ w: 68, l: 105, margin: 4, tex: 'grass', color: '#4c9a3b', ppm: 26, stripes: 5.5, draw: function (g) {
        var L = 0.12; g.box(0, 0, 68, 105, { lw: L }); g.line(-34, 0, 34, 0, L); g.circle(0, 0, 9.15, { lw: L }); g.spot(0, 0, 0.2);
        [-1, 1].forEach(function (s) {
          g.rect(-20.16, s > 0 ? 36 : -52.5, 40.32, 16.5, { lw: L }); g.rect(-9.16, s > 0 ? 47 : -52.5, 18.32, 5.5, { lw: L }); g.spot(0, s * 41.5, 0.18);
          var q = Math.acos(5.5 / 9.15); if (s < 0) g.arc(0, -41.5, 9.15, PI / 2 - q, PI / 2 + q, { lw: L }); else g.arc(0, 41.5, 9.15, -PI / 2 - q, -PI / 2 + q, { lw: L });
          g.arc(-34, s * 52.5, 1, s < 0 ? 0 : -PI / 2, s < 0 ? PI / 2 : 0, { lw: L }); g.arc(34, s * 52.5, 1, s < 0 ? PI / 2 : PI, s < 0 ? PI : PI * 1.5, { lw: L });
        });
      } });
      V.goal({ w: 7.44, h: 2.5, d: 2, z: -52.5 }); V.goal({ w: 7.44, h: 2.5, d: 2, z: 52.5 });
      [[-34, -52.5], [34, -52.5], [-34, 52.5], [34, 52.5]].forEach(function (p) { K.rod([p[0], 0, p[1]], [p[0], 1.5, p[1]], 0.025, K.m.plastic('#f8f9fa')); K.box(0.4, 0.28, 0.02, K.m.matte('#e8590c'), [p[0] + 0.2, 1.36, p[1]]); });
      V.stands({ w: 78, l: 115, rows: 7, sides: 'nw' });
      live(K);
      K.label('球门 7.32×2.44 米|Goal 7.32 × 2.44 m', [-2.6, 2.75, -52.5], { from: 2 }); K.label('罚球点 11 米|Penalty mark 11 m', [0, 0.05, -41.5], { from: 2 });
      K.label('中圈半径 9.15 米|Centre circle 9.15 m', [-7, 0.05, -5.9], { to: 0 }); K.label('罚球区|Penalty area', [16, 0.05, -36], { from: 1, to: 1 });
    },
    play: function (v) {
      var r = [{ c: '射门太轻：球贴地慢慢滚，守门员轻松抱住。|Too soft: the ball rolls slowly and the goalkeeper gathers it easily.', b: '守门员扑住|Saved', col: '#e8590c', s: sc(0, 0) },
        { c: '力量刚好：球飞向球门远角，整个球越过门线。进球！|Just right: the ball flies into the far corner, fully over the line. Goal!', b: '进球！|GOAL!', col: '#2f9e44', s: sc(1, 0) },
        { c: '力量太大、身体后仰：球高出横梁，对方开球门球。|Too hard and leaning back: the ball sails over the bar. Goal kick to Blue.', b: '高出横梁|Over the bar', col: '#d9480f', s: sc(0, 0) }][v - 1];
      var s = v === 2 ? 1 : 0;
      return [
        { d: 5, shot: 0.21, c: '开球：红方从中点把球传出，蓝方要站在中圈外、自己的半场。|Kick-off: Red plays the ball from the centre spot. Blue stays outside the circle in its own half.',
          score: [[0, sc(0, 0)]], snd: [[0.4, 'whistle']], ball: [[0.01, [0, 0.12, 0]], [1.05, [0, 0.12, 0]], [2.3, [-0.8, 0.12, 7.9], { ease: 'out' }], [2.9, [-0.8, 0.12, 7.9]], [4.4, [11, 0.12, 0.6], { h: 0.4 }]],
          who: { a: [at([0.45, -0.25]), [1.1, [0.3, -0.25], { face: 0 }], [4.6, [1, -9], { face: 'ball' }]], w: [[1.5, [12, 2.6]], [4.4, [11.4, 1]]], d: [[2, [4, -11]], [4.8, [6, -8]]], m: [[2, [-4, -11]], [4.8, [-2, -8]]] },
          act: [[1.05, 'a', 'pass'], [2.95, 'b', 'pass', { reachMove: 1.2 }]], cam: { at: [1, 0.8, 0.5], az: 32, el: 24, dist: 14 } },
        { d: 5, shot: 0.72, c: '进攻：边锋带球过人，沿右路推进，然后把球传中。|Attack: the winger dribbles down the right side, beats a defender and crosses the ball.',
          ball: [[0.01, [23, 0.12, -24]], [1.2, [23.5, 0.12, -29.4], { ease: 'linear' }], [1.9, [25.2, 0.12, -32.6]], [3.6, [24.6, 0.12, -40.4]], [5, [5.0, 0.5, -38.4], { h: 3.4 }]],
          who: { w: [at([22.8, -23.2]), [1.2, [23.4, -28.6], { ease: 'linear' }], [1.9, [25, -31.8], { ease: 'linear' }], [3.6, [24.4, -39.8], { ease: 'linear' }]],
            h: [at([23.2, -33.5]), [1.4, [23, -31.4]], [2.2, [22.4, -32]], [3.7, [22.2, -38.4]]], a: [at([8, -27]), [5, [5.6, -36.9]]], e: [at([-10, -28]), [5, [-7, -38]]], d: [at([7, -37]), [5, [3.6, -40.6]]], m: [at([-2, -36]), [5, [-3, -41]]], b: [at([12, -22]), [5, [13, -32]]], u: [at([15, -20]), [5, [11, -31]]], g: [at([0, -51.6]), [5, [1.2, -51.6]]] },
          act: [[3.6, 'w', 'kick', { reachMove: 1 }]], cam: { follow: 'w', az: -35, el: 14, dist: 10 } },
        { d: 4.6, shot: 0.2, slow: 0.45, c: r.c,
          ball: [[0.01, [4.4, 0.12, -37.8]], [0.85, [3.9, 0.14, -38.6]]].concat(v === 1 ? [[2.3, [0.3, 0.35, -51.05], { ease: 'out' }], [2.8, 'g:hands']] : v === 2 ? [[1.65, [-2.9, 1.9, -52.7], { h: 0.35 }], [1.85, [-2.85, 1.6, -54.2]], [2.5, [-2.8, 0.13, -53.9], { ease: 'in' }]] : [[1.75, [-1.2, 4.4, -53.4], { h: 0.3 }], [2.3, [-2, 5, -60]], [2.6, null]]),
          grip: v === 1 ? [[2.35, 4.6, 'g', 'hands']] : null,
          who: { a: [at([5.2, -36.4]), [0.85, [4.1, -37.9], { ease: 'linear' }], [2.4, [2.6, -40]]], d: [at([3.0, -41.6]), [1, [2.5, -41]]], m: [at([-3, -41]), [1.2, [-3.4, -42]]], e: [at([-8, -37]), [1.6, [-6, -42]]], b: [at([10, -33])], u: [at([12, -34]), [2, [9, -36]]], w: [at([20, -40])], h: [at([13, -41])],
            g: [at([0.6, -51.4]), [1, [0.6, -51.4]], v === 1 ? [2.2, [0.3, -51.6]] : v === 2 ? [1.65, [-1.6, -51.7]] : [1.6, [-0.6, -51.7]]] },
          act: [[0.85, 'a', 'kick']].concat(v === 1 ? [pose(2.35, 'g', { y: 0.62, lean: 0.75, rh: [-0.12, 0.35, 0.5], lh: [0.12, 0.35, 0.5] }), pose(3.2, 'g', { rh: [-0.12, 1.15, 0.24], lh: [0.12, 1.15, 0.24] })] : v === 2 ? dive(1.65, 'g', -1, 1.75).concat([[2.4, 'a', 'cheer'], [2.6, 'e', 'cheer']]) : [[1.75, 'g', 'block', { touch: false }]]),
          banner: [[v === 1 ? 2.4 : 1.8, r.b, r.col]], score: [[1.8, r.s]], snd: v === 2 ? [[1.8, 'cheer'], [1.9, 'whistle']] : [], ring: v === 2 ? [[1.65, [-2.9, 1.9, -52.5], r.col, 0.4]] : [],
          cam: { at: [0.8, 1.2, -44.6], az: 24, el: 11, dist: 13.5 }, close: { follow: 'a', az: 75, el: 7, dist: 5 }, top: { at: [0, 0, -44], dist: 30 } },
        { d: 5, shot: 0.42, c: '犯规示例：蓝方在罚球区内铲球没碰到球，绊倒红方前锋：判罚点球。|Foul: Blue slides in the penalty area, misses the ball and trips the striker. Penalty kick.',
          ball: [[0.01, [-9.2, 0.12, -37.4]], [1.55, [-6.0, 0.12, -42.6], { ease: 'linear' }], [2.9, [-3.6, 0.12, -46.5], { ease: 'out' }]],
          who: { a: [at([-9.7, -36.6]), [1.55, [-6.6, -41.8], { ease: 'linear' }], [2.2, [-5.9, -43], { ease: 'out' }]], d: [at([-3, -43.4]), [1.5, [-5.7, -42.2], { ease: 'linear', face: [-7.5, -41.4] }]], g: [at([-0.6, -51.3])], m: [at([-1, -38])], e: [at([-13, -36]), [2, [-11, -40]]], u: [at([-13.2, -39.5]), [2.6, [-10, -41.5], { face: [0, -41.5] }]] },
          act: [[1.55, 'd', 'slide', { at: [-6.5, 0.12, -41.9], snd: 'thud', dur: 1.8 }], pose(1.95, 'a', { pitch: 0.7, y: 0.86, lift: -0.1, rh: [-0.5, 1.3, 0.4], lh: [0.5, 1.3, 0.4], rf: [-0.1, 0.35, -0.45], lf: [0.12, 0.1, -0.1] }, 0.35), prone(2.45, 'a'), [3.2, 'u', 'point']],
          ring: [[1.5, [-6.5, 0.2, -41.9], '#ff3b30', 0.55]], banner: [[2.2, '犯规：罚点球|Foul: penalty kick', '#d6336c']], snd: [[2.1, 'whistle']], cam: { at: [-6.6, 0.8, -42], az: 40, el: 14, dist: 8 } },
        { d: 5.5, shot: 0.72, c: '结束：两个45分钟加补时踢完，裁判吹哨。' + (s ? '红方1比0赢。' : '最后几分钟红方罚进点球，1比0赢。') + '双方握手。|The end: after two 45-minute halves plus added time the whistle goes. ' + (s ? 'Red wins 1–0.' : 'Red scored that penalty and wins 1–0.') + ' Players shake hands.',
          ball: [[0.01, [2.2, 0.12, -38.6]]], who: { a: [at([1.4, -34.5]), [2.8, [0.42, -39.6], { face: 'd' }]], d: [at([-2, -43]), [2.8, [-0.35, -40.0], { face: 'a' }]], g: [at([-3.6, -45]), [3, [-2.4, -41.4], { face: 'e' }]], e: [at([-4, -36]), [3, [-2.7, -40.4], { face: 'g' }]], u: [at([2.6, -40.5], { face: 20 })], m: [at([4, -44]), [3, [3.6, -42]]], b: [at([5, -36]), [3, [4.4, -39.4]]], w: [at([8, -38])], h: [at([9, -44])] },
          act: [[1.2, 'u', 'armUp'], [1.4, 'a', 'cheer'], hands(3.4, 'a'), hands(3.4, 'd'), hands(3.6, 'g'), hands(3.6, 'e')],
          score: [[0, sc(1, 0)]], banner: [[0.6, '比赛结束：红方胜|Full time: Red wins', '#1668d6', 4.5]], snd: [[0.5, 'whistle'], [1.0, 'cheer']], cam: { at: [0, 0.95, -40.4], az: 30, el: 11, dist: 7.5 } }
      ];
    }
  });

  /* ================= FUTSAL ================= */
  H.item({
    id: 'futsal', fam: 'ball', region: 'americas', e: '🥅',
    n: '五人制足球|Futsal',
    what: '在室内硬地球场踢的小场足球，每队5人，用弹跳较小的球。节奏快，很讲究脚下技术。|Small-sided indoor football: 5 a side on a hard court with a low-bounce ball. Fast, and all about close control.',
    how: ['在中点开球，每队5人（含守门员）。|Kick off from the centre with 5 a side, goalkeeper included.', '用脚底停球、短传、不断换位。|Stop the ball with the sole, pass short and keep swapping places.', '球出边线时用脚踢回场内。|When the ball goes over the side line it is kicked back in.', '随时可以换人，次数不限。|Substitute at any time, as often as you like.', '计时器在死球时停表；进球多的一队赢。|The clock stops when the ball is dead. More goals wins.'],
    rules: ['每队最多5人上场，少于3人不能比赛；换人次数不限。|Up to 5 a side, no play with fewer than 3; unlimited substitutions.', '上下半场各20分钟净时间；每队每半场可叫1次1分钟暂停。|Two 20-minute halves of actual playing time; one 1-minute time-out per team per half.', '守门员在本方半场控球不能超过4秒。|The goalkeeper may not control the ball for over 4 seconds in their own half.', '每半场从第6次累计犯规起，对方可直接射门罚球（10米点）。|From a team’s 6th accumulated foul in a half, the other side gets a direct shot (10 m mark).', '被罚下后，球队少一人打2分钟，再补一人。|After a sending-off the team plays one short for 2 minutes, then adds a player.'],
    score: '球整体越过球门线得1分。|1 for each goal, when the whole ball crosses the line.',
    fouls: ['绊、推、拉、踢对方（算累计犯规）。|Tripping, pushing, holding or kicking (these are counted as accumulated fouls).', '故意手球（守门员在禁区内除外）。|Deliberate handball (except the goalkeeper in the area).', '守门员在本方半场再次接队友回传，中间对方没碰过球。|The goalkeeper touches a second back-pass in their own half with no opponent’s touch in between.', '发球超过4秒。|Taking more than 4 seconds to restart.'],
    field: '国际比赛场地长38–42米、宽20–25米；球门宽3米、高2米；罚球点6米，第二罚球点10米。|International pitch 38–42 m by 20–25 m; goal 3 × 2 m; penalty mark 6 m, second mark 10 m.',
    equip: '4号低弹足球（周长62–64厘米）、平底室内鞋、护腿板。|Low-bounce ball (62–64 cm round), flat indoor shoes, shin guards.',
    squad: '每队5人：守门员、后场、两名边路、前锋。|5 a side: goalkeeper, last man, two wingers, pivot.',
    time: '2×20分钟（停表），中场休息最多15分钟。|2 × 20 minutes with a stopped clock; half-time up to 15 minutes.',
    hist: '1930年，体育老师胡安·卡洛斯·塞里亚尼在乌拉圭蒙得维的亚为青年会设计了室内足球。|In 1930 the teacher Juan Carlos Ceriani designed an indoor version of football for the YMCA in Montevideo, Uruguay.',
    year: 1930, place: ['蒙得维的亚, 乌拉圭|Montevideo, Uruguay', -34.9, -56.19],
    comps: ['国际足联五人制世界杯|FIFA Futsal World Cup', '亚足联五人制亚洲杯|AFC Futsal Asian Cup', '欧洲五人制锦标赛|UEFA Futsal EURO'],
    safety: '地面要干净干爽；穿平底胶鞋；场地小，注意别撞到人和墙。|Keep the floor clean and dry; wear flat rubber soles; watch for people and walls in the small space.',
    tips: ['用脚底把球停死在脚下。|Trap the ball dead with the sole of the foot.', '传完球马上跑到空位。|Pass, then move into space at once.', '近距离射门可以用脚尖捅。|Close to goal, poke the ball with your toe.'],
    quiz: [['每队几个人上场？|How many players a side?', ['5人|5', '7人|7', '11人|11'], 0, '4名场上球员加1名守门员。|Four outfield players and a goalkeeper.'], ['球队在半场里第6次累计犯规会怎样？|What does a team’s 6th accumulated foul in a half cost?', ['对方得到直接射门的机会|A direct shot for the other side', '马上输掉|They lose at once', '没影响|Nothing'], 0, '每次都可从10米点直接射门。|Each one gives a direct shot, from the 10 m mark if they wish.'], ['为什么五人制的球弹得低？|Why use a low-bounce ball?', ['方便在硬地控球|To control it on a hard floor', '比较便宜|It is cheaper', '飞得更远|It flies further'], 0, '球贴地，脚下技术更重要。|It stays on the floor, so skill matters more.']],
    calls: [['守门员在自己半场用脚控球6秒。|The goalkeeper keeps the ball at their feet for 6 seconds in their own half.', true, '超过4秒，判间接任意球。|Over 4 seconds: indirect free kick.'], ['球在进行中，一名球员从换人区下场，队友随后上场。|During play a player leaves through the substitution zone and then a team-mate enters.', false, '随时可换人，只要先下后上。|Flying substitutions are fine if the first player is off.'], ['防守者推倒带球的人。|A defender pushes over the player with the ball.', true, '直接任意球，并记一次累计犯规。|Direct free kick, and it counts as an accumulated foul.']],
    body: { n: '国际足联 FIFA（五人制竞赛规则）|FIFA (Futsal Laws of the Game)', url: 'https://the-aiff.com/media/uploads/2025/09/Futsal-Laws-of-the-Game-2025-2026_EN.pdf',
      ok: '2025/26版（由全印足协网站提供）：人数、换人、2×20分钟、暂停、4秒、累计犯规、罚下2分钟、球的尺寸；场地尺寸见英足总规则页。|2025/26 edition (hosted by the All India Football Federation): players, substitutions, 2 × 20 minutes, time-outs, 4 seconds, accumulated fouls, 2-minute rule, ball size; pitch sizes from The FA’s Law 1 page.',
      no: '没有查到2026/27版是否另有修改；罚球时的站位细节没有逐条核对。|Not confirmed whether a 2026/27 edition changes anything; positions at the 10 m kick were not checked line by line.' },
    cmp: { side: 5, len: 40, wid: 20, olympic: false }, wiki: ['Futsal', '五人制足球'], media: 'futsal match',
    ctrl: { n: '射门角度|Shot placement', min: 1, max: 3, step: 1, val: 2, names: ['太正|Too central', '死角|Into the corner', '太偏|Too wide'] },
    out: function (v) { return [['结果|Result', ['守门员用腿挡出|Blocked by the keeper', '进球|Goal', '擦柱而出|Wide of the post'][v - 1]], ['离门柱|Distance from post', ['约1.4米|About 1.4 m', '约0.2米|About 0.2 m', '门外|Outside'][v - 1]]]; },
    view: { at: [0, 0.9, -12], dist: 12, az: 30, el: 18 }, top: { dist: 42, at: [0, 0, 0] }, ref: [9.6, 1.7, -9], ump: [9.6, 1.7, -9], eye: 'a', sound: 'crowd', hitSound: 'kick', ball: { type: 'football', scale: 1.05, trail: 0.08 },
    players: [R('a', [0.4, 0.4], 9), R('b', [-3.6, 4], 7), R('c', [4.5, 3.5], 10), R('e', [0, 9], 5), B('d', [1, -5], 4), B('m', [-4, -5], 6), B('h', [4.5, -5.5], 8), B('g', [0, -19.2], 1, { shirt: '#f59f00', longSleeves: true, long: true, shorts: '#212529' }), U([-10.6, -4], { face: 90 })],
    venue: function (K, V) {
      V.ground({ tex: 'wood', color: '#a67c50', size: 90 });
      V.field({ w: 20, l: 40, margin: 2, tex: 'wood', color: '#d6a564', marginColor: '#2f6fb0', draw: function (g) {
        var L = 0.08; g.box(0, 0, 20, 40, { lw: L }); g.line(-10, 0, 10, 0, L); g.circle(0, 0, 3, { lw: L }); g.spot(0, 0, 0.1);
        [-1, 1].forEach(function (s) {
          var z = s * 20; g.arc(1.58, z, 6, s < 0 ? 0 : -PI / 2, s < 0 ? PI / 2 : 0, { lw: L }); g.arc(-1.58, z, 6, s < 0 ? PI / 2 : PI, s < 0 ? PI : PI * 1.5, { lw: L }); g.line(-1.58, s * 14, 1.58, s * 14, L);
          g.spot(0, s * 14, 0.1); g.spot(0, s * 10, 0.1); [-5, 5].forEach(function (x) { g.line(-10.4, x * 1, -9.6, x * 1, L); g.line(-10.4, x * 2, -9.6, x * 2, L); });
        });
      } });
      V.goal({ w: 3.08, h: 2.04, d: 1, z: -20, color: '#e03131' }); V.goal({ w: 3.08, h: 2.04, d: 1, z: 20, color: '#e03131' });
      V.hall({ w: 38, l: 60, h: 9 }); V.stands({ w: 25, l: 45, rows: 4, sides: 'nw' }); live(K);
      K.label('球门 3×2 米|Goal 3 × 2 m', [1.5, 2.2, -20], { from: 2 }); K.label('罚球区半径 6 米|6 m penalty area', [-5.4, 0.05, -15.4], { from: 1, to: 2 }); K.label('第二罚球点 10 米|Second mark 10 m', [0, 0.05, -10], { from: 3, to: 3 }); K.label('中圈半径 3 米|Centre circle 3 m', [2.4, 0.05, -1.8], { to: 0 });
    },
    play: function (v) {
      var r = [{ c: '射得太正：守门员跪下用腿挡住。|Too central: the goalkeeper drops and blocks with the legs.', b: '被挡出|Blocked', col: '#e8590c', s: 0 }, { c: '射进死角：球贴着门柱飞进网里，进球！|Into the corner: the ball flies in just inside the post. Goal!', b: '进球！|GOAL!', col: '#2f9e44', s: 1 }, { c: '角度太偏：球从门柱外侧飞过，对方发球门球。|Too wide: the ball flies past the outside of the post.', b: '射偏|Wide', col: '#d9480f', s: 0 }][v - 1];
      return [
        { d: 4.6, shot: 0.24, c: '开球：从中点把球踢出。每队只有5人，场地约40×20米。|Kick-off from the centre spot. Only 5 a side on a court of about 40 × 20 m.', score: [[0, sc(1, 1)]], snd: [[0.4, 'whistle']],
          ball: [[0.01, [0, 0.12, 0]], [1.1, [0, 0.12, 0]], [2.0, [-3.3, 0.12, 3.4], { ease: 'out' }], [2.6, [-3.3, 0.12, 3.2]], [3.5, [-0.2, 0.12, 8.2], { ease: 'out' }]], who: { a: [at([0.5, 0.35], { face: -45 })], b: [[3, [-4, 1]], [4.6, [-5.5, -3]]], c: [[4.6, [5.5, -2.5]]] },
          act: [[1.1, 'a', 'pass'], [2.6, 'b', 'pass']], cam: { at: [0.3, 0.7, 0.2], az: 30, el: 24, dist: 11.5 } },
        { d: 4.8, shot: 0.46, c: '进攻：快速短传和换位。球员用脚底停球，把防守拉开。|Attack: quick short passes and swaps. Players trap the ball with the sole and pull the defence apart.',
          ball: [[0.01, [-6.2, 0.12, -9.2]], [0.7, [-6.2, 0.12, -9.2]], [1.45, [0.2, 0.12, -7.4], { ease: 'out' }], [2.2, [0.2, 0.12, -7.6]], [2.9, [5.6, 0.12, -10.4], { ease: 'out' }], [3.6, [5.6, 0.12, -10.6]], [4.5, [1.4, 0.12, -12.4]]],
          who: { b: [at([-6.6, -8.5]), [1, [-6.4, -8.8]], [4.4, [-4.5, -14]]], a: [at([0.4, -6.6]), [2.2, [0.3, -6.8]], [4.5, [1.6, -11.6]]], c: [at([5.4, -6]), [2.9, [5.9, -9.8]], [4.6, [6.6, -11]]], e: [at([0, 0]), [4.6, [-1, -4]]], d: [at([-0.4, -10.2]), [2.6, [1.6, -10.4]], [4.5, [0.2, -13.6]]], m: [at([-5, -11.4]), [2.4, [-3.6, -11.8]], [4.5, [-3.6, -13.6]]], h: [at([4.4, -11.6]), [2.9, [4.6, -12]], [4.5, [3.8, -13.4]]] },
          act: [[0.7, 'b', 'pass'], pose(1.5, 'a', { rf: [-0.1, 0.24, 0.38], y: 0.88 }, 0.25), free(2.0, 'a'), [2.2, 'a', 'pass', { left: false }], pose(2.95, 'c', { rf: [-0.1, 0.24, 0.38], y: 0.88 }, 0.25), free(3.35, 'c'), [3.6, 'c', 'pass']],
          cam: { at: [0.6, 0.6, -10], az: 28, el: 27, dist: 13.5 } },
        { d: 4.2, shot: 0.16, slow: 0.45, c: r.c, ball: [[0.01, [1.4, 0.12, -11.9]], [0.7, [1.3, 0.12, -12.5]]].concat(v === 1 ? [[1.25, [0.15, 0.3, -18.6]], [2.1, [2.6, 0.12, -15.4], { h: 0.3, ease: 'out' }]] : v === 2 ? [[1.3, [-1.3, 0.75, -20], { h: 0.15 }], [1.5, [-1.25, 0.5, -20.8]], [2, [-1.2, 0.12, -20.6]]] : [[1.35, [-2.1, 0.7, -20.2], { h: 0.15 }], [1.8, [-3.1, 0.6, -24]], [2, null]]),
          who: { a: [at([2.0, -10.8]), [0.7, [1.5, -11.9], { ease: 'linear' }]], d: [at([0.4, -13.8]), [0.8, [0.2, -13.6]]], h: [at([4.0, -13.2])], m: [at([-3.6, -14])], c: [at([6.4, -11]), [2, [4.4, -14]]], b: [at([-5, -14.4])], g: [at([0.4, -18.9]), [1.25, [v === 1 ? 0.15 : v === 2 ? -0.35 : -0.4, -19]]], u: [at([-10.6, -13], { face: 90 })] },
          act: [[0.7, 'a', 'kick', { dur: 0.75 }]].concat(v === 1 ? [pose(1.25, 'g', { y: 0.46, lean: 0.25, rf: [-0.5, 0.05, 0.1], lf: [0.2, 0.08, 0.3], rh: [-0.4, 0.55, 0.3], lh: [0.35, 0.5, 0.35] }, 0.3)] : [pose(1.3, 'g', { y: 0.5, lean: 0.3, tilt: v === 2 ? 0.3 : 0.2, rf: [-0.8, 0.08, 0.05], lf: [0.15, 0.05, -0.2], rh: [-0.8, 0.8, 0.2], lh: [0.5, 0.9, 0.2] }, 0.3)]).concat(v === 2 ? [[2.1, 'a', 'cheer'], [2.3, 'c', 'cheer']] : []),
          banner: [[1.45, r.b, r.col]], score: [[1.5, sc(1 + r.s, 1)]], snd: v === 2 ? [[1.5, 'cheer']] : [], ring: v === 2 ? [[1.3, [-1.3, 0.75, -20], r.col, 0.3]] : [], cam: { at: [0.3, 0.9, -15.4], az: 26, el: 13, dist: 10 }, close: { follow: 'a', az: 78, el: 7, dist: 4.6 }, top: { at: [0, 0, -13], dist: 22 } },
        { d: 5, shot: 0.34, c: '犯规示例：蓝方绊人，这是本半场第6次累计犯规：红方可从10米点直接射门。|Foul: Blue trips an opponent. It is their 6th accumulated foul this half, so Red gets a direct shot from the 10 m mark.',
          ball: [[0.01, [-1.6, 0.12, -4.4]], [1.5, [-0.4, 0.12, -9], { ease: 'linear' }], [2.6, [1.2, 0.12, -11.4], { ease: 'out' }]], who: { b: [at([-1.8, -3.7]), [1.5, [-0.7, -8.3], { ease: 'linear' }], [2.1, [-0.4, -9.2], { ease: 'out' }]], d: [at([2.6, -9.6]), [1.45, [0.25, -8.7], { face: [-1.4, -8.4] }]], a: [at([4.5, -7]), [3, [4, -9]]], c: [at([-7, -8])], h: [at([5.6, -11])], m: [at([-4.6, -11.5])], g: [at([0, -18.8])], u: [at([-7.8, -9.6], { face: 'd' })] },
          act: [[1.55, 'd', 'slide', { at: [-0.62, 0.14, -8.4], snd: 'thud', dur: 1.8 }], pose(1.9, 'b', { pitch: 0.7, y: 0.86, lift: -0.1, rh: [-0.5, 1.3, 0.4], lh: [0.5, 1.3, 0.4], rf: [-0.1, 0.35, -0.45], lf: [0.12, 0.1, -0.1] }, 0.35), prone(2.4, 'b'), [3, 'u', 'armUp']],
          ring: [[1.5, [-0.62, 0.15, -8.4], '#ff3b30', 0.45]], banner: [[2.1, '第6次累计犯规：10米罚球|6th foul: 10 m kick', '#d6336c']], snd: [[2, 'whistle']], cam: { at: [-0.4, 0.7, -8.8], az: 35, el: 15, dist: 7.6 } },
        { d: 5, shot: 0.72, c: '结束：两个20分钟停表时间打完，' + (r.s ? '红方以3比1获胜。' : '红方以2比1获胜。') + '双方握手。|The end: two 20-minute halves on a stopped clock are over and Red wins ' + (r.s ? '3–1' : '2–1') + '. Players shake hands.', ball: [[0.01, [1.6, 0.12, -7.6]]],
          who: { a: [at([1.6, -5]), [2.6, [0.4, -8.6], { face: 'd' }]], d: [at([-1, -11]), [2.6, [-0.35, -9.0], { face: 'a' }]], b: [at([-3.6, -6]), [2.6, [-2.2, -8.8], { face: 'm' }]], m: [at([-4.4, -12]), [2.6, [-2.8, -9.4], { face: 'b' }]], c: [at([4, -7]), [2.6, [2.8, -9.0], { face: 'h' }]], h: [at([5, -12]), [2.6, [2.2, -9.7], { face: 'c' }]], g: [at([0, -15]), [2.6, [0.6, -11.6]]] },
          act: [[1, 'a', 'cheer'], [1.2, 'c', 'cheer'], hands(3.2, 'a'), hands(3.2, 'd'), hands(3.3, 'b'), hands(3.3, 'm'), hands(3.4, 'c'), hands(3.4, 'h')], score: [[0, sc(2 + r.s, 1)]], banner: [[0.5, '比赛结束：红方胜|Full time: Red wins', '#1668d6', 4]], snd: [[0.4, 'whistle'], [0.8, 'cheer']], cam: { at: [0, 0.95, -9.4], az: 28, el: 13, dist: 8 } }
      ];
    }
  });

  /* ================= HANDBALL ================= */
  H.item({
    id: 'handball', fam: 'ball', region: 'europe', e: '🤾',
    n: '手球|Handball',
    what: '每队7人用手传球、运球和投球，把球投进对方球门。只有守门员可以进球门区。|Seven a side pass, bounce and throw a ball by hand into the other goal. Only the goalkeeper may stand in the goal area.',
    how: ['在中场开球，双方各在自己的半场。|Throw off from the centre.', '拿球后最多走3步、持球最多3秒；可以运球。|Take at most 3 steps and hold the ball for at most 3 seconds; you may dribble.', '在9米线外快速传球，寻找空当。|Pass quickly around the 9 m line to open a gap.', '跳起来越过防守，在落地前把球投出。|Jump over the defence and throw before you land.', '进球后对方在中场开球，比赛很快继续。|After a goal the other team throws off and play goes straight on.'],
    rules: ['每队上场7人（含守门员）。|7 on court a side, goalkeeper included.', '持球最多3步、3秒。|At most 3 steps and 3 seconds with the ball.', '场上球员不能踩进6米球门区；可以在空中投球。|Court players may not touch the 6 m goal area, but may shoot in the air above it.', '裁判举手警告“消极比赛”后，最多再传4次就要射门。|After the passive-play warning, at most 4 more passes before a shot.', '2025年7月起：接住空中的球后，第一次落地（单脚或双脚）不算步。|Since July 2025: after catching in the air, the first landing on one or both feet does not count as a step.'],
    score: '整个球越过球门线得1分。|1 for each goal, when the whole ball crosses the line.',
    fouls: ['走步（超过3步）或持球超过3秒。|More than 3 steps or 3 seconds.', '拉、推、撞正在投球的人。|Pulling, pushing or hitting a player who is shooting.', '踩进6米区。|Stepping into the 6 m area.', '破坏明显得分机会：7米球。|Spoiling a clear chance: 7 m throw.', '严重或重复犯规：罚出场2分钟；第3次就红牌。|Serious or repeated fouls: 2-minute suspension; the third one is a red card.'],
    field: '场地40×20米；球门宽3米、高2米；球门区线6米，任意球线9米，罚球线7米。|Court 40 × 20 m; goal 3 × 2 m; goal-area line 6 m, free-throw line 9 m, penalty line 7 m.',
    equip: '手球（按年龄和性别分大小，可抹防滑胶）、室内鞋；守门员穿长裤。|Ball (size by age and sex), indoor shoes; goalkeepers wear long trousers.',
    squad: '每队7人：守门员、左右边锋、左右内卫、中卫、底线球员。|7 a side: goalkeeper, two wings, two backs, centre back, line player.',
    time: '成人2×30分钟，中场休息10分钟。|Adults: 2 × 30 minutes with a 10-minute break.',
    hist: '19世纪末到20世纪初在丹麦、德国和瑞典形成；1906年丹麦教师霍尔格·尼尔森出版了规则。|Took shape in Denmark, Germany and Sweden around 1900; the Danish teacher Holger Nielsen published rules in 1906.',
    year: 1906, place: ['奥德罗普, 丹麦|Ordrup, Denmark', 55.76, 12.58],
    comps: ['奥运会（男1972年、女1976年起为室内赛）|Olympic Games (indoor: men since 1972, women since 1976)', 'IHF 世界锦标赛|IHF World Championships', '欧洲锦标赛|European Championships', '亚洲锦标赛|Asian Championships'],
    safety: '热身肩膀、手指和膝盖；跳投时不要推空中的人；戴护膝。|Warm up shoulders, fingers and knees; never push a player in the air; wear knee pads.',
    tips: ['投球时手肘要高过肩膀。|Keep the elbow above the shoulder when you throw.', '跳投用与投球手相反的脚起跳。|Take off from the foot opposite your throwing arm.', '瞄准球门四个角落。|Aim for the corners of the goal.'],
    quiz: [['拿球后最多能走几步？|How many steps may you take with the ball?', ['3步|3', '5步|5', '不限|No limit'], 0, '最多3步，也最多持球3秒。|At most 3 steps and 3 seconds.'], ['谁可以站在6米区里？|Who may stand in the 6 m area?', ['守门员|The goalkeeper', '所有防守者|Any defender', '前锋|The attackers'], 0, '其他人只能从空中跳过去投球。|Others may only fly above it while shooting.'], ['罚出场一次是多久？|How long is a suspension?', ['2分钟|2 minutes', '5分钟|5 minutes', '1分钟|1 minute'], 0, '总是2分钟。|It is always 2 minutes.']],
    calls: [['球员在6米线外起跳，球离手后才落在球门区里。|A player takes off outside the 6 m line, releases the ball, then lands in the area.', false, '落地前球已出手，合法。|The ball left the hand before landing: legal.'], ['防守者从背后拉住正在跳投的人的手臂。|A defender pulls back the arm of a jumping shooter from behind.', true, '判7米球，并可能罚出场2分钟。|7 m throw, and probably a 2-minute suspension.'], ['防守者张开双臂、用身体正面挡住对方。|A defender blocks an opponent with the chest, arms bent.', false, '正面用身体阻挡是允许的。|Blocking with the body from the front is allowed.']],
    body: { n: '国际手球联合会 IHF|International Handball Federation (IHF)', url: 'https://www.ihf.info/sites/default/files/2022-03/09A - Rules of the Game_Indoor Handball_E.pdf',
      ok: 'IHF规则（2022年版）：场地、球门、各条线、7人、2×30分钟、3步3秒、4次传球、2分钟罚出；2025年7月1日的四项修改见IHF新闻页。|IHF rules (2022 edition): court, goal, lines, 7 players, 2 × 30 minutes, 3 steps and 3 seconds, 4 passes, 2-minute suspension; the four changes of 1 July 2025 are from IHF’s news page.',
      no: '合并后的2025版全文没有打开；犯规处罚的细节按一般知识写。|The merged 2025 edition was not opened; details of how fouls are punished are general knowledge.' },
    cmp: { side: 7, len: 40, wid: 20, olympic: true }, wiki: ['Handball', '手球'], media: 'handball match jump shot',
    ctrl: { n: '投球高度|Shot height', min: 1, max: 3, step: 1, val: 2, names: ['太低太正|Low and central', '上角|Top corner', '太高|Too high'] },
    out: function (v) { return [['结果|Result', ['守门员挡出|Saved', '进球|Goal', '高出球门|Over the goal'][v - 1]], ['过门线高度|Height at the goal', ['约1.1米|About 1.1 m', '约1.7米|About 1.7 m', '约2.7米|About 2.7 m'][v - 1]]]; },
    view: { at: [0, 1.1, -13], dist: 12, az: 30, el: 16 }, top: { dist: 42, at: [0, 0, 0] }, ref: [8.6, 1.7, -8.5], ump: [8.6, 1.7, -8.5], eye: 'a', sound: 'crowd', hitSound: 'swish', ball: { type: 'handball', trail: 0.08 },
    players: [R('a', [0, 0.2], 10), R('b', [-4, 2.5], 7), R('c', [4.5, 2.5], 9), R('p', [2, 4], 13), B('d1', [-1.1, -5], 5), B('d2', [1.0, -5], 6), B('d3', [-4, -6], 8), B('d4', [4, -6], 11), B('g', [0, -19.1], 1, { shirt: '#f59f00', shorts: '#343a40', long: true, longSleeves: true }), U([9.2, -7.5], { face: -90, shirt: '#f2d024' })],
    venue: function (K, V) {
      V.ground({ tex: 'wood', color: '#a67c50', size: 90 });
      V.field({ w: 20, l: 40, margin: 2, tex: 'court', color: '#3f8fd2', marginColor: '#245a8f', draw: function (g) {
        var L = 0.05; [-1, 1].forEach(function (s) {
          var z = s * 20, a0 = s < 0 ? 0 : -PI / 2, a1 = s < 0 ? PI / 2 : 0;
          g.poly([[1.5, z]].concat(Array.apply(0, Array(19)).map(function (_, i) { var a = i / 18 * PI / 2; return [1.5 + 6 * Math.cos(a), z - s * 6 * Math.sin(a)]; })).concat(Array.apply(0, Array(19)).map(function (_, i) { var a = PI / 2 + i / 18 * PI / 2; return [-1.5 + 6 * Math.cos(a), z - s * 6 * Math.sin(a)]; })), { fill: '#f2b544', lw: L });
          var q = Math.acos(8.5 / 9), P1 = [], i, a; for (i = 0; i <= 24; i++) { a = q + (PI / 2 - q) * i / 24; P1.push([1.5 + 9 * Math.cos(a), z - s * 9 * Math.sin(a)]); }
          for (i = 0; i <= 24; i++) { a = PI / 2 + (PI / 2 - q) * i / 24; P1.push([-1.5 + 9 * Math.cos(a), z - s * 9 * Math.sin(a)]); }
          g.poly(P1, { close: false, lw: L, dash: 0.2 }); g.line(-0.5, z - s * 7, 0.5, z - s * 7, L); g.line(-0.08, z - s * 4, 0.08, z - s * 4, L);
        });
        g.box(0, 0, 20, 40, { lw: L }); g.line(-10, 0, 10, 0, L); g.circle(0, 0, 2, { lw: L });
      } });
      V.goal({ w: 3.08, h: 2.04, d: 1, z: -20, color: '#e03131', r: 0.05 }); V.goal({ w: 3.08, h: 2.04, d: 1, z: 20, color: '#e03131', r: 0.05 });
      V.hall({ w: 38, l: 60, h: 9 }); V.stands({ w: 25, l: 45, rows: 4, sides: 'nw' }); live(K);
      K.label('6米球门区|6 m goal area', [4.6, 0.05, -15.2], { from: 1, to: 2 }); K.label('9米线|9 m line', [-6.6, 0.05, -12.6], { from: 1, to: 1 }); K.label('7米线|7 m line', [0, 0.05, -13], { from: 3, to: 3 }); K.label('球门 3×2 米|Goal 3 × 2 m', [1.5, 2.25, -20], { from: 2 });
    },
    play: function (v) {
      var r = [{ c: '投得又低又正：守门员张开手脚挡出去。|Low and central: the goalkeeper spreads out and blocks it.', b: '守门员挡出|Saved', col: '#e8590c', s: 0 }, { c: '跳投！红方在6米线外起跳，在空中把球投进上角：进球！|Jump shot! Red takes off outside the 6 m line and throws into the top corner while in the air. Goal!', b: '进球！|GOAL!', col: '#2f9e44', s: 1 }, { c: '出手太高：球飞过横梁。|Released too high: the ball flies over the bar.', b: '高出球门|Over', col: '#d9480f', s: 0 }][v - 1];
      return [
        { d: 4.6, shot: 0.3, c: '开球：投球手站在中圈里，哨响后3秒内把球传出。|Throw-off: the thrower stands in the centre circle and passes within 3 seconds of the whistle.', score: [[0, sc(24, 24)]], snd: [[0.4, 'whistle']],
          ball: [[0.01, 'a:rh'], [1.3, [0.25, 1.75, -0.25]], [1.9, 'b:hands'], [4.6, 'b:hands']], grip: [[0, 1.3, 'a', 'rh'], [1.95, 4.6, 'b', 'hands']],
          who: { a: [at([0, 0.2], { face: -90 }), [1.6, [0, 0.2]], [4.4, [1.4, -4]]], b: [at([-4.6, 1.2], { face: 'a' }), [2.2, [-4.6, 1.2]], [4.4, [-4.8, -4]]], c: [[4.4, [5, -4]]], p: [[4.4, [1.6, -6]]] }, act: [[1.3, 'a', 'throw', { at: [-0.3, 1.75, 0.45], dur: 0.8 }], carry(1.85, 'b')], cam: { at: [-1.2, 1, 0], az: 32, el: 18, dist: 9.5 } },
        { d: 4.8, shot: 0.35, c: '进攻：在9米线外快速传球。拿球最多走3步、3秒，防守者在6米线前排成人墙。|Attack: quick passes outside the 9 m line. At most 3 steps and 3 seconds; defenders build a wall in front of the 6 m line.',
          ball: [[0.01, 'b:hands'], [0.9, 'b:rh'], [1.5, 'a:hands'], [2.4, 'a:rh'], [2.95, 'c:hands'], [3.7, 'c:rh'], [4.3, 'a:hands'], [4.8, 'a:hands']], grip: [[0, 0.9, 'b', 'rh'], [1.55, 2.4, 'a', 'rh'], [3.0, 3.7, 'c', 'rh'], [4.35, 4.8, 'a', 'hands']],
          who: { b: [at([-5.6, -8.6]), [0.9, [-5.0, -9.8], { face: 'a' }], [3, [-6.2, -8.6]]], a: [at([0, -8.6]), [1.5, [0, -8.8], { face: 'b' }], [2.3, [0.3, -9.7], { face: 'c' }], [3.4, [0.2, -8.2], { face: 'c' }], [4.8, [0.4, -8.8]]], c: [at([5.6, -8.4]), [2.95, [5.4, -9.0], { face: 'a' }], [3.7, [5.0, -9.8]]], p: [at([1.6, -12.9], { face: 0 })], d1: [at([-1.2, -13.4]), [2.4, [-0.6, -12.6]], [4.8, [-0.8, -13.2]]], d2: [at([0.8, -13.5]), [2.4, [0.6, -13]], [4.8, [0.9, -13.4]]], d3: [at([-4.2, -12.8])], d4: [at([4.4, -12.9]), [3.6, [4.6, -12.2]]], g: [at([0, -19])] },
          act: [[0.9, 'b', 'throw', { touch: false, dur: 0.8 }], carry(1.45, 'a'), free(2.0, 'a'), [2.4, 'a', 'throw', { touch: false, dur: 0.8 }], carry(2.9, 'c'), free(3.3, 'c'), [3.7, 'c', 'throw', { touch: false, dur: 0.8 }], carry(4.25, 'a')], cam: { at: [0.2, 0.9, -11.4], az: 26, el: 22, dist: 12 } },
        { d: 4.2, shot: 0.3, slow: 0.45, c: r.c, ball: [[0.01, 'a:hands'], [1.25, [0.35, 2.45, -12.35]]].concat(v === 1 ? [[1.72, [0.2, 1.1, -18.6]], [2.5, [3.2, 0.1, -16], { h: 0.7 }]] : v === 2 ? [[1.75, [-1.2, 1.72, -20]], [1.95, [-1.2, 1.2, -20.8]], [2.4, [-1.1, 0.1, -20.6]]] : [[1.8, [0.7, 2.75, -20.2]], [2.2, [1.0, 2.4, -26]], [2.3, null]]), grip: [[0, 0.75, 'a', 'hands'], [0.75, 1.25, 'a', 'rh']],
          who: { a: [at([1.6, -8.2]), [1.0, [0.75, -11.3], { ease: 'linear' }], [1.25, [0.62, -12.0], { ease: 'linear' }], [1.65, [0.3, -13.6], { ease: 'linear' }]], d1: [at([-0.9, -13]), [1.1, [-0.7, -13.0]]], d2: [at([1.6, -13.7]), [1.1, [1.9, -13.5]]], p: [at([3.2, -13.1], { face: 0 })], d4: [at([4.8, -13.2])], d3: [at([-4.2, -12.9])], c: [at([6, -9])], b: [at([-6, -9])], g: [at([0.3, -18.9]), [1.7, [v === 1 ? 0.2 : v === 2 ? -0.35 : 0.3, -18.9]]], u: [at([8.8, -10], { face: 'ball' })] },
          act: [carry(0.1, 'a'), free(0.8, 'a'), [1.25, 'a', 'throw', { air: true, maxLift: 0.6, dur: 1.0, reachMove: 0.6 }], [1.3, 'd1', 'block', { touch: false }], [1.35, 'd2', 'block', { touch: false }], v === 1 ? pose(1.7, 'g', { y: 0.84, rh: [-0.5, 1.15, 0.35], lh: [0.4, 1.35, 0.35], rf: [-0.42, 0, 0], lf: [0.5, 0.35, 0.15] }, 0.3) : pose(1.72, 'g', { y: 0.9, tilt: 0.25, rh: [-0.6, 1.75, 0.2], lh: [0.6, 1.6, 0.2], rf: [-0.45, 0.25, 0.1], lf: [0.25, 0, 0] }, 0.3)].concat(v === 2 ? [[2.7, 'a', 'cheer'], [2.7, 'b', 'cheer']] : []),
          banner: [[1.85, r.b, r.col]], score: [[1.85, sc(24 + r.s, 24)]], snd: v === 2 ? [[1.8, 'cheer'], [1.9, 'whistle']] : [], ring: v === 2 ? [[1.75, [-1.2, 1.72, -20], r.col, 0.3]] : [], cam: { at: [0.4, 1.3, -14.8], az: 32, el: 10, dist: 9.5 }, close: { follow: 'a', az: 100, el: 5, dist: 5 }, top: { at: [0, 0, -13], dist: 22 } },
        { d: 4.8, shot: 0.42, c: '犯规示例：蓝方从背后拉住起跳射门的红方：判7米球，蓝方罚出场2分钟。|Foul: Blue pulls the jumping shooter from behind. 7 m throw to Red and a 2-minute suspension for Blue.', ball: [[0.01, 'c:rh'], [1.9, 'c:rh'], [2.5, [2.2, 0.1, -15.6], { ease: 'in' }], [3.2, [1.4, 0.1, -16.2]]], grip: [[0, 1.95, 'c', 'rh']],
          who: { c: [at([3.6, -8.8]), [1.5, [2.4, -12.6], { ease: 'linear' }], [2.1, [2.2, -13.2]]], d4: [at([4.4, -9.9]), [1.6, [2.75, -12.15], { ease: 'linear', face: 'c' }], [2.2, [2.55, -12.7], { face: 'c' }]], a: [at([-2.6, -9.6])], d1: [at([-1.4, -13.4])], d2: [at([0.2, -13.8])], p: [at([-0.2, -12.7], { face: 0 })], g: [at([0.6, -18.7])], u: [at([6.2, -11.8], { face: 'd4' })], b: [at([-6, -9.6])], d3: [at([-4, -13.2])] },
          act: [pose(1.5, 'c', { twist: -0.7, lean: -0.1, rh: [-0.48, 1.65, -0.3], lh: [0.3, 1.4, 0.4], lift: 0.25, rf: [-0.15, 0.25, -0.1] }, 0.4), pose(2.1, 'c', { twist: -0.9, lean: -0.45, pitch: -0.25, rh: [-0.55, 1.4, -0.5], lh: [0.55, 1.35, 0.3], rf: [-0.15, 0.1, 0.3], lift: 0 }, 0.4), pose(2.6, 'c', { pitch: -1.2, y: 0.5, lift: -0.1, lean: 0.3, rh: [-0.6, 0.9, -0.1], lh: [0.6, 0.9, -0.1], rf: [-0.2, 0.3, 0.3], lf: [0.2, 0.15, 0.2] }, 0.4), pose(1.7, 'd4', { lean: 0.2, rh: [-0.15, 1.55, 0.55], lh: [0.2, 1.25, 0.55] }, 0.4), free(3, 'd4'), [3.3, 'u', 'pose', { p: { rh: [-0.24, 2.08, 0.1], lh: [0.24, 1.25, 0.3] }, dur: 1.4, hold: true }]],
          ring: [[1.8, [2.45, 1.5, -12.6], '#ff3b30', 0.4]], banner: [[2.4, '7米球＋罚出场2分钟|7 m throw + 2 minutes', '#d6336c']], snd: [[2.2, 'whistle']], cam: { at: [2.4, 1.0, -12.8], az: 58, el: 10, dist: 7.2 } },
        { d: 5, shot: 0.72, c: '结束：2×30分钟打完，红方以' + (25 + r.s) + '比24获胜，双方击掌握手。|The end: after 2 × 30 minutes Red wins ' + (25 + r.s) + '–24 and the teams shake hands.', ball: [[0.01, [2, 0.1, -7]]],
          who: { a: [at([1.6, -5]), [2.6, [0.4, -8.6], { face: 'd1' }]], d1: [at([-1, -11]), [2.6, [-0.35, -9.0], { face: 'a' }]], b: [at([-3.6, -6]), [2.6, [-2.2, -8.8], { face: 'd3' }]], d3: [at([-4.4, -12]), [2.6, [-2.8, -9.4], { face: 'b' }]], c: [at([4, -7]), [2.6, [2.8, -9.0], { face: 'd4' }]], d4: [at([5, -12]), [2.6, [2.2, -9.7], { face: 'c' }]], g: [at([0, -15]), [2.6, [0.6, -11.6]]], p: [at([5, -9]), [2.6, [4.6, -9.4]]], d2: [at([-5, -13]), [2.6, [-4.2, -11]]], u: [at([7, -9.6])] },
          act: [[1, 'a', 'cheer'], [1.2, 'c', 'cheer'], hands(3.2, 'a'), hands(3.2, 'd1'), hands(3.3, 'b'), hands(3.3, 'd3'), hands(3.4, 'c'), hands(3.4, 'd4')], score: [[0, sc(25 + r.s, 24)]], banner: [[0.5, '比赛结束：红方胜|Full time: Red wins', '#1668d6', 4]], snd: [[0.4, 'whistle'], [0.8, 'cheer']], cam: { at: [0, 0.95, -9.4], az: 28, el: 13, dist: 8 } }
      ];
    }
  });
})();
