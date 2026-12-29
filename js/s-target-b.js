/* World Sports 360 — golf, tenpin bowling, lawn bowls, petanque, archery, air pistol. */
(function () {
  'use strict';
  var H = window.S360, T = window.THREE, P = H.pl, OFF = H.official, sc = H.sc;
  function txt(s) { return s + '|' + s; }
  function say(zh, en) { return zh + '|' + en; }

  /* ---------- golf ---------- */
  H.sport({
    id: 'golf', fam: 'precision', region: 'europe', e: '⛳', n: '高尔夫球|Golf',
    what: '用球杆把小球打进远处的球洞，杆数越少越好。|Hit a small ball into a distant hole in as few strokes as possible.',
    how: ['在发球台开球。|Tee off from the teeing area.', '在球道上继续把球打向果岭。|Play along the fairway towards the green.', '避开沙坑和水障碍。|Avoid bunkers and water.', '上果岭后用推杆推球进洞。|On the green, putt into the hole.', '记录杆数，18洞总杆最少者胜。|Count strokes; fewest over 18 holes wins.'],
    rules: ['球停在哪里就从哪里打。|Play the ball as it lies.', '球出界要罚1杆并回原处重打。|Out of bounds: one penalty stroke and replay from the last spot.', '一套最多14支球杆。|No more than 14 clubs.', '不能故意改善球的位置。|Do not improve your lie.', '球员要诚实记分。|Players keep their own score honestly.'],
    score: '每挥一次算1杆，加上罚杆；总杆低者胜。|Each swing is one stroke, plus penalties; lowest total wins.',
    fouls: ['移动球或改善球位。|Moving the ball or improving the lie.', '带超过14支球杆。|More than 14 clubs.', '打错球。|Playing the wrong ball.', '在沙坑里挥杆前让杆头触沙（按一般知识）。|Touching the sand before the stroke in a bunker (general knowledge).'],
    field: '标准球场18洞；球洞直径10.8厘米。|A course has 18 holes; the hole is 10.8 cm across.',
    equip: '球杆（木杆、铁杆、推杆）、高尔夫球、球座。|Woods, irons, putter, balls and tees.',
    squad: '个人赛为主，也有团体赛。|Mostly individual, with team events too.',
    time: '18洞约4–5小时。|About 4–5 hours for 18 holes.',
    hist: '现代高尔夫起源于苏格兰，圣安德鲁斯被称为“高尔夫故乡”。|Modern golf grew up in Scotland; St Andrews is called the home of golf.',
    year: 1457, place: ['圣安德鲁斯, 苏格兰|St Andrews, Scotland', 56.34, -2.8],
    comps: ['美国大师赛、PGA 锦标赛、美国公开赛、英国公开赛|The four majors', '莱德杯|Ryder Cup', '奥运会（2016年重返）|Olympic Games (back since 2016)'],
    safety: '挥杆前确认周围和前方没人；打偏时大喊“Fore”。|Check nobody is near or ahead; shout "Fore" if your ball strays.',
    tips: ['先练握杆和站姿。|Learn grip and stance first.', '推杆时头别动。|Keep your head still when putting.', '新手从练习场开始。|Start at a driving range.'],
    quiz: [['怎样算赢？|How do you win?', '总杆数最少|Fewest strokes', '总杆数最多|Most strokes', '打得最远|Longest drive', '杆数越少越好。|Lower is better.'], ['球出界怎么办？|Ball out of bounds?', '罚1杆，回原处重打|One penalty stroke and replay', '捡回场内不罚|Drop in free', '本洞作废|Skip the hole', '杆数加距离处罚。|Stroke and distance.'], ['最多带几支球杆？|Maximum clubs?', '14|14', '10|10', '20|20', '超过要罚。|More brings a penalty.']],
    calls: [['球有一部分还在界线内侧。|Part of the ball is still inside the boundary.', false, '整个球出界才算出界。|It is out only when all of it is outside.'], ['球员把球从草丛里轻轻挪到平地上再打。|A player nudges the ball from rough onto short grass.', true, '改善球位。|Improving the lie.'], ['球停在球道的旧草皮坑里，球员照样打。|The ball sits in an old divot and the player plays it.', false, '按球所在位置打。|Play it as it lies.']],
    body: ['R&A 与美国高尔夫协会 USGA|The R&A and USGA', 'https://www.randa.org/en/rog/the-rules-of-golf/rule-18', '规则18：出界与遗失球的“杆数加距离”处罚、出界的定义。|Rule 18: stroke-and-distance for lost or out-of-bounds balls, and what counts as out.', '球洞尺寸、14支球杆、历史年份为一般知识。|Hole size, the 14-club limit and dates are general knowledge.'],
    cmp: [1, null, null, true], wiki: ['Golf', '高尔夫球'], media: 'golf swing course',
    ctrlName: '推杆力量|Putt power', results: ['停在洞前|Short', '进洞|Holed', '滑过洞口|Past the hole'], ctrlStep: 2,
    view: { at: [0, 0.6, 0], dist: 30, az: 34, el: 22 }, top: { dist: 95 }, ump: [-9, 3, -20], eye: 'a', sound: 'wind', hitSound: 'clack', sky: '#b7ddff', shadow: 30,
    ball: { type: 'golf', scale: 3, trail: 0.08 },
    players: [P('a', 'r', [-0.9, 28], { face: 90, cap: '#ffffff', long: true, eq: { type: 'golfclub', dir: [0, -1, 0.45] }, reach: 0.95 }), P('b', 'b', [3.2, 29], { face: -90, cap: '#1c6dd0', long: true, i: 3 }), OFF('u', [-6, -23], 70, { shirt: '#f8f9fa' })],
    venue: function (K, V) {
      V.ground({ tex: 'grass', color: '#4c8c38', size: 300 });
      V.field({ w: 36, l: 80, margin: 0, tex: 'grass', stripes: 4, color: '#57a040', ppm: 22, y: 0.001, draw: function (g) {
        g.poly([[-9, 30], [-12, 8], [-7, -12], [-9, -26], [9, -30], [11, -10], [7, 10], [8, 30]], { fill: '#6fbb4c', line: false });
        g.circle(0, -27, 9, { fill: '#86d062', line: false }); g.circle(0, -27, 10.2, { lw: 1.2, color: '#5fae46' });
        g.rect(-2.2, 26.5, 4.4, 3.4, { fill: '#86d062', line: false });
        g.circle(9, -18, 3.2, { fill: '#ead9a3', line: false }); g.circle(11.5, -20, 2.4, { fill: '#ead9a3', line: false }); g.circle(-11, 2, 4, { fill: '#2b86c5', line: false }); g.circle(-13, 6, 3, { fill: '#2b86c5', line: false });
        g.circle(0, -29, 0.16, { fill: '#14351c', line: false });
      } });
      var M = K.m;
      K.cyl(0.03, 0.03, 2.4, M.gloss('#f8f9fa'), [0, 1.2, -29]); K.box(0.7, 0.42, 0.03, M.matte('#e03131'), [0.37, 2.18, -29], { r: 0 });
      K.torus(0.17, 0.025, M.white(), [0, 0.012, -29], { rx: Math.PI / 2 });
      [[-2, 27], [2, 27]].forEach(function (p) { K.ball(0.14, M.gloss('#1c6dd0'), [p[0], 0.13, p[1]]); });
      [[14, 8], [14, -2], [14, -12]].forEach(function (p) { K.cyl(0.07, 0.07, 1, M.white(), [p[0], 0.5, p[1]]); });
      for (var i = 0; i < 26; i++) { var x = (i % 2 ? 1 : -1) * (19 + H.rnd(i) * 9), z = -40 + H.rnd(i + 30) * 74, h = 2.5 + H.rnd(i + 7) * 2.5; K.cyl(0.18, 0.24, h * 0.5, M.matte('#6b4a2b'), [x, h * 0.25, z]); K.ball(h * 0.36, M.matte(i % 3 ? '#2f7d3a' : '#3f9a48'), [x, h * 0.72, z]); }
      K.label('球洞 直径10.8厘米|Hole 10.8 cm', [0, 2.7, -29], { from: 2 }); K.label('发球台|Tee', [0, 0.2, 27], { to: 0 }); K.label('界外白桩|White stakes: out of bounds', [14, 1.2, -2], { from: 3, to: 3 });
    },
    play: function (v) {
      var R = [
        { c: '力量太小：球停在洞口前，要再推一次。|Too soft: it stops short and needs another putt.', end: [0, 0.07, -27.9], b: '还差一点|Short', col: '#e8590c' },
        { c: '力量刚好：球滚进洞里，小鸟球！|Just right: it rolls into the hole. A birdie!', end: [0, -0.02, -29], b: '进洞！|In the hole!', col: '#2f9e44' },
        { c: '太用力：球滑过洞口跑远了。|Too hard: it runs past the hole.', end: [0.45, 0.07, -31.6], b: '推过了|Past', col: '#d9480f' }][v - 1];
      return [
        { d: 5, c: '开球：站在发球台，全力挥杆把球打上球道。|Tee shot: a full swing from the tee sends the ball down the fairway.', shot: 0.2, score: [[0, say('第1杆', 'Stroke 1')]],
          who: { a: [[0.01, [-0.95, 28], { face: 90 }]] }, ball: [[0.01, [0, 0.09, 28]], [1.0, [0, 0.09, 28]], [4.2, [-2.5, 0.07, -8], { h: 9 }], [4.9, [-2.6, 0.07, -10.5]]],
          act: [[1.0, 'a', 'golf', { reachMove: 0.3 }]], cam: { follow: 'ball', az: 36, el: 14, dist: 10 } },
        { d: 5, c: '攻果岭：走到球边，用铁杆把球打上果岭。|Approach: walk to the ball and use an iron to reach the green.', shot: 0.52,
          who: { a: [[2.4, [-3.55, -10.5], { face: 90, ease: 'linear' }]], b: [[3, [3, -12]]] },
          ball: [[0.01, [-2.6, 0.07, -10.5]], [2.9, [-2.6, 0.07, -10.5]], [4.4, [-0.3, 0.07, -24], { h: 4.5 }], [4.9, [0, 0.07, -25.4]]],
          act: [[2.9, 'a', 'golf', { reachMove: 0.3 }]], score: [[2.9, say('第2杆', 'Stroke 2')]], cam: { follow: 'a', az: 40, el: 14, dist: 9 } },
        { d: 4.6, c: R.c, slow: 0.6, shot: 0.5,
          who: { a: [[0.01, [-0.62, -25.4], { face: 90 }]], b: [[0.01, [3.6, -27]]] },
          ball: [[0.01, [0, 0.07, -25.4]], [1.2, [0, 0.07, -25.4]], [3.4, R.end, { ease: 'out' }]],
          act: [[1.2, 'a', 'golf', { dur: 1.2, reachMove: 0.3 }], [3.6, 'a', v === 2 ? 'cheer' : 'pointDown', { touch: false }]],
          score: [[1.2, say('第3杆', 'Stroke 3')], [3.4, v === 2 ? say('3杆进洞', 'Holed in 3') : say('还要再推', 'Putt again')]], banner: [[3.4, R.b, R.col]], snd: [[3.4, v === 2 ? 'cheer' : 'clack']], cam: { at: [0, 0.6, -27.5], az: 60, el: 20, dist: 8 } },
        { d: 4.6, c: '出界示例：开球打偏过了白桩，罚1杆并回原处重打。|Out of bounds: past the white stakes. One penalty stroke and play again from the tee.', shot: 0.75,
          who: { a: [[0.01, [-0.95, 28], { face: 90 }]], b: [[0.01, [3.2, 29]]] },
          ball: [[0.01, [0, 0.09, 28]], [0.9, [0, 0.09, 28]], [3.8, [16.5, 0.07, 0], { h: 8 }]],
          act: [[0.9, 'a', 'golf', { reachMove: 0.3 }], [3.9, 'u', 'armOut', { touch: false }]], ring: [[3.7, [16.5, 0], '#ff3b30', 1.4]],
          banner: [[3.8, '出界：罚1杆|Out of bounds: +1', '#d6336c']], score: [[3.8, say('罚1杆', '+1 penalty')]], snd: [[3.8, 'whistle']], cam: { follow: 'ball', az: -30, el: 18, dist: 12 } },
        { d: 5, c: '结束：18洞打完，总杆数最少的人获胜，大家握手。|The end: after 18 holes the lowest total wins, and players shake hands.', shot: 0.6,
          ball: [[0.01, [0, -0.02, -29]]], who: { a: [[0.01, [-4, -25]], [2.4, [-0.55, -24.5], { face: 90 }]], b: [[0.01, [4, -25]], [2.4, [0.55, -24.5], { face: -90 }]] },
          act: [[3.0, 'a', 'pose', { p: { rh: [-0.05, 1.15, 0.55], lean: 0.15 }, dur: 2, hold: true }], [3.0, 'b', 'pose', { p: { rh: [-0.05, 1.15, 0.55], lean: 0.15 }, dur: 2, hold: true }]],
          score: [[0, say('红 70 杆 · 蓝 72 杆', 'Red 70 · Blue 72')]], banner: [[0.8, '杆数少者胜：红方|Lowest score wins: Red', '#1668d6', 4]], snd: [[0.8, 'cheer']], cam: { at: [0, 1, -24.5], az: 10, el: 10, dist: 7 } }
      ];
    }
  });

  /* ---------- tenpin bowling ---------- */
  var PIN_Z = -8, PINS = [];
  (function () { for (var row = 0; row < 4; row++) for (var i = 0; i <= row; i++) PINS.push([(i - row / 2) * 0.305, PIN_Z - row * 0.264]); })();
  function pinThing(n) {
    return { id: 'p' + n, pos: [PINS[n][0], 0.02, PINS[n][1]], make: function (K) {
      var g = K.group([0, 0, 0]), prof = [[0.001, 0], [0.032, 0], [0.058, 0.09], [0.06, 0.12], [0.028, 0.245], [0.024, 0.28], [0.034, 0.325], [0.03, 0.36], [0.012, 0.38], [0.001, 0.382]];
      K.lathe(prof, K.m.white(), null, { p: g, seg: 20 }); K.torus(0.029, 0.008, K.m.gloss('#e03131'), [0, 0.248, 0], { p: g, rx: Math.PI / 2 }); K.torus(0.026, 0.006, K.m.gloss('#e03131'), [0, 0.272, 0], { p: g, rx: Math.PI / 2 });
      return g; } };
  }
  function fall(who, list, t0) {
    list.forEach(function (n, i) { var t = t0 + i * 0.05, side = PINS[n][0] >= 0 ? 1 : -1; who['p' + n] = [[t, null], [t + 0.5, [PINS[n][0] + side * (0.1 + 0.2 * H.rnd(n)), 0.06, PINS[n][1] - 0.15 - 0.4 * H.rnd(n + 3)], { rot: [-1.55, side * 0.6, side * 0.5 * H.rnd(n + 9)], ease: 'out' }]]; });
  }
  function reset(who) { PINS.forEach(function (p, n) { who['p' + n] = [[0.01, [p[0], 0.02, p[1]], { rot: [0, 0, 0] }]]; }); }
  H.sport({
    id: 'tenpin-bowling', fam: 'precision', region: 'americas', e: '🎳', n: '保龄球（十瓶）|Tenpin bowling',
    what: '把重球沿球道滚出，击倒远端的10个球瓶。|Roll a heavy ball down a lane to knock over ten pins.',
    how: ['拿好球站在助走区。|Hold the ball on the approach.', '助走几步，手臂像钟摆一样放球。|Walk in and swing the arm like a pendulum.', '脚不能越过犯规线。|Do not step past the foul line.', '每格最多投两球。|Up to two balls per frame.', '一局10格，第10格可能投3球。|Ten frames; the tenth may have three balls.'],
    rules: ['每局10格。|Ten frames a game.', '第一球全倒叫 strike（全中）。|All ten with the first ball is a strike.', '两球全倒叫 spare（补中）。|All ten in two balls is a spare.', '全中和补中有加分。|Strikes and spares earn bonus pins.', '越过犯规线该球计0分。|A foul-line fault scores zero for that ball.'],
    score: '全中＝10分加后两球；补中＝10分加后一球；满分300。|Strike: 10 plus the next two balls; spare: 10 plus the next one; a perfect game is 300.',
    fouls: ['脚越过犯规线。|Crossing the foul line.', '球进边沟（该球0分）。|Gutter ball scores nothing.', '同一格投错球道。|Bowling on the wrong lane.'],
    field: '球道从犯规线到1号瓶约18.3米、宽约1.05米。|About 18.3 m from foul line to head pin, about 1.05 m wide.',
    equip: '保龄球、保龄球鞋、球瓶。|Ball, bowling shoes, pins.',
    squad: '个人、双人或团队。|Singles, doubles or teams.',
    time: '一局约10–15分钟每人。|About 10–15 minutes per player per game.',
    hist: '投球撞瓶游戏很古老；现代十瓶规则在19世纪的美国定型。|Pin games are ancient; the ten-pin form settled in the United States in the 1800s.',
    year: 1895, place: ['纽约, 美国|New York, USA', 40.75, -73.99],
    comps: ['世界保龄球锦标赛|World Bowling Championships', '亚运会保龄球（马来西亚是强队）|Asian Games bowling, where Malaysia is strong', 'PBA 巡回赛|PBA Tour'],
    safety: '别跑过犯规线，球道上有油很滑；注意手指。|Do not step onto the oiled lane; watch your fingers.',
    tips: ['手臂自然摆动，不要用力甩。|Let the arm swing freely.', '眼睛瞄球道上的箭头。|Aim at the arrows on the lane.', '瞄1号和3号瓶之间。|Aim between pins 1 and 3 (right-handers).'],
    quiz: [['一局有几格？|Frames in a game?', '10|10', '9|9', '12|12', '第10格可能投三球。|The tenth may take three balls.'], ['满分是多少？|A perfect score?', '300|300', '200|200', '100|100', '需要连续12个全中。|Twelve strikes in a row.'], ['两球全倒叫什么？|All ten in two balls?', '补中 spare|A spare', '全中 strike|A strike', '火鸡|A turkey', '补中加下一球的分。|It adds the next ball.']],
    calls: [['放球时脚尖压过犯规线踩到球道。|The front foot slides past the foul line onto the lane.', true, '犯规，该球0分。|Foul: the ball scores zero.'], ['球滚进边沟后又弹起撞倒一个瓶。|A ball drops into the gutter, bounces out and hits a pin.', true, '边沟球不计分（按一般知识）。|A gutter ball does not count (general knowledge).'], ['球瓶晃了晃又站住。|A pin wobbles and stays up.', false, '没倒就不算。|A standing pin does not count.']],
    body: ['世界保龄球联合会规则（新加坡保龄球协会发布版）|World Bowling rules, as published by Singapore Bowling', 'https://singaporebowling.org.sg/wp-content/uploads/2022/03/IBF-Rules1.pdf', '10格、全中与补中记分、犯规线、第10格。|Ten frames, strike and spare scoring, the foul line and the tenth frame.', '打开的是较早版本；球道尺寸、历史为一般知识。|An older published edition; lane size and history are general knowledge.'],
    cmp: [1, 18.3, 1.05, false], wiki: ['Ten-pin bowling', '保龄球'], media: 'ten pin bowling',
    ctrlName: '出球|Release', results: ['太轻：剩几瓶|Too soft: pins left', '刚好：全中|Pocket: strike', '偏了：进沟|Wide: gutter'],
    view: { at: [0, 0.4, -1], dist: 12, az: 26, el: 22 }, top: { at: [0, 0, 0], dist: 36 }, ump: [-3.4, 2.6, -5], eye: 'a', sound: 'quiet', hitSound: 'thud',
    ball: { type: 'bowling', trail: 0.1, color: '#5b21b6' },
    things: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(pinThing),
    players: [P('a', 'r', [0.28, 13], { long: true }), P('b', 'b', [2.6, 13.4], { long: true, i: 3, face: -130 })],
    venue: function (K, V) {
      V.ground({ tex: 'carpet', color: '#3b2f5c', size: 60 });
      V.field({ w: 1.06, l: 27.5, margin: 0, tex: 'wood', color: '#e2b879', y: 0.02, ppm: 70, draw: function (g) {
        g.line(-0.53, 10, 0.53, 10, 0.04, '#111111'); for (var i = -3; i <= 3; i++) g.poly([[i * 0.13, 5.4], [i * 0.13 - 0.04, 5.75], [i * 0.13 + 0.04, 5.75]], { fill: '#8a4b16', line: false });
      } });
      var M = K.m;
      [-1, 1].forEach(function (s) { K.box(0.24, 0.02, 19, M.black(), [s * 0.66, 0.005, 0.5], { r: 0 }); K.box(0.1, 0.12, 19, M.wood('#7a4f2a'), [s * 0.83, 0.06, 0.5], { r: 0.02 }); });
      K.box(1.9, 0.5, 0.2, M.matte('#1f2937'), [0, 0.25, -9.55]); K.box(1.9, 0.8, 0.12, M.gloss('#c92a2a'), [0, 1.25, -9.4]);
      V.board('STRIKE ZONE', [0, 1.25, -9.33], { w: 1.6 });
      V.hall({ w: 16, l: 40, h: 5, color: '#4c3f77', stripe: '#c92a2a' });
      K.label('犯规线|Foul line', [0.6, 0.1, 10], { to: 0 }); K.label('瞄准箭头|Target arrows', [0.6, 0.1, 5.6], { from: 1, to: 1 }); K.label('1号瓶|Head pin', [0, 0.55, PIN_Z], { from: 2, to: 2 });
    },
    play: function (v) {
      var path = [[[2.4, [0.05, 0.11, -3]], [4.6, [0.02, 0.11, -8.05], { ease: 'out' }], [5.2, [0.05, 0.11, -9.2]]], [[1.4, [0.33, 0.11, -0.5]], [2.7, [0.05, 0.11, -8.0], { curve: -0.12 }], [3.2, [-0.1, 0.11, -9.3]]], [[1.0, [0.62, 0.05, 4]], [2.5, [0.66, 0.05, -5]], [3.2, [0.66, 0.05, -9.4]]]][v - 1];
      var down = [[0, 1, 2, 4], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], []][v - 1];
      var R = [{ c: '力量太轻：球慢慢撞上，只倒了几个瓶。|Too soft: it only topples a few pins.', b: '剩 6 瓶|Six left', col: '#e8590c', s: say('这球 4 分', '4 pins') },
        { c: '力量和线路刚好：弧线切入口袋，全中！|A perfect curve into the pocket: strike!', b: '全中！STRIKE|Strike!', col: '#2f9e44', s: say('全中 X', 'Strike X') },
        { c: '出手偏了：球掉进边沟，一个也没倒。|Off line: into the gutter, nothing falls.', b: '进沟|Gutter', col: '#d9480f', s: say('这球 0 分', '0 pins') }][v - 1];
      var w0 = {}; reset(w0);
      var w1 = {}; reset(w1);
      var w2 = {}; reset(w2); fall(w2, down, 0.9 + [3.9, 2.6, 9][v - 1]); w2.a = [[0.01, [0.28, 11.2]]];
      w0.a = [[0.01, [0.28, 13]], [3.6, [0.28, 11.6]]]; w1.a = [[0.01, [0.28, 11.6]], [1.8, [0.28, 10.55], { ease: 'linear' }]];
      var w3 = {}; reset(w3); w3.a = [[0.01, [0.28, 12.4]], [2.0, [0.28, 9.55], { ease: 'linear' }]];
      var w4 = {}; reset(w4); w4.a = [[0.01, [0.6, 12]]];
      return [
        { d: 4.4, c: '准备：拿球站稳，眼睛瞄准球道箭头，开始助走。|Set up: hold the ball, sight the arrows and start the approach.', shot: 0.4, score: [[0, say('第 7 格', 'Frame 7')]], who: w0,
          ball: [[0.01, 'a:rh']], act: [[0.01, 'a', 'pose', { p: { rh: [-0.2, 1.2, 0.28], lh: [0.02, 1.15, 0.3], lean: 0.15 }, dur: 9, hold: true }]], cam: { at: [0, 0.9, 11.4], az: 56, el: 12, dist: 6 } },
        { d: 3.6, c: '放球：手臂像钟摆往后再往前，低身把球送到球道上。|Release: swing back and through, bend low and lay the ball on the lane.', slow: 0.6, shot: 0.52, who: w1,
          ball: [[0.01, 'a:rh'], [1.9, 'a:rh'], [3.5, [0.3, 0.11, 4.5], { ease: 'out' }]], act: [[1.9, 'a', 'underarm']], cam: { at: [0, 0.6, 9.6], az: 82, el: 9, dist: 5.5 } },
        { d: 6.4, c: R.c, slow: 0.7, shot: 0.6, who: w2,
          ball: [[0.01, [0.3, 0.11, 4.5]], [0.9, [0.34, 0.11, 3]]].concat(path.map(function (k) { return [0.9 + k[0], k[1], k[2]]; })),
          act: [[4.6, 'a', v === 2 ? 'cheer' : 'hop', { touch: false }]], banner: [[0.9 + [4.0, 2.8, 2.8][v - 1], R.b, R.col]], score: [[0.9 + [4.0, 2.8, 2.8][v - 1], R.s]], snd: v === 3 ? [] : [[0.9 + [3.9, 2.6, 9][v - 1], 'thud'], [4.6, v === 2 ? 'cheer' : 'clack']],
          cam: { at: [0, 0.3, -6.6], az: 20, el: 22, dist: 5.5 } },
        { d: 4.6, c: '犯规示例：放球时脚滑过犯规线，这一球记0分。|Foul: the foot slides past the foul line, so the ball scores zero.', shot: 0.55, who: w3,
          ball: [[0.01, 'a:rh'], [2.0, 'a:rh'], [4.4, [0.2, 0.11, 0]]], act: [[2.0, 'a', 'underarm']], ring: [[2.0, [0.28, 9.85], '#ff3b30', 0.35]], banner: [[2.3, '犯规：踩线|Foul: over the line', '#d6336c']], snd: [[2.3, 'beep']], score: [[2.3, say('犯规 0 分', 'Foul: 0')]], cam: { at: [0.2, 0.4, 9.8], az: 88, el: 14, dist: 4.5 } },
        { d: 5, c: '结束：10格打完，总分高的人赢。|The end: after ten frames the higher total wins.', shot: 0.6, who: Object.assign(w4, { b: [[2.2, [-0.5, 12]]] }),
          ball: [[0.01, null]], act: [[1.0, 'a', 'cheer']], score: [[0, say('红 214 : 198 蓝', 'Red 214 : 198 Blue')]], banner: [[0.8, '红方胜|Red wins', '#1668d6', 4]], snd: [[0.8, 'cheer']], cam: { at: [0, 1, 12], az: 20, el: 10, dist: 6 } }
      ];
    }
  });

  /* ---------- lawn bowls & petanque ---------- */
  H.sport({
    id: 'lawn-bowls', fam: 'precision', region: 'europe', e: '🟤', n: '草地滚球|Lawn bowls',
    what: '把一侧偏重的球滚向小白球（jack），比谁停得近。|Roll biased bowls towards a small white jack and finish closest.',
    how: ['先投出小白球 jack。|Deliver the jack first.', '站在垫子上滚球。|Bowl with a foot on the mat.', '球有偏心，会走弧线。|The bias makes the bowl curve.', '双方轮流投球。|Sides bowl in turn.', '一轮结束后数靠近 jack 的球得分。|Count shots when the end is over.'],
    rules: ['出手时一只脚要在垫上或垫上方。|One foot must be on or above the mat at delivery.', 'jack 至少离垫线23米。|The jack must be at least 23 m from the mat line.', '球停在离垫线14米内算死球。|A bowl stopping under 14 m is dead.', '比对方最近球更近的球，每个得1分。|Each bowl closer than the other side’s best scores a shot.', '进沟且没碰过 jack 的球出局。|A bowl in the ditch that never touched the jack is dead.'],
    score: '每轮只有一方得分。|Only one side scores on each end.',
    fouls: ['脚离开垫子（脚误）。|Foot fault.', '球滚出所在赛道。|Bowl goes off the rink.', '别人投球时干扰。|Distracting the bowler.'],
    field: '平整草地（green），分成多条赛道；投球距离超过23米。|A flat green split into rinks; the jack is over 23 m away.',
    equip: '一套偏心球、jack、垫子、测距尺。|A set of biased bowls, jack, mat, measure.',
    squad: '单打、双打、三人、四人。|Singles, pairs, triples, fours.',
    time: '约2–3小时。|About 2–3 hours.',
    hist: '滚球游戏在中世纪英格兰已流行；现代规则19世纪在苏格兰整理。|Bowls was played in medieval England; modern laws were set down in Scotland in the 1800s.',
    year: 1848, place: ['格拉斯哥, 苏格兰|Glasgow, Scotland', 55.86, -4.25],
    comps: ['世界草地滚球锦标赛|World Bowls Championship', '英联邦运动会（马来西亚常夺牌）|Commonwealth Games, where Malaysia often wins medals'],
    safety: '弯腰时保护腰部；穿平底鞋保护草地。|Protect your back when bending; wear flat shoes.',
    tips: ['分清球的偏向。|Know which side the bias is.', '出手要平稳贴地。|Deliver smoothly along the ground.', '先求力度再求线路。|Get the weight right first.'],
    quiz: [['小白球叫什么？|What is the small white target called?', 'jack|The jack', 'puck|The puck', 'cue|The cue', '大家都要靠近它。|Everyone aims to get close to it.'], ['球为什么走弧线？|Why do bowls curve?', '有偏心 bias|Because of bias', '地面是斜的|The green slopes', '球是椭圆的橄榄球|They are rugby balls', '一侧形状不同。|One side is shaped differently.'], ['出手时脚要怎样？|Your foot at delivery?', '在垫上或垫上方|On or above the mat', '随便|Anywhere', '离垫1米|A metre away', '否则是脚误。|Otherwise it is a foot fault.']],
    calls: [['出手时两脚都完全离开垫子。|Both feet are clear of the mat at delivery.', true, '脚误。|Foot fault.'], ['球碰到 jack 后掉进沟里。|A bowl touches the jack and then drops into the ditch.', false, '碰过 jack 的“toucher”仍然有效。|A toucher stays live.'], ['球停在离垫线10米处。|A bowl stops 10 m from the mat line.', true, '不足14米，死球。|Under 14 m: dead.']],
    body: ['世界草地滚球总会 World Bowls|World Bowls', 'https://www.worldbowls.com/wp-content/uploads/2023/05/Laws_of_the_Sport_Fourth_Edition.pdf', '第四版规则：jack 23米、脚误、14米死球、记分、bias 定义。|Laws, fourth edition: 23 m jack, foot fault, 14 m dead bowl, scoring, bias.', '场地尺寸部分没有读到；历史为一般知识。|The green-size sections were not read; history is general knowledge.'],
    cmp: [4, 37, 5, false], wiki: ['Bowls', '草地滚球'], media: 'lawn bowls green',
    ctrlName: '出球力量|Weight', results: ['太短|Short', '贴着jack|Close', '太长|Too long'],
    view: { at: [0, 0.3, 4], dist: 16, az: 28, el: 24 }, top: { at: [0, 0, 0], dist: 68 }, ump: [-4, 2.4, -12], eye: 'a', sound: 'wind', hitSound: 'clack', sky: '#bfe0ff',
    ball: { type: 'bowls', trail: 0.09, scale: 1.3, color: '#7a1f12' },
    things: [{ id: 'j', pos: [0, 0.035, -13], make: function (K) { var g = K.group([0, 0, 0]); K.ball(0.05, K.m.white(), null, { p: g }); return g; } },
      { id: 'o1', pos: [-0.55, 0.08, -11.6], make: function (K) { var g = K.group([0, 0, 0]); K.ball(0.08, K.m.gloss('#1d3a8a'), null, { p: g }); return g; } },
      { id: 'o2', pos: [0.8, 0.08, -14.1], make: function (K) { var g = K.group([0, 0, 0]); K.ball(0.08, K.m.gloss('#1d3a8a'), null, { p: g }); return g; } }],
    players: [P('a', 'r', [0.25, 14], { long: false }), P('b', 'b', [1.8, 15.2], { i: 3 }), OFF('u', [-2.2, -13.5], 80, { shirt: '#f8f9fa' })],
    venue: function (K, V) {
      V.ground({ tex: 'grass', color: '#4f8f3c', size: 120 });
      V.field({ w: 5, l: 37, margin: 0.4, tex: 'grass', color: '#62b04a', stripes: 2, y: 0.002, ppm: 40, draw: function (g) { g.line(-2.5, -18.5, -2.5, 18.5, 0.05); g.line(2.5, -18.5, 2.5, 18.5, 0.05); g.rect(-0.02, 13.8, 0.54, 0.62, { fill: '#111827', line: false }); } });
      var M = K.m;
      [-19.1, 19.1].forEach(function (z) { K.box(5.8, 0.05, 0.35, M.matte('#8a7a5a'), [0, 0.01, z], { r: 0 }); K.box(5.8, 0.3, 0.2, M.wood('#9c6b3c'), [0, 0.15, z + (z < 0 ? -0.27 : 0.27)]); });
      [-2.9, 2.9].forEach(function (x) { K.box(0.1, 0.1, 38, M.matte('#2f7d3a'), [x, 0.05, 0]); });
      V.stands({ w: 14, l: 40, rows: 3, sides: 'w' });
      K.label('垫子|Mat', [0.6, 0.15, 14], { to: 0 }); K.label('Jack 小白球|Jack', [0, 0.45, -13]);
    },
    play: function (v) {
      var end = [[-0.2, 0.08, -8.6], [0.12, 0.08, -12.82], [0.3, 0.08, -17.6]][v - 1];
      var R = [{ c: '力量太小：球停在半路，没能靠近 jack。|Too light: it pulls up well short.', b: '太短|Short', col: '#e8590c', s: sc(8, 10) },
        { c: '力度和弧线刚好：贴着 jack 停下，红方得分！|Perfect weight and curve: it rests by the jack. A shot for Red!', b: '最近！+1|Closest! +1', col: '#2f9e44', s: sc(9, 9) },
        { c: '太用力：球滚过 jack 很远。|Too heavy: it runs far past the jack.', b: '太长|Too long', col: '#d9480f', s: sc(8, 10) }][v - 1];
      return [
        { d: 4.6, c: '观察局面：蓝方两个球靠近小白球，红方轮到投球。|Read the head: Blue has two bowls near the jack; it is Red’s turn.', shot: 0.5, score: [[0, sc(8, 9)]], ball: [[0.01, 'a:rh']], who: { a: [[0.01, [0.25, 14]]] },
          cam: { at: [0, 0.2, -12.6], az: 28, el: 32, dist: 7 } },
        { d: 4.2, c: '出球：一脚踩垫，屈膝低身，让球沿草面滚出。|Delivery: a foot on the mat, knees bent, roll the bowl along the grass.', slow: 0.6, shot: 0.4, ball: [[0.01, 'a:rh'], [1.6, 'a:rh'], [4.0, [1.15, 0.08, 6], { ease: 'out' }]],
          who: { a: [[0.01, [0.25, 14]]] }, act: [[1.6, 'a', 'underarm', { reachMove: 0.2 }]], cam: { at: [0.2, 0.6, 13.3], az: 66, el: 10, dist: 5 } },
        { d: 6, c: R.c, slow: 0.8, shot: 0.9, ball: [[0.01, [1.15, 0.08, 6]], [5.0, end, { ease: 'out', curve: -0.9 }]],
          act: [[5.2, 'a', v === 2 ? 'cheer' : 'hop', { touch: false }], [5.0, 'u', 'pointDown', { touch: false }]], banner: [[4.9, R.b, R.col]], score: [[4.9, R.s]], snd: [[4.9, v === 2 ? 'cheer' : 'clack']], cam: { follow: 'ball', az: 24, el: 30, dist: 6.5 } },
        { d: 4.2, c: '犯规示例：出手时脚离开了垫子，裁判提醒，再犯则该球无效。|Foot fault: the foot is off the mat. A warning first; next time the bowl is dead.', shot: 0.4, ball: [[0.01, 'a:rh'], [1.5, 'a:rh'], [3.8, [0.6, 0.08, 7], { ease: 'out' }]],
          who: { a: [[0.01, [0.9, 13.2]]] }, act: [[1.5, 'a', 'underarm', { reachMove: 0.2 }], [2.6, 'b', 'armUp', { touch: false }]], ring: [[1.4, [0.9, 13.2], '#ff3b30', 0.5]], banner: [[1.9, '脚误|Foot fault', '#d6336c']], snd: [[1.9, 'whistle']], cam: { at: [0.6, 0.4, 13.5], az: 80, el: 16, dist: 5 } },
        { d: 4.8, c: '结束：打满局数或先到目标分的一方胜，双方握手。|The end: the leader after the set number of ends wins, and they shake hands.', shot: 0.6, ball: [[0.01, null]],
          who: { a: [[0.01, [-1.5, -8]], [2.2, [-0.55, -9], { face: 90 }]], b: [[0.01, [1.5, -8]], [2.2, [0.55, -9], { face: -90 }]] },
          act: [[2.7, 'a', 'pose', { p: { rh: [-0.05, 1.15, 0.55] }, dur: 2, hold: true }], [2.7, 'b', 'pose', { p: { rh: [-0.05, 1.15, 0.55] }, dur: 2, hold: true }]], score: [[0, sc(21, 18)]], banner: [[0.8, '红方 21:18 胜|Red wins 21–18', '#1668d6', 4]], cam: { at: [0, 0.9, -9], az: 10, el: 14, dist: 6 } }
      ];
    }
  });

  H.sport({
    id: 'petanque', fam: 'precision', region: 'europe', e: '🔘', n: '法式滚球|Pétanque',
    what: '站在小圆圈里抛金属球，比谁离小木球最近。|Toss metal boules from a small circle and finish closest to the jack.',
    how: ['画一个圆圈，抛出小木球 jack。|Draw a circle and throw the jack.', '双脚站在圈内抛球。|Throw with both feet inside the circle.', '离得远的一方继续投。|The side that is not closest keeps throwing.', '可以滚近，也可以撞开对方的球。|Roll up close or shoot the other boule away.', '一轮结束按更近的球数得分。|Score one point per boule closer than the best opposing one.'],
    rules: ['单打和双打每人3球，三人赛每人2球。|Three boules each in singles and doubles, two in triples.', '圆圈直径35–50厘米。|The circle is 35–50 cm across.', 'jack 抛到6–10米处。|The jack lands 6–10 m away.', '球落地前双脚不能离圈或离地。|Feet stay in the circle until the boule lands.', '先得13分者胜。|First to 13 points.'],
    score: '每轮只有一方得分，可得1–6分。|One side scores each end, from 1 to 6 points.',
    fouls: ['脚踩圈或出圈。|Stepping on or out of the circle.', '球没落地就抬脚。|Lifting a foot before the boule lands.', '超时（按赛事规定）。|Taking too long.'],
    field: '任何平整的碎石或沙土地。|Any level gravel or packed earth.',
    equip: '金属球 boules、小木球 jack、量尺。|Steel boules, wooden jack, tape measure.',
    squad: '单打、双打或三人队。|Singles, doubles or triples.',
    time: '约1小时。|About an hour.',
    hist: '1907–1910年前后在法国南部小城 La Ciotat 成形。|Took its modern form around 1907–1910 in La Ciotat in the south of France.',
    year: 1910, place: ['拉西约塔, 法国|La Ciotat, France', 43.17, 5.6],
    comps: ['FIPJP 世界锦标赛|FIPJP World Championships', '马赛大赛|La Marseillaise'],
    safety: '金属球很重，抛球时确认前面没人。|Boules are heavy; never throw when someone is in front.',
    tips: ['手心向下握球，出手带回旋。|Hold palm-down and give backspin.', '眼睛看落点。|Look at where it should land.', '蹲低可以控制距离。|Crouching helps control distance.'],
    quiz: [['打到几分获胜？|Points to win?', '13|13', '21|21', '11|11', '联赛有时打11分。|Some leagues play to 11.'], ['双脚必须在哪里？|Where must your feet be?', '圆圈内|Inside the circle', '圈外|Behind the circle', '任意|Anywhere', '球落地前不能动。|Until the boule lands.'], ['三人赛每人几个球？|Boules each in triples?', '2|2', '3|3', '4|4', '单双打是3个。|Three in singles and doubles.']],
    calls: [['投球时脚尖压在圆圈线上。|A toe rests on the circle.', true, '脚要完全在圈内。|Feet must be fully inside.'], ['用自己的球把对方球撞开。|A player knocks an opponent’s boule away.', false, '这是合法的“射球”。|Shooting is legal.'], ['球出手后球没落地就走出圈。|The player steps out while the boule is still in the air.', true, '要等球落地。|Wait until it lands.']],
    body: ['世界法式滚球总会 FIPJP|FIPJP', 'https://fipjp.org/images/2021/reglements/Official_Rules_Petanque-En.pdf', '官方规则：队制与球数、圆圈、jack 距离、脚的位置、13分。|Official rules: teams and boules, circle, jack distance, feet, 13 points.', '历史与赛事为一般知识。|History and events are general knowledge.'],
    cmp: [3, 15, 4, false], wiki: ['Pétanque', '法式滚球'], media: 'petanque boules',
    ctrlName: '抛球力量|Throw power', results: ['太短|Short', '贴球|Close', '太远|Long'],
    view: { at: [0, 0.6, 0.5], dist: 10, az: 40, el: 22 }, top: { dist: 24 }, ump: [-4.6, 2.2, -2], eye: 'a', sound: 'wind', hitSound: 'clack',
    ball: { type: 'petanque', trail: 0.06, scale: 1.8 },
    things: [{ id: 'j', pos: [0, 0.03, -4], make: function (K) { var g = K.group([0, 0, 0]); K.ball(0.04, K.m.plastic('#f08c00'), null, { p: g }); return g; } },
      { id: 'o1', pos: [0.5, 0.07, -3.6], make: function (K) { var g = K.group([0, 0, 0]); K.ball(0.07, K.m.metal('#4b5563'), null, { p: g }); return g; } },
      { id: 'o2', pos: [-0.8, 0.07, -4.9], make: function (K) { var g = K.group([0, 0, 0]); K.ball(0.07, K.m.metal('#4b5563'), null, { p: g }); return g; } }],
    players: [P('a', 'r', [0, 4], { long: false, cap: '#ffffff' }), P('b', 'b', [1.9, 3.6], { i: 3, long: true }), OFF('u', [-3, -3.6], 90, { shirt: '#f8f9fa' })],
    venue: function (K, V) {
      V.ground({ tex: 'grass', color: '#5a9645', size: 80 });
      V.field({ w: 4, l: 14, margin: 0.6, tex: 'sand', color: '#cdb187', y: 0.003, ppm: 90, draw: function (g) { g.circle(0, 4, 0.25, { lw: 0.03, color: '#111827' }); g.box(0, 0, 4, 14, { lw: 0.04, color: '#8a6a45' }); } });
      var M = K.m;
      [[-6.5, -8], [6.5, -11], [-7, 3]].forEach(function (p) { K.cyl(0.16, 0.22, 2.6, M.matte('#7a5a38'), [p[0], 1.3, p[1]]); K.ball(1.1, M.matte('#4a8f3f'), [p[0], 3.2, p[1]], { s: [1, 0.85, 1] }); });
      for (var i = 0; i < 3; i++) K.box(1.6, 0.08, 0.4, M.wood('#a9713f'), [-3.4, 0.45, -1 + i * 2.2]);
      K.label('圆圈 35–50厘米|Circle 35–50 cm', [0.4, 0.1, 4], { to: 1 }); K.label('小木球 jack|Jack', [0, 0.4, -4]);
    },
    play: function (v) {
      var fly = [[0, 0.07, -1.6], [0.1, 0.07, -3.35], [0.2, 0.07, -5.6]][v - 1], end = [[0.05, 0.07, -2.5], [0.06, 0.07, -3.88], [0.25, 0.07, -6.3]][v - 1];
      var R = [{ c: '力量太小：球停得太早。|Too soft: it stops short.', b: '太短|Short', col: '#e8590c', s: sc(9, 11) },
        { c: '高抛带回旋：落地后慢慢滚到小球旁！|A high lob with backspin that creeps up to the jack!', b: '最近！+1|Closest! +1', col: '#2f9e44', s: sc(10, 10) },
        { c: '太用力：冲过了小球。|Too hard: it runs past the jack.', b: '太远|Too long', col: '#d9480f', s: sc(9, 11) }][v - 1];
      return [
        { d: 4.2, c: '局面：蓝方的球目前最近，红方站进圆圈。|The position: Blue is closest, so Red steps into the circle.', shot: 0.5, score: [[0, sc(9, 10)]], ball: [[0.01, 'a:rh']], who: { a: [[0.01, [0, 4]]] }, cam: { at: [0, 0.2, -4], az: 30, el: 36, dist: 5 } },
        { d: 3.8, c: '出手：双脚在圈内，屈膝、手臂后摆。|Set the throw: feet inside, knees bent, arm back.', slow: 0.6, shot: 0.42, ball: [[0.01, 'a:rh'], [1.7, 'a:rh'], [3.2, fly, { h: 1.5 }]],
          who: { a: [[0.01, [0, 4]]] }, act: [[1.7, 'a', 'underarm', { reachMove: 0.05 }]], cam: { at: [0, 0.8, 3.4], az: 78, el: 9, dist: 5 } },
        { d: 4.6, c: R.c, slow: 0.6, shot: 0.6, ball: [[0.01, 'a:rh'], [0.9, 'a:rh'], [2.4, fly, { h: 1.7 }], [3.6, end, { ease: 'out' }]],
          who: { a: [[0.01, [0, 4]]] }, act: [[0.9, 'a', 'underarm', { reachMove: 0.05 }], [3.8, 'a', v === 2 ? 'cheer' : 'hop', { touch: false }], [3.8, 'u', 'pointDown', { touch: false }]], banner: [[3.6, R.b, R.col]], score: [[3.6, R.s]], snd: [[2.4, 'thud'], [3.6, 'clack']], cam: { at: [0, 0.5, -1.4], az: 58, el: 20, dist: 8 } },
        { d: 4.2, c: '犯规示例：球还在空中，脚就迈出了圆圈。|Foul: stepping out of the circle while the boule is still in the air.', shot: 0.55, ball: [[0.01, 'a:rh'], [1.2, 'a:rh'], [3.0, [0.4, 0.07, -3], { h: 1.6 }]],
          who: { a: [[0.01, [0, 4]], [1.4, [0, 4]], [2.3, [0, 3.2]]] }, act: [[1.2, 'a', 'underarm', { reachMove: 0.05 }], [2.6, 'u', 'armUp', { touch: false }]], ring: [[1.9, [0, 3.4], '#ff3b30', 0.45]], banner: [[2.2, '出圈过早|Left the circle early', '#d6336c']], snd: [[2.2, 'whistle']], cam: { at: [0, 0.4, 3.6], az: 85, el: 18, dist: 4 } },
        { d: 4.8, c: '结束：先到13分的一方获胜。|The end: first to 13 points wins.', shot: 0.6, ball: [[0.01, null]], who: { a: [[0.01, [-1.2, 0]], [2.2, [-0.55, 0], { face: 90 }]], b: [[2.2, [0.55, 0], { face: -90 }]] },
          act: [[2.7, 'a', 'pose', { p: { rh: [-0.05, 1.15, 0.55] }, dur: 2, hold: true }], [2.7, 'b', 'pose', { p: { rh: [-0.05, 1.15, 0.55] }, dur: 2, hold: true }]], score: [[0, sc(13, 10)]], banner: [[0.8, '红方 13:10 胜|Red wins 13–10', '#1668d6', 4]], cam: { at: [0, 0.9, 0], az: 0, el: 14, dist: 5.5 } }
      ];
    }
  });

  /* ---------- target faces ---------- */
  function face(K, rings, R, pos, parent) {
    var c = document.createElement('canvas'); c.width = c.height = 512; var g = c.getContext('2d');
    rings.forEach(function (r) { g.fillStyle = r[1]; g.beginPath(); g.arc(256, 256, r[0] * 256, 0, 7); g.fill(); g.strokeStyle = r[1] === '#1a1a1a' ? '#ddd' : '#333'; g.lineWidth = 1.5; g.stroke(); });
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    var m = new T.Mesh(new T.CircleGeometry(R, 48), new T.MeshStandardMaterial({ map: t, roughness: 0.85 })); m.position.set(pos[0], pos[1], pos[2]); (parent || K.root).add(m); return m;
  }
  var ARCH = []; (function () { var col = ['#f4f4f4', '#f4f4f4', '#1a1a1a', '#1a1a1a', '#2b7fd8', '#2b7fd8', '#e03131', '#e03131', '#ffd43b', '#ffd43b']; for (var i = 0; i < 10; i++) ARCH.push([1 - i * 0.1, col[i]]); })();

  H.sport({
    id: 'archery', fam: 'precision', region: 'asia', e: '🏹', n: '射箭|Archery',
    what: '用弓把箭射向远处的靶，越靠中心分数越高。|Shoot arrows at a distant target; the nearer the centre, the higher the score.',
    how: ['站在起射线两侧。|Stand astride the shooting line.', '搭箭，举弓，拉弓到脸旁固定点。|Nock, raise and draw to a fixed point on your face.', '瞄准后平稳撒放。|Aim and release smoothly.', '保持姿势直到箭中靶。|Hold the follow-through.', '一组射完后一起去记分取箭。|After the end, score and collect together.'],
    rules: ['奥运反曲弓射程70米。|Olympic recurve distance is 70 m.', '靶面10环到1环。|Scoring zones run from 10 down to 1.', '对抗赛用局分制，先得6分胜。|Matches use set points; first to 6 wins.', '信号开始前不能举弓。|Do not raise the bow before the signal.', '压线的箭按高分环计（按一般知识）。|A line-cutter scores the higher ring (general knowledge).'],
    score: '每支箭1–10分；局分制中赢一局2分、平1分。|1–10 per arrow; a set won gives 2 set points, a tie 1 each.',
    fouls: ['信号前举弓或超时。|Raising the bow early or shooting out of time.', '多射箭。|Shooting too many arrows.', '不在起射线射。|Not shooting from the line.'],
    field: '射程70米（奥运反曲弓），靶面直径122厘米。|70 m for Olympic recurve, on a 122 cm face.',
    equip: '弓、箭、护指、护臂、靶。|Bow, arrows, finger tab, arm guard, target.',
    squad: '个人、团体、混合团体。|Individual, team and mixed team.',
    time: '每支箭通常20–40秒。|Usually 20–40 seconds per arrow.',
    hist: '弓箭是人类最古老的工具之一，各大文明都有射艺传统。|The bow is one of humanity’s oldest tools, with traditions across many civilisations.',
    year: 1900, place: ['巴黎, 法国（首次进奥运）|Paris, France (first Olympics)', 48.85, 2.35],
    comps: ['奥运会|Olympic Games', '世界射箭锦标赛|World Archery Championships', '世界杯|Archery World Cup'],
    safety: '只对着靶子拉弓；前方有人绝不举弓；听口令。|Draw only towards the target; never when anyone is downrange; obey the whistles.',
    tips: ['每次站姿一样。|Stand the same way every time.', '用背部肌肉拉弓。|Draw with your back muscles.', '撒放后手别急着收。|Let the hand follow through.'],
    quiz: [['靶心是几环？|The centre scores?', '10|10', '5|5', '100|100', '黄色区域是9和10环。|Gold is 9 and 10.'], ['奥运反曲弓射程？|Olympic recurve distance?', '70米|70 m', '18米|18 m', '122米|122 m', '靶面直径122厘米。|The face is 122 cm.'], ['对抗赛先得几分胜？|Set points to win?', '6|6', '10|10', '3|3', '赢局2分、平局1分。|2 for a win, 1 for a tie.']],
    calls: [['开始信号响之前就举起了弓。|A bow is raised before the start signal.', true, '违规。|Not allowed.'], ['箭反弹落地但靶面上有痕迹。|An arrow bounces out but leaves a mark.', false, '按痕迹记分。|It scores by the mark.'], ['超过规定时间才撒放。|An arrow is released after time.', true, '超时。|Out of time.']],
    body: ['世界射箭联合会 World Archery|World Archery', 'https://extranet.worldarchery.sport/documents/index.php/Rules/Rule_Book_versions/2026-03-13/EN/EN-Book_3_-_2026-03-13_Version.pdf', '2026规则第3册：时间限制、局分制、起射线、信号前不得举弓、反弹箭。|Book 3 (2026): time limits, set system, shooting line, no raising before the signal, rebounds.', '70米与靶面尺寸、环值、历史为一般知识。|The 70 m distance, face size, ring values and history are general knowledge.'],
    cmp: [1, 70, null, true], wiki: ['Archery', '射箭'], media: 'archery competition target',
    ctrlName: '瞄准高低|Aim height', names: ['偏低|Low', '正好|On target', '偏高|High'], results: ['7环|7 ring', '10环|10 ring', '6环|6 ring'],
    view: { at: [0, 1.3, 0], dist: 22, az: 74, el: 12 }, top: { dist: 90 }, ump: [-4, 2.2, 22], eye: 'a', sound: 'wind', hitSound: 'thud', shadow: 20,
    ball: { type: 'arrow', point: true, scale: 1.4, noTrail: false, trail: 0.03 },
    players: [P('a', 'r', [0, 35.2], { face: 180, cap: '#ffffff', long: true, eq: { type: 'bow', hand: 'l', dir: [0, 1, 0] } }), P('b', 'b', [3, 35.2], { face: 180, i: 3, long: true, eq: { type: 'bow', hand: 'l', dir: [0, 1, 0] } }), OFF('u', [-3.6, 37.2], 150)],
    venue: function (K, V) {
      V.ground({ tex: 'grass', color: '#4f8f3c', size: 200 });
      V.field({ w: 14, l: 78, margin: 0, tex: 'grass', color: '#5fa747', stripes: 5, y: 0.002, ppm: 20, draw: function (g) { g.line(-7, 35, 7, 35, 0.16); g.line(-7, 39, 7, 39, 0.16, '#ffd43b'); [-4.5, -1.5, 1.5, 4.5].forEach(function (x) { g.line(x, -35, x, 35, 0.05, 'rgba(255,255,255,.5)'); }); } });
      var M = K.m;
      [0, 3].forEach(function (x) {
        K.box(1.5, 1.5, 0.35, M.matte('#e3c27a'), [x, 1.3, -35.2]); face(K, ARCH, 0.61, [x, 1.3, -35.0]);
        [-0.6, 0.6].forEach(function (dx) { K.rod([x + dx, 0, -34.8], [x + dx * 0.8, 1.9, -35.45], 0.04, M.wood('#9c6b3c')); }); K.rod([x, 0, -36.3], [x, 1.9, -35.45], 0.04, M.wood('#9c6b3c'));
      });
      V.stands({ w: 18, l: 76, rows: 4, sides: 'w' });
      K.label('起射线|Shooting line', [2, 0.2, 35], { to: 1 }); K.label('70 米外的靶 122厘米|Target 122 cm, 70 m away', [0, 2.5, -35], { from: 2 });
    },
    play: function (v) {
      var hit = [[0.12, 1.12, -34.99], [0.02, 1.31, -34.99], [-0.2, 1.55, -34.99]][v - 1];
      var R = [{ c: '瞄得偏低：箭落在红色环下方，得7环。|Aimed low: the arrow lands below centre in the 7.', b: '7 环|7', col: '#e8590c', s: sc(26, 28) },
        { c: '瞄得正好：箭正中黄心，10环！|On target: straight into the gold for a 10!', b: '10 环！|Ten!', col: '#2f9e44', s: sc(29, 28) },
        { c: '瞄得偏高：箭打在蓝色区域。|Aimed high: the arrow sticks in the blue.', b: '6 环|6', col: '#d9480f', s: sc(25, 28) }][v - 1];
      var still = { a: [[0.01, [0, 35.2], { face: 180 }]] };
      var nock = [0, 1.48, 34.6];
      return [
        { d: 4.6, c: '准备：跨在起射线上搭箭，举弓对准靶子。|Get ready: straddle the line, nock an arrow and raise the bow at the target.', shot: 0.6, score: [[0, sc(19, 19)]], who: still,
          ball: [[0.01, 'a:rh']], act: [[1.6, 'a', 'pose', { p: { twist: 1.25, rh: [-0.2, 1.3, 0.35], lh: [0.1, 1.45, 0.7], rf: [-0.06, 0, -0.3], lf: [0.06, 0, 0.3] }, dur: 3, hold: true }]], snd: [[0.3, 'whistle']], cam: { at: [0, 1.3, 35], az: -78, el: 8, dist: 4.5 } },
        { d: 4.6, c: '拉弓：把弦拉到下巴，稳住，瞄准黄心。|Draw: bring the string to the chin, hold steady and aim at the gold.', shot: 0.6, who: still,
          ball: [[0.01, nock]], act: [[1.8, 'a', 'release', { dur: 6, hold: true, touch: false }]], cam: { at: [0, 1.45, 35], az: -68, el: 8, dist: 3.4 } },
        { d: 5.4, c: R.c, slow: 0.55, shot: 0.72, who: still,
          ball: [[0.01, nock], [1.2, nock], [3.6, hit, { h: 1.1 }]], act: [[1.2, 'a', 'release', { dur: 3, hold: true, touch: false }], [4.2, 'a', v === 2 ? 'cheer' : 'hop', { touch: false }]],
          banner: [[3.7, R.b, R.col]], score: [[3.7, R.s]], snd: [[1.2, 'swish'], [3.6, 'thud']].concat(v === 2 ? [[3.9, 'cheer']] : []), cam: { follow: 'ball', az: 38, el: 10, dist: 4.2 } },
        { d: 4.4, c: '违规示例：开始信号还没响就举起了弓。|Foul: raising the bow before the start signal.', shot: 0.5, who: { b: [[0.01, [3, 35.2], { face: 180 }]] },
          ball: [[0.01, null]], act: [[1.4, 'b', 'release', { dur: 4, hold: true, touch: false }], [2.3, 'u', 'armUp', { touch: false }]], ring: [[1.2, [3, 35.2], '#ff3b30', 0.7]], banner: [[1.8, '信号前举弓|Bow raised early', '#d6336c']], snd: [[1.8, 'whistle']], cam: { at: [2, 1.3, 35], az: 40, el: 10, dist: 6 } },
        { d: 5, c: '结束：先得6个局分的射手获胜，一起去靶前记分。|The end: first to 6 set points wins, and they walk up to score.', shot: 0.6, ball: [[0.01, [0.02, 1.31, -34.99]]],
          who: { a: [[0.01, [0, -30.5], { face: 180 }], [2.4, [0, -33.4], { face: 180 }]], b: [[0.01, [2.4, -30.5]], [2.4, [1.6, -33.4]]] }, act: [[3.0, 'a', 'point', { touch: false }]],
          score: [[0, say('局分 红 6 : 4 蓝', 'Sets: Red 6 : 4 Blue')]], banner: [[0.8, '红方胜|Red wins', '#1668d6', 4]], snd: [[0.8, 'cheer']], cam: { at: [0.5, 1.2, -34], az: 24, el: 10, dist: 6 } }
      ];
    }
  });

  var PIST = []; (function () { for (var i = 0; i < 10; i++) PIST.push([1 - i * 0.1, i >= 6 ? '#1a1a1a' : '#f6f3ea']); PIST.push([0.035, '#f6f3ea']); })();
  H.sport({
    id: 'air-pistol', fam: 'precision', region: 'europe', e: '🎯', n: '10米气手枪|10 m air pistol',
    what: '奥运射击项目：单手持气手枪射10米外的纸靶或电子靶。|An Olympic shooting sport: one-handed air-pistol shots at a target 10 m away.',
    how: ['裁判发令后才能拿枪装弹。|Handle the pistol only on the range officer’s command.', '侧身站立，单手持枪。|Stand side-on, using one hand only.', '手臂抬起，慢慢下降到瞄准区。|Raise the arm and settle down onto the aim.', '呼吸放稳后轻扣扳机。|Breathe, hold and squeeze gently.', '每发记环，比总环数。|Each shot is scored and totals are compared.'],
    rules: ['只能单手持枪，手腕不能有支撑。|One hand only, with no wrist support.', '资格赛60发。|Qualification is 60 shots.', '使用电子靶时限75分钟。|75 minutes with electronic targets.', '枪口永远朝向靶区。|The muzzle always points downrange.', '违反安全规定会被取消资格。|Unsafe handling leads to disqualification.'],
    score: '每发按落点记环，最高10环（决赛用小数环）。|Each shot scores by ring up to 10 (finals use decimals).',
    fouls: ['双手持枪或手腕支撑。|Using two hands or a wrist support.', '口令前装弹或射击。|Loading or firing before the command.', '超过规定发数或时间。|Extra shots or over time.'],
    field: '射程10米。|The range is 10 m.',
    equip: '比赛气手枪、铅弹、护目、靶。|Match air pistol, pellets, eye protection, target.',
    squad: '个人赛和混合团体赛。|Individual and mixed team.',
    time: '60发资格赛约75分钟。|About 75 minutes for the 60-shot qualification.',
    hist: '射击在1896年首届现代奥运会就有项目；气手枪于1970年代进入世界锦标赛。|Shooting was in the first modern Olympics in 1896; air pistol joined world championships around 1970.',
    year: 1970, place: ['菲尼克斯, 美国（世锦赛）|Phoenix, USA (World Championships)', 33.45, -112.07],
    comps: ['奥运会|Olympic Games', 'ISSF 世界锦标赛|ISSF World Championships', 'ISSF 世界杯|ISSF World Cup'],
    safety: '只在正规靶场、有教练时练习；任何时候枪口不对人。|Only at a proper range with a coach; never point it at anyone.',
    tips: ['站稳，重心居中。|Stand balanced.', '扣扳机要轻柔连续。|Squeeze smoothly.', '每一枪单独对待。|Treat every shot on its own.'],
    quiz: [['可以用双手持枪吗？|May you use two hands?', '不可以|No', '可以|Yes', '决赛可以|In finals', '规则要求单手。|One hand only.'], ['资格赛打多少发？|Shots in qualification?', '60|60', '10|10', '100|100', '限时75分钟（电子靶）。|75 minutes on electronic targets.'], ['射程多远？|Range distance?', '10米|10 m', '50米|50 m', '100米|100 m', '项目名就叫10米。|It is in the name.']],
    calls: [['另一只手托住持枪手腕。|The other hand supports the shooting wrist.', true, '只能单手。|One hand only.'], ['在调整时间里打试射弹。|Sighting shots during the sighting time.', false, '试射时间内允许。|Allowed in sighting time.'], ['裁判喊停后仍然扣扳机。|A shot after the stop command.', true, '严重违规。|A serious breach.']],
    body: ['国际射击运动联合会 ISSF|International Shooting Sport Federation (ISSF)', 'https://www.tiroalcorcon.com/wp-content/uploads/2026/01/PISTOL_ISSF2026.pdf', 'ISSF 手枪规则（2025版，射击俱乐部网站上的副本）：60发、75分钟、单手、手腕无支撑。|ISSF Pistol Rules 2025 as hosted by a shooting club: 60 shots, 75 minutes, one hand, free wrist.', '10米距离、环值、安全细则和历史为一般知识。|The 10 m distance, ring values, safety details and history are general knowledge.'],
    cmp: [1, 10, null, true], wiki: ['ISSF 10 meter air pistol', '气手枪'], media: '10m air pistol competition',
    ctrlName: '瞄准高低|Aim height', names: ['偏低|Low', '正好|Centred', '偏高|High'], results: ['8环|8', '10环|10', '7环|7'],
    view: { at: [0, 1.3, 0], dist: 11, az: 70, el: 14 }, top: { dist: 24 }, ump: [-2.6, 2, 6.5], eye: 'a', sound: 'quiet', hitSound: 'clack',
    ball: { type: 'ball', r: 0.012, color: '#6b7280', trail: 0.008 },
    players: [P('a', 'r', [0, 5.2], { face: 180, long: true, goggles: '#111827', cap: '#c92a2a', eq: { type: 'pistol', dir: [0, 0.03, 1] } }), P('b', 'b', [1.6, 5.2], { face: 180, long: true, goggles: '#111827', i: 3, eq: { type: 'pistol', dir: [0, 0.03, 1] } }), OFF('u', [-2.2, 7.6], 150)],
    venue: function (K, V) {
      V.ground({ tex: 'concrete', color: '#9aa3b2', size: 40 });
      V.field({ w: 6, l: 14, margin: 0.5, tex: 'court', color: '#40556f', y: 0.003, draw: function (g) { g.line(-3, 4.8, 3, 4.8, 0.08, '#ffd43b'); [-0.8, 0.8, 2.4].forEach(function (x) { g.line(x, -6, x, 4.8, 0.03, 'rgba(255,255,255,.4)'); }); } });
      var M = K.m;
      [0, 1.6].forEach(function (x) { K.box(0.5, 0.5, 0.06, M.matte('#e9ecef'), [x, 1.45, -4.84]); face(K, PIST, 0.2, [x, 1.45, -4.8]); K.box(0.06, 1.2, 0.06, M.metal('#475569'), [x, 0.6, -4.86]); K.box(0.7, 0.05, 0.4, M.wood('#a9713f'), [x - 0.1, 0.95, 4.5]); K.box(0.05, 0.95, 0.35, M.metal('#475569'), [x - 0.4, 0.47, 4.5]); });
      V.hall({ w: 12, l: 18, h: 4, color: '#dbe2ee' });
      K.label('10 米|10 m', [-1.2, 0.1, 0]); K.label('靶纸（放大示意）|Target (enlarged)', [0, 1.9, -4.8], { from: 2 });
    },
    play: function (v) {
      var hit = [[0.01, 1.41, -4.79], [0.0, 1.452, -4.79], [-0.03, 1.51, -4.79]][v - 1];
      var R = [{ c: '瞄得偏低：弹着点在中心下方，8环。|Aim too low: the shot lands below centre for an 8.', b: '8 环|8', col: '#e8590c', s: sc(281, 283) },
        { c: '稳住、轻扣：正中十环！|Steady and smooth: a perfect 10!', b: '10 环！|Ten!', col: '#2f9e44', s: sc(283, 283) },
        { c: '瞄得偏高：只有7环。|Aim too high: only a 7.', b: '7 环|7', col: '#d9480f', s: sc(280, 283) }][v - 1];
      var muzzle = [0.02, 1.47, 4.25], stance = { twist: 1.25, rh: [-0.1, 1.49, 0.72], lh: [0.2, 0.92, 0.02], rf: [-0.06, 0, -0.3], lf: [0.06, 0, 0.3] };
      var down = { twist: 1.25, rh: [-0.2, 0.95, 0.35], lh: [0.2, 0.92, 0.02], rf: [-0.06, 0, -0.3], lf: [0.06, 0, 0.3] };
      var still = { a: [[0.01, [0, 5.2], { face: 180 }]] };
      return [
        { d: 4.4, c: '口令后准备：侧身站稳，单手取枪，枪口朝靶。|On command: stand side-on, take the pistol in one hand, muzzle downrange.', shot: 0.6, score: [[0, sc(273, 274)]], who: still, ball: [[0.01, null]],
          act: [[1.6, 'a', 'pose', { p: down, dur: 3, hold: true }]], cam: { at: [0, 1.2, 5.1], az: -74, el: 10, dist: 3.6 } },
        { d: 4.6, c: '举枪瞄准：手臂伸直抬起，慢慢压到靶心下方稳定。|Raise and aim: lift the straight arm and settle onto the aim.', shot: 0.7, who: still, ball: [[0.01, null]],
          act: [[1.8, 'a', 'pose', { p: stance, dur: 3.6, hold: true }]], cam: { at: [0, 1.4, 4.7], az: -84, el: 6, dist: 3 } },
        { d: 4.6, c: R.c, slow: 0.45, shot: 0.75, who: still,
          ball: [[0.01, null], [1.6, null], [1.61, muzzle], [2.6, hit]], act: [[0.01, 'a', 'pose', { p: stance, dur: 0.4, hold: true }], [3.4, 'a', 'pose', { p: down, dur: 1.6, hold: true }]],
          banner: [[2.7, R.b, R.col]], score: [[2.7, R.s]], snd: [[1.6, 'clack'], [2.6, 'thud']], cam: { at: [0, 1.4, -3.4], az: 24, el: 6, dist: 2.6 } },
        { d: 4.4, c: '违规示例：另一只手托住手腕，规则只许单手。|Foul: the free hand props up the wrist. Only one hand is allowed.', shot: 0.6, who: { b: [[0.01, [1.6, 5.2], { face: 180 }]] }, ball: [[0.01, null]],
          act: [[1.4, 'b', 'pose', { p: { twist: 0.4, rh: [-0.05, 1.45, 0.66], lh: [0.0, 1.4, 0.6], rf: [-0.15, 0, -0.1], lf: [0.15, 0, 0.1] }, dur: 3, hold: true }], [2.4, 'u', 'armUp', { touch: false }]], ring: [[1.6, [1.6, 5.2], '#ff3b30', 0.6]], banner: [[2.0, '双手持枪：违规|Two hands: foul', '#d6336c']], snd: [[2.0, 'whistle']], cam: { at: [1.4, 1.3, 4.9], az: 66, el: 10, dist: 3.4 } },
        { d: 4.8, c: '结束：发令停射、验枪清膛后，总环数高者胜。|The end: after the stop command and safety check, the higher total wins.', shot: 0.6, ball: [[0.01, null]], who: { a: [[0.01, [-0.3, 3]]], b: [[0.01, [1.6, 3]], [2.0, [0.6, 3], { face: -90 }]] },
          act: [[2.2, 'a', 'pose', { p: { rh: [-0.05, 1.15, 0.55] }, dur: 3, hold: true }], [2.2, 'b', 'pose', { p: { rh: [-0.05, 1.15, 0.55] }, dur: 3, hold: true }]], score: [[0, say('红 578 : 575 蓝', 'Red 578 : 575 Blue')]], banner: [[0.8, '红方胜|Red wins', '#1668d6', 4]], cam: { at: [0.2, 1.1, 3], az: 12, el: 12, dist: 4.5 } }
      ];
    }
  });
})();
