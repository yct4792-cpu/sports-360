/* World Sports 360 — gymnastics, trampoline, weightlifting, powerlifting, sport climbing. */
(function () {
  'use strict';
  var H = window.S360, T = window.THREE, P = H.pl, OFF = H.official, sc = H.sc, PI = Math.PI, TAU = Math.PI * 2;
  function say(zh, en) { return zh + '|' + en; }
  function ps(p, dur, hold) { return { p: p, dur: dur, hold: hold !== false, touch: false }; }
  function hall(K, V, floor) { V.ground({ tex: 'wood', color: '#c9a675', size: 80 }); if (floor) V.field(floor); V.hall({ w: 30, l: 34, h: 9 }); V.stands({ w: 24, l: 26, rows: 4, sides: 'nw' }); }
  var TUCK = { y: 0.93, rh: [-0.14, 0.72, 0.42], lh: [0.14, 0.72, 0.42], rf: [-0.1, 0.55, 0.3], lf: [0.1, 0.55, 0.3], lean: 0.8 };
  var UP = { rh: [-0.3, 2.08, 0.02], lh: [0.3, 2.08, 0.02], rf: [-0.08, 0, 0], lf: [0.08, 0, 0], lean: -0.05 };
  var SIDE = { rh: [-0.85, 1.45, 0], lh: [0.85, 1.45, 0] };
  var LAND = { y: 0.7, lean: 0.35, rh: [-0.4, 1.3, 0.55], lh: [0.4, 1.3, 0.55], rf: [-0.14, 0, 0], lf: [0.14, 0, 0] };

  /* ---------- artistic gymnastics ---------- */
  H.sport({
    id: 'artistic-gymnastics', fam: 'gym', region: 'europe', e: '🤸', n: '竞技体操|Artistic gymnastics',
    what: '在自由体操场和各种器械上完成高难度、优美的动作。|Difficult, elegant skills on the floor and on apparatus.',
    how: ['向裁判举手示意开始。|Raise an arm to salute the judges.', '助跑接前手翻或踺子。|Run into a round-off.', '腾空翻腾。|Take off into somersaults.', '稳稳落地不移步（“钉”住）。|Stick the landing.', '再次举手敬礼结束。|Salute to finish.'],
    rules: ['男子6项：自由操、鞍马、吊环、跳马、双杠、单杠。|Men have six events: floor, pommel horse, rings, vault, parallel bars, high bar.', '女子4项：跳马、高低杠、平衡木、自由操。|Women have four: vault, uneven bars, beam, floor.', '成绩＝难度分D＋完成分E（从10分扣）。|Score = difficulty (D) + execution (E, from 10).', '掉下器械或摔倒扣1分。|A fall costs 1.0.', '男子自由操最长70秒。|Men’s floor routines last at most 70 seconds.'],
    score: 'D分加E分，减去处罚。|D score plus E score, minus penalties.',
    fouls: ['摔倒。|A fall.', '踩出场地边线。|Stepping outside the floor.', '超时。|Over time.'],
    field: '自由操场地12×12米，四周有安全边。|A 12 × 12 m floor with a safety border.',
    equip: '自由操垫、鞍马、吊环、跳马、杠、平衡木、镁粉。|Floor, pommel horse, rings, vault table, bars, beam, chalk.',
    squad: '个人与团体。|Individual and team.', time: '每套约30秒到90秒。|A routine lasts about 30–90 seconds.',
    hist: '现代体操源于19世纪德国和瑞典的体育训练；1896年进入奥运会。|Modern gymnastics grew from 19th-century German and Swedish training; Olympic since 1896.',
    year: 1896, place: ['柏林, 德国|Berlin, Germany', 52.52, 13.4],
    comps: ['奥运会|Olympic Games', '世界体操锦标赛|World Gymnastics Championships', '亚运会|Asian Games'],
    safety: '必须有教练保护和软垫；不要在家里床上学空翻。|Only with a coach and mats; never try flips at home.',
    tips: ['先练柔韧和核心力量。|Build flexibility and core strength.', '从前滚翻、手倒立开始。|Start with rolls and handstands.', '落地屈膝缓冲。|Bend your knees to land.'],
    quiz: [['摔倒扣几分？|Deduction for a fall?', '1.0|1.0', '0.1|0.1', '5.0|5.0', '这是最大单项扣分。|The largest single deduction.'], ['男子有几个项目？|Men’s apparatus?', '6|6', '4|4', '10|10', '女子是4项。|Women have four.'], ['E分从几分起扣？|E score starts from?', '10|10', '100|100', '0|0', '按扣分得出。|Deductions are taken off.']],
    calls: [['落地后坐倒在垫子上。|The gymnast sits down on landing.', true, '算摔倒，扣1分。|A fall: −1.0.'], ['落地时双脚纹丝不动。|A landing with no steps at all.', false, '完美落地。|A stuck landing.'], ['翻腾后一脚踩到场地线外。|One foot lands outside the line.', true, '出界扣分。|Line penalty.']],
    body: ['国际体操联合会 World Gymnastics（FIG）|World Gymnastics (FIG)', 'https://www.gymnastics.sport/publicdir/rules/files/en_1.1%20-%20MAG%20Code%20of%20Points%202025-2028.pdf', '2025–2028男子评分规则：D分与E分、摔倒扣1.0、六个项目、自由操限时70秒。|MAG Code of Points 2025–2028: D and E scores, 1.0 for a fall, six apparatus, 70 s floor limit.', '女子项目细则、场地尺寸和历史为一般知识。|Women’s events, floor size and history are general knowledge.'],
    cmp: [1, 12, 12, true], wiki: ['Artistic gymnastics', '竞技体操'], media: 'artistic gymnastics floor exercise',
    ctrlName: '翻腾力度|Rotation power', names: ['不足|Short', '正好|Just right', '过头|Too much'], results: ['坐倒 −1.0|Fall', '钉住！|Stuck', '后退一步|Step back'],
    view: { at: [0, 1.1, 0], dist: 15, az: 62, el: 14 }, top: { dist: 28 }, ump: [9, 2, 5], eye: 'a', sound: 'crowd', shadow: 14,
    players: [P('a', 'r', [-4.5, 4.5], { face: 135, suit: '#c92a2a' }), P('b', 'b', [8.2, -2], { face: -90, i: 3, long: true }), OFF('u', [8.6, 3], -100)],
    venue: function (K, V) {
      hall(K, V, { w: 12, l: 12, margin: 1, tex: 'carpet', color: '#2f6fd0', marginColor: '#1d3f7a', y: 0.004, draw: function (g) { g.box(0, 0, 12, 12, { lw: 0.1, color: '#ffffff' }); g.box(0, 0, 14, 14, { lw: 0.1, color: '#e03131' }); } });
      var M = K.m;
      K.box(1.6, 0.35, 0.4, M.matte('#8a5a2b'), [-9, 1.05, -6], { r: 0.12 }); [-0.55, 0.55].forEach(function (x) { K.box(0.1, 0.9, 0.3, M.metal('#94a3b8'), [-9 + x, 0.45, -6]); K.torus(0.14, 0.025, M.white(), [-9 + x * 0.4, 1.34, -6], { ry: PI / 2 }); });
      [-1.2, 1.2].forEach(function (x) { K.cyl(0.05, 0.05, 2.8, M.metal('#cbd5e1'), [-9 + x, 1.4, 2]); }); K.rod([-10.2, 2.8, 2], [-7.8, 2.8, 2], 0.025, M.chrome());
      K.box(5, 0.1, 0.1, M.wood('#d9b382'), [8.5, 1.25, -7], { r: 0.03 }); [-2, 2].forEach(function (x) { K.box(0.12, 1.2, 0.5, M.metal('#64748b'), [8.5 + x, 0.6, -7]); });
      K.label('场地 12×12米|Floor 12 × 12 m', [6, 0.2, 6], { to: 0 }); K.label('单杠|High bar', [-9, 3.2, 2], { to: 0 }); K.label('鞍马|Pommel horse', [-9, 1.9, -6], { to: 0 });
    },
    play: function (v) {
      var R = [{ c: '翻得不够：没转到位，坐倒在垫子上，扣1分。|Short of rotation: sits down on landing, −1.0.', b: '摔倒 −1.00|Fall −1.00', col: '#d9480f', s: '12.466' },
        { c: '翻腾到位：双脚钉在垫子上，一步不动！|Full rotation and a stuck landing: not one step!', b: '完美落地！|Stuck it!', col: '#2f9e44', s: '14.566' },
        { c: '力量太大：落地后向后退了一步。|Too much power: a step backwards on landing.', b: '后退一步 −0.10|Step −0.10', col: '#e8590c', s: '14.466' }][v - 1];
      var home = [[0.01, [-4.5, 4.5], { base: 'stand', face: 135, rot: [0, 0, 0] }]];
      function tumble(endRot) { return home.concat([[0.3, null, { base: 'ready' }], [1.5, [-1.2, 1.2], { ease: 'in' }], [1.9, [-0.5, 0.6, 0.5], { base: 'stand', face: -45, rot: [0, 0, PI], ease: 'linear' }], [2.3, [0.2, 0, -0.2], { rot: [0, 0, TAU], ease: 'linear' }], [2.8, [1.1, 1.7, -1.1], { rot: [-TAU * 0.45, 0, TAU], ease: 'out' }], [3.5, [2.4, 0, -2.4], { rot: [endRot, 0, TAU], ease: 'in' }]]); }
      var endRot = [-TAU + 1.0, -TAU, -TAU - 0.1][v - 1];
      var w3 = tumble(endRot);
      if (v === 1) w3 = w3.concat([[3.9, [2.6, -0.62, -2.6], { base: 'sit', rot: [-TAU - 0.3, 0, TAU] }]]);
      if (v === 3) w3 = w3.concat([[4.2, [2.9, 0, -2.9], { rot: [-TAU, 0, TAU] }]]);
      var flight = [[1.8, 'a', 'pose', ps(UP, 0.7)], [2.75, 'a', 'pose', ps(TUCK, 0.8, false)], [3.45, 'a', 'pose', ps(LAND, 1.2)]];
      return [
        { d: 4.4, c: '敬礼：向裁判举起手臂，示意准备好了。|Salute: raise an arm to show the judges you are ready.', shot: 0.6, score: [[0, say('自由操', 'Floor exercise')]], who: { a: home }, act: [[1.0, 'u', 'armUp', { touch: false }], [2.6, 'a', 'pose', ps(UP, 2.4)]], cam: { at: [-4.5, 1.1, 4.5], az: 100, el: 10, dist: 6 } },
        { d: 4.6, c: '助跑接踺子（侧手翻转体），把速度转成向后的力量。|Run into a round-off, turning speed into backward power.', slow: 0.6, shot: 0.5, who: { a: tumble(-TAU) }, act: [[1.7, 'a', 'pose', ps(UP, 0.7)], [2.75, 'a', 'pose', ps(TUCK, 0.8, false)], [3.45, 'a', 'pose', ps(LAND, 1.2)]], mark: [{ pts: [[-4.5, 4.5], [2.4, -2.4]], color: '#ffd43b' }], cam: { follow: 'a', az: 45, el: 10, dist: 8 } },
        { d: 5.4, c: R.c, slow: 0.55, shot: 0.7, who: { a: w3 }, act: flight, banner: [[3.7, R.b, R.col]], score: [[4.0, say('得分 ' + R.s, 'Score ' + R.s)]], snd: [[3.5, 'thud'], [3.9, v === 2 ? 'cheer' : 'beep']], cam: { at: [1.2, 1.1, -1.2], az: 45, el: 9, dist: 8.5 } },
        { d: 4.6, c: '违规示例：脚踩出白线外，出界要扣分。|Fault: a foot lands outside the white line.', shot: 0.6, who: { a: [[0.01, [3.6, -3.6], { base: 'ready', face: 135, rot: [0, 0, 0] }], [1.4, [5.0, -5.0]], [2.0, [6.25, -6.25], { base: 'stand', arc: 0.7 }]] }, act: [[2.0, 'a', 'pose', ps(LAND, 1.5)], [2.6, 'u', 'armUp', { touch: false }]], ring: [[2.0, [6.25, -6.25], '#ff3b30', 0.6]], banner: [[2.4, '出界扣分|Out of bounds', '#d6336c']], snd: [[2.4, 'beep']], cam: { at: [5.4, 0.8, -5.4], az: 24, el: 26, dist: 8 } },
        { d: 4.8, c: '结束：再次敬礼，等待D分与E分。|The end: salute again and wait for the D and E scores.', shot: 0.6, who: { a: [[0.01, [2.4, -2.4], { base: 'stand', face: 90, rot: [0, 0, 0] }]] }, act: [[1.0, 'a', 'pose', ps(UP, 3)]], score: [[0, 'D 6.000 + E 8.566']], banner: [[1.4, '总分 = D + E|Total = D + E', '#1668d6', 3]], snd: [[1.4, 'cheer']], cam: { at: [2.4, 1.1, -2.4], az: 90, el: 10, dist: 6 } }
      ];
    }
  });

  /* ---------- rhythmic gymnastics ---------- */
  var baseEquip = H.equip, RIBBONS = [];
  H.equip = function (K, type, spec) {
    if (type !== 'ribbonstick') return baseEquip.apply(this, arguments);
    var g = new T.Group(), rod = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.5, 8), K.m.gloss('#f8f9fa')); rod.position.y = 0.25; g.add(rod);
    var N = 90, pos = new Float32Array(N * 6), idx = [];
    for (var i = 0; i < N - 1; i++) { var a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setIndex(idx);
    var mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ color: spec.color || '#ff3d8b', side: T.DoubleSide, toneMapped: false })); mesh.frustumCulled = false; K.root.add(mesh);
    var v = new T.Vector3();
    K.on(function (S) {
      g.updateWorldMatrix(true, false); v.set(0, 0.5, 0).applyMatrix4(g.matrixWorld); K.root.worldToLocal(v);
      for (var i = 0; i < N; i++) { var k = i / (N - 1), a = S.t * 7 - i * 0.2, r = 0.42 * Math.min(1, i / 14), x = v.x - k * 2.1, y = Math.max(0.03, v.y + Math.sin(a) * r - k * k * 0.9), z = v.z + Math.cos(a) * r; pos.set([x, y, z, x, y + 0.07 * (1 - k * 0.5), z], i * 6); }
      geo.attributes.position.needsUpdate = true;
    });
    return { obj: g, reach: 0.5, up: 0 };
  };
  H.sport({
    id: 'rhythmic-gymnastics', fam: 'gym', region: 'europe', e: '🎀', n: '艺术体操|Rhythmic gymnastics',
    what: '伴着音乐，手持圈、球、棒、带做舞蹈和抛接动作。|Dance and apparatus handling with hoop, ball, clubs or ribbon to music.',
    how: ['选一种器械。|Pick an apparatus.', '随音乐舞动、转体、平衡。|Dance, turn and balance to the music.', '让器械一直在动。|Keep the apparatus moving.', '抛向高空并接住。|Throw it high and catch it.', '音乐结束时定型。|Finish in a pose as the music ends.'],
    rules: ['个人项目常用圈、球、棒、带。|Individual programmes use hoop, ball, clubs and ribbon.', '每套1分15秒到1分30秒。|Each exercise lasts 1:15 to 1:30.', '场地13×13米。|The floor is 13 × 13 m.', '身体或器械出界每次扣0.3。|Leaving the floor costs 0.30 each time.', '掉器械要在完成分里扣分。|Losing the apparatus is marked down.'],
    score: '难度分、艺术分和完成分相加减去处罚。|Difficulty, artistry and execution, less penalties.',
    fouls: ['出界。|Out of the floor area.', '器械脱手。|Losing the apparatus.', '超时或时间不足。|Too long or too short.'],
    field: '13×13米方形地毯。|A 13 × 13 m carpet.', equip: '圈、球、棒、带。|Hoop, ball, clubs, ribbon.',
    squad: '个人或5人团体。|Individual or groups of five.', time: '个人1分15秒至1分30秒。|1:15–1:30 for individuals.',
    hist: '在20世纪的苏联和欧洲发展起来，1984年进入奥运会。|Developed in the Soviet Union and Europe in the 1900s; Olympic since 1984.',
    year: 1984, place: ['圣彼得堡, 俄罗斯|St Petersburg, Russia', 59.93, 30.33],
    comps: ['奥运会|Olympic Games', '世界艺术体操锦标赛|Rhythmic World Championships', '东南亚运动会|SEA Games'],
    safety: '充分热身，避免过度拉伸腰背。|Warm up well; do not over-stretch the back.',
    tips: ['手腕带动彩带。|Move the ribbon from the wrist.', '眼睛跟着器械。|Watch the apparatus.', '先练柔韧和平衡。|Train flexibility and balance.'],
    quiz: [['场地多大？|Floor size?', '13×13米|13 × 13 m', '5×5米|5 × 5 m', '50×50米|50 × 50 m', '边线外算出界。|Beyond the line is out.'], ['哪个不是器械？|Which is not an apparatus?', '球拍|Racket', '带|Ribbon', '棒|Clubs', '四样：圈球棒带。|Hoop, ball, clubs, ribbon.'], ['一套动作多长？|Length of an exercise?', '约75–90秒|About 75–90 s', '10分钟|10 minutes', '10秒|10 s', '超时扣分。|Over time is penalised.']],
    calls: [['彩带打了结还继续做。|The ribbon knots and the routine goes on.', true, '要扣分（一般知识）。|Marked down (general knowledge).'], ['器械高高抛起后稳稳接住。|A high throw and a clean catch.', false, '得分动作。|A scoring element.'], ['球滚出场地。|The ball rolls out of the floor area.', true, '出界扣分。|Line penalty.']],
    body: ['国际体操联合会 World Gymnastics（FIG）|World Gymnastics (FIG)', 'https://www.gymnastics.sport/publicdir/rules/files/en_1.1%20-%20RG%20Code%20of%20Points%202025-2028%20-%20valid%20from%201st%20April%202025.pdf', '2025–2028评分规则：器械、时长1:15–1:30、13×13米、出界0.30、掉器械扣分。|Code of Points 2025–2028: apparatus, 1:15–1:30, 13 × 13 m, 0.30 line penalty, loss of apparatus.', '团体人数、打结判罚和历史为一般知识。|Group size, knot deductions and history are general knowledge.'],
    cmp: [1, 13, 13, true], wiki: ['Rhythmic gymnastics', '艺术体操'], media: 'rhythmic gymnastics ribbon',
    ctrlName: '抛接时机|Catch timing', names: ['太早|Early', '正好|On time', '太晚|Late'], results: ['掉落|Dropped', '接住|Caught', '掉落|Dropped'],
    view: { at: [0, 1.2, 0], dist: 9, az: 18, el: 14 }, top: { dist: 28 }, ump: [0, 2.2, 10], eye: 'a', sound: 'crowd', shadow: 12,
    ball: { type: 'ball', r: 0.1, color: '#7048e8', trail: 0.05 },
    players: [P('a', 'r', [0, 0], { face: 0, suit: '#e64980', eq: { type: 'ribbonstick', hand: 'r', dir: [0, 1, 0.4] } }), OFF('u', [8, 3], -100)],
    venue: function (K, V) {
      hall(K, V, { w: 13, l: 13, margin: 1, tex: 'carpet', color: '#e8d8f4', marginColor: '#8d7bb8', y: 0.004, draw: function (g) { g.box(0, 0, 13, 13, { lw: 0.1, color: '#7048e8' }); g.circle(0, 0, 2.5, { lw: 0.05, color: '#c4a8ee' }); } });
      K.label('场地 13×13米|Floor 13 × 13 m', [6.5, 0.2, 6.5], { to: 0 }); K.label('彩带|Ribbon', [-1.6, 2.6, 0], { to: 1 });
    },
    play: function (v) {
      var R = [{ c: '伸手太早：球打在手背上弹落。|Reaching too early: the ball bounces off the hand.', b: '掉球扣分|Dropped', col: '#e8590c' },
        { c: '时机正好：球落回手中，动作一气呵成！|Perfect timing: the ball drops back into the hand!', b: '漂亮接住！|Clean catch!', col: '#2f9e44' },
        { c: '动作太慢：球落到地上滚远。|Too late: the ball hits the floor and rolls away.', b: '掉球扣分|Dropped', col: '#d9480f' }][v - 1];
      var WAVE = { rh: [-0.6, 2.0, 0.2], lh: [0.7, 1.4, 0], lean: -0.15 }, LOW = { y: 0.75, rh: [-0.75, 1.0, 0.4], lh: [0.75, 1.6, -0.1], lf: [0.15, 0.05, -0.6], lean: 0.2 }, ARAB = { rh: [-0.7, 1.75, 0.3], lh: [0.8, 1.35, 0], lf: [0.15, 0.75, -0.75], lean: 0.45 };
      var end3 = v === 2 ? [[3.6, 'a:lh']] : v === 1 ? [[3.45, [0.3, 1.5, 0.4]], [4.1, [1.0, 0.1, 1.2], { h: 0.3 }], [5, [1.6, 0.1, 1.8]]] : [[3.9, [0.45, 0.1, 0.4]], [5, [2.6, 0.1, 1.6], { ease: 'out' }]];
      return [
        { d: 4.6, c: '开场：彩带画出大圆弧和螺旋。|Opening: the ribbon draws circles and spirals.', shot: 0.75, score: [[0, say('带操', 'Ribbon')]], who: { a: [[0.01, [-2, 0], { face: 0, rot: [0, 0, 0] }], [4.4, [1.5, 0.4], { face: 0 }]] }, ball: [[0.01, null]], act: [[0.4, 'a', 'pose', ps(WAVE, 1.6)], [2.0, 'a', 'pose', ps(LOW, 1.2)], [3.2, 'a', 'pose', ps(WAVE, 2)]], cam: { follow: 'a', az: 10, el: 14, dist: 6.5 } },
        { d: 4.8, c: '平衡与转体：单脚支撑保持姿态，再连续旋转。|Balance and pivot: hold a shape on one leg, then turn.', shot: 0.35, who: { a: [[0.01, [1.5, 0.4], { face: 0 }], [2.4, null], [4.4, null, { rot: [0, TAU * 2, 0] }]] }, ball: [[0.01, null]], act: [[0.6, 'a', 'pose', ps(ARAB, 1.8)], [2.8, 'a', 'pose', ps(WAVE, 1.8)]], cam: { follow: 'a', az: 60, el: 10, dist: 6 } },
        { d: 5.2, c: R.c, slow: 0.6, shot: v === 2 ? 0.45 : 0.82, who: { a: [[0.01, [0, 0], { face: 0, rot: [0, 0, 0] }]] }, ball: [[0.01, 'a:lh'], [1.2, 'a:lh'], [2.4, [0.2, 4.6, 0.2], { ease: 'out' }]].concat(end3.map(function (k, i) { return i ? k : [k[0], k[1], { ease: 'in' }]; })), act: [[1.2, 'a', 'pose', ps({ lh: [0.45, 2.05, 0.2], rh: [-0.8, 1.3, 0], lean: -0.1 }, 0.8, false)], [3.4, 'a', 'pose', ps({ lh: [0.45, 1.7, 0.35], rh: [-0.8, 1.2, 0], y: 0.82 }, 1.4)]], banner: [[4.0, R.b, R.col]], snd: [[1.2, 'swish'], [3.9, v === 2 ? 'cheer' : 'thud']], cam: { at: [0.2, 1.9, 0], az: 12, el: 8, dist: 9 } },
        { d: 4.6, c: '违规示例：脚踩出场地边线，每次扣0.3。|Fault: stepping outside the floor costs 0.30 each time.', shot: 0.65, who: { a: [[0.01, [2, 4.6], { face: 0, base: 'ready', rot: [0, 0, 0] }], [2.4, [2.6, 7.1]]] }, ball: [[0.01, null]], act: [[2.5, 'a', 'pose', ps(WAVE, 1.6)], [2.9, 'u', 'armUp', { touch: false }]], ring: [[2.4, [2.6, 7.1], '#ff3b30', 0.6]], banner: [[2.6, '出界 −0.30|Out: −0.30', '#d6336c']], snd: [[2.6, 'beep']], cam: { at: [2.4, 0.9, 6.3], az: 70, el: 20, dist: 7 } },
        { d: 4.8, c: '结束：音乐停时定型亮相，裁判打分。|The end: freeze in a final pose as the music stops.', shot: 0.65, who: { a: [[0.01, [0, 0], { base: 'stand', face: 0, rot: [0, 0, 0] }]] }, ball: [[0.01, 'a:lh']], act: [[1.0, 'a', 'pose', ps({ y: 0.55, lean: -0.3, lh: [0.6, 1.9, 0.2], rh: [-0.8, 1.7, -0.1], rf: [-0.2, 0.05, 0.4], lf: [0.2, 0.05, -0.5] }, 3.5)]], score: [[0, say('总分 33.150', 'Total 33.150')]], banner: [[2.2, '定型结束|Final pose', '#1668d6', 3]], snd: [[2.2, 'cheer']], cam: { at: [0, 1, 0], az: 0, el: 10, dist: 5.5 } }
      ];
    }
  });

  /* ---------- trampoline ---------- */
  var BED = 1.15;
  H.sport({
    id: 'trampoline', fam: 'gym', region: 'americas', e: '🔼', n: '蹦床|Trampoline',
    what: '利用蹦床弹到几米高，完成翻腾和转体。|Bounce several metres high and perform somersaults and twists.',
    how: ['先做几次预备跳。|Build height with a few straight bounces.', '连续完成10个动作。|Perform ten skills in a row.', '抱膝、屈体、直体翻腾。|Tuck, pike and straight somersaults.', '每次都落回网中央。|Land near the centre each time.', '最后稳稳站住。|Stick the final landing.'],
    rules: ['一套动作10个技巧。|A routine has ten elements.', '中间不能插入直跳。|No straight jump in the middle: it ends the routine.', '评难度、完成、水平位移和腾空时间。|Difficulty, execution, horizontal displacement and time of flight are scored.', '落在安全垫上会中断。|Landing on the pads interrupts the routine.'],
    score: '总分＝完成分+位移分+难度分+时间分−扣分。|Total = E + H + D + T − penalties.',
    fouls: ['插入直跳。|An extra straight jump.', '落到网外或护垫上。|Touching outside the bed.', '最后落地不稳。|An unsteady finish.'],
    field: '弹网约4.28×2.14米，四周有厚护垫。|A bed of about 4.28 × 2.14 m with thick pads around.', equip: '蹦床、弹网、护垫。|Frame, bed, pads.',
    squad: '个人和双人同步。|Individual and synchronised.', time: '一套约20秒。|A routine lasts about 20 seconds.',
    hist: '1930年代美国人乔治·尼森改进了现代蹦床；2000年进入奥运会。|George Nissen developed the modern trampoline in 1930s America; Olympic since 2000.',
    year: 1936, place: ['艾奥瓦, 美国|Iowa, USA', 41.6, -91.6],
    comps: ['奥运会|Olympic Games', '蹦床世界锦标赛|Trampoline World Championships', '亚运会|Asian Games'],
    safety: '一次一人；空翻只能在教练指导和保护下练。|One at a time; somersaults only with a coach and spotters.',
    tips: ['眼睛看网的前端。|Fix your eyes on the end of the bed.', '身体绷紧。|Stay tight.', '不稳就屈膝“刹车”。|Bend your knees to stop.'],
    quiz: [['一套几个动作？|Skills in a routine?', '10|10', '3|3', '30|30', '连续完成。|In a row.'], ['中间插入直跳会怎样？|A straight jump mid-routine?', '成套中断|The routine is interrupted', '加分|Bonus', '没影响|Nothing', '之后不再计分。|No more credit.'], ['哪一项计时？|Which part is timed?', '腾空时间|Time of flight', '热身时间|Warm-up', '入场时间|Walking in', '飞得越高越久分越高。|Higher means more.']],
    calls: [['选手在第5个动作后多跳了一个直跳。|A straight jump is added after the fifth skill.', true, '成套中断。|Interruption.'], ['每跳都落在网中心附近。|Every landing is near the centre.', false, '位移扣分少。|Little displacement deduction.'], ['脚踩到护垫上。|A foot lands on the pads.', true, '中断。|Interruption.']],
    body: ['国际体操联合会 World Gymnastics（FIG）|World Gymnastics (FIG)', 'https://www.gymnastics.sport/publicdir/rules/files/en_1.1%20-%20TRA%20Code%20of%20Points%202025-2028.pdf', '2025–2028蹦床规则：10个动作、E+H+D+T−P、直跳导致中断。|2025–2028 Code: ten elements, E+H+D+T−P, a straight jump interrupts.', '弹网尺寸、护垫和历史为一般知识。|Bed size, pads and history are general knowledge.'],
    cmp: [1, 4.3, 2.1, true], wiki: ['Trampolining', '蹦床'], media: 'trampoline gymnastics competition',
    ctrlName: '起跳位置|Take-off control', names: ['偏前|Drifts', '居中|Centred', '偏后太多|Far off'], results: ['扣位移分|Travel', '高分|High score', '落到护垫|Off the bed'],
    view: { at: [0, 3.2, 0], dist: 17, az: 16, el: 8 }, top: { dist: 16 }, ump: [0, 2.6, 10], eye: 'a', sound: 'crowd', hitSound: 'bounce', shadow: 10,
    players: [P('a', 'r', [0, BED, 0], { face: 0, suit: '#c92a2a' }), OFF('u', [4.6, 2], -100), P('s', 'b', [-3.4, 0.4], { face: 90, i: 3, long: true })],
    venue: function (K, V) {
      hall(K, V);
      var M = K.m;
      K.box(4.28, 0.02, 2.14, M.matte('#f1f5f9'), [0, BED - 0.02, 0], { r: 0 });
      [-0.5, 0.5].forEach(function (z) { K.box(4.28, 0.025, 0.05, M.matte('#e03131'), [0, BED - 0.015, z], { r: 0 }); }); K.box(0.05, 0.025, 2.14, M.matte('#e03131'), [0, BED - 0.01, 0], { r: 0 });
      [-1.42, 1.42].forEach(function (z) { K.box(5.4, 0.14, 0.62, M.matte('#1d4ed8'), [0, BED, z], { r: 0.05 }); });
      [-2.45, 2.45].forEach(function (x) { K.box(0.62, 0.14, 2.3, M.matte('#1d4ed8'), [x, BED, 0], { r: 0.05 }); });
      [-2.6, 2.6].forEach(function (x) { [-1.55, 1.55].forEach(function (z) { K.rod([x, 0, z], [x * 0.95, BED, z * 0.95], 0.05, M.metal('#64748b')); }); });
      [-3.8, 3.8].forEach(function (x) { K.box(2, 0.35, 3.4, M.matte('#2563eb'), [x, 0.18, 0], { r: 0.1 }); });
      K.label('弹网 约4.28×2.14米|Bed about 4.28 × 2.14 m', [0, BED + 0.3, 1.5], { to: 0 });
    },
    play: function (v) {
      var dx = [1.3, 0.05, -2.45][v - 1];
      var R = [{ c: '起跳偏了：落点离中心很远，扣水平位移分。|A leaning take-off: landing far from centre costs H marks.', b: '位移大：扣分|Travel: marks off', col: '#e8590c', s: '55.20' },
        { c: '又高又正：稳稳落回中心！|High and straight: right back to the centre!', b: '高分 60.50|High score', col: '#2f9e44', s: '60.50' },
        { c: '偏得太多：落到护垫上，成套中断。|Too far off: onto the pads and the routine is interrupted.', b: '中断！|Interrupted', col: '#d9480f', s: '31.40' }][v - 1];
      function bounce(list, t0, x0) { var keys = [[0.01, [x0 || 0, BED, 0], { base: 'stand', rot: [0, 0, 0], face: 90 }]], t = t0, x = x0 || 0; list.forEach(function (b) { var T2 = b[0], h = b[1], nx = b[2] == null ? 0 : b[2], spin = b[3] || 0; keys.push([t, [x, BED - 0.28, 0], { rot: [0, 0, 0] }]); keys.push([t + 0.14, [x, BED + 0.05, 0], { ease: 'linear' }]); keys.push([t + T2 * 0.5, [(x + nx) / 2, BED + h, 0], { rot: [spin * 0.5, 0, 0], ease: 'out' }]); keys.push([t + T2 - 0.12, [nx, BED + 0.05, 0], { rot: [spin, 0, 0], ease: 'in' }]); t += T2 + 0.1; x = nx; keys.push([t, [x, BED - 0.28, 0], { rot: [spin, 0, 0] }]); if (spin) keys.push([t + 0.01, null, { rot: [0, 0, 0] }]); }); keys.push([t + 0.3, [x, x < -2.2 ? BED + 0.07 : BED, 0]]); return keys; }
      return [
        { d: 4.8, c: '预备跳：直体弹跳，一次比一次高。|Warm-up bounces: straight jumps, each higher than the last.', shot: 0.72, score: [[0, say('规定 10个动作', 'Ten skills')]], who: { a: bounce([[0.9, 1.0], [1.15, 2.0], [1.45, 3.4]], 0.2) }, act: [[0.5, 'a', 'pose', ps(SIDE, 3.5)]], cam: { at: [0, 2.8, 0], az: 0, el: 6, dist: 12 } },
        { d: 5, c: '抱膝前空翻：最高点抱紧，落网前打开。|Tuck somersault: tuck at the top, open before the bed.', slow: 0.55, shot: 0.45, who: { a: bounce([[2.0, 4.6, 0, TAU]], 0.5) }, act: [[0.75, 'a', 'pose', ps(UP, 0.6)], [1.5, 'a', 'pose', ps(TUCK, 1.1, false)], [2.6, 'a', 'pose', ps(SIDE, 1)]], cam: { at: [0, 3.4, 0], az: 0, el: 5, dist: 11 } },
        { d: 5.6, c: R.c, slow: 0.7, shot: 0.75, who: { a: bounce([[1.6, 3.6, 0, -TAU], [2.0, 4.6, dx, TAU]], 0.3) }, act: [[1.05, 'a', 'pose', ps(TUCK, 1.0, false)], [3.0, 'a', 'pose', ps(TUCK, 1.0, false)]], banner: [[4.3, R.b, R.col]], score: [[4.3, say('总分 ' + R.s, 'Total ' + R.s)]], snd: [[0.4, 'thud'], [2.1, 'thud'], [4.2, v === 2 ? 'cheer' : 'thud']], mark: [{ pts: [[0, BED, 0], [dx / 2, BED + 4.6, 0], [dx, BED, 0]], color: R.col }], cam: { at: [dx * 0.3, 3.2, 0], az: 0, el: 6, dist: 12 } },
        { d: 4.8, c: '违规示例：动作中间插入一个普通直跳，成套就此中断。|Fault: slipping in a plain straight jump interrupts the routine.', shot: 0.6, who: { a: bounce([[1.5, 3.2, 0, TAU], [1.5, 2.6, 0, 0]], 0.2) }, act: [[0.95, 'a', 'pose', ps(TUCK, 0.9, false)], [2.2, 'a', 'pose', ps(SIDE, 1.4)], [3.4, 'u', 'armUp', { touch: false }]], banner: [[2.6, '插入直跳：中断|Straight jump: interrupted', '#d6336c']], snd: [[2.6, 'whistle']], cam: { at: [0, 2.6, 0], az: 24, el: 8, dist: 11 } },
        { d: 4.6, c: '结束：在网上站稳保持，然后向裁判敬礼。|The end: stop dead on the bed, then salute.', shot: 0.6, who: { a: [[0.01, [0, BED, 0], { base: 'stand', face: 0, rot: [0, 0, 0] }]] }, act: [[0.3, 'a', 'pose', ps(LAND, 0.8, false)], [1.6, 'a', 'pose', ps(UP, 3)]], banner: [[1.6, '稳稳站住|Stuck', '#1668d6', 3]], snd: [[1.6, 'cheer']], cam: { at: [0, 2, 0], az: 0, el: 8, dist: 8 } }
      ];
    }
  });

  /* ---------- barbells ---------- */
  function bar(color) { return function (K) { var g = K.group([0, 0, 0]); var made = baseEquip(K, 'barbell', {}); g.add(made.obj); return g; }; }
  function platform(K, V, label) {
    hall(K, V);
    var M = K.m;
    K.box(4, 0.1, 4, M.wood('#a9713f'), [0, -0.04, 0], { r: 0.02 }); [-1.5, 1.5].forEach(function (x) { K.box(1, 0.012, 3.9, M.matte('#1f2937'), [x, 0.012, 0], { r: 0 }); });
    K.label(label, [1.9, 0.2, 1.9], { to: 0 });
  }
  function lights(K, V, on) {
    var M = K.m; K.cyl(0.05, 0.05, 2, M.metal('#475569'), [-3.2, 1, 0.5]); K.box(1.1, 0.45, 0.12, M.matte('#111827'), [-3.2, 2.15, 0.5]);
    var mats = [0, 1, 2].map(function (i) { var m = new T.MeshBasicMaterial({ color: '#374151', toneMapped: false }); var c = new T.Mesh(new T.CircleGeometry(0.13, 24), m); c.position.set(-3.54 + i * 0.34, 2.15, 0.57); K.root.add(c); return m; });
    K.on(function (S) { var st = on(S); mats.forEach(function (m, i) { m.color.set(st == null || S.tau < st[0] ? '#374151' : st[1][i] ? '#ffffff' : '#ef4444'); }); });
  }
  function keys(list) { return list.map(function (k) { return [k[0], k[1], k[2] || {}]; }); }
  var SET = { y: 0.52, lean: 0.85, head: -0.4, rh: [-0.55, 0.25, 0.36], lh: [0.55, 0.25, 0.36], rf: [-0.18, 0, 0.14], lf: [0.18, 0, 0.14] };
  var PULL = { y: 0.93, lean: 0.05, rh: [-0.55, 1.05, 0.26], lh: [0.55, 1.05, 0.26], rf: [-0.18, 0.05, 0.1], lf: [0.18, 0.05, 0.1] };
  var OHS = { y: 0.5, lean: 0.18, rh: [-0.55, 1.62, 0.02], lh: [0.55, 1.62, 0.02], rf: [-0.3, 0, 0.1], lf: [0.3, 0, 0.1] };
  var OH = { y: 0.93, lean: 0, rh: [-0.55, 2.04, 0.02], lh: [0.55, 2.04, 0.02], rf: [-0.2, 0, 0], lf: [0.2, 0, 0] };
  var RACKS = { y: 0.55, lean: 0.12, rh: [-0.32, 0.98, 0.2], lh: [0.32, 0.98, 0.2], rf: [-0.3, 0, 0.12], lf: [0.3, 0, 0.12] };
  var RACK = { y: 0.92, lean: 0, rh: [-0.32, 1.42, 0.18], lh: [0.32, 1.42, 0.18], rf: [-0.18, 0, 0], lf: [0.18, 0, 0] };
  var SPLIT = { y: 0.72, lean: 0, rh: [-0.5, 1.85, 0.0], lh: [0.5, 1.85, 0.0], rf: [-0.15, 0, -0.45], lf: [0.15, 0, 0.5] };

  H.sport({
    id: 'weightlifting', fam: 'gym', region: 'europe', e: '🏋️', n: '举重|Weightlifting',
    what: '用抓举和挺举两种方式把杠铃举过头顶。|Lift a barbell overhead with the snatch and the clean and jerk.',
    how: ['抓举：一个动作把杠铃从地上举过头顶。|Snatch: floor to overhead in one movement.', '挺举第一步：提到锁骨（翻铃）。|Clean: bring the bar to the shoulders.', '挺举第二步：上挺过头。|Jerk: drive it overhead.', '手臂伸直、双脚并齐站稳。|Stand still with arms locked and feet in line.', '裁判示意后放下。|Lower on the down signal.'],
    rules: ['抓举和挺举各试举3次。|Three attempts each at snatch and clean and jerk.', '点名后有1分钟开始试举。|One minute to start an attempt.', '除脚以外身体不能触台。|Nothing but the feet may touch the platform.', '不能用手臂再次“推起”（press-out）。|No press-out after receiving the bar.', '三名裁判，两盏以上白灯为成功。|Three referees; two white lights make a good lift.'],
    score: '两项最好成绩相加为总成绩。|The best snatch plus the best clean and jerk make the total.',
    fouls: ['手肘弯曲再伸直（二次发力）。|Press-out.', '膝盖触台。|A knee touching the platform.', '裁判示意前放下。|Dropping before the signal.'],
    field: '举重台4×4米。|A 4 × 4 m platform.', equip: '杠铃、杠铃片、镁粉、腰带、举重鞋。|Barbell, plates, chalk, belt, lifting shoes.',
    squad: '按体重分级的个人项目。|Individual, by bodyweight class.', time: '每次试举限时1分钟。|One minute per attempt.',
    hist: '力量比赛古已有之；现代举重1896年进入奥运会。|Strength contests are ancient; weightlifting was at the 1896 Olympics.',
    year: 1896, place: ['雅典, 希腊|Athens, Greece', 37.97, 23.74],
    comps: ['奥运会|Olympic Games', '世界举重锦标赛|IWF World Championships', '英联邦运动会（马来西亚常参赛）|Commonwealth Games'],
    safety: '必须从空杆和木棍学动作，有教练指导。|Learn with a stick and empty bar under a coach.',
    tips: ['背部保持平直。|Keep your back flat.', '力量来自腿和髋。|Power comes from legs and hips.', '重量慢慢加。|Add weight slowly.'],
    quiz: [['两种举法是？|The two lifts?', '抓举和挺举|Snatch and clean & jerk', '深蹲和卧推|Squat and bench', '硬拉和推举|Deadlift and press', '深蹲卧推硬拉是力量举。|Those others are powerlifting.'], ['每项几次机会？|Attempts per lift?', '3|3', '1|1', '6|6', '取最好一次。|The best counts.'], ['最大的杠铃片（25公斤）是什么颜色？|Colour of the 25 kg plate?', '红色|Red', '绿色|Green', '白色|White', '蓝色是20公斤。|Blue is 20 kg.']],
    calls: [['举起时手肘先弯，再用力推直。|The elbows bend and then press out.', true, '二次发力犯规。|Press-out.'], ['下蹲时膝盖碰到台面。|A knee touches the platform.', true, '只有脚能触台。|Only feet may touch.'], ['站稳后等裁判示意才放下。|The lifter waits for the signal before lowering.', false, '正确做法。|Exactly right.']],
    body: ['国际举联 IWF 规则（英国举重协会发布版）|IWF-based rules as published by British Weight Lifting', 'https://britishweightlifting.org/resources/technical-and-competition-rules-and-regulations-2026-300726192931.pdf', '2026规则：press-out 与触台犯规、1分钟时限、三名裁判与灯号、杠铃片颜色。|2026 rules: press-out and touching the platform, one-minute clock, three referees and lights, disc colours.', '试举次数、台面尺寸和历史为一般知识。|Number of attempts, platform size and history are general knowledge.'],
    cmp: [1, 4, 4, true], wiki: ['Olympic weightlifting', '举重'], media: 'weightlifting snatch competition',
    ctrlName: '发力|Drive', names: ['不足|Weak', '充分|Full', '手臂推|Press-out'], results: ['失败|No lift', '成功|Good lift', '失败|No lift'],
    view: { at: [0, 1.1, 0], dist: 8, az: 36, el: 10 }, top: { dist: 16 }, ump: [0, 1.6, 6.5], eye: 'a', sound: 'crowd', hitSound: 'thud', shadow: 8,
    things: [{ id: 'bar', pos: [0, 0.23, 0.36], face: 0, make: bar() }],
    players: [P('a', 'r', [0, 0], { face: 0, suit: '#c92a2a' }), OFF('u', [-2.6, 3.4], 143)],
    venue: function (K, V) { platform(K, V, '举重台 4×4米|Platform 4 × 4 m'); lights(K, V, function (S) { return S.step === 2 ? [3.6, S.v === 2 ? [1, 1, 1] : [0, 0, S.v === 3 ? 1 : 0]] : null; }); },
    play: function (v) {
      var R = [{ c: '发力不够：杠铃没能过头，只好扔下。|Not enough drive: the bar never gets overhead and is dropped.', b: '试举失败|No lift', col: '#d9480f' },
        { c: '蹬腿伸髋到位：深蹲接住，稳稳站起！|Full leg and hip drive: caught in a squat and stood up!', b: '成功！三盏白灯|Good lift!', col: '#2f9e44' },
        { c: '接铃时手肘弯了又推直：二次发力，判失败。|Elbows bend then push out: press-out, no lift.', b: '二次发力|Press-out', col: '#d6336c' }][v - 1];
      var home = keys([[0.01, [0, 0.23, 0.36], { rot: [0, 0, 0] }]]);
      var s3bar = v === 1 ? keys([[0.01, [0, 0.23, 0.36]], [1.2, [0, 0.23, 0.36]], [1.6, [0, 0.55, 0.34]], [2.0, [0, 1.25, 0.28]], [2.5, [0, 1.3, 0.3]], [3.0, [0, 0.23, 0.5], { ease: 'in' }]])
        : keys([[0.01, [0, 0.23, 0.36]], [1.2, [0, 0.23, 0.36]], [1.6, [0, 0.55, 0.34]], [2.0, [0, 1.05, 0.28]], [2.45, [0, v === 3 ? 1.5 : 1.62, 0.02]], [3.0, [0, v === 3 ? 1.75 : 1.62, 0.02]], [3.8, [0, 2.04, 0.02]], [4.9, [0, 2.04, 0.02]], [5.3, [0, 0.23, 0.45], { ease: 'in' }]]);
      var s3act = v === 1 ? [[0.3, 'a', 'pose', ps(SET, 0.9)], [2.0, 'a', 'pose', ps({ y: 0.93, lean: -0.05, rh: [-0.55, 1.25, 0.3], lh: [0.55, 1.25, 0.3] }, 0.9)], [3.2, 'a', 'pose', ps({ y: 0.9, rh: [-0.35, 0.85, 0.3], lh: [0.35, 0.85, 0.3] }, 2)]]
        : [[0.3, 'a', 'pose', ps(SET, 0.9)], [2.0, 'a', 'pose', ps(PULL, 0.45)], [2.45, 'a', 'pose', ps(v === 3 ? { y: 0.5, rh: [-0.55, 1.5, 0.02], lh: [0.55, 1.5, 0.02], rf: [-0.3, 0, 0.1], lf: [0.3, 0, 0.1] } : OHS, 0.8)], [3.8, 'a', 'pose', ps(OH, 1.2)], [5.3, 'a', 'pose', ps({ y: 0.9, rh: [-0.35, 0.9, 0.3], lh: [0.35, 0.9, 0.3] }, 1)]];
      return [
        { d: 4.6, c: '准备：抓宽握距，背部平直，臀部低于肩。|Set-up: wide grip, flat back, hips below shoulders.', shot: 0.7, score: [[0, say('抓举 第1次 100公斤', 'Snatch, try 1: 100 kg')]], who: { a: [[0.01, [0, 0], { face: 0 }]], bar: home }, act: [[2.0, 'a', 'pose', ps(SET, 3)]], cam: { at: [0, 0.6, 0], az: 72, el: 8, dist: 4.6 } },
        { d: 5, c: '挺举：先翻到肩上深蹲起立，再分腿上挺。|Clean and jerk: rack it in a squat, stand, then split jerk.', slow: 0.8, shot: 0.74, score: [[0, say('挺举示范 130公斤', 'Clean and jerk, 130 kg')]], who: { a: [[0.01, [0, 0], { face: 0 }]], bar: keys([[0.01, [0, 0.23, 0.36]], [0.8, [0, 0.23, 0.36]], [1.2, [0, 0.85, 0.3]], [1.6, [0, 0.98, 0.2]], [2.5, [0, 1.42, 0.18]], [3.1, [0, 1.3, 0.18]], [3.55, [0, 1.85, 0.0]], [4.4, [0, 2.04, 0.02]]]) },
          act: [[0.2, 'a', 'pose', ps(SET, 0.6)], [1.6, 'a', 'pose', ps(RACKS, 0.5)], [2.5, 'a', 'pose', ps(RACK, 0.6)], [3.55, 'a', 'pose', ps(SPLIT, 0.45)], [4.4, 'a', 'pose', ps(OH, 0.8)]], cam: { at: [0, 1.2, 0], az: 62, el: 8, dist: 6 } },
        { d: 6, c: R.c, slow: 0.6, shot: 0.68, score: [[0, say('抓举 100公斤', 'Snatch 100 kg')]], who: { a: [[0.01, [0, 0], { face: 0 }]], bar: s3bar }, act: s3act, banner: [[3.7, R.b, R.col]], snd: [[3.6, v === 2 ? 'cheer' : 'beep'], [v === 1 ? 3.0 : 5.3, 'thud']], cam: { at: [-0.4, 1.3, 0], az: 16, el: 8, dist: 7.5 } },
        { d: 4.8, c: '犯规示例：下蹲接铃时膝盖碰到台面。|Foul: a knee touches the platform while receiving the bar.', shot: 0.6, who: { a: [[0.01, [0, 0], { face: 0 }]], bar: keys([[0.01, [0, 0.23, 0.36]], [0.8, [0, 0.23, 0.36]], [1.6, [0, 1.3, 0.28]], [2.2, [0, 1.25, 0.05]], [3.8, [0, 1.25, 0.05]], [4.4, [0, 0.23, 0.6], { ease: 'in' }]]) },
          act: [[0.2, 'a', 'pose', ps(SET, 0.6)], [1.6, 'a', 'pose', ps(PULL, 0.5)], [2.2, 'a', 'pose', ps({ y: 0.42, rh: [-0.55, 1.25, 0.05], lh: [0.55, 1.25, 0.05], rf: [-0.18, 0.05, -0.45], lf: [0.2, 0, 0.35] }, 1.6)], [3.0, 'u', 'armUp', { touch: false }]], ring: [[2.2, [-0.2, -0.3], '#ff3b30', 0.45]], banner: [[2.6, '膝盖触台：失败|Knee down: no lift', '#d6336c']], snd: [[2.6, 'beep']], cam: { at: [0, 0.7, 0], az: -68, el: 8, dist: 5 } },
        { d: 4.6, c: '结束：抓举加挺举的总成绩最高者获胜。|The end: the highest snatch plus jerk total wins.', shot: 0.6, who: { a: [[0.01, [0, 0.9], { face: 0, base: 'stand' }]], bar: keys([[0.01, [0, 0.23, -0.5]]]) }, act: [[1.4, 'a', 'cheer', { touch: false }]], score: [[0, say('总成绩 100+130=230公斤', 'Total 100 + 130 = 230 kg')]], banner: [[0.8, '总成绩最高者胜|Best total wins', '#1668d6', 4]], snd: [[1, 'cheer']], cam: { at: [0, 1.1, 0.5], az: 10, el: 8, dist: 5.5 } }
      ];
    }
  });

  /* powerlifting */
  var BACK = function (y, lean) { return { y: y, lean: lean, head: -lean * 0.5, rh: [-0.45, y + 0.52, -0.02], lh: [0.45, y + 0.52, -0.02], rf: [-0.28, 0, 0.06], lf: [0.28, 0, 0.06] }; };
  var BZ = 0.25;
  H.sport({
    id: 'powerlifting', fam: 'gym', region: 'americas', e: '💪', n: '力量举|Powerlifting',
    what: '比深蹲、卧推、硬拉三项的最大重量。|Squat, bench press and deadlift for the heaviest total.',
    how: ['深蹲：扛杠下蹲再站起。|Squat: go down with the bar on your back and stand.', '卧推：躺在凳上推起杠铃。|Bench: press the bar while lying down.', '硬拉：从地上拉起杠铃站直。|Deadlift: pull the bar off the floor and stand.', '每个动作听裁判口令。|Follow the referee’s commands.', '三项最好成绩相加。|Add the best of each.'],
    rules: ['每项3次试举。|Three attempts per lift.', '深蹲时髋关节上沿要低于膝盖上沿。|The hips must drop below the top of the knees.', '卧推要在胸上停稳，听到“Press”才推。|Pause on the chest and wait for "Press".', '卧推时臀部不能离凳。|Buttocks stay on the bench.', '白灯为成功，红灯为失败。|White lights pass, red lights fail.'],
    score: '三项最好重量之和。|The total of the three best lifts.',
    fouls: ['深蹲不够深。|A squat that is too high.', '卧推臀部离凳。|Hips off the bench.', '没等口令就动作。|Moving before the command.'],
    field: '比赛平台约4×4米。|A platform of up to about 4 × 4 m.', equip: '杠铃、深蹲架、卧推凳、腰带、护腕。|Barbell, racks, bench, belt, wraps.',
    squad: '按体重分级的个人项目。|Individual, by weight class.', time: '每次试举约1分钟内开始。|Each attempt starts within about a minute.',
    hist: '20世纪中期从健身房的“奇怪举法”发展而来，在美国和英国成形。|Grew from gym "odd lifts" in mid-century America and Britain.',
    year: 1972, place: ['美国|United States', 40.0, -83.0],
    comps: ['IPF 世界力量举锦标赛|IPF World Championships', '世界运动会|The World Games', '亚洲锦标赛|Asian Championships'],
    safety: '一定要有保护员和保护杆；不要独自大重量卧推。|Always use spotters and safety bars; never bench heavy alone.',
    tips: ['先学动作再加重量。|Technique before weight.', '吸气绷紧核心。|Brace your core.', '记录训练。|Keep a training log.'],
    quiz: [['三项是什么？|The three lifts?', '深蹲、卧推、硬拉|Squat, bench, deadlift', '抓举、挺举、推举|Snatch, jerk, press', '引体、俯卧撑、仰卧起坐|Pull-ups, push-ups, sit-ups', '抓挺是举重。|The others are weightlifting.'], ['深蹲要多深？|How deep must a squat be?', '髋低于膝盖上沿|Hips below the knee tops', '半蹲就行|Half way', '膝盖碰地|Knees to floor', '这是最常见的红灯原因。|The most common red light.'], ['卧推何时可以向上推？|When may you press?', '听到裁判“Press”|On "Press"', '随时|Any time', '数到十|After ten', '需要先停顿。|A pause first.']],
    calls: [['卧推时臀部抬离凳面。|The buttocks lift off the bench.', true, '失败。|No lift.'], ['深蹲髋部低于膝盖上沿后站起。|A squat below parallel, then up.', false, '深度合格。|Good depth.'], ['硬拉时没听到放下口令就扔下杠铃。|The bar is dropped before the "Down" command.', true, '失败。|No lift.']],
    body: ['国际力量举联合会 IPF 技术规则（爱尔兰力量举协会发布版）|IPF Technical Rulebook as published by the Irish Powerlifting Federation', 'https://www.irishpowerliftingfederation.com/wp-content/uploads/2026/03/2026-IPF-Technical-Rulebook-effective-01-March-2026-v3.pdf', '2026规则：深蹲深度、各项口令、三次试举、白红灯、卧推停顿与臀部贴凳。|2026 rules: squat depth, commands, three attempts, lights, bench pause and buttocks.', '平台尺寸、时限和历史为一般知识。|Platform size, timing and history are general knowledge.'],
    cmp: [1, 4, 4, false], wiki: ['Powerlifting', '力量举'], media: 'powerlifting squat competition',
    ctrlName: '下蹲深度|Squat depth', names: ['太浅|High', '达标|Deep enough', '达标但前倾|Deep, leaning'], results: ['红灯|No lift', '白灯|Good lift', '白灯|Good lift'],
    view: { at: [0, 0.9, 0], dist: 7.5, az: 68, el: 10 }, top: { dist: 16 }, ump: [0, 1.6, 6], eye: 'a', sound: 'crowd', hitSound: 'thud', shadow: 8,
    things: [{ id: 'bar', pos: [0, 1.45, -0.02], face: 0, make: bar() }, { id: 'bench', pos: [6, 0, 0], face: 0, make: function (K) { var g = K.group([0, 0, 0]), M = K.m; K.box(0.32, 0.1, 1.25, M.matte('#c92a2a'), [0, 0.4, 0], { p: g, r: 0.04 }); [-0.55, 0.55].forEach(function (z) { K.box(0.3, 0.36, 0.08, M.metal('#475569'), [0, 0.18, z], { p: g }); }); [-0.62, 0.62].forEach(function (x) { K.box(0.08, 1.05, 0.08, M.metal('#475569'), [x, 0.52, -0.62], { p: g }); }); return g; } }],
    players: [P('a', 'r', [0, 0], { face: 0, suit: '#c92a2a' }), P('s', 'b', [0, -1.5], { face: 0, i: 3, long: true }), OFF('u', [-2.6, 3.4], 143)],
    venue: function (K, V) { platform(K, V, '比赛平台|Platform'); lights(K, V, function (S) { return S.step === 1 ? [3.6, S.v === 1 ? [0, 0, 0] : [1, 1, 1]] : null; }); },
    play: function (v) {
      var low = v === 1 ? 0.7 : 0.46, lean = v === 3 ? 0.85 : 0.5;
      var R = [{ c: '蹲得太浅：髋部没有低于膝盖，三盏红灯。|Too high: the hips never pass below the knees. Three red lights.', b: '深度不够：红灯|Not deep: red', col: '#d9480f' },
        { c: '蹲到位后有力站起：三盏白灯！|Below parallel and a strong drive up: three white lights!', b: '成功！白灯|Good lift!', col: '#2f9e44' },
        { c: '深度够但上身前倾过多，吃力地完成了。|Deep enough but leaning hard forward; a grinding success.', b: '成功（吃力）|Good, barely', col: '#e8590c' }][v - 1];
      var away = [[0.01, [6, 0, 0]]];
      var std = BACK(0.92, 0.05);
      var sq = [[0.01, [0, 1.46, -0.04]], [1.2, [0, 1.46, -0.04]], [2.4, [0, low + 0.52, lean * 0.42 - 0.08], { ease: 'inout' }], [2.8, [0, low + 0.52, lean * 0.42 - 0.08]], [4.0, [0, 1.46, -0.04]]];
      var benchPos = [[0.01, [0, 0, 0]]];
      var LIE = function (z, hz) { return { y: 0.93, pitch: -1.52, head: 0.25, rh: [-0.42, 1.36, z], lh: [0.42, 1.36, z], rf: [-0.34, 0.45, -0.35], lf: [0.34, 0.45, -0.35] }; };
      return [
        { d: 4.6, c: '深蹲准备：杠铃扛在上背，站稳，等“Squat”口令。|Squat set-up: bar on the upper back, wait for "Squat".', shot: 0.7, score: [[0, say('深蹲 第1次 150公斤', 'Squat, try 1: 150 kg')]], who: { a: [[0.01, [0, 0], { base: 'stand', face: 0, rot: [0, 0, 0] }]], bar: [[0.01, [0, 1.46, -0.04]]], bench: away, s: [[0.01, [0, -1.0]]] }, act: [[0.2, 'a', 'pose', ps(std, 5)], [2.6, 'u', 'pointDown', { touch: false }]], cam: { at: [0, 1, 0], az: 40, el: 8, dist: 5 } },
        { d: 5.4, c: R.c, slow: 0.7, shot: 0.48, who: { a: [[0.01, [0, 0]]], bar: sq, bench: away, s: [[0.01, [0, -1.0]]] }, act: [[0.2, 'a', 'pose', ps(std, 1.0)], [2.4, 'a', 'pose', ps(BACK(low, lean), 1.6)], [4.0, 'a', 'pose', ps(std, 1.4)]], banner: [[3.7, R.b, R.col]], snd: [[3.6, v === 1 ? 'beep' : 'cheer']], mark: [{ pts: [[-0.9, 0.52, 0], [0.9, 0.52, 0]], color: '#ffd43b' }], cam: { at: [0, 0.9, 0], az: 86, el: 4, dist: 4.6 } },
        { d: 5.6, c: '卧推：杠铃放到胸口停稳，听到“Press”再推起。|Bench press: lower to the chest, pause, press on the command.', shot: 0.82, score: [[0, say('卧推 100公斤', 'Bench 100 kg')]],
          who: { a: [[0.01, [0, -0.43, 0.2], { base: 'stand', face: 0 }]], bench: benchPos, s: [[0.01, [0, -1.55]]], bar: [[0.01, [0, 1.06, -0.23]], [0.8, [0, 1.06, -0.23]], [1.8, [0, 0.72, -0.23]], [3.0, [0, 0.72, -0.23]], [4.0, [0, 1.06, -0.23]]] },
          act: [[0.05, 'a', 'pose', ps(LIE(0.56), 0.1)], [1.8, 'a', 'pose', ps(LIE(0.22), 1.0)], [4.0, 'a', 'pose', ps(LIE(0.56), 1.0)], [3.0, 'u', 'armUp', { touch: false }]], banner: [[3.0, '“Press!”|"Press!"', '#1668d6', 1.4]], snd: [[3.0, 'beep']], cam: { at: [0, 0.7, -0.1], az: 70, el: 18, dist: 4.4 } },
        { d: 5.4, c: '硬拉犯规示例：裁判没喊“放下”就把杠铃扔了。|Deadlift foul: dropping the bar before the "Down" command.', shot: 0.68, score: [[0, say('硬拉 180公斤', 'Deadlift 180 kg')]],
          who: { a: [[0.01, [0, 0], { base: 'stand', face: 0 }]], bench: away, s: [[0.01, [-2.2, -1]]], bar: [[0.01, [0, 0.23, 0.34]], [1.2, [0, 0.23, 0.34]], [2.8, [0, 0.82, 0.2]], [3.2, [0, 0.82, 0.2]], [3.6, [0, 0.23, 0.45], { ease: 'in' }]] },
          act: [[0.3, 'a', 'pose', ps(SET, 0.9)], [2.8, 'a', 'pose', ps({ y: 0.93, lean: -0.05, rh: [-0.4, 0.82, 0.18], lh: [0.4, 0.82, 0.18], rf: [-0.18, 0, 0], lf: [0.18, 0, 0] }, 1.6)], [3.6, 'a', 'pose', ps({ rh: [-0.6, 1.3, 0.2], lh: [0.6, 1.3, 0.2] }, 1.4)], [4.0, 'u', 'armUp', { touch: false }]], banner: [[3.9, '提前扔杠：红灯|Dropped early: red', '#d6336c']], snd: [[3.6, 'thud'], [3.9, 'whistle']], cam: { at: [0, 0.7, 0.1], az: 74, el: 8, dist: 4.8 } },
        { d: 4.6, c: '结束：深蹲、卧推、硬拉总和最大的人获胜。|The end: the biggest squat + bench + deadlift total wins.', shot: 0.6, who: { a: [[0.01, [0, 0.9], { base: 'stand', face: 0 }]], bench: away, s: [[0.01, [1.3, 0.6]]], bar: [[0.01, [0, 0.23, -0.6]]] }, act: [[1.4, 'a', 'cheer', { touch: false }]], score: [[0, say('总和 150+100+180=430公斤', 'Total 150 + 100 + 180 = 430 kg')]], banner: [[0.8, '总和最大者胜|Biggest total wins', '#1668d6', 4]], snd: [[1, 'cheer']], cam: { at: [0.3, 1.1, 0.6], az: 10, el: 8, dist: 6 } }
      ];
    }
  });

  /* ---------- sport climbing (speed) ---------- */
  var WALL = 15;
  function climbPose(side) { return { y: 0.8, head: -0.4, rh: side ? [-0.35, 2.1, 0.32] : [-0.5, 1.35, 0.3], lh: side ? [0.5, 1.35, 0.3] : [0.35, 2.1, 0.32], rf: side ? [-0.45, 0.45, 0.28] : [-0.2, 0.05, 0.3], lf: side ? [0.2, 0.05, 0.3] : [0.45, 0.45, 0.28] }; }
  function climb(id, t0, t1, y0, y1) { var out = [], n = Math.max(2, Math.round((y1 - y0) / 1.1)); for (var i = 0; i < n; i++) out.push([t0 + (i + 1) / n * (t1 - t0), id, 'pose', ps(climbPose(i % 2), (t1 - t0) / n)]); return out; }
  H.sport({
    id: 'sport-climbing', fam: 'gym', region: 'europe', e: '🧗', n: '竞技攀岩|Sport climbing',
    what: '在人工岩壁上比速度、攀石或难度。|Race up an artificial wall (speed), solve short problems (boulder) or climb highest (lead).',
    how: ['系好安全带和绳（速度、难度）。|Clip in to the harness and rope.', '速度赛：两人同时冲向顶端拍板。|Speed: two climbers race to slap the pad.', '攀石：不系绳，在矮墙上解“线路题”。|Boulder: short, ropeless problems over mats.', '难度：边爬边把绳扣进快挂。|Lead: clip the rope as you go and climb high.', '手控住顶点才算完成。|Control the top hold to finish.'],
    rules: ['反应时间小于0.1秒算抢跑。|A reaction under 0.100 s is a false start.', '攀石要控住顶点（Top）和中间分点（Zone）。|Boulders score a Top and Zone holds.', '难度赛坠落即结束，按最高控点计分。|A fall ends a lead attempt; the last hold controlled counts.', '快挂要按顺序扣。|Quickdraws must be clipped in order.'],
    score: '速度比用时；攀石按完成情况；难度按到达高度。|Speed by time; boulder by tops and zones; lead by height.',
    fouls: ['抢跑。|False start.', '跳扣或乱序扣快挂。|Clipping out of order.', '借用规定外的支撑。|Using off-limits features.'],
    field: '速度墙高15米，略微外倾；攀石墙约4.5米。|A 15 m speed wall, slightly overhanging; boulders about 4.5 m.', equip: '攀岩鞋、镁粉、安全带、绳、快挂。|Shoes, chalk, harness, rope, quickdraws.',
    squad: '个人项目。|Individual.', time: '速度赛约5–7秒；难度赛约6分钟。|Speed takes about 5–7 s; lead about 6 minutes.',
    hist: '1980年代起出现正式比赛；2020东京奥运会首次入奥。|Formal competitions began in the 1980s; Olympic debut at Tokyo 2020.',
    year: 1985, place: ['意大利阿尔科一带|Arco area, Italy', 45.92, 10.89],
    comps: ['奥运会|Olympic Games', '攀岩世界杯|Climbing World Cup', '世界锦标赛|World Championships'],
    safety: '必须有合格保护员、检查绳结；攀石要铺厚垫。|A trained belayer and checked knots; thick mats for bouldering.',
    tips: ['多用腿，少硬拉手臂。|Push with legs more than you pull.', '手臂尽量伸直休息。|Rest on straight arms.', '从低墙开始。|Start on low walls.'],
    quiz: [['速度赛抢跑的标准？|A speed false start is a reaction under?', '0.1秒|0.1 s', '1秒|1 s', '0.5秒|0.5 s', '比人正常反应还快。|Faster than humanly possible.'], ['攀石系绳吗？|Do boulderers use ropes?', '不系，下面有垫子|No, mats below', '系两条|Two ropes', '系安全网|A net', '墙比较矮。|The wall is low.'], ['难度赛掉下来怎么办？|A fall in lead?', '成绩按最高控点|Score the last hold held', '重新开始|Start again', '成绩为零|Zero', '只有一次机会。|One attempt.']],
    calls: [['信号响前脚就蹬离地面。|A climber leaves the ground before the signal.', true, '抢跑。|False start.'], ['拍到顶部计时板。|Slapping the timing pad at the top.', false, '计时停止。|The clock stops.'], ['难度赛跳过一个快挂去扣下一个。|A lead climber skips a quickdraw.', true, '乱序扣挂，尝试结束。|Out of sequence: attempt ends.']],
    body: ['世界攀岩协会 World Climbing（原 IFSC）竞赛规则|World Climbing (formerly IFSC) Competition Rules', 'https://images.ifsc-climbing.org/ifsc/image/private/t_q_good/prd/jaq7awz9jmqwpddwnbpr.pdf', '规则（2026年1月第3版）：抢跑0.100秒、攀石Top与Zone、难度赛坠落与快挂顺序。|Rules (January 2026, version 3): 0.100 s false start, boulder Top and Zone, lead falls and clipping order.', '墙高、用时和历史为一般知识。图中演示速度赛。|Wall height, times and history are general knowledge. The scene shows speed climbing.'],
    cmp: [1, 15, 6, true], wiki: ['Competition climbing', '竞技攀岩'], media: 'speed climbing competition wall',
    ctrlName: '蹬踏|Leg drive', names: ['犹豫|Hesitant', '流畅|Smooth', '太急打滑|Rushed, slips'], results: ['第2名|2nd', '第1名|1st', '坠落|Fall'], ctrlStep: 2,
    view: { at: [0, 7, 0], dist: 30, az: 14, el: 4 }, top: { dist: 24 }, ump: [7, 2, 7], eye: 'a', sound: 'crowd', hitSound: 'clack', shadow: 14,
    players: [P('a', 'r', [-1.6, 0.42], { face: 180 }), P('b', 'b', [1.6, 0.42], { face: 180, i: 3 }), OFF('u', [5.2, 2.4], -130)],
    venue: function (K, V) {
      V.ground({ tex: 'concrete', color: '#c3c9d2', size: 90 });
      var M = K.m;
      K.box(6.4, WALL + 0.8, 0.3, M.matte('#d7dee9'), [0, (WALL + 0.8) / 2, -0.15], { r: 0 }); K.box(0.06, WALL, 0.05, M.matte('#475569'), [0, WALL / 2, 0.02], { r: 0 });
      [-1.6, 1.6].forEach(function (x, lane) {
        for (var i = 0; i < 19; i++) { var y = 0.9 + i * 0.73, dx = ((i % 2) ? 0.42 : -0.42) + (H.rnd(i) - 0.5) * 0.35; var h = K.ball(0.14, M.gloss('#e03131'), [x + dx, y, 0.06]); h.scale.set(1.2, 0.9, 0.55); h.rotation.z = H.rnd(i + 4) * 3; if (i % 2) K.ball(0.07, M.gloss('#e03131'), [x - dx * 0.8, y - 0.35, 0.04]); }
        K.box(0.5, 0.5, 0.1, M.gloss('#ffd43b'), [x, WALL - 0.1, 0.06]);
        K.rod([x, WALL + 0.7, 0.3], [x + 0.05, 1.3, 0.55], 0.012, M.gloss('#1d4ed8'));
        K.box(1.4, 0.04, 0.7, M.matte('#111827'), [x, 0.02, 0.45], { r: 0 });
      });
      V.stands({ w: 18, l: 16, rows: 4, sides: 'w' });
      K.label('15米速度墙|15 m speed wall', [3.4, WALL, 0.3], { to: 0 }); K.label('计时顶板|Top pad', [-1.6, WALL + 0.5, 0.3], { from: 2 }); K.label('自动保护绳|Auto-belay rope', [1.8, 6, 0.6], { to: 1 });
    },
    play: function (v) {
      var R = [{ c: '中途犹豫找点，被对手抢先拍板。|Hesitating for a hold, and the rival slaps first.', b: '第 2 名 6.42秒|2nd: 6.42 s', col: '#e8590c' },
        { c: '手脚交替一气呵成，率先拍到顶板！|Flowing up hand over foot: first to the pad!', b: '第 1 名 5.21秒|1st: 5.21 s', col: '#2f9e44' },
        { c: '太急：脚一滑从墙上掉下，保护绳拉住。|Too hasty: a foot slips and the rope catches the fall.', b: '坠落：失败|Fall', col: '#d9480f' }][v - 1];
      var Z = 0.42, X = -1.6, XB = 1.6;
      var home = { a: [[0.01, [X, 0, Z], { base: 'stand', face: 180, rot: [0, 0, 0] }]], b: [[0.01, [XB, 0, Z], { base: 'stand', face: 180, rot: [0, 0, 0] }]] };
      function up(x, k) { return [[0.01, [x, 0, Z], { base: 'stand', face: 180, rot: [0, 0, 0] }]].concat(k); }
      var a3 = v === 3 ? up(X, [[1.0, [X, 0, Z]], [2.9, [X, 8.2, Z], { ease: 'linear' }], [3.7, [X, 5.6, 1.1], { rot: [-0.5, 0, 0], ease: 'in' }], [5.2, [X, 0.3, 0.9], { rot: [0, 0, 0] }]])
        : up(X, v === 1 ? [[1.0, [X, 0, Z]], [2.8, [X, 7, Z], { ease: 'linear' }], [3.6, [X, 7.1, Z]], [5.2, [X, 13.2, Z], { ease: 'linear' }]] : [[1.0, [X, 0, Z]], [4.4, [X, 13.2, Z], { ease: 'linear' }]]);
      var b3 = up(XB, [[1.0, [XB, 0, Z]], [v === 2 ? 5.2 : 4.6, [XB, 13.2, Z], { ease: 'linear' }]]);
      var TOUCH = ps({ y: 0.95, head: -0.5, rh: [-0.15, 2.2, 0.42], lh: [0.4, 1.4, 0.3], rf: [-0.3, 0.2, 0.28], lf: [0.3, 0.05, 0.3] }, 1.2);
      var acts3 = (v === 3 ? climb('a', 1.0, 2.9, 0, 8).concat([[3.6, 'a', 'pose', ps({ rh: [-0.6, 1.9, 0.1], lh: [0.6, 1.8, 0.1], rf: [-0.25, 0.3, 0.3], lf: [0.25, 0.2, 0.3] }, 1.6)]]) : v === 1 ? climb('a', 1.0, 2.8, 0, 7).concat(climb('a', 3.6, 5.2, 7, 13), [[5.45, 'a', 'pose', TOUCH]]) : climb('a', 1.0, 4.4, 0, 13).concat([[4.65, 'a', 'pose', TOUCH]])).concat(climb('b', 1.0, v === 2 ? 5.2 : 4.6, 0, 13), [[(v === 2 ? 5.2 : 4.6) + 0.25, 'b', 'pose', TOUCH]]);
      return [
        { d: 4.6, c: '就位：一脚踩上起步板，手抓第一个点。|Take your marks: a foot on the start pad and a hand on the first hold.', shot: 0.7, score: [[0, say('速度赛决赛', 'Speed final')]], who: home, act: [[1.6, 'a', 'pose', ps({ y: 0.72, lean: 0.2, rh: [-0.3, 1.55, 0.34], lh: [0.3, 1.15, 0.34], rf: [-0.25, 0.3, 0.28], lf: [0.2, 0, 0.1] }, 3.5)], [1.8, 'b', 'pose', ps({ y: 0.72, lean: 0.2, rh: [-0.3, 1.55, 0.34], lh: [0.3, 1.15, 0.34], rf: [-0.25, 0.3, 0.28], lf: [0.2, 0, 0.1] }, 3.5)]], snd: [[2.8, 'beep'], [3.6, 'beep']], cam: { at: [0, 1.2, 0.3], az: 24, el: 8, dist: 8 } },
        { d: 5, c: '起步：信号一响，腿猛蹬、手交替抓点向上。|Go: drive with the legs and reach hand over hand.', slow: 0.7, shot: 0.6, who: { a: up(X, [[0.8, [X, 0, Z]], [4.8, [X, 7.5, Z], { ease: 'linear' }]]), b: up(XB, [[0.9, [XB, 0, Z]], [4.8, [XB, 7, Z], { ease: 'linear' }]]) }, act: climb('a', 0.8, 4.8, 0, 7.5).concat(climb('b', 0.9, 4.8, 0, 7)), snd: [[0.8, 'gun']], cam: { follow: 'a', az: 30, el: 6, dist: 8 } },
        { d: 6, c: R.c, shot: v === 3 ? 0.66 : v === 2 ? 0.8 : 0.9, who: { a: a3, b: b3 }, act: acts3, banner: [[v === 3 ? 3.7 : v === 2 ? 4.7 : 5.4, R.b, R.col]], snd: [[1.0, 'gun'], [v === 3 ? 3.7 : v === 2 ? 4.65 : 5.45, v === 2 ? 'cheer' : 'beep']], cam: { follow: 'a', az: 14, el: 3, dist: 15 } },
        { d: 4.8, c: '违规示例：信号响前身体就离地，判抢跑。|Foul: leaving the ground before the signal is a false start.', shot: 0.6, who: { a: up(X, [[1.0, [X, 0, Z]], [2.2, [X, 1.6, Z]], [3.6, [X, 0, Z]]]), b: up(XB, []) }, act: climb('a', 1.0, 2.2, 0, 1.6).concat([[2.6, 'u', 'armUp', { touch: false }]]), ring: [[1.6, [X, 0.6], '#ff3b30', 0.8]], banner: [[2.2, '抢跑！|False start!', '#d6336c']], snd: [[2.2, 'whistle'], [3.0, 'gun']], cam: { at: [-1, 1.3, 0.3], az: 36, el: 10, dist: 7 } },
        { d: 4.8, c: '结束：拍板用时短者胜，落回地面击掌。|The end: the faster slap wins, then lower to the ground.', shot: 0.75, who: { a: up(X, []).concat([[0.02, [X, 12, Z]], [3.0, [X, 0, 1.4], { base: 'stand', face: 0 }]]), b: up(XB, []).concat([[0.02, [XB, 11, Z]], [3.2, [XB, 0, 1.4], { base: 'stand', face: -60 }]]) }, act: [[3.6, 'a', 'cheer', { touch: false }]], score: [[0, say('红 5.21 · 蓝 5.68', 'Red 5.21 · Blue 5.68')]], banner: [[1.0, '红方胜|Red wins', '#1668d6', 4]], snd: [[3.2, 'cheer']], cam: { at: [0, 2.6, 0.8], az: 12, el: 6, dist: 13 } }
      ];
    }
  });
})();
