/* World Sports 360 — volleyball, beach volleyball, sepak takraw, netball, basketball, korfball. */
(function () {
  'use strict';
  var H = window.S360, P = H.pl, OFF = H.official, sc = H.sc;

  function volleyLines(g) {
    g.box(0, 0, 8.95, 17.95, { lw: 0.05 });
    g.line(-4.5, 0, 4.5, 0, 0.05);
    [-3, 3].forEach(function (z) { g.line(-4.5, z, 4.5, z, 0.05); });
  }

  H.sport({
    id: 'volleyball', fam: 'ball', region: 'americas', e: '🏐', n: '排球|Volleyball',
    what: '两队隔着高网，用手臂和手把球打到对方场地上。|Two teams hit a ball over a high net and try to ground it on the other side.',
    how: ['发球员在底线后把球打过网。|The server hits the ball over the net from behind the end line.',
      '接球方通常三次触球：垫球、传球、扣球。|The receivers usually use three touches: dig, set, spike.',
      '对方在网前起跳拦网。|The other side jumps at the net to block.',
      '球落地或一方失误，回合结束。|The rally ends when the ball lands or a side makes a fault.',
      '接发方赢球后轮转一个位置并发球。|When the receiving side wins the rally it rotates and serves.'],
    rules: ['每队场上6人。|Six players a side on court.', '每局25分，须领先2分；决胜第5局15分。|Sets to 25, two clear; a deciding fifth set to 15.',
      '先赢三局者胜。|Best of five sets.', '每队最多触球3次（拦网不算）。|Up to three team touches; a block does not count.',
      '裁判鸣哨后8秒内要发球。|The serve must be hit within 8 seconds of the whistle.'],
    score: '每个回合都得分。|Every rally scores a point.',
    fouls: ['同一人连续击球两次（拦网和第一次触球有例外）。|One player hits twice in a row (exceptions for blocks and first touch).', '四次击球。|Four hits.', '脚完全越过中线。|A foot completely over the centre line.', '触网干扰比赛。|Touching the net while playing the ball.'],
    field: '场地18×9米；网高男子2.43米、女子2.24米。|Court 18 × 9 m; net 2.43 m for men, 2.24 m for women.',
    equip: '排球、护膝、室内球鞋。|Ball, knee pads, indoor shoes.',
    squad: '主攻、副攻、二传、接应、自由人（自由人穿不同颜色球衣，不能发球和拦网）。|Outside hitters, middle blockers, setter, opposite and libero (different shirt; may not serve or block).',
    time: '不限时，一场约1–2小时。|No clock; a match takes about 1–2 hours.',
    hist: '1895年由美国体育指导员 William Morgan 在马萨诸塞州发明，原名 Mintonette。|Invented in 1895 in Massachusetts by instructor William Morgan and first called Mintonette.',
    year: 1895, place: ['霍利奥克, 美国|Holyoke, USA', 42.2, -72.6],
    comps: ['奥运会（1964年起）|Olympic Games (since 1964)', 'FIVB 世界锦标赛|FIVB World Championships', '国家联赛 VNL|Volleyball Nations League'],
    safety: '起跳落地要屈膝；戴护膝；喊“我的”避免相撞。|Bend your knees on landing, wear knee pads, call "mine" to avoid collisions.',
    tips: ['垫球用前臂，手臂伸直。|Pass with straight forearms.', '传球用十指，在额头前上方。|Set with your fingers, above your forehead.', '扣球先助跑再起跳。|Approach first, then jump to spike.'],
    quiz: [['一局打到多少分？|How many points win a normal set?', '25分|25', '21分|21', '15分|15', '前四局25分，第5局15分。|25 in sets one to four, 15 in the fifth.'],
      ['一队最多可触球几次？|How many team touches are allowed?', '3次|3', '2次|2', '5次|5', '拦网不算在内。|The block does not count.'],
      ['自由人不能做什么？|What may the libero not do?', '发球|Serve', '接球|Receive', '传球|Set from the back', '自由人不能发球和拦网。|The libero may not serve or block.']],
    calls: [['球压在边线上。|The ball lands on the side line.', false, '线属于场内。|The line is in.'], ['球员扣球时手碰到了对方场上的球网顶端。|A spiker hits the top of the net while attacking.', true, '比赛动作中触网是犯规。|Touching the net during play is a fault.'], ['拦网手碰球后，本队又连打了三次。|After a block touch the same team plays three more times.', false, '拦网不计入三次击球。|The block is not counted.']],
    body: ['国际排球联合会 FIVB|FIVB', 'https://www.fivb.com/wp-content/uploads/2025/01/FIVB-Volleyball_Rules2025_2028-EN-v05.pdf', '2025–2028规则：场地、网高、25分和15分、三次击球、轮转、8秒发球、自由人、中线。|2025–2028 rules: court, net, 25 and 15 points, three hits, rotation, 8-second serve, libero, centre line.', '历史、比赛时长、技巧为一般知识；规则文件末尾部分没有读到。|History, match length and tips are general knowledge; the last part of the rules file was not read.'],
    cmp: [6, 18, 9, true], wiki: ['Volleyball', '排球'], media: 'volleyball match',
    ctrlName: '扣球力量|Spike power', results: ['被拦回|Blocked', '界内得分|Point', '出界|Out'],
    view: { at: [0, 0.8, 0.8], dist: 19, az: 58, el: 20 }, top: { dist: 34 }, ump: [-7.5, 3, 0.5], eye: 'a', sound: 'crowd', hitSound: 'thud',
    ball: { type: 'volleyball', trail: 0.11, scale: 1.25 },
    players: [P('a', 'r', [1.8, 3.4], { n: 4 }), P('s', 'r', [0, 1.1], { n: 7, i: 1 }), P('c', 'r', [-1.2, 6.2], { n: 1, i: 2, shirt: '#ffd43b' }),
      P('x', 'b', [0.9, -1.3], { n: 9, i: 3 }), P('y', 'b', [-2, -5], { n: 2, i: 1 }), P('z', 'b', [2.4, -5.5], { n: 5, i: 5 }), OFF('u', [-5.2, 0], 90)],
    venue: function (K, V) {
      H.indoor(K, V, { w: 9, l: 18, margin: 4, tex: 'court', color: '#e8833a', marginColor: '#2f6fae', draw: volleyLines });
      V.net({ w: 9.6, h: 2.43, bottom: 1.43, mesh: 0.1 });
      K.label('网高 2.43 米|Net 2.43 m', [4.8, 2.6, 0]);
      K.label('进攻线 3 米|3 m attack line', [4.5, 0.05, 3], { to: 1 });
    },
    play: function (v) {
      var R = [
        { c: '力量太小：扣球被拦了回来，蓝方得分。|Too soft: the block sends it straight back. Point to Blue.', end: [[0.55, [1.0, 2.6, -0.1]], [1.4, [1.3, 0.11, 1.2], { h: 0.2 }]], b: '拦网得分|Blocked', col: '#e8590c', s: sc(20, 22) },
        { c: '力量和线路刚好：球越过拦网手落在界内！红方得分。|Just right: past the block and into the court. Point to Red!', end: [[0.75, [-3.2, 0.11, -6.2]]], b: '扣球得分！|Kill! Point', col: '#2f9e44', s: sc(21, 21) },
        { c: '太用力：球飞出底线，蓝方得分。|Too hard: the ball sails past the end line. Point to Blue.', end: [[0.8, [-2.4, 0.11, -10.6]]], b: '出界|Out', col: '#d9480f', s: sc(20, 22) }][v - 1];
      return [
        { d: 5, c: '发球：蓝方在底线后跳发球，红方自由人（黄衣）准备接。|Serve: Blue serves from behind the end line; Red’s libero (yellow) gets ready.', shot: 0.3, score: [[0, sc(20, 21)]],
          who: { z: [[0.01, [2.4, -9.6]], [1.4, [2.4, -9.2]], [3.5, [2.4, -6]]], c: [[2.6, [-1.2, 5.4]]] },
          ball: [[0.01, 'z:lh'], [0.8, 'z:lh'], [1.4, [2.3, 3.0, -9.0], { h: 0.6 }], [3.4, [-1.1, 0.95, 5.1], { h: 2.2 }], [4.9, [0.2, 2.5, 1.0], { h: 1.6 }]],
          act: [[1.4, 'z', 'tennisServe'], [3.4, 'c', 'dig'], [1.3, 'u', 'armOut', { touch: false }]], snd: [[0.3, 'whistle']] },
        { d: 3.6, c: '组织进攻：二传手把球高高托起，攻手助跑起跳。|Build-up: the setter lifts the ball high and the hitter runs in and jumps.', shot: 0.2,
          ball: [[0.7, [0.1, 2.35, 1.0]], [2.8, [1.9, 3.15, 0.75], { h: 1.3 }]],
          who: { a: [[0.9, [2.3, 3.6]], [2.6, [2.0, 1.4]]], x: [[2.4, [1.7, -0.55]]] },
          act: [[0.7, 's', 'set']] },
        { d: 4.2, c: R.c, slow: 0.45, shot: 0.13,
          ball: [[0.5, [1.9, 3.15, 0.75]]].concat(R.end.map(function (k) { return [0.5 + k[0], k[1], k[2]]; })),
          act: [[0.5, 'a', 'smash', { maxLift: 1.0 }], [0.55, 'x', 'block'], [2.2, v === 2 ? 's' : 'y', 'cheer'], [2.0, 'u', 'point', { touch: false }]],
          banner: [[1.4, R.b, R.col]], score: [[1.4, R.s]], snd: [[1.4, 'whistle']], ring: [[1.3, [R.end[R.end.length - 1][1][0], R.end[R.end.length - 1][1][2]], R.col, 0.5]] },
        { d: 4.4, c: '犯规示例：蓝方拦网时手和身体撞到了球网。|Foul: the blue blocker crashes into the net.', shot: 0.34,
          ball: [[0.01, [-1.2, 2.2, 2.6]], [1.5, [-0.6, 2.65, 0.3], { h: 1.0 }], [2.4, [-1.0, 0.11, 2.2], { h: 0.2 }]],
          who: { s: [[1.2, [-0.6, 1.0]]], x: [[1.2, [-0.6, -0.55]], [1.7, [-0.6, -0.12]]] },
          act: [[1.5, 's', 'push'], [1.5, 'x', 'block', { at: [-0.6, 2.45, 0.05] }], [2.7, 'u', 'armUp', { touch: false }]],
          ring: [[1.45, [-0.6, 2.43, 0], '#ff3b30', 0.35]], banner: [[1.8, '犯规：触网|Net fault', '#d6336c']], snd: [[1.8, 'whistle']], cam: { at: [-0.4, 1.8, 0], az: 80, el: 6, dist: 9 } },
        { d: 5, c: '结束：红方先赢三局，赢得比赛，队员围在一起庆祝。|The end: Red takes a third set and wins the match; the players gather to celebrate.', shot: 0.55,
          ball: [[0.01, null]], who: { a: [[2, [0.7, 3.4]]], s: [[2, [0, 2.7]]], c: [[2, [-0.7, 3.5]]], x: [[2, [0.8, -3]]] },
          act: [[2.8, 'a', 'cheer'], [2.9, 's', 'cheer'], [3.0, 'c', 'cheer']], banner: [[0.6, '红方 3:1 胜|Red wins 3–1', '#1668d6', 4]], snd: [[0.6, 'cheer']], cam: { at: [0, 1, 2], az: 50, el: 16, dist: 11 } }
      ];
    }
  });

  H.sport({
    id: 'beach-volleyball', fam: 'ball', region: 'americas', e: '🏖️', n: '沙滩排球|Beach volleyball',
    what: '在沙地上进行的2对2排球。|Two-a-side volleyball played barefoot on sand.',
    how: ['抛硬币决定发球和场地。|A toss decides serve and end.', '发球过网。|Serve over the net.', '两人接球、传球、进攻。|The pair pass, set and attack.', '拦网也算一次触球。|A block counts as one of the three touches.', '定时换边，让风和阳光公平。|Sides switch often to share the sun and wind.'],
    rules: ['每队2人，不能换人。|Two players a side, no substitutes.', '前两局21分，决胜局15分，领先2分。|Sets to 21, decider to 15, two clear.', '每7分换边，决胜局每5分。|Switch every 7 points, every 5 in the third set.', '裁判鸣哨后5秒内发球。|Serve within 5 seconds of the whistle.', '不能用张开的手指轻吊球。|No open-handed finger tips on an attack.'],
    score: '每个回合都得分。|Every rally scores a point.',
    fouls: ['张开手指吊球。|An open-handed tip.', '四次击球（含拦网）。|Four touches, counting the block.', '触网干扰比赛。|Touching the net during play.', '发球超过5秒。|Taking more than 5 seconds to serve.'],
    field: '场地16×8米，没有中线；网高男子2.43米、女子2.24米。|Court 16 × 8 m with no centre line; net 2.43 m (men) or 2.24 m (women).',
    equip: '沙排球、泳装或运动短装、墨镜、赤脚。|Ball, light kit, sunglasses, bare feet.',
    squad: '每队两人，一人偏拦网，一人偏防守。|Two players, often one blocker and one defender.',
    time: '约45分钟–1小时。|About 45–60 minutes.',
    hist: '20世纪初在美国加州和夏威夷的海滩上兴起。|Grew up on the beaches of California and Hawaii in the early 20th century.',
    year: 1920, place: ['圣莫尼卡, 美国|Santa Monica, USA', 34.0, -118.5],
    comps: ['奥运会（1996年起）|Olympic Games (since 1996)', '世界锦标赛|World Championships', 'Beach Pro Tour 世界巡回赛|Beach Pro Tour'],
    safety: '防晒、多喝水；注意沙子温度和沙中异物。|Use sunscreen, drink water, check the sand for heat and sharp objects.',
    tips: ['膝盖弯低，重心向前。|Stay low and forward.', '和队友分工：谁拦谁守。|Agree who blocks and who digs.', '利用风向发球。|Use the wind on your serve.'],
    quiz: [['沙排每队几人？|How many players a side?', '2人|2', '4人|4', '6人|6', '只有两人，没有替补。|Two, with no substitutes.'],
      ['决胜局打到几分？|The deciding set goes to?', '15分|15', '21分|21', '25分|25', '前两局21分，第三局15分。|21 for the first two, 15 for the third.'],
      ['拦网算一次触球吗？|Does a block count as a touch?', '算|Yes', '不算|No', '只有女子算|Only in women’s play', '和室内排球不同。|Unlike indoor volleyball.']],
    calls: [['拦网手碰球后，同队又打了三次。|After a block touch, the team plays three more times.', true, '沙排拦网算一次，总共超过三次。|The block counts, so that is four touches.'], ['球压在边界带上。|The ball touches the boundary tape.', false, '压线为界内。|On the line is in.'], ['球员用张开的手指把球轻点过网。|A player pokes the ball over with spread fingers.', true, '张开手指吊球是犯规。|Open-handed finger play is a fault.']],
    body: ['国际排球联合会 FIVB|FIVB', 'https://www.fivb.com/wp-content/uploads/2025/02/FIVB-BeachVolleyball_Rules2025_2028-EN-v01.pdf', '2025–2028沙排规则：场地、网高、21/15分、换边、2人、5秒发球、拦网计数、吊球犯规。|2025–2028 beach rules: court, net, 21/15 points, court switches, two players, 5-second serve, block counts, finger-tip fault.', '历史和技巧为一般知识。|History and tips are general knowledge.'],
    cmp: [2, 16, 8, true], wiki: ['Beach volleyball', '沙滩排球'], media: 'beach volleyball match',
    ctrlName: '扣球力量|Attack power', results: ['被接起|Dug up', '界内得分|Point', '出界|Out'],
    view: { at: [0, 0.8, 0.8], dist: 17, az: 55, el: 20 }, top: { dist: 30 }, ump: [-6.6, 2.8, 0], eye: 'a', sound: 'wind', hitSound: 'thud', sky: '#a9d8ff',
    ball: { type: 'volleyball', trail: 0.11, scale: 1.25 },
    players: [P('a', 'r', [1.6, 3], { bare: true, shirt: '#e03131', cap: '#ffffff' }), P('s', 'r', [-1, 2.2], { bare: true, i: 2, goggles: '#222222' }),
      P('x', 'b', [0.8, -1], { bare: true, i: 3 }), P('y', 'b', [-1.4, -5], { bare: true, i: 1, cap: '#1c6dd0' }), OFF('u', [-4.8, 0], 90)],
    venue: function (K, V) {
      V.ground({ tex: 'sand', color: '#e3c58c', size: 120 });
      V.field({ w: 8, l: 16, margin: 4, tex: 'sand', draw: function (g) { g.box(0, 0, 8, 16, { lw: 0.08, color: '#1c4f9c' }); } });
      V.water({ size: 80, y: -0.01, amp: 0.05 }).position.set(-58, -0.005, 0);
      V.net({ w: 8.5, h: 2.43, bottom: 1.43, mesh: 0.1 });
      V.stands({ w: 18, l: 26, rows: 4, sides: 'n' });
      var M = K.m;
      [[-9, -6], [-10, 5], [9, -9]].forEach(function (p) { K.cyl(0.12, 0.2, 4.4, M.wood('#8a5a2a'), [p[0], 2.2, p[1]]); for (var i = 0; i < 6; i++) { var a = i * 1.047; var leaf = K.ball(1, M.matte('#2f9e44'), [p[0] + Math.cos(a) * 0.9, 4.35, p[1] + Math.sin(a) * 0.9], { s: [1.1, 0.08, 0.28] }); leaf.rotation.y = -a; leaf.rotation.z = -0.3; } });
      K.label('16 × 8 米沙地|16 × 8 m of sand', [4, 0.1, 8]);
    },
    play: function (v) {
      var R = [
        { c: '力量太小：对方轻松鱼跃救起。|Too soft: the defender dives and saves it.', end: [0.9, [-1.6, 0.25, -4.6], { h: 0.5 }], b: '被救起|Dug', col: '#e8590c', s: sc(18, 18) },
        { c: '刚好打在空当，红方得分！|Right into the gap. Point to Red!', end: [0.8, [2.6, 0.11, -6.4], {}], b: '得分！|Point!', col: '#2f9e44', s: sc(19, 17) },
        { c: '太用力，球飞出界外。|Too hard: the ball flies out.', end: [0.85, [3.6, 0.11, -9.8], {}], b: '出界|Out', col: '#d9480f', s: sc(18, 18) }][v - 1];
      return [
        { d: 4.8, c: '发球：红方在底线后发飘球。|Serve: Red floats the ball over from behind the end line.', shot: 0.27, score: [[0, sc(18, 17)]],
          who: { a: [[0.01, [2, 8.6]], [3, [1.6, 4]]] },
          ball: [[0.01, 'a:lh'], [0.7, 'a:lh'], [1.3, [1.9, 2.9, 8.2], { h: 0.5 }], [3.4, [-1.3, 1.0, -4.6], { h: 2.4 }], [4.7, [-0.4, 2.6, -1.4], { h: 1.5 }]],
          who2: 0, act: [[1.3, 'a', 'tennisServe'], [3.4, 'y', 'dig']], snd: [[0.3, 'whistle']] },
        { d: 3.8, c: '蓝方进攻被红方接起，搭档把球传高。|Blue attacks, Red digs it up and the partner sets high.', shot: 0.5,
          ball: [[0.6, [-0.4, 2.65, -1.0]], [1.4, [1.2, 0.95, 3.2], { h: 0.3 }], [2.6, [0.2, 2.3, 1.2], { h: 1.4 }], [3.7, [1.6, 2.95, 0.7], { h: 1.2 }]],
          who: { x: [[0.5, [-0.4, -1.4]], [2.6, [1.4, -0.6]]], a: [[1.3, [1.2, 3.4]], [3.5, [1.7, 1.5]]], s: [[2.3, [0.2, 1.5]]] },
          act: [[0.6, 'x', 'overhead'], [1.4, 'a', 'dig'], [2.6, 's', 'set']] },
        { d: 4.2, c: R.c, slow: 0.45, shot: 0.13,
          ball: [[0.5, [1.6, 2.95, 0.7]], [0.5 + R.end[0], R.end[1], R.end[2]]],
          who: { y: [[0.5, [-1.4, -4.6]], [1.4, [v === 1 ? -1.5 : -1, v === 1 ? -4.6 : -5]]] },
          act: [[0.5, 'a', 'smash'], [0.5, 'x', 'block'], [1.4, 'y', v === 1 ? 'dive' : 'cheer', { touch: v === 1 }], [2.2, 's', v === 2 ? 'cheer' : 'armsOut', { touch: false }]],
          banner: [[1.4, R.b, R.col]], score: [[1.4, R.s]], snd: [[1.4, 'whistle']], ring: [[1.3, [R.end[1][0], R.end[1][2]], R.col, 0.5]] },
        { d: 4.2, c: '犯规示例：张开手指把球点过网。裁判判罚。|Foul: an open-handed finger tip over the net. The referee calls it.', shot: 0.3,
          ball: [[0.01, [0.6, 2.2, 2.2]], [1.3, [0.9, 2.6, 0.35], { h: 0.8 }], [2.2, [1.0, 0.11, -1.6], { h: 0.3 }]],
          who: { a: [[1.0, [1.1, 0.8]]], x: [[1.2, [0.9, -0.9]]] },
          act: [[1.3, 'a', 'set'], [2.4, 'u', 'armUp', { touch: false }]], ring: [[1.25, [0.9, 2.6, 0.35], '#ff3b30', 0.3]],
          banner: [[1.6, '犯规：手指吊球|Illegal finger tip', '#d6336c']], snd: [[1.6, 'whistle']], cam: { at: [0.6, 1.8, 0.2], az: 75, el: 6, dist: 8 } },
        { d: 4.6, c: '结束：赢下两局的一方胜，双方在网前握手。|The end: two sets win it, and the pairs shake hands at the net.', shot: 0.7,
          ball: [[0.01, null]], who: { a: [[2.2, [0.6, 0.7]]], s: [[2.2, [-0.7, 0.7]]], x: [[2.2, [0.6, -0.7]]], y: [[2.2, [-0.7, -0.7]]] },
          act: [[1, 'a', 'cheer']], banner: [[0.5, '红方 2:0 胜|Red wins 2–0', '#1668d6', 4]], snd: [[0.5, 'cheer']], cam: { at: [0, 1, 0], az: 70, el: 14, dist: 9 } }
      ];
    }
  });

  H.sport({
    id: 'sepak-takraw', fam: 'ball', region: 'asia', e: '🦶', n: '藤球|Sepak takraw',
    what: '用脚、膝、胸和头把藤球踢过网的运动，马来西亚和东南亚很流行。|A net sport played with a woven ball using feet, knees, chest and head. Very popular in Malaysia and South-East Asia.',
    how: ['抛硬币决定哪方先发球。|A toss decides who serves first.', '队友把球抛给发球员（tekong），他单脚高踢发球过网。|A team-mate throws the ball to the server (tekong), who kicks it over.', '接球方最多三次触球，不能用手臂。|The receivers get up to three touches, never with the arm.', '攻手翻身倒挂射门式扣球。|The striker leaps and scissor-kicks the ball down.', '对方在网前用脚或背拦网。|The other side blocks at the net with legs or back.'],
    rules: ['每队场上3人（regu）。|Three players a side (a regu).', '每局15分；14平时打到17分。|Sets to 15; at 14-all they play to 17.', '三局两胜。|Best of three sets.', '每队连续最多触球3次，球不能碰手臂。|No more than three touches, and never the arm.', '发球员发球时要有脚在场内指定位置、不能踩线。|The server must not step on the lines when serving.'],
    score: '每个回合都得分。|Every rally scores a point.',
    fouls: ['球碰到手臂。|The ball touches an arm.', '超过三次触球。|More than three touches.', '身体或衣服碰网。|Body or clothing touches the net.', '脚越过中线干扰。|Crossing into the other court.'],
    field: '场地13.4×6.1米（和羽毛球场相同）；网中间高男子1.52米、女子1.42米。|Court 13.4 × 6.1 m, like badminton; net 1.52 m in the middle for men, 1.42 m for women.',
    equip: '藤编或合成藤球、橡胶底球鞋。|Woven rattan or synthetic ball, rubber-soled shoes.',
    squad: '发球员 tekong、喂球/进攻左右翼（feeder 和 striker/killer）。|Tekong (server), feeder and striker.',
    time: '约45分钟–1小时。|About 45–60 minutes.',
    hist: '源自马来世界古老的踢藤球游戏 sepak raga；现代网式玩法在20世纪40年代的马来亚成形。|Grew from the old Malay game sepak raga; the modern net game took shape in Malaya in the 1940s.',
    year: 1945, place: ['槟城, 马来西亚|Penang, Malaysia', 5.41, 100.33],
    comps: ['亚运会（1990年起）|Asian Games (since 1990)', '东南亚运动会|SEA Games', 'ISTAF 世界杯|ISTAF World Cup'],
    safety: '高踢前要充分拉伸；落地练习先在软垫上。|Stretch well; practise overhead kicks on soft mats first.',
    tips: ['先练用脚内侧颠球。|Start by juggling with the inside of the foot.', '身体放松，眼睛盯球。|Stay loose and watch the ball.', '倒钩要有教练指导。|Learn the roll spike with a coach.'],
    quiz: [['藤球每队几人？|How many players in a regu?', '3人|3', '5人|5', '6人|6', '发球员、喂球员和攻手。|Server, feeder and striker.'],
      ['身体哪里不能碰球？|Which body part may not touch the ball?', '手臂|The arm', '头|The head', '膝盖|The knee', '手臂触球是犯规。|Arm contact is a fault.'],
      ['“sepak takraw” 的意思是？|What does "sepak takraw" mean?', '踢＋藤球（马来语和泰语）|Kick plus woven ball (Malay and Thai)', '飞球|Flying ball', '高网|High net', 'sepak 是马来语“踢”，takraw 是泰语藤球。|Sepak is Malay for kick; takraw is Thai for the ball.']],
    calls: [['发球擦网后落在对方界内。|A serve clips the net and lands in.', false, '发球触网过去是好球。|A net-touching serve that goes over is good.'], ['防守时球打在手臂上。|The ball hits a defender’s arm.', true, '任何手臂触球都是犯规。|Arm contact is always a fault.'], ['同一球员连续两次用脚控球再传出。|One player takes two touches in a row and then passes.', false, '同一人可以连续触球，只要总数不超过三次。|One player may touch in a row as long as the team takes no more than three.']],
    body: ['国际藤球联合会 ISTAF|International Sepaktakraw Federation (ISTAF)', 'https://img1.wsimg.com/blobby/go/b28abe2b-c8e0-4c25-b6ac-d2655417c6c3/Law%20of%20the%20Game%202024%20%20-%20Double%20-cd0e741.pdf', 'ISTAF 2024 规则（双人赛版本）：场地、网高、15分与17分封顶、三局两胜、三次触球、手臂犯规、触网。|ISTAF 2024 Law of the Game (doubles edition): court, net, 15 points and 17 cap, best of three, three touches, arm fault, net.', '打开的是双人赛版本；三人 regu 赛的发球区细节未逐条对照。历史为一般知识。|The document opened is the doubles edition; three-a-side service positions were not checked. History is general knowledge.'],
    cmp: [3, 13.4, 6.1, false], wiki: ['Sepak takraw', '藤球'], media: 'sepak takraw match',
    ctrlName: '倒钩力量|Spike power', results: ['被拦回|Blocked', '界内得分|Point', '出界|Out'],
    view: { at: [0, 0.6, 0.6], dist: 13, az: 52, el: 20 }, top: { dist: 23 }, ump: [-4.4, 2.3, 0], eye: 'a', sound: 'crowd', hitSound: 'clack',
    ball: { type: 'sepak', trail: 0.08, scale: 1.3 },
    players: [P('a', 'r', [1.3, 1.6], { n: 9 }), P('f', 'r', [-1.6, 1.8], { n: 6, i: 1 }), P('t', 'r', [0, 4.6], { n: 3, i: 2 }),
      P('x', 'b', [1.2, -1], { n: 8, i: 3 }), P('y', 'b', [-1.4, -3], { n: 5, i: 5 }), P('z', 'b', [0, -4.6], { n: 2, i: 1 }), OFF('u', [-4.1, 0], 90)],
    venue: function (K, V) {
      H.indoor(K, V, { w: 6.1, l: 13.4, margin: 3, tex: 'court', color: '#2f7fb8', marginColor: '#c2562f', draw: function (g) {
        g.box(0, 0, 6.06, 13.36, { lw: 0.05 }); g.line(-3.05, 0, 3.05, 0, 0.05);
        [-1, 1].forEach(function (s) { g.circle(0, s * 4.25, 0.3, { lw: 0.04 }); g.arc(-3.05, 0, 0.9, s > 0 ? 0 : -Math.PI / 2, s > 0 ? Math.PI / 2 : 0, { lw: 0.04 }); g.arc(3.05, 0, 0.9, s > 0 ? Math.PI / 2 : Math.PI, s > 0 ? Math.PI : Math.PI * 1.5, { lw: 0.04 }); });
      } });
      V.net({ w: 6.1, h: 1.55, sag: 0.03, bottom: 0.85, mesh: 0.07 });
      K.label('发球圈|Service circle', [0, 0.05, 4.25], { to: 0 });
      K.label('网高 1.52 米|Net 1.52 m', [3.1, 1.6, 0]);
    },
    play: function (v) {
      var R = [
        { c: '力量太小：球撞在对方拦网腿上弹回。|Too soft: it bounces back off the block.', end: [[0.45, [0.9, 1.7, -0.15]], [1.3, [1.2, 0.08, 1.1], { h: 0.2 }]], b: '被拦|Blocked', col: '#e8590c', s: sc(11, 13) },
        { c: '倒钩刚好：藤球直插对方地板！|A perfect roll spike drills it into their floor!', end: [[0.6, [-1.6, 0.08, -3.9]]], b: '得分！|Point!', col: '#2f9e44', s: sc(12, 12) },
        { c: '太用力：球飞出底线。|Too hard: the ball flies over the back line.', end: [[0.7, [-1.4, 0.08, -8.0]]], b: '出界|Out', col: '#d9480f', s: sc(11, 13) }][v - 1];
      return [
        { d: 5, c: '发球：队友把球抛给 tekong，他单脚踩圈，高抬腿踢过网。|Serve: a team-mate tosses the ball and the tekong kicks it over with one foot in the circle.', shot: 0.42, score: [[0, sc(11, 12)]],
          who: { t: [[0.01, [0, 4.35]]], f: [[0.01, [-1.9, 1.2]]] },
          ball: [[0.01, 'f:rh'], [1.0, 'f:rh'], [2.1, [-0.05, 1.85, 3.65], { h: 0.7 }], [3.5, [0.3, 1.1, -4.0], { h: 1.0 }], [4.9, [-1.0, 2.0, -1.6], { h: 0.8 }]],
          act: [[1.0, 'f', 'underarm', { touch: false }], [2.1, 't', 'highkick', { reachMove: 0.4 }], [3.5, 'z', 'kick']], snd: [[0.4, 'whistle'], [2.1, 'kick']] },
        { d: 4.2, c: '组织进攻：红方用头顶接起对方进攻，再高高喂给攻手。|Build-up: Red heads up the return and lifts it high for the striker.', shot: 0.36,
          ball: [[0.5, [-0.8, 1.85, -1.2]], [1.5, [-1.0, 1.75, 2.0], { h: 0.8 }], [2.8, [0.4, 0.55, 1.5], { h: 1.4 }], [4.1, [1.0, 2.35, 0.55], { h: 1.1 }]],
          who: { y: [[0.4, [-1, -1.6]]], f: [[1.3, [-1.1, 2.1]]], a: [[2.6, [0.5, 1.6]], [3.8, [1.0, 1.1]]] },
          act: [[0.5, 'y', 'highkick'], [1.5, 'f', 'head'], [2.8, 'a', 'kick']] },
        { d: 4.6, c: R.c, slow: 0.4, shot: 0.16,
          ball: [[0.7, [0.9, 2.45, 0.45], { h: 0.3 }]].concat(R.end.map(function (k) { return [0.7 + k[0], k[1], k[2]]; })),
          who: { x: [[0.7, [0.9, -0.55]]], a: [[2.6, [1.0, 1.6], { rot: [0, 0, 0] }]] },
          act: [[0.7, 'a', 'overheadKick', { maxLift: 1.2 }], [0.75, 'x', 'hop'], [2.8, v === 2 ? 'f' : 'y', 'cheer'], [2.6, 'u', 'point', { touch: false }]],
          banner: [[1.6, R.b, R.col]], score: [[1.6, R.s]], snd: [[0.7, 'kick'], [1.6, 'whistle']], ring: [[1.4, [R.end[R.end.length - 1][1][0], R.end[R.end.length - 1][1][2]], R.col, 0.4]], cam: { at: [0.4, 1.2, 0], az: 75, el: 8, dist: 8 } },
        { d: 4.2, c: '犯规示例：球打在防守队员的手臂上。|Foul: the ball strikes a defender’s arm.', shot: 0.33,
          ball: [[0.01, [0.8, 2.2, 1.0]], [1.3, [-1.2, 1.2, -2.6], { h: 0.3 }], [2.4, [-2.0, 0.08, -2.0], { h: 0.5 }]],
          who: { y: [[1.0, [-1.2, -2.8]]] },
          act: [[0.05, 'a', 'kick'], [1.3, 'y', 'push'], [2.4, 'u', 'armUp', { touch: false }]], ring: [[1.25, [-1.2, 1.2, -2.6], '#ff3b30', 0.28]],
          banner: [[1.6, '犯规：手臂触球|Arm touch: fault', '#d6336c']], snd: [[1.6, 'whistle']], score: [[1.6, sc(v === 2 ? 13 : 12, v === 2 ? 12 : 13)]], cam: { at: [-1, 1, -2.4], az: 30, el: 14, dist: 7 } },
        { d: 4.6, c: '结束：先赢两局的一方胜，双方在网前握手。|The end: two sets win the match, and both regus shake hands at the net.', shot: 0.7,
          ball: [[0.01, null]], who: { a: [[2.2, [1.2, 0.7]]], f: [[2.2, [0, 0.7]]], t: [[2.2, [-1.2, 0.7]]], x: [[2.2, [1.2, -0.7]]], y: [[2.2, [0, -0.7]]], z: [[2.2, [-1.2, -0.7]]] },
          act: [[3.3, 'a', 'cheer']], banner: [[0.5, '红方 2:1 胜|Red wins 2–1', '#1668d6', 4]], snd: [[0.5, 'cheer']], cam: { at: [0, 0.9, 0], az: 72, el: 14, dist: 8.5 } }
      ];
    }
  });

  H.sport({
    id: 'netball', fam: 'ball', region: 'europe', e: '🥅', n: '投球（篮网球）|Netball',
    what: '七人制团队球类，只能传球、不能运球，只有两名前锋可以投篮。|A seven-a-side passing game with no dribbling; only two players may shoot.',
    how: ['每节和每次进球后从中圈开球。|A centre pass starts each quarter and follows every goal.', '接球后不能走步，三秒内传出或投出。|After catching, you may not travel; pass or shoot within 3 seconds.', '球员按位置只能进入指定区域。|Each position may only enter certain thirds.', '射手在投篮圈内投篮。|Shooters score from inside the goal circle.', '防守者要退开0.9米才能举手封堵。|Defenders must be 0.9 m away before raising their arms.'],
    rules: ['每队场上7人。|Seven players a side.', '不能运球或带球走。|No running with the ball.', '持球最多3秒。|Hold the ball for no more than 3 seconds.', '只有 GS 和 GA 能投篮。|Only GS and GA may score.', '身体接触要判罚。|Contact is penalised.'],
    score: '球从上方穿过篮圈得分。|The ball through the ring from above scores.',
    fouls: ['走步。|Footwork (travelling).', '持球超过3秒。|Held ball.', '身体接触。|Contact.', '离对手不足0.9米就伸手封堵。|Obstruction inside 0.9 m.'],
    field: '场地30.5×15.25米，分三段；篮圈高3.05米，没有篮板。|Court 30.5 × 15.25 m in three thirds; ring 3.05 m high with no backboard.',
    equip: '5号球、号码背心（标位置）、球鞋。|Size 5 ball, position bibs, court shoes.',
    squad: 'GS、GA、WA、C、WD、GD、GK。|GS, GA, WA, C, WD, GD, GK.',
    time: '4节，每节15分钟。|Four 15-minute quarters.',
    hist: '1890年代在英国从早期篮球改编而来，在英联邦国家特别流行。|Adapted from early basketball in England in the 1890s; very popular across the Commonwealth.',
    year: 1892, place: ['伦敦, 英国|London, England', 51.5, -0.12],
    comps: ['世界杯|Netball World Cup', '英联邦运动会|Commonwealth Games', '亚洲锦标赛|Asian Netball Championships'],
    safety: '急停落地要屈膝，保护膝盖和脚踝。|Land softly with bent knees to protect knees and ankles.',
    tips: ['传球要快。|Move the ball quickly.', '跑出空位要假动作。|Feint before you dodge into space.', '投篮时手肘向上、屈膝。|Shoot with a high elbow and bent knees.'],
    quiz: [['谁可以投篮？|Who may shoot?', 'GS 和 GA|GS and GA', '所有人|Everyone', '只有 C|Only C', '其他位置不能投篮。|No other position may score.'],
      ['可以运球吗？|May you dribble the ball?', '不可以|No', '可以|Yes', '只在中场|Only in the middle third', '接球后只能传或投。|You may only pass or shoot.'],
      ['篮圈多高？|How high is the ring?', '3.05米|3.05 m', '2.43米|2.43 m', '3.50米|3.50 m', '和篮球同高。|The same as basketball.']],
    calls: [['射手接球后原地以一只脚为轴转身。|A shooter pivots on the landing foot.', false, '转身不抬起落地脚是允许的。|Pivoting is allowed.'], ['防守者在0.5米处举手挡射门。|A defender raises arms from half a metre away.', true, '要离开0.9米，否则是阻挡。|Inside 0.9 m is obstruction.'], ['球员持球数到4秒才传。|A player holds the ball for four seconds.', true, '最多3秒。|Three seconds is the limit.']],
    body: ['世界投球联合会 World Netball|World Netball', 'https://netball.com.au/news/changes-world-netball-rules', '从澳大利亚投球协会页面确认了2024版规则关于接触和战术换人的更新。|The 2024 updates on contact and tactical changes, from the Netball Australia page.', '官方规则书网站无法读取，场地、时间、3秒、0.9米和位置规则为一般知识，没有对照。|The official rulebook site could not be read; court, timing, 3 seconds, 0.9 m and positions are general knowledge, not checked.'],
    cmp: [7, 30.5, 15.25, false], wiki: ['Netball', '无挡板篮球'], media: 'netball match',
    ctrlName: '投篮力量|Shot power', results: ['投短了|Short', '进球|Goal', '投大了|Long'],
    view: { at: [0, 1.2, -9.5], dist: 16, az: 56, el: 18 }, top: { dist: 45 }, ump: [-8.6, 1.7, -10], eye: 'a', sound: 'crowd', hitSound: 'thud',
    ball: { type: 'netball', trail: 0.11, scale: 1.2 },
    players: [P('a', 'r', [1.2, -11], { skirt: '#a61e1e', hairLong: true, n: 1 }), P('b', 'r', [-2.5, -8], { skirt: '#a61e1e', hairLong: true, i: 1 }), P('c', 'r', [0.5, -0.4], { skirt: '#a61e1e', hairLong: true, i: 2 }),
      P('x', 'b', [0.6, -12.4], { skirt: '#144d94', hairLong: true, i: 3 }), P('y', 'b', [-1.5, -9], { skirt: '#144d94', hairLong: true, i: 5 }), OFF('u', [-8.4, -8], 90, { shirt: '#f8f9fa' })],
    venue: function (K, V) {
      H.indoor(K, V, { w: 15.25, l: 30.5, margin: 2.5, tex: 'court', color: '#2e7d5b', marginColor: '#27455e', draw: function (g) {
        g.box(0, 0, 15.2, 30.45, { lw: 0.05 });
        [-5.08, 5.08].forEach(function (z) { g.line(-7.62, z, 7.62, z, 0.05); });
        g.circle(0, 0, 0.45);
        [-15.25, 15.25].forEach(function (z) { g.arc(0, z, 4.9, z < 0 ? 0 : Math.PI, z < 0 ? Math.PI : Math.PI * 2, { fill: 'rgba(255,255,255,.10)' }); });
      } }, { rows: 5 });
      V.hoop({ z: -15.25, x: 0, board: false, r: 0.19, reach: 0 }); V.hoop({ z: 15.25, x: 0, board: false, r: 0.19, reach: 0 });
      K.label('投篮圈 半径 4.9 米|Goal circle, 4.9 m radius', [3.5, 0.05, -11.8]);
      K.label('篮圈 3.05 米，无篮板|Ring 3.05 m, no board', [0, 3.5, -15.25]);
    },
    play: function (v) {
      var R = [
        { c: '力量太小：球碰到篮圈前沿弹出。|Too soft: it hits the front of the ring.', end: [[0.9, [0, 3.0, -14.95], { h: 1.1 }], [1.9, [0.9, 0.11, -12.4], { h: 0.3 }]], b: '没进|Missed', col: '#e8590c', s: sc(31, 30) },
        { c: '弧线刚好：空心入篮！|Perfect arc: straight through the ring!', end: [[1.0, [0, 3.14, -15.25], { h: 1.25 }], [1.35, [0, 2.6, -15.25]], [1.9, [0.05, 0.11, -15.2], { ease: 'in' }]], b: '进球！|Goal!', col: '#2f9e44', s: sc(32, 30) },
        { c: '太用力：球越过篮圈出界。|Too hard: it sails over the ring and out.', end: [[1.1, [-0.2, 2.6, -16.6], { h: 1.4 }], [1.8, [-0.4, 0.11, -17.6]]], b: '投大了|Too long', col: '#d9480f', s: sc(31, 30) }][v - 1];
      return [
        { d: 4.6, c: '中圈开球：哨声响后，中锋传给冲进中段的队友。|Centre pass: after the whistle the centre passes to a team-mate running in.', shot: 0.55, score: [[0, sc(31, 30)]],
          who: { c: [[0.01, [0, 0]]], b: [[0.01, [-4, -4.2]], [2.4, [-2.4, -6.5]]] },
          ball: [[0.01, 'c:hands'], [1.4, 'c:hands'], [2.5, [-2.4, 1.3, -6.4], { h: 0.8 }], [4.5, 'b:hands']],
          act: [[1.4, 'c', 'chest'], [2.5, 'b', 'catch']], snd: [[0.6, 'whistle']], cam: { at: [-1, 1, -4], az: 65, el: 20, dist: 15 } },
        { d: 4.4, c: '推进：不能运球，只能接力传球，球进投篮圈找射手。|Move it on: no dribbling, so pass it into the circle to the shooter.', shot: 0.45,
          ball: [[0.6, 'b:hands'], [1.9, [1.4, 1.55, -11.8], { h: 1.3 }], [4.3, 'a:hands']],
          who: { a: [[1.6, [1.4, -11.8]], [3.6, [0.6, -12.6]]], x: [[1.8, [0.8, -13]], [3.6, [0.3, -13.8]]], y: [[2, [-1, -10.5]]] },
          act: [[0.6, 'b', 'chest'], [1.9, 'a', 'catch']] },
        { d: 4.4, c: R.c, slow: 0.5, shot: 0.22,
          ball: [[0.9, 'a:hands']].concat(R.end.map(function (k) { return [0.9 + k[0], k[1], k[2]]; })),
          who: { a: [[0.3, [0.5, -12.6], { face: [0, -15.25] }]], x: [[0.6, [0.2, -13.9], { face: 'a' }]] },
          act: [[0.9, 'a', 'shoot', { noJump: true }], [2.9, v === 2 ? 'b' : 'x', 'cheer']],
          banner: [[2.2, R.b, R.col]], score: [[2.2, R.s]], snd: [[2.2, v === 2 ? 'cheer' : 'whistle']], cam: { at: [0, 1.9, -13.6], az: 88, el: 6, dist: 9 } },
        { d: 4.2, c: '犯规示例：防守者离持球人太近就举手，判阻挡。|Foul: the defender raises arms too close to the player with the ball. Obstruction.', shot: 0.45,
          ball: [[0.01, 'a:hands']], who: { a: [[0.01, [1.4, -11]]], x: [[1.2, [1.0, -11.7], { face: 'a' }]] },
          act: [[1.5, 'x', 'block', { touch: false, noJump: true, dur: 2.4 }], [2.4, 'u', 'armUp', { touch: false }]], ring: [[1.4, [1.2, -11.35], '#ff3b30', 0.45, 3]],
          banner: [[1.9, '阻挡：距离不足 0.9 米|Obstruction: inside 0.9 m', '#d6336c']], snd: [[1.9, 'whistle']], cam: { at: [1.2, 1.2, -11.3], az: 80, el: 8, dist: 5.5 } },
        { d: 4.6, c: '结束：四节打完，进球多的一方胜。|The end: after four quarters the side with more goals wins.', shot: 0.6,
          ball: [[0.01, null]], who: { a: [[2.4, [0.6, -9.6]]], b: [[2.4, [-0.6, -9.6]]], c: [[2.4, [0, -8.8]]], x: [[2.4, [2.6, -10]]] },
          act: [[2.9, 'a', 'cheer'], [3.0, 'b', 'cheer'], [3.1, 'c', 'cheer']], banner: [[0.5, '终场：红方胜|Full time: Red wins', '#1668d6', 4]], snd: [[0.5, 'cheer']], cam: { at: [0, 1, -9.4], az: 40, el: 14, dist: 8 } }
      ];
    }
  });

  H.sport({
    id: 'basketball', fam: 'ball', region: 'americas', e: '🏀', n: '篮球|Basketball',
    what: '两队各5人，运球、传球，把球投进对方篮筐。|Two teams of five dribble and pass, then shoot the ball through the hoop.',
    how: ['中圈跳球开始比赛。|A jump ball starts the game.', '运球前进或传给队友。|Dribble or pass to move the ball.', '24秒内必须出手并碰到篮圈。|A shot must hit the rim within 24 seconds.', '投进得2分、3分或罚球1分。|A basket is worth 2 or 3; a free throw 1.', '防守方抢篮板、抢断、封盖。|Defenders rebound, steal and block.'],
    rules: ['每队场上5人。|Five players a side.', '4节，每节10分钟，平局加时5分钟。|Four 10-minute quarters; 5-minute overtimes.', '进攻时限24秒。|24-second shot clock.', '不能走步或两次运球。|No travelling or double dribble.', '个人5次犯规下场。|Five personal fouls and you are out.'],
    score: '三分线外3分，线内2分，罚球1分。|3 beyond the arc, 2 inside, 1 per free throw.',
    fouls: ['走步（带球超过两步）。|Travelling.', '两次运球。|Double dribble.', '打手、推人、阻挡。|Hitting, pushing or blocking fouls.', '进攻三秒。|Three seconds in the key.'],
    field: '场地28×15米；篮筐高3.05米；三分线半径6.75米。|Court 28 × 15 m; rim 3.05 m; three-point arc 6.75 m.',
    equip: '篮球、球衣、球鞋。|Ball, kit, shoes.',
    squad: '控球后卫、得分后卫、小前锋、大前锋、中锋。|Point guard, shooting guard, small forward, power forward, centre.',
    time: '4×10分钟（FIBA）。|4 × 10 minutes (FIBA).',
    hist: '1891年由体育老师 James Naismith 在美国发明，最初用桃子筐当篮筐。|Invented in 1891 by teacher James Naismith in the USA, first using peach baskets.',
    year: 1891, place: ['斯普林菲尔德, 美国|Springfield, USA', 42.1, -72.59],
    comps: ['奥运会（1936年起）|Olympic Games (since 1936)', 'FIBA 世界杯|FIBA World Cup', 'NBA 联赛（规则略有不同）|NBA (with its own rules)'],
    safety: '热身脚踝；落地要稳；不要拉篮网或吊筐。|Warm up ankles, land well, never hang on the rim.',
    tips: ['运球时抬头看队友。|Keep your head up while dribbling.', '投篮屈膝、手腕下压。|Bend your knees and flick the wrist.', '传球到队友胸前。|Pass to your team-mate’s chest.'],
    quiz: [['进攻时限是多少？|How long is the shot clock?', '24秒|24 seconds', '30秒|30 seconds', '8秒|8 seconds', '抢到进攻篮板后重置为14秒。|It resets to 14 after an offensive rebound.'],
      ['三分线外投进得几分？|A basket from beyond the arc is worth?', '3分|3', '2分|2', '4分|4', '线内是2分。|Inside the arc is 2.'],
      ['几次个人犯规要下场？|How many fouls foul you out (FIBA)?', '5次|5', '3次|3', '10次|10', 'NBA 是6次。|The NBA allows six.']],
    calls: [['球员收球后走了两步上篮。|A player gathers the dribble, takes two steps and lays it up.', false, '两步是允许的。|Two steps are allowed.'], ['运球停下抱球后，又开始运球。|A player picks up the dribble and then dribbles again.', true, '两次运球。|Double dribble.'], ['防守者打到投篮者手臂。|A defender hits the shooter’s arm.', true, '打手犯规，判罚球。|A foul: free throws.']],
    body: ['国际篮球联合会 FIBA|FIBA', 'https://assets.fiba.basketball/image/upload/documents-corporate-fiba-official-rules-2026-v1-0.pdf', 'FIBA 2026 规则（2026年10月1日起）：场地、节数、24秒、三分线、5次犯规、走步、3秒、8秒。|FIBA Official Basketball Rules 2026 (from 1 October 2026): court, quarters, shot clock, three-point line, five fouls, travelling, 3 and 8 seconds.', '篮筐高度和器材部分没有读到；历史和技巧为一般知识。|The equipment part (rim height) was not read; history and tips are general knowledge.'],
    cmp: [5, 28, 15, true], wiki: ['Basketball', '篮球'], media: 'basketball game',
    ctrlName: '投篮力量|Shot power', results: ['打铁|Short', '空心进|Swish', '太远|Long'],
    view: { at: [0, 1.4, -8], dist: 16.5, az: 52, el: 18 }, top: { dist: 42 }, ump: [-8.4, 1.8, -7], eye: 'a', sound: 'crowd', hitSound: 'thud',
    ball: { type: 'basketball', trail: 0.12, scale: 1.2 },
    players: [P('a', 'r', [2.5, -1], { n: 3, sleeves: false }), P('b', 'r', [-3, -8], { n: 7, i: 1 }), P('c', 'r', [3.5, -10.5], { n: 12, i: 2 }),
      P('x', 'b', [2, -3.2], { n: 4, i: 3 }), P('y', 'b', [-2.2, -9.2], { n: 8, i: 5 }), P('z', 'b', [0.6, -11], { n: 15, i: 1, scale: 1.08 }), OFF('u', [-8.2, -6], 90, { shirt: '#8d99a8' })],
    venue: function (K, V) {
      H.indoor(K, V, { w: 15, l: 28, margin: 2.5, tex: 'wood', color: '#d8a768', marginColor: '#7a3b2a', draw: function (g) {
        g.box(0, 0, 14.95, 27.95, { lw: 0.05 }); g.line(-7.5, 0, 7.5, 0, 0.05); g.circle(0, 0, 1.8);
        [-1, 1].forEach(function (s) {
          var bz = s * 12.425;
          g.rect(-2.45, s < 0 ? -14 : 14 - 5.8, 4.9, 5.8, { fill: 'rgba(190,60,40,.45)' });
          g.arc(0, s * 8.2, 1.8, 0, Math.PI * 2);
          var a = Math.asin(Math.sqrt(1 - Math.pow(6.6 / 6.75, 2))), dz = Math.sqrt(6.75 * 6.75 - 6.6 * 6.6);
          [-6.6, 6.6].forEach(function (x) { g.line(x, s * 14, x, bz - s * dz, 0.05); });
          var a0 = Math.atan2(dz, 6.6);
          if (s < 0) g.arc(0, bz, 6.75, a0, Math.PI - a0); else g.arc(0, bz, 6.75, Math.PI + a0, Math.PI * 2 - a0);
          g.arc(0, bz, 1.25, s < 0 ? 0 : Math.PI, s < 0 ? Math.PI : Math.PI * 2);
        });
      } }, { rows: 5 });
      V.hoop({ z: -12.425 }); V.hoop({ z: 12.425 });
      K.label('三分线 6.75 米|3-point line 6.75 m', [4.6, 0.05, -7.6]);
      K.label('篮筐 3.05 米|Rim 3.05 m', [0, 3.6, -12.4]);
    },
    play: function (v) {
      var R = [
        { c: '力量太小：球打在筐前沿弹出，蓝方抢到篮板。|Too soft: front of the rim, and Blue grabs the rebound.', end: [[1.0, [0, 3.1, -12.15], { h: 1.5 }], [1.9, [0.5, 2.5, -11.2], { h: 0.8 }]], b: '没进|No basket', col: '#e8590c', s: sc(78, 76) },
        { c: '弧线刚好：三分球空心入网！|Perfect arc: a swish for three!', end: [[1.15, [0, 3.18, -12.425], { h: 1.8 }], [1.45, [0, 2.6, -12.425]], [2.0, [0.05, 0.12, -12.4], { ease: 'in' }]], b: '三分！|Three points!', col: '#2f9e44', s: sc(81, 76) },
        { c: '太用力：球砸在篮板上弹飞。|Too hard: it bangs off the backboard.', end: [[1.0, [0.15, 3.75, -12.75], { h: 1.6 }], [2.0, [1.8, 0.12, -9.4], { h: 0.8 }]], b: '没进|No basket', col: '#d9480f', s: sc(78, 76) }][v - 1];
      return [
        { d: 4.8, c: '运球推进：控卫边运球边过半场，防守者贴身。|Bring it up: the guard dribbles over half-way with a defender in front.', shot: 0.5, score: [[0, sc(78, 76)]],
          who: { a: [[0.01, [2.6, 0.5]], [4.4, [2.2, -5.2]]], x: [[0.01, [2.2, -2]], [4.4, [1.6, -6.6]]] },
          ball: [[0.01, [2.2, 1.0, 0.2]], [0.5, [2.15, 0.12, -0.3]], [1.0, [2.2, 1.0, -0.9]], [1.5, [2.1, 0.12, -1.4]], [2.0, [2.15, 1.0, -2.0]], [2.5, [2.0, 0.12, -2.6]], [3.0, [2.1, 1.0, -3.2]], [3.5, [1.9, 0.12, -3.8]], [4.1, 'a:hands']],
          snd: [[0.5, 'bounce'], [1.5, 'bounce'], [2.5, 'bounce'], [3.5, 'bounce']], cam: { at: [1.5, 1, -3], az: 62, el: 16, dist: 11 } },
        { d: 4.4, c: '传球：分给内线，内线吸引防守后再分到三分线外。|Pass: into the post, draw the defence, then kick it back out to the arc.', shot: 0.62,
          ball: [[0.6, 'a:hands'], [1.4, [3.4, 1.4, -10.4], { h: 0.4 }], [2.0, 'c:hands'], [2.9, [-4.6, 1.4, -7.6], { h: 1.2 }], [4.3, 'b:hands']],
          who: { b: [[2.4, [-4.9, -7.2]]], y: [[1.6, [-0.6, -10]], [3.8, [-3.6, -8.4]]], z: [[1.6, [2.6, -11]]] },
          act: [[0.6, 'a', 'chest'], [1.4, 'c', 'catch'], [2.0, 'c', 'chest'], [2.9, 'b', 'catch']] },
        { d: 4.6, c: R.c, slow: 0.5, shot: 0.4,
          ball: [[0.95, 'b:hands']].concat(R.end.map(function (k) { return [0.95 + k[0], k[1], k[2]]; })),
          who: { b: [[0.3, [-4.9, -7.2], { face: [0, -12.425] }]], y: [[0.8, [-4.2, -7.9], { face: 'b' }]], z: [[1.8, [0.6, -11.2]]] },
          act: [[0.95, 'b', 'shoot'], [1.0, 'y', 'block', { touch: false }], [2.8, v === 1 ? 'z' : v === 2 ? 'c' : 'x', v === 1 ? 'hop' : 'cheer', { touch: false }]],
          banner: [[2.3, R.b, R.col]], score: [[2.3, R.s]], snd: [[2.3, v === 2 ? 'cheer' : 'clack']], cam: { at: [-2, 2.2, -10.6], az: 16, el: 7, dist: 12.5 } },
        { d: 4.4, c: '犯规示例：投篮时手臂被打到，吹罚打手犯规。|Foul: the shooter is hit on the arm. Whistle: shooting foul.', shot: 0.38,
          ball: [[0.01, 'b:hands'], [1.5, 'b:hands'], [2.6, [-2.6, 0.12, -9.4], { h: 1.0 }]],
          who: { b: [[0.01, [-4.4, -8], { face: [0, -12.425] }]], y: [[1.1, [-4.0, -8.5], { face: 'b' }]] },
          act: [[1.5, 'b', 'shoot'], [1.55, 'y', 'punch', { at: [-4.3, 2.15, -8.2] }], [2.6, 'u', 'armUp', { touch: false }]],
          ring: [[1.5, [-4.3, 2.2, -8.2], '#ff3b30', 0.35]], banner: [[1.9, '打手犯规：罚球|Foul: free throws', '#d6336c']], snd: [[1.9, 'whistle']], cam: { at: [-4.2, 1.6, -8.2], az: 75, el: 6, dist: 6 } },
        { d: 4.6, c: '结束：第四节哨响，分高的一方胜。|The end: the final buzzer goes and the higher score wins.', shot: 0.6,
          ball: [[0.01, null]], who: { a: [[2.4, [0.5, -5]]], b: [[2.4, [-0.7, -5.2]]], c: [[2.4, [0, -4.2]]], x: [[2.4, [3, -6]]] },
          act: [[2.9, 'a', 'cheer'], [3.0, 'b', 'cheer'], [3.1, 'c', 'cheer']], banner: [[0.5, '终场：红方胜|Final: Red wins', '#1668d6', 4]], snd: [[0.3, 'beep'], [0.7, 'cheer']], cam: { at: [0, 1, -5], az: 40, el: 14, dist: 8 } }
      ];
    }
  });

  H.sport({
    id: 'korfball', fam: 'ball', region: 'europe', e: '🧺', n: '荷兰式篮球（合球）|Korfball',
    what: '男女混合的传球投篮运动，篮筐高3.5米、没有篮板。|A mixed-gender passing and shooting game with a 3.5 m basket and no backboard.',
    how: ['每队4男4女，分在两个半场。|Each team has four men and four women, split between two zones.', '不能运球或带球跑。|No dribbling or running with the ball.', '传球寻找出手机会。|Pass to create a shot.', '进两球后攻守互换区域。|After every two goals players swap zones.', '同性别一对一防守。|Players mark an opponent of the same gender.'],
    rules: ['场上每队8人（4男4女）。|Eight a side: four men, four women.', '两半场各25分钟有效时间。|Two 25-minute halves of playing time.', '进攻时限25秒。|25-second shot clock.', '被“防守住”时不能投篮。|No shot while defended.', '只能防守同性别对手。|Only mark your own gender.'],
    score: '球从上方进篮得1分。|A ball through the basket from above scores one goal.',
    fouls: ['带球跑或运球。|Running with or dribbling the ball.', '在被防守时投篮。|Shooting while defended.', '身体接触。|Physical contact.', '踢球。|Kicking the ball.'],
    field: '场地40×20米；篮柱在离底线六分之一处，篮口高3.50米。|Field 40 × 20 m; posts one sixth in from each end; basket top 3.50 m.',
    equip: '合球（5号球大小）、篮柱和藤或塑料篮。|Korfball, post and basket.',
    squad: '每区2男2女。|Two men and two women in each zone.',
    time: '2×25分钟。|2 × 25 minutes.',
    hist: '1902年由阿姆斯特丹教师 Nico Broekhuysen 创立，从一开始就男女同场。|Created in 1902 by Amsterdam teacher Nico Broekhuysen as a mixed game from the start.',
    year: 1902, place: ['阿姆斯特丹, 荷兰|Amsterdam, Netherlands', 52.37, 4.9],
    comps: ['IKF 世界锦标赛|IKF World Korfball Championship', '世界运动会|The World Games', '欧洲冠军杯|Europa Cup'],
    safety: '减少身体接触，投篮区注意脚下。|Keep contact out and watch your footing under the post.',
    tips: ['移动摆脱防守再要球。|Move to lose your marker before asking for the ball.', '练习远投和跑动上篮。|Practise long shots and running-in shots.', '队友在篮下抢篮板。|Keep a team-mate under the post to rebound.'],
    quiz: [['合球篮口多高？|How high is the korf?', '3.5米|3.5 m', '3.05米|3.05 m', '2.5米|2.5 m', '比篮球高。|Higher than a basketball hoop.'],
      ['每队场上几男几女？|How many men and women a side?', '4男4女|4 and 4', '5男5女|5 and 5', '性别不限|Any mix', '合球从一开始就是混合运动。|It was mixed from the start.'],
      ['进几球后换区？|After how many goals do zones swap?', '2球|2 goals', '5球|5 goals', '1球|1 goal', '攻手变守手。|Attackers become defenders.']],
    calls: [['防守者面向对手、距离一臂内、举手想封盖时对方投篮。|A player shoots while the marker faces them, within arm’s length, trying to block.', true, '这是“被防守时投篮”。|That is a defended shot.'], ['一名男子防守对方女子的投篮。|A man blocks a woman’s shot.', true, '只能防守同性别对手。|You may only mark your own gender.'], ['球碰篮柱后弹回场内。|The ball rebounds off the post into the field.', false, '篮柱属于场内，比赛继续。|The post is in play.']],
    body: ['国际合球联合会 IKF|International Korfball Federation (IKF)', 'https://korfball.sport/wp-content/uploads/2026/07/The-Rules-of-Korfball-2026.pdf', 'IKF 2026 规则：场地、篮高、人数、换区、时长、25秒、防守投篮、罚球。|IKF Rules of Korfball 2026: field, basket height, players, zone change, match length, shot clock, defended shot, free pass.', '历史和赛事为一般知识。|History and competitions are general knowledge.'],
    cmp: [8, 40, 20, false], wiki: ['Korfball', '合球'], media: 'korfball match',
    ctrlName: '投篮力量|Shot power', results: ['投短了|Short', '进球|Goal', '投大了|Long'],
    view: { at: [0, 1.5, -11], dist: 17, az: 58, el: 17 }, top: { dist: 58 }, ump: [-11, 1.7, -10], eye: 'a', sound: 'crowd', hitSound: 'thud',
    ball: { type: 'korfball', trail: 0.11, scale: 1.2 },
    players: [P('a', 'r', [3.5, -9], { hairLong: true, skirt: '#a61e1e', n: 5 }), P('b', 'r', [-4, -10], { n: 2, i: 1 }), P('c', 'r', [0.5, -15.2], { n: 9, i: 2 }),
      P('x', 'b', [2.6, -10], { hairLong: true, skirt: '#144d94', n: 6, i: 3 }), P('y', 'b', [-3, -10.6], { n: 3, i: 5 }), P('z', 'b', [-0.6, -14.2], { n: 8, i: 1 }), OFF('u', [-10.6, -8], 90, { shirt: '#111827' })],
    venue: function (K, V) {
      H.indoor(K, V, { w: 20, l: 40, margin: 2.5, tex: 'court', color: '#2a6f97', marginColor: '#b5651d', draw: function (g) {
        g.box(0, 0, 19.9, 39.9, { lw: 0.06 }); g.line(-10, 0, 10, 0, 0.06);
        [-13.33, 13.33].forEach(function (z) { var s = z < 0 ? 1 : -1; g.circle(0, z + s * 2.5, 2.5, { lw: 0.05, color: '#ffe066' }); g.spot(0, z + s * 2.5, 0.12, '#fff'); });
      } }, { rows: 4 });
      [-13.33, 13.33].forEach(function (z) {
        K.cyl(0.035, 0.035, 3.45, K.m.metal('#d8dce1'), [0, 1.72, z - (z < 0 ? 0.25 : -0.25)]);
        K.cyl(0.2, 0.19, 0.25, K.m.matte('#f7c948', { side: window.THREE.DoubleSide }), [0, 3.37, z], { open: true });
        K.torus(0.2, 0.015, K.m.gloss('#d9480f'), [0, 3.5, z], { rx: Math.PI / 2 });
        K.cyl(0.25, 0.3, 0.06, K.m.black(), [0, 0.03, z - (z < 0 ? 0.25 : -0.25)]);
      });
      K.label('篮口 3.50 米|Basket 3.50 m', [0, 3.9, -13.33]);
      K.label('中线：两个区|Half-way line: two zones', [6, 0.05, 0], { to: 0 });
    },
    play: function (v) {
      var R = [
        { c: '力量太小：球没够到篮口。|Too soft: it drops short of the basket.', end: [[1.0, [0, 3.0, -13.0], { h: 1.2 }], [1.9, [0.8, 0.11, -11.6], { h: 0.3 }]], b: '没进|Missed', col: '#e8590c', s: sc(14, 13) },
        { c: '弧线刚好：球落进篮里！|A lovely arc: straight into the basket!', end: [[1.2, [0, 3.58, -13.33], { h: 1.6 }], [1.5, [0, 3.1, -13.33]], [2.2, [0.1, 0.11, -13.2], { ease: 'in' }]], b: '进球！|Goal!', col: '#2f9e44', s: sc(15, 13) },
        { c: '太用力：球飞过篮柱。|Too hard: it flies past the post.', end: [[1.3, [-0.4, 2.8, -15.4], { h: 1.9 }], [2.1, [-0.8, 0.11, -17]]], b: '投大了|Too long', col: '#d9480f', s: sc(14, 13) }][v - 1];
      return [
        { d: 4.6, c: '发球：进攻区的队员开始传球，不能运球。|Start: the attackers begin passing. No dribbling allowed.', shot: 0.4, score: [[0, sc(14, 13)]],
          ball: [[0.01, 'b:hands'], [1.0, 'b:hands'], [2.1, [3.5, 1.4, -8.6], { h: 1.2 }], [4.5, 'a:hands']],
          act: [[1.0, 'b', 'chest'], [2.1, 'a', 'catch']], snd: [[0.4, 'whistle']] },
        { d: 4.4, c: '找机会：把球给篮下队员，外线跑开摆脱防守。|Create: feed the player under the post while another runs free.', shot: 0.62,
          ball: [[0.6, 'a:hands'], [1.7, [0.4, 1.9, -14.8], { h: 1.3 }], [2.4, 'c:hands'], [3.4, [4.2, 1.4, -10.6], { h: 1.3 }], [4.3, 'a:hands']],
          who: { a: [[1.0, [3.5, -9]], [3.2, [4.4, -10.4]]], x: [[1.0, [2.6, -10]], [3.4, [2.2, -11]]] },
          act: [[0.6, 'a', 'chest'], [1.7, 'c', 'catch'], [2.4, 'c', 'chest'], [3.4, 'a', 'catch']] },
        { d: 4.8, c: R.c, slow: 0.5, shot: 0.2,
          ball: [[0.9, 'a:hands']].concat(R.end.map(function (k) { return [0.9 + k[0], k[1], k[2]]; })),
          who: { a: [[0.3, [4.4, -10.4], { face: [0, -13.33] }]], x: [[1.0, [2.8, -11.4], { face: 'a' }]] },
          act: [[0.9, 'a', 'shoot'], [2.9, v === 2 ? 'b' : 'z', 'cheer']],
          banner: [[2.4, R.b, R.col]], score: [[2.4, R.s]], snd: [[2.4, v === 2 ? 'cheer' : 'whistle']], cam: { at: [2, 2, -11.8], az: 25, el: 8, dist: 11 } },
        { d: 4.4, c: '犯规示例：防守者在一臂内举手时投篮，判“被防守投篮”。|Foul: shooting while the marker is within arm’s length, facing and blocking.', shot: 0.38,
          ball: [[0.01, 'a:hands'], [1.5, 'a:hands'], [2.6, [2.0, 0.11, -12.6], { h: 1.4 }]],
          who: { a: [[0.01, [3.6, -10], { face: [0, -13.33] }]], x: [[1.0, [3.0, -10.55], { face: 'a' }]] },
          act: [[1.5, 'x', 'block', { touch: false, noJump: true, dur: 2 }], [1.5, 'a', 'shoot', { noJump: true }], [2.6, 'u', 'armUp', { touch: false }]],
          ring: [[1.3, [3.3, -10.3], '#ff3b30', 0.6, 3]], banner: [[1.9, '违例：被防守时投篮|Defended shot', '#d6336c']], snd: [[1.9, 'whistle']], cam: { at: [3.3, 1.4, -10.3], az: 40, el: 8, dist: 6 } },
        { d: 4.6, c: '结束：比赛时间到，进球多的一方胜。|The end: when time is up, more goals wins.', shot: 0.6,
          ball: [[0.01, null]], who: { a: [[2.4, [0.8, -7]]], b: [[2.4, [-0.6, -7.2]]], c: [[2.6, [0, -8.2]]], x: [[2.4, [3, -8]]] },
          act: [[2.9, 'a', 'cheer'], [3.0, 'b', 'cheer'], [3.1, 'c', 'cheer']], banner: [[0.5, '终场：红方胜|Full time: Red wins', '#1668d6', 4]], snd: [[0.5, 'cheer']], cam: { at: [0, 1, -7.6], az: 40, el: 14, dist: 8 } }
      ];
    }
  });
})();
