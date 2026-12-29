/* World Sports 360 — badminton: the reference sport. Copy its structure for the others. */
(function () {
  'use strict';
  var H = window.S360;

  function score(a, b) { return '红 ' + a + ' : ' + b + ' 蓝|Red ' + a + ' : ' + b + ' Blue'; }

  H.item({
    id: 'badminton', fam: 'racket', region: 'asia', e: '🏸',
    n: '羽毛球|Badminton',
    what: '隔着高网用球拍来回击打羽毛球，让球落在对方场内。可单打或双打。|A racket sport where players hit a shuttlecock over a high net and try to land it in the other court. Singles or doubles.',
    how: ['抛硬币（或抛球）决定谁先发球、选哪边场地。|A toss decides who serves first and who picks the end.',
      '发球要从腰下面向上击出，打到斜对面的发球区。|Serve underhand, from below the waist, into the diagonally opposite service court.',
      '双方轮流把球打过网，球不能落地。|The sides take turns hitting the shuttle over the net. It must not touch the floor.',
      '常用球路：高远球、吊球、杀球、网前球。|The main shots are the clear, the drop, the smash and the net shot.',
      '每个回合都得分；先赢两局的一方赢得比赛。|Every rally scores a point. First to win two games wins the match.'],
    rules: ['2027年1月4日起：每局15分，三局两胜（之前是每局21分）。|From 4 January 2027: games go to 15 points, best of three (before that, 21).',
      '14平后要领先2分；最多打到21分。|At 14-all you need a two-point lead; the cap is 21.',
      '某一方先到8分时休息60秒；局间休息120秒。|A 60-second break when the leading side reaches 8; 120 seconds between games.',
      '决胜局里某一方先到8分时换边。|In the third game, ends change when a side first reaches 8.',
      '发球时整个球必须低于离地1.15米。|At the moment of service the whole shuttle must be below 1.15 m.'],
    score: '谁赢了这一回合谁得1分，并由他发下一球。|Whoever wins the rally gets 1 point and serves next.',
    fouls: ['球落在界外、没过网或从网下穿过。|The shuttle lands outside, fails to cross, or passes under the net.',
      '球员身体、衣服或球拍碰到球网或网柱。|A player’s body, clothing or racket touches the net or posts.',
      '过网击球（在对方场地上空先击球）。|Hitting the shuttle before it crosses to your side.',
      '同一人连击两次，或球碰到身体。|Hitting it twice in a row, or letting it touch your body.',
      '发球过高，或发球时脚移动、踩线。|A serve that is too high, or feet moving or on a line during service.'],
    field: '场地长13.4米，双打宽6.1米，单打宽5.18米；网柱处网高1.55米，中间1.524米。|Court 13.4 m long, 6.1 m wide for doubles and 5.18 m for singles; net 1.55 m at the posts and 1.524 m in the middle.',
    equip: '球拍、羽毛球（16根羽毛或尼龙裙）、室内球鞋。|Racket, shuttlecock (16 feathers or a nylon skirt), indoor shoes.',
    squad: '单打每边1人；双打每边2人（男双、女双、混双）。|Singles: 1 a side. Doubles: 2 a side (men’s, women’s, mixed).',
    time: '没有时间限制，一场通常约30–70分钟。|No time limit; a match usually takes about 30–70 minutes.',
    hist: '由古老的“毽子板”游戏演变而来；19世纪60–70年代在英国军官和贵族中成形，因英国的 Badminton 庄园得名。|Grew out of the old game of battledore and shuttlecock; took shape among British officers and gentry in the 1860s–70s and is named after Badminton House in England.',
    year: 1873, place: ['巴德明顿庄园, 英国|Badminton House, England', 51.54, -2.28],
    comps: ['奥运会（1992年起）|Olympic Games (since 1992)', '汤姆斯杯（男团）与尤伯杯（女团）|Thomas Cup (men’s teams) and Uber Cup (women’s teams)', 'BWF 世界锦标赛与世界巡回赛|BWF World Championships and World Tour', '全英公开赛|All England Open'],
    safety: '场地要干爽防滑；先热身膝盖、脚踝和肩膀；双打时注意队友的球拍。|Keep the floor dry; warm up knees, ankles and shoulders; watch your partner’s racket in doubles.',
    tips: ['握拍像握手，手指放松。|Hold the racket like a handshake, fingers relaxed.', '打完一球就回到场地中间。|After each shot, move back towards the centre.', '杀球时在身体前上方击球。|On a smash, hit the shuttle high and in front of you.'],
    quiz: [
      ['2027年起一局打多少分？|From 2027, how many points is a game?', ['15分|15', '21分|21', '11分|11'], 0, '新的3×15赛制在2027年1月4日生效。|The new 3×15 system starts on 4 January 2027.'],
      ['发球时球要怎样？|What must a serve be?', ['低于1.15米|Below 1.15 m', '高过头顶|Above the head', '从网下穿过|Under the net'], 0, '整个球必须低于1.15米。|The whole shuttle must be below 1.15 m.'],
      ['回合中球拍碰到球网，结果是？|Your racket touches the net in a rally. What happens?', ['犯规，对方得分|Fault, the other side scores', '重发|Replay', '没事|Nothing'], 0, '球在比赛中时碰网是犯规。|Touching the net while the shuttle is in play is a fault.']
    ],
    calls: [
      ['羽毛球擦到网顶后落在对方场内。|The shuttle clips the top of the net and drops into the other court.', false, '球碰网过去是好球。|A shuttle that touches the net and goes over is good.'],
      ['球员杀球后顺势用球拍碰到了网，球还没落地。|After a smash a player’s racket brushes the net while the shuttle is still in the air.', true, '球在进行中时碰网是犯规。|Touching the net while the shuttle is in play is a fault.'],
      ['羽毛球落点刚好压在边线上。|The shuttle lands right on the side line.', false, '压线算界内。|On the line counts as in.']
    ],
    body: { n: '世界羽毛球联合会 BWF|Badminton World Federation (BWF)', url: 'https://bwfbadminton.com/news-single/2026/04/26/key-changes-under-the-3x15-scoring-system',
      ok: '15分赛制、14平领先2分、21分封顶、8分间歇与换边、2027年1月4日生效（BWF官网新闻）。|3×15 scoring, two-point lead at 14-all, cap of 21, break and change of ends at 8, start date 4 January 2027 (BWF news pages).',
      no: '2027版《羽毛球竞赛规则》全文打不开，场地尺寸、发球高度和犯规条款按一般知识，没有逐条对照。|The full 2027 Laws of Badminton could not be opened, so court sizes, service height and faults are from general knowledge and not checked line by line.' },
    cmp: { side: 1, len: 13.4, wid: 6.1, olympic: true },
    wiki: ['Badminton', '羽毛球'], media: 'badminton match',

    ctrl: { n: '杀球力量|Smash power', min: 1, max: 3, step: 1, val: 2, names: ['太轻|Too soft', '刚好|Just right', '太大|Too hard'] },
    out: function (v) { return [['结果|Result', ['下网|Into the net', '界内得分|In: point', '出界|Out'][v - 1]], ['球速（示意）|Speed (illustrative)', ['慢|Slow', '很快|Very fast', '过猛|Wild'][v - 1]]]; },

    view: { at: [0, 0.5, 0.5], dist: 13.5, az: 30, el: 26 },
    top: { dist: 24, at: [0, 0, 0] },
    ump: [-3.55, 2.75, 0.05],
    eye: 'a', sound: 'crowd', hitSound: 'tock',
    ball: { type: 'shuttle', trail: 0.07, scale: 1.6 },
    players: [
      { id: 'a', pos: [1.3, 2.8], face: 180, shirt: '#e03131', shorts: '#1d2b45', eq: 'badminton', n: 1 },
      { id: 'b', pos: [-1.3, -4.4], face: 0, shirt: '#1c6dd0', shorts: '#111827', eq: 'badminton', n: 2, i: 3 },
      { id: 'u', pos: [-4.1, 1.15, 0], face: 90, base: 'sit', shirt: '#f8f9fa', shorts: '#222b3a', long: true, i: 4 },
      { id: 'j', pos: [4.0, 0.05, -1.98], face: -90, base: 'sit', shirt: '#343a40', shorts: '#222b3a', long: true, i: 2 }
    ],
    venue: function (K, V) {
      V.ground({ tex: 'wood', color: '#b98a58', size: 70 });
      V.field({ w: 6.1, l: 13.4, margin: 1.7, tex: 'court', color: '#2b8a5e', marginColor: '#20674a', draw: function (g) {
        var L = 0.04;
        g.box(0, 0, 6.06, 13.36, { lw: L });
        [-2.59, 2.59].forEach(function (x) { g.line(x, -6.7, x, 6.7, L); });
        [-5.94, -1.98, 1.98, 5.94].forEach(function (z) { g.line(-3.05, z, 3.05, z, L); });
        g.line(0, -6.7, 0, -1.98, L); g.line(0, 1.98, 0, 6.7, L);
      } });
      V.net({ w: 6.1, h: 1.55, sag: 0.026, bottom: 0.79, mesh: 0.05 });
      V.hall({ w: 30, l: 34, h: 9 });
      V.stands({ w: 12, l: 18, rows: 4, sides: 'nw' });
      var M = K.m;
      /* umpire's high chair */
      [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].forEach(function (p) { K.rod([-4.1 + p[0], 0, p[1] * 1.3], [-4.1 + p[0] * 0.7, 1.45, p[1]], 0.03, M.metal('#dfe3ea')); });
      K.box(0.55, 0.08, 0.55, M.plastic('#1c6dd0'), [-4.12, 1.56, 0]);
      K.box(0.08, 0.6, 0.55, M.plastic('#1c6dd0'), [-4.42, 1.9, 0]);
      K.box(0.5, 0.45, 0.5, M.plastic('#495057'), [3.95, 0.25, -1.98]);
      K.label('发球区|Service court', [-1.3, 0.05, -3.9], { to: 0 });
      K.label('球网 1.55 米|Net 1.55 m', [3.05, 1.6, 0]);
      K.label('单打边线|Singles side line', [2.59, 0.05, 5.0], { from: 2, to: 2 });
      K.label('裁判|Umpire', [-4.1, 2.75, 0], { from: 3 });
    },
    play: function (v) {
      /* where the smash ends up depends on the slider */
      var smashFlight = v === 1 ? [[0.75, [0.4, 1.38, 0.06], {}], [1.5, [0.42, 0.04, 0.28], { ease: 'in' }]]
        : v === 2 ? [[0.62, [-2.0, 0.04, -3.9], { drag: 0.5 }]]
          : [[0.66, [-2.1, 0.04, -7.55], { drag: 0.35 }]];
      var res = [
        { c: '力量太轻：杀球挂网，蓝方得分。|Too soft: the smash hits the net. Point to Blue.', banner: '下网|Net', col: '#e8590c', sc: score(12, 12), tgt: [0.42, 0.28] },
        { c: '力量和角度刚好：球落在单打边线内，红方得分！|Good power and angle: it lands inside the singles line. Point to Red!', banner: '界内得分！|In! Point', col: '#2f9e44', sc: score(13, 11), tgt: [-2.0, -3.9] },
        { c: '力量太大：球飞出底线，蓝方得分。|Too hard: the shuttle flies past the back line. Point to Blue.', banner: '出界|Out', col: '#d9480f', sc: score(12, 12), tgt: [-2.1, -7.55] }
      ][v - 1];
      return [
        { d: 5, c: '发球：红方在腰下用反手向斜对面发出高远球。球要低于1.15米。|Serve: Red hits underhand, below 1.15 m, high into the diagonal service court.',
          score: [[0, score(12, 11)]],
          ball: [[0.01, 'a:lh'], [1.0, 'a:lh'], [1.5, [1.02, 0.86, 2.35]], [3.9, [-1.25, 2.35, -4.55], { h: 2.7, drag: 0.55 }]],
          who: { a: [[1.6, [1.25, 2.75]], [3.0, [0.2, 3.6]]], b: [[3.6, [-1.3, -4.7]]] },
          act: [[1.5, 'a', 'serve']],
          mark: [{ pts: [[1.2, 2.5], [-1.3, -4.4]], color: '#ffffff' }] },
        { d: 4.2, c: '回合：蓝方回一个后场高球，红方后退到球下面，侧身准备起跳。|Rally: Blue lifts deep to the back; Red moves under it, turns side-on and gets ready to jump.',
          ball: [[0.3, [-1.25, 2.35, -4.55]], [3.6, [0.9, 2.95, 4.3], { h: 3.4, drag: 0.6 }]],
          who: { a: [[1.4, [0.4, 3.4]], [3.0, [1.15, 4.65]]], b: [[0.3, [-1.3, -4.7]], [2.4, [0, -3.3]]] },
          act: [[0.3, 'b', 'overhead']] },
        { d: 4.6, c: res.c, slow: 0.45, shot: 0.12,
          ball: [[0.55, [0.9, 2.95, 4.3]]].concat(smashFlight.map(function (k) { return [0.55 + k[0], k[1], k[2]]; })),
          who: { a: [[0.55, [1.15, 4.6]], [2.4, [0.4, 2.6]]], b: [[0.5, [0, -3.3]], [1.2, [v === 1 ? 0 : -1.5, v === 1 ? -3.0 : -4.0]]] },
          act: [[0.55, 'a', 'smash'], [1.2, 'b', v === 2 ? 'lunge' : 'cheer', { touch: false }], [2.6, v === 2 ? 'a' : 'b', 'cheer'], [2.0, 'u', v === 2 ? 'pointDown' : v === 3 ? 'armsOut' : 'point']],
          banner: [[1.5, res.banner, res.col]], score: [[1.5, res.sc]], snd: [[1.5, 'whistle']].concat(v === 2 ? [[1.9, 'cheer']] : []),
          ring: [[1.2, res.tgt, res.col, 0.45]],
          close: { follow: 'a', az: 80, el: 8, dist: 5.6 } },
        { d: 4.6, c: '犯规示例：蓝方冲到网前扑球，球拍碰到了球网，判违例，红方得分。|Foul: Blue rushes to kill a net shot and the racket touches the net. Fault: point to Red.',
          ball: [[0.01, [1.2, 1.2, 2.3]], [1.6, [0.35, 1.5, -0.25], { h: 0.55, drag: 0.4 }], [2.5, [0.55, 0.04, 0.9], { ease: 'in' }]],
          who: { a: [[0.01, [1.2, 2.6]], [2.0, [0.8, 2.2]]], b: [[0.01, [0.2, -3.0]], [1.6, [0.35, -1.0]], [3.4, [0.3, -1.4]]] },
          act: [[0.05, 'a', 'push'], [1.6, 'b', 'lunge', { at: [0.3, 1.45, 0.02], reachMove: 2 }], [2.8, 'u', 'armUp']],
          ring: [[1.55, [0.3, 1.5, 0], '#ff3b30', 0.3]],
          banner: [[1.8, '违例：触网|Fault: touched the net', '#d6336c']], score: [[1.8, score(v === 2 ? 14 : 13, v === 2 ? 11 : 12)]], snd: [[1.8, 'whistle']],
          cam: { at: [0.2, 1.1, 0], az: 72, el: 8, dist: 7 } },
        { d: 5.5, c: '结束：红方先到15分赢下第二局，2比0胜出。双方在网前握手。|The end: Red reaches 15, takes the second game and wins 2–0. The players shake hands at the net.',
          ball: [[0.01, null]],
          who: { a: [[0.01, [0.9, 2.4]], [2.6, [0.15, 0.75]]], b: [[0.01, [-0.6, -2.6]], [2.6, [-0.2, -0.75]]] },
          act: [[0.9, 'a', 'cheer'], [3.7, 'a', 'pose', { p: { rh: [-0.05, 1.15, 0.6], lean: 0.2 }, dur: 2, hold: true }], [3.7, 'b', 'pose', { p: { rh: [-0.05, 1.15, 0.6], lean: 0.2 }, dur: 2, hold: true }]],
          score: [[0, score(15, v === 2 ? 11 : 12)]], banner: [[0.4, '比赛结束：红方胜|Match over: Red wins', '#1668d6', 4]], snd: [[0.3, 'cheer']],
          cam: { at: [0, 1.0, 0], az: 62, el: 14, dist: 9.5 } }
      ];
    }
  });
})();
