/* World Sports 360 — kabaddi, kho-kho, gasing, congkak, wau, tug of war, chapteh, galah panjang, batu seremban. */
(function () {
  'use strict';
  var H = window.S360, T = window.THREE, PI = Math.PI;
  function say(zh, en) { return zh + '|' + en; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  function w(t, x, z, o) { return o ? [t, x == null ? null : [x, z], o] : [t, x == null ? null : [x, z]]; }
  function grass(K, V, color) { V.ground({ tex: 'grass', color: color || '#69a94c', size: 260 }); }
  function palms(K, list) { list.forEach(function (p) { K.cyl(0.12, 0.22, 4.4, K.m.wood('#8a6a3c'), [p[0], 2.2, p[1]]); for (var i = 0; i < 7; i++) { var a = i * 0.9; var l = K.box(2.2, 0.05, 0.5, K.m.matte('#2f8f3a'), [p[0] + Math.cos(a) * 0.95, 4.3, p[1] + Math.sin(a) * 0.95], { r: 0.02 }); l.rotation.set(0, -a, -0.35); } }); }
  var OUT = 'outfield';

  /* ================= kabaddi ================= */
  H.sport({
    id: 'kabaddi', fam: 'trad', region: 'asia', e: '🤼', n: '卡巴迪|Kabaddi',
    what: '进攻者一口气念着“kabaddi”冲进对方半场碰人，再活着回到自己半场。|A raider dives into the other half chanting "kabaddi", tags defenders and tries to get back.',
    how: ['一方派一名进攻者过中线。|One team sends a raider across the mid-line.', '进攻者不停喊“kabaddi”。|The raider must keep chanting.', '碰到防守者后退回。|Tag a defender and get home.', '防守者联手抱住进攻者。|Defenders work together to hold the raider.', '出局者下场，得分后复活。|Players who are out return when their team scores.'],
    rules: ['场上每队7人。|Seven players a side on the mat.', '每次进攻最多30秒。|A raid lasts at most 30 seconds.', '进攻必须越过“baulk线”（除非已触人）。|The raider must cross the baulk line unless someone has been touched.', '场上有6名以上防守者时，过奖励线得1分。|With six or more defenders, crossing the bonus line earns a point.', '全队出局（All Out）对方加2分。|An All Out gives 2 extra points.'],
    score: '每碰一人1分；抓住进攻者防守方得分。|A point per defender tagged; defenders score by catching the raider.',
    fouls: ['防守者越过中线。|A defender crossing into the raider’s half.', '断气停喊。|Stopping the chant.', '粗暴动作。|Violent or unfair holds.'],
    field: '男子13×10米，女子12×8米。|13 × 10 m for men, 12 × 8 m for women.', equip: '几乎不需要器材；垫子和队服。|Hardly any: a mat and uniforms.',
    squad: '每队7人上场。|Seven on the mat per team.', time: '男子两个20分钟半场。|Two 20-minute halves for men.',
    hist: '起源于南亚次大陆，数千年的民间游戏；1990年进入亚运会。|A folk game from South Asia; in the Asian Games since 1990.',
    year: 1921, place: ['印度|India', 18.52, 73.86],
    comps: ['亚运会|Asian Games', '职业卡巴迪联赛（印度）|Pro Kabaddi League', '卡巴迪世界杯|Kabaddi World Cup'],
    safety: '身体对抗强，应在垫子上、有裁判时进行，注意膝肩保护。|Heavy contact: use mats and a referee, protect knees and shoulders.',
    tips: ['练脚步和突然变向。|Drill footwork and sudden turns.', '呼吸是关键。|Manage your breath.', '防守时手拉手配合。|Defend as a chain.'],
    quiz: [['进攻者要做什么？|The raider must?', '不停喊 kabaddi|Keep chanting', '单脚跳|Hop', '闭眼|Close the eyes', '断了就出局。|Stop and you are out.'], ['每次进攻最长？|Longest raid?', '30秒|30 seconds', '5分钟|5 minutes', '不限|No limit', '超时即失败。|Time out fails the raid.'], ['男子场地多大？|Men’s court?', '13×10米|13 × 10 m', '100×60米|100 × 60 m', '3×3米|3 × 3 m', '女子更小。|Women’s is smaller.']],
    calls: [['进攻者脚尖碰到防守者后回到本方。|A toe touch, then home safely.', false, '得1分。|One point.'], ['防守者一脚踩进进攻方半场。|A defender steps into the raider’s half.', true, '该防守者出局。|That defender is out.'], ['抱腿阻止进攻者。|Holding the raider’s ankle.', false, '合法抓捕。|A legal catch.']],
    body: ['国际卡巴迪联合会 IKF 规则|International Kabaddi Federation rules', 'https://www.kabaddiikf.com/images/new-IKF_Rules.pdf', '场地与线距、7人、30秒、baulk线与奖励线、All Out、时长、犯规与牌。|Court and lines, seven players, 30-second raid, baulk and bonus lines, All Out, match length, fouls and cards.', '历史为一般知识。|History is general knowledge.'],
    cmp: [7, 13, 10, false], wiki: ['Kabaddi', '卡巴迪'], media: 'kabaddi match raid', ctrlName: '进攻选择|Raid choice', names: ['冲太深|Too deep', '脚尖触人|Toe touch', '过奖励线|Bonus line'], results: ['被抓|Caught', '触人得分|Touch point', '奖励分|Bonus point'],
    view: { at: [0, 0.8, -1.2], dist: 12, az: 62, el: 26 }, top: { dist: 30, at: [0, 0, 0] }, ump: [6.6, 2.2, 0], eye: 'r', sound: 'crowd', hitSound: 'thud', shadow: 12, close: { follow: 'r', az: 74, el: 12, dist: 5 },
    players: [H.pl('r', 'r', [0, 1.6], { face: 180 })].concat([[-3, -2.2], [-2.1, -3.4], [-1, -4.6], [0.2, -5.2], [1.4, -4.6], [2.4, -3.4], [3.2, -2.2]].map(function (p, i) { return H.pl('d' + i, 'b', p, { base: 'crouch', i: i % 5 }); })).concat([H.official('u', [5.8, -1], -90)]),
    venue: function (K, V) {
      V.ground({ tex: 'concrete', color: '#aab3c0', size: 60 }); V.hall({ w: 30, l: 34, h: 8 }); V.stands({ w: 16, l: 19, rows: 4, sides: 'nw' });
      V.field({ w: 10, l: 13, margin: 1.5, tex: 'mat', color: '#e8853a', marginColor: '#1f5fb8', y: 0.004, draw: function (g) { g.box(0, 0, 10, 13, { lw: 0.08, color: '#ffffff' }); g.line(-5, 0, 5, 0, 0.1, '#ffffff'); [-4, 4].forEach(function (x) { g.line(x, -6.5, x, 6.5, 0.05, '#ffffff'); }); [-3.75, 3.75].forEach(function (z) { g.line(-4, z, 4, z, 0.07, '#111111'); }); [-4.75, 4.75].forEach(function (z) { g.line(-4, z, 4, z, 0.05, '#ffd43b'); }); } });
      K.label('中线|Mid-line', [4.6, 0.2, 0], { to: 1 }); K.label('baulk 线|Baulk line', [4.4, 0.2, -3.75], { to: 2 }); K.label('奖励线|Bonus line', [-4.4, 0.2, -4.75], { to: 0 });
    },
    play: function (v) {
      function shift(list) { var o = {}; [[-3, -2.2], [-2.1, -3.4], [-1, -4.6], [0.2, -5.2], [1.4, -4.6], [2.4, -3.4], [3.2, -2.2]].forEach(function (p, i) { var d = list[i] || [0, 0]; o['d' + i] = [w(0.01, p[0], p[1]), w(2.4, p[0] + d[0], p[1] + d[1])]; }); return o; }
      var res = [{ c: '冲得太深：防守者合围抱住，进攻者回不到中线——防守得分。|Too deep: the defenders close in and hold the raider short of the mid-line.', b: '抓捕成功：蓝队+1|Tackled: Blue +1', col: '#1971c2', sc: say('红 0 : 1 蓝', 'Red 0 : 1 Blue') },
        { c: '脚尖轻触防守者，转身冲回中线——得1分，被碰的人下场。|A quick toe touch, spin and race home: one point, and that defender leaves.', b: '触人成功：红队+1|Touch point: Red +1', col: '#2f9e44', sc: say('红 1 : 0 蓝', 'Red 1 : 0 Blue') },
        { c: '场上有7名防守者：一只脚越过奖励线、另一只脚离地，再退回——奖励分。|With seven defenders, step over the bonus line with the other foot raised, then get back.', b: '奖励分 +1|Bonus +1', col: '#2f9e44', sc: say('红 1 : 0 蓝', 'Red 1 : 0 Blue') }][v - 1];
      var s3 = v === 1 ? { who: m(shift([[0, 0]]), { r: [w(0.01, 0, -1.6), w(1.3, 0.3, -3.6), w(2.0, 0.4, -3.6), w(3.4, 0.4, -2.8), w(5.6, 0.4, -2.6)], d1: [w(0.01, -2.1, -3.4), w(1.5, -2.1, -3.4), w(2.3, -0.3, -3.3, { face: 'r' })], d4: [w(0.01, 1.4, -4.6), w(1.5, 1.4, -4.6), w(2.3, 0.9, -3.6, { face: 'r' })], d5: [w(0.01, 2.4, -3.4), w(1.5, 2.4, -3.4), w(2.3, 1.0, -2.8, { face: 'r' })], d0: [w(0.01, -3, -2.2), w(1.6, -3, -2.2), w(2.5, -0.4, -2.3, { face: 'r' })] }), act: [[2.2, 'd1', 'tackle'], [2.3, 'd4', 'grab', { hold: true }], [2.3, 'd5', 'grab', { hold: true }], [2.5, 'd0', 'tackle'], [3.0, 'r', 'fall', { hold: true }]], t: 3.0 }
        : v === 2 ? { who: m(shift([]), { r: [w(0.01, 0, -1.6), w(1.4, 1.6, -2.9), w(2.0, 1.9, -3.0, { face: 180 }), w(2.4, 1.6, -2.6, { face: 0 }), w(3.6, 0.4, 0.9), w(5.6, 0, 1.8, { face: 180 })], d5: [w(0.01, 2.4, -3.4), w(2.2, 2.4, -3.4), w(5.4, 6.2, -3.4, { face: 'move' })] }), act: [[1.9, 'r', 'kick'], [3.8, 'r', 'cheer'], [3.6, 'u', 'armUp']], t: 3.4 }
        : { who: m(shift([[0.6, 0.6], [0.4, 0.8], [0.2, 0.4], [0, 0.2], [-0.2, 0.4], [-0.4, 0.8], [-0.6, 0.6]]), { r: [w(0.01, 0, -1.6), w(1.6, -0.6, -4.3), w(2.3, -0.6, -4.4), w(3.6, -0.2, 0.9, { face: 0 }), w(5.6, 0, 1.8, { face: 180 })] }), act: [[2.0, 'r', 'kick'], [3.8, 'r', 'cheer'], [3.6, 'u', 'armUp']], t: 3.4 };
      return [
        { d: 4.8, c: '开始：红队进攻者越过中线，嘴里不停念“kabaddi”。|Start: the red raider crosses the mid-line, chanting "kabaddi".', shot: 0.7, score: [[0, say('进攻 30秒', 'Raid, 30 s')]], snd: [[0.4, 'whistle']], who: { r: [w(0.01, 0, 1.6), w(1.0, 0, 1.6), w(3.8, 0, -1.6)] } },
        { d: 5.4, c: '周旋：进攻者左右虚晃找机会，防守者手拉手收缩包围。|Feints: the raider darts left and right while the chain of defenders closes.', shot: 0.6, score: [[0, say('进攻中', 'Raiding')]], who: m(shift([[0.5, 0.2], [0.3, 0.2], [0.1, 0.3], [0, 0.3], [-0.1, 0.3], [-0.3, 0.2], [-0.5, 0.2]]), { r: [w(0.01, 0, -1.6), w(1.2, -1.4, -2.4), w(2.6, 1.3, -2.3), w(3.8, -0.6, -3.0), w(5.2, 0, -1.6)] }), act: [[1.3, 'r', 'thrust'], [2.7, 'r', 'kick'], [2.9, 'd5', 'grab']] },
        { d: 5.6, c: res.c, shot: v === 1 ? 0.58 : 0.4, slow: 0.6, who: s3.who, act: s3.act, banner: [[s3.t, res.b, res.col]], score: [[s3.t, res.sc]], snd: [[2.0, v === 1 ? 'thud' : 'swish'], [s3.t, 'cheer']], cam: { at: [0.3, 0.8, -2.4], az: 66, el: 24, dist: 9.5 } },
        { d: 5, c: '犯规：进攻时，防守者追过中线进了红队半场——该防守者出局。|Foul: during the raid a defender follows over the mid-line into Red’s half, and is out.', shot: 0.55, score: [[0, say('违规示例', 'Foul example')]], banner: [[2.6, '防守者过线：出局|Defender over the line: out', '#d6336c']], ring: [[2.3, [1.0, 0.05, 0.7], '#ff3b30', 0.45, 1.4]], snd: [[2.6, 'whistle']], who: { r: [w(0.01, 0, -1.4), w(2.2, 0.2, 2.0), w(5, 0, 2.6)], d3: [w(0.01, 0.6, -2.4), w(2.3, 1.0, 0.7, { face: 'move' }), w(3.4, 1.0, 0.7, { face: 90 }), w(5, 5.8, 0.7, { face: 'move' })] } },
        { d: 4.8, c: '结束：时间到比分高者胜。|The end: more points at full time wins.', shot: 0.6, score: [[0, say('终场：红队胜', 'Full time: Red wins')]], banner: [[1.4, '红队胜|Red wins', '#1668d6', 3]], snd: [[0.6, 'whistle'], [1.4, 'cheer']], who: { r: [w(0.01, 0, 1.0)] }, act: [[1.6, 'r', 'cheer'], [2.0, 'u', 'armUp']] }
      ];
    }
  });

  /* ================= kho-kho ================= */
  var KZ = [-8.4, -6, -3.6, -1.2, 1.2, 3.6, 6, 8.4];
  H.sport({
    id: 'kho-kho', fam: 'trad', region: 'asia', e: '🏃', n: '寇寇（追逐赛）|Kho kho',
    what: '印度传统追逐游戏：8名追方蹲在中线上，靠喊“Kho”接力追人。|A traditional Indian tag game: eight chasers crouch on the centre line and relay the chase by calling "Kho".',
    how: ['8名追方交错面向两边蹲坐。|Eight chasers crouch, facing alternate sides.', '1名主追方追防守者。|One active chaser hunts the defenders.', '拍蹲着队友后背喊“Kho”交棒。|Tap a crouching team-mate’s back and call "Kho".', '到柱子处才能换到另一边。|Only at a pole can you switch sides.', '两边轮流进攻防守。|Teams swap chasing and defending.'],
    rules: ['场地27×16米，两端各有一根柱。|A 27 × 16 m field with a pole at each end.', '追方每次上场9人：8蹲1追。|Nine chasers: eight crouched, one active.', '主追方不能跨过中线，也不能随意回头。|The active chaser may not cross the centre lane or turn back.', '“Kho”要拍在队友背上并喊出。|The "Kho" is a touch on the back with the call.', '每轮9分钟。|Each turn lasts nine minutes.'],
    score: '每抓到一名防守者得1分。|One point for each defender tagged.',
    fouls: ['跨中线追人。|Crossing the centre lane.', '中途改变方向。|Changing direction mid-run.', '没拍到背就起身。|Rising without a proper Kho.'],
    field: '27×16米长方形，中央通道30厘米宽。|27 × 16 m with a 30 cm central lane.', equip: '两根约1.2米高的柱子。|Two poles about 1.2 m high.',
    squad: '每队12人（场上追方9人，防守3人一组）。|Squads of 12; nine chase, defenders enter in threes.', time: '两局，每局两轮各9分钟。|Two innings of two nine-minute turns.',
    hist: '印度古老的追逐游戏，现代规则20世纪初在马哈拉施特拉邦定型；2025年举办首届世界杯。|An old Indian game, codified in Maharashtra in the early 1900s; first World Cup in 2025.',
    year: 1914, place: ['浦那, 印度|Pune, India', 18.52, 73.86],
    comps: ['寇寇世界杯|Kho Kho World Cup', '印度全国锦标赛|Indian National Championships', '南亚运动会|South Asian Games'],
    safety: '急停急转多，穿防滑鞋、热身膝踝。|Lots of sharp turns: warm up knees and ankles and wear grippy shoes.',
    tips: ['起身要快。|Explode up from the crouch.', '利用柱子突然换边。|Use the pole to switch sides.', '防守时“之”字躲闪。|Dodge in zig-zags.'],
    quiz: [['交棒时喊什么？|The call when passing on?', 'Kho|Kho', 'Go|Go', 'Tag|Tag', '游戏名由此来。|It names the game.'], ['蹲着的追方有几名？|How many chasers crouch?', '8名|8', '2名|2', '12名|12', '另有1名主追方。|Plus one active chaser.'], ['主追方能跨中线吗？|May the active chaser cross the centre lane?', '不能|No', '能|Yes', '最后一分钟可以|In the last minute', '要靠柱子或交棒。|Use the pole or a Kho.']],
    calls: [['追方绕过柱子换到另一边。|Going round the pole to the other side.', false, '合法。|Legal.'], ['直接跨过中线去抓人。|Stepping across the centre lane to tag.', true, '犯规。|A foul.'], ['手拍背并喊 Kho。|Touching the back and calling Kho.', false, '正确交棒。|A proper pass.']],
    body: ['Olympics.com 寇寇规则介绍（非联合会规则书）|Olympics.com’s kho kho explainer (not the federation rulebook)', 'https://olympics.com/en/news/kho-kho-history-rules-how-to-play', '场地、柱子、8蹲1追、Kho 规则、轮次时长、得分与红黄牌。|Field, poles, eight crouched chasers, Kho rules, turn length, scoring and cards.', '联合会官方规则书未能读到。|The federation rulebook itself was not read.'],
    cmp: [9, 27, 16, false], wiki: ['Kho kho', '寇寇'], media: 'kho kho match', ctrlName: '追击方式|Attack', names: ['直追|Straight chase', '突然交棒|Surprise Kho', '柱子鱼跃|Pole dive'], results: ['被闪开|Dodged', '抓到|Tagged', '飞身抓到|Diving tag'],
    view: { at: [0, 0.7, 0], dist: 17, az: 52, el: 28 }, top: { dist: 56, at: [0, 0, 0] }, ump: [9.6, 2.4, 0], eye: 'a', sound: 'crowd', shadow: 22, close: { follow: 'a', az: 70, el: 14, dist: 6 },
    players: KZ.map(function (z, i) { return H.pl('c' + i, 'r', [0, z], { base: 'squat', face: i % 2 ? -90 : 90, i: i % 5 }); }).concat([H.pl('a', 'r', [1.2, 11.4], { face: 180 }), H.pl('b', 'b', [4, 3], { face: 0 }), H.pl('b2', 'b', [-4.5, -4], { face: 0, i: 1 }), H.pl('b3', 'b', [3.5, -7], { face: 0, i: 2 }), H.official('u', [9, -2], -90)]),
    venue: function (K, V) {
      grass(K, V);
      V.field({ w: 16, l: 27, margin: 1.5, tex: 'dirt', color: '#c8935e', marginColor: '#b07c48', y: 0.004, draw: function (g) { g.box(0, 0, 16, 27, { lw: 0.09, color: '#ffffff' }); g.line(-0.15, -12, -0.15, 12, 0.06, '#ffffff'); g.line(0.15, -12, 0.15, 12, 0.06, '#ffffff'); KZ.forEach(function (z) { g.line(-8, z - 0.17, 8, z - 0.17, 0.035, '#ffffff'); g.line(-8, z + 0.17, 8, z + 0.17, 0.035, '#ffffff'); }); [-12, 12].forEach(function (z) { g.line(-8, z, 8, z, 0.07, '#ffffff'); }); } });
      [-12, 12].forEach(function (z) { K.cyl(0.05, 0.05, 1.22, K.m.wood('#d9a066'), [0, 0.61, z]); });
      V.stands({ w: 22, l: 30, rows: 4, sides: 'w' });
      K.label('柱子|Pole', [0, 1.6, 12], { to: 0 }); K.label('蹲着的追方|Crouching chasers', [0, 1.3, -3.6], { to: 1 });
    },
    play: function (v) {
      var idle = { b: [w(0.01, 4, 3), w(2.4, 4.6, 0), w(5.4, 3.4, -3)], b2: [w(0.01, -4.5, -4), w(3, -3.6, 0), w(5.4, -5, 3)], b3: [w(0.01, 3.5, -7), w(3, 5, -6), w(5.4, 3, -9)] };
      var res = [{ c: '直追被对手一个急停变向闪开。|A straight chase: the defender stops dead and jinks away.', b: '闪开了|Dodged', col: '#e8590c', sc: say('追方 0', 'Chasers 0') },
        { c: '拍背喊“Kho”，蹲着的队友突然冲出，从另一边抓到人！|"Kho!" A crouching team-mate bursts out on the other side and tags!', b: '抓到 +1|Tagged +1', col: '#2f9e44', sc: say('追方 1', 'Chasers 1') },
        { c: '到柱子处扶柱换边，飞身鱼跃拍到防守者！|Grab the pole, swing round and dive to tag the defender!', b: '鱼跃抓到 +1|Pole dive: +1', col: '#2f9e44', sc: say('追方 1', 'Chasers 1') }][v - 1];
      var s3 = v === 1 ? { who: { a: [w(0.01, 1.2, 6), w(1.8, 3.2, 1.6), w(2.4, 3.4, 0.6), w(4, 3.2, -0.8), w(5.4, 3, -1.2)], b: [w(0.01, 3.6, 3.4), w(1.8, 3.4, 0), w(2.4, 4.6, 0.4), w(3.6, 6.4, 3.8), w(5.4, 5, 7)] }, act: [[2.3, 'a', 'thrust']], t: 2.8 }
        : v === 2 ? { who: { a: [w(0.01, 1.2, 4), w(1.4, 0.7, 1.4, { face: 'c4' }), w(5.4, 0.7, 1.4)], c4: [w(0.01, 0, 1.2, { face: 90 }), w(1.7, 0, 1.2, { base: 'ready' }), w(3.2, 3.6, -1.2, { face: 'move' }), w(5.4, 3.6, -2)], b: [w(0.01, 4.2, 0), w(3.0, 4.0, -1.6), w(5.4, 4.0, -1.8)] }, act: [[1.5, 'a', 'armOut', { dur: 0.8 }], [3.1, 'c4', 'thrust'], [3.6, 'u', 'armUp']], t: 3.3 }
        : { who: { a: [w(0.01, 1.2, 7), w(1.6, 0.4, 11.8), w(2.2, -0.6, 12.2), w(3.0, -2.2, 10.6), w(3.6, -3.0, 9.6), w(5.4, -3.0, 9.6)], b: [w(0.01, -3, 6), w(2.0, -3.4, 8.6), w(3.4, -3.6, 8.8), w(5.4, -4.6, 7)] }, act: [[2.0, 'a', 'armOut', { dur: 0.7 }], [3.3, 'a', 'tackle', { hold: true }], [3.9, 'u', 'armUp']], t: 3.5 };
      var third = { d: 5.4, c: res.c, shot: v === 1 ? 0.5 : 0.62, slow: 0.65, who: m(idle, s3.who), act: s3.act, banner: [[s3.t, res.b, res.col]], score: [[s3.t, res.sc]], snd: [[s3.t, v === 1 ? 'swish' : 'cheer']], cam: v === 3 ? { at: [-1.5, 0.8, 10.4], az: 20, el: 26, dist: 9 } : { at: [2, 0.8, 0], az: 56, el: 26, dist: 10 } };
      return [
        { d: 4.8, c: '开始：哨响，主追方从柱子旁起跑，防守者散开躲避。|Start: at the whistle the active chaser sets off and the defenders scatter.', shot: 0.6, score: [[0, say('时间 9:00', 'Time 9:00')]], snd: [[0.6, 'whistle']], who: m(idle, { a: [w(0.01, 1.2, 11.4), w(0.8, 1.2, 11.4), w(4.6, 3.4, 4)] }) },
        { d: 5.4, c: '交棒：追到中途，拍蹲着队友的背喊“Kho”，对方起身接着追，自己蹲下。|Passing: tap a crouching team-mate and call "Kho"; they take off and you take their place.', shot: 0.45, score: [[0, 'Kho!']], who: m(idle, { a: [w(0.01, 3.4, 4), w(1.6, 0.7, 3.8, { face: 'c5' }), w(2.4, 0.7, 3.8), w(3.2, 0, 3.6, { base: 'squat', face: -90 })], c5: [w(0.01, 0, 3.6, { face: -90 }), w(1.9, 0, 3.6, { base: 'ready' }), w(3.4, -3.4, 1.8, { face: 'move' }), w(5.4, -4, -1)] }), act: [[1.8, 'a', 'thrust', { dur: 0.7 }]], cam: { at: [0, 0.8, 3.2], az: 40, el: 24, dist: 8 } },
        third,
        { d: 5, c: '犯规：主追方直接跨过中线抓另一边的人，裁判吹哨。|Foul: the active chaser steps across the centre lane to reach the other side.', shot: 0.55, score: [[0, say('违规示例', 'Foul example')]], banner: [[2.5, '跨越中线：犯规|Crossing the lane: foul', '#d6336c']], ring: [[2.2, [0, 0.05, -2.4], '#ff3b30', 0.5, 1.4]], snd: [[2.5, 'whistle']], who: m(idle, { a: [w(0.01, 3, 1), w(2.3, -0.4, -2.4), w(3.0, -0.8, -2.6), w(5, -0.8, -2.6)] }), act: [[2.8, 'u', 'armUp']], cam: { at: [0, 0.8, -2], az: 30, el: 30, dist: 9 } },
        { d: 4.8, c: '结束：两队各攻守两轮后，抓人多者胜。|The end: after both teams have chased and defended, more tags wins.', shot: 0.6, score: [[0, say('终场', 'Full time')]], banner: [[1.4, '追方胜|Chasers win', '#1668d6', 3]], snd: [[0.6, 'whistle'], [1.4, 'cheer']], who: { a: [w(0.01, 2.4, 0, { face: 90 })] }, act: [[1.6, 'a', 'cheer'], [1.8, 'c3', 'cheer'], [2.0, 'c4', 'cheer']] }
      ];
    }
  });

  /* ================= tug of war ================= */
  H.loops.tug = function (t) { return H.pose({ y: 0.76, lean: -0.5, head: 0.15, rh: [-0.08, 0.98, 0.42], lh: [0.04, 0.98, 0.25], rf: [-0.18, 0, 0.42], lf: [0.18, 0, 0.62] }); };
  H.loops.strain = function (t) { return H.pose({ y: 0.66 + Math.sin(t * 5) * 0.015, lean: -0.75, head: 0.3, rh: [-0.08, 0.96, 0.36], lh: [0.04, 0.96, 0.18], rf: [-0.18, 0, 0.58], lf: [0.18, 0, 0.74] }); };
  H.loops.hold = function () { return H.pose({ y: 0.92, lean: 0.05, rh: [-0.08, 0.98, 0.34], lh: [0.04, 0.98, 0.2], rf: [-0.16, 0, 0.12], lf: [0.16, 0, -0.1] }); };
  var TZ = [2.0, 2.7, 3.4, 4.1, 4.8, 5.5, 6.2, 6.9];
  H.sport({
    id: 'tug-of-war', fam: 'trad', region: 'europe', e: '🪢', n: '拔河|Tug of war',
    what: '两队各8人握同一根绳子，把对方拉过规定距离。|Two teams of eight pull one rope until one side is drawn the set distance.',
    how: ['各就各位拿起绳子。|Take up the rope.', '听到口令拉紧。|Take the strain.', '身体后倾、脚跟蹬地。|Lean back and dig your heels in.', '全队按同一节奏一起发力。|Pull together in rhythm.', '绳上标记过线即胜。|The mark crossing the line wins.'],
    rules: ['每队8人，按总体重分级。|Eight pullers, weighed as a team.', '室外拉过4米为胜。|Outdoors a pull is won by drawing 4 m.', '不准故意坐地。|No sitting on the ground.', '不准打结、缠身或锁绳。|No loops, wrapping or locking the rope.', '同一局两次警告即判负。|A third infringement after two cautions disqualifies.'],
    score: '通常三局两胜。|Usually best of three pulls.',
    fouls: ['坐地。|Sitting.', '锁绳或用身体卡绳。|Locking the rope.', '“划船式”反复后坐。|Rowing.'],
    field: '平整草地或室内专用垫，长约35米以上。|Level grass or an indoor mat at least 35 m long.', equip: '至少33.5米长、周长10–12.5厘米的绳子，专用鞋。|A rope at least 33.5 m long, 10–12.5 cm round, and pulling boots.',
    squad: '8人一队，另有教练。|Eight pullers and a coach.', time: '一局几秒到几分钟。|A pull lasts seconds to minutes.',
    hist: '几千年前就有的游戏，1900–1920年是奥运项目。|Ancient game; an Olympic event from 1900 to 1920.',
    year: 1900, place: ['巴黎, 法国|Paris, France', 48.86, 2.35],
    comps: ['世界拔河锦标赛|TWIF World Championships', '世界运动会|The World Games', '学校运动会|School sports days'],
    safety: '绝不把绳缠在手上或身上，断绳会造成重伤；用合格绳索。|Never wrap the rope round your hand or body; use a proper rope.',
    tips: ['重心低、背挺直。|Low and straight-backed.', '脚一起移动。|Step together.', '听“锚”和教练口令。|Follow the coach and the anchor.'],
    quiz: [['每队几人？|Pullers per team?', '8人|8', '3人|3', '20人|20', '按总体重分级。|Classed by team weight.'], ['室外要拉多远？|Outdoor pull distance?', '4米|4 m', '40厘米|40 cm', '40米|40 m', '室内标记不同。|Indoor markings differ.'], ['可以坐着拉吗？|May you pull sitting down?', '不可以|No', '可以|Yes', '只有最后一人|Anchor only', '故意坐地犯规。|Sitting is an infringement.']],
    calls: [['全队身体后倾一起后退。|Leaning back and stepping together.', false, '正确。|Correct.'], ['坐在地上顶住。|Sitting down to hold.', true, '犯规。|Infringement.'], ['把绳绕在前臂上。|Wrapping the rope round a forearm.', true, '禁止且危险。|Banned and dangerous.']],
    body: ['国际拔河联合会 TWIF 规则手册（2021）|Tug of War International Federation rules manual (2021)', 'https://cdn.shopify.com/s/files/1/0838/8677/files/2021-TWIF-Rules-Manual_Tug_of_War_International_Federation.pdf', '8人、4米、绳长与周长、体重级别、坐地/锁绳/划船犯规、口令顺序。|Eight pullers, 4 m, rope size, weight classes, sitting, locking and rowing, the commands.', '三局两胜、历史为一般知识。|Best of three and history are general knowledge.'],
    cmp: [8, 35, null, false], wiki: ['Tug of war', '拔河'], media: 'tug of war competition', ctrlName: '发力节奏|Rhythm', names: ['各拉各的|Out of time', '齐心发力|All together', '猛冲后仰|Lurching'], results: ['被拉走|Dragged', '拉过线|Wins', '滑倒|Slips'],
    view: { at: [0, 0.9, 0], dist: 13, az: 52, el: 17 }, top: { dist: 40, at: [0, 0, 0] }, ump: [5, 2, 0], eye: 'a0', sound: 'crowd', shadow: 14, close: { follow: 'a0', az: 90, el: 8, dist: 4.6 },
    things: [{ id: 'rope', pos: [0, 0, 0], make: function (K) { var g = K.group([0, 0, 0]); K.cyl(0.03, 0.03, 16, K.m.matte('#c99a5b'), [0, 0.99, 0], { p: g, rx: PI / 2 }); [['#d62828', 0], ['#ffffff', 2], ['#ffffff', -2]].forEach(function (q) { K.cyl(0.045, 0.045, 0.16, K.m.matte(q[0]), [0, 0.99, q[1]], { p: g, rx: PI / 2 }); }); return g; } }],
    players: TZ.map(function (z, i) { return H.pl('a' + i, 'r', [i % 2 ? 0.14 : -0.14, z], { base: 'hold', face: 180, i: i % 5, long: true }); }).concat(TZ.map(function (z, i) { return H.pl('b' + i, 'b', [i % 2 ? -0.14 : 0.14, -z], { base: 'hold', face: 0, i: (i + 2) % 5, long: true }); })).concat([H.official('u', [2.6, 0], -90)]),
    venue: function (K, V) {
      grass(K, V); V.field({ w: 10, l: 30, margin: 2, tex: 'grass', color: '#63a84a', marginColor: '#569341', y: 0.004, draw: function (g) { g.line(-2.5, 0, 2.5, 0, 0.1, '#ffffff'); [-4, 4].forEach(function (z) { g.line(-1.5, z, 1.5, z, 0.05, '#ffd43b'); }); } });
      V.stands({ w: 14, l: 24, rows: 4, sides: 'w' });
      K.label('中线|Centre line', [1.8, 0.2, 0], { to: 1 }); K.label('红色中心标记|Red centre mark', [0, 1.6, 0], { to: 1 });
    },
    play: function (v) {
      function all(rz, ax, bx) {
        /* rz = [[t, dz]]: everyone moves with the rope; ax/bx are loop names by time */
        var who = { rope: rz.map(function (k) { return w(k[0], 0, k[1]); }) };
        TZ.forEach(function (z, i) {
          who['a' + i] = rz.map(function (k) { return w(k[0], i % 2 ? 0.14 : -0.14, z + k[1], { face: 180 }); });
          who['b' + i] = rz.map(function (k) { return w(k[0], i % 2 ? -0.14 : 0.14, -z + k[1], { face: 0 }); });
          ax.forEach(function (q) { who['a' + i].push([q[0], null, { base: q[1] }]); }); bx.forEach(function (q) { who['b' + i].push([q[0], null, { base: q[1] }]); });
          who['a' + i].sort(function (p, q) { return p[0] - q[0]; }); who['b' + i].sort(function (p, q) { return p[0] - q[0]; });
        });
        return who;
      }
      var res = [{ c: '各拉各的：力量使不到一起，绳子一点点被蓝队拉走。|Out of time: the strength cancels out and Blue walks the rope away.', b: '蓝队胜|Blue wins', col: '#e8590c', rz: [[0.01, 0], [1.2, 0.1], [2.0, -0.6], [3.0, -1.5], [4.2, -2.8], [5.0, -4.0]], a: 'tug', bl: 'strain' },
        { c: '八人同一节奏：低身、蹬腿、一起退步——中心标记过线！|Eight as one: sit low, drive the legs and step back together. The mark crosses!', b: '红队胜|Red wins', col: '#2f9e44', rz: [[0.01, 0], [1.2, -0.1], [2.0, 0.5], [3.0, 1.6], [4.2, 2.9], [5.0, 4.0]], a: 'strain', bl: 'tug' },
        { c: '猛地后仰用力过头，脚下打滑坐到地上——犯规又丢距离。|Lurching back too hard, the team slips onto the ground, giving up ground.', b: '滑倒：蓝队胜|Slip: Blue wins', col: '#d9480f', rz: [[0.01, 0], [1.4, 1.2], [1.9, 1.3], [3.0, -0.6], [4.2, -2.6], [5.0, -4.0]], a: 'strain', bl: 'strain' }][v - 1];
      var s3who = all(res.rz, [[0.01, res.a]], [[0.01, res.bl]]);
      if (v === 3) TZ.forEach(function (z, i) { s3who['a' + i].push([1.9, null, { base: 'floor' }]); s3who['a' + i].sort(function (p, q) { return p[0] - q[0]; }); });
      return [
        { d: 4.8, c: '开始：裁判喊“拿起绳子、拉紧、稳住、拉！”|Start: "Pick up the rope. Take the strain. Steady. Pull!"', shot: 0.75, score: [[0, say('第1局', 'Pull 1')]], snd: [[3.4, 'whistle']], who: all([[0.01, 0]], [[0.01, 'hold'], [1.6, 'tug']], [[0.01, 'hold'], [1.6, 'tug']]), act: [[1.6, 'u', 'armsOut', { dur: 1.2 }], [3.4, 'u', 'armUp', { dur: 1 }]] },
        { d: 5.4, c: '对峙：双方身体后倾、脚跟蹬地，绳子绷得笔直，谁先松一口气就会被拉动。|Stalemate: both teams lean back on their heels; whoever eases first gives ground.', shot: 0.5, score: [[0, say('僵持', 'Holding')]], who: all([[0.01, 0], [1.6, 0.35], [3.2, -0.3], [4.6, 0.15], [5.4, 0]], [[0.01, 'strain']], [[0.01, 'strain']]), cam: { at: [0, 0.8, 3.4], az: 82, el: 9, dist: 7.5 } },
        { d: 5.4, c: res.c, shot: v === 3 ? 0.5 : 0.7, who: s3who, banner: [[4.4, res.b, res.col]], score: [[4.4, res.b]], snd: [[4.4, 'cheer']], cam: { at: [0, 0.8, 0], az: 56, el: 18, dist: 13 } },
        { d: 5, c: '犯规示例：红队有人故意坐在地上顶住——裁判警告。|Foul: a red puller sits on the ground to hold the rope. A caution.', shot: 0.55, score: [[0, say('违规示例', 'Foul example')]], banner: [[2.4, '坐地：警告|Sitting: caution', '#d6336c']], snd: [[2.4, 'whistle']], ring: [[2.0, [0, 0.05, 2.1], '#ff3b30', 0.5, 1.4]], who: (function () { var o = all([[0.01, 0]], [[0.01, 'strain']], [[0.01, 'strain']]); o.a0.push([1.4, null, { base: 'floor' }]); return o; })(), act: [[2.4, 'u', 'armOut']], cam: { at: [0, 0.6, 2.4], az: 78, el: 10, dist: 5.4 } },
        { d: 4.8, c: '结束：胜方举手庆祝，双方握手。|The end: the winners celebrate and the teams shake hands.', shot: 0.6, score: [[0, say('红队 2 : 0', 'Red 2 : 0')]], banner: [[1.4, '红队胜|Red wins', '#1668d6', 3]], snd: [[1.2, 'cheer']], who: all([[0.01, 0]], [[0.01, 'ready']], [[0.01, 'ready']]), act: TZ.map(function (z, i) { return [1.6 + i * 0.1, 'a' + i, 'cheer']; }) }
      ];
    }
  });

  /* ================= gasing ================= */
  function top(id, col) {
    return function (K) {
      var g = K.group([0, 0, 0]), made = H.equip(K, 'gasing', {}); g.add(made.obj); made.obj.scale.setScalar(1.5); made.obj.position.y = 0.135;
      K.torus(0.105, 0.012, K.m.matte(col), [0, 0.165, 0], { p: made.obj.parent, rx: PI / 2 });
      return g;
    };
  }
  H.sport({
    id: 'gasing', fam: 'trad', region: 'asia', e: '🪀', n: '马来陀螺|Gasing',
    what: '用绳子抛出沉重的木陀螺，比谁转得久，或撞击对方陀螺。|Heavy wooden tops launched with a cord: spin longest, or strike the other top.',
    how: ['把绳子紧紧缠在陀螺上。|Wind the cord tightly round the top.', '侧身挥臂抛出并猛拉绳子。|Swing side-on and snap the cord back.', '“uri”比旋转时间。|In uri, spin the longest.', '“pangkah”用自己的陀螺击打对方。|In pangkah, strike the opponent’s top.', '高手用木板铲起陀螺放到台座上。|Experts scoop the top onto a stand.'],
    rules: ['常见两种玩法：uri（比久）和 pangkah（撞击）。|Two common forms: uri (endurance) and pangkah (striking).', '要在投掷线后出手（各地细则不同）。|Throw from behind the line (details vary).', '场地清空旁观者。|Keep spectators clear.', '裁判计时。|A referee times the spin.'],
    score: 'uri 按时间；pangkah 按把对方击停或击出。|Uri by time; pangkah by stopping or knocking out the rival.',
    fouls: ['踩过投掷线。|Stepping over the throwing line.', '旁人干扰陀螺。|Touching a spinning top.', '人群未清空就抛。|Throwing with people too close.'],
    field: '平整的泥地圈。|A level patch of packed earth.', equip: '木陀螺（可重数公斤）、绳子、木铲和台座。|Wooden tops (some weigh kilos), cord, scoop and stand.',
    squad: '个人或村队。|Individuals or village teams.', time: '好陀螺可转很久，有时超过一小时。|A good top can spin very long, sometimes over an hour.',
    hist: '马来西亚传统游戏，在吉兰丹、登嘉楼、马六甲等地流行；2009年列为国家遗产。|A Malaysian game popular in Kelantan, Terengganu and Melaka; listed as national heritage in 2009.',
    year: 1500, place: ['吉兰丹, 马来西亚|Kelantan, Malaysia', 6.12, 102.24],
    comps: ['州际陀螺赛|State gasing tournaments', '丰收节庆典|Harvest festivals', '马来西亚传统游戏节|Festival Permainan Malaysia'],
    safety: '陀螺重且硬，抛掷时所有人退后，小孩用小号软陀螺。|Heavy and hard: everyone stands back; children use small light tops.',
    tips: ['缠绳要紧而均匀。|Wind tight and even.', '出手时手腕后拉。|Snap the wrist back.', '先用小陀螺练习。|Practise with a small top.'],
    quiz: [['uri 比什么？|Uri tests?', '谁转得久|Longest spin', '谁扔得远|Longest throw', '谁画得美|Best painting', '另一种叫 pangkah。|The other form is pangkah.'], ['pangkah 是什么？|Pangkah is?', '撞击对方陀螺|Striking the rival top', '比重量|Weighing', '比颜色|Comparing colours', '进攻玩法。|The attacking form.'], ['哪里很流行？|Where is it popular?', '吉兰丹、登嘉楼|Kelantan and Terengganu', '冰岛|Iceland', '秘鲁|Peru', '马来半岛东海岸。|The east coast.']],
    calls: [['站在投掷线后抛出。|Throwing from behind the line.', false, '正确。|Correct.'], ['用脚碰转动中的对方陀螺。|Touching the rival top with a foot.', true, '干扰犯规。|Interference.'], ['观众还在圈里就抛。|Throwing while people are in the ring.', true, '危险，必须停止。|Dangerous: stop.']],
    body: ['马来西亚国家遗产局 传统游戏介绍（无统一国际规则）|Malaysia’s National Heritage Department on traditional games (no single rulebook)', 'https://www.heritage.gov.my/en/pengenalan-cawangan-adat-budaya/permainan-tradisi.html', '流行地区、uri 与 pangkah 两种玩法、2009年列为遗产。|Where it is played, uri and pangkah, heritage listing in 2009.', '投掷线、犯规和器材细节为一般知识，各地规则不同。|Lines, fouls and equipment detail are general knowledge and vary by place.'],
    cmp: [1, null, null, false], wiki: ['Gasing', '陀螺'], media: 'gasing Malaysia spinning top', ctrlName: '抛掷力度|Throw', names: ['偏了|Off target', '正中|Direct hit', '太高|Too high'], results: ['没打中|Miss', '击倒对方|Knocked out', '弹开|Glances off'],
    view: { at: [0, 0.5, 0], dist: 5, az: 72, el: 22 }, top: { dist: 11 }, ump: [-2.4, 1.6, 0.4], eye: 'a', sound: 'crowd', hitSound: 'clack', shadow: 6, close: { follow: 't1', az: 60, el: 30, dist: 1.5 },
    things: [{ id: 't1', pos: [0, 0, -5], make: top('t1', '#d62828') }, { id: 't2', pos: [0, 0, -5], make: top('t2', '#1d4ed8') }],
    players: [H.pl('a', 'r', [0.3, 2.2], { face: 180, long: true }), H.pl('b', 'b', [-1.5, 1.8], { face: 150, long: true }), H.official('u', [-2.2, -0.6], 90)],
    venue: function (K, V) {
      grass(K, V); K.cyl(2.6, 2.6, 0.02, K.m.matte('#c28e5c'), [0, 0.0, 0], { seg: 48 }); K.torus(1.2, 0.025, K.m.matte('#f8f9fa'), [0, 0.02, 0], { rx: PI / 2 }); K.box(3, 0.015, 0.07, K.m.matte('#f8f9fa'), [0, 0.02, 1.9], { r: 0 });
      palms(K, [[-6, -5], [5, -7], [-8, 2], [7, -2]]);
      K.label('投掷线|Throwing line', [1.4, 0.15, 1.9], { to: 1 }); K.label('目标圈|Target ring', [1.2, 0.1, 0], { to: 1 });
      var spin = [function (S) { return { t1: S.tau > 99, t2: false }; }];
      K.on(function (S, play) {
        ['t1', 't2'].forEach(function (id) {
          var a = play.actors[id]; if (!a || !a.track) return;
          var rot = a.track.rot, still = rot[0] > 0.6 || rot[2] > 0.6;
          var inner = a.obj.children[0]; inner.rotation.y = still ? 0 : S.t * 23;
          inner.rotation.z = still ? 0 : Math.sin(S.t * 7 + (id === 't2' ? 2 : 0)) * 0.035;
        });
      });
    },
    play: function (v) {
      function th(t, x, y, z, o) { return [t, [x, y, z], o || {}]; }
      var res = [{ c: '力度方向偏了：蓝陀螺落在旁边，红陀螺照转不误。|Off line: Blue’s top lands wide and Red’s keeps spinning.', b: '没打中|Miss', col: '#e8590c' },
        { c: '正中目标！红陀螺被撞翻滚出圈外，蓝陀螺还在转。|A direct hit: the red top is knocked flying while Blue’s spins on.', b: '击倒对方！蓝胜|Knocked out: Blue wins', col: '#2f9e44' },
        { c: '抛得太高：砸在边上弹开，两只都晃了晃。|Too high: it clips the top and bounces off; both wobble on.', b: '擦边弹开|Glancing hit', col: '#1971c2' }][v - 1];
      var up = [th(0.01, -1.3, 1.25, 1.55), th(1.6, -1.3, 1.25, 1.55)];
      var s3t2 = up.concat(v === 1 ? [th(2.3, 0.8, 0, -0.5, { arc: 0.5 })] : v === 2 ? [th(2.3, 0.02, 0.06, 0, { arc: 0.5 }), th(2.9, 0.45, 0, 0.35, { arc: 0.15 })] : [th(2.3, 0.1, 0.25, 0, { arc: 1.3 }), th(3.0, 0.75, 0, -0.2, { arc: 0.3 })]);
      var s3t1 = v === 2 ? [th(0.01, 0, 0, 0), th(2.3, 0, 0, 0), th(3.3, -1.7, 0.1, -0.9, { arc: 0.4, rot: [1.6, 0, 0.6] })] : [th(0.01, 0, 0, 0)];
      var hold = { base: 'ready' };
      return [
        { d: 5, c: '缠绳：把绳子从尖端向上紧紧绕在陀螺上。|Wind the cord tightly from the point upwards.', shot: 0.5, score: [[0, say('准备', 'Ready')]], who: { t1: [th(0.01, 0.02, 1.08, 1.82)], t2: [th(0.01, -1.3, 0.95, 1.55)] }, act: [[2.5, 'a', 'pose', { p: { rh: [-0.05, 1.12, 0.5], lh: [0.1, 1.05, 0.42], lean: 0.25 }, dur: 5, hold: true }]], cam: { at: [0.1, 1.05, 1.9], az: 78, el: 10, dist: 2.6 } },
        { d: 5, c: '抛掷（uri）：侧身挥臂抛出，绳子猛地回拉，陀螺落地直立高速旋转。|Launch: swing, throw and snap the cord; the top lands upright, spinning fast.', shot: 0.6, slow: 0.7, score: [[0, say('uri 计时', 'Uri: timing')]], who: { t1: [th(0.01, 0.55, 1.2, 2.3), th(1.4, 0.55, 1.2, 2.3), th(2.0, 0, 0, 0, { arc: 0.35 })], t2: [th(0.01, -1.3, 0.95, 1.55)] }, act: [[1.4, 'a', 'thrust', { dur: 1.1, touch: false }]], snd: [[1.4, 'swish'], [2.0, 'clack']] },
        { d: 5.4, c: res.c, shot: 0.6, slow: 0.45, who: { t1: s3t1, t2: s3t2 }, act: [[1.6, 'b', 'thrust', { dur: 1.1, touch: false }]], banner: [[3.2, res.b, res.col]], score: [[3.2, res.b]], snd: [[1.6, 'swish'], [2.3, v === 1 ? 'thud' : 'clack'], [3.2, 'cheer']], cam: { at: [0, 0.3, 0], az: 80, el: 24, dist: 3.6 } },
        { d: 5, c: '犯规示例：踩过投掷线进圈抛掷，这一抛作废。|Foul: stepping over the line to throw. The throw does not count.', shot: 0.55, score: [[0, say('违规示例', 'Foul example')]], banner: [[2.4, '踩线：无效|Over the line: no throw', '#d6336c']], snd: [[2.4, 'whistle']], ring: [[2.0, [0.3, 0.03, 1.5], '#ff3b30', 0.35, 1.4]], who: { a: [w(0.01, 0.3, 2.4), w(1.6, 0.3, 1.45)], t1: [th(0.01, 0.6, 1.2, 2.45), th(1.6, 0.6, 1.2, 1.5), th(2.2, 0.4, 0, -0.3, { arc: 0.3 })], t2: [th(0.01, -1.3, 0.95, 1.55)] }, act: [[1.7, 'a', 'thrust', { dur: 1, touch: false }], [2.6, 'u', 'armOut']] },
        { d: 5, c: '结束：最后还在转的陀螺获胜；高手用木板铲起它放在台座上继续转。|The end: the last top spinning wins; experts scoop it onto a stand to spin on.', shot: 0.6, score: [[0, say('胜者：红', 'Winner: Red')]], banner: [[1.8, '红方转得最久|Red spins longest', '#1668d6', 3]], snd: [[1.8, 'cheer']], who: { t1: [th(0.01, 0, 0, 0)], t2: [th(0.01, 0.6, 0.05, -0.4, { rot: [1.5, 0, 0.3] })] }, act: [[2.0, 'a', 'cheer']], cam: { at: [0, 0.6, 0.5], az: 76, el: 18, dist: 4.4 } }
      ];
    }
  });

  /* ================= wau (kite flying) ================= */
  function kite(col) {
    return function (K) {
      var g = K.group([0, 0, 0]);
      var c = document.createElement('canvas'); c.width = 512; c.height = 640; var x = c.getContext('2d');
      function path() { x.beginPath(); x.moveTo(256, 20); x.bezierCurveTo(300, 90, 330, 110, 500, 120); x.bezierCurveTo(470, 260, 370, 300, 290, 300); x.bezierCurveTo(300, 330, 310, 350, 320, 360); x.bezierCurveTo(470, 380, 500, 500, 440, 620); x.bezierCurveTo(400, 510, 330, 470, 256, 470); x.bezierCurveTo(182, 470, 112, 510, 72, 620); x.bezierCurveTo(12, 500, 42, 380, 192, 360); x.bezierCurveTo(202, 350, 212, 330, 222, 300); x.bezierCurveTo(142, 300, 42, 260, 12, 120); x.bezierCurveTo(182, 110, 212, 90, 256, 20); x.closePath(); }
      path(); x.fillStyle = col; x.fill(); x.save(); path(); x.clip();
      x.strokeStyle = '#ffd43b'; x.lineWidth = 9; for (var i = 1; i < 6; i++) { x.beginPath(); x.arc(256, 170, i * 46, 0, 2 * PI); x.stroke(); x.beginPath(); x.arc(256, 500, i * 34, 0, 2 * PI); x.stroke(); }
      x.fillStyle = '#2f9e44'; for (i = 0; i < 12; i++) { var a = i * PI / 6; x.beginPath(); x.ellipse(256 + Math.cos(a) * 92, 170 + Math.sin(a) * 92, 30, 13, a, 0, 2 * PI); x.fill(); }
      x.fillStyle = '#f8f9fa'; x.beginPath(); x.arc(256, 170, 34, 0, 2 * PI); x.fill(); x.restore(); path(); x.strokeStyle = '#3b2a14'; x.lineWidth = 8; x.stroke();
      var t = new T.CanvasTexture(c); if (T.sRGBEncoding) t.encoding = T.sRGBEncoding;
      var mesh = new T.Mesh(new T.PlaneGeometry(2.6, 3.25), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.3, side: T.DoubleSide })); g.add(mesh);
      K.rod([0, -1.5, -0.02], [0, 1.6, -0.02], 0.02, K.m.wood('#b5793f'), { p: g });
      K.tube([[-1.3, 1.1, -0.04], [0, 1.95, -0.04], [1.3, 1.1, -0.04]], 0.02, K.m.wood('#b5793f'), { p: g });
      return g;
    };
  }
  H.sport({
    id: 'wau', fam: 'trad', region: 'asia', e: '🪁', n: '马来风筝 Wau|Wau (Malaysian kite)',
    what: '马来西亚传统大风筝，比放飞高度、稳定、声音和造型之美。|Malaysia’s great traditional kites, judged on height, steadiness, sound and beauty.',
    how: ['背对风站好。|Stand with your back to the wind.', '助手把风筝举起松手。|A helper holds the kite up and releases.', '收线让它爬升，有风就放线。|Pull to climb; let out line in gusts.', '稳住，让弓弦发出嗡嗡声。|Hold steady so the bow hums.', '裁判按标准打分。|Judges score it.'],
    rules: ['在指定区域、限定时间内放飞。|Fly from the marked area within the time.', '比赛看高度（角度）、稳定和声音等。|Judged on flying angle, steadiness and sound, among others.', '远离电线、道路和机场。|Stay clear of power lines, roads and airports.', '具体评分因赛会而异。|Exact scoring differs by festival.'],
    score: '裁判评分（飞行、声音、工艺等）。|Judges’ marks for flight, sound and craft.',
    fouls: ['超时未升空。|Failing to launch in time.', '缠住别人的线。|Tangling another line.', '出放飞区。|Leaving the flying area.'],
    field: '开阔平地或海边。|An open field or beach.', equip: '竹骨彩纸风筝（月亮形 wau bulan 等）、线和弓。|Bamboo and paper kite (such as wau bulan), line and hummer bow.',
    squad: '一队几人。|Small teams.', time: '每轮几分钟到十几分钟。|A round lasts some minutes.',
    hist: '马来历史把它与马六甲王子联系起来；渔民曾用它看天气。2009年以“马来西亚传统风筝”列为国家遗产。|Malay history links it to a Melaka prince; fishermen read the weather with it. National heritage since 2009.',
    year: 1500, place: ['巴西古当, 马来西亚|Pasir Gudang, Malaysia', 1.47, 103.9],
    comps: ['巴西古当世界风筝节|Pasir Gudang World Kite Festival', '吉兰丹风筝赛|Kelantan kite competitions', '传统游戏节|Traditional games festivals'],
    safety: '雷雨天和电线附近绝不放风筝；戴手套防线割手。|Never fly in thunderstorms or near wires; gloves stop line cuts.',
    tips: ['风稳时起飞。|Launch in a steady breeze.', '线拉得太紧就放一点。|Give line if it pulls hard.', '眼看风筝头。|Watch the nose.'],
    quiz: [['常见的 wau 有哪种？|A well-known wau?', '月亮风筝 wau bulan|Wau bulan', '龙舟|Dragon boat', '陀螺|Gasing', '还有 wau kucing 等。|Also wau kucing and others.'], ['嗡嗡声来自哪里？|What makes the hum?', '绑在上面的弓|A bow on the kite', '电池|A battery', '观众|The crowd', '风吹弓弦。|Wind across the string.'], ['什么地方不能放？|Where must you not fly?', '电线附近|Near power lines', '海边|On a beach', '草地|On a field', '有触电危险。|Electrocution risk.']],
    calls: [['两队风筝线缠在一起。|Two teams’ lines tangle.', true, '妨碍对方，按赛会规定处理。|Interference.'], ['在划定区域内放飞。|Flying within the marked area.', false, '正确。|Correct.'], ['靠近高压线起飞。|Launching near high-voltage lines.', true, '严禁。|Forbidden.']],
    body: ['马来西亚国家遗产局 传统游戏介绍（无统一国际规则）|Malaysia’s National Heritage Department (no single rulebook)', 'https://www.heritage.gov.my/en/pengenalan-cawangan-adat-budaya/permainan-tradisi.html', '渔民看天气、马六甲传说、三种常见风筝、发声弓、2009年列为遗产。|Weather use, the Melaka story, three well-known kites, the humming bow, heritage listing.', '比赛评分与犯规为一般知识，各赛会不同。风筝图案为原创示意。|Judging and fouls are general knowledge and vary; the kite artwork is our own illustration.'],
    cmp: [null, null, null, false], wiki: ['Wau bulan', '风筝'], media: 'wau bulan kite Malaysia', ctrlName: '线的松紧|Line tension', names: ['太松|Too slack', '刚好|Just right', '太紧|Too tight'], results: ['下坠|Sinks', '高飞稳定|High and steady', '打转俯冲|Dives'],
    view: { at: [0, 6, -7], dist: 22, az: 68, el: -4 }, top: { dist: 40 }, ump: [-4, 1.8, 2], look: [0, 12, -16], eye: 'a', sound: 'crowd', shadow: 14, close: { follow: 'kite', az: 20, el: -10, dist: 6.5 },
    things: [{ id: 'kite', pos: [0.6, 1.9, -4], make: kite('#c92a2a') }, { id: 'kite2', pos: [8, 12, -18], make: kite('#1d4ed8') }],
    players: [H.pl('a', 'r', [0, 2], { face: 180, long: true, longSleeves: true }), H.pl('h', 'r', [0.6, -4], { face: 0, long: true, i: 2 }), H.official('u', [-4, 1], 90)],
    venue: function (K, V) {
      var M = K.m; V.ground({ tex: 'grass', color: '#77b255', size: 260 }); K.box(200, 0.02, 24, M.matte('#e7d3a1'), [0, 0.0, -38], { r: 0 }); K.box(200, 0.02, 90, M.matte('#4aa3d8'), [0, -0.002, -94], { r: 0 });
      K.box(200, 0.02, 90, M.matte('#77b255'), [0, -0.005, 20], { r: 0 }); palms(K, [[-12, -10], [13, -14], [-16, 6], [15, 4], [-10, -22]]);
      var lineMat = M.matte('#495057'), l1 = K.cyl(0.012, 0.012, 1, lineMat, [0, 1, 0]), l2 = K.cyl(0.012, 0.012, 1, lineMat, [0, 1, 0]);
      var p = new T.Vector3(), q = new T.Vector3(), up = new T.Vector3(0, 1, 0), d = new T.Vector3();
      function join(mesh, a, b) { d.copy(b).sub(a); var L = d.length() || 0.01; mesh.position.copy(a).addScaledVector(d, 0.5); mesh.scale.set(1, L, 1); mesh.quaternion.setFromUnitVectors(up, d.normalize()); }
      K.on(function (S, play) { var a = play.actors.a; if (!a) return; a.a.limbs.rh.hand.getWorldPosition(p); q.copy(play.actors.kite.obj.position).add(new T.Vector3(0, -0.4, 0.05)); join(l1, p, q); p.set(9, 0.2, 4); q.copy(play.actors.kite2.obj.position).add(new T.Vector3(0, -0.4, 0.05)); join(l2, p, q); });
    },
    play: function (v) {
      function k(t, x, y, z, roll, o) { return [t, [x, y, z], m({ rot: [-0.25, 0, roll || 0] }, o || {})]; }
      var far = [k(0.01, 8, 12, -18), k(2.5, 9, 12.6, -18, 0.08), k(5.6, 7.6, 11.8, -18, -0.08)];
      var res = [{ c: '线太松：风筝没有迎风角度，摇摇晃晃往下掉。|Too slack: the kite loses its angle to the wind and sinks.', b: '下坠|Sinking', col: '#e8590c', k: [k(0.01, 0, 8, -10), k(1.4, -1, 8.4, -11, 0.3), k(2.8, 1, 5.6, -10, -0.4), k(4.2, -0.6, 3.4, -9, 0.5), k(5.4, 0, 2.0, -8, 0.9)] },
        { c: '松紧恰当：风筝高高升起，稳稳停住，弓弦嗡嗡作响。|Just right: it climbs high, sits dead steady and the bow hums.', b: '高而稳！高分|High and steady: top marks', col: '#2f9e44', k: [k(0.01, 0, 8, -10), k(2.0, 0.2, 11.4, -12, 0.05), k(4.0, 0, 13.6, -12.6, -0.03), k(5.4, 0, 13.8, -12.6)] },
        { c: '拉得太紧：风一大风筝失控打转、斜冲下来。|Too tight: a gust spins it into a dive.', b: '打转俯冲|Spinning dive', col: '#d9480f', k: [k(0.01, 0, 8, -10), k(1.4, 1.6, 10.6, -11, 0.4), k(2.4, 3.2, 9.6, -11, 2.0), k(3.4, 2.4, 6.4, -10, 4.2), k(4.6, 1.2, 3.0, -9, 6.6)] }][v - 1];
      return [
        { d: 5, c: '起飞：助手举起风筝，风来了就松手，放风筝的人收线。|Launch: the helper lets go into the breeze as the flyer pulls.', shot: 0.65, score: [[0, say('起飞', 'Launch')]], who: { kite: [k(0.01, 0.6, 1.9, -3.6), k(1.6, 0.6, 1.9, -3.6), k(5, 0, 7.6, -9.4)], kite2: far }, act: [[1.4, 'h', 'pose', { p: { rh: [-0.3, 2.0, 0.3], lh: [0.3, 2.0, 0.3] }, dur: 2.8 }], [2.6, 'a', 'pose', { p: { rh: [-0.15, 1.6, 0.3], lh: [0.2, 1.3, 0.35], lean: -0.15 }, dur: 2.4, hold: true }]], cam: { at: [0, 3.2, -3], az: 70, el: 4, dist: 12 } },
        { d: 5.6, c: '爬升：一拉一放，让风筝一节一节往上走。|Climbing: pull and give line, and it steps higher each time.', shot: 0.6, score: [[0, say('爬升', 'Climbing')]], who: { kite: [k(0.01, 0, 7.6, -9.4), k(1.4, 0.5, 9.4, -10.4, 0.12), k(2.6, -0.3, 8.8, -10.6, -0.1), k(4.0, 0.2, 11.2, -11.8, 0.08), k(5.6, 0, 12, -12)], kite2: far }, act: [[1.2, 'a', 'pose', { p: { rh: [-0.15, 1.25, 0.15], lean: -0.2 }, dur: 1.2 }], [3.8, 'a', 'pose', { p: { rh: [-0.15, 1.25, 0.15], lean: -0.2 }, dur: 1.2 }]], snd: [[1.4, 'swish'], [4.0, 'swish']] },
        { d: 5.4, c: res.c, shot: v === 1 ? 0.75 : 0.55, who: { kite: res.k, kite2: far }, banner: [[3.6, res.b, res.col]], score: [[3.6, res.b]], snd: [[3.6, v === 2 ? 'cheer' : 'beep']] },
        { d: 5.6, c: '违规示例：风筝飘过去缠住了别队的线。|Foul: drifting across and tangling another team’s line.', shot: 0.6, score: [[0, say('违规示例', 'Foul example')]], banner: [[3.0, '缠线：妨碍对手|Tangled lines: interference', '#d6336c']], snd: [[3.0, 'whistle']], who: { kite: [k(0.01, 0, 12, -12), k(3.0, 6.8, 11.4, -16.5, 0.5), k(5.6, 6.4, 8.6, -15, 1.1)], kite2: [k(0.01, 8, 12, -18), k(3.0, 7.8, 11.8, -18, -0.2), k(5.6, 6.8, 9.4, -16, -0.9)] }, cam: { at: [4, 8, -12], az: 40, el: -6, dist: 18 } },
        { d: 5, c: '结束：时间到，裁判打分后收线。|The end: judges mark, then the line is wound in.', shot: 0.6, score: [[0, say('评分 9.2', 'Score 9.2')]], banner: [[1.8, '红队风筝获胜|Red kite wins', '#1668d6', 3]], snd: [[1.8, 'cheer']], who: { kite: [k(0.01, 0, 13.6, -12.6), k(5, 0, 12.2, -11.6)], kite2: far }, act: [[2.0, 'a', 'cheer'], [2.0, 'h', 'cheer']] }
      ];
    }
  });

  /* ================= chapteh ================= */
  var equip0 = H.equip;
  H.equip = function (K, type, o) {
    if (type !== 'chapteh') return equip0(K, type, o);
    var g = K.group([0, 0, 0]), M = K.m;
    K.cyl(0.035, 0.04, 0.025, M.matte('#8a4a22'), [0, -0.03, 0], { p: g });
    K.cyl(0.03, 0.03, 0.012, M.matte('#111827'), [0, -0.012, 0], { p: g });
    ['#d62828', '#ffd43b', '#1d4ed8', '#2f9e44', '#e8590c', '#7048e8'].forEach(function (c, i) { var a = i * PI / 3, f = K.box(0.03, 0.13, 0.005, M.matte(c), [Math.cos(a) * 0.035, 0.05, Math.sin(a) * 0.035], { p: g }); f.rotation.set(Math.sin(a) * 0.45, -a, -Math.cos(a) * 0.45); });
    g.scale.setScalar(1.35);
    return { obj: g };
  };
  H.sport({
    id: 'chapteh', fam: 'trad', region: 'asia', e: '🪶', n: '踢毽子（Chapteh）|Chapteh',
    what: '用脚把带羽毛的毽子不停踢起，不让它落地。|Keep a feathered shuttlecock in the air with your feet.',
    how: ['手持毽子与手臂同高松手。|Drop it from arm’s length.', '用脚内侧向上踢。|Kick it up with the inside of the foot.', '连续踢，每踢一下算1分。|Each kick counts one.', '围圈互传是合作玩法。|In a circle, pass it to friends.', '落地就换人。|When it drops, the next player goes.'],
    rules: ['不能用手接住。|No catching with the hands.', '毽子落地该回合结束。|The turn ends when it lands.', '每踢一下得1分，多者胜。|One point a kick; most wins.', '可约定用脚内侧、外侧、脚背等花样。|Players may agree on trick kicks.'],
    score: '连续踢的次数。|The number of kicks in a row.',
    fouls: ['用手接。|Catching with the hands.', '落地后继续数。|Counting after it lands.', '干扰别人。|Disturbing the kicker.'],
    field: '任何空地。|Any open space.', equip: '毽子：橡胶片底座加羽毛。|A chapteh: rubber discs with feathers.',
    squad: '单人或围圈。|Solo or in a circle.', time: '踢到落地为止。|Until it drops.',
    hist: '源自中国汉代的踢毽，在新加坡、马来西亚是经典童年游戏。|From the Chinese shuttlecock game of the Han era; a childhood classic in Singapore and Malaysia.',
    year: 100, place: ['中国 / 东南亚|China and Southeast Asia', 1.35, 103.82],
    comps: ['毽球锦标赛（网式）|Shuttlecock (jianzi) championships', '社区踢毽挑战赛|Community capteh challenges', '学校传统游戏日|School heritage days'],
    safety: '穿鞋，留出空间，先热身。|Wear shoes, keep space and warm up.',
    tips: ['膝盖外翻，用脚内侧。|Turn the knee out and use the instep.', '踢到腰高就够。|Waist height is enough.', '盯住橡胶底座。|Watch the base.'],
    quiz: [['怎么算分？|How do you score?', '每踢一下1分|One per kick', '踢得远|Distance', '接住次数|Catches', '落地结束。|The turn ends when it falls.'], ['能用手接吗？|May you catch it?', '不能|No', '能|Yes', '最后一下可以|On the last kick', '只能用脚等。|Feet, not hands.'], ['中国叫它什么？|Its Chinese name?', '毽子|Jianzi', '陀螺|Tuoluo', '风筝|Fengzheng', '历史很长。|A very old game.']],
    calls: [['用脚背踢起继续。|Flicking it up with the top of the foot.', false, '可以。|Fine.'], ['快落地时用手抓住。|Grabbing it just before it lands.', true, '违规，回合结束。|The turn is over.'], ['落地后捡起接着数。|Picking it up and counting on.', true, '重新从零开始。|Start again from zero.']],
    body: ['新加坡国家博物馆 传统游戏玩法说明（无统一规则机构）|National Museum of Singapore instructions for old-school games (no single rule body)', 'https://www.nhb.gov.sg/nationalmuseum/-/media/nms2017/documents/school-programmes/visual-instructions-for-old-school-games.ashx?la=en', '臂高松手、脚踢得分、落地结束、不能用手、围圈玩法。|Drop from arm’s length, a point a kick, ends on landing, no hands, circle play.', '历史与花样为一般知识。|History and tricks are general knowledge.'],
    cmp: [1, null, null, false], wiki: ['Jianzi', '毽子'], media: 'chapteh kicking', ctrlName: '踢的方向|Kick angle', names: ['偏前|Too far forward', '正上方|Straight up', '太高|Too high'], results: ['够不到|Out of reach', '接着踢|Rally goes on', '漂亮救起|Saved behind'],
    view: { at: [0, 0.9, -0.3], dist: 4.4, az: 72, el: 10 }, top: { dist: 9 }, ump: [-2.4, 1.6, 0.4], eye: 'a', sound: 'crowd', hitSound: 'clack', shadow: 6, ball: { type: 'chapteh', at: [0.2, 1.25, -0.5] },
    players: [H.pl('a', 'r', [0, 0], { face: 180 }), H.pl('b', 'b', [1.7, -2.2], { face: 'a', i: 1 }), H.pl('c', 'r', [-1.8, -2.0], { face: 'a', i: 3 })],
    venue: function (K, V) { V.ground({ tex: 'concrete', color: '#c9ced8', size: 80 }); K.cyl(2.8, 2.8, 0.012, K.m.matte('#f4a261'), [0, 0, -1], { seg: 48 }); for (var i = 0; i < 5; i++) { K.box(3.2, 3.2 + H.rnd(i), 1, K.m.matte(['#f4a261', '#e9c46a', '#8ab6d6', '#90be6d'][i % 4]), [-7 + i * 3.5, 1.6, -7.5]); } },
    play: function (v) {
      var UP = { rf: [0.03, 0.52, 0.3], lean: -0.08, rh: [-0.55, 1.15, 0.05], lh: [0.55, 1.2, 0.05], head: 0.35 };
      var foot = [0.02, 0.6, -0.32];
      function kicks(list, id, extra) { return list.map(function (t) { return [t, id || 'a', 'pose', m({ p: UP, dur: 0.55, touch: false }, extra || {})]; }); }
      function juggle(times, h) { var b = [[0.01, [0.2, 1.25, -0.45]]]; times.forEach(function (t, i) { b.push([t, foot, i ? { h: h || 0.75 } : {}]); }); return b; }
      var res = [{ c: '踢偏向前，毽子落得太远——够不到，回合结束。|Kicked too far forward: it drops out of reach.', b: '落地：计 6 下|Dropped: 6 kicks', col: '#e8590c', ball: [[0.01, [0.2, 1.3, -0.4]], [1.0, foot], [2.6, [0.1, 0.05, -2.0], { h: 0.8 }]], act: kicks([1.0]), sc: say('6 下', '6 kicks') },
        { c: '直上直下：毽子回到同一点，节奏稳稳的。|Straight up: it comes back to the same spot every time.', b: '连踢 10 下！|Ten in a row!', col: '#2f9e44', ball: juggle([0.8, 1.9, 3.0, 4.1], 0.8).concat([[5.4, [0.02, 1.4, -0.34]]]), act: kicks([0.8, 1.9, 3.0, 4.1]), sc: say('10 下', '10 kicks') },
        { c: '踢得很高：趁它在空中转身，用脚后跟从背后救起！|High up: spin round while it flies and save it with a back heel!', b: '花式救起！|Trick save!', col: '#1971c2', ball: [[0.01, [0.2, 1.3, -0.4]], [1.0, foot], [2.8, [0.05, 0.55, -0.34], { h: 1.9 }], [3.8, [0, 1.6, -0.4], { h: 0.3 }]], act: [kicks([1.0])[0], [2.8, 'a', 'pose', { p: { rf: [-0.03, 0.55, -0.32], lean: 0.25, rh: [-0.55, 1.1, 0.1], lh: [0.55, 1.15, 0.1] }, dur: 0.8, touch: false }]], sc: say('7 下', '7 kicks') }][v - 1];
      var s3who = v === 3 ? { a: [w(0.01, 0, 0, { face: 180 }), w(1.4, 0, 0, { face: 180 }), w(2.4, 0, -0.64, { face: 0 })] } : {};
      return [
        { d: 4.8, c: '开始：手持毽子与手臂同高，松手。|Start: hold it at arm’s length and let go.', shot: 0.4, score: [[0, say('0 下', '0 kicks')]], who: { a: [w(0.01, 0, 0, { face: 180 })] }, ball: [[0.01, [0.2, 1.25, -0.5]], [2.0, [0.2, 1.25, -0.5]], [2.7, foot, { ease: 'in' }], [4.0, [0.05, 1.3, -0.4], { ease: 'out' }], [4.8, foot, { ease: 'in' }]], act: [[0.9, 'a', 'pose', { p: { rh: [-0.2, 1.3, 0.5] }, dur: 2.4, touch: false }]].concat(kicks([2.7, 4.8])) },
        { d: 5.4, c: '连踢：脚内侧向上送，每一下约到腰胸高。|Rally: lift it with the inside of the foot to about chest height.', shot: 0.63, score: [[0, say('1 下', '1 kick')], [1.9, say('3 下', '3 kicks')], [3.8, say('5 下', '5 kicks')]], who: { a: [w(0.01, 0, 0, { face: 180 })] }, ball: juggle([0.6, 1.6, 2.6, 3.6, 4.6], 0.65).concat([[5.4, [0.02, 1.2, -0.34]]]), act: kicks([0.6, 1.6, 2.6, 3.6, 4.6]), snd: [[0.6, 'clack'], [1.6, 'clack'], [2.6, 'clack'], [3.6, 'clack'], [4.6, 'clack']] },
        { d: 5.4, c: res.c, shot: v === 1 ? 0.5 : v === 3 ? 0.5 : 0.56, slow: 0.6, who: s3who, ball: res.ball, act: res.act, banner: [[3.4, res.b, res.col]], score: [[3.4, res.sc]], snd: [[1.0, 'clack'], [3.4, v === 1 ? 'beep' : 'cheer']] },
        { d: 5, c: '犯规示例：快落地时用手抓住——回合结束。|Foul: catching it in the hand ends the turn.', shot: 0.55, score: [[0, say('违规示例', 'Foul example')]], who: { a: [w(0.01, 0, 0, { face: 180 })] }, ball: [[0.01, [0.2, 1.3, -0.4]], [1.0, foot], [2.3, [0.2, 0.95, -0.42], { h: 0.8 }], [5, [0.2, 0.95, -0.42]]], act: [kicks([1.0])[0], [2.3, 'a', 'pose', { p: { rh: [-0.2, 0.96, 0.42], lean: 0.2 }, dur: 3, hold: true, touch: false }]], banner: [[2.6, '用手：出局|Hand: turn over', '#d6336c']], snd: [[1.0, 'clack'], [2.6, 'whistle']] },
        { d: 4.8, c: '结束：踢得最多的人获胜。|The end: the most kicks wins.', shot: 0.6, score: [[0, say('胜者：10 下', 'Winner: 10 kicks')]], who: { a: [w(0.01, 0, 0, { face: 90 })] }, ball: [[0.01, [-0.3, 0.05, -0.5]]], act: [[1.4, 'a', 'cheer'], [1.6, 'b', 'cheer'], [1.8, 'c', 'armUp']], banner: [[1.4, '红方胜|Red wins', '#1668d6', 3]], snd: [[1.4, 'cheer']] }
      ];
    }
  });

  /* ================= galah panjang ================= */
  var GL = [6, 2, -2, -6];
  H.sport({
    id: 'galah-panjang', fam: 'trad', region: 'asia', e: '🚧', n: '马来守线游戏（Galah panjang）|Galah panjang',
    what: '进攻队设法穿过一道道横线冲到底再回来，防守者只能在线上拦截。|Attackers try to run through a row of guarded lines and back; blockers may only move along their line.',
    how: ['在地上画出长方形和格线。|Mark a court with cross lines and a centre line.', '防守者各守一条线。|Each blocker guards one line.', '进攻者假动作引开，趁机穿过。|Feint and slip past.', '到底后再跑回起点。|Reach the far end and come back.', '被拍到就攻守互换。|A tag swaps the teams over.'],
    rules: ['每队至少4人。|At least four a side.', '掷硬币决定攻守。|Toss to decide who attacks.', '防守者必须在线上移动。|Blockers must stay on their lines.', '队长守中线，可纵向移动。|The leader guards the centre line.', '进攻者被碰到即攻守交换。|A tag swaps the roles.'],
    score: '有人完成往返得1分。|A point when a runner gets there and back.',
    fouls: ['防守者离开线去碰人。|A blocker leaving the line to tag.', '进攻者跑出场外。|A runner leaving the court.', '推人。|Pushing.'],
    field: '长方形场地，按人数画横线（示意约8×16米）。|A rectangle with cross lines to suit the numbers (about 8 × 16 m here).', equip: '粉笔或绳子画线即可。|Just chalk or string for lines.',
    squad: '每队4–6人。|4–6 a side.', time: '自行约定。|As agreed.',
    hist: '马来传统游戏，取自守卫战术的进退；2012年列为国家遗产。|A Malay game adapted from defence tactics of infiltrating and retreating; national heritage since 2012.',
    year: 1500, place: ['马来西亚|Malaysia', 3.14, 101.69],
    comps: ['学校与社区运动日|School and community games days', '马来西亚传统游戏节|Festival Permainan Malaysia', '文化节表演赛|Culture festival matches'],
    safety: '在平整场地玩，避免猛撞，穿鞋。|Play on level ground, tag gently and wear shoes.',
    tips: ['两人同时冲，让防守者分心。|Two runners at once split a blocker.', '防守者盯住腰部而非眼神。|Watch hips, not eyes.', '队友间喊话。|Talk to each other.'],
    quiz: [['防守者能在哪里移动？|Where may a blocker move?', '自己的线上|Along their own line', '任何地方|Anywhere', '场外|Outside', '离线不算。|Off the line does not count.'], ['被碰到会怎样？|If a runner is tagged?', '攻守互换|Teams swap', '进攻加分|Runners score', '比赛结束|Game over', '换边再来。|And play on.'], ['怎样得分？|How to score?', '跑到底并返回|There and back', '碰到防守者|Touching a blocker', '跳过线|Jumping lines', '完整往返。|A full return.']],
    calls: [['防守者在线上伸手拍到人。|A blocker tags from their line.', false, '有效。|A good tag.'], ['防守者离开线追着拍。|A blocker leaves the line to chase.', true, '无效。|Not allowed.'], ['进攻者为躲避跑出边线。|A runner steps outside to dodge.', true, '犯规。|A foul.']],
    body: ['马来西亚国家遗产局 传统游戏介绍（无统一国际规则）|Malaysia’s National Heritage Department (no single rulebook)', 'https://www.heritage.gov.my/en/pengenalan-cawangan-adat-budaya/permainan-tradisi.html', '每队至少4人、掷硬币、守中线的队长、被碰换边、2012年列为遗产。|At least four a side, the toss, the leader on the centre line, swapping on a tag, heritage listing.', '场地尺寸、得分细则和历史细节为一般知识，各地不同。|Court size, scoring detail and history are general knowledge and vary.'],
    cmp: [4, 16, 8, false], wiki: ['Galah panjang', '跳房子'], media: 'galah panjang permainan', ctrlName: '突破方式|How to break through', names: ['硬冲|Rush', '假动作|Feint', '双人夹击|Two at once'], results: ['被拍到|Tagged', '穿过去|Through', '一人穿过|One gets through'],
    view: { at: [0, 0.6, 3.2], dist: 14, az: 30, el: 32 }, top: { dist: 34, at: [0, 0, 0] }, ump: [6.4, 2.2, 0], eye: 'a', sound: 'crowd', shadow: 14, close: { follow: 'a', az: 30, el: 14, dist: 5.6 },
    players: GL.map(function (z, i) { return H.pl('d' + i, 'b', [0, z], { base: 'ready', face: 0, i: i }); }).concat([H.pl('a', 'r', [-2, 8.4], { face: 180 }), H.pl('a2', 'r', [2, 8.4], { face: 180, i: 2 }), H.official('u', [5.4, 1], -90)]),
    venue: function (K, V) {
      V.ground({ tex: 'dirt', color: '#c49062', size: 120 }); grass(K, V, '#7ab356');
      V.field({ w: 8, l: 16, margin: 1.5, tex: 'dirt', color: '#d1a06d', marginColor: '#b98858', y: 0.004, draw: function (g) { g.box(0, 0, 8, 16, { lw: 0.1, color: '#ffffff' }); GL.concat([]).forEach(function (z) { g.line(-4, z, 4, z, 0.1, '#ffffff'); }); g.line(0, -8, 0, 8, 0.08, '#ffffff'); } });
      palms(K, [[-8, -8], [8, -10], [-9, 6]]);
      K.label('守线者|Blocker on a line', [-3.4, 1.4, 6], { to: 1 }); K.label('起点|Start', [3, 0.2, 8.8], { to: 0 });
    },
    play: function (v) {
      function guard(i, pts) { return pts.map(function (p) { return w(p[0], p[1], GL[i], { face: 0 }); }); }
      var drift = { d1: guard(1, [[0.01, 0], [1.6, 2], [3.4, -1.5], [5.4, 0.5]]), d2: guard(2, [[0.01, 0], [1.8, -2], [3.6, 1.8], [5.4, -0.5]]), d3: guard(3, [[0.01, 0], [2.2, 1.6], [4.4, -1.6], [5.4, 0]]) };
      var res = [{ c: '直冲硬闯：守线者横移一步就拍到了——攻守互换。|A straight rush: the blocker slides across and tags. Roles swap.', b: '被拍到|Tagged', col: '#e8590c', who: { a: [w(0.01, -2, 8.4), w(2.2, -1.4, 6.2), w(3.0, -1.4, 6.4), w(5.4, -1.4, 6.6)], d0: guard(0, [[0.01, 1], [1.9, -1.4], [5.4, -1.4]]) }, act: [[2.2, 'd0', 'thrust'], [2.8, 'u', 'armUp']], t: 2.6 },
        { c: '先往右虚晃引开守线者，再从左边空当穿过！|Fake right to draw the blocker, then dart through on the left!', b: '穿过第一线！|Through!', col: '#2f9e44', who: { a: [w(0.01, -2, 8.4), w(1.2, 0.8, 7.0), w(1.8, 1.0, 6.9), w(3.2, -3.0, 4.6), w(4.2, -3.0, 4), w(5.4, -2, 3.2)], d0: guard(0, [[0.01, 0], [1.6, 1.6], [2.4, 0.8], [3.4, -1.0], [5.4, -1.6]]) }, act: [], t: 3.4 },
        { c: '两人从两边同时冲：守线者只能拦一个，另一个穿了过去。|Two runners at once: the blocker can take only one, and the other is through.', b: '一人突破！|One breaks through!', col: '#2f9e44', who: { a: [w(0.01, -2.4, 8.4), w(1.4, -2.6, 7.0), w(2.8, -2.8, 4.8), w(5.4, -2.4, 3.2)], a2: [w(0.01, 2.4, 8.4), w(1.4, 2.6, 7.0), w(5.4, 2.6, 7.0)], d0: guard(0, [[0.01, 0], [1.2, -0.4], [2.2, 2.3], [5.4, 2.4]]) }, act: [[2.2, 'd0', 'thrust']], t: 3.0 }][v - 1];
      return [
        { d: 4.8, c: '开始：防守者站到线上，进攻者在起点准备。|Start: blockers take their lines and runners line up.', shot: 0.6, score: [[0, '0 : 0']], snd: [[1.0, 'whistle']], who: { d0: guard(0, [[0.01, -1.5], [2.4, 1.5], [4.8, 0]]), a: [w(0.01, -2, 9.2), w(3, -2, 8.4)], a2: [w(0.01, 2, 9.2), w(3, 2, 8.4)] } },
        { d: 5.4, c: '引诱：进攻者在线前来回跑动，守线者只能左右平移跟着。|Probing: runners dart to and fro while blockers can only slide along their lines.', shot: 0.55, score: [[0, say('进攻中', 'Attacking')]], who: m(drift, { a: [w(0.01, -2, 8.4), w(1.4, 1.2, 7.0), w(2.8, -2.6, 7.0), w(4.2, -0.5, 6.8), w(5.4, -2, 7.4)], a2: [w(0.01, 2, 8.4), w(1.6, 3.2, 7.0), w(3.2, 0.6, 7.2), w(5.4, 2.6, 7.2)], d0: guard(0, [[0.01, 0], [1.6, 1.6], [3.0, -1.8], [4.4, -0.4], [5.4, -1.2]]) }) },
        { d: 5.4, c: res.c, shot: v === 1 ? 0.48 : 0.6, slow: 0.65, who: res.who, act: res.act, banner: [[res.t, res.b, res.col]], score: [[res.t, res.b]], snd: [[res.t, v === 1 ? 'beep' : 'cheer']], cam: { at: [0, 0.8, 5.6], az: 28, el: 28, dist: 9 } },
        { d: 5, c: '犯规示例：守线者离开自己的线去追人——这次拍到不算。|Foul: the blocker leaves the line to chase. The tag does not count.', shot: 0.55, score: [[0, say('违规示例', 'Foul example')]], banner: [[2.6, '离线拍人：无效|Off the line: no tag', '#d6336c']], snd: [[2.6, 'whistle']], ring: [[2.3, [0.6, 0.05, 0.3], '#ff3b30', 0.45, 1.4]], who: { d1: [w(0.01, 0, 2), w(2.3, 0.6, 0.3, { face: 'move' }), w(5, 0.6, 0.3)], a: [w(0.01, 0.4, 1.0), w(2.3, 1.0, -0.6), w(5, 1.0, -0.8)] }, act: [[2.2, 'd1', 'thrust'], [2.8, 'u', 'armOut']], cam: { at: [0.5, 0.8, 0.6], az: 60, el: 20, dist: 7 } },
        { d: 5, c: '结束：有人穿到底又跑回起点，进攻队得分！|The end: a runner gets to the far line and all the way back. Point!', shot: 0.55, score: [[0, say('终场 1 : 0', 'Full time 1 : 0')]], banner: [[2.6, '往返成功：红队得分|There and back: Red scores', '#1668d6', 3]], snd: [[2.6, 'cheer']], who: { a: [w(0.01, -2.6, -7.4, { face: 0 }), w(2.6, -2.8, 8.8, { face: 'move', ease: 'linear' }), w(3.2, -2.6, 9, { face: 0 })] }, act: [[3.4, 'a', 'cheer'], [3.6, 'a2', 'cheer']], cam: { at: [-1, 0.8, 3], az: 40, el: 24, dist: 13 } }
      ];
    }
  });

  /* ================= batu seremban ================= */
  H.cbt.POSE.floorsit = { y: 0.16, lean: 0.35, head: 0.35, twist: 0, pitch: 0, roll: 0, lift: 0, rh: [-0.24, 0.26, 0.36], lh: [0.24, 0.26, 0.36], rf: [-0.44, 0.05, 0.28], lf: [0.44, 0.05, 0.28] };
  var SPOT = [[-0.12, 0.02], [0.1, -0.02], [0.02, 0.09], [-0.05, -0.09], [0.14, 0.1]];
  H.sport({
    id: 'batu-seremban', fam: 'trad', region: 'asia', e: '🪨', n: '抓石子（Batu seremban）|Batu seremban (five stones)',
    what: '抛起一颗石子，趁它在空中抓起地上的石子，再接住。|Toss a stone, gather others from the floor while it is in the air, then catch it.',
    how: ['把五颗石子撒在地上。|Scatter five stones.', '抛起一颗当“母子”。|Toss one up.', '同一只手抓起地上一颗。|Snatch one from the floor with the same hand.', '接住空中那颗。|Catch the falling one.', '逐关增加抓取数量。|Gather more each round.'],
    rules: ['全程只用一只手。|Use one hand.', '没接住就换下一人。|Miss the catch and your turn ends.', '碰动别的石子通常算失误。|Touching other stones usually counts as a miss.', '最后用手背接石子算分（timbang）。|A final back-of-hand catch scores points.'],
    score: '过关数，或手背接住的颗数。|Rounds cleared, or stones caught on the back of the hand.',
    fouls: ['用另一只手帮忙。|Using the other hand.', '漏接。|Dropping the tossed stone.', '碰动旁边的石子。|Disturbing another stone.'],
    field: '地板或桌面一小块。|A small patch of floor or table.', equip: '五颗小石子或米袋小沙包。|Five small stones or little cloth bags.',
    squad: '2–4人轮流。|2–4 taking turns.', time: '自行约定。|As agreed.',
    hist: '亚洲各地都有的古老手上游戏；马来西亚2012年列为国家遗产。|An old hand game found across Asia; listed as Malaysian national heritage in 2012.',
    year: 1500, place: ['马来西亚|Malaysia', 2.73, 101.94],
    comps: ['学校传统游戏赛|School traditional games', '马来西亚传统游戏节|Festival Permainan Malaysia', '社区活动|Community events'],
    safety: '小石子不要让幼儿放进嘴里。|Keep small stones away from very young children.',
    tips: ['抛得不高但垂直。|Toss straight, not too high.', '眼睛盯住空中的石子。|Watch the flying stone.', '手掌贴地扫过。|Sweep close to the floor.'],
    quiz: [['几颗石子？|How many stones?', '5颗|5', '2颗|2', '20颗|20', '又叫五子棋戏。|Also called five stones.'], ['可以两只手吗？|Two hands allowed?', '通常不行|Usually not', '可以|Yes', '必须两只|Required', '一只手完成。|One hand.'], ['空中石子掉了？|If the tossed stone drops?', '换人|The turn passes', '加分|Bonus', '继续|Carry on', '算失误。|It is a miss.']],
    calls: [['抓起一颗后稳稳接住。|Snatching one and catching cleanly.', false, '过关。|Cleared.'], ['用左手帮忙按住石子。|Steadying a stone with the other hand.', true, '违规。|Not allowed.'], ['抓的时候推动了别的石子。|Nudging another stone while snatching.', true, '多数规则算失误。|A miss in most versions.']],
    body: ['新加坡国家博物馆“五石子”玩法说明与马来西亚国家遗产局介绍（无统一规则）|National Museum of Singapore five-stones instructions; Malaysia heritage listing (no single rulebook)', 'https://www.nhb.gov.sg/nationalmuseum/-/media/nms2017/documents/school-programmes/visual-instructions-for-old-school-games.ashx?la=en', '撒石、抛接、逐颗增加、漏接重来。|Scatter, toss and gather, one more each round, try again on a miss.', '手背接和失误判定为一般知识，各地不同。|The back-of-hand catch and fault calls are general knowledge and vary.'],
    cmp: [1, null, null, false], wiki: ['Knucklebones', '抓子儿'], media: 'batu seremban five stones', ctrlName: '抛石高度|Toss height', names: ['太低|Too low', '刚好|Just right', '太高偏了|Too high'], results: ['来不及|Too slow', '抓到接住|Clean', '漏接|Missed catch'],
    view: { at: [0, 0.3, 0.08], dist: 2.1, az: 142, el: 40 }, top: { dist: 1.6, at: [0, 0, 0] }, ump: [-1.6, 1.2, 0], eye: 'a', sound: 'quiet', hitSound: 'clack', shadow: 3, close: { az: 138, el: 46, dist: 1.2, follow: 'a' },
    players: [H.pl('a', 'r', [0, 0.45], { face: 180, base: 'floor', noDisc: true, long: true }), H.pl('b', 'b', [-0.95, 0.1], { face: 90, base: 'floor', noDisc: true, long: true, i: 2 })],
    things: [{ id: 's0', pos: [0, 0.02, 0], make: stoneT('#d62828') }, { id: 's1', pos: [0, 0.02, 0], make: stoneT('#1d4ed8') }, { id: 's2', pos: [0, 0.02, 0], make: stoneT('#2f9e44') }, { id: 's3', pos: [0, 0.02, 0], make: stoneT('#ffd43b') }, { id: 's4', pos: [0, 0.02, 0], make: stoneT('#7048e8') }],
    venue: function (K, V) {
      V.ground({ tex: 'wood', color: '#c9a675', size: 30 }); V.hall({ w: 10, l: 10, h: 4 });
      K.box(1.7, 0.012, 1.5, K.m.matte('#8ab6a0'), [0, 0.004, -0.1], { r: 0 });
      H.cbt.go(K, {}, null);
      K.label('五颗石子|Five stones', [0.3, 0.12, -0.1], { to: 0 });
    },
    play: function (v) {
      function sp(i) { return [SPOT[i][0], 0.035, SPOT[i][1]]; }
      var HAND = [0.04, 0.3, 0.14];
      function key(t, p, o) { return [t, p, o || {}]; }
      function scatter(t) { var o = {}; for (var i = 0; i < 5; i++) o['s' + i] = [key(0.01, sp(i))]; return o; }
      function hand(list) { return [[0, { b: 'floorsit', p: [0, 0.45], f: 180 }]].concat(list.map(function (q) { return [q[0], q[1] ? { RH: ['w', 0, q[1]], lean: 0.6 } : { RH: null, lean: 0.35, rh: [-0.24, 0.26, 0.36] }]; })); }
      var other = [[0, { b: 'floorsit', p: [-0.95, 0.1], f: 90 }]];
      function step(o) { o.cho = { a: o.hand || hand([]), b: other }; return o; }
      var top = [0.22, [0.34, 0.62, 0.95][v - 1], 0.02];
      var s3who = scatter();
      s3who.s0 = v === 1 ? [key(0.01, HAND), key(1.2, HAND), key(1.75, top, { ease: 'out' }), key(2.3, [0.05, 0.035, 0.18], { ease: 'in' })] : v === 2 ? [key(0.01, HAND), key(1.2, HAND), key(2.1, top, { ease: 'out' }), key(3.2, HAND, { ease: 'in' })] : [key(0.01, HAND), key(1.2, HAND), key(2.4, [0.3, top[1], -0.1], { ease: 'out' }), key(3.6, [0.42, 0.035, -0.2], { ease: 'in' })];
      if (v === 2) s3who.s1 = [key(0.01, sp(1)), key(2.05, sp(1)), key(2.5, [0.02, 0.22, 0.14]), key(3.2, [0.06, 0.29, 0.15])];
      var res = [{ c: '抛得太低：手还没抓到地上的石子，空中的就落地了。|Too low: the stone lands before the hand can gather another.', b: '来不及|Too slow', col: '#e8590c' },
        { c: '高度刚好：抛起、抓一颗、稳稳接住！|Just right: toss, snatch one and catch cleanly!', b: '过关！|Cleared!', col: '#2f9e44' },
        { c: '抛得太高又偏：抬头去追，没接住。|Too high and off line: the catch is missed.', b: '漏接：换人|Missed: next player', col: '#d9480f' }][v - 1];
      return [
        step({ d: 4.8, c: '开始：把五颗石子撒在面前的地上。|Start: scatter the five stones in front of you.', shot: 0.6, score: [[0, say('第1关', 'Round 1')]], who: (function () { var o = {}; for (var i = 0; i < 5; i++) o['s' + i] = [key(0.01, [0.02 + i * 0.012, 0.3, 0.14]), key(1.4, [0.02 + i * 0.012, 0.3, 0.14]), key(2.0 + i * 0.05, sp(i), { ease: 'in' })]; return o; })(), hand: hand([[0.8, [0.04, 0.3, 0.14]], [1.6, [0, 0.24, 0.02]], [2.6, null]]), snd: [[2.0, 'clack'], [2.2, 'clack']] }),
        step({ d: 5.4, c: '一下一个：抛起红石子，趁它在空中抓起一颗，再接住。|Ones: toss the red stone, snatch one off the floor, catch the red.', shot: 0.4, slow: 0.7, score: [[0, say('抓 1 颗', 'Pick up 1')]], who: m(scatter(), { s0: [key(0.01, HAND), key(1.4, HAND), key(2.3, [0.22, 0.6, 0.02], { ease: 'out' }), key(3.3, HAND, { ease: 'in' })], s2: [key(0.01, sp(2)), key(2.3, sp(2)), key(2.7, [0.02, 0.22, 0.14]), key(3.3, [0.06, 0.29, 0.15])] }), hand: hand([[0.7, HAND], [1.4, [0.04, 0.36, 0.14]], [2.25, [sp(2)[0], 0.05, sp(2)[1]]], [3.2, HAND], [4.2, HAND]]), snd: [[3.3, 'clack']] }),
        step({ d: 5.4, c: res.c, shot: v === 1 ? 0.4 : v === 2 ? 0.4 : 0.55, slow: 0.55, who: s3who, hand: v === 2 ? hand([[0.6, HAND], [1.2, [0.04, 0.36, 0.14]], [2.05, [sp(1)[0], 0.05, sp(1)[1]]], [3.1, HAND], [4.4, HAND]]) : v === 1 ? hand([[0.6, HAND], [1.2, [0.04, 0.36, 0.14]], [2.3, [sp(1)[0], 0.06, sp(1)[1]]], [3.4, null]]) : hand([[0.6, HAND], [1.2, [0.04, 0.36, 0.14]], [2.2, [sp(1)[0], 0.05, sp(1)[1]]], [3.4, [0.3, 0.32, -0.02]], [4.4, null]]), banner: [[3.5, res.b, res.col]], score: [[3.5, res.b]], snd: [[3.4, v === 2 ? 'cheer' : 'beep']] }),
        step({ d: 5.4, c: '犯规示例：用另一只手帮忙拿石子。|Foul: helping with the other hand.', shot: 0.55, score: [[0, say('违规示例', 'Foul example')]], who: m(scatter(), { s3: [key(0.01, sp(3)), key(2.0, sp(3)), key(2.8, [-0.14, 0.28, 0.14])] }), hand: [[0, { b: 'floorsit', p: [0, 0.45], f: 180 }], [1.2, {}], [2.0, { LH: ['w', 0, [sp(3)[0], 0.05, sp(3)[1]]], lean: 0.6 }], [2.8, { LH: ['w', 0, [-0.14, 0.28, 0.14]] }], [4.0, { LH: null, lean: 0.35, lh: [0.24, 0.26, 0.36] }]], banner: [[2.8, '用了另一只手|Other hand used', '#d6336c']], snd: [[2.8, 'whistle']] }),
        step({ d: 5, c: '结束：过关最多或手背接得最多的人赢。|The end: most rounds cleared, or most stones caught on the back of the hand.', shot: 0.6, score: [[0, say('胜者：红', 'Winner: Red')]], banner: [[1.8, '红方胜|Red wins', '#1668d6', 3]], snd: [[1.8, 'cheer']], who: (function () { var o = {}; for (var i = 0; i < 5; i++) o['s' + i] = [key(0.01, [0.0 + (i % 3) * 0.04, 0.31 + (i > 2 ? 0.03 : 0), 0.12 + (i % 2) * 0.04])]; return o; })(), hand: hand([[0.5, [0.04, 0.29, 0.13]], [4.8, [0.04, 0.34, 0.13]]]), cam: { at: [0, 0.4, 0.2], az: 150, el: 22, dist: 2.3 } })
      ];
    }
  });
  function stoneT(col) { return function (K) { var g = K.group([0, 0, 0]); var s = K.ball(0.03, K.m.gloss(col), [0, 0, 0], { p: g }); s.scale.set(1, 0.72, 0.85); return g; }; }

  /* ================= congkak ================= */
  var HX = [];
  (function () { var i; for (i = 0; i < 7; i++) HX.push([0.246 - i * 0.082, 0.052]); HX.push([-0.365, 0]); for (i = 0; i < 7; i++) HX.push([-0.246 + i * 0.082, -0.052]); HX.push([0.365, 0]); })();
  function seedXZ(sq) { var h = sq[0], k = sq[1], big = h === 7 || h === 15, a = k * 2.4, r = (big ? 0.0085 : 0.0068) * Math.sqrt(k + 0.3); r = Math.min(r, big ? 0.05 : 0.027); return [HX[h][0] + Math.cos(a) * r, HX[h][1] + Math.sin(a) * r]; }
  var SEEDS = []; for (var s = 0; s < 98; s++) SEEDS.push('m' + s);
  function position(counts) { var holes = [], n = 0, i, j; for (i = 0; i < 16; i++) { holes.push([]); for (j = 0; j < (counts[i] || 0); j++) holes[i].push('m' + n++); } return holes; }
  function setup(holes) { var o = {}; holes.forEach(function (list, h) { list.forEach(function (id, k) { o[id] = [h, k]; }); }); return o; }
  function copy(holes) { return holes.map(function (l) { return l.slice(); }); }
  /* sow the whole handful of one hole, one seed per hole, skipping the opponent's store (15 for player a) */
  function sow(holes, from, who, t0, dt) {
    var hand = holes[from].splice(0), moves = [], keys = [[Math.max(0.02, t0 - 0.7), who, [from, 0], true], [t0, who, [from, 0]]], at = from, t = t0 + 0.35, skip = who === 'a' ? 15 : 7;
    hand.forEach(function (id) { at = (at + 1) % 16; if (at === skip) at = (at + 1) % 16; holes[at].push(id); moves.push([t, null, id, [at, holes[at].length - 1], 0.05]); keys.push([t + 0.25, who, [at, 0]]); t += dt; });
    keys.push([t + 0.7, who, [at, 0], true]);
    return { moves: moves, hand: keys, last: at, end: t + 0.4 };
  }
  H.boardSport({
    ids: SEEDS, to: seedXZ, make: function (K) { var g = K.group([0, 0, 0]); var b = K.ball(0.0085, K.m.gloss('#7a3b1d'), [0, 0.006, 0], { p: g }); b.scale.y = 0.75; return g; }, lift: 0.018, topDist: 1.15, closeDist: 1.05, noClock: true,
    board: function (K) {
      var M = K.m, wood = M.wood('#c98f55'), dark = M.wood('#6b3f1f'), TOP = H.boardTOP;
      K.box(0.74, 0.026, 0.22, wood, [0, TOP - 0.001, 0], { r: 0.01 });
      [-1, 1].forEach(function (s) { K.cyl(0.11, 0.11, 0.026, wood, [s * 0.37, TOP - 0.001, 0], { seg: 32 }); });
      HX.forEach(function (p, i) { var big = i === 7 || i === 15; K.cyl(big ? 0.058 : 0.036, big ? 0.05 : 0.03, 0.006, dark, [p[0], TOP + 0.0135, p[1]], { seg: 28 }); K.torus(big ? 0.058 : 0.036, 0.0035, wood, [p[0], TOP + 0.017, p[1]], { rx: PI / 2 }); });
    },
    labels: [['我方的家 rumah|Own store (rumah)', [-0.37, H.boardTOP + 0.12, 0], { to: 0 }]],
    steps: function (v) {
      var start = position([7, 7, 7, 7, 7, 7, 7, 0, 7, 7, 7, 7, 7, 7, 7, 0]);
      var h1 = copy(start), m1 = sow(h1, 0, 'a', 1.2, 0.45);
      var h2 = copy(h1), m2 = sow(h2, 1, 'a', 0.9, 0.42);
      /* capture position */
      var cap = position([0, 1, 2, 5, 0, 3, 4, 30, 6, 5, 9, 4, 3, 2, 0, 24]);
      var h3 = copy(cap), from = [1, 2, 5][v - 1], m3 = sow(h3, from, 'a', 1.0, 0.55), extra = [];
      if (v === 2) { var t = m3.end; [[4], [10]].forEach(function (q) { h3[q[0]].splice(0).forEach(function (id, i) { h3[7].push(id); extra.push([t, null, id, [7, h3[7].length - 1], 0.09]); t += 0.06; }); }); }
      var res = [{ c: '末子落在有石子的洞里，只好抓起来继续走，没有收获。|The last seed lands in a filled hole: scoop up and carry on, nothing captured.', b: '继续播种|Keep sowing', col: '#e8590c' },
        { c: '末子落进自己这边的空洞——“开枪”！连对面洞里的籽一起收进自己的家。|The last seed drops into an empty hole on your side: capture it and the seeds opposite!', b: '吃子！+10|Capture: +10', col: '#2f9e44' },
        { c: '末子落到对方那边的空洞：这一手结束，轮到对手。|The last seed lands in an empty hole on the far side: the turn is over.', b: '轮到对手|Turn passes', col: '#1971c2' }][v - 1];
      if (v === 3) { cap = position([0, 1, 2, 5, 0, 3, 4, 30, 6, 0, 9, 9, 3, 2, 0, 24]); h3 = copy(cap); m3 = sow(h3, 5, 'a', 1.0, 0.55); }
      var bad = position([7, 7, 7, 7, 7, 7, 7, 0, 7, 7, 7, 7, 7, 7, 7, 0]), badList = bad[3].splice(0);
      var badMoves = [[1.6, null, badList[0], [4, 7], 0.05], [2.1, null, badList[1], [5, 7], 0.05], [2.11, null, badList[2], [5, 8], 0.05]];
      var badHand = [[0.3, 'a', [3, 0], true], [1.0, 'a', [3, 0]], [1.85, 'a', [4, 0]], [2.35, 'a', [5, 0]], [3.6, 'a', [5, 0], true]];
      var fin = position([0, 0, 0, 0, 0, 0, 0, 55, 0, 0, 0, 0, 0, 0, 0, 43]);
      var close = { at: [0, H.boardTOP, 0], az: 90, el: 60, dist: 1.25 };
      return [
        { d: m1.end + 0.6, c: '开局：每个小洞7颗。抓起一洞，逆时针每洞放1颗；末子进自己的家，再走一次。|Start: seven seeds a hole. Scoop one and drop one per hole; end in your store to go again.', setup: setup(start), moves: m1.moves, hand: m1.hand, shot: 0.6, score: [[0, say('每洞 7 颗', '7 per hole')]], cam: close },
        { d: m2.end + 0.5, c: '连走（jalan）：末子落在有籽的洞，就把整洞抓起接着播。|Carry on: if the last seed lands in a filled hole, scoop it all and keep sowing.', setup: setup(h1), moves: m2.moves, hand: m2.hand, shot: 0.55, score: [[0, say('家里 1 颗', '1 in your store')]], cam: close },
        { d: Math.max(5.4, m3.end + 2), c: res.c, setup: setup(cap), moves: m3.moves.concat(extra), hand: m3.hand, shot: 0.72, banner: [[m3.end + 0.3, res.b, res.col]], score: [[m3.end + 0.3, res.b]], snd: [[m3.end + 0.3, v === 2 ? 'cheer' : 'beep']], cam: close },
        { d: 5, c: '违规示例：一个洞里放了两颗籽——要退回重走。|Foul: two seeds dropped into one hole. Put them back and redo.', setup: setup(position([7, 7, 7, 7, 7, 7, 7, 0, 7, 7, 7, 7, 7, 7, 7, 0])), moves: badMoves, hand: badHand, shot: 0.6, score: [[0, say('违规示例', 'Foul example')]], banner: [[2.7, '一洞两颗：违规|Two in one hole: foul', '#d6336c']], snd: [[2.7, 'whistle']], ring: [[2.4, [HX[5][0], H.boardTOP + 0.02, HX[5][1]], '#ff3b30', 0.045, 1.6]], cam: close },
        { d: 5, c: '结束：没有籽可走时数各自家里的籽，多者胜。|The end: when no moves remain, count the stores; more seeds wins.', setup: setup(fin), moves: [], shot: 0.6, score: [[0, '55 : 43']], banner: [[1.8, '红方胜 55:43|Red wins 55 to 43', '#1668d6', 3]], react: [[1.6, 'a', { rh: [-0.05, 1.0, 0.6], lean: 0.4 }], [1.6, 'b', { rh: [-0.05, 1.0, 0.6], lean: 0.4 }]], cam: { at: [0, 0.9, 0], az: 80, el: 22, dist: 2.4 } }
      ];
    },
    info: {
      id: 'congkak', fam: 'trad', region: 'asia', e: '🥥', n: '马来播棋（Congkak）|Congkak',
      what: '两人在木船形棋盘上轮流“播籽”，把籽收进自己的大洞。|Two players sow seeds round a boat-shaped board, gathering them into their own store.',
      how: ['每个小洞放7颗。|Put seven seeds in each small hole.', '抓起一洞的籽逐洞撒下。|Scoop a hole and drop one seed per hole.', '经过自己的家放1颗，跳过对方的家。|Feed your store and skip your opponent’s.', '末子落空洞时结束或吃子。|An empty last hole ends the turn or captures.', '最后比家里的籽数。|Count the stores at the end.'],
      rules: ['开局每洞7颗（常见7洞版共98颗）。|Seven seeds a hole (98 on a seven-hole board).', '一次一颗，按固定方向。|One at a time, in one direction.', '末子进自己的家可再走。|End in your own store for another turn.', '末子落自己侧空洞，可吃对面洞。|An empty hole on your side captures the seeds opposite.', '各地细则略有不同。|House rules vary.'],
      score: '家里籽多者胜。|More seeds in your store wins.',
      fouls: ['一洞放两颗。|Two seeds in a hole.', '跳过洞。|Skipping a hole.', '动对方的籽。|Moving the opponent’s seeds.'],
      field: '一块棋盘：两排各7个小洞和2个大洞。|A board with two rows of seven holes and two stores.', equip: '木棋盘和98颗籽（贝壳、石子或弹珠）。|A wooden board and 98 shells, pebbles or marbles.',
      squad: '2人。|Two players.', time: '约10–20分钟。|About 10–20 minutes.',
      hist: '据说约15世纪由马来-波利尼西亚商人带来；2009年列为马来西亚国家遗产。|Likely brought by Malay-Polynesian traders around the 15th century; Malaysian national heritage since 2009.',
      year: 1400, place: ['马六甲, 马来西亚|Melaka, Malaysia', 2.19, 102.25],
      comps: ['学校congkak比赛|School congkak contests', '马来西亚传统游戏节|Festival Permainan Malaysia', '社区与文化节|Community festivals'],
      safety: '小籽有吞咽风险，看好幼儿。|Seeds are a choking risk for small children.',
      tips: ['先算末子落点。|Work out where the last seed lands.', '多走能进家的洞。|Use holes that finish in your store.', '别让对方有大丰收。|Don’t leave rich holes opposite empty ones.'],
      quiz: [['每洞开局几颗？|Seeds per hole at the start?', '7颗|7', '1颗|1', '20颗|20', '常见版本。|The usual game.'], ['末子进自己的家会？|Ending in your store means?', '再走一次|Another turn', '输了|You lose', '交换棋盘|Swap boards', '很有用。|Very useful.'], ['对方的家要放籽吗？|Do you feed the opponent’s store?', '不放，跳过|No, skip it', '要放|Yes', '放两颗|Two seeds', '只喂自己的。|Only your own.']],
      calls: [['经过自己的家放一颗。|Dropping one in your own store.', false, '正确。|Correct.'], ['一洞里放两颗。|Two seeds into one hole.', true, '退回重走。|Redo the move.'], ['跳过对方的家。|Skipping the opponent’s store.', false, '应当如此。|As it should be.']],
      body: ['马来西亚国家遗产局 传统游戏介绍（无统一国际规则）|Malaysia’s National Heritage Department (no single rulebook)', 'https://www.heritage.gov.my/en/pengenalan-cawangan-adat-budaya/permainan-tradisi.html', '木盘或地上挖洞、用籽石或弹珠、约15世纪传入、2009年列为遗产。|Carved board or holes in the ground, seeds or marbles, arrival around the 1400s, heritage listing.', '播种、吃子和胜负规则为常见玩法，属一般知识。|Sowing, capture and winning rules are the common version, from general knowledge.'],
      cmp: [1, null, null, false], wiki: ['Congkak', '播棋'], media: 'congkak board game how to play', ctrlName: '从哪个洞走|Which hole', names: ['第2洞|Hole 2', '第3洞|Hole 3', '第6洞|Hole 6'], results: ['继续走|Carry on', '吃子|Capture', '结束|Turn over']
    }
  });
})();
