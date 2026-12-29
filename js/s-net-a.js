/* World Sports 360 — net & wall racket sports: tennis, table tennis, squash, pickleball, padel. */
(function () {
  'use strict';
  var H = window.S360;
  function score(a, b) { return '红 ' + a + ' : ' + b + ' 蓝|Red ' + a + ' : ' + b + ' Blue'; }
  function add(o) { o.ref = o.ref || o.ump; H.item(o); }
  function shake(t, id) { return [t, id, 'pose', { p: { rh: [-0.05, 1.15, 0.6], lean: 0.2 }, dur: 2, hold: true }]; }
  /* arc helpers: ball rising to its highest point, and falling from it */
  function up(a, b) { return { h: Math.abs(a - b) / 4 }; }
  function chair(K, x, seat) {
    var M = K.m, s = x < 0 ? 1 : -1;
    [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].forEach(function (p) { K.rod([x + p[0] * 1.2, 0, p[1] * 1.3], [x + p[0] * 0.75, seat - 0.05, p[1] * 0.9], 0.03, M.metal('#dfe3ea')); });
    for (var y = 0.35; y < seat - 0.2; y += 0.35) K.rod([x + s * 0.34, y, -0.36], [x + s * 0.34, y, 0.36], 0.018, M.metal('#dfe3ea'));
    K.box(0.55, 0.08, 0.55, M.plastic('#1c6dd0'), [x, seat, 0]);
    K.box(0.08, 0.6, 0.55, M.plastic('#1c6dd0'), [x - s * 0.3, seat + 0.34, 0]);
  }
  var RED = '#e03131', BLUE = '#1c6dd0', REF = '#f8f9fa', DARK = '#222b3a';

  /* ================================================= TENNIS ================================================= */
  add({
    id: 'tennis', fam: 'racket', region: 'europe', e: '🎾',
    n: '网球|Tennis',
    what: '用球拍把有弹性的毛毡球打过网，让对手接不到或回球失误。球落地最多弹一次。|Players hit a bouncy felt-covered ball over a net with rackets, trying to make a shot the opponent cannot return. The ball may bounce only once.',
    how: ['掷硬币决定谁先发球、选哪一边。|A coin toss decides who serves first and which end to take.',
      '发球员站在底线后，把球抛起，打进斜对面的发球区，有两次机会。|The server stands behind the baseline, tosses the ball and hits it into the diagonal service box. There are two tries.',
      '接发球的人必须让球先弹一次再打。|The receiver must let the serve bounce once before hitting it.',
      '之后双方来回击球，可以等球弹一次再打，也可以直接凌空打。|After that the players trade shots, either after one bounce or straight out of the air (a volley).',
      '赢4分得一局，赢6局得一盘，先赢两盘（或三盘）的人获胜。|Win 4 points for a game, 6 games for a set, and 2 sets (or 3) for the match.'],
    rules: ['每局计分：15、30、40、局；40平后要连赢2分。|Points in a game are 15, 30, 40, game. At deuce (40–40) you must win two points in a row.',
      '一盘先赢6局并领先2局；6比6时打抢七。|A set goes to the first to win 6 games by 2; at 6–6 a tie-break is played.',
      '抢七先得7分并领先2分。|A tie-break goes to the first to 7 points, winning by 2.',
      '发球擦网后仍落在正确发球区要重发。|A serve that clips the net and still lands in the correct box is a let and is replayed.',
      '球压线算界内。|A ball touching a line is in.',
      '分与分之间最多25秒，换边最多90秒。|At most 25 seconds between points and 90 seconds at a change of ends.'],
    score: '对手接不到、打下网、打出界或双发失误，你就得1分。|You win the point when the opponent misses, nets the ball, hits it out or serves a double fault.',
    fouls: ['脚误：发球击球前脚踩到底线。|Foot fault: touching the baseline before striking the serve.',
      '双误：连续两次发球都失误，丢1分。|Double fault: missing both serves loses the point.',
      '球在比赛中时，身体、衣服或球拍碰到网。|Touching the net with body, clothing or racket while the ball is in play.',
      '球弹了两次才打。|Hitting the ball after it has bounced twice.',
      '球还没过网就伸拍过去打。|Reaching over to hit the ball before it has crossed the net.'],
    field: '长23.77米；单打宽8.23米，双打宽10.97米；网中间高0.914米，网柱处1.07米；发球线离网6.40米。|23.77 m long; 8.23 m wide for singles, 10.97 m for doubles; net 0.914 m in the middle and 1.07 m at the posts; service line 6.40 m from the net.',
    equip: '网球拍、网球、防滑网球鞋。场地有硬地、红土和草地。|Racket, felt-covered balls, non-slip tennis shoes. Courts are hard, clay or grass.',
    squad: '单打每边1人；双打每边2人。|Singles: 1 a side. Doubles: 2 a side.',
    time: '没有时间限制，三盘两胜通常约1.5–2.5小时。|No time limit; a best-of-three match usually lasts about 1.5–2.5 hours.',
    hist: '源自中世纪法国用手掌击球的“掌球”；19世纪70年代在英国变成草地网球，温布尔登在1877年首次举办锦标赛。|Grew from jeu de paume, a medieval French game played with the palm; lawn tennis took shape in England in the 1870s and Wimbledon held its first championship in 1877.',
    year: 1877, place: ['温布尔登, 英国|Wimbledon, England', 51.43, -0.21],
    comps: ['四大满贯：澳网、法网、温网、美网|The four Grand Slams: Australian Open, French Open, Wimbledon, US Open', '奥运会网球|Olympic tennis', '戴维斯杯（男团）与比利·简·金杯（女团）|Davis Cup (men’s teams) and Billie Jean King Cup (women’s teams)'],
    safety: '热身肩膀和手肘；天气热时多喝水；把地上的球捡开，以免踩到扭伤。|Warm up shoulders and elbows, drink plenty in the heat, and clear loose balls so nobody steps on one.',
    tips: ['眼睛一直看着球，直到球碰到拍子。|Watch the ball all the way onto the racket.', '用小碎步调整到球的侧面再挥拍。|Use small steps to get side-on to the ball before you swing.', '从下往上刷球，打出上旋，球才会往下掉。|Brush up the back of the ball: topspin makes it dip into the court.'],
    quiz: [
      ['40比40叫什么？|What is 40–40 called?', ['平分|Deuce', '抢七|Tie-break', '零封|Love game'], 0, '平分后要连赢两分才拿下这一局。|From deuce you need two points in a row to win the game.'],
      ['每一分有几次发球机会？|How many serves do you get for each point?', ['1次|One', '2次|Two', '3次|Three'], 1, '两次都失误就是双误，对手得分。|Missing both is a double fault and the opponent scores.'],
      ['球刚好压在线上算什么？|The ball lands exactly on a line. Is it in?', ['出界|Out', '重打|Replay', '界内|In'], 2, '碰到线就算落在这条线围住的场内。|A ball touching a line counts as in the court that line bounds.']
    ],
    calls: [
      ['发球擦到网带，然后落进正确的发球区。|A serve clips the net tape and lands in the correct service box.', false, '这不算失误，但要重发。|It is not a fault: it is a let and the serve is replayed.'],
      ['球员扣杀后收不住脚，球拍碰到了网，球还在场内弹。|After a smash a player stumbles and the racket touches the net while the ball is still in play.', true, '球在比赛中时碰网要丢分。|Touching the net while the ball is in play loses the point.'],
      ['对手的球弹了一次，球员冲上去在第二次落地前救了回来。|The ball bounces once and a player scoops it back just before it lands again.', false, '第二次落地之前打到都算好球。|Any return before the second bounce is good.']
    ],
    body: { n: '国际网球联合会 ITF|International Tennis Federation (ITF)', url: 'https://www.world.tennis/media/7221/2026-rules-of-tennis-english.pdf',
      ok: 'ITF《2026网球规则》：场地和球网尺寸、局/盘/抢七计分、脚误、重发、碰网丢分、压线算界内、25秒和90秒时限。|ITF 2026 Rules of Tennis: court and net sizes, game/set/tie-break scoring, foot fault, let, net touch, line balls, the 25- and 90-second limits.',
      no: '2027版规则还没有看到；比赛时长和历史按一般知识写。|A 2027 edition was not seen; match length and history are from general knowledge.' },
    cmp: { side: 1, len: 23.77, wid: 8.23, olympic: true },
    wiki: ['Tennis', '网球'], media: 'tennis match',
    ctrl: { n: '挥拍力量|Swing power', min: 1, max: 3, step: 1, val: 2, names: ['太轻|Too soft', '刚好|Just right', '太大|Too hard'] },
    out: function (v) { return [['结果|Result', ['下网|Into the net', '制胜球|Winner', '出底线|Long'][v - 1]], ['落点|Lands', ['自己这边|Own side', '底线内约3米|About 3 m inside the baseline', '底线外|Past the baseline'][v - 1]]]; },
    view: { at: [0, 0.4, 1], dist: 21, az: 28, el: 27 },
    top: { dist: 40, at: [0, 0, 0] },
    ump: [-6.6, 2.9, 0.1], look: [0, 1, -8],
    eye: 'a', sound: 'crowd', hitSound: 'tock',
    ball: { type: 'tennis', trail: 0.05, scale: 2.4 },
    players: [
      { id: 'a', pos: [0.7, 12.2], face: 180, shirt: RED, shorts: '#ffffff', eq: 'tennisR', cap: '#ffffff', n: 1 },
      { id: 'b', pos: [-2.6, -12.4], face: 0, shirt: BLUE, shorts: '#ffffff', eq: { type: 'tennisR', color: '#1c6dd0' }, n: 2, i: 3 },
      { id: 'u', pos: [-7.0, 1.44, 0], face: 90, base: 'sit', shirt: REF, shorts: DARK, long: true, i: 4, noDisc: true },
      { id: 'l', pos: [-6.0, 11.9], face: 90, base: 'stand', shirt: '#2f9e44', shorts: DARK, long: true, cap: '#2f9e44', i: 2, noDisc: true }
    ],
    venue: function (K, V) {
      V.ground({ tex: 'concrete', color: '#7fa88f', size: 120 });
      V.field({ w: 10.97, l: 23.77, margin: 4.4, tex: 'court', color: '#2f6db3', marginColor: '#2f8a63', ppm: 62, draw: function (g) {
        var L = 0.06;
        g.box(0, 0, 10.92, 23.72, { lw: 0.08 });
        [-4.115, 4.115].forEach(function (x) { g.line(x, -11.885, x, 11.885, L); });
        [-6.4, 6.4].forEach(function (z) { g.line(-4.115, z, 4.115, z, L); });
        g.line(0, -6.4, 0, 6.4, L);
        g.line(0, 11.6, 0, 11.88, L); g.line(0, -11.88, 0, -11.6, L);
      } });
      V.net({ w: 12.8, h: 1.07, sag: 0.156, bottom: 0.02, mesh: 0.07 });
      K.box(0.05, 0.914, 0.02, '#ffffff', [0, 0.457, 0], { r: 0 });
      V.stands({ w: 21, l: 37, rows: 7, sides: 'nw' });
      K.box(20, 0.9, 0.12, '#1d5c46', [0, 0.45, -17.6]);
      chair(K, -7.0, 1.85);
      K.box(1.5, 0.08, 0.4, K.m.wood('#c99a66'), [-7.0, 0.45, 2.4]); K.box(1.5, 0.08, 0.4, K.m.wood('#c99a66'), [-7.0, 0.45, -2.4]);
      [2.4, -2.4].forEach(function (z) { [-0.6, 0.6].forEach(function (x) { K.box(0.06, 0.42, 0.34, '#dfe3ea', [-7 + x, 0.21, z]); }); });
      K.label('发球区|Service box', [-2.1, 0.05, -3.4], { to: 0 });
      K.label('球网 0.914 米|Net 0.914 m', [1.4, 1.1, 0], { to: 2 });
      K.label('底线|Baseline', [-2.4, 0.05, 11.9], { from: 3, to: 3 });
      K.label('单打边线|Singles side line', [4.1, 0.05, 6.5], { from: 1, to: 2 });
    },
    play: function (v) {
      var fl = v === 1 ? [[1.15, [1.0, 0.72, 0.07], {}], [1.6, [1.05, 0.05, 0.55], { ease: 'in' }]]
        : v === 2 ? [[1.4, [3.3, 0.05, -8.9], { h: 0.55 }], [2.3, [4.2, 0.9, -13.4], { h: 0.55 }], [2.7, [4.5, 0.05, -15.2], { ease: 'in' }]]
          : [[1.35, [2.9, 0.05, -13.3], { h: 0.6 }], [2.2, [3.5, 0.6, -17.0], { h: 0.4 }]];
      var res = [
        { c: '力量太轻：球撞在网上，掉回自己这边，蓝方得分。|Too soft: the ball hits the net and drops back. Point to Blue.', b: '下网|Net', col: '#e8590c', s: '红 30 : 40 蓝|Red 30 : 40 Blue', g: [1.05, 0.5] },
        { c: '进场正手：球又深又斜，落在底线里面，蓝方追不到，红方得分！|Forehand winner: deep, angled and inside the baseline. Blue cannot reach it. Point to Red!', b: '制胜球！|Winner!', col: '#2f9e44', s: '红 40 : 30 蓝|Red 40 : 30 Blue', g: [3.3, -8.9] },
        { c: '力量太大：球飞过底线才落地，出界，蓝方得分。|Too hard: the ball lands beyond the baseline. Out: point to Blue.', b: '出界|Out', col: '#d9480f', s: '红 30 : 40 蓝|Red 30 : 40 Blue', g: [2.9, -13.3] }
      ][v - 1];
      return [
        { d: 5, shot: 0.44, c: '发球：红方站在底线后，把球抛高，在最高点打进斜对面的发球区。|Serve: from behind the baseline Red tosses the ball up and hits it at full reach into the diagonal service box.',
          score: [[0, '红 15 : 30 蓝|Red 15 : 30 Blue']],
          ball: [[0.01, 'a:lh'], [1.3, 'a:lh'], [2.2, [0.92, 2.78, 11.72], { h: 0.75 }], [2.9, [-2.7, 0.05, -5.6], { h: 0.3 }], [3.6, [-3.6, 1.0, -11.6], { h: 0.4 }], [4.95, [2.2, 0.05, 8.4], { h: 1.3 }]],
          who: { a: [[2.9, [0.7, 12.0]], [4.6, [1.4, 12.0]]], b: [[2.7, [-2.6, -12.3]], [4.9, [-1.2, -12.6]]] },
          act: [[2.2, 'a', 'tennisServe'], [3.6, 'b', 'forehand']],
          mark: [{ pts: [[0.7, 11.8], [-2.7, -5.6]], color: '#ffffff' }],
          cam: { at: [0, 1.0, 5], az: 24, el: 17, dist: 17 }, close: { follow: 'a', az: 80, el: 8, dist: 6 } },
        { d: 4.2, shot: 0.145, c: '对打：双方在底线来回抽球。红方打得很深，蓝方回了一个浅球，红方上前。|Rally: both drive from the back. Red’s deep shot forces a short reply, so Red moves up the court.',
          ball: [[0.6, [2.9, 0.85, 11.1], { h: 0.5 }], [1.6, [-2.4, 0.05, -8.6], { h: 1.3 }], [2.2, [-2.9, 0.85, -11.1], { h: 0.55 }], [3.7, [0.6, 0.05, 4.9], { h: 1.9 }], [4.2, [0.72, 1.2, 5.9], { h: 0.2 }]],
          who: { a: [[0.55, [1.9, 11.75]], [1.2, [1.7, 11.4]], [4.1, [-0.1, 7.6]]], b: [[2.1, [-1.9, -11.75]], [4.1, [-1.2, -12.0]]] },
          act: [[0.6, 'a', 'forehand'], [2.2, 'b', 'forehand']],
          cam: { at: [0.3, 0.8, 5], az: 24, el: 19, dist: 17 } },
        { d: 4.8, c: res.c, slow: 0.45, shot: 0.15,
          ball: [[0.72, [0.85, 1.05, 6.7], { h: 0.18 }]].concat(fl.map(function (k) { return [k[0], k[1], k[2]]; })),
          who: { a: [[0.65, [-0.15, 7.3]], [2.4, [0, 5.0]]], b: [[0.9, [-0.6, -12.0]], [2.0, [1.6, -12.4]]] },
          act: [[0.72, 'a', 'forehand'], [1.95, 'b', v === 2 ? 'lunge' : 'cheer', { touch: false }], [3.1, v === 2 ? 'a' : 'b', 'cheer'], [2.6, 'u', v === 2 ? 'pointDown' : v === 3 ? 'armsOut' : 'point']],
          ring: [[v === 1 ? 1.5 : 1.35, res.g, res.col, 0.5]],
          banner: [[1.8, res.b, res.col]], score: [[1.8, res.s]], snd: v === 2 ? [[1.9, 'cheer']] : [],
          cam: { at: [0.8, 0.8, 1.5], az: 24, el: 20, dist: 17 }, close: { follow: 'a', az: 105, el: 8, dist: 5.4 } },
        { d: 4.8, shot: 0.46, c: '犯规示例“脚误”：击球前前脚踩到了底线，这一发无效。再失误一次就是双误，丢1分。|Foul: foot fault. The front foot touches the baseline before the hit, so the serve does not count. Miss the next one too and it is a double fault.',
          ball: [[0.01, 'a:lh'], [1.3, 'a:lh'], [2.2, [0.92, 2.78, 11.5], { h: 0.75 }], [2.95, [-2.3, 0.05, -5.4], { h: 0.3 }], [3.8, [-3.0, 0.6, -12], { h: 0.5 }]],
          who: { a: [[0.01, [0.7, 12.3]], [1.5, [0.7, 12.3]], [2.1, [0.7, 11.95]]], b: [[0.01, [-2.6, -12.4]]], l: [[0.01, [-3.4, 12.1]]] },
          act: [[2.2, 'a', 'tennisServe'], [3.2, 'l', 'armUp']],
          ring: [[1.9, [0.8, 0.04, 11.86], '#ff3b30', 0.32]],
          banner: [[2.6, '脚误|Foot fault', '#d6336c']], snd: [[2.6, 'beep']],
          cam: { at: [0.2, 1.05, 11.8], az: 62, el: 7, dist: 6.4 } },
        { d: 5.5, shot: 0.85, c: '结束：红方以6比4、6比3赢下两盘，比赛结束。双方到网前握手，再向裁判致谢。|The end: Red wins two sets, 6–4 and 6–3. The players shake hands at the net and thank the umpire.',
          ball: [[0.01, null]],
          who: { a: [[0.01, [0.9, 5.2]], [3.2, [0.15, 0.68]]], b: [[0.01, [-0.6, -5.6]], [3.2, [0.0, -0.68]]], l: [[0.01, [-6.0, 11.9]]] },
          act: [[0.9, 'a', 'cheer'], [4.1, 'a', 'pose', shake(0)[3]], [4.1, 'b', 'pose', shake(0)[3]]],
          score: [[0, '红 6-4, 6-3 胜|Red wins 6-4, 6-3']], banner: [[0.4, '比赛结束：红方胜|Game, set and match: Red', '#1668d6', 4]], snd: [[0.3, 'cheer']],
          cam: { at: [-0.6, 1.0, 0.4], az: 58, el: 12, dist: 9.5 } }
      ];
    }
  });

  /* ============================================== TABLE TENNIS ============================================== */
  add({
    id: 'table-tennis', fam: 'racket', region: 'europe', e: '🏓',
    n: '乒乓球|Table tennis',
    what: '在一张桌子上，用小球拍把很轻的塑料球打过矮网，球要弹在对方桌面上。|A fast game on a table: players hit a light plastic ball over a low net with small bats so that it bounces on the opponent’s side.',
    how: ['猜球或掷硬币决定谁先发球。|Guessing which hand holds the ball, or a toss, decides who serves first.',
      '发球时球放在张开的手掌上，向上抛至少16厘米，再打。|To serve, rest the ball on an open palm, throw it up at least 16 cm, then hit it.',
      '发球要先弹自己这边，再过网弹到对方桌面。|The serve bounces first on your own side, then over the net on the other side.',
      '之后每次回球都直接打到对方桌面上，不能让球在自己这边弹两次。|After that, every return goes straight to the other side; never let the ball bounce twice on yours.',
      '每发2分换对方发球，先得11分的人赢一局。|The serve changes every 2 points and the first to 11 wins the game.'],
    rules: ['一局11分；10平后要领先2分。|A game is 11 points; from 10–10 you must lead by 2.',
      '一场打单数局，例如五局三胜或七局四胜。|A match is the best of an odd number of games, such as five or seven.',
      '发球时球必须在底线后面、高过桌面，并且不能遮挡。|During the serve the ball must stay behind the end line, above the table and in plain sight.',
      '发球擦网后落到对方桌面要重发。|A serve that touches the net and is otherwise good is a let.',
      '双打时两名队友必须轮流击球。|In doubles, partners must take turns hitting the ball.',
      '一局打满10分钟还没结束，可启用“轮换发球法”。|If a game lasts 10 minutes, the expedite system can begin.'],
    score: '对方没接到、下网、没打到桌面或犯规，你得1分。|You score 1 point when the opponent misses, nets the ball, misses the table or breaks a rule.',
    fouls: ['不拿球拍的手碰到桌面。|The free hand touches the playing surface.',
      '身体或球拍移动了球台，或碰到球网。|Moving the table or touching the net.',
      '发球抛得不够高，或用身体挡住球。|A serve thrown too low or hidden by the body.',
      '球在自己这边弹两次。|The ball bounces twice on your side.',
      '故意连击两次。|Deliberately hitting the ball twice in a row.'],
    field: '球台长2.74米、宽1.525米、高76厘米；网高15.25厘米。|Table 2.74 m long, 1.525 m wide and 76 cm high; net 15.25 cm high.',
    equip: '木底板加胶皮的球拍、40毫米塑料球、球台和网。|A wooden bat with rubber on it, a 40 mm plastic ball, a table and net.',
    squad: '单打每边1人；双打每边2人；团体赛轮流出场。|Singles: 1 a side. Doubles: 2 a side. Team matches are a series of these.',
    time: '没有总时间限制，一场约20–50分钟。|No overall time limit; a match lasts about 20–50 minutes.',
    hist: '19世纪80年代起源于英国，人们下雨天在餐桌上打“室内网球”。1926年成立国际乒联，后来在中国成为“国球”。|Began in England in the 1880s as indoor tennis on a dining table. The international federation was founded in 1926, and it later became China’s national ball game.',
    year: 1880, place: ['伦敦, 英国|London, England', 51.51, -0.13],
    comps: ['奥运会（1988年起）|Olympic Games (since 1988)', '世界乒乓球锦标赛|World Table Tennis Championships', '乒乓球世界杯|Table Tennis World Cup', 'WTT 世界乒联系列赛|WTT Series'],
    safety: '球台四周留出空位；穿防滑鞋；踩破的球马上收起来。|Leave clear space around the table, wear non-slip shoes and pick up broken balls at once.',
    tips: ['膝盖微弯，重心放在前脚掌。|Bend your knees and stay on the balls of your feet.', '小动作击球，打完马上回到准备姿势。|Use a short swing and return to ready straight away.', '看对手球拍的方向，判断球怎么转。|Watch the opponent’s bat to read the spin.'],
    quiz: [
      ['发球至少要抛多高？|How high must the serve be thrown?', ['5厘米|5 cm', '16厘米|16 cm', '1米|1 m'], 1, '至少16厘米，而且要接近垂直。|At least 16 cm, and nearly straight up.'],
      ['发球先弹在哪里？|Where does a serve bounce first?', ['自己这边|Your own side', '对方那边|The other side', '网上|On the net'], 0, '先自己这边，再到对方那边。|Your own side first, then the opponent’s.'],
      ['一局先到几分赢？|How many points win a game?', ['11分|11', '15分|15', '21分|21'], 0, '10平后要领先2分。|From 10–10 you need a two-point lead.']
    ],
    calls: [
      ['回合中，球擦到球台边缘后弹开。|In a rally the ball clips the top edge of the table and flies off.', false, '桌面的上边缘算桌面，好球。|The top edge is part of the playing surface: good ball.'],
      ['球员扑球时，空着的手撑了一下桌面。|Lunging for a ball, a player puts the free hand down on the table.', true, '不持拍的手碰到桌面，对方得分。|The free hand may not touch the playing surface: point to the other side.'],
      ['发球时球员用手臂挡住球，对手看不见。|The server’s arm hides the ball from the receiver.', true, '发球必须让对手看得见球。|The ball must be visible to the receiver during the serve.']
    ],
    body: { n: '国际乒乓球联合会 ITTF|International Table Tennis Federation (ITTF)', url: 'https://www.tabletennisengland.co.uk/content/uploads/2026/07/Laws-of-Table-Tennis-2026-27.pdf',
      ok: '英格兰乒协刊登的2026–27《乒乓球规则》：球台、网和球的尺寸、16厘米抛球、不可遮挡、11分制、每2分换发、轮换发球法、手碰桌面丢分。|Laws of Table Tennis 2026–27 published by Table Tennis England: table, net and ball sizes, 16 cm toss, hidden serve, 11 points, serve changes every 2 points, expedite system, free-hand touch.',
      no: '没有直接打开ITTF官网的手册；比赛时长和历史按一般知识写。|The handbook on ITTF’s own site was not opened; match length and history are from general knowledge.' },
    cmp: { side: 1, len: 2.74, wid: 1.525, olympic: true },
    wiki: ['Table tennis', '乒乓球'], media: 'table tennis match',
    ctrl: { n: '扣杀力量|Smash power', min: 1, max: 3, step: 1, val: 2, names: ['太轻|Too soft', '刚好|Just right', '太大|Too hard'] },
    out: function (v) { return [['结果|Result', ['下网|Into the net', '得分|Point', '没碰到桌面|Misses the table'][v - 1]], ['球先碰到|First touches', ['球网|The net', '对方桌面|The other side of the table', '地板|The floor'][v - 1]]]; },
    view: { at: [0, 0.85, 0.1], dist: 5.6, az: 42, el: 20 },
    top: { dist: 8.5, at: [0, 0.7, 0] },
    ump: [-2.5, 1.45, 0], look: [0, 0.9, -1.5],
    eye: 'a', sound: 'crowd', hitSound: 'tock',
    ball: { type: 'tabletennis', trail: 0.018, scale: 1.7 },
    players: [
      { id: 'a', pos: [0.05, 2.2], face: 180, shirt: RED, shorts: '#1d2b45', eq: 'ttbat', n: 1 },
      { id: 'b', pos: [0.1, -2.2], face: 0, shirt: BLUE, shorts: '#111827', eq: { type: 'ttbat', color: '#1b1d22' }, n: 2, i: 3 },
      { id: 'u', pos: [-2.95, 0.12, 0], face: 90, base: 'sit', shirt: '#343a40', shorts: DARK, long: true, i: 4, noDisc: true }
    ],
    venue: function (K, V) {
      var M = K.m;
      V.ground({ tex: 'wood', color: '#b98a58', size: 60 });
      V.field({ w: 7, l: 14, margin: 0.3, tex: 'mat', color: '#b5323c', marginColor: '#8f2530' });
      /* the table */
      K.box(1.525, 0.03, 2.74, M.gloss('#1d58b0'), [0, 0.745, 0], { r: 0 });
      K.box(1.42, 0.06, 2.6, M.plastic('#20242c'), [0, 0.70, 0], { r: 0 });
      [[-0.7525, 0, 0.02, 2.74], [0.7525, 0, 0.02, 2.74], [0, -1.36, 1.525, 0.02], [0, 1.36, 1.525, 0.02], [0, 0, 0.005, 2.74]].forEach(function (l) { K.box(l[2], 0.003, l[3], '#ffffff', [l[0], 0.7612, l[1]], { r: 0, cast: false }); });
      [-1, 1].forEach(function (s) { [-0.6, 0.6].forEach(function (x) { K.rod([x, 0.03, s * 0.95], [x, 0.69, s * 0.85], 0.025, M.metal('#3b4252')); K.ball(0.035, M.rubber(), [x, 0.035, s * 0.95]); }); K.rod([-0.6, 0.35, s * 0.9], [0.6, 0.35, s * 0.9], 0.02, M.metal('#3b4252')); });
      /* net: 15.25 cm high, sticking out 15.25 cm each side */
      V.netPlane(1.83, 0.14, 0.018, [0, 0.834, 0], null, 'rgba(25,32,45,.85)');
      K.box(1.83, 0.014, 0.006, '#ffffff', [0, 0.906, 0], { r: 0 });
      [-1, 1].forEach(function (s) { K.rod([s * 0.915, 0.72, 0], [s * 0.915, 0.915, 0], 0.01, M.black()); K.box(0.18, 0.03, 0.06, M.black(), [s * 0.84, 0.715, 0]); });
      /* barriers round the playing area */
      for (var i = 0; i < 5; i++) K.box(1.36, 0.72, 0.04, '#24508f', [-2.8 + i * 1.4, 0.36, -7]);
      for (var j = 0; j < 10; j++) K.box(0.04, 0.72, 1.36, '#24508f', [-3.5, 0.36, -6.3 + j * 1.4]);
      K.box(0.5, 0.5, 0.5, M.plastic('#495057'), [-3.0, 0.29, 0]);
      K.box(0.45, 0.7, 0.8, M.plastic('#e9ecef'), [-2.35, 0.35, 0]);
      V.hall({ w: 24, l: 28, h: 8 });
      V.stands({ w: 9, l: 15, rows: 4, sides: 'nw' });
      K.label('网高 15.25 厘米|Net 15.25 cm', [0.95, 1.0, 0], { to: 2 });
      K.label('球台高 76 厘米|Table 76 cm high', [0.76, 0.5, 0.9], { to: 1 });
      K.label('底线|End line', [-0.45, 0.8, 1.37], { to: 0 });
      K.label('裁判|Umpire', [-2.95, 1.75, 0], { from: 3 });
    },
    play: function (v) {
      var fl = v === 1 ? [[1.15, [0.2, 0.86, 0.04], {}], [1.45, [0.24, 0.8, 0.2], { ease: 'in' }], [1.8, [0.3, 0.8, 0.42], { h: 0.04 }]]
        : v === 2 ? [[1.25, [-0.5, 0.79, -1.05], {}], [1.75, [-1.25, 0.95, -3.1], { h: 0.18 }], [2.2, [-1.7, 0.05, -4.4], { ease: 'in' }]]
          : [[1.5, [-0.55, 0.05, -4.3], { h: 0.12 }], [2.0, [-0.7, 0.3, -5.6], { h: 0.2 }]];
      var res = [
        { c: '力量太轻、角度太低：球撞网，蓝方得分。|Too soft and too low: the ball hits the net. Point to Blue.', b: '下网|Net', col: '#e8590c', s: score(9, 9), g: [0.22, 0.86, 0.05] },
        { c: '蓝方回球太高，红方上前扣杀，球弹在桌面后飞走，红方得分！|Blue’s return sits up. Red smashes it, it hits the table and flies past. Point to Red!', b: '得分！|Point!', col: '#2f9e44', s: score(10, 8), g: [-0.5, 0.78, -1.05] },
        { c: '力量太大：球没碰到桌面就飞出去，蓝方得分。|Too hard: the ball flies off without touching the table. Point to Blue.', b: '没上台|Missed the table', col: '#d9480f', s: score(9, 9), g: [-0.55, 0.05, -4.3] }
      ][v - 1];
      return [
        { d: 4.4, shot: 0.36, c: '发球：球放在手掌上，向上抛至少16厘米再打。球先弹自己这边，再过网。|Serve: rest the ball on the palm and throw it up at least 16 cm. It bounces on your side first, then over the net.',
          score: [[0, score(9, 8)]],
          ball: [[0.01, 'a:lh'], [1.0, 'a:lh'], [1.75, [0.42, 1.0, 1.62], { h: 0.4 }], [2.0, [0.25, 0.79, 0.95]], [2.45, [-0.3, 0.79, -0.85], { h: 0.13 }], [2.85, [-0.45, 1.0, -1.7], { h: 0.05 }], [3.5, [0.35, 0.79, 0.85], { h: 0.2 }], [3.95, [0.6, 1.0, 1.72], { h: 0.06 }], [4.4, [-0.05, 1.1, 0.1], { h: 0.02 }]],
          who: { a: [[2.6, [0.0, 2.3]], [3.7, [-0.15, 2.2]]], b: [[2.6, [0.3, -2.15]]] },
          act: [[1.75, 'a', 'serve'], [2.85, 'b', 'push'], [3.95, 'a', 'forehand', { dur: 0.6 }]] },
        { d: 4.6, shot: 0.255, c: '对攻：双方拉上旋球，球又快又转。每次回球都要弹在对方桌面上。|Rally: both players drive with topspin. Every return must bounce on the other side of the table.',
          ball: [[0.3, [-0.35, 0.79, -0.8], { h: 0.05 }], [0.65, [-0.55, 1.0, -1.7], { h: 0.06 }], [0.98, [0.3, 0.79, 0.8], { h: 0.14 }], [1.2, [0.55, 1.0, 1.72], { h: 0.05 }], [1.62, [-0.35, 0.79, -0.85], { h: 0.14 }], [1.95, [-0.55, 1.0, -1.75], { h: 0.06 }], [2.4, [0.3, 0.79, 0.85], { h: 0.14 }], [2.7, [0.55, 1.0, 1.75], { h: 0.05 }], [3.15, [-0.4, 0.79, -1.1], { h: 0.14 }], [3.5, [-0.6, 0.9, -1.95], { h: 0.05 }], [4.55, [0.15, 0.79, 0.55], { h: 0.75 }]],
          who: { a: [[1.0, [-0.2, 2.2]], [4.4, [-0.2, 2.0]]], b: [[0.5, [0.2, -2.2]], [3.3, [0.15, -2.45]]] },
          act: [[0.65, 'b', 'forehand', { dur: 0.6 }], [1.2, 'a', 'forehand', { dur: 0.6 }], [1.95, 'b', 'forehand', { dur: 0.6 }], [2.7, 'a', 'forehand', { dur: 0.6 }], [3.5, 'b', 'push']] },
        { d: 4.4, c: res.c, slow: 0.45, shot: 0.2,
          ball: [[0.9, [0.45, 1.35, 1.45], { h: 0.28 }]].concat(fl),
          who: { a: [[0.8, [-0.25, 1.95]], [2.4, [0, 2.3]]], b: [[0.9, [0.1, -2.6]], [1.6, [v === 2 ? -0.5 : 0.1, -2.9]]] },
          act: [[0.9, 'a', 'forehand'], [1.6, 'b', v === 2 ? 'backhand' : 'cheer', { touch: false }], [2.7, v === 2 ? 'a' : 'b', 'cheer'], [2.2, 'u', 'point']],
          ring: [[v === 1 ? 1.1 : v === 2 ? 1.22 : 1.5, res.g, res.col, 0.18]],
          banner: [[1.8, res.b, res.col]], score: [[1.8, res.s]], snd: v === 2 ? [[1.9, 'cheer']] : [],
          close: { follow: 'a', az: 78, el: 8, dist: 3.6 } },
        { d: 4.6, shot: 0.44, c: '犯规示例：蓝方救网前短球时，空着的手撑在桌面上，红方得1分。|Foul: reaching for a short ball, Blue leans the free hand on the table. Point to Red.',
          ball: [[0.01, [0.4, 1.0, 1.6]], [0.9, [-0.25, 0.79, -0.35], { h: 0.25 }], [1.4, [-0.32, 0.92, -0.75], { h: 0.04 }], [2.0, [0.1, 0.79, 0.6], { h: 0.1 }], [2.5, [0.3, 0.95, 1.6], { h: 0.05 }]],
          who: { a: [[0.01, [-0.3, 2.15]]], b: [[0.01, [0.1, -2.2]], [1.2, [0.25, -1.68]], [3.4, [0.2, -1.8]]] },
          act: [[0.05, 'a', 'push'], [1.7, 'b', 'pose', { p: { y: 0.84, lean: 0.75, head: -0.4, rh: [-0.5, 1.02, 0.72], lh: [0.18, 0.84, 0.5], rf: [-0.2, 0, 0.12], lf: [0.2, 0, -0.35] }, dur: 2.4 }], [3.2, 'u', 'armUp']],
          ring: [[1.4, [0.42, 0.78, -1.17], '#ff3b30', 0.14]],
          banner: [[2.3, '犯规：手碰桌面|Fault: free hand on the table', '#d6336c']], score: [[2.3, score(v === 2 ? 11 : 10, v === 2 ? 8 : 9)]], snd: [[2.3, 'beep']],
          cam: { at: [0.1, 0.95, -0.9], az: 118, el: 13, dist: 3.9 } },
        { d: 5.2, shot: 0.8, c: '结束：红方拿下第四局，局数4比1获胜。双方握手，再向裁判致意。|The end: Red wins the match by 4 games to 1. The players shake hands and greet the umpire.',
          ball: [[0.01, null]],
          who: { a: [[0.01, [0.1, 2.2]], [1.8, [1.25, 1.7]], [3.0, [1.35, 0.62]]], b: [[0.01, [-0.1, -2.2]], [1.8, [1.35, -1.7]], [3.0, [1.4, -0.62]]] },
          act: [[0.8, 'a', 'cheer'], [3.9, 'a', 'pose', shake(0)[3]], [3.9, 'b', 'pose', shake(0)[3]]],
          score: [[0, '局数 红 4 : 1 蓝|Games Red 4 : 1 Blue']], banner: [[0.4, '比赛结束：红方胜|Match over: Red wins', '#1668d6', 4]], snd: [[0.3, 'cheer']],
          cam: { at: [0.7, 0.95, 0], az: 55, el: 14, dist: 5.4 } }
      ];
    }
  });

  /* ================================================= SQUASH ================================================= */
  add({
    id: 'squash', fam: 'racket', region: 'europe', e: '🟡',
    n: '壁球|Squash',
    what: '两个人在四面有墙的房间里，轮流把小橡胶球打向前墙，让对手在球弹两次之前打不到。|Two players share a four-walled court and take turns hitting a small rubber ball against the front wall, so the other cannot reach it before its second bounce.',
    how: ['转球拍决定谁先发球；一只脚踩在发球格里。|Spin a racket to see who serves; one foot must be inside the service box.',
      '发球直接打前墙，要高过发球线、低于上界线，再弹到对面后场。|Serve straight to the front wall, above the service line and below the out line, so it rebounds into the opposite back quarter.',
      '双方轮流击球，球可以碰侧墙和后墙，但最后一定要碰到前墙。|Take turns to hit. The ball may touch side and back walls, but it must reach the front wall.',
      '球落地弹第二次之前就要打回去。|Return the ball before it bounces twice.',
      '打完马上回到中间的“T”位，也要给对手让路。|After each shot go back to the “T” in the middle, and give your opponent room.'],
    rules: ['每回合都得分，一局11分；10平后要领先2分。|Every rally scores. A game is 11 points; from 10–10 you must win by 2.',
      '通常五局三胜，也可三局两胜。|Matches are normally best of five games, or best of three.',
      '发球时至少一只脚在发球格里着地，不能碰格线。|At least one foot must be on the floor inside the service box, not touching its lines.',
      '球碰到上界线或以上算出界；碰到下面的“铁皮”算失误。|A ball on or above the out line is out; hitting the “tin” at the bottom is down.',
      '对手挡住你时可以喊“Let”，由裁判判重打、得分或不给。|If your opponent is in the way, ask for a “let”; the referee decides on a replay, a stroke or no let.',
      '局间休息最多2分钟。|At most 2 minutes between games.'],
    score: '对手没在第二次落地前打回前墙，你得1分，并由你发下一球。|You score 1 point when the opponent fails to return the ball to the front wall before its second bounce, and you serve next.',
    fouls: ['打到铁皮或出界线。|Hitting the tin or the out line.',
      '挡住对手的路或对手向前墙的击球路线。|Blocking the opponent’s way to the ball or their shot to the front wall.',
      '发球时脚不在发球格里。|Serving without a foot in the service box.',
      '球弹两次才打，或球碰到自己身体。|Hitting after two bounces, or being hit by your own shot.'],
    field: '单打场长9.75米、宽6.4米；前墙上界线4.57米，发球线1.78米，铁皮约0.48米高，后墙线2.13米。|Singles court 9.75 m long and 6.4 m wide; front-wall out line 4.57 m, service line 1.78 m, tin about 0.48 m, back-wall line 2.13 m.',
    equip: '长柄轻球拍、小橡胶球（球上的点表示快慢）、护目镜、不留痕球鞋。|A light long-handled racket, a small rubber ball (dots show its speed), protective eyewear and non-marking shoes.',
    squad: '单打1对1；也有较大场地的双打。|Singles: 1 against 1. Doubles is played on a wider court.',
    time: '没有时间限制，一场约30–60分钟。|No time limit; a match lasts about 30–60 minutes.',
    hist: '约1830年代起源于英国哈罗公学，学生发现漏气的“拉克茨”球撞墙会变软，打法更多。2028年洛杉矶奥运会首次列入。|Began at Harrow School in England around the 1830s, when pupils found that a punctured rackets ball “squashed” on the wall. It joins the Olympics for the first time at Los Angeles 2028.',
    year: 1830, place: ['哈罗, 英国|Harrow, England', 51.57, -0.34],
    comps: ['世界壁球锦标赛|World Squash Championships', '英国公开赛|British Open', '奥运会（2028年首次）|Olympic Games (first in 2028)', '亚运会与英联邦运动会|Asian Games and Commonwealth Games'],
    safety: '戴护目镜；和对手保持距离；挥拍会打到人就停下来，喊“Let”。|Wear eye protection, keep your distance, and if your swing might hit someone, stop and ask for a let.',
    tips: ['每次打完都回到T位。|Return to the T after every shot.', '尽量把球贴着侧墙打。|Keep the ball tight along the side wall.', '先把球打热，冷球弹不起来。|Warm the ball up first: a cold ball hardly bounces.'],
    quiz: [
      ['每次击球，球一定要碰到哪里？|What must every shot reach?', ['后墙|The back wall', '前墙|The front wall', '天花板|The ceiling'], 1, '可以先碰侧墙，但最后要到前墙。|It may hit a side wall first, but it must get to the front wall.'],
      ['前墙最下面那条会响的板叫什么？|What is the strip at the bottom of the front wall called?', ['铁皮|The tin', 'T位|The T', '网|The net'], 0, '打到铁皮就丢分。|Hitting the tin loses the rally.'],
      ['打完球最好站在哪里？|Where should you go after your shot?', ['角落|A corner', '场外|Outside', 'T位|The T'], 2, 'T位离每个角落都近。|The T is close to every corner.']
    ],
    calls: [
      ['球先碰侧墙，再碰前墙，落在场内。|The ball hits the side wall first, then the front wall, and stays in.', false, '这叫“boast”，是合法的打法。|That is a “boast”, a legal shot.'],
      ['球员打完站在原地，正好挡在对手和前墙中间。|After hitting, a player stays put, right between the opponent’s ball and the front wall.', true, '挡住直接击向前墙的路线，裁判会判对方得分（stroke）。|Blocking the direct shot to the front wall gives the opponent a stroke, a point.'],
      ['对手有点挡路，但球员其实根本追不到那个球。|The opponent is slightly in the way, but the player could never have reached the ball.', false, '追不到就不给重打，判“No let”。|If you could not have reached it, the answer is “no let”.']
    ],
    body: { n: '世界壁球联合会 WSF|World Squash Federation (WSF)', url: 'https://squash.nl/media/ot0ezdzh/250901_world-squash-rules-of-singles-squash-2025.pdf',
      ok: 'WSF《单打壁球规则》2025年9月1日版：11分制、10平领先2分、五局或三局、发球脚的位置、干扰（let/stroke/no let）、局间2分钟、护目镜建议。|WSF Rules of Singles Squash, 1 September 2025: 11-point games, two-point lead at 10-all, best of 5 or 3, foot in the box, interference (let/stroke/no let), 2 minutes between games, eyewear advice.',
      no: '规则书里没有场地尺寸，尺寸取自澳大利亚西澳州政府的场地指南；铁皮高度按一般知识。|The rulebook does not give court sizes: these are from the Western Australian government’s sports dimensions guide, and the tin height is general knowledge.' },
    cmp: { side: 1, len: 9.75, wid: 6.4, olympic: true },
    wiki: ['Squash (sport)', '壁球'], media: 'squash court match',
    ctrl: { n: '击球高度|Shot height', min: 1, max: 3, step: 1, val: 2, names: ['太低|Too low', '刚好|Just right', '太高|Too high'] },
    out: function (v) { return [['结果|Result', ['打到铁皮|Hits the tin', '死角得分|Dies in the corner', '出界|Out'][v - 1]], ['碰墙高度|Wall height', ['低于 0.48 米|Below 0.48 m', '约 0.6 米|About 0.6 m', '高过 4.57 米|Above 4.57 m'][v - 1]]]; },
    view: { at: [0, 1.5, -0.3], dist: 12.6, az: 32, el: 22 },
    top: { dist: 16.5, at: [0, 0, 0] },
    ump: [0.6, 2.6, 6.4], look: [0, 1.5, -4.8],
    eye: 'a', sound: 'crowd', hitSound: 'tock',
    ball: { type: 'squash', trail: 0.035, scale: 3 },
    players: [
      { id: 'a', pos: [2.2, 1.35], face: 180, shirt: RED, shorts: '#ffffff', eq: { type: 'squashR', color: '#e8b21e' }, goggles: '#20242c', n: 1 },
      { id: 'b', pos: [-1.9, 2.9], face: 180, shirt: BLUE, shorts: '#111827', eq: 'squashR', goggles: '#f1f3f5', n: 2, i: 3 },
      { id: 'u', pos: [-0.8, 0.35, 6.6], face: 180, base: 'sit', shirt: '#343a40', shorts: DARK, long: true, i: 4, noDisc: true }
    ],
    venue: function (K, V) {
      var M = K.m, R = '#d8352a', i;
      V.ground({ tex: 'carpet', color: '#6d7a8c', size: 60 });
      V.field({ w: 6.4, l: 9.75, margin: 0.05, tex: 'wood', color: '#dcb27a', draw: function (g) {
        var L = 0.05;
        g.line(-3.2, 0.59, 3.2, 0.59, L, R); g.line(0, 0.59, 0, 4.875, L, R);
        g.line(-1.6, 0.59, -1.6, 2.19, L, R); g.line(-3.2, 2.19, -1.6, 2.19, L, R);
        g.line(1.6, 0.59, 1.6, 2.19, L, R); g.line(3.2, 2.19, 1.6, 2.19, L, R);
      } });
      /* front wall, tin and lines */
      K.box(6.5, 5.5, 0.12, M.matte('#f3f1ea'), [0, 2.75, -4.96], { r: 0 });
      K.box(6.4, 0.43, 0.03, M.metal('#aab4c2'), [0, 0.215, -4.88], { r: 0 });
      K.box(6.4, 0.05, 0.04, R, [0, 0.455, -4.875], { r: 0 });
      K.box(6.4, 0.05, 0.02, R, [0, 1.805, -4.885], { r: 0 });
      K.box(6.4, 0.05, 0.02, R, [0, 4.595, -4.885], { r: 0 });
      /* glass side and back walls with the sloping out line */
      [-3.22, 3.22].forEach(function (x) {
        K.extrude([[-4.875, 0], [4.875, 0], [4.875, 4.62], [-4.875, 2.18]], 0.02, M.glass('#d5ecff', 0.13), [x, 0, 0], { ry: Math.PI / 2, bevel: 0 });
        K.rod([x, 4.595, -4.875], [x, 2.155, 4.875], 0.028, M.plastic(R));
        for (i = -3; i <= 3; i++) K.rod([x, 0, i * 1.6], [x, 3.38 - i * 0.4, i * 1.6], 0.012, M.metal('#c4ccd6'));
      });
      K.box(6.4, 2.13, 0.02, M.glass('#d5ecff', 0.13), [0, 1.065, 4.9], { r: 0 });
      K.rod([-3.2, 2.155, 4.9], [3.2, 2.155, 4.9], 0.028, M.plastic(R));
      [-0.45, 0.45].forEach(function (x) { K.rod([x, 0, 4.9], [x, 2.13, 4.9], 0.012, M.metal('#c4ccd6')); });
      K.box(0.5, 0.75, 0.5, M.plastic('#495057'), [-0.8, 0.4, 6.7]);
      V.stands({ w: 9.5, l: 10, rows: 4, sides: 'w' });
      K.label('上界线 4.57 米|Out line 4.57 m', [-1.4, 4.62, -4.8]);
      K.label('发球线 1.78 米|Service line 1.78 m', [-1.6, 1.85, -4.8], { to: 1 });
      K.label('铁皮|Tin', [2.6, 0.25, -4.75], { from: 1 });
      K.label('发球格|Service box', [2.4, 0.05, 2.0], { to: 0 });
      K.label('T 位|The T', [0, 0.05, 0.59], { from: 1, to: 2 });
    },
    play: function (v) {
      var fl = v === 1 ? [[1.3, [0.95, 0.28, -4.8], {}], [1.65, [0.95, 0.06, -4.2], { ease: 'in' }]]
        : v === 2 ? [[1.35, [1.9, 0.62, -4.8], { h: 0.05 }], [1.7, [3.1, 0.06, -4.1], {}], [2.5, [2.8, 0.06, -3.4], { ease: 'out' }]]
          : [[1.55, [1.2, 5.0, -4.8], {}], [2.5, [0.9, 0.06, -1.6], { ease: 'in' }]];
      var res = [
        { c: '打得太低：球撞到下面的铁皮，“当”的一声，蓝方得分。|Too low: the ball clangs into the tin. Point to Blue.', b: '打到铁皮|Tin: down', col: '#e8590c', s: score(9, 9), g: [0.95, 0.3, -4.75] },
        { c: '刚好高过铁皮：球碰前墙后落进死角，几乎不弹，红方得分！|Just above the tin: it hits the front wall and dies in the corner. Point to Red!', b: '死角得分！|Winner!', col: '#2f9e44', s: score(10, 8), g: [3.0, -4.05] },
        { c: '打得太高：球碰到4.57米界线以上，出界，蓝方得分。|Too high: the ball hits above the 4.57 m line. Out: point to Blue.', b: '出界|Out', col: '#d9480f', s: score(9, 9), g: [1.2, 5.0, -4.75] }
      ][v - 1];
      return [
        { d: 4.8, shot: 0.335, c: '发球：红方一只脚踩在发球格里，把球打到前墙发球线上方，再弹向对面后场。|Serve: with one foot in the service box Red hits the front wall above the service line, and the ball flies to the opposite back corner.',
          score: [[0, score(9, 8)]],
          ball: [[0.01, 'a:lh'], [1.0, 'a:lh'], [1.6, [2.62, 1.0, 0.55], { h: 0.3 }], [2.3, [0.6, 3.0, -4.8], { h: 0.2 }], [3.4, [-2.75, 1.05, 2.5], { h: 0.5 }], [4.3, [-2.6, 2.3, -4.8], { h: 0.2 }], [4.8, [-2.6, 1.2, -1.6], {}]],
          who: { a: [[1.9, [2.2, 1.35]], [3.4, [0.1, 0.9]]], b: [[2.6, [-1.9, 2.9]], [3.2, [-2.1, 3.05]], [4.8, [-1.5, 3.6]]] },
          act: [[1.6, 'a', 'serve'], [3.4, 'b', 'backhand', { still: true }]],
          mark: [{ pts: [[2.6, 1.0, 0.5], [0.6, 3.0, -4.75]], color: '#ffffff' }] },
        { d: 4.8, shot: 0.23, c: '对打：两人轮流击球，尽量把球贴墙打到后角，打完马上回到T位。|Rally: they take turns, playing the ball deep and close to the wall, then going back to the T.',
          ball: [[0.5, [-2.6, 0.06, 1.3], {}], [1.1, [-2.7, 0.9, 2.8], { h: 0.25 }], [2.0, [0.2, 2.6, -4.8], { h: 0.2 }], [3.0, [2.3, 0.06, 0.8], { h: 0.35 }], [3.45, [2.55, 0.8, 2.0], { h: 0.2 }], [4.4, [0.9, 1.1, -4.8], { h: 0.3 }], [4.8, [0.75, 0.06, -3.3], {}]],
          who: { a: [[0.4, [-1.2, 1.4]], [1.05, [-2.05, 3.35]], [3.2, [0.0, 0.9]]], b: [[0.7, [0.4, 3.3]], [1.6, [0.6, 2.4]], [3.4, [1.6, 2.6]], [4.7, [1.7, 1.2]]] },
          act: [[1.1, 'a', 'backhand', { still: true }], [3.45, 'b', 'forehand']] },
        { d: 4.6, c: res.c, slow: 0.45, shot: 0.185,
          ball: [[0.85, [0.65, 0.6, -2.1], { h: 0.12 }]].concat(fl),
          who: { a: [[0.75, [-0.35, -1.5]], [2.6, [-0.3, 0.2]]], b: [[0.9, [1.6, 0.6]], [2.0, [1.7, v === 2 ? -2.2 : -0.6]]] },
          act: [[0.85, 'a', 'forehand'], [2.0, 'b', v === 2 ? 'lunge' : 'cheer', { touch: false }], [3.1, v === 2 ? 'a' : 'b', 'cheer'], [2.6, 'u', 'point']],
          ring: [[v === 1 ? 1.25 : v === 2 ? 1.7 : 1.5, res.g, res.col, 0.3]],
          banner: [[1.9, res.b, res.col]], score: [[1.9, res.s]], snd: [[1.3, v === 1 ? 'clack' : 'bounce']].concat(v === 2 ? [[2, 'cheer']] : []),
          close: { follow: 'a', az: 62, el: 9, dist: 4.8 } },
        { d: 4.8, shot: 0.42, c: '犯规示例“干扰”：蓝方正要击球，红方却站在球和前墙中间。蓝方停拍，裁判判蓝方得分（stroke）。|Foul: interference. Blue is ready to hit but Red stands between the ball and the front wall. Blue stops, and the referee awards a stroke: point to Blue.',
          ball: [[0.01, [1.1, 1.7, -4.8]], [0.9, [0.75, 0.06, -1.3], { h: 0.1 }], [1.5, [0.5, 0.95, 0.75], { h: 0.12 }], [2.1, [0.35, 0.06, 2.5], { ease: 'in' }], [3.0, [0.2, 0.06, 3.9], { h: 0.3 }]],
          who: { a: [[0.01, [0.3, -0.9]], [1.2, [0.0, -0.35], { face: 0 }]], b: [[0.01, [-0.5, 2.6]], [1.2, [-0.45, 1.5]]] },
          act: [[2.0, 'b', 'pose', { p: { twist: -0.8, lean: 0.15, rh: [-0.6, 1.25, -0.3], lh: [0.2, 1.2, 0.4] }, dur: 2.6 }], [2.6, 'a', 'pose', { p: { rh: [-0.35, 1.35, 0.3], lh: [0.35, 1.35, 0.3], lean: -0.05 }, dur: 2 }], [3.3, 'u', 'armUp']],
          mark: [{ pts: [[0.45, 0.6], [-1.3, -4.7]], color: '#ff3b30' }],
          ring: [[1.4, [0.0, -0.35], '#ff3b30', 0.45]],
          banner: [[2.6, '干扰：蓝方得分|Interference: stroke to Blue', '#d6336c']], score: [[2.6, score(v === 2 ? 10 : 9, v === 2 ? 9 : 10)]], snd: [[2.6, 'beep']],
          cam: { at: [0.1, 1.0, 0], az: 48, el: 18, dist: 7 } },
        { d: 5, shot: 0.8, c: '结束：红方以3局比1局获胜，两人在场中握手。|The end: Red wins by 3 games to 1 and the players shake hands on court.',
          ball: [[0.01, null]],
          who: { a: [[0.01, [0.9, 1.6]], [2.4, [0.62, 0.6]], [2.6, null, { face: 'b' }]], b: [[0.01, [-1.7, -0.4], { face: 'a' }], [2.4, [-0.55, 0.6]]] },
          act: [[0.8, 'a', 'cheer'], [3.5, 'a', 'pose', shake(0)[3]], [3.5, 'b', 'pose', shake(0)[3]]],
          score: [[0, '局数 红 3 : 1 蓝|Games Red 3 : 1 Blue']], banner: [[0.4, '比赛结束：红方胜|Match over: Red wins', '#1668d6', 4]], snd: [[0.3, 'cheer']],
          cam: { at: [0, 1.1, 0.3], az: 36, el: 14, dist: 7.5 } }
      ];
    }
  });

  /* =============================================== PICKLEBALL =============================================== */
  add({
    id: 'pickleball', fam: 'racket', region: 'americas', e: '🥒',
    n: '匹克球|Pickleball',
    what: '用实心板拍打带孔的塑料球，场地和羽毛球双打差不多大，网前有一块“厨房区”不能凌空打。|Players use solid paddles to hit a plastic ball with holes on a badminton-sized court. Near the net is the “kitchen”, where you may not volley.',
    how: ['从右边开始，在底线后用下手把球发到斜对面。|Start on the right and serve underhand from behind the baseline to the diagonal court.',
      '发球要弹一次，回球也要弹一次，这叫“两次弹跳规则”。|The serve must bounce once and so must the return: the two-bounce rule.',
      '之后可以凌空打，但脚不能在厨房区里。|After that you may volley, but not with your feet in the kitchen.',
      '双方都想走到厨房线前，用轻轻的小球等机会。|Both teams try to get up to the kitchen line and play soft “dinks” until a chance comes.',
      '球太高了就用力打下去得分。|When a ball comes too high, put it away.'],
    rules: ['传统计分：只有发球方能得分，先到11分并领先2分获胜。|Standard scoring: only the serving side can score; first to 11, winning by 2.',
      '厨房区从网向后7英尺（2.13米），线也算在区内。|The kitchen (non-volley zone) reaches 7 ft (2.13 m) from the net, and its lines count as part of it.',
      '凌空击球后，被惯性带进厨房区也算犯规。|If momentum carries you into the kitchen after a volley, it is still a fault.',
      '发球击球时，球不能高过腰，拍子要向上挥，拍头不能高过手腕。|On the serve the ball may be no higher than the waist, the paddle moves upward and its head stays below the wrist.',
      '也可以“落地发球”：让球自然掉下弹起再打。|You may also use a drop serve: let the ball fall, bounce, then hit it.',
      '双打时，同队两人都发完球才换对方发（每局开始时例外）。|In doubles both partners serve before the ball goes to the other side (except at the start of a game).'],
    score: '发球方赢下回合得1分；接发球方赢了只换来发球权。有些比赛用每球得分制。|The serving side scores 1 point for winning a rally; if the receivers win it, they only gain the serve. Some events use rally scoring.',
    fouls: ['在厨房区里或踩线时凌空击球。|Volleying while in the kitchen or on its line.',
      '发球或第一次回球没等弹一次就打。|Hitting the serve or the first return before it bounces.',
      '球出界、下网或弹两次。|The ball goes out, into the net, or bounces twice.',
      '球还在比赛中时碰到网。|Touching the net while the ball is live.'],
    field: '场地长13.41米、宽6.10米；网两边高0.91米，中间0.86米；厨房区深2.13米。|Court 13.41 m long and 6.10 m wide; net 0.91 m at the sides and 0.86 m in the middle; kitchen 2.13 m deep.',
    equip: '实心板拍、带孔塑料球、球鞋。|A solid paddle, a plastic ball with holes, court shoes.',
    squad: '多数是双打，每边2人；也有单打。|Usually doubles, 2 a side; singles is also played.',
    time: '一局约15–25分钟，通常三局两胜。|A game takes about 15–25 minutes; matches are usually best of three.',
    hist: '1965年夏天，美国华盛顿州班布里奇岛的几个家庭用手边的旧器材，为孩子发明了这个后院游戏。近年在马来西亚也很流行。|Invented in the summer of 1965 on Bainbridge Island, Washington, by families who used whatever gear they had to amuse their children. It has recently become very popular in Malaysia too.',
    year: 1965, place: ['班布里奇岛, 美国|Bainbridge Island, USA', 47.65, -122.54],
    comps: ['美国匹克球全国锦标赛|USA Pickleball National Championships', '职业巡回赛（美国）|Professional tours (USA)', '匹克球世界杯|Pickleball World Cup'],
    safety: '不要一边后退一边追高球，容易往后摔；转身再跑。小心地上的球。|Do not run backwards for a lob, because falls are common: turn and run. Watch for loose balls.',
    tips: ['先练在厨房线前打轻球。|Practise soft dinks at the kitchen line first.', '和队友肩并肩一起前进后退。|Move up and back side by side with your partner.', '球低就轻打，球高才用力。|Low ball: play it softly. High ball: attack it.'],
    quiz: [
      ['网前不能凌空打的区域叫什么？|What is the no-volley area called?', ['客厅|Living room', '厨房|Kitchen', '花园|Garden'], 1, '正式名称是“非截击区”。|Its official name is the non-volley zone.'],
      ['发球过来时，接球的人要怎样？|What must the receiver do with a serve?', ['直接凌空打|Volley it', '让它弹一次|Let it bounce once', '让它弹两次|Let it bounce twice'], 1, '发球和第一次回球都要弹一次。|Both the serve and the first return must bounce.'],
      ['传统计分中谁能得分？|Under standard scoring, who can score?', ['只有发球方|Only the serving side', '只有接球方|Only the receivers', '裁判|The referee'], 0, '接球方赢了回合只得到发球权。|Receivers who win a rally only gain the serve.']
    ],
    calls: [
      ['球在厨房区里弹了一次，球员走进去把球打回。|The ball bounces in the kitchen and a player steps in to hit it.', false, '球先弹地了，就可以进厨房区打。|Once the ball has bounced you may enter the kitchen and hit it.'],
      ['球员在线外凌空扣杀，但收不住脚踩进厨房区。|A player volleys from outside but cannot stop and steps into the kitchen.', true, '惯性带进厨房区也算犯规。|Being carried in by momentum is still a fault.'],
      ['发球擦到网，过去后落在正确的接球区。|A serve touches the net and lands in the correct court.', false, '算好球，继续打，不用重发。|It is live: play on, with no replay.']
    ],
    body: { n: '美国匹克球协会 USA Pickleball|USA Pickleball', url: 'https://usapickleball.org/wp-content/uploads/usa-pickleball-official-rulebook-2027.pdf',
      ok: 'USA Pickleball《2027官方规则》（2027年起使用）：场地、球网和厨房区尺寸、两次弹跳、发球要求、惯性犯规、11分领先2分、发球方得分、擦网发球有效。|USA Pickleball 2027 Official Rulebook (for 2027): court, net and kitchen sizes, two-bounce rule, serve requirements, momentum fault, 11 win by 2, side-out scoring, net-cord serves are live.',
      no: '其他国家的比赛可能用自己的规则或每球得分制；历史和比赛名单按一般知识写。|Events elsewhere may use their own rules or rally scoring; history and event list are from general knowledge.' },
    cmp: { side: 2, len: 13.41, wid: 6.1, olympic: false },
    wiki: ['Pickleball', '匹克球'], media: 'pickleball doubles',
    ctrl: { n: '击球力量|Shot power', min: 1, max: 3, step: 1, val: 2, names: ['太轻|Too soft', '刚好|Just right', '太大|Too hard'] },
    out: function (v) { return [['结果|Result', ['下网|Into the net', '得分|Point', '出底线|Long'][v - 1]], ['下一球|Next serve', ['蓝方|Blue', '红方继续|Red again', '蓝方|Blue'][v - 1]]]; },
    view: { at: [0, 0.5, 0.6], dist: 13.6, az: 30, el: 25 },
    top: { dist: 22, at: [0, 0, 0] },
    ump: [-3.9, 1.9, 0.1], look: [0, 1, -4],
    eye: 'a', sound: 'crowd', hitSound: 'tock',
    ball: { type: 'pickle', trail: 0.045, scale: 1.8 },
    players: [
      { id: 'a', pos: [1.4, 7.0], face: 180, shirt: RED, shorts: '#ffffff', eq: { type: 'pickleP', color: '#f08c00' }, cap: '#ffffff', n: 1 },
      { id: 'a2', pos: [-1.4, 6.6], face: 180, shirt: RED, skirt: '#ffffff', shorts: '#ffffff', eq: { type: 'pickleP', color: '#f08c00' }, hairLong: true, n: 2, i: 1 },
      { id: 'b', pos: [-1.3, -7.0], face: 0, shirt: BLUE, shorts: '#111827', eq: 'pickleP', n: 1, i: 3 },
      { id: 'b2', pos: [1.5, -2.7], face: 0, shirt: BLUE, skirt: '#111827', shorts: '#111827', eq: 'pickleP', hairLong: true, n: 2, i: 4 },
      { id: 'u', pos: [-4.0, 0.0], face: 90, base: 'stand', shirt: REF, shorts: DARK, long: true, cap: '#343a40', i: 2, noDisc: true }
    ],
    venue: function (K, V) {
      V.ground({ tex: 'asphalt', color: '#8d99a8', size: 90 });
      V.field({ w: 6.1, l: 13.41, margin: 2.6, tex: 'court', color: '#2c6fb0', marginColor: '#2f7d5a', draw: function (g) {
        var L = 0.05;
        g.box(0, 0, 6.1, 4.26, { fill: '#d9803f', line: false });
        g.box(0, 0, 6.05, 13.36, { lw: L });
        [-2.13, 2.13].forEach(function (z) { g.line(-3.05, z, 3.05, z, L); });
        g.line(0, -6.7, 0, -2.13, L); g.line(0, 2.13, 0, 6.7, L);
      } });
      V.net({ w: 6.7, h: 0.914, sag: 0.05, bottom: 0.05, mesh: 0.05 });
      /* low fence and benches like a community court */
      V.netPlane(14, 2.4, 0.12, [0, 1.2, -9.6], null, 'rgba(40,60,70,.55)');
      V.netPlane(19, 2.4, 0.12, [-6.2, 1.2, 0], [0, Math.PI / 2, 0], 'rgba(40,60,70,.55)');
      for (var i = 0; i < 6; i++) K.rod([-7 + i * 2.8, 0, -9.6], [-7 + i * 2.8, 2.45, -9.6], 0.035, K.m.metal('#3b5a50'));
      for (var j = 0; j < 7; j++) K.rod([-6.2, 0, -9.3 + j * 3.1], [-6.2, 2.45, -9.3 + j * 3.1], 0.035, K.m.metal('#3b5a50'));
      [-4, 4].forEach(function (z) { K.box(0.4, 0.07, 1.8, K.m.wood('#c99a66'), [-5.4, 0.45, z]); [-0.7, 0.7].forEach(function (d) { K.box(0.34, 0.42, 0.06, '#495057', [-5.4, 0.21, z + d]); }); });
      V.stands({ w: 14, l: 21, rows: 3, sides: 'nw' });
      K.label('厨房区 2.13 米|Kitchen 2.13 m', [-1.9, 0.05, 1.1]);
      K.label('球网 0.91 米|Net 0.91 m', [3.35, 1.0, 0], { to: 1 });
      K.label('底线|Baseline', [0, 0.05, 6.7], { to: 0 });
    },
    play: function (v) {
      var fl = v === 1 ? [[1.55, [1.15, 0.66, 0.06], {}], [1.95, [1.2, 0.06, 0.5], { ease: 'in' }]]
        : v === 2 ? [[1.75, [-0.1, 0.06, -4.4], {}], [2.4, [-0.6, 0.7, -8.2], { h: 0.4 }], [2.8, [-0.8, 0.06, -9.2], { ease: 'in' }]]
          : [[1.95, [-0.3, 0.06, -8.3], { h: 0.25 }], [2.4, [-0.4, 0.4, -9.4], { h: 0.2 }]];
      var res = [
        { c: '力量太轻：球撞网，红方失误，换蓝方发球。|Too soft: into the net. Red loses the rally and the serve goes over.', b: '下网|Net', col: '#e8590c', s: score(9, 8), g: [1.2, 0.5] },
        { c: '球弹高了！红方站在厨房线外凌空把球打到两人中间，得1分！|A high ball! From outside the kitchen Red volleys it down between the two opponents: 1 point!', b: '得分！|Point!', col: '#2f9e44', s: score(10, 8), g: [-0.1, -4.4] },
        { c: '力量太大：球飞出底线，换蓝方发球。|Too hard: the ball flies long. The serve goes over to Blue.', b: '出界|Out', col: '#d9480f', s: score(9, 8), g: [-0.3, -8.3] }
      ][v - 1];
      return [
        { d: 4.8, shot: 0.335, c: '发球：在底线后用下手击球，球不高过腰，发到斜对面。球要先弹一次才能回。|Serve: underhand, from behind the baseline, no higher than the waist, to the diagonal court. It must bounce before the return.',
          score: [[0, score(9, 8)]],
          ball: [[0.01, 'a:lh'], [1.1, 'a:lh'], [1.6, [1.78, 0.75, 6.3]], [2.7, [-1.7, 0.06, -4.6], { h: 1.2 }], [3.2, [-2.1, 0.75, -6.3], { h: 0.4 }], [4.7, [-0.8, 0.06, 4.6], { h: 1.5 }]],
          who: { b: [[3.0, [-1.3, -6.8]], [4.8, [-1.2, -4.6]]], a2: [[4.6, [-1.5, 6.5]]] },
          act: [[1.6, 'a', 'serve'], [3.2, 'b', 'forehand']],
          mark: [{ pts: [[1.7, 6.2], [-1.7, -4.6]], color: '#ffffff' }] },
        { d: 4.8, shot: 0.53, c: '第三拍轻轻落进厨房区，红方趁机走到网前。双方在厨房线后打“小球”等机会。|The third shot drops softly into the kitchen while Red walks up. Both teams “dink” from behind the kitchen line.',
          ball: [[0.6, [-0.65, 0.7, 6.0], { h: 0.4 }], [1.9, [0.8, 0.06, -1.5], { h: 1.4 }], [2.4, [0.65, 0.5, -2.25], { h: 0.12 }], [3.4, [1.0, 0.06, 1.35], { h: 0.7 }], [3.85, [1.15, 0.5, 2.1], { h: 0.12 }], [4.75, [0.7, 0.06, -1.5], { h: 0.65 }]],
          who: { a: [[0.6, [1.4, 6.6]], [2.9, [0.55, 2.75]]], a2: [[0.55, [-1.45, 6.5]], [3.0, [-1.4, 2.65]]], b: [[1.6, [-1.3, -2.75]]], b2: [[2.2, [1.4, -2.8]]] },
          act: [[0.6, 'a2', 'forehand'], [2.4, 'b2', 'push'], [3.85, 'a', 'push']],
          cam: { at: [0, 0.6, 0.6], az: 34, el: 20, dist: 11 } },
        { d: 4.8, c: res.c, slow: 0.45, shot: 0.27,
          ball: [[0.4, [0.6, 0.5, -2.3], { h: 0.12 }], [1.3, [1.25, 1.45, 2.05], { h: 0.55 }]].concat(fl),
          who: { a: [[1.2, [0.45, 2.65]]], a2: [[1.0, [-1.4, 2.65]]], b: [[1.9, [-1.3, -3.0]]], b2: [[1.9, [1.3, -3.2]]] },
          act: [[0.4, 'b2', 'push'], [1.3, 'a', 'forehand'], [1.9, 'b', v === 2 ? 'lunge' : 'cheer', { touch: false }], [3.0, v === 2 ? 'a' : 'b2', 'cheer'], [3.0, v === 2 ? 'a2' : 'b', 'cheer'], [2.8, 'u', 'point']],
          ring: [[v === 1 ? 1.7 : 1.75, res.g, res.col, 0.35]],
          banner: [[2.2, res.b, res.col]], score: [[2.2, res.s]], snd: v === 2 ? [[2.2, 'cheer']] : [],
          cam: { at: [0.1, 0.7, 0.2], az: 34, el: 18, dist: 10.5 }, close: { follow: 'a', az: 72, el: 8, dist: 4.4 } },
        { d: 4.6, shot: 0.35, c: '犯规示例“踩进厨房”：红方2号凌空击球时，脚已经踩在厨房区里，犯规，红方失去这一回合。|Foul: a kitchen violation. Red’s No. 2 volleys with a foot in the kitchen. Fault: Red loses the rally.',
          ball: [[0.01, [-0.9, 0.6, -2.4]], [1.6, [-0.85, 1.15, 1.2], { h: 0.6 }], [2.5, [-1.2, 0.06, -4.6], { h: 0.15 }]],
          who: { a: [[0.01, [1.3, 2.7]]], a2: [[0.01, [-1.5, 3.1]], [0.7, [-1.5, 2.9]], [1.55, [-1.68, 1.65]]], b: [[0.01, [-0.2, -2.9]]], b2: [[0.01, [1.4, -2.9]]] },
          act: [[0.1, 'b', 'push', { touch: false }], [1.6, 'a2', 'forehand'], [2.8, 'u', 'armUp']],
          ring: [[1.4, [-1.68, 1.55], '#ff3b30', 0.42]],
          banner: [[2.1, '犯规：在厨房区凌空打|Fault: volley in the kitchen', '#d6336c']], snd: [[2.1, 'whistle']],
          cam: { at: [-0.9, 0.8, 1.2], az: 42, el: 16, dist: 6 } },
        { d: 5.2, shot: 0.8, c: '结束：红方以11比8拿下这一局。四个人到网前碰拍，说声“好球”。|The end: Red wins the game 11–8. All four meet at the net and tap paddles.',
          ball: [[0.01, null]],
          who: { a: [[0.01, [1.1, 2.9]], [2.6, [0.6, 0.72]]], a2: [[0.01, [-1.3, 2.9]], [2.6, [-0.6, 0.72]]], b: [[0.01, [-1.2, -3.2]], [2.6, [-0.6, -0.72]]], b2: [[0.01, [1.2, -3.0]], [2.6, [0.6, -0.72]]] },
          act: [[0.8, 'a', 'cheer'], [0.95, 'a2', 'cheer']].concat(['a', 'a2', 'b', 'b2'].map(function (id) { return [3.7, id, 'pose', { p: { rh: [-0.02, 1.12, 0.42], lean: 0.12 }, dur: 2, hold: true }]; })),
          score: [[0, score(11, 8)]], banner: [[0.4, '比赛结束：红方胜|Game over: Red wins', '#1668d6', 4]], snd: [[0.3, 'cheer']],
          cam: { at: [0, 0.95, 0], az: 50, el: 14, dist: 7.2 } }
      ];
    }
  });

  /* ================================================== PADEL ================================================== */
  add({
    id: 'padel', fam: 'racket', region: 'americas', e: '🟦',
    n: '板式网球|Padel',
    what: '四个人在玻璃墙和铁丝网围起来的小场里打双打。球落地后可以碰墙，再打回去。|Doubles in a small court closed in by glass walls and mesh. After it bounces, the ball may rebound off the walls and still be played.',
    how: ['四人双打；发球员站在发球线后，先让球落地弹一下。|It is played in doubles. The server stands behind the service line and lets the ball bounce.',
      '用下手、在腰部或以下击球，发到斜对面。|Hit it underarm, at or below the waist, to the diagonal box.',
      '回球要先落在对方地面，之后可以碰玻璃墙。|A return must land on the opponents’ floor first; after that it may hit the glass.',
      '球碰了自己后面的墙弹回来，也可以再打。|You can let the ball rebound off the glass behind you and then hit it.',
      '抢到网前，用截击和高压球得分。|Move to the net and win points with volleys and overheads.'],
    rules: ['计分像网球：15、30、40；一盘6局，6比6打抢七。|Scoring is like tennis: 15, 30, 40; sets to 6 games, with a tie-break at 6–6.',
      '平分时有三种办法：占先、“星点”（第三次平分后一球决胜）或“金球”。|At deuce there are three options: advantage, “star point” (one deciding point at the third deuce) or “golden point”.',
      '发球有两次机会，击球点不能高过腰。|You get two serves, and contact may not be above the waist.',
      '球不能没落地就直接打到对方的墙或铁网。|The ball may not hit the opponents’ wall or mesh before touching their floor.',
      '球弹地后飞出场外，条件允许时可以跑出去救。|If the ball bounces and flies out of the court, players may run out to save it where the court allows.'],
    score: '球在对方场内弹两次、对方打下网，或球直接打墙，你得分。|You win the point when the ball bounces twice on the other side, the opponents hit the net, or they hit your wall directly.',
    fouls: ['发球击球点高过腰。|Hitting the serve above the waist.',
      '身体、球拍或衣服碰网。|Touching the net with body, racket or clothing.',
      '球没落地就直接打到对方的玻璃或铁网。|Hitting the opponents’ glass or mesh on the full.',
      '球弹两次，或同队两人都打到球。|Letting it bounce twice, or both partners hitting it.',
      '球拍的安全绳没有套在手腕上。|Playing without the safety cord round the wrist.'],
    field: '场地长20米、宽10米；后墙玻璃高3米，上面加1米铁网；网中间高0.88米；发球线离网6.95米。|Court 20 m by 10 m; back walls 3 m of glass plus 1 m of mesh; net 0.88 m in the middle; service line 6.95 m from the net.',
    equip: '没有网线的实心带孔拍（有手腕绳）、气压略低的网球状球。|A solid, stringless racket with holes and a wrist cord, and a ball like a slightly softer tennis ball.',
    squad: '每边2人（双打）。|2 a side (doubles).',
    time: '没有时间限制，三盘两胜约60–90分钟。|No time limit; best of three sets takes about 60–90 minutes.',
    hist: '1969年，恩里克·科奎拉在墨西哥阿卡普尔科家中的小场地加上围墙，发明了这项运动；后来在西班牙和阿根廷非常流行。|Created in 1969 when Enrique Corcuera walled in a small court at his home in Acapulco, Mexico. It later boomed in Spain and Argentina.',
    year: 1969, place: ['阿卡普尔科, 墨西哥|Acapulco, Mexico', 16.85, -99.88],
    comps: ['世界板式网球锦标赛|World Padel Championships', 'Premier Padel 职业巡回赛|Premier Padel tour', '欧洲运动会|European Games'],
    safety: '一定要套好手腕绳；靠近玻璃墙时放慢；先喊“我的”避免撞到队友。|Always wear the wrist cord, slow down near the glass and call “mine” so partners do not collide.',
    tips: ['让球先弹墙，你会有更多时间。|Let the ball come off the glass: it gives you more time.', '用高吊球把对手从网前赶走。|Use lobs to push opponents away from the net.', '和队友一起上网、一起后退。|Go to the net and fall back together with your partner.'],
    quiz: [
      ['球落地后碰到后面的玻璃墙，可以打吗？|The ball bounces, then hits the glass behind you. Can you play it?', ['可以|Yes', '不可以|No', '要问裁判|Ask the referee'], 0, '这正是板式网球的特色。|That is what makes padel special.'],
      ['发球时球要在哪里被击中？|Where must the serve be hit?', ['高过头|Above the head', '腰部或以下|At or below the waist', '肩膀处|At the shoulder'], 1, '发球是下手球，先让球弹一次。|The serve is underarm, after a bounce.'],
      ['每边有几个人？|How many players on each side?', ['1人|1', '2人|2', '5人|5'], 1, '正式比赛是双打。|Official matches are doubles.']
    ],
    calls: [
      ['球先落在对方地面，再碰玻璃墙弹起。|The ball lands on the other side’s floor, then hits their glass.', false, '先落地再碰墙是好球。|Floor first, then glass: good shot.'],
      ['球员用力一打，球直接撞到对方后墙玻璃。|A hard shot flies straight into the opponents’ back glass.', true, '没落地就碰墙算失误，丢分。|Glass before floor loses the point.'],
      ['扣杀后球在对方场内弹一次，飞过4米高的后墙。|A smash bounces once and flies out over the 4 m back wall.', false, '这是漂亮的得分球。|That is a spectacular winner.']
    ],
    body: { n: '国际板式网球联合会 FIP|International Padel Federation (FIP)', url: 'https://www.padelfip.com/wp-content/uploads/2025/12/FIP_Rules-of-Padel.pdf',
      ok: 'FIP《板式网球规则》（2026年1月1日起用）：场地、墙、网和发球线尺寸，三种平分计分法，腰部以下发球，碰网、直接打墙、场外救球。|FIP Rules of Padel (applied from 1 January 2026): court, wall, net and service-line sizes, the three deuce options, below-waist serve, net touch, hitting glass on the full, out-of-court play.',
      no: '2027年是否有改动没有查到；历史、时长和赛事名单按一般知识写。|No 2027 change was found; history, match length and event list are from general knowledge.' },
    cmp: { side: 2, len: 20, wid: 10, olympic: false },
    wiki: ['Padel', '板式网球'], media: 'padel court match',
    ctrl: { n: '高压球力量|Overhead power', min: 1, max: 3, step: 1, val: 2, names: ['太轻|Too soft', '刚好|Just right', '太大|Too hard'] },
    out: function (v) { return [['结果|Result', ['下网|Into the net', '弹出场外得分|Bounces out: point', '直接撞墙，失分|Straight into the glass: lost'][v - 1]], ['先碰到|Touches first', ['球网|The net', '对方地面|Their floor', '对方玻璃|Their glass'][v - 1]]]; },
    view: { at: [0, 0.9, 1.2], dist: 18.5, az: 30, el: 27 },
    top: { dist: 31, at: [0, 0, 0] },
    ump: [-5.9, 2.5, 0], look: [0, 1.2, -6],
    eye: 'a', sound: 'crowd', hitSound: 'tock',
    ball: { type: 'padel', trail: 0.05, scale: 2.2 },
    players: [
      { id: 'a', pos: [2.6, 7.45], face: 180, shirt: RED, shorts: '#1d2b45', eq: { type: 'padelP', color: '#f0c419' }, n: 1 },
      { id: 'a2', pos: [-2.2, 3.0], face: 180, shirt: RED, shorts: '#1d2b45', eq: { type: 'padelP', color: '#f0c419' }, n: 2, i: 1 },
      { id: 'b', pos: [-2.5, -8.4], face: 0, shirt: '#f1f3f5', shorts: BLUE, eq: 'padelP', n: 1, i: 3, numColor: '#1c6dd0' },
      { id: 'b2', pos: [2.3, -7.2], face: 0, shirt: '#f1f3f5', shorts: BLUE, eq: 'padelP', n: 2, i: 4, numColor: '#1c6dd0' },
      { id: 'u', pos: [-6.2, 1.14, 0], face: 90, base: 'sit', shirt: '#343a40', shorts: DARK, long: true, i: 2, noDisc: true }
    ],
    venue: function (K, V) {
      var M = K.m, st = M.metal('#26303d');
      V.ground({ tex: 'concrete', color: '#a7b0ba', size: 90 });
      V.field({ w: 10, l: 20, margin: 0.1, tex: 'carpet', color: '#2467b4', draw: function (g) {
        var L = 0.05;
        g.line(-5, 6.95, 5, 6.95, L); g.line(-5, -6.95, 5, -6.95, L); g.line(0, -7.15, 0, 7.15, L);
      } });
      V.net({ w: 10, h: 0.92, sag: 0.04, bottom: 0.02, mesh: 0.06 });
      var gl = M.glass('#cfe9ff', 0.14), mc = 'rgba(50,62,78,.6)';
      [-1, 1].forEach(function (s) {
        K.box(10, 3, 0.02, gl, [0, 1.5, s * 10], { r: 0 });
        V.netPlane(10, 1, 0.09, [0, 3.5, s * 10], null, mc);
        for (var x = -5; x <= 5; x += 2) K.rod([x, 0, s * 10.05], [x, 4, s * 10.05], 0.035, st);
        K.rod([-5, 4, s * 10.05], [5, 4, s * 10.05], 0.035, st); K.rod([-5, 3, s * 10.05], [5, 3, s * 10.05], 0.02, st);
        [-1, 1].forEach(function (q) {
          K.box(0.02, 3, 2, gl, [s * 5, 1.5, q * 9], { r: 0 }); K.box(0.02, 2, 2, gl, [s * 5, 1, q * 7], { r: 0 });
          V.netPlane(2, 1, 0.09, [s * 5, 3.5, q * 9], [0, Math.PI / 2, 0], mc);
          V.netPlane(2, 1, 0.09, [s * 5, 2.5, q * 7], [0, Math.PI / 2, 0], mc);
          V.netPlane(4.8, 3, 0.09, [s * 5, 1.5, q * 3.6], [0, Math.PI / 2, 0], mc);
          [1.2, 3.6, 6, 8].forEach(function (z) { K.rod([s * 5.04, 0, q * z], [s * 5.04, z === 8 ? 4 : 3, q * z], 0.035, st); });
          K.rod([s * 5.04, 3, q * 1.2], [s * 5.04, 3, q * 8], 0.028, st); K.rod([s * 5.04, 4, q * 8], [s * 5.04, 4, q * 10], 0.028, st); K.rod([s * 5.04, 2, q * 6], [s * 5.04, 2, q * 8], 0.02, st);
        });
      });
      chair(K, -6.2, 1.55);
      V.stands({ w: 17, l: 28, rows: 4, sides: 'nw' });
      K.label('玻璃墙 3 米|Glass 3 m', [-2.5, 2.9, -10], { to: 2 });
      K.label('铁网|Mesh', [-5, 2.4, 3.4], { to: 1 });
      K.label('发球线|Service line', [-2.6, 0.05, 6.95], { to: 0 });
      K.label('球网 0.88 米|Net 0.88 m', [1.8, 1.0, 0], { from: 1, to: 3 });
    },
    play: function (v) {
      var fl = v === 1 ? [[1.25, [0.95, 0.6, 0.06], {}], [1.65, [0.95, 0.06, 0.6], { ease: 'in' }]]
        : v === 2 ? [[1.4, [-1.3, 0.06, -6.3], {}], [2.3, [-2.3, 4.8, -10.3], { h: 0.55 }], [3.1, [-3.0, 0.06, -12.8], { h: 0.4 }]]
          : [[1.45, [-1.5, 1.7, -9.93], { h: 0.1 }], [2.1, [-1.2, 0.06, -8.0], { h: 0.1 }]];
      var res = [
        { c: '力量太轻：高压球下网，蓝方得分。|Too soft: the overhead drops into the net. Point to Blue.', b: '下网|Net', col: '#e8590c', s: '红 30 : 40 蓝|Red 30 : 40 Blue', g: [0.95, 0.6] },
        { c: '高压球：球先落在对方地面，再高高弹过4米后墙飞出场外，红方得分！|Overhead: it hits their floor first, then kicks up over the 4 m back wall and out. Point to Red!', b: '弹出场外，得分！|Out over the wall: point!', col: '#2f9e44', s: '红 40 : 30 蓝|Red 40 : 30 Blue', g: [-1.3, -6.3] },
        { c: '力量太大：球没落地就直接撞到对方玻璃墙，红方失分。|Too hard: the ball hits the glass before the floor. Red loses the point.', b: '直接撞墙|Glass on the full', col: '#d9480f', s: '红 30 : 40 蓝|Red 30 : 40 Blue', g: [-1.5, 1.7, -9.9] }
      ][v - 1];
      return [
        { d: 5, shot: 0.35, c: '发球：先让球在地上弹一下，在腰部以下用下手击球，发到斜对面的发球区。|Serve: let the ball bounce, then hit it underarm below the waist into the diagonal service box.',
          score: [[0, '红 30 : 30 蓝|Red 30 : 30 Blue']],
          ball: [[0.01, 'a:lh'], [0.9, 'a:lh'], [1.3, [2.95, 0.06, 6.85], { ease: 'in' }], [1.7, [2.98, 0.72, 6.8], { h: 0.04 }], [2.7, [-2.7, 0.06, -5.2], { h: 0.85 }], [3.3, [-3.3, 0.8, -7.8], { h: 0.35 }], [5, [1.8, 0.06, 6.9], { h: 2.6 }]],
          who: { a: [[1.8, [2.6, 7.45]], [3.6, [2.2, 5.6]], [5, [1.5, 7.6]]], a2: [[4.8, [-2.2, 5.0]]], b: [[3.1, [-2.45, -8.3]], [5, [-2.0, -7.4]]] },
          act: [[1.7, 'a', 'serve'], [3.3, 'b', 'forehand']],
          mark: [{ pts: [[2.9, 6.6], [-2.7, -5.2]], color: '#ffffff' }],
          cam: { at: [0.6, 0.9, 3.4], az: 30, el: 22, dist: 13.5 } },
        { d: 5, shot: 0.255, c: '特色打法：球弹地后撞到红方身后的玻璃，红方等它弹回来再打，还高吊给对方。|The special part: the ball bounces, hits the glass behind Red and comes back. Red waits, then lobs it away.',
          ball: [[0.55, [2.05, 1.5, 9.93], { h: 0.3 }], [1.3, [1.95, 0.8, 8.2], { h: 0.2 }], [2.9, [-1.6, 0.06, -5.6], { h: 3.2 }], [3.6, [-2.0, 0.85, -7.6], { h: 0.45 }], [4.95, [0.3, 5.2, -1.4], up(0.85, 5.2)]],
          who: { a: [[1.15, [1.05, 8.7]], [1.7, [1.0, 8.4]], [4.8, [0.8, 4.0]]], a2: [[1.6, [-2.2, 5.0]], [4.6, [-2.2, 3.2]]], b: [[3.4, [-1.15, -8.1]]], b2: [[4.0, [2.3, -6.6]]] },
          act: [[1.3, 'a', 'forehand'], [3.6, 'b', 'forehand']],
          cam: { at: [0.8, 1.2, 5.2], az: 36, el: 18, dist: 12 } },
        { d: 5, c: res.c, slow: 0.45, shot: 0.18,
          ball: [[0.9, [1.05, 2.7, 3.2], up(5.2, 2.7)]].concat(fl),
          who: { a: [[0.85, [0.8, 3.55]], [2.6, [0.9, 2.8]]], b: [[2.0, [-1.6, -8.6]]], b2: [[2.0, [1.8, -7.6]]] },
          act: [[0.9, 'a', 'smash'], [2.0, 'b', v === 2 ? 'overhead' : 'cheer', { touch: false }], [3.3, v === 2 ? 'a' : 'b2', 'cheer'], [3.3, v === 2 ? 'a2' : 'b', 'cheer'], [2.9, 'u', 'point']],
          ring: [[v === 1 ? 1.4 : 1.4, res.g, res.col, 0.45]],
          banner: [[2.4, res.b, res.col]], score: [[2.4, res.s]], snd: v === 2 ? [[2.4, 'cheer']] : v === 3 ? [[1.45, 'clack']] : [],
          cam: { at: [0, 1.6, -1.6], az: 30, el: 20, dist: 15 }, close: { follow: 'a', az: 72, el: 8, dist: 5.2 } },
        { d: 4.8, shot: 0.375, c: '犯规示例：红方发球时在肩膀高度击球。发球必须在腰部或以下，这一发失误，还剩一次机会。|Foul: Red hits the serve at shoulder height. A serve must be struck at or below the waist: fault, with one try left.',
          ball: [[0.01, 'a:lh'], [0.7, 'a:lh'], [1.15, [3.3, 0.06, 6.95], { ease: 'in' }], [1.8, [3.35, 1.55, 6.9], { h: 0.1 }], [2.8, [-2.4, 0.06, -5.6], { h: 0.5 }], [3.6, [-3.2, 0.7, -8.6], { h: 0.5 }]],
          who: { a: [[0.01, [2.6, 7.45]], [1.6, [2.55, 7.4]]], a2: [[0.01, [-2.2, 3.2]]], b: [[0.01, [-2.4, -8.4]]], b2: [[0.01, [2.3, -7.2]]] },
          act: [[1.8, 'a', 'forehand'], [3.0, 'u', 'armUp']],
          ring: [[1.75, [3.35, 1.55, 6.9], '#ff3b30', 0.22]],
          banner: [[2.3, '发球失误：高过腰|Fault: above the waist', '#d6336c']], snd: [[2.3, 'beep']],
          cam: { at: [2.9, 1.1, 7.0], az: -52, el: 10, dist: 5.4 } },
        { d: 5.4, shot: 0.82, c: '结束：红方以6比3、7比5赢得比赛。四个人在网前碰手致意。|The end: Red wins 6–3, 7–5. All four players touch hands at the net.',
          ball: [[0.01, null]],
          who: { a: [[0.01, [1.4, 3.6]], [2.8, [0.6, 0.68]]], a2: [[0.01, [-1.6, 3.4]], [2.8, [-0.6, 0.68]]], b: [[0.01, [-1.4, -4]], [2.8, [-0.6, -0.68]]], b2: [[0.01, [1.4, -4]], [2.8, [0.6, -0.68]]] },
          act: [[0.8, 'a', 'cheer'], [0.95, 'a2', 'cheer']].concat(['a', 'a2', 'b', 'b2'].map(function (id) { return [3.9, id, 'pose', { p: { lh: [0.02, 1.2, 0.62], lean: 0.18 }, dur: 2, hold: true }]; })),
          score: [[0, '红 6-3, 7-5 胜|Red wins 6-3, 7-5']], banner: [[0.4, '比赛结束：红方胜|Match over: Red wins', '#1668d6', 4]], snd: [[0.3, 'cheer']],
          cam: { at: [0, 1.0, 0], az: 40, el: 16, dist: 8.5 } }
      ];
    }
  });
})();
