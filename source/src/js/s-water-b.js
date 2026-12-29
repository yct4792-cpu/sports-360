/* World Sports 360 — diving, water polo, artistic swimming, rowing, canoe sprint, sailing, surfing, dragon boat. */
(function () {
  'use strict';
  var H = window.S360, T = window.THREE, P = H.pl, OFF = H.official, sc = H.sc, PI = Math.PI;
  function say(zh, en) { return zh + '|' + en; }
  function splash(K, at, when, o) {
    o = o || {};
    K.particles(o.n || 90, '#ffffff', o.size || 0.3, function (i, v, S) {
      var t0 = when(S); if (t0 == null) return false; var t = S.tau - t0; if (t < 0 || t > 1.3) return false;
      var p = at(S), a = i * 2.39996, r = (0.15 + H.rnd(i) * 0.9) * (o.k || 1), up = (1.5 + H.rnd(i + 9) * 3) * (o.k || 1);
      v.set(p[0] + Math.cos(a) * r * t * 1.6, Math.max(0.02, up * t - 4 * t * t), p[2] + Math.sin(a) * r * t * 1.6); });
  }
  function buoy(K, p, c, r) { r = r || 0.3; return K.ball(r, K.m.gloss(c || '#ff7a1a'), p); }

  /* ---------- diving ---------- */
  var POOL = function (K, V, w, l, d) { V.ground({ color: '#cfd6df', size: 120, y: -d - 0.1 }); V.pool({ w: w, l: l, depth: d, deck: 8 }); };
  H.sport({
    id: 'diving', fam: 'water', region: 'europe', e: '🤿', n: '跳水|Diving',
    what: '从高台或跳板起跳，在空中完成翻腾转体，几乎不溅水花地入水。|Leap from a platform or springboard, somersault and twist, and enter with as little splash as possible.',
    how: ['在台端或板端站好。|Stand ready at the end.', '起跳（走板或立定）。|Take off, running or standing.', '空中抱膝、屈体或直体翻腾。|Somersault in tuck, pike or straight.', '打开身体对准水面。|Open out and line up.', '手先入水、身体笔直。|Enter hands first, dead straight.'],
    rules: ['跳板有1米和3米，跳台常见10米。|Springboards are 1 m and 3 m; the platform is usually 10 m.', '裁判打0到10分，以半分为单位。|Judges score 0–10 in half points.', '去掉最高和最低分后乘难度系数。|High and low scores are dropped, then multiplied by difficulty.', '评起跳、空中姿势和入水。|Take-off, flight and entry are judged.'],
    score: '有效分之和×难度系数，多轮累计。|Counting scores × degree of difficulty, added over all dives.',
    fouls: ['起跳前动作中断（俗称“停顿”）。|Balking before take-off.', '碰到跳板或跳台。|Touching the board or platform.', '入水歪斜、水花大。|A crooked, splashy entry.'],
    field: '跳水池深约5米；10米跳台与3米跳板。|A pool about 5 m deep, with a 10 m platform and 3 m springboard.',
    equip: '跳台、跳板、泳衣。|Platform, springboard, swimsuit.',
    squad: '单人、双人同步、混合团体。|Individual, synchronised and team events.',
    time: '每跳只有几秒；比赛多轮。|Each dive lasts seconds; an event has several rounds.',
    hist: '花样跳水起源于欧洲体操爱好者的水上练习，1904年进入奥运会。|Fancy diving grew from gymnasts practising over water; Olympic since 1904.',
    year: 1904, place: ['瑞典与德国|Sweden and Germany', 59.3, 18.1],
    comps: ['奥运会|Olympic Games', '世界游泳锦标赛|World Aquatics Championships', '跳水世界杯|Diving World Cup'],
    safety: '只在深水跳水池、有教练时练习；浅水区绝对不能跳。|Only in a proper diving pool with a coach; never dive into shallow water.',
    tips: ['先练从池边入水。|Start from the poolside.', '收紧身体入水。|Stay tight on entry.', '眼睛找水面定位。|Spot the water.'],
    quiz: [['裁判最高打几分？|The top mark?', '10|10', '6|6', '100|100', '以半分为单位。|In half points.'], ['分数还要乘什么？|Scores are multiplied by?', '难度系数|Degree of difficulty', '身高|Height of the diver', '时间|Time', '动作越难系数越高。|Harder dives earn more.'], ['理想入水是？|The ideal entry?', '笔直、水花小|Straight with little splash', '肚子先着水|Belly first', '溅得越大越好|Biggest splash', '俗称“压水花”。|A "rip" entry.']],
    calls: [['起跳时停下来重新开始。|A diver stops the take-off and starts again.', true, '起跳中断会扣分（按一般知识）。|A balk is penalised (general knowledge).'], ['入水时水花很小、身体垂直。|A vertical entry with hardly a splash.', false, '高分动作。|A high-scoring entry.'], ['翻腾时脚碰到跳台。|Feet brush the platform during a somersault.', true, '要扣分。|Marks come off.']],
    body: ['美国跳水协会 USA Diving（世界泳联成员）|USA Diving, a World Aquatics member federation', 'https://www.usadiving.org/about-us/diving-101/judging-and-scoring', '0–10半分制、七名裁判去两高两低、乘难度系数、评判部分。|0–10 half points, seven judges dropping two high and two low, multiplied by difficulty, what is judged.', '跳台跳板高度、池深、停顿罚则为一般知识；世界泳联规则文件打不开。|Heights, depth and the balk penalty are general knowledge; the World Aquatics regulations could not be opened.'],
    cmp: [1, 25, 20, true], wiki: ['Diving (sport)', '跳水'], media: 'platform diving olympic',
    ctrlName: '翻腾控制|Rotation', names: ['不足|Short', '正好|Spot on', '过头|Over'], results: ['水花大|Splash', '压水花|Clean rip', '水花大|Splash'],
    view: { at: [0, 5.2, 9], dist: 27, az: 80, el: 8 }, top: { at: [0, 0, 2], dist: 45 }, ump: [12, 3, 4], eye: 'a', sound: 'splash', shadow: 22,
    players: [P('a', 'r', [0, 10, 10.3], { face: 180, long: false, bare: true, shirt: '#c92a2a' }), P('b', 'b', [-5, 3, 10.3], { face: 180, long: false, bare: true, i: 3 }), OFF('u', [11.8, 3], -90)],
    venue: function (K, V) {
      POOL(K, V, 20, 25, 5);
      var M = K.m, con = M.matte('#e9ecef'), blue = M.gloss('#1d4ed8');
      K.box(3, 10, 2.2, con, [0, 5, 14.2]); K.box(2.6, 0.35, 4.6, con, [0, 9.8, 12.2], { r: 0.05 }); K.box(2.62, 0.02, 4.6, blue, [0, 9.99, 12.2], { r: 0 });
      [-1.3, 1.3].forEach(function (x) { K.rod([x, 11.05, 11.5], [x, 11.05, 14.4], 0.03, M.metal('#94a3b8')); [11.5, 13, 14.4].forEach(function (z) { K.rod([x, 10, z], [x, 11.05, z], 0.03, M.metal('#94a3b8')); }); });
      for (var i = 0; i < 20; i++) K.box(0.8, 0.05, 0.05, M.metal('#cbd5e1'), [0, 0.5 * i + 0.3, 15.4]);
      K.box(0.6, 0.08, 4.4, M.metal('#cbd5e1'), [-5, 2.96, 11.8]); K.box(1.1, 3, 1.4, con, [-5, 1.5, 14.2]); K.cyl(0.1, 0.1, 0.62, blue, [-5, 2.85, 12.2], { rz: PI / 2 });
      V.stands({ w: 30, l: 34, rows: 4, sides: 'w' });
      K.label('10米跳台|10 m platform', [0, 11.4, 11], { to: 1 }); K.label('3米跳板|3 m springboard', [-5, 4.4, 10], { to: 0 }); K.label('水深约5米|About 5 m deep', [3, 0.3, 2], { from: 2, to: 2 });
      splash(K, function (S) { return [0, 0, 7.2]; }, function (S) { return S.step === 2 ? 3.45 : null; }, { n: 140, size: 0.45, k: 1 });
      K.particles(40, '#ffffff', 0.25, function (i, v, S) { if (S.step !== 2 || S.v !== 2) return false; var t = S.tau - 3.45; if (t < 0 || t > 0.8) return false; v.set(Math.cos(i * 2.4) * 0.35 * t, Math.max(0, 1.2 * t - 3 * t * t), 7.2 + Math.sin(i * 2.4) * 0.35 * t); });
      
    },
    play: function (v) {
      var end = [2.65 * PI, 3 * PI, 3.33 * PI][v - 1];
      var R = [{ c: '翻腾不够：身体还没竖直就拍进水里，水花很大。|Under-rotated: a slanting entry and a big splash.', b: '5.5 分|5.5', col: '#e8590c' },
        { c: '时机正好：笔直入水，几乎没有水花！|Perfect timing: straight in with hardly a splash!', b: '9.0 分！|9.0!', col: '#2f9e44' },
        { c: '翻过头了：入水时向后倒，扣分。|Over-rotated: tipping past vertical costs marks.', b: '6.0 分|6.0', col: '#d9480f' }][v - 1];
      var TUCK = { p: { rh: [-0.14, 0.72, 0.42], lh: [0.14, 0.72, 0.42], rf: [-0.1, 0.55, 0.3], lf: [0.1, 0.55, 0.3], lean: 0.8, head: 0.2 }, dur: 1.5, touch: false };
      var LINE = { p: { rh: [-0.06, 2.12, 0.02], lh: [0.06, 2.12, 0.02], rf: [-0.05, 0, 0], lf: [0.05, 0, 0] }, dur: 2.4, hold: true, touch: false };
      var home = [[0.01, [0, 10, 10.3], { base: 'stand', face: 180, rot: [0, 0, 0] }]];
      var dive = home.concat([[1.2, null], [1.7, [0, 10.7, 9.6], { rot: [0.5, 0, 0], ease: 'out' }], [2.6, [0, 6.8, 8.4], { rot: [end * 0.45, 0, 0], ease: 'linear' }], [3.45, [0, -0.6, 7.2], { rot: [end, 0, 0], ease: 'in' }], [4.3, [0, -3.6, 6.8], { ease: 'out' }]]);
      return [
        { d: 4.4, c: '准备：走到台端，站稳，手臂摆好。|Ready: walk to the end of the platform and settle.', shot: 0.7, score: [[0, say('第3轮 难度3.0', 'Round 3, difficulty 3.0')]], who: { a: [[0.01, [0, 10, 12], { base: 'stand', face: 180, rot: [0, 0, 0] }], [2.6, [0, 10, 10.2], { ease: 'linear' }]], b: [[0.01, [-5, 3, 10.3], { base: 'stand', face: 180, rot: [0, 0, 0] }]] }, act: [[2.2, 'u', 'armUp', { touch: false }]], cam: { at: [0, 10.6, 10.6], az: 72, el: 6, dist: 7 } },
        { d: 4.6, c: '起跳与翻腾：向上向外跳离跳台，抱膝快速翻转。|Take-off and somersault: jump up and out, then tuck tight and spin.', slow: 0.6, shot: 0.55, who: { a: dive }, act: [[1.7, 'a', 'pose', { p: { rh: [-0.25, 2.05, 0.1], lh: [0.25, 2.05, 0.1] }, dur: 0.9, touch: false }], [2.5, 'a', 'pose', TUCK]], cam: { follow: 'a', az: 86, el: 4, dist: 7 } },
        { d: 5.4, c: R.c, slow: 0.6, shot: 0.64, who: { a: dive }, act: [[2.1, 'a', 'pose', TUCK], [3.3, 'a', 'pose', LINE]], banner: [[4.0, R.b, R.col]], score: [[4.0, say('得分 ' + ['49.5', '81.0', '54.0'][v - 1], 'Scored ' + ['49.5', '81.0', '54.0'][v - 1])]], snd: [[3.45, 'splash']].concat(v === 2 ? [[4.1, 'cheer']] : []), cam: { at: [0, 1.8, 7.6], az: 86, el: 8, dist: 9 } },
        { d: 4.6, c: '违规示例：跳板上助走后停住又重来，叫起跳中断，要扣分。|Fault: stopping the take-off and starting again is a balk and costs marks.', shot: 0.6, who: { b: [[0.01, [-5, 3, 12.6], { base: 'ready', face: 180, rot: [0, 0, 0] }], [1.4, [-5, 3, 10.4], { ease: 'linear' }], [2.4, [-5, 3, 10.4], { base: 'stand' }], [3.6, [-5, 3, 11.4], { face: 0 }]], a: home }, act: [[1.7, 'b', 'armsOut', { touch: false }], [2.6, 'u', 'armUp', { touch: false }]], banner: [[2.3, '起跳中断：扣分|Balk: marks off', '#d6336c']], snd: [[2.3, 'whistle']], cam: { at: [-5, 3.8, 11], az: 80, el: 10, dist: 7 } },
        { d: 4.8, c: '结束：各轮得分相加，总分最高者胜。|The end: all rounds are added; the highest total wins.', shot: 0.6, who: { a: [[0.01, [11.2, 0, 6], { base: 'stand', face: -90, rot: [0, 0, 0] }]], b: [[0.01, [11.2, 0, 8], { base: 'stand', face: -90, rot: [0, 0, 0] }]] }, act: [[1.6, 'a', 'cheer', { touch: false }]], score: [[0, say('总分 红 512.4 · 蓝 488.1', 'Red 512.4 · Blue 488.1')]], banner: [[0.8, '红方胜|Red wins', '#1668d6', 4]], snd: [[0.8, 'cheer']], cam: { at: [11.4, 1, 7], az: -80, el: 14, dist: 7 } }
      ];
    }
  });

  /* ---------- water polo ---------- */
  var WY = -1.2;
  function WP(id, team, x, z, o) { var m = { base: 'tread', bare: true, long: false, cap: team === 'r' ? '#e03131' : '#f8f9fa' }, k; for (k in o) m[k] = o[k]; return P(id, team, [x, WY, z], m); }
  var WPL = { a: [0, -6.5], a2: [-5, -8], a3: [5, -8], a4: [-3, -2.5], k: [0, 12.3], b: [0.4, -7.8], b2: [-4.6, -9.4], b3: [4.6, -9.4], g: [0, -12.3] };
  function home(o) { var w = {}, k; for (k in WPL) w[k] = [[0.01, [WPL[k][0], WY, WPL[k][1]], { base: 'tread' }]]; for (k in o) w[k] = o[k]; return w; }
  H.sport({
    id: 'water-polo', fam: 'water', region: 'europe', e: '🤽', n: '水球|Water polo',
    what: '两队在深水里传球射门的团队运动。|Two teams pass and shoot at goals while swimming in deep water.',
    how: ['开球时双方游向中线争球。|Both sides swim for the ball at the start.', '单手传接球。|Pass and catch with one hand.', '踩水抬高身体射门。|Kick up out of the water and shoot.', '进球后从中线重新开始。|Restart from halfway after a goal.', '时间到进球多者胜。|Most goals at time wins.'],
    rules: ['每队场上7人（含守门员），名单可有14人。|Seven in the water including the keeper; squads of up to 14.', '男子进攻限时25秒，女子30秒。|Possession: 25 seconds for men, 30 for women.', '除守门员外不能双手持球。|Only the goalkeeper may use two hands.', '不能把球压入水下。|Do not push the ball under.', '严重犯规会被短时间罚出。|A serious foul means a short exclusion.'],
    score: '球整个过球门线得1分。|A goal is scored when the whole ball crosses the line.',
    fouls: ['双手持球。|Two hands on the ball.', '按球入水。|Sinking the ball.', '抓、拖或踢对手。|Holding, sinking or kicking an opponent.'],
    field: '场地约25.6×20米，水深至少约1.8米；球门宽3米、高0.9米。|About 25.6 × 20 m, at least about 1.8 m deep; goals 3 m wide, 0.9 m high.',
    equip: '水球、带护耳的帽子、球门。|Ball, caps with ear guards, goals.',
    squad: '守门员、中锋、中卫、边锋等。|Goalkeeper, centre, centre back and wings.',
    time: '4节，每节净8分钟（一般知识）。|Four quarters of 8 minutes actual play (general knowledge).',
    hist: '19世纪后期在英国形成，1900年进入奥运会。|Took shape in late 19th-century Britain; Olympic since 1900.',
    year: 1900, place: ['苏格兰与英格兰|Scotland and England', 57.1, -2.1],
    comps: ['奥运会|Olympic Games', '世界游泳锦标赛|World Aquatics Championships', '水球世界杯|Water Polo World Cup'],
    safety: '需要很好的水性；剪短指甲、戴护耳帽。|You must be a strong swimmer; trim nails and wear the cap.',
    tips: ['先学“蛋抽式”踩水。|Learn the eggbeater kick.', '球举离水面传。|Pass with the ball held high.', '抬头游自由泳。|Swim head-up crawl.'],
    quiz: [['谁能双手持球？|Who may use both hands?', '守门员|The goalkeeper', '中锋|The centre', '所有人|Everyone', '其他人只能单手。|Others use one hand.'], ['男子进攻限时？|Men’s possession limit?', '25秒|25 s', '60秒|60 s', '10秒|10 s', '女子是30秒。|Women have 30.'], ['场上每队几人？|Players in the water per side?', '7|7', '11|11', '5|5', '含守门员。|Including the keeper.']],
    calls: [['守门员用双手扑球。|The goalkeeper catches with two hands.', false, '守门员可以。|Keepers may.'], ['持球者被紧逼时把球按进水里。|An attacker under pressure pushes the ball under.', true, '压球犯规。|Sinking the ball.'], ['防守人抱住无球对手往后拖。|A defender holds back a player without the ball.', true, '要判罚。|A foul.']],
    body: ['世界泳联 World Aquatics|World Aquatics', 'https://www.worldaquatics.com/news/4186172/world-aquatics-updates-competition-regulations-2025', '2025规则更新：场地25.6×20米、名单14人、进攻限时25/30秒、开赛7人含守门员。|2025 updates: 25.6 × 20 m field, 14-player lists, 25/30 s possession, start with seven including a keeper.', '节长、球门尺寸、具体犯规与罚出时长为一般知识。|Period length, goal size, foul list and exclusion time are general knowledge.'],
    cmp: [7, 25.6, 20, true], wiki: ['Water polo', '水球'], media: 'water polo match',
    ctrlName: '射门角度|Shot placement', names: ['正对门将|At the keeper', '死角|Top corner', '太高|Too high'], results: ['被扑|Saved', '进球|Goal', '偏出|Over'],
    view: { at: [0, 0.4, -8], dist: 15, az: 32, el: 24 }, top: { dist: 44 }, ump: [12, 2.6, -6], eye: 'a', sound: 'splash', hitSound: 'clack', shadow: 20,
    ball: { type: 'waterpolo', trail: 0.09 },
    players: [WP('a', 'r', 0, -6.5), WP('a2', 'r', -5, -8), WP('a3', 'r', 5, -8), WP('a4', 'r', -3, -2.5), WP('k', 'r', 0, 12.3, { cap: '#c92a2a' }), WP('b', 'b', 0.4, -7.8, { i: 3 }), WP('b2', 'b', -4.6, -9.4, { i: 5 }), WP('b3', 'b', 4.6, -9.4, { i: 6 }), WP('g', 'b', 0, -12.3, { cap: '#e8590c', i: 2 }), OFF('u', [11.3, -5], -90)],
    venue: function (K, V) {
      POOL(K, V, 20, 27, 2);
      V.goal({ w: 3, h: 0.9, d: 0.7, z: -12.8, dir: -1, r: 0.04 }); V.goal({ w: 3, h: 0.9, d: 0.7, z: 12.8, dir: 1, r: 0.04 });
      [[0, '#f8f9fa'], [-10.8, '#e03131'], [10.8, '#e03131'], [-6.8, '#2f9e44'], [6.8, '#2f9e44'], [-7.8, '#ffd43b'], [7.8, '#ffd43b']].forEach(function (l) { [-10.1, 10.1].forEach(function (x) { buoy(K, [x, 0.1, l[0]], l[1], 0.18); }); });
      for (var z = -12.8; z <= 12.8; z += 0.8) { buoy(K, [-10.3, 0.02, z], '#1d4ed8', 0.09); buoy(K, [10.3, 0.02, z], '#1d4ed8', 0.09); }
      V.stands({ w: 30, l: 34, rows: 4, sides: 'w' });
      K.label('球门 宽3米 高0.9米|Goal 3 m × 0.9 m', [0, 1.6, -12.8], { from: 2 }); K.label('中线|Halfway', [8, 0.4, 0], { to: 0 });
    },
    play: function (v) {
      var tgt = [[-0.15, 0.55, -12.2], [1.3, 0.75, -13.1], [0.6, 2.2, -13.6]][v - 1];
      var R = [{ c: '射向守门员正面：被双手挡出。|Straight at the keeper: blocked with both hands.', b: '扑出|Saved', col: '#e8590c', s: sc(4, 3) },
        { c: '射向死角：球擦着门柱进网！|Into the top corner, just inside the post: goal!', b: '进球 GOAL|Goal!', col: '#2f9e44', s: sc(5, 3) },
        { c: '用力过猛：球从横梁上面飞出。|Too much: it flies over the bar.', b: '高出横梁|Over the bar', col: '#d9480f', s: sc(4, 3) }][v - 1];
      return [
        { d: 4.6, c: '开始进攻：中场传球给中锋，大家踩水占位。|Build the attack: a pass forward while everyone treads water and takes position.', shot: 0.45, score: [[0, sc(4, 3)]], who: home(), ball: [[0.01, 'a4:rh'], [1.2, 'a4:rh'], [3.0, 'a2:rh', { h: 1.6 }]], act: [[1.2, 'a4', 'throw'], [3.0, 'a2', 'catch']], cam: { at: [-2.5, 0.4, -6], az: 34, el: 24, dist: 12 } },
        { d: 4.4, c: '横传中路：吸引防守后把球传给门前的射手。|Switch to the middle: draw the defence, then find the shooter.', shot: 0.6, who: home(), ball: [[0.01, 'a2:rh'], [1.4, 'a2:rh'], [2.8, 'a3:rh', { h: 2 }], [3.2, 'a3:rh'], [4.2, 'a:rh', { h: 1 }]], act: [[1.4, 'a2', 'throw'], [2.8, 'a3', 'catch'], [3.2, 'a3', 'throw'], [4.2, 'a', 'catch']], cam: { at: [0, 0.4, -8], az: 22, el: 28, dist: 12 } },
        { d: 5, c: R.c, slow: 0.6, shot: 0.56, who: home({ a: [[0.01, [0, WY, -6.5]], [1.0, null], [1.7, [0, -0.7, -6.8]], [2.8, [0, WY, -6.8]]], g: v === 1 ? [[0.01, [0, WY, -12.3]], [2.2, [-0.15, -0.8, -12.2]]] : v === 2 ? [[0.01, [0, WY, -12.3]], [1.9, null], [2.6, [-0.6, -0.9, -12.3]]] : [[0.01, [0, WY, -12.3]], [2.4, [0.3, -0.7, -12.3]]] }),
          ball: [[0.01, 'a:rh'], [1.7, 'a:rh'], [2.45, tgt, { h: v === 3 ? 0.2 : 0.1 }], [3.4, v === 1 ? [1.4, 0.15, -10.4] : v === 2 ? [1.1, 0.15, -13.3] : [1.0, 0.15, -14.5]]], act: [[1.7, 'a', 'overhead', { still: true }], [2.45, 'g', 'block', { touch: false }]].concat(v === 2 ? [[3.6, 'a', 'cheer', { touch: false }]] : []), banner: [[2.6, R.b, R.col]], score: [[2.6, R.s]], snd: [[2.45, v === 2 ? 'cheer' : 'splash']], cam: { at: [0, 0.6, -10], az: 40, el: 16, dist: 9 } },
        { d: 4.6, c: '犯规示例：被紧逼时把球按到水下，裁判吹哨，球权交给对方。|Foul: pushing the ball under when pressed. Free throw to the other side.', shot: 0.55, who: home({ a2: [[0.01, [-4.4, WY, -8.2]]], b2: [[0.01, [-4.6, WY, -9.4]], [1.2, [-4.5, WY, -8.9]]] }),
          ball: [[0.01, 'a2:rh'], [1.2, 'a2:rh'], [1.9, [-4.2, -0.35, -8.0]], [3.0, [-4.2, -0.35, -8.0]], [4.0, [-4.0, 0.15, -8.6]]], act: [[1.8, 'a2', 'pointDown', { touch: false }], [2.3, 'u', 'armUp', { touch: false }]], ring: [[1.9, [-4.2, -8], '#ff3b30', 0.7]], banner: [[2.2, '压球入水：犯规|Ball under: foul', '#d6336c']], snd: [[2.2, 'whistle']], cam: { at: [-4.4, 0.3, -8.4], az: 50, el: 22, dist: 6 } },
        { d: 4.8, c: '结束：终场哨响，进球多的一队获胜。|The end: at the final whistle the side with more goals wins.', shot: 0.6, who: home(), ball: [[0.01, [0, 0.15, 0]]], act: [[1.4, 'a', 'cheer', { touch: false }], [1.6, 'a2', 'cheer', { touch: false }], [1.8, 'a3', 'cheer', { touch: false }]], score: [[0, sc(11, 8)]], banner: [[0.8, '红方 11:8 胜|Red wins 11–8', '#1668d6', 4]], snd: [[0.6, 'whistle'], [1.0, 'cheer']], cam: { at: [0, 0.5, -7.5], az: 12, el: 18, dist: 13 } }
      ];
    }
  });

  /* ---------- artistic swimming ---------- */
  var AS = []; for (var i = 0; i < 8; i++) AS.push('s' + i);
  function ring(r, rot, i) { var a = i / 8 * PI * 2 + rot; return [Math.sin(a) * r, Math.cos(a) * r]; }
  function form(t, pts, o) { var w = {}; AS.forEach(function (id, i) { var p = pts(i), oo = {}, k; for (k in o) oo[k] = o[k]; if (oo.face === 'in') oo.face = [0, 0]; w[id] = [[t, [p[0], oo.y == null ? WY : oo.y, p[1]], oo]]; }); return w; }
  function join() { var w = {}; [].forEach.call(arguments, function (f) { for (var k in f) w[k] = (w[k] || []).concat(f[k]); }); return w; }
  H.sport({
    id: 'artistic-swimming', fam: 'water', region: 'americas', e: '💃', n: '花样游泳|Artistic swimming',
    what: '伴着音乐在水中做整齐的造型和托举。|Swimmers perform patterns, figures and lifts in the water to music.',
    how: ['随音乐入水。|Enter the water on the music.', '踩水保持高度，变换队形。|Eggbeater high and change formation.', '倒立露出腿部做动作。|Go upside down and work with the legs.', '托举和抛起队友。|Lift and throw a teammate.', '整齐亮相结束。|Finish in unison.'],
    rules: ['整套动作中不能触池底。|No touching the bottom during a routine.', '有技术自选和自由自选。|Technical and free routines.', '团体通常8人，人少会扣分。|Teams are normally eight; fewer costs marks.', '超时或时间不足要扣分。|Routines that run long or short are penalised.'],
    score: '裁判按难度、完成质量和艺术表现打分。|Judges score difficulty, execution and artistic impression.',
    fouls: ['触池底。|Touching the bottom.', '扶池边。|Holding the pool side (general knowledge).', '时间超出规定。|Breaking the time limit.'],
    field: '泳池内约20×30米的区域，部分水深约2.5米以上。|An area of about 20 × 30 m, deep enough to never stand.',
    equip: '鼻夹、泳衣、水下扬声器。|Nose clip, suit, underwater speakers.',
    squad: '单人、双人、团体（最多8人），男女均可参加部分项目。|Solo, duet and team events; men may take part in some.',
    time: '每套约2.5–5分钟。|Each routine lasts about 2.5–5 minutes.',
    hist: '20世纪早期在欧美的“水上芭蕾”中发展，1984年进入奥运会。|Grew from early 20th-century water ballet; Olympic since 1984.',
    year: 1984, place: ['加拿大与美国|Canada and the United States', 45.5, -73.6],
    comps: ['奥运会|Olympic Games', '世界游泳锦标赛|World Aquatics Championships', '世界杯|World Cup'],
    safety: '长时间憋气很危险，必须有教练和救生员。|Long breath-holding is dangerous; always train with a coach and lifeguard.',
    tips: ['先练踩水和划手（sculling）。|Learn eggbeater and sculling.', '跟着节拍数数。|Count to the music.', '队友之间看位置对齐。|Line up with your teammates.'],
    quiz: [['可以踩池底吗？|May swimmers stand on the bottom?', '不可以|No', '可以|Yes', '只在开头|Only at the start', '全程悬浮。|They never touch.'], ['团体通常几人？|Normal team size?', '8|8', '15|15', '3|3', '少于8人扣分。|Fewer loses marks.'], ['鼻夹做什么用？|What is the nose clip for?', '倒立时防呛水|Keeps water out upside down', '装饰|Decoration', '计时|Timing', '几乎人人佩戴。|Almost everyone wears one.']],
    calls: [['选手脚踩到池底借力跳起。|A swimmer pushes off the bottom.', true, '触底犯规。|Not allowed.'], ['队员被队友在水中托起抛出水面。|Teammates throw a swimmer out of the water.', false, '合法的抛举。|A legal acrobatic move.'], ['表演比规定时间长很多。|The routine runs far over time.', true, '超时扣分。|Time penalty.']],
    body: ['英格兰游泳协会 Swim England（世界泳联成员）|Swim England, a World Aquatics member', 'https://www.swimming.org/artistic-swimming/introduction-to-artistic-swimming/', '团体最多8人、技术与自由自选、不得触底、超时扣分。|Teams of up to eight, technical and free routines, no touching the bottom, time penalties.', '场地尺寸、扶池边规定和2025年后的评分细节未核对。|Pool area, pool-side rule and current scoring detail were not checked.'],
    cmp: [8, 30, 20, true], wiki: ['Artistic swimming', '花样游泳'], media: 'artistic swimming team routine',
    ctrlName: '整齐度|Synchronisation', names: ['不齐|Ragged', '整齐|Together', '抢拍|Rushed'], results: ['82分|82', '95分|95', '86分|86'], ctrlStep: 2,
    view: { at: [0, 0.4, 0], dist: 15, az: 0, el: 30 }, top: { dist: 28 }, ump: [0, 3, 12], eye: 's0', sound: 'splash', shadow: 14,
    players: AS.map(function (id, i) { var p = ring(4, 0, i); return { id: id, pos: [p[0], WY, p[1]], face: 0, base: 'tread', bare: true, shirt: i % 2 ? '#c92a2a' : '#e64980', shorts: i % 2 ? '#c92a2a' : '#e64980', cap: '#ffd43b', long: false, noDisc: true, i: i }; }).concat([OFF('u', [0, 14], 180)]),
    venue: function (K, V) {
      POOL(K, V, 20, 25, 3);
      var M = K.m;
      [-10.8, 10.8].forEach(function (x) { K.box(0.3, 1.4, 0.5, M.gloss('#111827'), [x, 0.7, 0]); });
      V.stands({ w: 30, l: 32, rows: 4, sides: 'nw' });
      K.label('不得触池底|Never touch the bottom', [0, 0.3, 6.5], { from: 3, to: 3 });
      splash(K, function () { return [0, 0, 0]; }, function (S) { return S.step === 2 ? 2.6 : null; }, { n: 80, k: 0.8 });
    },
    play: function (v) {
      var off = function (i) { return v === 1 ? H.rnd(i) * 0.6 : v === 3 ? (i % 3 === 0 ? -0.35 : 0) : 0; };
      var R = [{ c: '倒立动作有快有慢，腿不齐，完成分下降。|The legs rise at different moments: execution marks drop.', b: '不够整齐 82|Ragged: 82', col: '#e8590c' },
        { c: '八个人同时倒立、同时出腿，完美同步！|All eight invert and raise their legs as one!', b: '完美同步 95|In unison: 95', col: '#2f9e44' },
        { c: '有人抢拍先做了动作，同步分被扣。|Some go early, ahead of the beat.', b: '抢拍 86|Rushed: 86', col: '#d9480f' }][v - 1];
      var legs = {}; AS.forEach(function (id, i) { var p = ring(3.2, 0, i), t = 1.6 + off(i); legs[id] = [[0.01, [p[0], WY, p[1]], { base: 'tread', rot: [0, 0, 0], face: [0, 0] }], [t, [p[0], -1.6, p[1]], { rot: [0, 0, 0] }], [t + 0.7, [p[0], -0.8, p[1]], { base: 'handstand', rot: [0, 0, 0] }], [4.2, null]]; });
      var LEG = { p: { rf: [-0.5, 0.05, 0], lf: [0.5, 0.05, 0] }, dur: 1.2, touch: false };
      var reset = { base: 'tread', rot: [0, 0, 0], face: 'in' };
      return [
        { d: 4.6, c: '开场：围成圆圈踩水，跟着音乐转动。|Opening: a circle, eggbeating high and turning to the music.', shot: 0.5, score: [[0, say('团体自由自选', 'Team free routine')]], who: join(form(0.01, function (i) { return ring(4, 0, i); }, reset), form(4.4, function (i) { return ring(4, PI / 3, i); }, { base: 'tread' })), act: AS.map(function (id, i) { return [2.0 + i * 0.08, id, 'armUp', { touch: false }]; }), cam: { at: [0, 0.4, 0], az: 0, el: 34, dist: 14 } },
        { d: 4.6, c: '变换队形：从圆圈游成两排，动作保持一致。|Formation change: from a circle into two lines, moving together.', shot: 0.85, who: join(form(0.01, function (i) { return ring(4, PI / 3, i); }, { base: 'tread', rot: [0, 0, 0] }), form(3.6, function (i) { return [(i % 4) * 2 - 3, i < 4 ? -1.4 : 1.4]; }, { face: 0 })), act: AS.map(function (id) { return [4.0, id, 'armsOut', { touch: false }]; }), mark: [{ pts: [[-3, -1.4], [3, -1.4]], color: '#ffd43b' }, { pts: [[-3, 1.4], [3, 1.4]], color: '#ffd43b' }], cam: { at: [0, 0.3, 0], az: 0, el: 48, dist: 13 } },
        { d: 6, c: R.c, slow: 0.7, shot: 0.58, who: legs, act: AS.map(function (id, i) { return [3.4 + off(i), id, 'pose', LEG]; }), banner: [[4.3, R.b, R.col]], snd: [[1.8, 'splash']].concat(v === 2 ? [[4.4, 'cheer']] : []), cam: { at: [0, 0.5, 0], az: 18, el: 16, dist: 11 } },
        { d: 4.8, c: '违规示例：脚踩到池底借力跳出水面，要重罚。|Fault: pushing off the pool floor to jump out is penalised.', shot: 0.6, who: join(form(0.01, function (i) { return ring(4, 0, i); }, reset), { s0: [[1.2, [0, -3.1, 4], { base: 'crouch' }], [2.4, [0, -3.1, 4]], [3.2, [0, -0.1, 4], { base: 'stand' }], [4.4, [0, WY, 4], { base: 'tread' }]] }), act: [[2.6, 'u', 'armUp', { touch: false }]], ring: [[1.4, [0, 4], '#ff3b30', 0.9]], banner: [[2.6, '触池底：犯规|Touched the bottom', '#d6336c']], snd: [[2.6, 'whistle']], cam: { at: [0, -0.8, 4], az: 30, el: 30, dist: 8 } },
        { d: 4.8, c: '结束：全队在水面亮相，等待裁判打分。|The end: a final pose, then wait for the judges.', shot: 0.7, who: join(form(0.01, function (i) { return ring(4, 0, i); }, reset), form(2.0, function (i) { return ring(1.8, 0, i); }, { base: 'tread', face: 0, y: -0.95 })), act: AS.map(function (id) { return [2.6, id, 'cheer', { touch: false }]; }), score: [[0, say('总分 95.1', 'Total 95.1')]], banner: [[2.4, '结束造型|Final pose', '#1668d6', 3]], snd: [[2.4, 'cheer']], cam: { at: [0, 0.6, 0], az: 0, el: 18, dist: 9 } }
      ];
    }
  });

  /* ---------- boats ---------- */
  function water(K, V, size, color, amp) { V.ground({ tex: 'sand', color: '#d9c49a', size: 40 }); K.root.children[K.root.children.length - 1].position.y = -6; V.water({ size: size || 260, color: color || '#2a86c4', amp: amp == null ? 0.07 : amp, opacity: 0.96, y: -0.08 }); }
  function hull(K, g, len, wid, depth, color, y) {
    var M = K.m, shape = new T.Shape(); shape.moveTo(0, len / 2); shape.quadraticCurveTo(wid / 2 * 1.3, len * 0.15, wid / 2 * 0.8, -len * 0.4); shape.lineTo(0, -len / 2); shape.lineTo(-wid / 2 * 0.8, -len * 0.4); shape.quadraticCurveTo(-wid / 2 * 1.3, len * 0.15, 0, len / 2);
    var geo = new T.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false }); var m = new T.Mesh(geo, M.gloss(color)); m.rotation.x = Math.PI / 2; m.position.y = y == null ? 0.18 : y; m.castShadow = true; g.add(m); return m;
  }
  function lanes(K, n, w, z0, z1) { for (var i = 0; i <= n; i++) { var x = (i - n / 2) * w; for (var z = z0; z <= z1; z += 5) buoy(K, [x, 0, z], (z > z1 - 12 || z < z0 + 12) ? '#e03131' : '#ffd43b', 0.14); } }
  function finish(K, V, z) { [-18, 18].forEach(function (x) { K.cyl(0.12, 0.12, 3, K.m.gloss('#e03131'), [x, 1.5, z]); }); V.board('终点 FINISH', [-18, 3.6, z], { w: 4, ry: 0.5 }); }
  function move(id, keys) { var o = {}; o[id] = keys.map(function (k) { return [k[0], [k[1], 0, k[2]], { face: k[3] == null ? 180 : k[3], ease: k[4] || 'linear' }]; }); return o; }
  function mix() { var w = {}; [].forEach.call(arguments, function (o) { for (var k in o) w[k] = o[k]; }); return w; }

  /* rowing */
  function shell(color, oars, phase) {
    return function (K) {
      var g = K.group([0, 0, 0]), M = K.m; hull(K, g, 9, 0.62, 0.3, color, 0.24);
      oars.forEach(function (o, idx) {
        var side = o[1], piv = K.group([side * 0.75, 0.42, o[0]], { p: g });
        K.rod([side * 0.3, 0.3, o[0]], [side * 0.75, 0.42, o[0]], 0.018, M.metal('#cbd5e1'), { p: g });
        K.rod([-side * 0.55, 0, 0], [side * 1.9, -0.18, 0], 0.022, M.metal('#e9ecef'), { p: piv });
        K.box(0.45, 0.2, 0.025, M.gloss('#d7263d'), [side * 2.05, -0.2, 0], { p: piv, r: 0 });
        K.on(function (S) { var a = S.t * 3.2; piv.rotation.y = side * Math.sin(a) * 0.55; piv.rotation.z = side * (Math.cos(a) > 0 ? 0.02 : -0.08); });
      });
      return g;
    };
  }
  H.sport({
    id: 'rowing', fam: 'water', region: 'europe', e: '🚣', n: '赛艇|Rowing',
    what: '背对前进方向划桨，比哪条艇先划完2000米。|Row facing backwards; first boat over 2,000 m wins.',
    how: ['坐在滑座上，脚固定。|Sit on a sliding seat with feet fixed.', '腿先蹬，再开身体，最后收臂。|Drive legs, then body, then arms.', '桨叶出水后向前滑回。|Feather out and slide forward.', '全艇节奏一致。|The whole crew keeps one rhythm.', '艇首冲过终点。|The bow crosses the line.'],
    rules: ['国际标准赛程2000米直道。|The international course is 2,000 m straight.', '每艇一条航道。|One lane per crew.', '有单桨和双桨两类。|Sweep (one oar) and sculling (two oars).', '两次抢航会被取消资格（一般知识）。|Two false starts exclude a crew (general knowledge).'],
    score: '艇首最先过终点者胜。|First bow across the finish wins.',
    fouls: ['抢航。|False start.', '划出航道妨碍他艇。|Leaving your lane and interfering.', '接受场外指挥或帮助。|Outside help.'],
    field: '2000米静水赛道，通常6–8条航道。|A 2,000 m still-water course with six to eight lanes.',
    equip: '赛艇、桨、滑座。|Shell, oars, sliding seats.',
    squad: '单人、双人、四人、八人（带舵手）。|Singles, pairs, fours and eights with a cox.',
    time: '约5.5–8分钟。|About 5.5–8 minutes.',
    hist: '泰晤士河船夫竞渡是早期赛艇；1900年进入奥运会。|Grew from watermen’s races on the Thames; Olympic since 1900.',
    year: 1900, place: ['伦敦, 英国|London, England', 51.47, -0.23],
    comps: ['奥运会|Olympic Games', '世界赛艇锦标赛|World Rowing Championships', '亨利皇家赛舟会|Henley Royal Regatta'],
    safety: '必须会游泳；注意天气，穿合适装备。|You must be able to swim; watch the weather.',
    tips: ['先在测功仪练动作。|Learn the stroke on a rowing machine.', '力量主要来自腿。|Power comes mostly from the legs.', '手腕放平。|Keep wrists flat.'],
    quiz: [['划船时面朝哪里？|Which way do rowers face?', '背向前进方向|Backwards', '向前|Forwards', '侧面|Sideways', '舵手才面向前。|Only the cox faces forward.'], ['标准赛程？|Standard distance?', '2000米|2,000 m', '500米|500 m', '10公里|10 km', '直道静水。|Straight and still.'], ['八人艇还有谁？|Who else sits in an eight?', '舵手|A coxswain', '鼓手|A drummer', '守门员|A keeper', '舵手掌舵喊节奏。|The cox steers and calls.']],
    calls: [['发令前就开始划。|A crew starts before the signal.', true, '抢航。|False start.'], ['一艘艇划进邻道撞桨。|A boat strays and clashes oars.', true, '妨碍他艇。|Interference.'], ['队员背对终点划。|Rowers face away from the finish.', false, '赛艇本来如此。|That is how rowing works.']],
    body: ['世界赛艇联合会 World Rowing|World Rowing', 'https://d2cx26qpfwuhvu.cloudfront.net/worldrowing/wp-content/uploads/2026/07/14073746/Overall-Classic-Rowing-Rules.pdf', '2026竞赛规则：2000米赛道、各艇种。|2026 Rules of Racing: 2,000 m course and boat classes.', '起航与抢航条款未读到；航道数和历史为一般知识。|The start and false-start rules were not reached; lanes and history are general knowledge.'],
    cmp: [1, 2000, null, true], wiki: ['Rowing (sport)', '赛艇'], media: 'rowing regatta single sculls',
    ctrlName: '桨频节奏|Stroke rate', names: ['太慢|Slow', '稳定|Strong', '太急|Frantic'], results: ['第2名|2nd', '第1名|1st', '后程掉速|Fades'],
    view: { at: [0, 0.6, 0], dist: 13, az: 66, el: 18 }, top: { dist: 70 }, ump: [-12, 3, 4], eye: 'a', sound: 'water', hitSound: 'splash', shadow: 18,
    things: [{ id: 'bA', pos: [-3, 0, 6], face: 180, make: shell('#f8f9fa', [[0, -1], [0, 1]]) }, { id: 'bB', pos: [4, 0, 6], face: 180, make: shell('#ffd43b', [[0, -1], [0, 1]]) }],
    players: [P('a', 'r', [0, -0.04, 0.1], { on: 'bA', base: 'row', face: 180, long: false }), P('b', 'b', [0, -0.04, 0.1], { on: 'bB', base: 'row', face: 180, long: false, i: 3 }), OFF('u', [-12, 0.2, -4], 90)],
    venue: function (K, V) {
      water(K, V, 260, '#2a86c4', 0.05); lanes(K, 4, 7.5, -90, 60);
      finish(K, V, -55);
      var M = K.m; K.box(6, 0.4, 40, M.wood('#a9713f'), [-20, 0.2, -30]); K.box(1.2, 0.5, 1.2, M.matte('#f8f9fa'), [-12, 0.1, -4]);
      for (var i = 0; i < 20; i++) { var x = -30 - H.rnd(i) * 10, z = -80 + i * 8; K.ball(2.5 + H.rnd(i + 3), M.matte(i % 2 ? '#3f9a48' : '#2f7d3a'), [x, 1.5, z]); }
      K.label('2000米直道|2,000 m straight course', [0, 2.6, -20], { to: 0 }); K.label('终点|Finish', [3, 1, -55], { from: 2, to: 2 });
    },
    play: function (v) {
      var W = [{ c: '节奏太慢：虽稳但追不上对手。|Too slow a rate: smooth, but the rival pulls away.', b: '第 2 名|2nd', col: '#e8590c', a: -49, o: -57 },
        { c: '节奏有力又一致：艇首先冲线！|A strong, even rhythm: our bow crosses first!', b: '艇首先过线|Bow first: win!', col: '#2f9e44', a: -59, o: -52 },
        { c: '桨频太急：动作变形，后半程慢下来。|Too frantic: the stroke breaks up and the boat slows.', b: '后程掉速|Faded', col: '#d9480f', a: -48, o: -57 }][v - 1];
      return [
        { d: 4.6, c: '起航：两艇在起点对齐，发令后快速短桨起步。|Start: line up, then quick short strokes on the signal.', shot: 0.6, score: [[0, say('起航 0米', 'Start 0 m')]], who: mix(move('bA', [[0.01, -3.75, 20], [1.0, -3.75, 20], [4.6, -3.75, 9, 180, 'in']]), move('bB', [[0.01, 3.75, 20], [1.0, 3.75, 20], [4.6, 3.75, 9.6, 180, 'in']])), snd: [[1.0, 'beep']], cam: { follow: 'bA', az: 52, el: 20, dist: 11 } },
        { d: 5, c: '一个划桨周期：入水、蹬腿、收臂、出桨、回滑。|One stroke: catch, leg drive, arms in, blade out, slide back.', slow: 0.55, shot: 0.5, score: [[0, say('途中 1000米', 'Halfway 1,000 m')]], who: mix(move('bA', [[0.01, -3.75, 9], [4.8, -3.75, -6]]), move('bB', [[0.01, 3.75, 9.6], [4.8, 3.75, -5]])), cam: { follow: 'bA', az: 92, el: 14, dist: 7.5 } },
        { d: 5.4, c: W.c, shot: 0.8, score: [[0, say('最后250米', 'Last 250 m')]], who: mix(move('bA', [[0.01, -3.75, -36], [5.0, -3.75, W.a]]), move('bB', [[0.01, 3.75, -37], [5.0, 3.75, W.o]])), banner: [[4.0, W.b, W.col]], snd: [[3.8, v === 2 ? 'cheer' : 'beep']], cam: { at: [0, 0.6, -52], az: 72, el: 24, dist: 22 } },
        { d: 4.8, c: '犯规示例：偏出航道撞进对手的水道。|Foul: drifting out of your lane into the rival’s water.', shot: 0.62, who: mix(move('bA', [[0.01, -3.75, 0], [1.4, -2.6, -4, 165], [3.2, 0.6, -10, 150], [4.6, 1.4, -13, 170]]), move('bB', [[0.01, 3.75, 1], [4.6, 3.75, -13]])), ring: [[3.0, [1, -10], '#ff3b30', 3]], banner: [[3.0, '偏道妨碍|Out of lane', '#d6336c']], snd: [[3.0, 'whistle']], cam: { at: [0, 0.4, -8], az: 20, el: 44, dist: 20 } },
        { d: 4.8, c: '结束：艇首过线的先后决定名次。|The end: the order of the bows across the line decides.', shot: 0.6, who: mix(move('bA', [[0.01, -3.75, -56], [3, -3.75, -64, 180, 'out']]), move('bB', [[0.01, 3.75, -49], [3, 3.75, -58, 180, 'out']])), act: [[2.4, 'a', 'cheer', { touch: false }]], score: [[0, say('红 6:52.10 · 蓝 6:54.30', 'Red 6:52.10 · Blue 6:54.30')]], banner: [[0.8, '红方胜|Red wins', '#1668d6', 4]], snd: [[0.8, 'cheer']], cam: { follow: 'bA', az: 130, el: 16, dist: 9 } }
      ];
    }
  });

  /* canoe sprint */
  function canoe(color) { return function (K) { var g = K.group([0, 0, 0]); hull(K, g, 5.2, 0.55, 0.34, color, 0.3); K.box(0.3, 0.06, 0.5, K.m.matte('#334155'), [0, 0.32, 0], { p: g }); return g; }; }
  var CP = function (id, team, boat, o) { var m = { on: boat, base: 'paddle', face: 0, long: false, eq: { type: 'canoeblade', hand: 'r', two: true, dir: [0, -1, 0.35] }, reach: 1.1 }, k; for (k in o) m[k] = o[k]; return P(id, team, [0, 0.02, -0.1], m); };
  H.sport({
    id: 'canoe-sprint', fam: 'water', region: 'americas', e: '🛶', n: '皮划艇静水|Canoe sprint',
    what: '在静水直道上划艇冲刺：皮艇用双头桨坐着划，划艇用单叶桨单膝跪着划。|Straight-lane sprint racing: kayakers sit with a double blade; canoeists kneel with a single blade.',
    how: ['在起点对齐。|Line up at the start.', '划艇单膝跪地、单桨划水。|In a canoe, kneel on one knee with one blade.', '皮艇坐姿、双头桨左右交替。|In a kayak, sit and alternate blades.', '保持直线留在航道。|Hold a straight line in your lane.', '艇首过终点。|The bow crosses the line.'],
    rules: ['标准距离200、500、1000、5000米。|Official distances: 200, 500, 1000 and 5000 m.', '每条航道至少9米宽。|Lanes are at least 9 m wide.', '同一艇第二次抢航取消资格。|A second false start disqualifies.', '艇首过线且全体队员在艇内才算完成。|Finish when the bow crosses with everyone aboard.', '不得借用他船的浪或外力。|No wash-riding help from outside boats.'],
    score: '最快到达终点者胜。|Fastest to the line wins.',
    fouls: ['第二次抢航。|A second false start.', '借浪（跟浪）。|Wash riding.', '翻船或人离艇过线。|Crossing without all crew aboard.'],
    field: '静水直道，200–1000米等，航道宽至少9米。|A still-water straight of 200–1,000 m and more, lanes 9 m or wider.',
    equip: '皮艇K1长不超过520厘米；划艇C1同样不超过520厘米。|K1 kayaks and C1 canoes are at most 520 cm long.',
    squad: '单人、双人、四人（K1、K2、K4、C1、C2等）。|Singles, doubles and fours (K1, K2, K4, C1, C2).',
    time: '200米约40秒，1000米约3–4分钟。|About 40 s for 200 m, 3–4 minutes for 1,000 m.',
    hist: '皮艇源自北极原住民的猎船，划艇源自北美原住民；1936年进入奥运会。|Kayaks come from Arctic peoples, canoes from North American peoples; Olympic since 1936.',
    year: 1936, place: ['加拿大与北极地区|Canada and the Arctic', 62.0, -96.0],
    comps: ['奥运会|Olympic Games', 'ICF 静水世界锦标赛|ICF Canoe Sprint World Championships', '亚运会|Asian Games'],
    safety: '穿救生衣练习，学会翻船自救。|Wear a buoyancy aid in training and learn capsize drills.',
    tips: ['用躯干发力，不只是手臂。|Rotate your trunk, not just your arms.', '眼睛看远处保持直线。|Look far ahead to stay straight.', '先在宽稳的艇上练。|Start in a wide, stable boat.'],
    quiz: [['划艇（canoe）怎么划？|How do canoeists paddle?', '单膝跪、单叶桨|Kneeling with a single blade', '坐着、双头桨|Sitting with a double blade', '站着撑篙|Standing with a pole', '皮艇才是双头桨。|Kayaks use double blades.'], ['第几次抢航取消资格？|Which false start disqualifies?', '第二次|The second', '第一次|The first', '第五次|The fifth', '先警告一次。|One warning first.'], ['哪个不是标准距离？|Which is not an official distance?', '3000米|3,000 m', '200米|200 m', '1000米|1,000 m', '另有500和5000米。|500 and 5,000 are.']],
    calls: [['发令前第二次抢划。|A crew jumps the start a second time.', true, '取消资格。|Disqualified.'], ['紧贴外来船只的尾浪前进。|Riding the wash of a boat not in the race.', true, '借助外力。|Outside assistance.'], ['艇首过线时选手仍在艇内。|The bow crosses with the paddler aboard.', false, '有效完成。|A valid finish.']],
    body: ['国际划艇联合会 ICF|International Canoe Federation (ICF)', 'https://www.canoeicf.com/sites/default/files/2025_icf_canoe_sprint_competition_rules_final.pdf', '2025静水规则：距离、9米航道、二次抢航、艇首过线、艇长重量、禁止借力。|2025 sprint rules: distances, 9 m lanes, second false start, bow finish, boat limits, no outside pacing.', '成绩时间和历史为一般知识。|Times and history are general knowledge.'],
    cmp: [1, 1000, null, true], wiki: ['Canoe sprint', '静水皮划艇'], media: 'canoe sprint race C1',
    ctrlName: '航向控制|Steering', names: ['偏左|Drift', '直线|Straight', '偏右|Veer'], results: ['慢了|Slower', '第1名|1st', '慢了|Slower'],
    view: { at: [0, 0.8, 0], dist: 11, az: 62, el: 18 }, top: { dist: 70 }, ump: [-13, 3, 4], eye: 'a', sound: 'water', hitSound: 'splash', shadow: 16,
    things: [{ id: 'bA', pos: [-4.5, 0, 6], face: 180, make: canoe('#e03131') }, { id: 'bB', pos: [4.5, 0, 6], face: 180, make: canoe('#1c7ed6') }],
    players: [CP('a', 'r', 'bA'), CP('b', 'b', 'bB', { i: 3 }), OFF('u', [-13, 0.3, -4], 90)],
    venue: function (K, V) {
      water(K, V, 260, '#2a86c4', 0.04); lanes(K, 4, 9, -90, 60); finish(K, V, -55);
      var M = K.m; K.box(1.4, 0.6, 1.4, M.matte('#f8f9fa'), [-13, 0, -4]);
      for (var i = 0; i < 20; i++) K.ball(2.5 + H.rnd(i + 3), M.matte(i % 2 ? '#3f9a48' : '#2f7d3a'), [-32 - H.rnd(i) * 10, 1.5, -80 + i * 8]);
      K.label('航道宽至少9米|Lanes at least 9 m', [0, 1.6, -4], { to: 0 }); K.label('单叶桨、单膝跪|Single blade, kneeling', [-4.5, 2.4, 5], { from: 1, to: 1 });
    },
    play: function (v) {
      var W = [{ c: '方向偏左，路程变长，落后到第二。|Drifting left adds distance: second place.', b: '第 2 名|2nd', col: '#e8590c', x: -7.5, z: -52, o: -57 },
        { c: '一路笔直：艇首第一个过线！|Dead straight: our bow is first across!', b: '第 1 名|1st', col: '#2f9e44', x: -4.5, z: -59, o: -53 },
        { c: '方向偏右，还要频繁修正，速度掉了。|Veering right and correcting costs speed.', b: '第 2 名|2nd', col: '#d9480f', x: -1.4, z: -51, o: -57 }][v - 1];
      return [
        { d: 4.6, c: '起航：艇在起点静止，发令后猛划几桨加速。|Start: still at the line, then hard strokes to get moving.', shot: 0.6, score: [[0, say('1000米决赛', '1,000 m final')]], who: mix(move('bA', [[0.01, -4.5, 20], [1.0, -4.5, 20], [4.6, -4.5, 9, 180, 'in']]), move('bB', [[0.01, 4.5, 20], [1.0, 4.5, 20], [4.6, 4.5, 9.6, 180, 'in']])), snd: [[1.0, 'beep']], cam: { follow: 'bA', az: 55, el: 18, dist: 8 } },
        { d: 5, c: '划桨技术：桨尽量向前插入，靠腰背转动拉水。|Technique: reach far forward and pull with trunk rotation.', slow: 0.6, shot: 0.5, who: mix(move('bA', [[0.01, -4.5, 9], [4.8, -4.5, -6]]), move('bB', [[0.01, 4.5, 9.6], [4.8, 4.5, -5]])), cam: { follow: 'bA', az: 88, el: 10, dist: 6 } },
        { d: 5.4, c: W.c, shot: 0.8, who: mix(move('bA', [[0.01, -4.5, -34], [2.5, (W.x - 4.5) / 2, -45, v === 1 ? 190 : v === 3 ? 170 : 180], [5.0, W.x, W.z]]), move('bB', [[0.01, 4.5, -35], [5.0, 4.5, W.o]])), banner: [[4.0, W.b, W.col]], snd: [[3.8, v === 2 ? 'cheer' : 'beep']], mark: [{ pts: [[-4.5, -34], [(W.x - 4.5) / 2, -45], [W.x, -55]], color: W.col }], cam: { at: [-1, 0.6, -50], az: 40, el: 30, dist: 22 } },
        { d: 4.8, c: '犯规示例：发令前就划出去，第二次抢航取消资格。|Foul: paddling before the start. A second time means disqualification.', shot: 0.6, who: mix(move('bA', [[0.01, -4.5, 20], [2.4, -4.5, 13, 180, 'in'], [4.6, -4.5, 12, 180, 'out']]), move('bB', [[0.01, 4.5, 20]])), ring: [[1.4, [-4.5, 17], '#ff3b30', 2.4]], banner: [[2.0, '第二次抢航：取消资格|Second false start: out', '#d6336c']], snd: [[1.4, 'beep'], [2.0, 'whistle']], cam: { at: [-2, 0.6, 16], az: 70, el: 24, dist: 14 } },
        { d: 4.8, c: '结束：按过线顺序排名。|The end: ranked by crossing order.', shot: 0.6, who: mix(move('bA', [[0.01, -4.5, -56], [3, -4.5, -64, 180, 'out']]), move('bB', [[0.01, 4.5, -50], [3, 4.5, -59, 180, 'out']])), act: [[2.4, 'a', 'cheer', { touch: false }]], banner: [[0.8, '红方胜|Red wins', '#1668d6', 4]], snd: [[0.8, 'cheer']], cam: { follow: 'bA', az: 30, el: 16, dist: 8 } }
      ];
    }
  });

  /* sailing */
  function dinghy(color, sail) {
    return function (K) {
      var g = K.group([0, 0, 0]), M = K.m; hull(K, g, 4.2, 1.5, 0.4, color, 0.36);
      K.cyl(0.035, 0.045, 5.6, M.metal('#cbd5e1'), [0, 3.1, 0.35], { p: g });
      var boom = K.group([0, 1.05, 0.35], { p: g }); K.rod([0, 0, 0], [0, 0, -2.3], 0.035, M.metal('#cbd5e1'), { p: boom });
      var sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(2.25, 0.02); sh.quadraticCurveTo(1.5, 2.6, 0, 4.7); sh.lineTo(0, 0);
      var m = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshStandardMaterial({ color: sail, side: T.DoubleSide, roughness: 0.7 })); m.rotation.y = Math.PI / 2; m.castShadow = true; boom.add(m);
      var jib = new T.Shape(); jib.moveTo(0, 0); jib.lineTo(1.35, 0); jib.lineTo(0, 3.6); var j = new T.Mesh(new T.ShapeGeometry(jib), m.material); j.rotation.y = -Math.PI / 2; j.position.set(0, 0.75, 0.42); g.add(j);
      K.box(0.04, 0.3, 0.5, M.wood('#8a5a2b'), [0, 0.25, -2.25], { p: g });
      g.userData.boom = boom; boom.rotation.y = 0.35; return g;
    };
  }
  var SL = function (id, team, boat, x, o) { var m = { on: boat, base: 'sit', face: x > 0 ? -90 : 90, long: false, vest: team === 'r' ? '#e03131' : '#1c7ed6' }, k; for (k in o) m[k] = o[k]; return P(id, team, [x, -0.12, -0.9], m); };
  function mark3(K, p, c) { K.cyl(0.5, 0.6, 1.3, K.m.gloss(c), [p[0], 0.55, p[1]]); K.cyl(0.02, 0.02, 1, K.m.metal('#475569'), [p[0], 1.7, p[1]]); K.box(0.6, 0.35, 0.02, K.m.matte(c), [p[0] + 0.31, 2.0, p[1]], { r: 0 }); }
  H.sport({
    id: 'sailing', fam: 'water', region: 'europe', e: '⛵', n: '帆船|Sailing',
    what: '利用风力驾船绕过浮标，最先完成航程者胜。|Race boats round marks using only the wind.',
    how: ['起航信号前在线后机动。|Manoeuvre behind the line before the start.', '逆风时走“之”字（迎风换舷）。|Upwind, zig-zag by tacking.', '顺风时放开帆。|Downwind, ease the sails out.', '按顺序绕标。|Round the marks in order.', '冲过终点线。|Cross the finish line.'],
    rules: ['相反舷风相遇，左舷风船要让右舷风船。|Port tack keeps clear of starboard tack.', '同舷并行时，上风船让下风船。|Windward keeps clear of leeward.', '抢航的船要回到起航线后。|A boat over early must go back.', '碰标或犯规可做惩罚转圈。|Penalty turns can clear a breach.'],
    score: '按名次记分，多场累计分最低者胜。|Places score points over a series; lowest total wins.',
    fouls: ['不让路。|Failing to keep clear.', '抢航。|Starting early.', '绕错标或漏绕。|Missing a mark.'],
    field: '开阔水面上用浮标设定的航线。|A course of buoys laid on open water.',
    equip: '帆船、帆、舵、救生衣。|Boat, sails, rudder, life jacket.',
    squad: '单人或双人艇，也有大型船队。|One or two sailors; bigger crews in keelboats.',
    time: '每场约30–60分钟。|Each race about 30–60 minutes.',
    hist: '“游艇”一词来自荷兰语；竞赛在17世纪的荷兰和英国兴起。|The word "yacht" is Dutch; racing grew in the Netherlands and England in the 1600s.',
    year: 1900, place: ['荷兰|Netherlands', 52.4, 4.9],
    comps: ['奥运会帆船|Olympic sailing', '美洲杯帆船赛|America’s Cup', '世界帆船锦标赛|Sailing World Championships'],
    safety: '穿救生衣、看天气、有救援艇；小心帆杆摆动。|Wear a life jacket, check the weather, have safety cover; watch the boom.',
    tips: ['先认清风向。|Always know where the wind is.', '换舷时低头。|Duck under the boom.', '从小艇 Optimist 学起。|Children often start in Optimists.'],
    quiz: [['帆船能正对着风直走吗？|Can a boat sail straight into the wind?', '不能，要走之字|No, it zig-zags', '能|Yes', '只有大船能|Only big ones', '靠换舷前进。|By tacking.'], ['左舷风遇右舷风谁让？|Port meets starboard: who gives way?', '左舷风船|Port tack', '右舷风船|Starboard tack', '都不让|Neither', '规则10。|Rule 10.'], ['抢航怎么办？|Over the line early?', '返回重新过线|Go back and restart', '继续|Carry on', '立即退赛|Retire', '裁判升 X 旗。|Flag X is raised.']],
    calls: [['左舷风船抢在右舷风船前面，逼得对方急转。|A port-tack boat forces a starboard-tack boat to swerve.', true, '违反规则10。|Breaks rule 10.'], ['起航信号时船身已越线，之后返回重过。|A boat is over at the start, returns and restarts.', false, '改正后合法。|Fine once corrected.'], ['起航前碰到起航标。|Touching the starting mark before starting.', true, '违反规则31。|Breaks rule 31.']],
    body: ['世界帆联 World Sailing《帆船竞赛规则》2025–2028|World Sailing, Racing Rules of Sailing 2025–2028', 'https://static.cal-sailing.org/files/2025-2028-RRS-with-Changes-and-Corrections.pdf', '规则10、11、29.1召回、31碰标、44.2惩罚转圈（帆船俱乐部网站上的规则副本）。|Rules 10, 11, 29.1 recall, 31 marks and 44.2 turns, from a sailing club’s copy.', '记分办法、赛程时间和历史为一般知识。|Scoring, race length and history are general knowledge.'],
    cmp: [1, null, null, true], wiki: ['Sailing (sport)', '帆船运动'], media: 'dinghy sailing race',
    ctrlName: '换舷时机|Tack timing', names: ['太早|Early', '正好|On the layline', '太晚|Late'], results: ['多换一次|Extra tack', '领先绕标|Rounds first', '绕远|Overstood'],
    view: { at: [0, 1.8, 0], dist: 17, az: 40, el: 20 }, top: { dist: 90 }, ump: [-12, 3, 14], eye: 'a', sound: 'wind', shadow: 20,
    things: [{ id: 'bA', pos: [-5, 0, 8], face: 180, make: dinghy('#e03131', '#ffffff') }, { id: 'bB', pos: [5, 0, 8], face: 180, make: dinghy('#1c7ed6', '#fff3bf') }],
    players: [SL('a', 'r', 'bA', 0.42), SL('b', 'b', 'bB', -0.42, { i: 3 })],
    venue: function (K, V) {
      water(K, V, 260, '#2476b4', 0.12);
      mark3(K, [-14, 12], '#ff7a1a'); mark3(K, [14, 12], '#ff7a1a'); mark3(K, [0, -34], '#ffd43b');
      for (var x = -12; x <= 12; x += 2) buoy(K, [x, 0, 12], '#f8f9fa', 0.08);
      var M = K.m; var cb = K.group([17, 0, 14]); hull(K, cb, 6, 2.4, 0.7, '#f8f9fa', 0.6); K.box(1.4, 1, 2, M.gloss('#cbd5e1'), [0, 1.1, -0.5], { p: cb }); K.cyl(0.04, 0.04, 3, M.metal('#475569'), [0, 2.4, 0.8], { p: cb }); K.box(1, 0.7, 0.03, M.matte('#1d4ed8'), [0.55, 3.4, 0.8], { p: cb });
      K.label('起航线|Start line', [0, 1, 12], { to: 0 }); K.label('上风标|Windward mark', [0, 3, -34], { from: 2, to: 2 }); K.label('风向 ↓|Wind ↓', [-9, 4.5, -12], {});
    },
    play: function (v) {
      var W = [{ c: '换舷太早：到不了标，还要再换两次，被超过。|Tacked too early: cannot reach the mark and loses time.', b: '多换舷：落后|Extra tacks', col: '#e8590c', p: [-6, -22] },
        { c: '在“方位线”上换舷：正好一次到标，领先绕标！|Tacked right on the layline: straight to the mark and round first!', b: '首位绕标|Rounds first', col: '#2f9e44', p: [-10, -25] },
        { c: '换舷太晚：多走了一大段冤枉路。|Tacked too late: sails far further than needed.', b: '绕远：落后|Overstood', col: '#d9480f', p: [-15, -30] }][v - 1];
      return [
        { d: 5, c: '起航：信号响起时，两船从起航线后冲过线。|Start: on the signal both boats cross the line from behind.', shot: 0.7, score: [[0, say('第1场', 'Race 1')]], who: mix(move('bA', [[0.01, -6, 20, 205], [2.0, -7, 17, 215], [5.0, -10, 8, 225]]), move('bB', [[0.01, 5, 20, 210], [2.0, 4, 17, 215], [5.0, 1, 8, 225]])), snd: [[2.6, 'beep']], cam: { at: [-3, 1.5, 12], az: 24, el: 24, dist: 20 } },
        { d: 5, c: '迎风换舷：不能正对着风走，只能斜着走之字。|Beating upwind: no boat can point into the wind, so it zig-zags.', shot: 0.6, who: mix(move('bA', [[0.01, -10, 6, 225], [2.6, -15, 0, 225], [3.4, -14.5, -2, 135], [5.0, -11, -6, 135]]), move('bB', [[0.01, 1, 6, 225], [2.6, -4, 0, 225], [3.4, -3.5, -2, 135], [5.0, 0, -6, 135]])), mark: [{ pts: [[-10, 6], [-15, 0], [-8, -9]], color: '#ffd43b' }], cam: { at: [-7, 1, -1], az: 0, el: 55, dist: 30 } },
        { d: 5.8, c: W.c, shot: 0.85, who: mix(move('bA', [[0.01, -11, -6, 135], [2.4, W.p[0] + 7, W.p[1] + 8, 135], [3.0, W.p[0] + 7, W.p[1] + 6, 225], [3.4, W.p[0] + 5, W.p[1] + 4, v === 1 ? 225 : 120], [5.6, v === 2 ? -1.6 : -3.5, v === 2 ? -35 : -28, v === 2 ? 90 : 160]]), move('bB', [[0.01, 0, -6, 135], [2.6, 6, -16, 135], [3.4, 6, -18, 225], [5.6, 2, v === 2 ? -27 : -35, 225]])), banner: [[4.6, W.b, W.col]], snd: [[4.6, v === 2 ? 'cheer' : 'beep']], mark: [{ pts: [[-11, -6], [W.p[0] + 7, W.p[1] + 6], [-1, -34]], color: W.col }], cam: { at: [-2, 1, -24], az: 16, el: 34, dist: 30 } },
        { d: 5, c: '犯规示例：左舷风的蓝船没有让右舷风的红船，红船被迫躲避。|Foul: blue on port tack fails to keep clear of red on starboard.', shot: 0.55, who: mix(move('bA', [[0.01, 7, 2, 225], [2.2, 1.8, -3, 225], [3.0, 1.2, -5.6, 195], [4.8, -3, -10, 215]]), move('bB', [[0.01, -7, 2, 135], [2.6, -0.6, -4.4, 135], [4.8, 5, -10, 135]])), ring: [[2.3, [0.6, -4], '#ff3b30', 3]], banner: [[2.5, '左舷未让右舷：犯规|Port failed to keep clear', '#d6336c']], snd: [[2.5, 'whistle']], cam: { at: [0, 1, -3], az: 4, el: 42, dist: 20 } },
        { d: 5, c: '结束：按过终点的顺序得分，多场累计。|The end: finishing order scores points over the series.', shot: 0.6, who: mix(move('bA', [[0.01, -6, 24, 0], [4.8, -5, 6, 0]]), move('bB', [[0.01, 4, 34, 0], [4.8, 5, 14, 0]])), act: [[2.6, 'a', 'cheer', { touch: false }]], score: [[0, say('红 第1名 · 蓝 第2名', 'Red 1st · Blue 2nd')]], banner: [[0.8, '红船胜|Red wins', '#1668d6', 4]], snd: [[2.6, 'cheer']], cam: { follow: 'bA', az: 36, el: 18, dist: 13 } }
      ];
    }
  });

  /* surfing */
  function wave(K) {
    var g = K.group([0, 0, 0]), sh = new T.Shape(), M = K.m;
    sh.moveTo(3.6, -0.3); sh.quadraticCurveTo(1.4, 0.15, 0.5, 1.6); sh.quadraticCurveTo(0.15, 2.45, -0.6, 2.4); sh.quadraticCurveTo(-2.2, 2.1, -5.5, -0.3); sh.lineTo(3.6, -0.3);
    var geo = new T.ExtrudeGeometry(sh, { depth: 46, bevelEnabled: false, curveSegments: 24 }); var m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: '#1f8fc0', roughness: 0.2, metalness: 0.2, transparent: true, opacity: 0.93 })); m.rotation.y = -Math.PI / 2; m.position.x = 23; g.add(m);
    var foam = M.matte('#f8fdff'); for (var i = 0; i < 230; i++) { var x = -23 + H.rnd(i) * 46; K.ball(0.05 + H.rnd(i + 2) * 0.1 * (x < -6 ? 2.6 : 1), foam, [x, x < -6 ? 0.3 + H.rnd(i + 5) * 1.6 : 2.3 + H.rnd(i + 7) * 0.25, x < -6 ? H.rnd(i + 8) * 2.4 - 0.6 : -0.5 + H.rnd(i + 3) * 0.5], { p: g, seg: 6 }); }
    return g;
  }
  function board(color) { return function (K) { var g = K.group([0, 0, 0]); var m = K.ball(0.5, K.m.gloss(color), [0, 0, 0], { p: g }); m.scale.set(0.55, 0.11, 2.1); K.box(0.06, 0.02, 1.9, K.m.gloss('#1e293b'), [0, 0.055, 0], { p: g, r: 0 }); return g; }; }
  H.sport({
    id: 'surfing', fam: 'water', region: 'oceania', e: '🏄', n: '冲浪|Surfing',
    what: '划水追浪，站上冲浪板在浪面上滑行做动作。|Paddle into a wave, stand up and ride its face with turns.',
    how: ['趴在板上划出去。|Paddle out lying on the board.', '看准浪，转向划水。|Pick a wave and paddle for it.', '迅速撑起站立（pop-up）。|Pop up onto your feet.', '沿浪面横向滑行、转弯。|Ride across the face and turn.', '浪散前安全收尾。|Finish safely before the wave closes.'],
    rules: ['比赛按一轮轮对抗赛进行。|Competition runs in timed heats.', '每人取最好的两道浪。|The two best waves count.', '有优先权的选手先选浪。|The surfer with priority gets first choice.', '妨碍有优先权者算干扰。|Getting in the way of priority is interference.'],
    score: '裁判给每道浪打分，取最高两道相加。|Judges score each wave; the best two are added.',
    fouls: ['抢浪（干扰）。|Dropping in on another surfer.', '不该下水时提前入水。|Entering the water early.', '危险行为。|Dangerous behaviour.'],
    field: '海浪区，范围由赛事划定。|A marked stretch of surf.',
    equip: '冲浪板、脚绳、防寒衣。|Surfboard, leash, wetsuit.',
    squad: '个人对抗。|Individual heats.',
    time: '每轮约20–35分钟（一般知识）。|Heats of about 20–35 minutes (general knowledge).',
    hist: '起源于波利尼西亚，在夏威夷是传统文化；2020东京奥运会首次入奥。|From Polynesia, deeply rooted in Hawaiʻi; first Olympic surfing at Tokyo 2020.',
    year: 1778, place: ['夏威夷, 美国|Hawaiʻi', 21.66, -158.05],
    comps: ['奥运会|Olympic Games', 'WSL 冠军巡回赛|WSL Championship Tour', 'ISA 世界冲浪运动会|ISA World Surfing Games'],
    safety: '要会游泳、系脚绳、了解离岸流；别独自下水。|Swim well, wear a leash, know rip currents; never surf alone.',
    tips: ['先用软长板。|Start on a soft longboard.', '在沙滩练起身动作。|Practise pop-ups on the sand.', '眼睛看要去的方向。|Look where you want to go.'],
    quiz: [['几道浪计分？|How many waves count?', '最好的两道|The best two', '全部|All', '一道|One', '取最高两道相加。|Two highest added.'], ['优先权是什么？|What is priority?', '优先选浪的权利|First choice of wave', '先回岸|First to the beach', '多一块板|An extra board', '干扰会被罚。|Interfering is penalised.'], ['脚绳作用？|What is the leash for?', '防止板漂走|Keeps the board close', '加速|Speed', '装饰|Looks', '也保护他人。|It protects others too.']],
    calls: [['对手已在浪上且有优先权，另一人从前面插入。|A surfer drops in front of one who has priority.', true, '干扰。|Interference.'], ['两人骑不同的浪。|Two surfers ride different waves.', false, '互不影响。|No problem.'], ['比赛未开始就下水划到浪区。|Paddling out before the heat starts.', true, '提前入水会受罚。|Early entry is penalised.']],
    body: ['国际冲浪协会 ISA|International Surfing Association (ISA)', 'https://www.isasurf.org/downloads/ISA_RULEBOOK_December-2024.pdf', '规则手册（2024年12月）：取最好两道浪、优先权与干扰处罚、提前下水处罚。|Rulebook (Dec 2024): best two waves count, priority and interference, penalties for early entry.', '0–10分制、每轮时长、历史年份为一般知识。|The 0–10 scale, heat length and dates are general knowledge.'],
    cmp: [1, null, null, true], wiki: ['Surfing', '冲浪'], media: 'surfing wave competition',
    ctrlName: '起身时机|Pop-up timing', names: ['太早|Early', '正好|On time', '太晚|Late'], results: ['没追上|Missed', '7.5分|7.5', '摔浪|Wipe-out'],
    view: { at: [0, 1.2, 0], dist: 13, az: 24, el: 14 }, top: { dist: 40 }, ump: [-9, 3, 10], eye: 'a', sound: 'splash', shadow: 14,
    things: [{ id: 'wv', pos: [0, 0, -9], face: 0, make: wave }, { id: 'bd1', pos: [0, 0.05, 2], face: 90, make: board('#ffd43b') }, { id: 'bd2', pos: [-4, 0.05, 3], face: 90, make: board('#f8f9fa') }],
    players: [P('a', 'r', [0, 0.06, 0], { on: 'bd1', base: 'board', face: 0, long: false, bare: true }), P('b', 'b', [0, 0.06, 0], { on: 'bd2', base: 'board', face: 0, long: false, bare: true, i: 3 })],
    venue: function (K, V) {
      water(K, V, 160, '#2a9ac9', 0.09);
      var M = K.m; K.box(80, 0.6, 16, M.matte('#ecd9a8'), [0, -0.1, 22], { r: 0 });
      for (var i = 0; i < 7; i++) { var x = -18 + i * 6; K.cyl(0.14, 0.2, 3.4, M.matte('#8a6a45'), [x, 1.8, 19 + H.rnd(i) * 3]); for (var j = 0; j < 6; j++) { var b = K.ball(0.5, M.matte('#2f8f4a'), [x + Math.cos(j) * 0.8, 3.6, 19 + H.rnd(i) * 3 + Math.sin(j) * 0.8]); b.scale.set(2, 0.25, 0.8); b.rotation.y = -j; } }
      buoy(K, [-12, 0.1, 4], '#e03131', 0.4); buoy(K, [12, 0.1, 4], '#e03131', 0.4);
      K.label('浪面|Wave face', [6, 2.2, -2], { from: 1, to: 2 }); K.label('沙滩|Beach', [0, 1.4, 16], { to: 0 });
    },
    play: function (v) {
      function wz(t, d, z0, z1) { return z0 + (z1 - z0) * t / d; }
      function at(id, keys) { var o = {}; o[id] = keys; return o; }
      var PRONE = { base: 'prone', pos: [0, -0.72, -0.1] };
      var prone = [[0.01, null, PRONE]], stand = [[0.01, null, { base: 'board', pos: [0, 0.06, 0] }]];
      function ride(t, x, z, y, f, tilt) { return [t, [x, y == null ? 0.95 : y, z], { face: f == null ? 90 : f, rot: [0, 0, tilt || 0], ease: 'linear' }]; }
      var W = [{ c: '起身太早：浪还没推到，板停住，浪从身下溜走。|Too early: the wave has not caught the board and slides past.', b: '没追上浪|Missed it', col: '#e8590c' },
        { c: '时机正好：起身下滑，沿浪面连续转弯！|Perfect pop-up: drop in and carve turns along the face!', b: '漂亮的一浪 7.5|Great wave: 7.5', col: '#2f9e44' },
        { c: '起身太晚：板头插进水里，被浪卷下。|Too late: the nose digs in and the wave throws the surfer.', b: '摔浪|Wipe-out', col: '#d9480f' }][v - 1];
      var w3 = mix(move('wv', [[0.01, 0, -8, 0], [5.6, 0, 6, 0]]));
      var bd1 = v === 2 ? [ride(0.01, -5, -6.4, 0.5), ride(1.5, -3, -2.6, 0.55, 110), ride(2.6, 0, -0.7, 1.45, 70, -0.25), ride(3.7, 3, 3.4, 0.35, 110, 0.25), ride(4.8, 6, 4.8, 1.3, 75, -0.2), ride(5.6, 8, 7.7, 0.6, 100)]
        : v === 1 ? [ride(0.01, -2, -2, 0.1), ride(2.4, -1.4, -1.0, 0.4), ride(3.4, -1.2, -0.6, 2.0), ride(5.6, -1, -0.6, 0.06)]
          : [ride(0.01, -3, -6.5, 0.6), ride(2.0, -1.4, -2.6, 1.9, 40), ride(2.8, -0.6, 0.2, 0.0, 30, 0.9), ride(5.6, -0.4, 1.0, -0.1, 20, 1.6)];
      w3.bd1 = bd1;
      var a3 = v === 3 ? [[0.01, null, { base: 'prone', pos: [0, -0.72, -0.1], rot: [0, 0, 0] }], [1.6, null, { base: 'prone' }], [2.0, [0, 0.06, 0], { base: 'board' }], [2.9, [0.6, 0.2, 1.2], { rot: [1.6, 0, 0.6] }], [3.6, [0.8, -2.4, 1.6], { rot: [3.0, 0, 0.6] }]]
        : [[0.01, [0, -0.72, -0.1], { base: 'prone', rot: [0, 0, 0] }], [v === 1 ? 0.5 : 1.1, [0, -0.72, -0.1], { base: 'prone' }], [v === 1 ? 1.0 : 1.6, [0, 0.06, 0], { base: 'board' }]];
      w3.a = a3;
      return [
        { d: 4.6, c: '划水出海：趴在板上划到等浪区。|Paddle out to the line-up, lying on the board.', shot: 0.5, score: [[0, say('第1轮', 'Heat 1')]], who: mix(move('wv', [[0.01, 0, -30, 0]]), { bd1: [ride(0.01, 1, 8, 0.05, 180), ride(4.4, 0, 1, 0.05, 180)], bd2: [ride(0.01, -4, 9, 0.05, 180), ride(4.4, -4.5, 3, 0.05, 180)], a: prone, b: prone }), cam: { follow: 'bd1', az: 66, el: 22, dist: 7 } },
        { d: 4.8, c: '追浪起身：转向岸边猛划，浪托起板尾时一撑站起。|Catch the wave: paddle hard shoreward and pop up as it lifts the tail.', slow: 0.7, shot: 0.68, who: mix(move('wv', [[0.01, 0, -12, 0], [4.6, 0, -1.5, 0]]), { bd1: [ride(0.01, -1, -2, 0.05, 0), ride(2.0, -1.6, -3.4, 0.15, 0), ride(3.0, -2.4, -3.8, 0.75, 45), ride(4.6, -5, -0.3, 0.8, 100)], a: [[0.01, [0, -0.72, -0.1], { base: 'prone' }], [2.4, [0, -0.72, -0.1], { base: 'prone' }], [3.0, [0, 0.06, 0], { base: 'board' }]], bd2: [ride(0.01, 7, 6, 0.05, 180)], b: prone }), cam: { follow: 'bd1', az: 30, el: 16, dist: 8 } },
        { d: 6, c: W.c, shot: v === 2 ? 0.45 : 0.55, who: w3, act: v === 2 ? [[2.7, 'a', 'armsOut', { touch: false }]] : [], banner: [[4.4, W.b, W.col]], snd: [[v === 3 ? 2.9 : 1.6, 'splash']].concat(v === 2 ? [[4.6, 'cheer']] : []), cam: { follow: 'bd1', az: 16, el: 16, dist: 9.5 } },
        { d: 5, c: '犯规示例：蓝方插到有优先权的红方前面，抢了这道浪。|Foul: blue drops in ahead of red, who had priority.', shot: 0.62, who: mix(move('wv', [[0.01, 0, -6, 0], [4.8, 0, 6, 0]]), { bd1: [ride(0.01, -5, -4.2, 1.0), ride(4.8, 4, 7.4, 1.0)], bd2: [ride(0.01, 3, -5.3, 1.45, 30), ride(2.2, 2.0, 1.0, 0.85, 60), ride(4.8, 7, 7.6, 0.75, 90)], a: stand, b: stand }), ring: [[2.2, [1, 1], '#ff3b30', 2]], banner: [[2.4, '抢浪干扰|Drop-in: interference', '#d6336c']], snd: [[2.4, 'whistle']], cam: { follow: 'bd1', az: 10, el: 24, dist: 12 } },
        { d: 4.8, c: '结束：取最好的两道浪相加，高者晋级。|The end: add the best two waves; the higher total advances.', shot: 0.6, who: mix(move('wv', [[0.01, 0, -40, 0]]), { bd1: [ride(0.01, -0.8, 14, 0.25, 0)], bd2: [ride(0.01, 1.4, 14, 0.25, 0)], a: stand, b: stand }), act: [[1.4, 'a', 'cheer', { touch: false }]], score: [[0, say('红 14.3 · 蓝 12.8', 'Red 14.3 · Blue 12.8')]], banner: [[0.8, '红方晋级|Red advances', '#1668d6', 4]], snd: [[0.8, 'cheer']], cam: { at: [0.3, 1.2, 14], az: 180, el: 14, dist: 7 } }
      ];
    }
  });

  /* dragon boat */
  var SEATS = [2.9, 1.7, 0.5, -0.7, -1.9];
  function dragon(color, figures) {
    return function (K) {
      var g = K.group([0, 0, 0]), M = K.m; hull(K, g, 11.6, 1.3, 0.55, color, 0.5);
      K.box(1.36, 0.06, 8.2, M.wood('#8a5a2b'), [0, 0.5, -0.1], { p: g });
      SEATS.forEach(function (z) { K.box(1.25, 0.08, 0.28, M.wood('#c99a55'), [0, 0.66, z], { p: g }); });
      var gold = M.gloss('#ffc94d'), red = M.gloss('#d7263d');
      K.rod([0, 0.45, 5.4], [0, 1.45, 6.2], 0.16, gold, { p: g }); K.box(0.42, 0.4, 0.66, gold, [0, 1.65, 6.4], { p: g, r: 0.12 }); K.box(0.3, 0.14, 0.34, red, [0, 1.45, 6.75], { p: g });
      [-0.14, 0.14].forEach(function (x) { K.ball(0.07, M.matte('#111827'), [x, 1.78, 6.68], { p: g }); K.rod([x, 1.83, 6.25], [x * 2.2, 2.25, 5.85], 0.035, red, { p: g }); });
      K.rod([0, 0.45, -5.5], [0, 1.25, -6.25], 0.14, gold, { p: g }); [-0.2, 0, 0.2].forEach(function (x) { K.rod([0, 1.2, -6.2], [x, 1.65, -6.6], 0.035, red, { p: g }); });
      K.cyl(0.34, 0.34, 0.45, M.gloss('#d7263d'), [0, 1.0, 4.3], { p: g }); K.cyl(0.33, 0.33, 0.02, M.matte('#f1e3c0'), [0, 1.24, 4.3], { p: g });
      if (figures) SEATS.forEach(function (z, i) { [-0.36, 0.36].forEach(function (x) { K.rod([x, 0.7, z], [x, 1.25, z + 0.18], 0.17, M.matte('#1c7ed6'), { p: g }); K.ball(0.14, M.matte('#c68d63'), [x, 1.48, z + 0.22], { p: g }); var p = K.group([x * 1.4, 1.1, z + 0.45], { p: g }); K.rod([0, 0.15, 0], [Math.sign(x) * 0.35, -0.9, 0], 0.025, M.wood('#c99a55'), { p: p }); K.on(function (S) { p.rotation.x = Math.sin(S.t * 4) * 0.45; }); }); });
      return g;
    };
  }
  var DB = [], DBW = 'd';
  SEATS.slice(0, 4).forEach(function (z, i) { [-1, 1].forEach(function (s) { DB.push(P(DBW + i + (s < 0 ? 'r' : 'l'), 'r', [s * 0.34, 0.33, z], { on: 'bA', base: 'paddle', face: 0, long: false, i: i + s + 2, eq: { type: 'canoeblade', hand: s < 0 ? 'r' : 'l', two: true, dir: [0, -1, 0.35] } })); }); });
  H.sport({
    id: 'dragon-boat', fam: 'water', region: 'asia', e: '🐉', n: '龙舟|Dragon boat racing',
    what: '一船人随着鼓点齐划，比谁先到终点。|A crew paddles to a drumbeat in a dragon-headed boat; first to the line wins.',
    how: ['桨手两人一排面向前坐。|Paddlers sit in pairs facing forward.', '鼓手面向桨手打节奏。|The drummer faces the crew and keeps time.', '舵手在船尾掌舵。|The steerer guides from the stern.', '起航后快桨冲出。|Fast strokes off the start.', '龙头冲过终点。|The dragon head crosses first.'],
    rules: ['标准大龙舟18–20名桨手，加鼓手和舵手。|A standard boat has 18–20 paddlers plus drummer and steerer.', '官方距离200、500、2000米。|Official distances: 200, 500 and 2000 m.', '两次抢航可被取消或加时。|Two false starts: exclusion or a time penalty.', '全程留在自己的航道。|Stay in your own lane.'],
    score: '船首最先过线者胜。|First boat across the line wins.',
    fouls: ['抢航。|False start.', '偏出航道或撞船。|Leaving the lane or colliding.', '鼓手不按要求击鼓。|The drummer not drumming when required.'],
    field: '静水直道赛场，200–500米常见。|A still-water straight; 200–500 m is common.',
    equip: '龙舟、单叶桨、鼓、舵桨、救生衣。|Boat, single-blade paddles, drum, steering oar, buoyancy aids.',
    squad: '鼓手1人、舵手1人、桨手18–20人（另有小龙舟）。|A drummer, a steerer and 18–20 paddlers; smaller boats exist too.',
    time: '500米约2–3分钟。|About 2–3 minutes for 500 m.',
    hist: '中国端午节的传统，传说与纪念屈原有关，已有两千多年历史。|A Duanwu (Dragon Boat Festival) tradition in China, linked in legend to the poet Qu Yuan, over 2,000 years old.',
    year: -278, place: ['湖南汨罗, 中国|Miluo, Hunan, China', 28.8, 113.08],
    comps: ['IDBF 世界龙舟锦标赛|IDBF World Championships', '槟城国际龙舟赛|Penang International Dragon Boat Festival', '亚运会龙舟（部分届次）|Asian Games (some editions)'],
    safety: '要会游泳，穿浮力衣，听舵手口令。|Know how to swim, wear buoyancy aids, obey the steerer.',
    tips: ['看前排桨手跟节奏。|Follow the front paddlers.', '上身前探，桨插深。|Reach forward and bury the blade.', '用背和腰发力。|Power from back and hips.'],
    quiz: [['谁在船头击鼓定节奏？|Who sets the rhythm?', '鼓手|The drummer', '舵手|The steerer', '裁判|The referee', '鼓手面向桨手。|The drummer faces the crew.'], ['标准大龙舟最多几名桨手？|Most paddlers in a standard boat?', '20|20', '8|8', '50|50', '至少18人。|At least 18.'], ['龙舟与哪个节日相关？|Which festival?', '端午节|Duanwu', '春节|Chinese New Year', '中秋节|Mid-Autumn', '农历五月初五。|Fifth day of the fifth lunar month.']],
    calls: [['口令“预备”后、“划”之前就下桨。|Paddling after "Attention" but before "Go".', true, '抢航。|False start.'], ['龙舟偏进邻道，挡住别人。|A boat drifts into the next lane and impedes.', true, '可加罚时间。|Time penalty.'], ['鼓手一路击鼓喊号子。|The drummer drums and shouts all the way.', false, '本来就该如此。|That is the job.']],
    body: ['国际龙舟联合会 IDBF（及国际划联 ICF 龙舟规则）|IDBF rules of racing (with ICF dragon boat rules)', 'https://www.idbf.org/_files/ugd/81bcd4_84a20b03d89e4c689000ee1703b47841.pdf', 'IDBF 规则第2部分（2020版）：抢航与罚时、航道、鼓手须击鼓；ICF 2025规则另载18–20桨手与200/500/2000米。|IDBF Part 2 (2020): false starts and penalties, lanes, drummer duty; ICF 2025 rules give 18–20 paddlers and 200/500/2000 m.', '传说年代、比赛举例和用时为一般知识。图中只画8名桨手。|Legend dates, events and times are general knowledge. Only eight paddlers are drawn.'],
    cmp: [22, 500, null, false], wiki: ['Dragon boat', '龙舟'], media: 'dragon boat race',
    ctrlName: '齐桨程度|Timing', names: ['参差|Ragged', '整齐|Together', '过快|Rushed'], results: ['落后|Behind', '夺冠|Win', '乱桨|Clash'],
    view: { at: [0, 1.2, 0], dist: 16, az: 66, el: 18 }, top: { dist: 70 }, ump: [-12, 3, 4], eye: 'd0r', sound: 'water', hitSound: 'thud', shadow: 18,
    things: [{ id: 'bA', pos: [-3.5, 0, 6], face: 180, make: dragon('#c92a2a') }, { id: 'bB', pos: [5, 0, 6], face: 180, make: dragon('#1864ab', true) }],
    players: DB.concat([P('dr', 'r', [0, 0.42, 5.0], { on: 'bA', base: 'sit', face: 180, long: false, shirt: '#ffd43b' }), P('st', 'r', [0, 0.55, -4.7], { on: 'bA', base: 'stand', face: 0, long: false, shirt: '#212529' })]),
    venue: function (K, V) {
      water(K, V, 260, '#2a86c4', 0.05); lanes(K, 3, 9, -90, 60); finish(K, V, -55);
      var M = K.m; for (var i = 0; i < 20; i++) K.ball(2.5 + H.rnd(i + 3), M.matte(i % 2 ? '#3f9a48' : '#2f7d3a'), [-32 - H.rnd(i) * 10, 1.5, -80 + i * 8]);
      [0, 1, 2, 3, 4, 5].forEach(function (i) { K.cyl(0.04, 0.04, 3, M.metal('#cbd5e1'), [17, 1.5, -40 + i * 9]); K.box(0.9, 0.55, 0.03, M.matte(i % 2 ? '#e03131' : '#ffd43b'), [17.45, 2.7, -40 + i * 9], { r: 0 }); });
      K.label('鼓手|Drummer', [-3.5, 3, 2], { to: 1 }); K.label('舵手|Steerer', [-3.5, 3.2, 11], { to: 1 });
    },
    play: function (v) {
      var W = [{ c: '桨下水有先有后，力量抵消，落后半条船。|Blades hit the water at different times and the boat lags.', b: '第 2 名|2nd', col: '#e8590c', a: -49, o: -57 },
        { c: '鼓点一响，齐下齐拉，龙头率先冲线！|On every beat the blades bite together: the dragon head wins!', b: '龙头夺冠！|The dragon wins!', col: '#2f9e44', a: -60, o: -53 },
        { c: '节奏过快，前后桨相碰，船速反而下降。|Rushing makes paddles clash and the boat slows.', b: '乱桨落后|Clashing paddles', col: '#d9480f', a: -46, o: -57 }][v - 1];
      var beats = [0.5, 1.3, 2.1, 2.9, 3.7].map(function (t) { return [t, 'thud']; });
      return [
        { d: 4.6, c: '起航：桨叶入水待命，一声令下快桨冲出。|Start: blades ready, then quick strokes on "Go".', shot: 0.6, score: [[0, say('500米', '500 m')]], who: mix(move('bA', [[0.01, -3.5, 20], [1.0, -3.5, 20], [4.6, -3.5, 9, 180, 'in']]), move('bB', [[0.01, 5, 20], [1.0, 5, 20], [4.6, 5, 9.6, 180, 'in']])), snd: [[1.0, 'beep']].concat(beats), cam: { follow: 'bA', az: 58, el: 20, dist: 12 } },
        { d: 5, c: '齐桨：身体前探、插桨、向后拉、出水回位，跟着鼓声。|The stroke: reach, catch, pull, recover, all on the drum.', slow: 0.6, shot: 0.5, who: mix(move('bA', [[0.01, -3.5, 9], [4.8, -3.5, -6]]), move('bB', [[0.01, 5, 9.6], [4.8, 5, -5]])), snd: beats, cam: { follow: 'bA', az: 96, el: 14, dist: 11 } },
        { d: 5.4, c: W.c, shot: 0.8, who: mix(move('bA', [[0.01, -3.5, -34], [5.0, -3.5, W.a]]), move('bB', [[0.01, 5, -35], [5.0, 5, W.o]])), banner: [[4.0, W.b, W.col]], snd: beats.concat([[4.0, v === 2 ? 'cheer' : 'beep']]), cam: { at: [0.5, 0.8, -52], az: 76, el: 24, dist: 26 } },
        { d: 4.8, c: '犯规示例：偏出航道挡住对手，会被加罚时间。|Foul: drifting into the next lane earns a time penalty.', shot: 0.62, who: mix(move('bA', [[0.01, -3.5, 2], [1.4, -2.6, -2, 170], [3.2, 0.4, -9, 158], [4.6, 1.0, -12, 172]]), move('bB', [[0.01, 5, 3], [4.6, 5, -11]])), ring: [[3.0, [1.4, -10], '#ff3b30', 4]], banner: [[3.0, '偏道：加罚时间|Out of lane: time penalty', '#d6336c']], snd: [[3.0, 'whistle']], cam: { at: [0, 0.5, -7], az: 16, el: 44, dist: 26 } },
        { d: 4.8, c: '结束：冲线后收桨庆祝。|The end: across the line, paddles up to celebrate.', shot: 0.6, who: mix(move('bA', [[0.01, -3.5, -58], [3, -3.5, -66, 180, 'out']]), move('bB', [[0.01, 5, -50], [3, 5, -59, 180, 'out']])), act: [[2.0, 'dr', 'cheer', { touch: false }], [2.2, 'd0r', 'cheer', { touch: false }], [2.2, 'd1l', 'cheer', { touch: false }]], score: [[0, say('红 2:08.4 · 蓝 2:10.1', 'Red 2:08.4 · Blue 2:10.1')]], banner: [[0.8, '红龙胜|Red dragon wins', '#1668d6', 4]], snd: [[0.8, 'cheer']], cam: { follow: 'bA', az: 46, el: 20, dist: 13 } }
      ];
    }
  });
})();
