/* World Sports 360 — cricket, baseball, dodgeball. */
(function () {
  'use strict';
  var H = window.S360, P = H.pl, OFF = H.official, sc = H.sc;

  /* ---------- cricket ---------- */
  var WHITE = { shirt: '#f8f9fa', shorts: '#e9ecef', long: true };
  function w(id, team, pos, o) { return P(id, team, pos, Object.assign({}, WHITE, o)); }
  function stumps(K, z) {
    [-0.11, 0, 0.11].forEach(function (x) { K.cyl(0.018, 0.018, 0.71, K.m.wood('#e8c98a'), [x, 0.355, z]); });
    K.rod([-0.11, 0.72, z], [-0.005, 0.72, z], 0.014, K.m.wood('#c99a55')); K.rod([0.005, 0.72, z], [0.11, 0.72, z], 0.014, K.m.wood('#c99a55'));
  }
  H.sport({
    id: 'cricket', fam: 'ball', region: 'europe', e: '🏏', n: '板球|Cricket',
    what: '两队11人，一方投球和守场，另一方挥板击球跑分。|Two teams of eleven: one bowls and fields while the other bats and scores runs.',
    how: ['抛硬币决定先击球还是先投球。|A toss decides who bats first.', '投手助跑，手臂伸直过肩投球。|The bowler runs up and bowls over-arm with a straight arm.', '击球手打球后与另一击球手对跑得分。|The batter hits and runs between the wickets with a partner.', '球滚到边界得4分，直接飞过边界得6分。|Along the ground to the boundary is four; over it on the full is six.', '出局10人后换攻守。|After ten wickets the sides swap.'],
    rules: ['每队11人。|Eleven a side.', '每个 over 投6个合法球。|Six legal balls make an over.', '投球时前脚要有部分在投球线后。|The bowler’s front foot must be partly behind the line.', '常见出局：击中门柱、接杀、腿挡（LBW）、跑垒出局。|Common dismissals: bowled, caught, LBW, run out.', '2026年10月1日起执行 MCC 新版规则。|MCC’s new edition of the Laws applies from 1 October 2026.'],
    score: '跑一趟1分；边界球4分或6分；对方犯规球加分。|One per run, 4 or 6 for boundaries, plus extras.',
    fouls: ['投手踩线过前（no ball）。|Front-foot no ball.', '投得太偏打不到（wide）。|Wide.', '手臂弯曲“抛球”。|Throwing instead of bowling.', '击球手故意阻挡守场。|Obstructing the field.'],
    field: '椭圆形场地；两边门柱相距20.12米（22码）。|An oval field; the wickets are 20.12 m (22 yards) apart.',
    equip: '球板、皮球、护腿、手套、头盔、门柱。|Bat, leather ball, pads, gloves, helmet, stumps.',
    squad: '击球手、投手、全能手和守门员（wicket-keeper）。|Batters, bowlers, all-rounders and a wicket-keeper.',
    time: 'T20 约3小时；ODI 约8小时；对抗赛最多5天。|T20 about 3 hours; one-day about 8; Tests up to 5 days.',
    hist: '中世纪起在英格兰南部流行，18世纪订立规则；MCC 掌管《板球规则》。|Played in southern England since medieval times, with laws from the 1700s; MCC keeps the Laws.',
    year: 1787, place: ['伦敦 Lord’s 球场, 英国|Lord’s, London', 51.529, -0.173],
    comps: ['ICC 男子与女子世界杯|ICC Cricket World Cups', 'T20 世界杯|T20 World Cup', '灰烬杯（英格兰对澳大利亚）|The Ashes'],
    safety: '硬球：击球手和守门员必须戴护具和头盔。|A hard ball: batters and keepers wear pads and helmets.',
    tips: ['眼睛看球直到触板。|Watch the ball onto the bat.', '击球时头保持不动。|Keep your head still.', '新手先用软球。|Beginners should start with a soft ball.'],
    quiz: [['一个 over 有几个球？|Balls in an over?', '6|6', '4|4', '10|10', '宽球和犯规球要重投。|Wides and no balls are bowled again.'], ['球直接飞过边界得几分？|Over the boundary on the full?', '6分|6', '4分|4', '2分|2', '落地滚过去是4分。|Along the ground is four.'], ['两组门柱相距多远？|Distance between the wickets?', '22码（20.12米）|22 yards (20.12 m)', '18.44米|18.44 m', '30米|30 m', '投手与击球手的距离很讲究。|The classic pitch length.']],
    calls: [['投手前脚完全落在投球线前面。|The bowler’s front foot lands completely beyond the crease.', true, 'No ball。|No ball.'], ['守场员在界内接住没落地的球。|A fielder inside the rope catches the ball before it bounces.', false, '有效接杀。|A fair catch.'], ['投手弯着手肘像扔石头一样甩出。|The bowler jerks the arm straight like a throw.', true, '属于抛球，不合规。|That is throwing.']],
    body: ['马里波恩板球俱乐部 MCC|Marylebone Cricket Club (MCC)', 'https://www.lords.org/lords/news-stories/mcc-announces-new-edition-of-laws-from-1-october-2026', '新版《板球规则》2026年10月1日生效及主要变化（MCC 官网公告）。|The new edition of the Laws from 1 October 2026 and its main changes (MCC announcement).', '规则正文没有打开；球场尺寸、出局方式、犯规为一般知识。|The text of the Laws was not opened; pitch size, dismissals and fouls are general knowledge.'],
    cmp: [11, 20.12, 3.05, true], wiki: ['Cricket', '板球'], media: 'cricket match',
    ctrlName: '挥板力量|Swing power', results: ['被接杀|Caught', '六分！|Six!', '太高被接|Skied and caught'],
    view: { at: [0, 0.8, -6.5], dist: 12.5, az: 20, el: 13 }, top: { dist: 75 }, ump: [-7, 2.2, -2], eye: 'a', sound: 'crowd', hitSound: 'clack', shadow: 30,
    ball: { type: 'cricket', scale: 1.8, trail: 0.07 },
    players: [w('a', 'r', [-0.45, -9.0], { face: 0, eq: { type: 'cricketbat', dir: [0, -1, 0.3] }, reach: 0.72, helmet: '#1d2b45' }),
      w('n', 'r', [1.6, 8.4], { face: 180, eq: { type: 'cricketbat', dir: [0, -1, 0.3] }, helmet: '#1d2b45', i: 2 }),
      w('b', 'b', [1.1, 18], { face: 180, i: 3, cap: '#1c6dd0' }), w('k', 'b', [0, -11.6], { face: 0, base: 'crouch', helmet: '#1c6dd0', gloves: '#e8590c', gloveR: 0.11, i: 1 }),
      w('f', 'b', [-14, 8], { face: 'ball', cap: '#1c6dd0', i: 5 }), OFF('u', [-0.9, 11.6], 180, { shirt: '#111827', cap: '#f8f9fa' })],
    venue: function (K, V) {
      H.outdoor(K, V, { w: 100, l: 110, margin: 2, tex: 'grass', stripes: 7, ppm: 17, marginColor: '#4f9a3c', draw: function (g) {
        g.rect(-1.52, -11.3, 3.05, 22.6, { fill: '#d8bd87', line: false });
        [-10.06, 10.06].forEach(function (z) { var s = z < 0 ? 1 : -1; g.line(-1.32, z + s * 1.22, 1.32, z + s * 1.22, 0.06); g.line(-1.32, z, 1.32, z, 0.06); g.line(-1.32, z - s * 0.6, -1.32, z + s * 1.22, 0.06); g.line(1.32, z - s * 0.6, 1.32, z + s * 1.22, 0.06); });
        var pts = []; for (var i = 0; i <= 80; i++) { var a = i / 80 * Math.PI * 2; pts.push([Math.cos(a) * 46, Math.sin(a) * 50]); } g.poly(pts, { lw: 0.35 });
      } }, { sides: '' });
      V.stands({ w: 100, l: 112, rows: 6, sides: 'n', step: 1.1, rise: 0.7 });
      stumps(K, -10.06); stumps(K, 10.06);
      K.label('门柱相距 20.12 米|Wickets 20.12 m apart', [0, 0.1, 0], { to: 1 }); K.label('投球线|Popping crease', [1.4, 0.05, 8.84], { from: 3, to: 3 });
    },
    play: function (v) {
      var bowlIn = function (t) { return [[0.01, 'b:rh'], [t, 'b:rh'], [t + 0.42, [0.05, 0.05, -5.2], { h: 0.5 }], [t + 0.62, [-0.32, 0.72, -8.55], { h: 0.1 }]]; };
      var R = [
        { c: '力量太小：球慢悠悠飞到守场员手里，接杀出局。|Too soft: a gentle catch to the fielder. Out!', end: [1.7, 'f:hands', { h: 4.5 }], b: '接杀出局|Caught out', col: '#e8590c', s: sc(142, 138) },
        { c: '击球正中甜区：球直接飞过边界，6分！|Right off the sweet spot: over the rope for six!', end: [2.4, [-30, 0.1, 44], { h: 13 }], b: '六分！|Six!', col: '#2f9e44', s: sc(148, 138) },
        { c: '太用力打得又高又直，守场员在下面接住。|Too hard and too high: the fielder gets under it.', end: [2.5, 'f:hands', { h: 16 }], b: '接杀出局|Caught out', col: '#d9480f', s: sc(142, 138) }][v - 1];
      return [
        { d: 4.8, c: '投球：投手助跑，手臂伸直从肩上方投出，球落地弹向击球手。|The bowler runs in and bowls over-arm; the ball pitches and rises to the batter.', shot: 0.4, score: [[0, sc(142, 138)]],
          who: { b: [[1.6, [0.7, 9.0], { face: 180, ease: 'in' }], [2.6, [0.9, 7.6]]] },
          ball: bowlIn(1.6).concat([[3.2, [-0.6, 0.55, -10.4]], [3.4, 'k:hands']]),
          act: [[1.6, 'b', 'bowlArm'], [2.2, 'a', 'push', { touch: false }], [3.4, 'k', 'catch']], cam: { at: [0, 0.8, -6], az: 16, el: 12, dist: 12 } },
        { d: 4.6, c: '击球与跑分：打到空当后，两名击球手交换位置跑1分。|Bat and run: a push into space and the two batters swap ends for one run.', shot: 0.34,
          who: { b: [[0.01, [1.1, 16]], [1.0, [0.7, 9.0], { face: 180 }]], a: [[1.75, [-0.45, -9.0]], [3.9, [-0.7, 8.6], { face: 'move', ease: 'linear' }]], n: [[1.75, [1.6, 8.4]], [3.9, [1.4, -8.8], { face: 'move', ease: 'linear' }]], f: [[2.2, [-9, -1]]] },
          ball: bowlIn(1.0).concat([[3.2, [-8.6, 0.05, -1.4], { h: 0.3 }], [3.6, 'f:hands'], [4.5, 'k:hands', { h: 2 }]]),
          act: [[1.0, 'b', 'bowlArm'], [1.62, 'a', 'batSwing', { reachMove: 0.6 }], [3.6, 'f', 'pickup'], [3.9, 'f', 'throw', { touch: false }]],
          score: [[3.9, sc(143, 138)]], banner: [[3.9, '跑 1 分|One run', '#2f9e44']], cam: { at: [-2.5, 0.6, -3], az: 24, el: 20, dist: 17 } },
        { d: 5.2, c: R.c, slow: 0.5, shot: 0.33,
          who: { a: [[0.01, [-0.45, -9.0], { face: 0 }]], n: [[0.01, [1.6, 8.4], { face: 180 }]], b: [[0.01, [1.1, 16]], [1.0, [0.7, 9.0], { face: 180 }]], f: [[0.01, [-14, 8]], [3.6, [v === 3 ? -12 : -15, v === 3 ? 14 : 10]]] },
          ball: bowlIn(1.0).concat([[1.62 + R.end[0], R.end[1], R.end[2]]]),
          act: [[1.0, 'b', 'bowlArm'], [1.62, 'a', 'batSwing', { reachMove: 0.6 }], [1.62 + R.end[0], 'f', v === 2 ? 'hop' : 'catch', { touch: v !== 2 }], [4.2, 'u', v === 2 ? 'cheer' : 'armUp', { touch: false }]],
          banner: [[3.6, R.b, R.col]], score: [[3.6, R.s]], snd: [[3.6, v === 2 ? 'cheer' : 'whistle']], cam: { follow: 'ball', az: 34, el: 12, dist: 15 } },
        { d: 4.6, c: '犯规示例：投手前脚整个踩过投球线，判 no ball，对方得1分并重投。|Foul: the front foot lands wholly over the crease. No ball: one run and bowl again.', shot: 0.24,
          who: { a: [[0.01, [-0.45, -9.0], { face: 0 }]], f: [[0.01, [-14, 8]]], b: [[0.01, [1.1, 15]], [1.0, [0.7, 8.0], { face: 180 }]] },
          ball: bowlIn(1.0).concat([[3, 'k:hands', {}]]),
          act: [[1.0, 'b', 'bowlArm'], [2.0, 'u', 'armOut', { touch: false }]], ring: [[0.95, [0.8, 7.6], '#ff3b30', 0.45, 3]],
          banner: [[1.4, 'No ball：踩线|No ball', '#d6336c']], snd: [[1.4, 'whistle']], cam: { at: [0.3, 0.7, 8.6], az: 90, el: 14, dist: 7.5 } },
        { d: 4.8, c: '结束：对方十人出局或投球数用完后，总分高的一方胜。|The end: when wickets or overs run out, the higher total wins.', shot: 0.6,
          ball: [[0.01, null]], who: { a: [[2.6, [-1, 0]]], n: [[2.6, [1, 0]]], b: [[2.6, [2.4, -1]]], k: [[2.6, [-2.4, -1], { base: 'ready' }]] },
          act: [[2.9, 'a', 'cheer'], [3.1, 'n', 'cheer']], banner: [[0.6, '红方胜|Red wins', '#1668d6', 4]], snd: [[0.6, 'cheer']], cam: { at: [0, 1, 0], az: 0, el: 12, dist: 10 } }
      ];
    }
  });

  /* ---------- baseball ---------- */
  var HOME = 12, B = 19.39;
  H.sport({
    id: 'baseball', fam: 'ball', region: 'americas', e: '⚾', n: '棒球|Baseball',
    what: '两队9人轮流进攻和防守，用球棒击球后跑过四个垒包得分。|Nine a side take turns to bat and field; hit the ball and run round four bases to score.',
    how: ['投手从投手板把球投向本垒。|The pitcher throws from the mound to home plate.', '打者挥棒，3个好球出局，4个坏球上一垒。|Three strikes and you are out; four balls and you walk.', '击中后跑向一垒、二垒、三垒。|After a hit, run to first, second and third.', '守方接杀或传垒封杀。|The fielders catch or throw to the base.', '回到本垒得1分。|Reaching home scores a run.'],
    rules: ['场上每队9人。|Nine players a side.', '通常9局。|Usually nine innings.', '3人出局换攻守。|Three outs end a half-inning.', '界外球在两好球前算好球。|A foul ball is a strike until two strikes.', '垒间距27.43米，投手距本垒18.44米。|Bases 27.43 m apart; pitching distance 18.44 m.'],
    score: '跑者安全踏回本垒得1分。|A runner touching home safely scores one run.',
    fouls: ['界外球（foul ball）。|Foul ball.', '投手违规动作（balk）。|Balk.', '打者妨碍捕手。|Batter interference.', '跑者离开跑垒线躲触杀。|Leaving the base path to avoid a tag.'],
    field: '内场是边长27.43米的菱形（90英尺）。|The infield is a 27.43 m (90 ft) square.',
    equip: '球棒、手套、棒球、头盔、护具。|Bat, gloves, ball, helmet, catcher’s gear.',
    squad: '投手、捕手、4名内野手、3名外野手。|Pitcher, catcher, four infielders, three outfielders.',
    time: '没有时间限制，约2.5–3小时。|No clock; about 2½–3 hours.',
    hist: '19世纪中期在美国由英国的球棒游戏发展而来。|Developed in the United States in the mid-1800s from English bat-and-ball games.',
    year: 1845, place: ['纽约, 美国|New York, USA', 40.71, -74.0],
    comps: ['美国职棒世界大赛|MLB World Series', '世界棒球经典赛|World Baseball Classic', 'WBSC 12强赛|WBSC Premier12'],
    safety: '打者和跑垒员戴头盔；挥棒前看周围。|Batters and runners wear helmets; check around before swinging.',
    tips: ['两眼盯球。|Keep both eyes on the ball.', '接球用两只手。|Catch with two hands.', '传球迈步向目标。|Step towards your target when you throw.'],
    quiz: [['几个好球三振出局？|How many strikes is a strikeout?', '3|3', '4|4', '2|2', '4个坏球则保送。|Four balls is a walk.'], ['投手距本垒多远？|Pitching distance?', '18.44米|18.44 m', '20.12米|20.12 m', '27.43米|27.43 m', '垒间距是27.43米。|Bases are 27.43 m apart.'], ['怎样得1分？|How do you score a run?', '依次踏垒回到本垒|Round the bases to home', '打到界外|Hit a foul', '接到球|Catch the ball', '要按顺序踏垒。|Bases in order.']],
    calls: [['两好球后打出界外球。|A foul ball with two strikes already.', false, '一般不算第三个好球，继续打。|It does not count as strike three.'], ['外野手在球落地前接住。|An outfielder catches a fly ball before it lands.', false, '打者出局。|The batter is out.'], ['投手做出投球动作后突然停住不投。|The pitcher starts the motion and stops.', true, 'Balk 犯规。|A balk.']],
    body: ['世界棒垒球联合会 WBSC|World Baseball Softball Confederation (WBSC)', 'https://static.wbsc.org/uploads/federations/0/cms/documents/d3d36a7c-4a8a-1cca-adc1-d4edff1efc30.pdf', 'WBSC 2025–2026棒球规则：垒距、投手距离、9人、局数、好球、坏球、界外球。|WBSC Official Rules of Baseball 2025–2026: bases, pitching distance, nine players, innings, strikes, balls, foul balls.', 'MLB 规则网站无法读取，职业赛的细节未对照；历史为一般知识。|The MLB rulebook could not be read, so professional-league details are unchecked; history is general knowledge.'],
    cmp: [9, 27.43, 27.43, false], wiki: ['Baseball', '棒球'], media: 'baseball game',
    ctrlName: '挥棒力量|Swing power', results: ['被传杀|Thrown out', '全垒打|Home run', '界外|Foul'],
    view: { at: [0, 1, 5], dist: 17, az: 24, el: 15 }, top: { at: [0, 0, -6], dist: 70 }, ump: [-9, 2.5, 8], eye: 'a', sound: 'crowd', hitSound: 'clack', shadow: 34,
    ball: { type: 'baseball', scale: 2, trail: 0.07 },
    players: [P('a', 'r', [-0.75, HOME], { face: 90, helmet: '#c92a2a', long: true, eq: { type: 'baseballbat', dir: [-0.2, 0.9, -0.35] }, reach: 0.7 }),
      P('p', 'b', [0, HOME - 18.44], { face: 0, cap: '#1c6dd0', long: true, i: 3 }),
      P('c', 'b', [0.25, HOME + 1.2], { face: 180, base: 'squat', helmet: '#1c6dd0', long: true, eq: { type: 'mitt', hand: 'l' }, i: 1 }),
      P('f1', 'b', [B - 1, HOME - B - 1], { face: 'ball', cap: '#1c6dd0', long: true, eq: { type: 'mitt', hand: 'l' }, i: 5 }),
      P('ss', 'b', [-8, HOME - 28], { face: 'ball', cap: '#1c6dd0', long: true, eq: { type: 'mitt', hand: 'l' }, i: 2 }),
      OFF('u', [-1.6, HOME + 2.3], 150, { shirt: '#343a40', cap: '#111111' })],
    venue: function (K, V) {
      H.outdoor(K, V, { w: 130, l: 150, margin: 2, tex: 'grass', stripes: 8, ppm: 13, draw: function (g) {
        var h = HOME;
        g.poly([[0, h + 4], [B + 6, h - B + 1], [0, h - 2 * B - 7], [-B - 6, h - B + 1]], { fill: '#b9774a', line: false });
        g.poly([[0, h - 3], [B - 3, h - B], [0, h - 2 * B + 3], [-B + 3, h - B]], { fill: '#4f9a3c', line: false });
        g.circle(0, h - 18.44, 2.7, { fill: '#b9774a', line: false }); g.circle(0, h, 4, { fill: '#b9774a', line: false });
        g.line(0, h, 62, h - 62, 0.2); g.line(0, h, -62, h - 62, 0.2);
        [[B, h - B], [0, h - 2 * B], [-B, h - B]].forEach(function (p) { g.poly([[p[0], p[1] - 0.6], [p[0] + 0.6, p[1]], [p[0], p[1] + 0.6], [p[0] - 0.6, p[1]]], { fill: '#fff' }); });
        g.poly([[-0.25, h - 0.25], [0.25, h - 0.25], [0.25, h], [0, h + 0.25], [-0.25, h]], { fill: '#fff' });
        g.box(-0.95, h, 1.2, 1.8, { lw: 0.08 }); g.box(0.95, h, 1.2, 1.8, { lw: 0.08 });
        g.rect(-0.3, h - 18.6, 0.6, 0.16, { fill: '#fff' });
      } }, { sides: '' });
      var pts = []; for (var i = 0; i <= 16; i++) { var a = Math.PI * 1.25 + i / 16 * Math.PI * 0.5; pts.push([Math.cos(a) * 66, 1.4, HOME + Math.sin(a) * 66]); }
      K.tube(pts, 1.4, K.m.matte('#1b4332'), { sides: 6, seg: 64 });
      V.stands({ w: 100, l: 124, rows: 6, sides: 'n', step: 1.1, rise: 0.8 });
      [-1, 1].forEach(function (s) { K.cyl(0.12, 0.12, 9, K.m.gloss('#ffd43b'), [s * 46.7, 4.5, HOME - 46.7]); });
      K.label('投手丘 18.44 米|Mound, 18.44 m', [0, 0.1, HOME - 18.44], { to: 0 }); K.label('一垒|First base', [B, 0.2, HOME - B], { from: 1, to: 1 }); K.label('界外线|Foul line', [20, 0.1, HOME - 20], { from: 3, to: 3 });
    },
    play: function (v) {
      var pitch = function (t) { return [[0.01, 'p:rh'], [t, 'p:rh'], [t + 0.55, [-0.05, 1.0, HOME - 0.1], { h: 0.15 }]]; };
      var R = [
        { c: '力量太小：滚地球被游击手接住传一垒，打者出局。|Too soft: a grounder, thrown to first. Out.', ball: [[2.3, [-6.5, 0.08, HOME - 20], { h: 0.6 }], [2.8, 'ss:hands'], [3.6, 'f1:hands', { h: 1.2 }]], b: '一垒出局|Out at first', col: '#e8590c', s: sc(2, 2) },
        { c: '正中球心：球飞出全垒打墙，全垒打！|Squared up: over the outfield wall. Home run!', ball: [[4.0, [-8, 0.1, HOME - 84], { h: 17 }]], b: '全垒打！|Home run!', col: '#2f9e44', s: sc(3, 2) },
        { c: '太早太猛：球飞到界外线外，只算一个好球。|Too early and too hard: it curls foul. Just a strike.', ball: [[3.4, [-48, 0.1, HOME - 26], { h: 14 }]], b: '界外球|Foul ball', col: '#d9480f', s: sc(2, 2) }][v - 1];
      return [
        { d: 4.6, c: '投球：投手抬腿跨步，把球投进本垒板上方的好球区。|The pitch: the pitcher strides and throws through the strike zone.', shot: 0.33, score: [[0, sc(2, 2)]],
          ball: pitch(1.4).concat([[2.15, 'c:lh', {}]]), act: [[1.4, 'p', 'throw'], [2.2, 'a', 'batSwing', { miss: true, touch: false }], [2.15, 'c', 'push', { touch: false }], [3.0, 'u', 'point', { touch: false }]],
          banner: [[2.3, '好球！|Strike!', '#e8590c']], snd: [[2.15, 'thud'], [2.4, 'whistle']], cam: { at: [0, 1.2, 7], az: 28, el: 12, dist: 14 } },
        { d: 5, c: '击中与跑垒：打出安打后，打者扔下球棒冲向一垒。|A hit: the batter drops the bat and sprints to first base.', shot: 0.4,
          ball: pitch(0.9).concat([[2.9, [6, 0.08, HOME - 36], { h: 4 }], [3.8, [8, 0.08, HOME - 40]]]),
          who: { a: [[1.6, [-0.75, HOME]], [4.8, [B, HOME - B + 0.6], { face: 'move', ease: 'linear' }]], ss: [[3.6, [3, HOME - 37]]] },
          act: [[0.9, 'p', 'throw'], [1.45, 'a', 'batSwing']], banner: [[4.6, '安全上一垒|Safe at first', '#2f9e44']], cam: { follow: 'a', az: 30, el: 18, dist: 17 } },
        { d: 6, c: R.c, slow: 0.6, shot: 0.25,
          who: { a: [[0.01, [-0.75, HOME], { face: 90 }], [1.9, [-0.75, HOME]], [5.8, v === 3 ? [-0.75, HOME] : [B * (v === 1 ? 0.75 : 1), HOME - B * (v === 1 ? 0.75 : 1) + (v === 2 ? 0.6 : 0)], { face: v === 3 ? 90 : 'move' }]], ss: [[0.01, [-8, HOME - 28]], [2.2, [-6.6, HOME - 20.6]]] },
          ball: pitch(0.9).concat(R.ball.map(function (k) { return [1.45 + k[0] - 0.6, k[1], k[2]]; })),
          act: [[0.9, 'p', 'throw'], [1.45, 'a', 'batSwing']].concat(v === 1 ? [[3.65, 'ss', 'pickup'], [4.45, 'ss', 'throw', { touch: false }], [4.45, 'f1', 'catch']] : [[4.6, 'u', v === 2 ? 'cheer' : 'armsOut', { touch: false }]]),
          banner: [[4.4, R.b, R.col]], score: [[4.4, R.s]], snd: [[4.4, v === 2 ? 'cheer' : 'whistle']], cam: { follow: 'ball', az: 20, el: 10, dist: 16 } },
        { d: 4.6, c: '违规示例：投手做了投球动作却停住，判 balk，垒上跑者进一垒。|Balk: the pitcher starts and stops the motion; runners move up a base.', shot: 0.4,
          who: { a: [[0.01, [-0.75, HOME], { face: 90 }]], ss: [[0.01, [-8, HOME - 28]]] }, ball: [[0.01, 'p:rh']],
          act: [[1.6, 'p', 'pose', { p: { twist: -0.6, rh: [-0.45, 1.5, -0.3], lh: [0.25, 1.3, 0.3], lf: [0.14, 0.45, 0.3] }, dur: 2.2, hold: true }], [2.8, 'u', 'armUp', { touch: false }]],
          ring: [[1.6, [0, HOME - 18.44], '#ff3b30', 1.2]], banner: [[2.2, 'Balk 投手违规|Balk', '#d6336c']], snd: [[2.2, 'whistle']], cam: { at: [0, 1.2, HOME - 18], az: 50, el: 10, dist: 9 } },
        { d: 5, c: '结束：九局后得分多的一方胜。|The end: after nine innings, more runs wins.', shot: 0.6,
          ball: [[0.01, null]], who: { a: [[2.6, [0, HOME - 8], { face: 0 }]], p: [[2.6, [3.4, HOME - 11]]], ss: [[2.6, [-3, HOME - 11]]], c: [[2.6, [-1.6, HOME - 8], { base: 'ready' }]] },
          act: [[3.0, 'a', 'cheer'], [3.2, 'c', 'cheer']], banner: [[0.6, '比赛结束：红方胜|Game over: Red wins', '#1668d6', 4]], snd: [[0.6, 'cheer']], cam: { at: [0, 1, HOME - 9], az: 0, el: 12, dist: 11 } }
      ];
    }
  });

  /* ---------- dodgeball ---------- */
  H.sport({
    id: 'dodgeball', fam: 'ball', region: 'americas', e: '🔴', n: '躲避球|Dodgeball',
    what: '两队用软球互掷，被击中的人出局，接住球则对方出局。|Two teams throw soft balls; be hit and you are out, catch it and the thrower is out.',
    how: ['开局时球放在中线，双方冲上去抢。|At the start both teams race to the balls on the centre line.', '拿球后退回，再瞄准对手掷出。|Retreat, then throw at an opponent.', '躲开或用手中球挡开来球。|Dodge, or block with a ball you hold.', '空中接住来球，投掷者出局，本队一人复活。|A clean catch puts the thrower out and brings a team-mate back.', '对方全部出局即胜一局。|Eliminate the whole team to win the set.'],
    rules: ['场上每队6人。|Six active players a side.', '共6个球。|Six balls.', '每局最长3分钟。|Sets last up to three minutes.', '场地18×9米。|The court is 18 × 9 m.', '被球打中且球落到死区才出局。|You are out when the ball that hit you goes dead.'],
    score: '赢一局得2分，打平各1分（按一般知识）。|Usually 2 points for a set won, 1 each for a draw (general knowledge).',
    fouls: ['越过中线。|Crossing the centre line.', '被击中后不下场。|Not leaving when out.', '拖延不掷球。|Stalling with the balls.', '故意瞄头（多数赛事禁止）。|Aiming at the head (banned in many events).'],
    field: '场地18×9米，四周至少1米空地。|Court 18 × 9 m with at least 1 m clear around it.',
    equip: '泡沫球或布面球、护膝、室内鞋。|Foam or cloth balls, knee pads, indoor shoes.',
    squad: '全队6–12人，场上6人。|Squads of 6–12 with six on court.',
    time: '半场20分钟，每局最长3分钟。|20-minute halves; sets up to 3 minutes.',
    hist: '源自学校游戏，20世纪末发展成有联合会和世界赛的运动。|A school-yard game that grew into an organised sport with federations and world events.',
    year: 2012, place: ['吉隆坡, 马来西亚|Kuala Lumpur, Malaysia', 3.14, 101.69],
    comps: ['WDBF 世界锦标赛|WDBF Dodgeball World Championships', 'WDBF 世界杯|WDBF World Cup'],
    safety: '只用软球，不瞄头，场地无障碍物。|Use soft balls, keep off heads, clear the court.',
    tips: ['接低球比接高球容易。|Low balls are easier to catch.', '队友一起掷。|Throw together with team-mates.', '脚步保持移动。|Keep your feet moving.'],
    quiz: [['接住对方的球会怎样？|What does a catch do?', '投掷者出局，队友复活|The thrower is out and a team-mate returns', '自己出局|You are out', '没事|Nothing', '接球很关键。|Catches swing games.'], ['场上每队几人？|Active players a side?', '6|6', '4|4', '11|11', '另有替补。|Plus substitutes.'], ['场地多大？|Court size?', '18×9米|18 × 9 m', '28×15米|28 × 15 m', '40×20米|40 × 20 m', '和排球场一样大。|The same as volleyball.']],
    calls: [['球打中肩膀后落地。|A ball hits a shoulder and drops to the floor.', true, '出局（不是犯规掷球，是被击中）。|That player is out.'], ['球打中人后被队友在落地前接住。|A ball hits a player and a team-mate catches it before it lands.', false, '球没有“死”，一般不出局，投掷者反而出局。|The ball never went dead.'], ['掷球时脚踩过中线进入对方半场。|A thrower steps over the centre line.', true, '越线犯规。|A line violation.']],
    body: ['世界躲避球联合会 WDBF|World Dodgeball Federation (WDBF)', 'https://worlddodgeballfederation.com/wdbf-content/uploads/2026/07/WDBF-Foam-Rules-2026.pdf', 'WDBF 2026泡沫球规则：场地、人数、6个球、局时、击中出局、接球。|WDBF Foam Rules 2026: court, players, six balls, set length, hits and catches.', '记分、爆头处理和历史年份为一般知识；布面球规则不同，未对照。|Scoring, head-shot practice and dates are general knowledge; cloth-ball rules differ and were not checked.'],
    cmp: [6, 18, 9, false], wiki: ['Dodgeball', '躲避球'], media: 'dodgeball tournament',
    ctrlName: '掷球力量|Throw power', results: ['被接住|Caught', '击中出局|Hit: out', '打空|Missed'],
    view: { at: [0, 0.8, 0], dist: 17, az: 52, el: 19 }, top: { dist: 30 }, ump: [-7, 2, 0], eye: 'a', sound: 'crowd', hitSound: 'thud',
    ball: { type: 'dodge', trail: 0.11, scale: 1.3 },
    players: [P('a', 'r', [1.2, 7], {}), P('c', 'r', [-2.6, 6], { i: 1 }), P('d', 'r', [3.2, 5], { i: 2, hairLong: true }), P('x', 'b', [0.6, -5.5], { i: 3 }), P('y', 'b', [-2.8, -6.5], { i: 4, hairLong: true }), P('z', 'b', [3, -7], { i: 5 }), OFF('u', [-5.8, 0], 90)],
    venue: function (K, V) {
      H.indoor(K, V, { w: 9, l: 18, margin: 3, tex: 'wood', color: '#d2a366', marginColor: '#31487a', draw: function (g) { g.box(0, 0, 8.95, 17.95, { lw: 0.06 }); g.line(-4.5, 0, 4.5, 0, 0.1, '#e03131'); [-3, 3].forEach(function (z) { g.line(-4.5, z, 4.5, z, 0.06, '#ffd43b'); }); } });
      var mat = K.m.matte('#c92a2a'); [-3.2, -1.4, 1.6, 3.4].forEach(function (x) { K.ball(0.13, mat, [x, 0.13, 0]); });
      K.label('中线|Centre line', [4.5, 0.05, 0]); K.label('6个球|Six balls', [-1.4, 0.4, 0], { to: 0 });
    },
    play: function (v) {
      var R = [
        { c: '力量太小：对方稳稳接住，投掷者出局！|Too soft: they catch it, and the thrower is out!', ball: [[0.75, 'x:hands', { h: 0.5 }]], b: '接住！投手出局|Caught: thrower out', col: '#e8590c', s: sc(4, 5) },
        { c: '又快又低：打中脚部落地，对手出局。|Fast and low: it clips the legs and drops. Out!', ball: [[0.45, [0.75, 0.55, -5.4]], [1.2, [1.8, 0.13, -4.0], { h: 0.6 }]], b: '击中出局|Hit: out', col: '#2f9e44', s: sc(5, 4) },
        { c: '太用力太高：球从头顶飞过。|Too hard and high: it flies over everyone.', ball: [[0.6, [0.6, 2.7, -7]], [1.1, [0.5, 0.6, -11.5]]], b: '打空|Missed', col: '#d9480f', s: sc(5, 5) }][v - 1];
      return [
        { d: 4.4, c: '开局抢球：哨声一响，双方冲向中线拿球。|The opening rush: at the whistle both teams sprint for the balls.', shot: 0.42, score: [[0, sc(5, 5)]], snd: [[0.3, 'whistle']],
          who: { a: [[1.6, [1.6, 0.7]], [4.0, [1.4, 5.5], { face: 180 }]], c: [[1.6, [-1.4, 0.7]], [4.0, [-2.4, 5], { face: 180 }]], d: [[1.6, [3.4, 0.7]], [4.0, [3, 5.6], { face: 180 }]], x: [[1.7, [-3.1, -0.7]], [4.0, [0.6, -5.5], { face: 0 }]], y: [[1.7, [1, -2]], [4, [-2.8, -6], { face: 0 }]] },
          ball: [[0.01, [1.6, 0.13, 0]], [1.6, [1.6, 0.13, 0]], [2.1, 'a:hands']], act: [[1.65, 'a', 'pickup']] },
        { d: 3.8, c: '进攻：队友假动作吸引注意，持球者找目标。|Attack: a team-mate fakes while the thrower picks a target.', shot: 0.5,
          ball: [[0.01, 'a:hands']], who: { a: [[2.6, [0.8, 3.6]]], c: [[1.6, [-2, 3.4]], [3, [-2.4, 4]]], d: [[2.6, [2.6, 3.6]]], x: [[2.8, [0.6, -5.4]]] },
          act: [[1.6, 'c', 'throw', { touch: false, miss: true }]] },
        { d: 3.8, c: R.c, slow: 0.45, shot: 0.34,
          who: { a: [[0.01, [0.8, 3.6], { face: 180 }]], x: [[0.01, [0.6, -5.4], { face: 0 }]] },
          ball: [[0.9, 'a:rh']].concat(R.ball.map(function (k) { return [0.9 + k[0], k[1], k[2]]; })),
          act: [[0.9, 'a', 'throw'], [1.65, 'x', v === 1 ? 'catch' : 'hop', { touch: v === 1 }], [2.4, 'u', 'point', { touch: false }]],
          banner: [[1.8, R.b, R.col]], score: [[1.8, R.s]], snd: [[1.8, 'whistle']], cam: { at: [0.6, 1, -1.6], az: 72, el: 12, dist: 14 } },
        { d: 4.2, c: '犯规示例：追着掷球踩过了中线。|Foul: following the throw over the centre line.', shot: 0.4,
          ball: [[0.01, 'c:hands'], [1.3, 'c:rh'], [2.2, [-1.4, 1.0, -6.4]]], who: { c: [[1.0, [-1.4, 0.4], { face: 180 }], [1.8, [-1.4, -0.55]]] },
          act: [[1.3, 'c', 'throw'], [2.4, 'u', 'armUp', { touch: false }]], ring: [[1.4, [-1.4, -0.4], '#ff3b30', 0.5]], banner: [[2.0, '越线犯规|Line violation', '#d6336c']], snd: [[2.0, 'whistle']], cam: { at: [-1.4, 0.8, 0], az: 80, el: 14, dist: 7 } },
        { d: 4.4, c: '结束：对方全部出局，本方赢下这一局。|The end: the last opponent is out, and the set is won.', shot: 0.6,
          ball: [[0.01, null]], who: { a: [[2.2, [0.8, 1.8]]], c: [[2.2, [-0.6, 1.9]]], d: [[2.2, [0.2, 3]]], x: [[2.6, [-6, -4], { face: 'move' }]], y: [[2.6, [-6, -5.5], { face: 'move' }]], z: [[2.6, [-6, -7], { face: 'move' }]] },
          act: [[2.7, 'a', 'cheer'], [2.9, 'c', 'cheer'], [3.0, 'd', 'cheer']], banner: [[0.6, '红方胜一局|Red takes the set', '#1668d6', 4]], snd: [[0.6, 'cheer']], cam: { at: [0, 1, 1.5], az: 35, el: 14, dist: 10 } }
      ];
    }
  });
})();
