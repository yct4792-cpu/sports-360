/* World Sports 360 — rugby union & league, American & Australian football, Gaelic football, hurling, field hockey,
   lacrosse, floorball, ultimate. One "attack on goal" storyline, with each game's own pitch, goals, kit and fouls. */
(function () {
  'use strict';
  var H = window.S360, P = H.pl, OFF = H.official, sc = H.sc;

  /* Attack goes towards -z. gz = goal line. o.carry: 'hands' | 'ground' ; the rest are act names and ball targets. */
  function attack(o) {
    var gz = o.gz, k = o.scale || 1, air = o.carry === 'hands';
    var at = function (x, z) { return [x * k, gz + z * k]; };
    function bp(x, z) { return [x * k, o.ballH || 0.06, gz + z * k]; }
    var c1 = o.captions;
    var players = [P('a', 'r', at(3, 21), Object.assign({ n: 10 }, o.kit)), P('m', 'r', at(-6, 17), Object.assign({ n: 7, i: 1 }, o.kit)), P('s', 'r', at(6.5, 13), Object.assign({ n: 14, i: 2 }, o.kit)),
      P('x', 'b', at(1.5, 15), Object.assign({ n: 4, i: 3 }, o.kit)), P('y', 'b', at(-4.5, 11), Object.assign({ n: 5, i: 5 }, o.kit)),
      P('k', 'b', at(0, o.keeperZ == null ? 0.9 : o.keeperZ), Object.assign({ n: 1, i: 1, shirt: '#111827' }, o.keeper || o.kit)),
      OFF('u', at(-10, 15), 90, { base: 'ready' })];
    return {
      players: players,
      play: function (v) {
        var R = o.results[v - 1];
        var st1 = { d: 5, c: c1[0], shot: 0.45, score: [[0, o.score0]], snd: [[0.3, 'whistle']],
          who: { a: [[3.6, at(2, 17.5)]], m: [[3.6, at(-5.5, 14.5)]], s: [[3.6, at(6, 11)]], x: [[3.6, at(1.2, 14)]], y: [[3.6, at(-4.2, 10.5)]] },
          cam: { at: [0, 0.8, gz + 16 * k], az: 58, el: 18, dist: 15 * Math.max(0.7, k) } };
        var st2 = { d: 4.6, c: c1[1], shot: 0.3, who: { m: [[2.3, at(-4.6, 11.5)]], a: [[3.8, at(2.6, 12)]], x: [[3.8, at(1.6, 10)]], y: [[2.6, at(-3.2, 9.6)]] },
          cam: { at: [-1, 0.9, gz + 12.5 * k], az: 55, el: 17, dist: 13.5 * Math.max(0.7, k) } };
        if (air) {
          st1.ball = [[0.01, 'a:hands']];
          st2.ball = [[0.7, 'a:hands'], [2.3, [-4.6 * k, 1.35, gz + 11.5 * k], { h: o.passH == null ? 1.2 : o.passH }], [2.9, 'm:hands'], [4.5, 'a:hands', { h: o.passH == null ? 1 : o.passH }]];
          st2.act = [[0.7, 'a', o.passAct || 'chest'], [2.4, 'm', 'catch'], [3.3, 'm', o.passAct || 'chest']];
        } else {
          st1.ball = [[0.01, bp(3, 20)], [0.7, bp(2.7, 19.2), { h: 0.05 }], [1.6, bp(2.5, 18.6)], [2.4, bp(2.3, 17.9)], [3.6, bp(2, 16.6)], [4.9, bp(2, 16.6)]];
          st2.ball = [[0.7, bp(2, 16.6)], [2.3, bp(-4.6, 10.8), { h: o.passH || 0 }], [3.1, bp(-4.6, 10.6)], [4.5, bp(2.3, 11), { h: o.passH || 0 }]];
          st2.act = [[0.7, 'a', o.passAct || 'stick', o.atBall], [3.1, 'm', o.passAct || 'stick', o.atBall]];
        }
        var st3 = { d: 4.6, c: R.c, slow: 0.45, banner: [[2.0, R.b, R.col]], score: [[2.0, R.s]], snd: [[2.0, v === 2 ? 'cheer' : 'whistle']] };
        o.finish(v, st3, at, bp);
        var st4 = o.foul(at, bp);
        var st5 = { d: 5, c: c1[2], shot: 0.6, ball: [[0.01, null]],
          who: { a: [[2.4, at(0.8, 9)]], m: [[2.4, at(-0.8, 9.2)]], s: [[2.4, at(0, 8)]], x: [[2.4, at(5, 11)]], y: [[2.4, at(-5, 11)]] },
          act: [[2.9, 'a', 'cheer'], [3.0, 'm', 'cheer'], [3.1, 's', 'cheer']], banner: [[0.5, o.win || '终场：红方胜|Full time: Red wins', '#1668d6', 4]], snd: [[0.4, 'cheer']],
          cam: { at: [0, 1, gz + 9 * k], az: 34, el: 14, dist: 9 } };
        return [st1, st2, st3, st4, st5];
      }
    };
  }
  function sport(spec, o) {
    var a = attack(o);
    spec.players = a.players.concat(o.extra || []);
    spec.play = a.play;
    spec.view = spec.view || { at: [0, 0.9, o.gz + 12], dist: 22, az: 52, el: 19 };
    spec.top = spec.top || { at: [0, 0, o.gz + 15], dist: 58 };
    spec.ump = spec.ump || [-16, 2.2, o.gz + 8];
    spec.eye = 'a'; spec.sound = 'crowd'; spec.shadow = 30;
    H.sport(spec);
  }
  function grass(g, W, L) { g.box(0, 0, W - 0.12, L - 0.12, { lw: 0.12 }); g.line(-W / 2, 0, W / 2, 0, 0.12); }
  var RES = ['被挡下|Stopped', '得分|Score', '偏出|Wide'];

  /* ---------- rugby union ---------- */
  var tryFinish = function (names) {
    return function (v, st, at, bp) {
      var z = [2.2, -1.2, -9.5][v - 1];
      st.shot = 0.42;
      st.ball = [[0.01, 'a:hands'], [1.7, 'a:hands'], [2.1, v === 3 ? bp(3, -10) : bp(2.6, v === 2 ? -1.9 : 1.2), { h: 0.1 }]];
      st.who = { a: [[1.6, at(2.6, z), { ease: 'linear' }]], x: [[1.7, at(2.4, v === 1 ? 2.6 : 3.6)]], y: [[2.2, at(-0.5, 2)]] };
      st.act = [[1.75, 'a', 'tackle', { touch: false }], [1.8, 'x', 'tackle', { touch: false }], [2.6, 'u', 'armUp', { touch: false }]].concat(v === 2 ? [[3.6, 'm', 'cheer'], [3.7, 's', 'cheer']] : []);
      st.cam = { at: [2.4, 0.6, at(0, 0)[1]], az: 68, el: 13, dist: 12 };
    };
  };
  var highTackle = function (cap, ban) {
    return function (at, bp) {
      return { d: 4.4, c: cap, shot: 0.34, ball: [[0.01, 'm:hands'], [1.6, 'm:hands'], [2.4, bp(-3, 8.6), { h: 0.5 }]],
        who: { m: [[0.01, at(-4, 13)], [1.4, at(-3.4, 10.4), { ease: 'linear' }]], y: [[0.01, at(-3, 7.6)], [1.4, at(-3.4, 9.6), { face: 'm' }]] },
        act: [[1.5, 'y', 'grab', { at: null, touch: false }], [1.7, 'm', 'fall', { touch: false }], [2.6, 'u', 'armUp', { touch: false }]],
        ring: [[1.45, at(-3.4, 10), '#ff3b30', 0.8]], banner: [[1.9, ban, '#d6336c']], snd: [[1.9, 'whistle']], cam: { at: [-3.4, 1, at(0, 10)[1]], az: 80, el: 8, dist: 8 } };
    };
  };
  var oval = { type: 'rugby', scale: 1.25, trail: 0.1 };

  sport({ id: 'rugby-union', fam: 'ball', region: 'europe', e: '🏉', n: '英式橄榄球（联合式）|Rugby union',
    what: '15人制橄榄球：持球跑动、向后传球、达阵或踢球得分。|Fifteen-a-side rugby: run with the ball, pass backwards, and score by tries or kicks.',
    how: ['开球后持球向前跑。|Kick off, then carry the ball forward.', '手传球只能向侧后方。|Passes by hand must not go forward.', '被擒抱倒地后要马上放球。|A tackled player must release the ball at once.', '带球越过得分线触地为达阵。|Ground the ball over the try line to score a try.', '达阵后可追加射门。|A try is followed by a conversion kick.'],
    rules: ['每队场上15人。|Fifteen players a side.', '两个40分钟半场。|Two 40-minute halves.', '不能向前传球。|No forward pass.', '擒抱不能高过肩线。|No tackle above the line of the shoulders.', '越位要罚。|Offside is penalised.'],
    score: '达阵5分、追加射门2分、罚踢3分、落踢3分。|Try 5, conversion 2, penalty goal 3, drop goal 3.',
    fouls: ['高位擒抱。|High tackle.', '向前抛传。|Throw forward.', '越位。|Offside.', '倒地后抱住球不放。|Holding on after a tackle.'],
    field: '场地长94–100米、宽68–70米，两端得分区深6–22米。|Field 94–100 × 68–70 m, with in-goal areas 6–22 m deep.',
    equip: '椭圆形橄榄球、钉鞋、护齿。|Oval ball, studded boots, mouthguard.', squad: '8名前锋、7名后卫。|Eight forwards and seven backs.',
    time: '80分钟。|80 minutes.', hist: '传说源自1823年英国拉格比公学；1871年成立第一个协会并订立规则。|Legend traces it to Rugby School in 1823; the first union and written laws date from 1871.',
    year: 1871, place: ['拉格比, 英国|Rugby, England', 52.37, -1.26], comps: ['橄榄球世界杯|Rugby World Cup', '六国锦标赛|Six Nations', '橄榄球锦标赛（南半球）|The Rugby Championship'],
    safety: '必须学会正确的擒抱姿势，疑似脑震荡立即下场。|Learn safe tackling; anyone with suspected concussion leaves at once.',
    tips: ['传球前看队友。|Look before you pass.', '擒抱时头放在对方身体侧面。|In a tackle, keep your head to the side.', '持球抱紧。|Hold the ball tight.'],
    quiz: [['达阵得几分？|How many points is a try?', '5分|5', '6分|6', '3分|3', '追加射门另得2分。|The conversion adds 2.'], ['可以向前传球吗？|May you pass forward?', '不可以|No', '可以|Yes', '只有前锋可以|Only forwards', '手传球要向侧后方。|Hand passes go sideways or back.'], ['每队几人？|Players a side?', '15人|15', '13人|13', '11人|11', '联合式是15人制。|Union is fifteen-a-side.']],
    calls: [['手臂从肩部以上缠住持球人。|A tackle wraps above the shoulders.', true, '高位擒抱。|A high tackle.'], ['向后传给队友。|A pass goes backwards.', false, '向后传是合法的。|Backward passes are legal.'], ['用脚向前踢球后追赶（踢球人从后面追）。|A player kicks forward and chases from behind the kick.', false, '踢球可以向前。|Kicking forward is allowed.']],
    body: ['世界橄榄球 World Rugby|World Rugby', 'https://passport.world.rugby/media/jxrnmptk/2026en-laws-of-the-game-compressed.pdf', '2026规则：场地尺寸、人数、80分钟、得分值、向前抛传、高位擒抱。|2026 Laws: field size, players, 80 minutes, point values, throw forward, high tackle.', '历史和赛事为一般知识；规则文件末段未读。|History and competitions are general knowledge; the end of the laws file was not read.'],
    cmp: [15, 100, 70, false], wiki: ['Rugby union', '联合式橄榄球'], media: 'rugby union match', ball: oval, hitSound: 'thud', ctrlName: '冲刺距离|Drive', results: ['被擒抱|Tackled short', '达阵|Try', '冲出界|Ran dead'],
    venue: function (K, V) {
      H.outdoor(K, V, { w: 69, l: 120, margin: 3, tex: 'grass', stripes: 10, draw: function (g) { g.box(0, 0, 69, 120, { lw: 0.15 }); [-50, -28, 0, 28, 50].forEach(function (z) { g.line(-34.5, z, 34.5, z, 0.15); }); g.ctx.globalAlpha = 0.7; [-10, 10].forEach(function (z) { for (var x = -34; x < 34; x += 6) g.line(x, z, x + 3, z, 0.12); }); g.ctx.globalAlpha = 1; } }, { rows: 7 });
      V.posts({ z: -50, w: 5.6, bar: 3, h: 9 }); V.posts({ z: 50, w: 5.6, bar: 3, h: 9 });
      K.label('得分线（达阵）|Try line', [8, 0.1, -50]); K.label('球门横杆 3 米|Crossbar 3 m', [0, 3.3, -50]);
    } },
    { gz: -50, carry: 'hands', keeperZ: 3, passAct: 'chest', passH: 0.5, score0: sc(17, 14),
      captions: ['进攻：红方持球推进，队友在侧后方接应。|Attack: Red carries the ball, team-mates running behind and alongside.', '传球：只能向侧后方传，把防守拉开。|Pass: only sideways or back, stretching the defence.', '终场：80分钟打完，分高者胜。|Full time: after 80 minutes the higher score wins.'],
      results: [{ c: '冲劲不够：在得分线前被擒抱拦下。|Not enough drive: tackled just short of the line.', b: '被拦下|Held short', col: '#e8590c', s: sc(17, 14) }, { c: '冲过得分线并触地：达阵！得5分。|Over the line and grounded: try! Five points.', b: '达阵！+5|Try! +5', col: '#2f9e44', s: sc(22, 14) }, { c: '冲得太远，越过死球线，不算达阵。|Too far: past the dead-ball line, no try.', b: '死球|Ball dead', col: '#d9480f', s: sc(17, 14) }],
      finish: tryFinish(), foul: highTackle('犯规示例：擒抱手臂高过肩线，判罚踢。|Foul: the tackle goes above the shoulders. Penalty.', '高位擒抱：罚踢|High tackle: penalty') });

  sport({ id: 'rugby-league', fam: 'ball', region: 'europe', e: '🏉', n: '联盟式橄榄球|Rugby league',
    what: '13人制橄榄球，每次进攻最多六次被擒抱。|Thirteen-a-side rugby with a six-tackle rule.',
    how: ['持球向前冲，向后传球。|Carry forward, pass backwards.', '被擒抱后用脚向后拨球（play-the-ball）继续。|After a tackle, play the ball back with your foot.', '第六次被擒抱时球权交给对方。|The sixth tackle hands the ball over.', '通常在第五次后踢球。|Teams usually kick after the fifth.', '越过得分线触地为达阵。|Ground it over the line for a try.'],
    rules: ['每队场上13人。|Thirteen a side.', '80分钟。|80 minutes.', '六次擒抱换球权。|Six tackles, then turnover.', '不能向前传。|No forward pass.', '不能击打或撞击头颈。|No contact with the head or neck.'],
    score: '达阵4分、射门2分、落踢1分。|Try 4, goal 2, field goal 1.',
    fouls: ['高位擒抱。|High tackle.', '向前传球。|Forward pass.', '越位。|Offside.', '拖延放人。|Slow to release the tackled player.'],
    field: '场地两得分线间约100米、宽约68米。|About 100 m between goal lines and 68 m wide.',
    equip: '橄榄球、钉鞋、护齿。|Ball, boots, mouthguard.', squad: '6名前锋、7名后卫线球员。|Forwards and backs, 13 in all.',
    time: '80分钟，分两半场。|80 minutes in two halves.', hist: '1895年英格兰北部球会脱离联合会另立联盟，逐渐形成自己的规则。|In 1895 northern English clubs broke away, and the league game developed its own laws.',
    year: 1895, place: ['哈德斯菲尔德, 英国|Huddersfield, England', 53.65, -1.78], comps: ['联盟式世界杯|Rugby League World Cup', '澳大利亚 NRL|NRL (Australia)', '英国超级联赛|Super League'],
    safety: '正确擒抱姿势，脑震荡立即下场。|Tackle properly; concussion means off the field.', tips: ['play-the-ball 要快。|Play the ball quickly.', '一起上前防守。|Move up as one line.', '踢球要找空当。|Kick into space.'],
    quiz: [['每队几人？|Players a side?', '13人|13', '15人|15', '7人|7', '比联合式少两人。|Two fewer than union.'], ['达阵得几分？|A try is worth?', '4分|4', '5分|5', '6分|6', '联盟式达阵4分。|Four in league.'], ['最多几次擒抱？|How many tackles per set?', '6次|6', '3次|3', '10次|10', '之后交换球权。|Then possession changes.']],
    calls: [['被擒抱球员用脚把球向后拨。|The tackled player rolls the ball back with a foot.', false, '这是正常的 play-the-ball。|That is a correct play-the-ball.'], ['擒抱打到对方头部。|A tackle strikes the head.', true, '头颈接触是犯规。|Contact with head or neck is misconduct.'], ['持球人向前把球传给队友。|The carrier passes the ball forward.', true, '向前传球。|Forward pass.']],
    body: ['国际橄榄球联盟 IRL|International Rugby League', 'https://www.rugby-league.com/uploads/docs/International_Rugby_League_Laws_of_the_Game.pdf', '2026国际规则：人数13、80分钟、达阵4分、射门2分、落踢1分、六次擒抱、play-the-ball、头颈接触。|2026 International Laws: 13 players, 80 minutes, try 4, goal 2, field goal 1, six tackles, play-the-ball, head contact.', '场地图文字提取不清，尺寸为一般知识；历史为一般知识。|The field plan text was unclear, so sizes are general knowledge, as is history.'],
    cmp: [13, 100, 68, false], wiki: ['Rugby league', '联盟式橄榄球'], media: 'rugby league match', ball: oval, hitSound: 'thud', ctrlName: '冲刺距离|Drive', results: ['被擒抱|Tackled short', '达阵|Try', '冲出界|Ran dead'],
    venue: function (K, V) {
      H.outdoor(K, V, { w: 68, l: 118, margin: 3, tex: 'grass', stripes: 10, color: '#458f3d', draw: function (g) { g.box(0, 0, 68, 118, { lw: 0.15 }); for (var z = -50; z <= 50; z += 10) g.line(-34, z, 34, z, z % 50 === 0 ? 0.25 : 0.12); [-40, -30, -20, -10].forEach(function (z) { g.text(String(50 + z), -26, z - 1.6, 3); g.text(String(50 + z), -26, -z + 1.6, 3); }); g.text('50', -26, -1.8, 3); } }, { rows: 6 });
      V.posts({ z: -50, w: 5.5, bar: 3, h: 9, color: '#f8f9fa' }); V.posts({ z: 50, w: 5.5, bar: 3, h: 9 });
      K.label('每10米一条线|A line every 10 m', [12, 0.1, -30], { to: 1 }); K.label('得分线|Try line', [8, 0.1, -50], { from: 2 });
    } },
    { gz: -50, carry: 'hands', keeperZ: 3, passH: 0.5, score0: sc(12, 12),
      captions: ['进攻：持球冲锋，争取每次都向前推进。|Attack: drive forward and gain ground on every carry.', '组织：快速向后传球，寻找空当。|Link up: quick passes back and wide to find a gap.', '终场：分高的一方胜。|Full time: the higher score wins.'],
      results: [{ c: '冲劲不够：得分线前被拦下，算一次擒抱。|Short of the line: that counts as one tackle.', b: '擒抱|Tackle', col: '#e8590c', s: sc(12, 12) }, { c: '冲过得分线触地：达阵！得4分。|Grounded over the line: try! Four points.', b: '达阵！+4|Try! +4', col: '#2f9e44', s: sc(16, 12) }, { c: '冲过死球线，达阵无效。|Past the dead-ball line: no try.', b: '死球|Ball dead', col: '#d9480f', s: sc(12, 12) }],
      finish: tryFinish(), foul: highTackle('犯规示例：擒抱打到头颈部位，判罚。|Foul: the tackle makes contact with the head or neck.', '高位擒抱|High tackle') });

  /* ---------- American football ---------- */
  sport({ id: 'american-football', fam: 'ball', region: 'americas', e: '🏈', n: '美式橄榄球|American football',
    what: '两队轮流进攻，用跑动和向前传球把球推进达阵区。|Teams take turns attacking, running and throwing forward to reach the end zone.',
    how: ['进攻方有4次机会推进10码。|The offence has four downs to gain 10 yards.', '四分卫发动进攻：交球或向前传。|The quarterback hands off or throws forward.', '防守方擒抱持球人或拦截传球。|The defence tackles or intercepts.', '球进达阵区得6分。|Reaching the end zone scores six.', '达阵后追加射门或再冲一次。|Then kick the extra point or go for two.'],
    rules: ['每队场上11人。|Eleven a side.', '四节，每节15分钟。|Four 15-minute quarters.', '每个进攻回合只能有一次向前传球。|Only one forward pass per play.', '传球干扰要罚。|Pass interference is penalised.', '必须戴头盔和护具。|Helmet and pads are required.'],
    score: '达阵6分、追加射门1分（或冲2分）、射门3分、安全分2分。|Touchdown 6, extra point 1 or conversion 2, field goal 3, safety 2.',
    fouls: ['传球干扰。|Pass interference.', '抓面罩。|Grabbing the facemask.', '提前启动。|False start.', '拉人。|Holding.'],
    field: '长120码（约110米，含两个10码达阵区）、宽约48.8米。|120 yards (about 110 m) including two 10-yard end zones, about 48.8 m wide.',
    equip: '橄榄球、头盔、护肩和护垫。|Ball, helmet, shoulder pads and padding.', squad: '进攻组、防守组、特勤组轮换。|Separate offence, defence and special teams.',
    time: '比赛时间60分钟，实际约3小时。|60 minutes of game clock, about 3 hours in all.', hist: '19世纪后期在美国大学里由英式足球和橄榄球演变；Walter Camp 制定了关键规则。|Grew from soccer and rugby at US colleges in the late 1800s; Walter Camp shaped key rules.',
    year: 1880, place: ['纽黑文, 美国|New Haven, USA', 41.31, -72.92], comps: ['超级碗|Super Bowl (NFL)', '大学橄榄球季后赛|College Football Playoff', '国际美式橄榄球世界锦标赛|IFAF World Championship'],
    safety: '有脑震荡风险；儿童常从无擒抱的腰旗橄榄球开始。|Concussion is a real risk; children often start with flag football.', tips: ['接球用手、眼看球进手。|Catch with your hands and watch the ball in.', '传球用脚步和转体发力。|Throw with your feet and hips.', '先学腰旗版。|Try flag football first.'],
    quiz: [['达阵得几分？|A touchdown is worth?', '6分|6', '5分|5', '7分|7', '追加射门另得1分。|The extra point adds one.'], ['进攻有几次机会推进10码？|Downs to gain ten yards?', '4次|4', '3次|3', '6次|6', '成功就再得4次。|Make it and you get four more.'], ['可以向前传球吗？|May you pass forward?', '可以，在争球线后|Yes, from behind the line', '从不可以|Never', '随时随地|Any time', '每回合一次。|Once per play.']],
    calls: [['接球员单脚在界内、另一脚出界（职业赛规则要双脚）。|In the pro game a receiver gets only one foot in bounds.', true, '职业赛需要两脚落在界内（按一般知识）。|The pro game needs two feet in (general knowledge).'], ['防守者在球到之前推开接球员。|A defender shoves the receiver before the ball arrives.', true, '传球干扰。|Pass interference.'], ['四分卫在争球线后向前传给队友。|The quarterback throws forward from behind the line.', false, '合法的向前传球。|A legal forward pass.']],
    body: ['美国职业橄榄球联盟 NFL|National Football League', 'https://operations.nfl.com/rules-officiating/2026-nfl-rulebook', '打开了2026规则目录页：传球干扰的处罚。|Opened the 2026 rulebook contents page: pass-interference penalties.', '场地尺寸、节数、分值和进攻次数为一般知识，目录页没有写数值。|Field size, quarters, point values and downs are general knowledge; the contents page does not give them.'],
    cmp: [11, 110, 48.8, false], wiki: ['American football', '美式橄榄球'], media: 'American football game', ball: { type: 'american', scale: 1.3, trail: 0.1 }, hitSound: 'thud', ctrlName: '传球力量|Throw power', results: ['传短了|Short', '达阵|Touchdown', '传过头|Overthrown'],
    venue: function (K, V) {
      H.outdoor(K, V, { w: 48.8, l: 109.7, margin: 4, tex: 'grass', stripes: 4.57, color: '#3f8a3a', draw: function (g) {
        [-1, 1].forEach(function (s) { g.rect(-24.4, s < 0 ? -54.85 : 45.71, 48.8, 9.14, { fill: s < 0 ? 'rgba(190,40,40,.55)' : 'rgba(30,80,190,.55)' }); });
        g.box(0, 0, 48.7, 109.6, { lw: 0.15 });
        for (var z = -45.72; z <= 45.8; z += 4.572) g.line(-24.4, z, 24.4, z, 0.1);
        for (var z2 = -44.8; z2 < 45; z2 += 0.914) { g.line(-3, z2, -2.4, z2, 0.08); g.line(2.4, z2, 3, z2, 0.08); }
        g.text('END ZONE', 0, -50.3, 4);
      } }, { rows: 7 });
      V.posts({ z: -54.85, w: 5.64, bar: 3.05, h: 13, single: true, color: '#ffd43b' });
      K.label('达阵区|End zone', [10, 0.1, -50]);
    } },
    { gz: -45.7, carry: 'hands', keeperZ: 0, passH: 0.8, passAct: 'push', kit: { helmet: '#e8e8e8', long: false }, score0: sc(14, 17),
      captions: ['开球：中锋把球交给四分卫，接球手向前冲。|Snap: the centre gets the ball to the quarterback and receivers run.', '组织：短传和交接，向达阵区推进。|Work it: short passes and hand-offs move towards the end zone.', '终场：比分高者胜。|Final: the higher score wins.'],
      results: [{ c: '力量太小：球落地，传球不成功。|Too soft: the pass falls short, incomplete.', b: '传球不成功|Incomplete', col: '#e8590c', s: sc(14, 17) }, { c: '弧线刚好：达阵区内接球，达阵得6分！|On target: caught in the end zone. Touchdown!', b: '达阵！+6|Touchdown! +6', col: '#2f9e44', s: sc(20, 17) }, { c: '力量太大：球飞过接球手出界。|Too hard: over the receiver and out.', b: '传过头|Overthrown', col: '#d9480f', s: sc(14, 17) }],
      finish: function (v, st, at, bp) {
        var end = [[2.0, bp(-1.2, 4)], [2.15, 'm:hands'], [2.5, bp(-5.4, -9.5)]][v - 1];
        st.shot = 0.3;
        st.ball = [[0.9, 'a:hands'], [end[0], end[1], { h: v === 2 ? 3.6 : 3 }]];
        st.who = { m: [[2.1, at(-4.2, -2.6)]], y: [[2.2, at(-2.2, -1.5)]], a: [[0.4, at(2.6, 12), { face: at(-4.2, -2.6) }]], x: [[1.4, at(2.2, 11)]] };
        st.act = [[0.9, 'a', 'throw'], [2.15, 'm', v === 2 ? 'catch' : 'hop', { touch: v === 2 }], [3.0, 'u', v === 2 ? 'armsOut' : 'point', { touch: false }]].concat(v === 2 ? [[3.6, 's', 'cheer']] : []);
        st.cam = { at: [-1.5, 1.6, at(0, 4)[1]], az: 48, el: 16, dist: 22 };
      },
      foul: function (at, bp) {
        return { d: 4.4, c: '犯规示例：球到之前防守者推开接球员，判传球干扰。|Foul: the defender shoves the receiver before the ball arrives. Pass interference.', shot: 0.32,
          ball: [[0.01, 'a:hands'], [0.6, 'a:hands'], [2.6, bp(-3, 1), { h: 3 }]], who: { m: [[0.01, at(-4, 8)], [1.5, at(-3.4, 3)]], y: [[0.01, at(-2.6, 6)], [1.4, at(-3, 3.6), { face: 'm' }]], a: [[0.01, at(2.6, 13)]] },
          act: [[0.6, 'a', 'throw'], [1.45, 'y', 'punch', { touch: false }], [1.7, 'm', 'fall', { touch: false }], [2.6, 'u', 'armUp', { touch: false }]],
          ring: [[1.4, at(-3.2, 3.3), '#ff3b30', 0.8]], banner: [[1.9, '传球干扰|Pass interference', '#d6336c']], snd: [[1.9, 'whistle']], cam: { at: [-3.2, 1.2, at(0, 4)[1]], az: 75, el: 9, dist: 8 } };
      } });

  /* ---------- Australian football & Gaelic games ---------- */
  function kickFinish(o) {
    return function (v, st, at, bp) {
      var t = o.targets[v - 1];
      st.shot = o.shot || 0.24;
      st.ball = [[0.9, o.from || 'a:hands'], [0.9 + t[0], [t[1], t[2], at(0, 0)[1] + t[3]], { h: t[4] }]];
      if (t[5]) st.ball.push([0.9 + t[0] + 0.8, [t[5][0], t[5][1], at(0, 0)[1] + t[5][2]], { h: 0.3 }]);
      st.who = { a: [[0.3, at(2.6, o.dist || 12), { face: [0, at(0, 0)[1]] }]], x: [[1.0, at(1.8, (o.dist || 12) - 2), { face: 'a' }]], k: [[1.6, at(v === 1 ? t[1] * 0.8 : -0.6, o.keeperZ || 0.9)]] };
      st.act = [[0.9, 'a', o.act || 'kick', o.actOpt], [1.0 + t[0] * 0.7, 'k', v === 1 ? (o.save || 'catch') : 'hop', { touch: v === 1 }], [2.8, 'u', v === 2 ? 'armsOut' : 'point', { touch: false }]].concat(v === 2 ? [[3.6, 'm', 'cheer'], [3.7, 's', 'cheer']] : []);
      st.cam = { at: [0.8, 1.8, at(0, 4)[1]], az: 22, el: 12, dist: 15 };
    };
  }
  function pushFoul(cap, ban, act) {
    return function (at, bp) {
      return { d: 4.4, c: cap, shot: 0.34, ball: [[0.01, 'm:hands'], [1.5, 'm:hands'], [2.4, bp(-3.6, 9), { h: 0.4 }]],
        who: { m: [[0.01, at(-4, 12)], [1.2, at(-3.6, 10)]], y: [[0.01, at(-4.6, 13.6)], [1.4, at(-3.9, 10.8), { face: 'm' }]] },
        act: [[1.45, 'y', act || 'thrust', { touch: false }], [1.7, 'm', 'fall', { touch: false }], [2.6, 'u', 'armUp', { touch: false }]],
        ring: [[1.4, at(-3.7, 10.4), '#ff3b30', 0.7]], banner: [[1.9, ban, '#d6336c']], snd: [[1.9, 'whistle']], cam: { at: [-3.7, 1, at(0, 10)[1]], az: 85, el: 8, dist: 8 } };
    };
  }

  sport({ id: 'aussie-rules', fam: 'ball', region: 'oceania', e: '🏉', n: '澳式橄榄球|Australian rules football',
    what: '在大椭圆形场地上踢、拳传球，射进对方门柱之间。|Kick and handball on a huge oval, scoring between tall posts.',
    how: ['中场裁判把球弹起开球。|The umpire bounces the ball to start.', '用脚踢或用拳击球传给队友。|Move it by kicking or punching (handball).', '带球跑时要定时拍地。|Bounce or touch the ball on the ground when running.', '接住15米以上的踢球可获“mark”自由球。|Catch a kick of 15 m or more to earn a mark.', '球从两根高柱间踢过得6分。|Kick through the tall posts for six.'],
    rules: ['每队场上最多18人。|Up to 18 a side on the field.', '四节，每节20分钟有效时间。|Four quarters of 20 minutes playing time.', '进球6分，behind 1分。|Goal 6, behind 1.', '擒抱要在肩以下、膝以上。|Tackle below the shoulders and above the knees.', '不能推对手后背。|No push in the back.'],
    score: '两高柱间踢过6分；高柱和矮柱间1分。|Between the goal posts 6; between goal and behind posts 1.',
    fouls: ['推背。|Push in the back.', '高位擒抱。|High tackle.', '持球不放（holding the ball）。|Holding the ball.', '扔球而不是拳击。|Throwing instead of handballing.'],
    field: '椭圆形场地长135–185米、宽110–155米。|Oval 135–185 m long and 110–155 m wide.', equip: '椭圆球、无袖球衣、钉鞋、护齿。|Oval ball, sleeveless jumper, boots, mouthguard.',
    squad: '后卫、中场、前锋与 ruckman。|Backs, midfielders, forwards and ruckmen.', time: '4节×20分钟，加上停表时间。|Four 20-minute quarters plus time-on.',
    hist: '1858年起在墨尔本兴起，1859年订立首套规则。|Played in Melbourne from 1858, with the first rules written in 1859.', year: 1859, place: ['墨尔本, 澳大利亚|Melbourne, Australia', -37.81, 144.96],
    comps: ['AFL 联赛与总决赛|AFL season and Grand Final', 'AFLW 女子联赛|AFLW'], safety: '注意正确擒抱和护头。|Tackle safely and protect the head.', tips: ['踢球时球从手中平稳放下。|Drop the ball smoothly onto your foot.', '双眼盯球接 mark。|Watch the ball to take a mark.', '多跑位。|Keep running to get free.'],
    quiz: [['进一球几分？|A goal is worth?', '6分|6', '3分|3', '1分|1', '偏过矮柱间是1分。|A behind is one.'], ['mark 要求踢多远？|Minimum kick for a mark?', '15米|15 m', '5米|5 m', '50米|50 m', '接住前球不能落地。|The ball must not touch the ground.'], ['场地是什么形状？|What shape is the field?', '椭圆形|Oval', '长方形|Rectangle', '圆形|Circle', '而且很大。|And very big.']],
    calls: [['从背后用手推正在接球的人。|A player pushes a marking opponent in the back.', true, '推背犯规。|Push in the back.'], ['用拳头把球从另一只手上击出。|A player punches the ball off the other hand.', false, '这是合法的 handball。|That is a legal handball.'], ['擒抱手臂高过肩。|A tackle goes above the shoulders.', true, '高位接触。|High contact.']],
    body: ['澳大利亚足球联盟 AFL|Australian Football League', 'https://resources.afl.com.au/afl/document/2026/02/13/8676d880-481a-4211-a479-305f138ce8b6/Laws-of-Australian-Football-Final-13-February-2026-.pdf', '2026规则：场地尺寸、人数、节长、6分与1分、mark 15米、持球、推背、高位擒抱。|2026 Laws: field size, players, quarters, 6 and 1 points, 15 m mark, holding the ball, push in the back, high tackle.', 'AFL 已公布2027年的规则更新，本应用未收录；历史为一般知识。|The AFL has announced 2027 updates that are not included here; history is general knowledge.'],
    cmp: [18, 165, 135, false], wiki: ['Australian rules football', '澳式足球'], media: 'Australian rules football match', ball: oval, hitSound: 'kick', ctrlName: '踢球力量|Kick power', results: ['被接住|Marked', '进球6分|Goal', '偏出1分|Behind'],
    venue: function (K, V) {
      H.outdoor(K, V, { w: 134, l: 164, margin: 3, tex: 'grass', stripes: 12, ppm: 12, marginColor: '#57913f', draw: function (g) {
        var pts = []; for (var i = 0; i <= 80; i++) { var a = i / 80 * Math.PI * 2; pts.push([Math.cos(a) * 66, Math.sin(a) * 80]); }
        g.poly(pts, { lw: 0.4 }); g.box(0, 0, 50, 50, { lw: 0.3 }); g.circle(0, 0, 5, { lw: 0.3 }); g.circle(0, 0, 1.5, { lw: 0.3 });
        [-1, 1].forEach(function (s) { g.arc(0, s * 80, 50, s < 0 ? 0.3 : Math.PI + 0.3, s < 0 ? Math.PI - 0.3 : Math.PI * 2 - 0.3, { lw: 0.3 }); g.rect(-3.2, s < 0 ? -80 : 71, 6.4, 9, { lw: 0.3 }); });
      } }, { sides: '' });
      [-80, 80].forEach(function (z) { [-3.2, 3.2].forEach(function (x) { K.cyl(0.09, 0.11, 10, K.m.gloss('#ffffff'), [x, 5, z]); K.cyl(0.14, 0.14, 1.6, K.m.matte('#e03131'), [x, 0.8, z]); }); [-9.6, 9.6].forEach(function (x) { K.cyl(0.08, 0.1, 6, K.m.gloss('#ffffff'), [x, 3, z]); }); });
      V.stands({ w: 150, l: 176, rows: 6, sides: 'n', step: 1.2, rise: 0.8 });
      K.label('高柱间 6分|Goal: 6 points', [0, 7, -80]); K.label('矮柱间 1分|Behind: 1 point', [7, 4, -80]);
    } },
    { gz: -80, carry: 'hands', keeperZ: 1.2, passH: 1.6, passAct: 'push', score0: sc(58, 55),
      captions: ['开球后快速推进：拳传给跑动的队友。|From the stoppage, move it fast: handball to a running team-mate.', '寻找进攻点：传切后把球给射手。|Find the forward: pass, run and feed the shooter.', '终场哨响，分高者胜。|Full time: the higher score wins.'],
      results: [{ c: '力量太小：后卫在门前接住。|Too soft: the defender marks it in front of goal.', b: '防守接住|Defender’s mark', col: '#e8590c', s: sc(58, 55) }, { c: '正中高柱之间：进球得6分！|Straight through the big posts: a goal, six points!', b: '进球！+6|Goal! +6', col: '#2f9e44', s: sc(64, 55) }, { c: '偏了一点，从高柱和矮柱间飞过：1分。|Slightly off, between goal and behind posts: one point.', b: 'Behind +1|Behind +1', col: '#d9480f', s: sc(59, 55) }],
      finish: kickFinish({ keeperZ: 1.4, dist: 16, targets: [[0.9, -0.2, 1.9, 1.5, 1.6], [1.5, 0.2, 3.4, -3, 4.5], [1.5, 6.4, 3.0, -3, 4]] }),
      foul: pushFoul('犯规示例：从背后推人，判对方自由球。|Foul: a push in the back gives a free kick.', '推背：自由球|Push in the back') });

  function gaa(g) {
    g.box(0, 0, 84.9, 139.9, { lw: 0.15 });
    [-57, -50, -25, 0, 25, 50, 57].forEach(function (z) { g.line(-42.5, z, 42.5, z, Math.abs(z) === 57 ? 0.1 : 0.14); });
    [-1, 1].forEach(function (s) {
      g.rect(-7, s < 0 ? -70 : 65.5, 14, 4.5, { lw: 0.14 }); g.rect(-9.5, s < 0 ? -70 : 57, 19, 13, { lw: 0.14 });
      g.arc(0, s * 50, 13, s < 0 ? 0 : Math.PI, s < 0 ? Math.PI : Math.PI * 2, { lw: 0.14 });
    });
  }
  function gaaGoals(K, V) {
    [-70, 70].forEach(function (z) { V.goal({ w: 6.5, h: 2.5, d: 1.8, z: z, r: 0.08 }); [-3.25, 3.25].forEach(function (x) { K.cyl(0.07, 0.07, 4.8, K.m.gloss('#ffffff'), [x, 4.9, z]); }); });
    K.label('横杆下进网 3分|Under the bar: 3', [0, 1.3, -70]); K.label('横杆上方 1分|Over the bar: 1', [0, 4.6, -70]);
  }

  sport({ id: 'gaelic-football', fam: 'ball', region: 'europe', e: '🏐', n: '盖尔式足球|Gaelic football',
    what: '爱尔兰传统足球：手脚并用，球门上下都能得分。|Ireland’s football: use hands and feet, score under or over the crossbar.',
    how: ['裁判抛球开赛。|The referee throws the ball in.', '手持球最多走四步。|Carry for at most four steps.', '可拍地或脚尖挑回手中继续带。|Bounce or toe-tap to keep running.', '用拳或张开手击球传球。|Pass by fist or open hand, or kick.', '踢过横杆1分，踢进球网3分。|Over the bar is a point, into the net a goal.'],
    rules: ['每队15人。|Fifteen a side.', '两个30或35分钟半场。|Two halves of 30 or 35 minutes.', '持球最多四步。|No more than four steps in possession.', '40米弧顶罚球进可得2分。|A free from the apex of the 40 m arc can score two.', '手传要有明确击球动作。|A hand pass needs a clear striking action.'],
    score: '进网3分，过横杆1分，弧外罚球规定情况下2分。|Goal 3, point 1, and 2 for certain long frees.',
    fouls: ['持球超过四步。|Over-carrying.', '扔球传给队友。|Throwing the ball.', '推、绊或高位拉人。|Pushing, tripping or high holding.', '从地上直接捡球。|Picking the ball straight off the ground.'],
    field: '场地长130–145米、宽80–90米；门柱宽6.5米、横杆高2.5米。|Pitch 130–145 × 80–90 m; posts 6.5 m apart, crossbar 2.5 m.', equip: '圆球、钉鞋、护齿。|Round ball, boots, mouthguard.',
    squad: '门将、后卫、中场、前锋共15人。|Goalkeeper, backs, midfield and forwards.', time: '60或70分钟。|60 or 70 minutes.', hist: '爱尔兰古老的球戏；1884年成立的 GAA 订立现代规则。|An old Irish game; the GAA, founded in 1884, set the modern rules.',
    year: 1884, place: ['瑟勒斯, 爱尔兰|Thurles, Ireland', 52.68, -7.8], comps: ['全爱尔兰冠军赛（Sam Maguire 杯）|All-Ireland Championship', '全国联赛|National Football League'], safety: '戴护齿，练好落地。|Wear a mouthguard and learn to fall safely.', tips: ['练左右脚。|Practise both feet.', '接球护在胸前。|Protect the ball at your chest.', '远射瞄过横杆。|From distance, aim over the bar.'],
    quiz: [['进网得几分？|A goal is worth?', '3分|3', '6分|6', '1分|1', '过横杆是1分。|Over the bar is one.'], ['持球最多几步？|Steps allowed with the ball?', '4步|4', '2步|2', '不限|No limit', '要拍地或脚尖挑球。|Then bounce or toe-tap.'], ['横杆多高？|Crossbar height?', '2.5米|2.5 m', '2.44米|2.44 m', '3米|3 m', '门柱宽6.5米。|Posts are 6.5 m apart.']],
    calls: [['球员持球走了六步没有拍地或脚尖挑球。|A player takes six steps without a bounce or solo.', true, '超步。|Over-carrying.'], ['球从横杆上方两柱之间飞过。|The ball flies over the bar between the posts.', false, '有效，得1分。|A valid point.'], ['把球像扔篮球一样抛给队友。|The ball is thrown like a basketball pass.', true, '必须用击球动作。|It must be struck.']],
    body: ['盖尔运动协会 GAA|Gaelic Athletic Association', 'https://www.gaa.ie/api/images/image/upload/t_q-best/prd/v7cjvfyfh6kdadozonrx.pdf', 'GAA 官方指南第二部分：场地、球门、15人、时长、3分1分2分、四步、手传。|GAA Official Guide Part 2: pitch, goals, 15 players, match length, 3/1/2 points, four steps, hand pass.', '历史为一般知识；文件末段未读。|History is general knowledge; the end of the file was not read.'],
    cmp: [15, 140, 85, false], wiki: ['Gaelic football', '盖尔式足球'], media: 'Gaelic football match', ball: { type: 'gaelic', trail: 0.11, scale: 1.2 }, hitSound: 'kick', ctrlName: '射门力量|Shot power', results: ['被扑|Saved', '过梁得分|Point over', '偏出|Wide'],
    venue: function (K, V) { H.outdoor(K, V, { w: 85, l: 140, margin: 3, tex: 'grass', stripes: 9, ppm: 14, draw: gaa }, { rows: 6 }); gaaGoals(K, V); } },
    { gz: -70, carry: 'hands', keeperZ: 0.8, passH: 1.0, passAct: 'push', score0: sc(9, 9),
      captions: ['带球推进：最多四步就要拍地或脚尖挑球。|Run it up: bounce or toe-tap within four steps.', '拳传配合，找到射门空当。|Fist-pass it around to open a shooting chance.', '终场：总分高者胜。|Full time: the bigger total wins.'],
      results: [{ c: '力量太小：门将接住。|Too soft: the keeper catches it.', b: '被门将接住|Saved', col: '#e8590c', s: sc(9, 9) }, { c: '高高飞过横杆两柱之间：得1分！|High over the bar between the posts: a point!', b: '得分 +1|Point +1', col: '#2f9e44', s: sc(10, 9) }, { c: '偏出门柱：不得分。|Wide of the posts: no score.', b: '偏出|Wide', col: '#d9480f', s: sc(9, 9) }],
      finish: kickFinish({ targets: [[0.8, -0.6, 1.5, 1, 1.0], [1.3, 0.2, 4.0, -0.5, 2.8], [1.3, 6.5, 3.2, -1.5, 2.6]] }),
      foul: pushFoul('犯规示例：从侧后推倒持球人，判任意球。|Foul: a push knocks over the carrier. Free to the other side.', '推人犯规|Pushing foul') });

  sport({ id: 'hurling', fam: 'ball', region: 'europe', e: '🏑', n: '爱尔兰式曲棍球（板棍球）|Hurling',
    what: '用宽头木棍击打小球的爱尔兰传统运动，速度极快。|Ireland’s very fast stick-and-ball game with a broad-bladed hurley.',
    how: ['裁判抛球开赛。|The referee throws the ball in.', '用球棍挑起或击打小球。|Lift and strike the ball with the hurley.', '手持球最多走四步。|Hold it for no more than four steps.', '可把球放在棍头带着跑。|Balance it on the blade and run.', '打过横杆1分，进球网3分。|Over the bar one point, into the net three.'],
    rules: ['每队15人。|Fifteen a side.', '两个30或35分钟半场。|Two halves of 30 or 35 minutes.', '手持球最多四步。|Four steps at most in hand.', '从棍上接到手中最多两次。|Catch off the hurley only twice.', '必须戴头盔面罩（按一般知识）。|Helmets with face guards are worn (general knowledge).'],
    score: '进网3分，过横杆1分。|Goal 3, point 1.',
    fouls: ['持球超过四步。|Over-carrying.', '扔球。|Throwing the ball.', '用棍打到对手。|Striking an opponent with the hurley.', '从地上用手直接捡球。|Picking the ball up by hand off the ground.'],
    field: '与盖尔足球同场：长130–145米、宽80–90米。|Same pitch as Gaelic football: 130–145 × 80–90 m.', equip: '球棍 hurley、皮球 sliotar、头盔。|Hurley, sliotar ball, helmet.',
    squad: '15人。|Fifteen players.', time: '60或70分钟。|60 or 70 minutes.', hist: '爱尔兰最古老的运动之一，有两千多年传说；现代规则由 GAA 订立。|One of Ireland’s oldest games, with stories going back over 2,000 years; the GAA set modern rules.',
    year: 1884, place: ['基尔肯尼, 爱尔兰|Kilkenny, Ireland', 52.65, -7.25], comps: ['全爱尔兰板棍球冠军赛|All-Ireland Hurling Championship', '全国联赛|National Hurling League'], safety: '必须戴头盔，挥棍前看周围。|Always wear a helmet and look before you swing.', tips: ['两手握棍，惯用手在上。|Grip with your stronger hand on top.', '眼睛一直看球。|Keep your eyes on the ball.', '先练颠球。|Practise tapping the ball on the blade.'],
    quiz: [['球棍叫什么？|What is the stick called?', 'hurley|A hurley', 'crosse|A crosse', 'mallet|A mallet', '球叫 sliotar。|The ball is a sliotar.'], ['过横杆得几分？|Over the bar scores?', '1分|1', '2分|2', '3分|3', '进网3分。|Into the net is 3.'], ['手里拿球最多走几步？|Steps with the ball in hand?', '4步|4', '6步|6', '不限|No limit', '之后放到棍上。|Then put it on the hurley.']],
    calls: [['球员把球放在棍头上跑很远。|A player runs a long way balancing the ball on the hurley.', false, '这是允许的 solo。|A legal solo run.'], ['球棍打到对手手臂。|A hurley strikes an opponent’s arm.', true, '危险用棍。|Dangerous use of the stick.'], ['用手把球扔给队友。|A player throws the ball to a team-mate.', true, '要用手掌击打。|It must be struck with the hand.']],
    body: ['盖尔运动协会 GAA|Gaelic Athletic Association', 'https://www.gaa.ie/api/images/image/upload/t_q-best/prd/v7cjvfyfh6kdadozonrx.pdf', 'GAA 官方指南：场地、球门、15人、时长、3分与1分、四步、接球两次。|GAA Official Guide: pitch, goals, 15 players, length, 3 and 1 points, four steps, two catches.', '头盔规定、历史为一般知识。|Helmet rule and history are general knowledge.'],
    cmp: [15, 140, 85, false], wiki: ['Hurling', '爱尔兰式曲棍球'], media: 'hurling match', ball: { type: 'ball', r: 0.05, color: '#f8f9fa', trail: 0.06, scale: 1.4 }, hitSound: 'clack', ctrlName: '击球力量|Strike power', results: ['被扑|Saved', '过梁得分|Point over', '偏出|Wide'],
    venue: function (K, V) { H.outdoor(K, V, { w: 85, l: 140, margin: 3, tex: 'grass', stripes: 9, ppm: 14, color: '#479441', draw: gaa }, { rows: 6 }); gaaGoals(K, V); } },
    { gz: -70, carry: 'hands', keeperZ: 0.8, passH: 2.2, passAct: 'batSwing', kit: { eq: 'hurley', helmet: '#f1f3f5' }, score0: sc(12, 13),
      captions: ['抢到球：用棍挑起，带着往前冲。|Win it: lift the ball with the hurley and drive forward.', '长传配合：把球打给空位队友。|Hit long passes to a free team-mate.', '终场：总分高者胜。|Full time: the bigger total wins.'],
      results: [{ c: '力量太小：门将挡下。|Too soft: the keeper blocks it.', b: '被门将挡下|Saved', col: '#e8590c', s: sc(12, 13) }, { c: '小球飞过横杆两柱之间：得1分！|The ball flies over the bar: a point!', b: '得分 +1|Point +1', col: '#2f9e44', s: sc(13, 13) }, { c: '偏出门柱：不得分。|Wide: no score.', b: '偏出|Wide', col: '#d9480f', s: sc(12, 13) }],
      finish: kickFinish({ act: 'batSwing', save: 'push', targets: [[0.7, -0.6, 1.3, 1, 0.6], [1.2, 0.3, 4.3, -0.5, 2.6], [1.2, 6.8, 3.4, -1.5, 2.4]] }),
      foul: pushFoul('犯规示例：挥棍打到对手手臂，判任意球。|Foul: the hurley catches an opponent’s arm. Free puck.', '危险用棍|Dangerous stick', 'stick') });

  /* ---------- stick games with a goal cage ---------- */
  function goalFinish(o) {
    return function (v, st, at, bp) {
      var y = o.ballH || 0.06, gz = at(0, 0)[1];
      var ends = [[[1.55, [0.5 * o.w / 3, y + 0.1, gz + 1.0]], [2.3, [1.8, y, gz + 3], { h: 0.2 }]], [[1.62, [-o.w * 0.32, o.netY, gz - 0.55], { h: o.arc || 0 }], [2.1, [-o.w * 0.34, y, gz - 0.7], { ease: 'in' }]], [[1.75, [o.w * 1.1, o.netY + 0.4, gz - 1.5], { h: o.arc || 0 }], [2.5, [o.w * 1.3, y, gz - 3]]]][v - 1];
      st.shot = 0.2;
      st.ball = [[0.9, o.air ? 'a:hands' : bp(2.4, o.dist)]].concat(ends);
      st.who = { a: [[0.4, at(2.4 + 0.3, o.dist + 0.6), { face: [0, gz] }]], x: [[1.0, at(1.4, o.dist - 1.6), { face: 'a' }]], k: [[1.4, at(v === 1 ? 0.5 * o.w / 3 : -0.2, o.keeperZ)]] };
      st.act = [[0.9, 'a', o.act, o.actOpt], [1.5, 'k', o.save || 'dive', { touch: v === 1, reachMove: 0.8, left: v === 2 }], [2.8, 'u', v === 2 ? 'point' : 'armOut', { touch: false }]].concat(v === 2 ? [[3.4, 'm', 'cheer'], [3.5, 's', 'cheer']] : []);
      st.cam = { at: [0.6, 0.9, at(0, o.dist * 0.5)[1]], az: 30, el: 15, dist: o.camD || 12 };
    };
  }

  sport({ id: 'field-hockey', fam: 'ball', region: 'europe', e: '🏑', n: '曲棍球（草地）|Field hockey',
    what: '11人用弯头球棍推击小硬球进门，只能在射门圈内射门得分。|Eleven a side drive a hard ball with hooked sticks; goals must come from inside the circle.',
    how: ['中圈开球。|A centre pass starts play.', '只能用球棍平面控球。|Control the ball with the flat side of the stick only.', '传球、盘带进入射门圈。|Pass and dribble into the circle.', '在圈内射门得分。|Shoot from inside the circle to score.', '圈内防守犯规判短角球。|Defensive fouls in the circle give a penalty corner.'],
    rules: ['每队场上11人。|Eleven a side.', '四节，每节15分钟。|Four 15-minute quarters.', '不能用棍背击球。|No back of the stick.', '场上球员不能用身体停球或运球。|Field players must not play the ball with the body.', '只有圈内射出的球算进球。|A goal counts only if played inside the circle.'],
    score: '每进一球1分。|One point per goal.',
    fouls: ['用棍背。|Using the back of the stick.', '脚停球获利。|Gaining an advantage with a foot.', '挡人、打对方球棍。|Obstruction or hitting sticks.', '危险挑高球。|Dangerous raised ball.'],
    field: '场地91.4×55米；球门宽3.66米、高2.14米。|Pitch 91.4 × 55 m; goal 3.66 m wide, 2.14 m high.', equip: '曲棍球棍、球、护腿板、护齿；门将全套护具。|Stick, ball, shin guards, mouthguard; full keeper kit.',
    squad: '门将、后卫、中场、前锋。|Goalkeeper, defenders, midfielders, forwards.', time: '4×15分钟。|4 × 15 minutes.', hist: '棍球游戏历史悠久；现代规则19世纪在英国俱乐部形成。|Stick games are ancient; modern hockey took shape in English clubs in the 1800s.',
    year: 1875, place: ['伦敦, 英国|London, England', 51.45, -0.3], comps: ['奥运会（1908年起）|Olympic Games (since 1908)', 'FIH 世界杯|FIH Hockey World Cup', '苏丹阿兹兰沙杯（马来西亚）|Sultan Azlan Shah Cup (Malaysia)'], safety: '戴护腿板和护齿；挥棍不过肩时看清周围。|Wear shin guards and a mouthguard; check around before swinging.', tips: ['身体放低。|Stay low.', '左手控棍方向，右手支撑。|Left hand turns the stick, right hand guides.', '传球后马上跑位。|Pass and move.'],
    quiz: [['进球必须从哪里射出？|A goal must be played from?', '射门圈内|Inside the circle', '任何地方|Anywhere', '中线后|Behind half-way', '圈外打进不算。|From outside it does not count.'], ['球门多宽？|Goal width?', '3.66米|3.66 m', '7.32米|7.32 m', '1.8米|1.8 m', '高2.14米。|2.14 m high.'], ['可以用棍背吗？|May you use the back of the stick?', '不可以|No', '可以|Yes', '门将可以用|Only shooters', '只能用平面。|Flat side only.']],
    calls: [['前锋在圈外大力击球，直接进门。|A shot from outside the circle goes straight in.', true, '进球无效。|No goal.'], ['后卫用脚停住球获得优势。|A defender stops the ball with a foot and gains an advantage.', true, '身体触球犯规。|Body play is an offence.'], ['球在圈内被前锋用棍挡进门。|An attacker deflects the ball in from inside the circle.', false, '有效进球。|A good goal.']],
    body: ['国际曲棍球联合会 FIH|International Hockey Federation', 'https://www.fih.hockey/static-assets/pdf/fih-Rules-of-hockey-2026-final.pdf', '2026年3月起规则：场地、球门、11人、4×15分钟、圈内射门、棍背、身体触球、短角球。|Rules from 1 March 2026: pitch, goal, 11 players, 4 × 15 minutes, circle, back of stick, body play, penalty corner.', '历史和赛事为一般知识。|History and competitions are general knowledge.'],
    cmp: [11, 91.4, 55, true], wiki: ['Field hockey', '曲棍球'], media: 'field hockey match', ball: { type: 'hockey', scale: 2.2, trail: 0.05 }, hitSound: 'clack', ctrlName: '射门力量|Shot power', results: ['被扑|Saved', '进球|Goal', '偏出|Wide'],
    venue: function (K, V) {
      H.outdoor(K, V, { w: 55, l: 91.4, margin: 4, tex: 'court', color: '#1f6fb5', marginColor: '#2e7d4f', draw: function (g) {
        g.box(0, 0, 54.9, 91.3, { lw: 0.12 }); g.line(-27.5, 0, 27.5, 0, 0.12); [-22.8, 22.8].forEach(function (z) { g.line(-27.5, z, 27.5, z, 0.12); });
        [-1, 1].forEach(function (s) { var gz = s * 45.7; g.line(-1.83, gz - s * 14.63, 1.83, gz - s * 14.63, 0.12);
          g.arc(-1.83, gz, 14.63, s < 0 ? Math.PI / 2 : Math.PI, s < 0 ? Math.PI : Math.PI * 1.5, { lw: 0.12 }); g.arc(1.83, gz, 14.63, s < 0 ? 0 : Math.PI * 1.5, s < 0 ? Math.PI / 2 : Math.PI * 2, { lw: 0.12 }); g.spot(0, gz - s * 6.4, 0.2); });
      } }, { rows: 5 });
      V.goal({ w: 3.66, h: 2.14, d: 1.2, z: -45.7 }); V.goal({ w: 3.66, h: 2.14, d: 1.2, z: 45.7 });
      K.label('射门圈 14.63 米|Shooting circle 14.63 m', [12, 0.1, -38]); K.label('球门 3.66×2.14 米|Goal 3.66 × 2.14 m', [0, 2.5, -45.7]);
    } },
    { gz: -45.7, carry: 'ground', keeperZ: 0.8, passAct: 'stick', kit: { eq: { type: 'hockey', dir: [0, -1, 0.55] }, reach: 0.9 }, keeper: { eq: { type: 'hockey', dir: [0, -1, 0.55] }, helmet: '#111827', gloves: '#ffd43b', gloveR: 0.12 }, score0: sc(1, 1),
      captions: ['盘带推进：只用球棍平面控球。|Dribble forward using only the flat of the stick.', '传切进圈：两人配合进入射门圈。|Combine to get into the shooting circle.', '终场：进球多的一方胜。|Full time: most goals wins.'],
      results: [{ c: '力量太小：门将用护具挡出。|Too soft: the keeper kicks it away.', b: '被扑出|Saved', col: '#e8590c', s: sc(1, 1) }, { c: '圈内劲射网窝：进球！|A firm strike from inside the circle: goal!', b: '进球！|Goal!', col: '#2f9e44', s: sc(2, 1) }, { c: '太用力偏出门柱。|Too hard and wide of the post.', b: '偏出|Wide', col: '#d9480f', s: sc(1, 1) }],
      finish: goalFinish({ w: 3.66, netY: 0.35, dist: 11, keeperZ: 0.9, act: 'stick' }),
      foul: function (at, bp) { return { d: 4.4, c: '犯规示例：防守者用脚挡球，判对方任意球或短角球。|Foul: a defender stops the ball with a foot.', shot: 0.34,
        ball: [[0.01, bp(-3, 13)], [0.8, bp(-3, 13)], [1.5, bp(-2.6, 8.4)], [2.4, bp(-2.4, 9.4)]], who: { m: [[0.01, at(-3.4, 13.6)]], y: [[0.01, at(-2.8, 8)]] },
        act: [[0.8, 'm', 'stick'], [1.5, 'y', 'pass', { snd: 'thud' }], [2.6, 'u', 'armUp', { touch: false }]], ring: [[1.45, at(-2.6, 8.4), '#ff3b30', 0.45]], banner: [[1.9, '脚触球犯规|Foot foul', '#d6336c']], snd: [[1.9, 'whistle']], cam: { at: [-2.7, 0.7, at(0, 9)[1]], az: 70, el: 12, dist: 6.5 } }; } });

  sport({ id: 'lacrosse', fam: 'ball', region: 'americas', e: '🥍', n: '长曲棍球（棍网球）|Lacrosse',
    what: '用带网兜的球棍接、带、掷小球射门。|Players catch, carry and fling a ball with netted sticks.',
    how: ['中场争球开赛。|A face-off starts play.', '用网兜接球和带球跑。|Catch and carry in the stick pocket.', '甩棍传球给队友。|Flick passes to team-mates.', '进攻球员不能进球门禁区。|Attackers may not enter the goal crease.', '球进球门得1分。|A ball in the goal scores one.'],
    rules: ['男子场地赛每队10人。|Ten a side in men’s field lacrosse.', '四节，每节15分钟。|Four 15-minute quarters.', '球门1.83×1.83米，禁区半径3米。|Goal 1.83 × 1.83 m, crease radius 3 m.', '有越位规定。|Offside rules apply.', '危险打棍要罚。|Dangerous stick checks are fouls.'],
    score: '进一球1分。|One point per goal.', fouls: ['劈打身体（slashing）。|Slashing.', '进入球门禁区。|Crease violation.', '越位。|Offside.', '推背。|Pushing from behind.'],
    field: '长91.4–100米、宽50–60米。|91.4–100 m long, 50–60 m wide.', equip: '网棍、橡胶球、头盔、手套和护具（男子）。|Netted stick, rubber ball, helmet, gloves and pads (men’s).',
    squad: '门将1、后卫3、中场3、前锋3。|1 goalkeeper, 3 defenders, 3 midfielders, 3 attackers.', time: '4×15分钟。|4 × 15 minutes.', hist: '源自北美原住民的传统球戏，19世纪在加拿大订立现代规则。|From Indigenous North American games; modern rules were written in Canada in the 1800s.',
    year: 1867, place: ['蒙特利尔, 加拿大|Montreal, Canada', 45.5, -73.57], comps: ['世界长曲棍球锦标赛|World Lacrosse Championships', '2028洛杉矶奥运会（六人制）|LA 2028 Olympics (sixes)'], safety: '戴好护具，打棍只能针对对方球棍和手套。|Wear protection; check only the stick and gloves.', tips: ['接球时网兜轻轻后收。|Give with the stick as you catch.', '两手分开握棍。|Keep your hands apart on the stick.', '练左右手。|Practise both hands.'],
    quiz: [['球门多大？|Goal size?', '1.83×1.83米|1.83 × 1.83 m', '7.32×2.44米|7.32 × 2.44 m', '3×2米|3 × 2 m', '是个正方形。|It is square.'], ['男子场地赛每队几人？|Men’s field lacrosse players a side?', '10人|10', '11人|11', '6人|6', '六人制是另一种。|Sixes is another format.'], ['进攻球员能进禁区吗？|May attackers enter the crease?', '不能|No', '能|Yes', '只能射门时|Only to shoot', '进球也会无效。|The goal would not count.']],
    calls: [['前锋踩进禁区后把球打进。|An attacker steps into the crease and scores.', true, '进球无效。|No goal.'], ['防守者用棍轻敲对方球棍想打掉球。|A defender taps the opponent’s stick to dislodge the ball.', false, '合法的打棍。|A legal stick check.'], ['挥棍劈打对手头部。|A stick swings at an opponent’s head.', true, '劈打犯规。|Slashing.']],
    body: ['世界长曲棍球联合会 World Lacrosse|World Lacrosse', 'https://worldlacrosse.sport/wp-content/uploads/2025/01/WL_Mens-Rules_25-27.pdf', '2025–2027男子场地规则：场地、球门、禁区、10人、4×15分钟。|2025–2027 men’s field rules: field, goal, crease, 10 players, 4 × 15 minutes.', '犯规条款正文没有读到；历史与奥运为一般知识。|The foul articles were not read in full; history and Olympic note are general knowledge.'],
    cmp: [10, 100, 55, true], wiki: ['Lacrosse', '袋棍球'], media: 'lacrosse game', ball: { type: 'lacrosse', scale: 2, trail: 0.05 }, hitSound: 'swish', ctrlName: '射门力量|Shot power', results: ['被扑|Saved', '进球|Goal', '偏出|Wide'],
    venue: function (K, V) {
      H.outdoor(K, V, { w: 55, l: 100, margin: 3, tex: 'grass', stripes: 8, draw: function (g) {
        g.box(0, 0, 54.9, 99.9, { lw: 0.12 }); g.line(-27.5, 0, 27.5, 0, 0.12); [-18, 18].forEach(function (z) { g.line(-27.5, z, 27.5, z, 0.12); }); [-38, 38].forEach(function (z) { g.circle(0, z, 3, { lw: 0.1 }); }); g.rect(-18, -50, 36, 20, { lw: 0.1 }); g.rect(-18, 30, 36, 20, { lw: 0.1 });
      } }, { rows: 5 });
      V.goal({ w: 1.83, h: 1.83, d: 1.3, z: -38, color: '#f76707' }); V.goal({ w: 1.83, h: 1.83, d: 1.3, z: 38, color: '#f76707' });
      K.label('球门禁区 半径3米|Crease, 3 m radius', [3, 0.1, -36]);
    } },
    { gz: -38, carry: 'hands', keeperZ: 0.7, passAct: 'overhead', passH: 1.4, kit: { eq: { type: 'lacrosse', dir: [0, 0.9, 0.3] }, helmet: '#e9ecef', reach: 0.8 }, score0: sc(7, 7),
      captions: ['带球推进：球兜在网里，边跑边护球。|Carry: the ball sits in the pocket as you run and protect it.', '快速传递，拉开防守。|Quick passes pull the defence apart.', '终场：进球多者胜。|Full time: most goals wins.'],
      results: [{ c: '力量太小：门将用网棍挡住。|Too soft: the keeper stops it.', b: '被扑|Saved', col: '#e8590c', s: sc(7, 7) }, { c: '甩射入网：进球！|Whipped into the net: goal!', b: '进球！|Goal!', col: '#2f9e44', s: sc(8, 7) }, { c: '太用力射偏了。|Too hard and wide.', b: '偏出|Wide', col: '#d9480f', s: sc(7, 7) }],
      finish: goalFinish({ w: 1.83, netY: 0.4, dist: 9, keeperZ: 0.7, act: 'overhead', air: true, save: 'push' }),
      foul: pushFoul('犯规示例：用棍劈打对手身体，判犯规。|Foul: a slash across the body.', '劈打犯规|Slashing', 'stick') });

  sport({ id: 'floorball', fam: 'ball', region: 'europe', e: '🏒', n: '软式曲棍球（福乐球）|Floorball',
    what: '室内曲棍球：塑料球棍、空心球，场地围有矮板。|Indoor hockey with light sticks, a hollow ball and a low board round the rink.',
    how: ['中点争球开赛。|A face-off at the centre starts play.', '用球棍传球、盘带。|Pass and dribble with the stick.', '球可以反弹场边矮板。|Bounce the ball off the boards.', '不能高举球棍打球。|Keep the stick blade low.', '球进球门得1分。|A ball in the goal scores one.'],
    rules: ['场上每队最多6人（含门将）。|Up to six a side including the keeper.', '三节，每节20分钟。|Three 20-minute periods.', '场地40×20米带矮板。|A 40 × 20 m rink with boards.', '挥棍前后棍头不能高过腰。|The blade stays below waist height on swings.', '只能肩对肩对抗。|Only shoulder-to-shoulder contact.'],
    score: '每进一球1分。|One point per goal.', fouls: ['高棍。|High stick.', '打、挑对方球棍。|Hitting or lifting sticks.', '推人、撞向围板。|Pushing into the boards.', '高过膝盖处理球。|Playing the ball above knee height.'],
    field: '场地40×20米，最小36×18米。|Rink 40 × 20 m, at least 36 × 18 m.', equip: '轻质球棍、有孔塑料球、运动鞋、护目镜（青少年）。|Light stick, holed plastic ball, indoor shoes, eye guards for juniors.',
    squad: '门将（不用球棍）加5名球员。|A goalkeeper (no stick) and five players.', time: '3×20分钟。|3 × 20 minutes.', hist: '1970年代在瑞典和芬兰发展起来。|Developed in Sweden and Finland in the 1970s.',
    year: 1970, place: ['哥德堡, 瑞典|Gothenburg, Sweden', 57.71, 11.97], comps: ['IFF 世界锦标赛|IFF World Floorball Championships', '世界运动会|The World Games'], safety: '棍头放低；儿童戴护目镜。|Keep sticks low; children wear eye protection.', tips: ['棍头贴地控球。|Keep the blade on the floor.', '利用围板传球。|Use the boards to pass.', '跑位接应。|Keep moving for your team-mate.'],
    quiz: [['每节多长？|How long is a period?', '20分钟|20 minutes', '15分钟|15', '45分钟|45', '共三节。|Three of them.'], ['门将用球棍吗？|Does the goalkeeper use a stick?', '不用|No', '用|Yes', '可选|Optional', '门将用手和身体守门。|The keeper uses hands and body.'], ['场地标准尺寸？|Standard rink size?', '40×20米|40 × 20 m', '60×30米|60 × 30 m', '28×15米|28 × 15 m', '四周有矮板。|With boards around.']],
    calls: [['球员把棍挥到肩膀高度，旁边有人。|A swing goes shoulder high with an opponent close.', true, '高棍。|High stick.'], ['两人肩对肩争球。|Two players shoulder each other for the ball.', false, '合法对抗。|Legal contact.'], ['球反弹围板后传给队友。|A pass rebounds off the boards.', false, '围板可以利用。|The boards are part of the game.']],
    body: ['国际软式曲棍球联合会 IFF|International Floorball Federation', 'https://www.floorball.sport/wp-content/uploads/2026/02/IFF-Rules-of-the-Game-2026.pdf', '2026年7月起规则：场地、人数、3×20分钟、腰部棍高、膝部处理球、对抗、进球。|Rules from 1 July 2026: rink, players, 3 × 20 minutes, waist-high swings, knee-height play, contact, goals.', '球门尺寸和门将装备细节为一般知识；历史为一般知识。|Goal cage size, keeper kit and history are general knowledge.'],
    cmp: [6, 40, 20, false], wiki: ['Floorball', '福乐球'], media: 'floorball match', ball: { type: 'floorball', scale: 2, trail: 0.05 }, hitSound: 'clack', ctrlName: '射门力量|Shot power', results: ['被扑|Saved', '进球|Goal', '偏出|Wide'], ump: [-12, 2.6, -8],
    venue: function (K, V) {
      H.indoor(K, V, { w: 20, l: 40, margin: 2.5, tex: 'court', color: '#2b6cb0', marginColor: '#8d5a3b', draw: function (g) {
        g.box(0, 0, 19.9, 39.9, { lw: 0.06 }); g.line(-10, 0, 10, 0, 0.06); g.circle(0, 0, 0.2); [-1, 1].forEach(function (s) { g.rect(-2.5, s < 0 ? -17.15 : 12.15, 5, 5 * 1, { lw: 0.06 }); g.rect(-1.25, s < 0 ? -16.5 : 15.5, 2.5, 1, { lw: 0.06 }); });
      } });
      var M = K.m;
      [[0, -20, 20, 0.04], [0, 20, 20, 0.04], [-10, 0, 0.04, 40], [10, 0, 0.04, 40]].forEach(function (b) { K.box(b[2], 0.5, b[3], M.plastic('#f8f9fa'), [b[0], 0.25, b[1]], { r: 0.01 }); });
      V.goal({ w: 1.6, h: 1.15, d: 0.65, z: -16.5, color: '#e03131', r: 0.04 }); V.goal({ w: 1.6, h: 1.15, d: 0.65, z: 16.5, color: '#e03131', r: 0.04 });
      K.label('围板|Boards', [10, 0.6, -10]); K.label('球门区|Goal area', [2.5, 0.1, -12.5]);
    } },
    { gz: -16.5, scale: 0.7, carry: 'ground', keeperZ: 0.7, passAct: 'stick', kit: { eq: { type: 'floorball', dir: [0, -1, 0.6] }, reach: 0.85 }, keeper: { base: 'kneel', helmet: '#f8f9fa', long: true }, score0: sc(3, 3),
      captions: ['盘带推进：棍头贴地护球。|Dribble with the blade close to the floor.', '快速传球，利用场地空间。|Quick passing uses the whole rink.', '终场：进球多者胜。|Full time: most goals wins.'],
      results: [{ c: '力量太小：门将跪地挡住。|Too soft: the kneeling keeper blocks it.', b: '被扑|Saved', col: '#e8590c', s: sc(3, 3) }, { c: '低射死角：进球！|A low shot into the corner: goal!', b: '进球！|Goal!', col: '#2f9e44', s: sc(4, 3) }, { c: '太用力打偏。|Too hard and wide.', b: '偏出|Wide', col: '#d9480f', s: sc(3, 3) }],
      finish: goalFinish({ w: 1.6, netY: 0.2, dist: 10, keeperZ: 0.7, act: 'stick', save: 'hop', camD: 9 }),
      foul: pushFoul('犯规示例：把对手推向围板。|Foul: pushing an opponent towards the boards.', '推人犯规|Pushing') });

  /* ---------- ultimate ---------- */
  sport({ id: 'ultimate', fam: 'ball', region: 'americas', e: '🥏', n: '极限飞盘|Ultimate frisbee',
    what: '传飞盘的团队运动，在对方得分区接住即得分，没有裁判，靠自觉。|A passing game with a flying disc: catch it in the end zone to score. Players referee themselves.',
    how: ['一方开盘（pull）把盘扔向对方。|One team pulls the disc to the other.', '持盘人不能跑，要定中枢脚。|The thrower may not run; keep a pivot foot.', '10秒内把盘传出。|Throw within a count of ten.', '盘落地或被截就换进攻。|A drop or interception changes possession.', '在得分区接住盘得1分。|A catch in the end zone scores a point.'],
    rules: ['每队场上7人。|Seven a side.', '持盘最多数到10。|Stall count of ten.', '不能身体接触。|No contact.', '先得15分胜。|First to 15 goals.', '自己裁决，本着飞盘精神。|Self-officiated with Spirit of the Game.'],
    score: '每次得分1分。|One point per goal.', fouls: ['走步（travel）。|Travel.', '身体接触。|Contact foul.', '数盘超过10秒。|Stall-out.', '打落对方手中盘（strip）。|Strip.'],
    field: '长方形场地约100×37米，两端各约18米得分区（按一般知识）。|About 100 × 37 m with two 18 m end zones (general knowledge).', equip: '175克飞盘、钉鞋。|175 g disc, cleats.',
    squad: '掷盘手（handler）和接盘手（cutter）。|Handlers and cutters.', time: '打到15分，约100分钟。|To 15 points, about 100 minutes.', hist: '1968年美国新泽西高中生首创。|Invented by high-school students in New Jersey in 1968.',
    year: 1968, place: ['梅普尔伍德, 美国|Maplewood, USA', 40.73, -74.27], comps: ['WFDF 世界锦标赛|WFDF World Championships', '世界运动会|The World Games'], safety: '跳接时注意别相撞。|Call out and avoid collisions in the air.', tips: ['手腕发力让盘旋转。|Snap your wrist for spin.', '接盘用两手夹住。|Catch with two hands.', '短传比长传稳。|Short passes are safer.'],
    quiz: [['持盘数到几秒？|Stall count?', '10|10', '3|3', '24|24', '超过就换进攻。|Then it is a turnover.'], ['谁当裁判？|Who referees?', '球员自己|The players themselves', '主裁判|A referee', '观众|The crowd', '靠飞盘精神。|Spirit of the Game.'], ['持盘能跑吗？|May you run with the disc?', '不能|No', '能|Yes', '只能三步|Only three steps', '要定中枢脚。|Keep a pivot.']],
    calls: [['接住盘后走了三步才停下，虽然在努力减速。|A receiver takes three quick steps while slowing down, keeping direction.', false, '减速步是允许的。|Slowing steps are allowed.'], ['防守者拍掉持盘人手里的盘。|A defender slaps the disc out of the thrower’s hand.', true, 'Strip 犯规。|A strip.'], ['持盘人数到10还没出手。|The thrower still holds it at ten.', true, '超时换进攻。|Stall-out.']],
    body: ['世界飞盘联合会 WFDF|World Flying Disc Federation', 'https://rules.wfdf.sport/wp-content/uploads/2024/12/WFDF-Rules-of-Ultimate-2025-2028.pdf', '2025–2028规则：7人、数盘10、走步、接触、得分、15分、自我裁决。|2025–2028 rules: seven a side, stall of 10, travel, contact, scoring, game to 15, self-officiating.', '场地尺寸在图中未能读取，为一般知识；历史为一般知识。|The field figure was not readable, so sizes are general knowledge, as is history.'],
    cmp: [7, 100, 37, false], wiki: ['Ultimate (sport)', '极限飞盘'], media: 'ultimate frisbee', ball: { type: 'frisbee', flat: true, scale: 1.3, trail: 0.07 }, hitSound: 'swish', ctrlName: '掷盘力量|Throw power', results: ['被截下|Blocked', '得分|Goal', '飞出界|Too long'],
    venue: function (K, V) {
      H.outdoor(K, V, { w: 37, l: 100, margin: 5, tex: 'grass', stripes: 8, color: '#4d9b45', draw: function (g) { g.box(0, 0, 36.9, 99.9, { lw: 0.12 }); [-32, 32].forEach(function (z) { g.line(-18.5, z, 18.5, z, 0.12); g.spot(0, z - Math.sign(z) * 0, 0.2); }); } }, { rows: 3, sides: 'w' });
      [[-18.5, -50], [18.5, -50], [-18.5, -32], [18.5, -32]].forEach(function (p) { K.cyl(0.01, 0.16, 0.35, K.m.matte('#f76707'), [p[0], 0.18, p[1]]); });
      K.label('得分区|End zone', [10, 0.1, -42]); K.label('没有球门，接住就得分|No goal: a catch scores', [0, 2.6, -36], { from: 2, to: 2 });
    } },
    { gz: -32, carry: 'hands', keeperZ: 6, passH: 0.5, passAct: 'backhand', kit: {}, score0: sc(12, 12), win: '红方先到15分获胜|Red reaches 15 and wins',
      captions: ['开盘后组织：持盘人定脚，队友跑位。|After the pull: the thrower keeps a pivot while team-mates cut.', '短传推进：接到盘就停下再传。|Short passes move up: catch, stop, throw.', '结束：先到15分的一方胜，双方围圈交流。|The end: first to 15 wins, and both teams circle up to talk.'],
      results: [{ c: '力量太小：防守者跳起拍掉。|Too soft: the defender knocks it down.', b: '被截下|Blocked', col: '#e8590c', s: sc(12, 12) }, { c: '弧线刚好：得分区内接住，得分！|A perfect float, caught in the end zone: goal!', b: '得分！|Goal!', col: '#2f9e44', s: sc(13, 12) }, { c: '太用力：飞盘飞出端线。|Too hard: out past the end line.', b: '出界|Out', col: '#d9480f', s: sc(12, 12) }],
      finish: function (v, st, at, bp) {
        st.shot = 0.33;
        var end = [[2.0, bp(-0.5, 4)], [2.6, 'm:hands'], [2.8, bp(-8, -19)]][v - 1];
        st.ball = [[0.9, 'a:hands'], [end[0], end[1], { h: 1.6, curve: 2.2 }]];
        st.who = { a: [[0.4, at(2.6, 12), { face: at(-3, -5) }]], m: [[2.4, at(-3.4, -5)]], y: [[2.5, at(-1.8, v === 1 ? -0.5 : -3.6)]], x: [[1.2, at(1.8, 10.6)]] };
        st.act = [[0.9, 'a', 'backhand'], [2.6, 'm', v === 2 ? 'catch' : 'hop', { touch: v === 2 }], [2.0, 'y', 'block', { touch: false }]].concat(v === 2 ? [[3.6, 's', 'cheer'], [3.7, 'a', 'cheer']] : []);
        st.cam = { at: [-1, 1.5, at(0, 3)[1]], az: 45, el: 16, dist: 19 };
      },
      foul: function (at, bp) { return { d: 4.4, c: '犯规示例：防守者拍打持盘人的手，叫犯规，盘交回原处。|Foul: the marker hits the thrower’s hand. The foul is called and the disc goes back.', shot: 0.34,
        ball: [[0.01, 'm:hands'], [1.5, 'm:hands'], [2.4, bp(-3, 9.5), { h: 0.3 }]], who: { m: [[0.01, at(-4, 11)]], y: [[0.01, at(-4, 8.6)], [1.3, at(-4, 10.1), { face: 'm' }]] },
        act: [[1.5, 'y', 'punch', { at: [-4, 1.25, -32 + 10.8] }], [2.6, 'm', 'armUp', { touch: false }]], ring: [[1.45, at(-4, 10.6), '#ff3b30', 0.6]], banner: [[1.9, '球员自己叫犯规|Players call the foul', '#d6336c']], cam: { at: [-4, 1.2, at(0, 10.5)[1]], az: 82, el: 8, dist: 6 } }; } });
})();
