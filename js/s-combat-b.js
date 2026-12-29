/* World Sports 360 — taekwondo, karate, silat, muay thai, wrestling, fencing, sumo, capoeira, wushu, kendo.
   Uses the combat choreographer S360.cbt from s-combat-a.js. */
(function () {
  'use strict';
  var H = window.S360, T = window.THREE, PI = Math.PI;
  function say(zh, en) { return zh + '|' + en; }
  function m() { var o = {}; for (var i = 0; i < arguments.length; i++) { var a = arguments[i]; for (var k in a) o[k] = a[k]; } return o; }

  /* body shapes (athlete frame: +z forward, +x = the athlete's left) */
  var B = {
    attn: { b: 'attn', y: 0.93, lean: 0, twist: 0, head: 0, pitch: 0, roll: 0, lift: 0 },
    bow: { b: 'bow' },
    guard: { b: 'guard', pitch: 0, roll: 0, lift: 0, tilt: 0, head: 0 },
    jab: { b: 'jab' }, cross: { b: 'cross' }, cover: { b: 'cover' },
    low: { b: 'stand', y: 0.78, lean: 0.35, rh: [-0.24, 1.1, 0.42], lh: [0.24, 1.1, 0.42], rf: [-0.26, 0, -0.12], lf: [0.24, 0, 0.18] },
    chamber: { y: 0.9, lean: -0.12, twist: 0.4, rf: [-0.12, 0.75, 0.3], lf: [0.12, 0, 0], rh: [-0.3, 1.2, -0.15], lh: [0.2, 1.4, 0.3] },
    kickBody: { y: 0.92, lean: -0.35, twist: 0.85, rf: [-0.05, 1.15, 0.85], lf: [0.12, 0, 0], rh: [-0.45, 1.05, -0.25], lh: [0.3, 1.35, 0.15] },
    kickHead: { y: 0.93, lean: -0.6, twist: 1.0, tilt: 0.2, rf: [-0.05, 1.62, 0.82], lf: [0.14, 0, -0.02], rh: [-0.55, 1.0, -0.25], lh: [0.35, 1.3, 0.1] },
    punch: { y: 0.82, lean: 0.22, twist: 0.6, rh: [-0.02, 1.28, 0.82], lh: [0.25, 1.05, 0.1], rf: [-0.2, 0, -0.3], lf: [0.14, 0, 0.34] },
    hit: { y: 0.86, lean: -0.3, head: -0.15, rh: [-0.45, 1.15, 0.15], lh: [0.45, 1.2, 0.15] },
    block: { y: 0.84, lean: -0.08, rh: [-0.06, 1.38, 0.35], lh: [0.06, 1.1, 0.35] },
    fallen: { b: 'lie' }
  };
  function ref(x, z, f) { return [0, m(B.attn, { p: [x, z], f: f })]; }
  function stand(z, f, extra) { return [0, m(B.guard, { p: [0, z], f: f }, extra || {})]; }

  /* shared venue pieces */
  function hall(K, V) { V.ground({ tex: 'wood', color: '#c9a675', size: 70 }); V.hall({ w: 30, l: 30, h: 8 }); V.stands({ w: 16, l: 16, rows: 4, sides: 'nw' }); }
  function mat(K, V, size, color, border, draw) { hall(K, V); V.field({ w: size, l: size, margin: 1.6, tex: 'mat', color: color, marginColor: border, y: 0.004, draw: function (g) { g.box(0, 0, size, size, { lw: 0.08, color: '#ffffff' }); if (draw) draw(g); } }); }

  /* one sport built from: bow, engage, score(v), foul, end */
  function duel(cfg) {
    var gap = cfg.gap || 0.62;
    var spec = m(cfg.info, {
      eye: 'a', eyeAt: 'b', sound: 'crowd', hitSound: cfg.hitSound || 'thud', shadow: 8,
      view: { at: [0, 0.95, 0], dist: cfg.dist || 5.4, az: 74, el: 11 }, top: { dist: 16, at: [0, 0, 0] }, ump: [-3.2, 1.7, 0.4], close: { follow: 'a', az: 84, el: 7, dist: 4 },
      players: [m({ id: 'a', pos: [0, 1.6], face: 180, shirt: '#c92a2a', shorts: '#c92a2a', i: 0 }, cfg.a), m({ id: 'b', pos: [0, -1.6], face: 0, shirt: '#1c7ed6', shorts: '#1c7ed6', i: 1 }, cfg.b), m({ id: 'u', pos: [-2.3, 0], face: 90, shirt: '#e9ecef', shorts: '#212529', long: true, longSleeves: true, i: 4, noDisc: true }, cfg.u)],
      venue: function (K, V) {
        cfg.venue(K, V);
        (cfg.labels || []).forEach(function (l) { K.label(l[0], l[1], l[2]); });
        var G = cfg.gear || {}; H.cbt.go(K, { a: G.a || [], b: G.b || [], u: G.u || [] }, cfg.extra);
      },
      play: function (v) {
        var S = cfg.score(v), base = cfg.base || B.guard;
        var steps = [
          { d: 4.8, c: cfg.startText, shot: 0.4, score: [[0, cfg.clock || '2:00']], snd: [[2.8, 'whistle']], cho: {
            a: [[0, m(B.attn, { p: [0, 1.3], f: 180 }, cfg.hold || {})], [1.3, {}], [2.0, B.bow], [2.6, {}], [3.2, B.attn], [4.2, m(base, { p: [0, gap + 0.2], f: 180 }, cfg.hold || {})]],
            b: [[0, m(B.attn, { p: [0, -1.3], f: 0 }, cfg.hold || {})], [1.3, {}], [2.0, B.bow], [2.6, {}], [3.2, B.attn], [4.2, m(base, { p: [0, -gap - 0.2], f: 0 }, cfg.hold || {})]],
            u: [ref(-2.2, 0, 90), [3.0, m(B.attn, { rh: [-0.2, 1.4, 0.6] })], [4.2, B.attn]] } },
          m({ d: 5, shot: 0.55, c: cfg.engageText, cho: cfg.engage ? cfg.engage(gap) : {
            a: [stand(gap + 0.2, 180), [0.9, { p: [0.35, gap + 0.05], f: 196 }], [1.8, m(B.jab, { p: [0.2, gap - 0.05] })], [2.3, m(B.guard, { p: [0.1, gap + 0.15] })], [3.4, { p: [-0.35, gap + 0.1], f: 165 }], [4.6, { p: [0, gap], f: 180 }]],
            b: [stand(-gap - 0.2, 0), [0.9, { p: [-0.35, -gap - 0.05], f: 16 }], [1.8, m(B.cover, { p: [-0.2, -gap - 0.2] })], [2.3, m(B.guard, { p: [-0.1, -gap] })], [3.4, m(B.jab, { p: [0.35, -gap - 0.1], f: -15 })], [4.0, B.guard], [4.6, { p: [0, -gap], f: 0 }]],
            u: [ref(-2.2, 0, 90), [2.5, { p: [-2.0, 0.5], f: 105 }], [4.6, { p: [-2.1, -0.2], f: 85 }]] } }, cfg.engageExtra || {}),
          { d: S.d || 5.4, c: S.c, slow: 0.5, shot: S.shot, cho: S.cho, banner: [[S.t + 0.5, S.b, S.col]], score: [[S.t + 0.5, S.sc]], snd: [[S.t, S.hit === false ? 'swish' : (cfg.hitSound || 'thud')], [S.t + 0.6, S.win ? 'cheer' : 'beep']], cam: S.cam, ring: S.ring },
          m({ d: 5, shot: 0.55, slow: 0.7 }, cfg.foul),
          { d: 5, c: cfg.endText, shot: 0.75, score: [[0, cfg.endScore || say('红方胜', 'Red wins')]], banner: [[1.8, say('红方胜', 'Red wins'), '#1668d6', 3]], snd: [[1.8, 'cheer']], cam: { at: [-0.4, 0.95, 0], az: 78, el: 10, dist: 6.4 }, cho: {
            a: [[0, m(B.attn, { p: [0, 1.2], f: 180 })], [2.8, {}], [3.4, B.bow], [4.2, {}], [4.8, B.attn]],
            b: [[0, m(B.attn, { p: [0, -1.2], f: 0 })], [2.8, {}], [3.4, B.bow], [4.2, {}], [4.8, B.attn]],
            u: [ref(-1.7, 0, 90), [1.4, {}], [2.0, m(B.attn, { lh: [0.24, 2.08, 0.05] })]] } }
        ];
        return steps;
      }
    });
    if (cfg.el) { spec.view.el = cfg.el; spec.view.at = [0, 0.75, 0]; }
    H.sport(spec);
  }

  /* attack keys shared by the kicking and punching sports: t = contact time */
  function kick(kind, t, gap) {
    var part = kind === 'head' ? ['b', 'head', [0, 0.04, 0.12]] : ['b', 'torso', [0.02, 0.3, 0.14]];
    var a = [stand(gap, 180), [t - 0.9, { p: [0, gap] }], [t - 0.45, m(B.chamber, { p: [0, gap - 0.1] })], [t, m(kind === 'head' ? B.kickHead : B.kickBody, { RF: part, p: [0, gap - 0.14] })], [t + 0.35, { RF: part }], [t + 0.8, m(B.chamber, { RF: null })], [t + 1.4, m(B.guard, { p: [0, gap] })]];
    var b = [stand(-gap, 0), [t - 0.2, {}], [t + 0.1, {}], [t + 0.45, m(B.hit, { p: [0, -gap - 0.3] })], [t + 1.6, m(B.guard, { p: [0, -gap - 0.2] })]];
    return { a: a, b: b };
  }
  function shortKick(t, gap) { return { a: [stand(gap + 0.35, 180), [t - 0.45, m(B.chamber, { p: [0, gap + 0.3] })], [t, m(B.kickBody, { p: [0, gap + 0.25] })], [t + 0.8, B.chamber], [t + 1.4, m(B.guard, { p: [0, gap] })]], b: [stand(-gap - 0.1, 0), [t - 0.3, {}], [t, m(B.cover, { p: [0, -gap - 0.45] })], [t + 1.4, B.guard]] }; }
  function punch(t, gap) { var part = ['b', 'torso', [0.02, 0.34, 0.13]]; return { a: [stand(gap, 180), [t - 0.5, { p: [0, gap - 0.12] }], [t, m(B.punch, { RH: part, p: [0, gap - 0.28] })], [t + 0.35, { RH: part }], [t + 1.0, m(B.guard, { RH: null, p: [0, gap] })]], b: [stand(-gap, 0), [t - 0.1, {}], [t + 0.35, m(B.hit, { p: [0, -gap - 0.18] })], [t + 1.4, B.guard]] }; }
  function umpFlag(t, side) { return [ref(-2.2, 0, 90), [t + 0.4, {}], [t + 1.0, side === 'up' ? { rh: [-0.24, 2.08, 0.05] } : side === 'out' ? { rh: [-0.8, 1.42, 0.1] } : side === 'none' ? { rh: [-0.3, 0.9, 0.5], lh: [0.3, 0.9, 0.5] } : {}]]; }
  function foulStop(keys) { keys.u = [ref(-2.1, 0, 90), [1.9, {}], [2.4, m(B.attn, { rh: [-0.18, 1.42, 0.62], lh: [0.18, 1.42, 0.62], p: [-1.3, 0] })], [3.6, m(B.attn, { rh: [-0.2, 2.0, 0.2], p: [-1.3, 0] })]]; return keys; }

  /* ---------- taekwondo ---------- */
  duel({
    a: { long: true, longSleeves: true, shirt: '#f8f9fa', shorts: '#f8f9fa', bare: true }, b: { long: true, longSleeves: true, shirt: '#f8f9fa', shorts: '#f8f9fa', bare: true },
    info: {
      id: 'taekwondo', fam: 'combat', region: 'asia', e: '🥋', n: '跆拳道|Taekwondo',
      what: '以腿法为主的格斗项目，踢中护具或头部得分。|A kicking sport: points for clean kicks to the body protector and head.',
      how: ['敬礼后摆出实战姿势。|Bow, then take a fighting stance.', '用步法控制距离。|Use footwork to manage distance.', '踢躯干或头部得分。|Kick the trunk or head to score.', '转身踢分数更高。|Turning kicks score more.', '三局两胜或按总分。|Rounds decide the match.'],
      rules: ['每场3局，每局2分钟，休息1分钟。|Three rounds of two minutes, one-minute rests.', '拳击躯干1分，踢躯干2分，踢头3分。|Punch to trunk 1, trunk kick 2, head kick 3.', '转身踢加倍：躯干4分、头6分。|Turning kicks double: 4 trunk, 6 head.', '只允许用脚攻击头部。|Only the feet may attack the head.', '每个警告（gam-jeom）给对方1分。|Each gam-jeom gives the opponent a point.'],
      score: '按技术难度给分，积分高者胜一局。|Harder techniques earn more; higher score takes the round.',
      fouls: ['踢腰部以下。|Kicking below the waist.', '抓或推对手。|Grabbing or pushing.', '出界或倒地。|Crossing the line or falling.'],
      field: '八角或8×8米正方形比赛区。|An 8 m octagonal or square contest area.', equip: '道服、头盔、护胸（电子感应）、护臂护腿。|Dobok, head guard, sensor body protector, arm and shin guards.',
      squad: '按体重分级的个人赛，也有团体。|Individual weight classes and team events.', time: '3局×2分钟。|3 × 2 minutes.',
      hist: '1950年代在韩国由多种武术整合而成；2000年成为奥运正式项目。|Formed in Korea in the 1950s from several martial arts; full Olympic sport since 2000.',
      year: 1955, place: ['首尔, 韩国|Seoul, South Korea', 37.57, 126.98],
      comps: ['奥运会|Olympic Games', '世界跆拳道锦标赛|World Taekwondo Championships', '亚运会与东运会|Asian and SEA Games'],
      safety: '训练和比赛必须戴全套护具，禁止踢裆。|Full protective gear; never kick the groin.',
      tips: ['先练柔韧和平衡。|Build flexibility and balance.', '踢完马上收腿。|Snap the leg back.', '眼睛看对手胸口。|Watch the chest.'],
      quiz: [['踢中头部得几分？|A head kick scores?', '3分|3', '1分|1', '10分|10', '转身踢头可得6分。|A turning head kick gets 6.'], ['能用拳打头吗？|May you punch the head?', '不能|No', '能|Yes', '决赛可以|In finals', '头部只能用脚。|Feet only.'], ['一局多长？|Round length?', '2分钟|2 minutes', '10分钟|10 minutes', '30秒|30 seconds', '共3局。|Three rounds.']],
      calls: [['踢对手的大腿。|A kick to the thigh.', true, '腰部以下犯规。|Below the waist.'], ['用脚踢中头盔。|A kick lands on the head guard.', false, '得分。|It scores.'], ['把对手推出场外。|Pushing the opponent out.', true, '判警告。|Gam-jeom.']],
      body: ['世界跆拳道联盟 World Taekwondo 竞赛规则（丹麦协会发布版，2026年6月起）|World Taekwondo Competition Rules from June 2026, as published by the Danish federation', 'https://www.taekwondo.dk/files/Dokumenter/Statisk/Dommer/Regler/Competition%20Rules%20and%20Interpretation%20from%2001.06.2026.pdf', '场地、3局2分钟、分值、转身踢加倍、警告与犯规。|Area, three 2-minute rounds, point values, turning kicks, gam-jeom acts.', '护具细节和历史为一般知识。|Equipment detail and history are general knowledge.'],
      cmp: [1, 8, 8, true], wiki: ['Taekwondo', '跆拳道'], media: 'taekwondo olympic sparring', ctrlName: '腿法|Kick', names: ['距离不够|Short', '中段踢|Trunk kick', '上段踢|Head kick'], results: ['0分|0', '2分|2', '3分|3']
    },
    gear: { a: [H.cbt.headguard('#e03131'), H.cbt.trunk('#e03131')], b: [H.cbt.headguard('#1c7ed6'), H.cbt.trunk('#1c7ed6')] },
    venue: function (K, V) { mat(K, V, 8, '#4a8fe0', '#d9480f'); }, labels: [['比赛区 8米|Contest area 8 m', [3, 0.1, 3], { to: 0 }]],
    startText: '开始：双方敬礼，主裁喊“Shi-jak”开始。|Start: they bow; the referee calls "Shi-jak".', engageText: '步法：弹跳移动，试探距离，寻找出腿时机。|Footwork: bouncing, feinting and measuring distance.', clock: say('第1局 2:00', 'Round 1, 2:00'),
    score: function (v) { var k = v === 1 ? shortKick(1.8, 0.62) : kick(v === 2 ? 'body' : 'head', 1.8, 0.62); k.u = umpFlag(1.8, v === 1 ? 'none' : 'up'); return m([{ c: '距离不够：横踢够不到护胸，不得分。|Too far: the roundhouse falls short. No score.', b: '没踢到|Missed', col: '#e8590c', sc: say('红 0 : 0 蓝', 'Red 0 : 0 Blue'), hit: false }, { c: '横踢：提膝、转髋，脚背击中护胸，得2分！|Roundhouse: lift the knee, turn the hip, instep to the protector. Two points!', b: '+2 分|+2', col: '#2f9e44', sc: say('红 2 : 0 蓝', 'Red 2 : 0 Blue'), win: true }, { c: '高位横踢直击头盔，得3分！|A high roundhouse to the head guard: three points!', b: '+3 分！|+3!', col: '#2f9e44', sc: say('红 3 : 0 蓝', 'Red 3 : 0 Blue'), win: true }][v - 1], { cho: k, t: 1.8, shot: 0.335 }); },
    foul: { c: '犯规示例：踢到腰部以下，主裁喊停，判gam-jeom，对方得1分。|Foul: a kick below the waist. Gam-jeom, and a point to the other side.', banner: [[2.4, '腰下踢击：Gam-jeom|Below the waist: gam-jeom', '#d6336c']], snd: [[1.6, 'thud'], [2.3, 'whistle']], ring: [[1.6, [0, 0.6, -0.55], '#ff3b30', 0.3, 1.6]],
      cho: foulStop({ a: [stand(0.6, 180), [1.0, m(B.chamber, { p: [0, 0.5] })], [1.6, { y: 0.9, lean: -0.1, twist: 0.6, p: [0, 0.45], RF: ['b', 'rt', [0.0, -0.25, 0.08]] }], [2.2, { RF: null, rf: [-0.15, 0.2, 0.2] }], [3.0, m(B.guard, { p: [0, 0.8] })]], b: [stand(-0.6, 0), [1.7, {}], [2.2, { y: 0.7, lean: 0.5, rh: [-0.1, 0.65, 0.25] }], [3.4, m(B.attn, { p: [0, -0.9] })]] }) },
    endText: '结束：三局打完，胜局多者胜，双方敬礼。|The end: the winner of more rounds wins; both bow.'
  });

  /* ---------- karate ---------- */
  duel({
    a: { long: true, longSleeves: true, shirt: '#f8f9fa', shorts: '#f8f9fa', bare: true, gloves: '#e03131' }, b: { long: true, longSleeves: true, shirt: '#f8f9fa', shorts: '#f8f9fa', bare: true, gloves: '#1c7ed6' },
    info: {
      id: 'karate', fam: 'combat', region: 'asia', e: '🥋', n: '空手道|Karate',
      what: '以直拳和踢击为主，控制力度地击打得分区。|Controlled punches and kicks to scoring areas.',
      how: ['敬礼后摆架势。|Bow and take your stance.', '进退步寻找空当。|Step in and out to find an opening.', '击打到位后迅速收回。|Strike and snap back under control.', '裁判停住并给分。|The referee stops and awards points.', '时间到分高者胜。|Higher score at time wins.'],
      rules: ['有效拳击1分（yuko）。|A scoring punch is yuko (1).', '中段踢2分（waza-ari）。|A kick to the body is waza-ari (2).', '上段踢或打倒地对手3分（ippon）。|A head kick, or a technique on a downed opponent, is ippon (3).', '成人比赛3分钟有效时间。|Senior bouts last three minutes.', '领先8分比赛结束。|An eight-point lead ends the bout.'],
      score: '积分制；平分时看先得分优势（senshu）。|Points; a tie goes to the first unopposed scorer (senshu).',
      fouls: ['过度接触或攻击喉部。|Excessive contact or throat attacks.', '攻击手臂、腿或裆部。|Attacking arms, legs or groin.', '逃避比赛或出界。|Avoiding combat or leaving the area.'],
      field: '8×8米垫子，外侧还有安全区。|An 8 × 8 m mat with a safety area.', equip: '道服、红蓝腰带、拳套、护齿、护腿。|Gi, red or blue belt, mitts, gum shield, shin guards.',
      squad: '个人组手、型（kata）和团体赛。|Individual kumite, kata and team events.', time: '成人3分钟。|Three minutes for seniors.',
      hist: '起源于琉球（今冲绳），20世纪传到日本本土和世界。|From the Ryukyu Kingdom (Okinawa); spread through Japan and the world in the 1900s.',
      year: 1922, place: ['冲绳, 日本|Okinawa, Japan', 26.21, 127.68],
      comps: ['世界空手道锦标赛|WKF World Championships', '亚运会|Asian Games', '东京2020奥运会（仅一届）|Tokyo 2020 Olympics (one edition)'],
      safety: '讲究“寸止”控制，戴护具，不打喉部和裆部。|Control every blow; wear protection; never target the throat or groin.',
      tips: ['出拳时转腰。|Drive punches with the hips.', '收拳和出拳一样快。|Pull back as fast as you strike.', '练步法。|Drill footwork.'],
      quiz: [['上段踢得几分？|A head kick scores?', '3分|3', '1分|1', '5分|5', '叫 ippon。|Ippon.'], ['领先几分比赛结束？|Which lead ends the bout?', '8分|8', '2分|2', '20分|20', '成为胜者。|That athlete wins.'], ['比赛垫子多大？|Mat size?', '8×8米|8 × 8 m', '4×4米|4 × 4 m', '30×30米|30 × 30 m', '外面还有安全区。|Plus a safety area.']],
      calls: [['控制良好的直拳打中胸口。|A controlled punch to the chest.', false, '得1分。|One point.'], ['用膝盖撞对手。|A knee strike.', true, '禁止。|Prohibited.'], ['一直后退躲避不交手。|Running away to avoid fighting.', true, '消极犯规。|Avoiding combat.']],
      body: ['世界空手道联合会 WKF 组手竞赛规则 2026|World Karate Federation Kumite Competition Rules 2026', 'https://www.wkf.net/files/pdf/documents/WKF_2026_Kumite_Competition_Rules_MASTER_COPY_V13FINAL.pdf', '分值、8×8米场地、时长、8分差、先手优势、禁止行为。|Point values, 8 × 8 m area, durations, eight-point lead, senshu, prohibited acts.', '历史和护具为一般知识。|History and equipment are general knowledge.'],
      cmp: [1, 8, 8, false], wiki: ['Karate', '空手道'], media: 'karate kumite competition', ctrlName: '技术|Technique', names: ['直拳|Punch', '中段踢|Body kick', '上段踢|Head kick'], results: ['yuko 1分|Yuko 1', 'waza-ari 2分|Waza-ari 2', 'ippon 3分|Ippon 3']
    },
    gear: { a: [H.cbt.gi('#f8f9fa', '#e03131')], b: [H.cbt.gi('#f8f9fa', '#1c7ed6')] },
    venue: function (K, V) { mat(K, V, 8, '#3b6fc4', '#c92a2a'); }, labels: [['8×8米|8 × 8 m', [3, 0.1, 3], { to: 0 }]],
    startText: '开始：双方敬礼，主裁喊“Shobu hajime”。|Start: bows, then "Shobu hajime".', engageText: '试探：前后弹步，前手虚晃，等待空当。|Probing: bouncing in and out, feinting with the front hand.', clock: '3:00',
    score: function (v) { var k = v === 1 ? punch(1.8, 0.6) : kick(v === 2 ? 'body' : 'head', 1.8, 0.62); k.u = umpFlag(1.8, v === 1 ? 'out' : 'up'); return m([{ c: '逆突：后手直拳打中胸口并控制力度，yuko 得1分。|Reverse punch to the chest, controlled: yuko, one point.', b: '有效 YUKO +1|Yuko +1', col: '#1971c2', sc: say('红 1 : 0 蓝', 'Red 1 : 0 Blue'), shot: 0.34 }, { c: '中段回旋踢击中躯干，waza-ari 得2分。|A roundhouse to the body: waza-ari, two points.', b: '技有 WAZA-ARI +2|Waza-ari +2', col: '#2f9e44', sc: say('红 2 : 0 蓝', 'Red 2 : 0 Blue'), win: true, shot: 0.335 }, { c: '高踢到头部并收住力，ippon 得3分！|A controlled kick to the head: ippon, three points!', b: '一本 IPPON +3|Ippon +3', col: '#2f9e44', sc: say('红 3 : 0 蓝', 'Red 3 : 0 Blue'), win: true, shot: 0.335 }][v - 1], { cho: k, t: 1.8 }); },
    foul: { c: '犯规示例：抱住对手不出招（缠抱），主裁分开并警告。|Foul: clinching without attacking. The referee parts them with a warning.', banner: [[2.4, '缠抱：警告|Clinching: warning', '#d6336c']], snd: [[2.3, 'whistle']],
      cho: foulStop({ a: [stand(0.6, 180), [1.4, m(B.low, { p: [0, 0.3], RH: ['b', 'torso', [0.12, 0.35, -0.08]], LH: ['b', 'torso', [-0.12, 0.35, -0.08]] })], [2.6, {}], [3.4, m(B.attn, { p: [0, 1.1], RH: null, LH: null })]], b: [stand(-0.6, 0), [1.4, m(B.low, { p: [0, -0.22] })], [2.6, {}], [3.4, m(B.attn, { p: [0, -1.1] })]] }) },
    endText: '结束：时间到，分高者胜，双方敬礼。|The end: time is up, the higher score wins; both bow.'
  });

  /* ---------- pencak silat ---------- */
  duel({
    a: { long: true, longSleeves: true, shirt: '#1b1d22', shorts: '#1b1d22', bare: true }, b: { long: true, longSleeves: true, shirt: '#1b1d22', shorts: '#1b1d22', bare: true },
    info: {
      id: 'silat', fam: 'combat', region: 'asia', e: '🥷', n: '班卡苏拉（武术）|Pencak silat',
      what: '马来群岛的传统武术，包含拳、踢、扫腿和摔法。|The martial art of the Malay archipelago: strikes, kicks, sweeps and takedowns.',
      how: ['行礼，摆出起势。|Salute and take an opening posture.', '绕步观察对手。|Circle with stylised footwork.', '拳打脚踢攻击躯干护具。|Punch and kick the body protector.', '抓住对手的腿把他摔倒。|Catch a leg and take the opponent down.', '得分高者胜。|Most points wins.'],
      rules: ['对抗赛3局，每局2分钟，休息1分钟。|Tanding: three two-minute rounds with one-minute rests.', '不能攻击颈部、头部和下腹。|No force to the neck, head or lower abdomen.', '场地10×10米，内有直径8米圆圈。|A 10 × 10 m arena with an 8 m circle.', '另有单人、双人、团体套路表演。|There are also solo, pair and team forms.'],
      score: '有效打击和摔倒对手得分（具体分值未核对）。|Clean strikes and takedowns score (exact values not checked).',
      fouls: ['打头或颈。|Striking the head or neck.', '攻击下腹。|Attacking below the navel.', '造成伤害的直接攻击。|Dangerous direct attacks.'],
      field: '10×10米场地，比赛圈直径8米，中心圆3米。|10 × 10 m, an 8 m match circle and a 3 m centre circle.', equip: '黑色服装、护胸、红蓝腰带。|Black uniform, body protector, red or blue sash.',
      squad: '个人对抗与套路。|Individual fighting and forms.', time: '3局×2分钟。|3 × 2 minutes.',
      hist: '流传于马来西亚、印尼、新加坡、文莱等地数百年；2019年被列入联合国教科文组织非遗。|Practised for centuries across Malaysia, Indonesia, Singapore and Brunei; UNESCO-listed in 2019.',
      year: 1500, place: ['马来群岛|Malay archipelago', 2.19, 102.25],
      comps: ['世界班卡苏拉锦标赛|World Pencak Silat Championship', '东南亚运动会|SEA Games', '亚运会（2018）|Asian Games 2018'],
      safety: '必须有教练和护具；传统兵器表演仅限受训者。|Train with a coach and protection; weapon forms are for the trained.',
      tips: ['马步要稳。|Keep a solid stance.', '眼观对手肩部。|Watch the shoulders.', '尊重师长与对手。|Respect teachers and rivals.'],
      quiz: [['哪里不能打？|Where must you not strike?', '头和颈|Head and neck', '胸口|Chest', '护胸两侧|Sides of the protector', '下腹也不行。|Lower abdomen too.'], ['对抗赛几局？|Rounds in tanding?', '3局|3', '1局|1', '12局|12', '每局2分钟。|Two minutes each.'], ['silat 源自哪里？|Where is silat from?', '马来群岛|The Malay archipelago', '北欧|Northern Europe', '南美|South America', '马来西亚也是发源地之一。|Malaysia is one of its homes.']],
      calls: [['脚踢中护胸。|A kick to the body protector.', false, '有效。|It scores.'], ['拳打对方脸部。|A punch to the face.', true, '禁止打头。|No head strikes.'], ['抓住踢来的腿把对手放倒。|Catching a kick and taking the kicker down.', false, '摔法允许。|A legal takedown.']],
      body: ['新加坡体育理事会 ActiveSG（非 PERSILAT 官方规则）|Sport Singapore’s ActiveSG rules page (not the PERSILAT rulebook)', 'https://www.activesgcircle.gov.sg/learn/silat/silat-rules-and-regulations', '局数时长、场地尺寸、禁击部位。|Rounds, arena size, forbidden targets.', 'PERSILAT 官方规则书未核对；分值和历史为一般知识。|The PERSILAT rulebook was not checked; point values and history are general knowledge.'],
      cmp: [1, 10, 10, false], wiki: ['Pencak silat', '班卡苏拉'], media: 'pencak silat competition', ctrlName: '进攻方式|Attack', names: ['踢被挡|Blocked kick', '踢中|Clean kick', '接腿摔|Leg catch'], results: ['不得分|No score', '踢击得分|Kick scores', '摔倒得分|Takedown']
    },
    gear: { a: [H.cbt.gi('#1b1d22', '#e03131'), H.cbt.trunk('#e03131')], b: [H.cbt.gi('#1b1d22', '#1c7ed6'), H.cbt.trunk('#1c7ed6')] },
    venue: function (K, V) { mat(K, V, 10, '#2f9e44', '#1864ab', function (g) { g.circle(0, 0, 4, { lw: 0.09, color: '#ffffff' }); g.circle(0, 0, 1.5, { lw: 0.07, color: '#ffd43b' }); }); }, labels: [['比赛圈 直径8米|Match circle 8 m', [3.2, 0.1, 2.6], { to: 0 }]],
    base: m(B.low, { pitch: 0, roll: 0, lift: 0 }),
    startText: '开始：双方向裁判和对手行合掌礼，摆出起势。|Start: salute the referee and each other, then take the opening stance.', engageText: '步型：低马步绕行，手势变化，寻找时机。|Footwork: low stances and circling, hands weaving.',
    engage: function () { return { a: [[0, m(B.low, { p: [0, 0.85], f: 180 })], [1.0, { p: [0.55, 0.6], f: 222, rh: [-0.1, 1.45, 0.45], lh: [0.35, 0.95, 0.25] }], [2.2, { p: [0.8, -0.1], f: 265, rh: [-0.35, 0.95, 0.25], lh: [0.1, 1.45, 0.45] }], [3.4, { p: [0.55, 0.6], f: 222 }], [4.6, { p: [0, 0.7], f: 180 }]], b: [[0, m(B.low, { p: [0, -0.85], f: 0 })], [1.0, { p: [-0.55, -0.6], f: 42, lh: [0.1, 1.45, 0.45], rh: [-0.35, 0.95, 0.25] }], [2.2, { p: [-0.8, 0.1], f: 85 }], [3.4, { p: [-0.55, -0.6], f: 42, rh: [-0.1, 1.45, 0.45] }], [4.6, { p: [0, -0.7], f: 0 }]], u: [ref(-2.6, 0, 90)] }; },
    score: function (v) {
      var k;
      if (v === 1) k = { a: [stand(0.65, 180), [1.35, m(B.chamber, { p: [0, 0.55] })], [1.8, m(B.kickBody, { p: [0, 0.55], RF: ['b', 'lh', [0, 0, 0]] })], [2.4, B.chamber], [3.0, m(B.guard, { RF: null, p: [0, 0.7] })]], b: [stand(-0.65, 0), [1.5, {}], [1.8, m(B.block, { p: [0, -0.62] })], [3.0, B.guard]] };
      else if (v === 2) k = kick('body', 1.8, 0.62);
      else k = { a: [stand(0.65, 180), [1.4, m(B.low, { p: [0, 0.4] })], [1.8, { LH: ['b', 'rf', [0, 0.05, -0.04]], RH: ['b', 'torso', [0.08, 0.45, 0.14]], p: [0, 0.3] }], [2.4, { p: [0, -0.05], lean: 0.5 }], [3.0, { LH: null, RH: null, y: 0.7, lean: 0.6, p: [0, 0.1] }], [3.8, m(B.guard, { p: [0, 0.6] })]], b: [stand(-0.65, 0), [1.3, m(B.chamber, { p: [0, -0.5] })], [1.8, m(B.kickBody, { p: [0, -0.48] })], [2.4, { lean: -0.6, y: 0.8 }], [3.0, m(B.fallen, { p: [0, -1.0], rf: [-0.18, 0.2, 0.25] })], [4.2, {}], [5.0, m(B.attn, { p: [0, -1.0] })]] };
      k.u = umpFlag(2.0, v === 1 ? 'none' : 'up');
      return m([{ c: '横踢被对手双手挡住，不得分。|The kick is caught on the arms. No score.', b: '被挡下|Blocked', col: '#e8590c', sc: say('红 0 : 0 蓝', 'Red 0 : 0 Blue'), t: 1.8, shot: 0.34 }, { c: '侧身踢中护胸，干净有力，得分！|A clean kick to the body protector scores!', b: '踢击得分|Kick scores', col: '#2f9e44', sc: say('红 2 : 0 蓝', 'Red 2 : 0 Blue'), t: 1.8, win: true, shot: 0.335 }, { c: '接住踢来的腿，上步一推把对手放倒，高分！|Catch the leg, step in and topple the kicker: a big score!', b: '摔倒得分！|Takedown!', col: '#2f9e44', sc: say('红 3 : 0 蓝', 'Red 3 : 0 Blue'), t: 2.6, win: true, shot: 0.58, d: 6 }][v - 1], { cho: k });
    },
    foul: { c: '犯规示例：拳打到脸上。头部和颈部禁止攻击。|Foul: a punch to the face. The head and neck are off limits.', banner: [[2.2, '击头：犯规|Head strike: foul', '#d6336c']], snd: [[1.5, 'thud'], [2.1, 'whistle']],
      cho: foulStop({ a: [stand(0.6, 180), [1.0, { p: [0, 0.45] }], [1.5, m(B.cross, { RH: ['b', 'head', [0, -0.02, 0.11]], p: [0, 0.3] })], [1.9, {}], [2.6, m(B.guard, { RH: null, p: [0, 0.8] })]], b: [stand(-0.6, 0), [1.55, {}], [1.9, m(B.hit, { head: -0.5, p: [0, -0.8] })], [3.2, m(B.attn, { p: [0, -0.9] })]] }) },
    endText: '结束：三局打完得分高者胜，互相行礼。|The end: most points after three rounds wins; salute each other.'
  });

  /* ---------- muay thai ---------- */
  function ring(K, V) { V.ground({ tex: 'concrete', color: '#aeb6c4', size: 70 }); V.hall({ w: 30, l: 30, h: 8 }); V.stands({ w: 14, l: 14, rows: 5, sides: 'nw' }); V.ring({ size: 6.1, h: 1, ropes: 4 }); }
  duel({
    a: { shirt: '#c68d63', skin: '#c68d63', shorts: '#c92a2a', bare: true, gloves: '#c92a2a' }, b: { shirt: '#e0ac7e', skin: '#e0ac7e', shorts: '#1c4fd6', bare: true, gloves: '#1c4fd6' },
    info: {
      id: 'muay-thai', fam: 'combat', region: 'asia', e: '🥊', n: '泰拳|Muaythai',
      what: '可用拳、肘、膝、腿的站立格斗，号称“八肢艺术”。|Stand-up fighting with fists, elbows, knees and shins: the "art of eight limbs".',
      how: ['赛前跳拜师舞（Wai Kru）。|Perform the Wai Kru before the bout.', '保持高架防守。|Keep a high guard.', '用扫腿和膝击攻击躯干。|Use round kicks and knees on the body.', '近身缠抱中顶膝。|Knee from the clinch.', '裁判判分或击倒决定胜负。|Judges’ points or a knockout decide.'],
      rules: ['按回合进行，回合间休息（成人常见3×3分钟）。|Fought in rounds; adults commonly 3 × 3 minutes.', '不能打裆、咬、戳眼。|No groin shots, biting or eye gouging.', '不能攻击倒地对手。|Never hit a downed opponent.', '业余比赛戴头盔和护具。|Amateur bouts use protective gear.'],
      score: '裁判按有效打击和控制打分（10分制）。|Judges score effective strikes and control on a ten-point system.',
      fouls: ['用头撞。|Head butts.', '击打裆部。|Low blows.', '抓绳借力攻击。|Attacking while holding the ropes.'],
      field: '拳台约6.1米见方，四道围绳。|A ring about 6.1 m square with four ropes.', equip: '拳套、短裤、护齿、护裆；业余加头盔护具。|Gloves, shorts, gum shield, groin guard; amateurs add head guard and pads.',
      squad: '按体重分级。|By weight class.', time: '每回合2–3分钟。|Rounds of 2–3 minutes.',
      hist: '泰国的传统格斗术，数百年历史；2021年国际奥委会正式承认国际泰拳联合会。|Thailand’s traditional fighting art; IFMA gained full IOC recognition in 2021.',
      year: 1700, place: ['曼谷, 泰国|Bangkok, Thailand', 13.75, 100.5],
      comps: ['IFMA 世界锦标赛|IFMA World Championships', '世界运动会|The World Games', '东南亚运动会|SEA Games'],
      safety: '对抗强度大，必须有教练、护具和医务人员；青少年禁止击头。|Hard contact: coach, protection and medics; juniors should avoid head strikes.',
      tips: ['踢击用小腿胫骨。|Kick with the shin.', '出腿时手护头。|Keep a hand up while kicking.', '体能是基础。|Fitness first.'],
      quiz: [['“八肢”指什么？|What are the eight limbs?', '拳肘膝腿各两个|Two each of fists, elbows, knees, shins', '八个选手|Eight fighters', '八回合|Eight rounds', '拳击只用双拳。|Boxing uses only fists.'], ['赛前的仪式叫？|The pre-fight ritual?', 'Wai Kru 拜师舞|Wai Kru', '鞠躬即可|Only a bow', '抛硬币|A coin toss', '向老师致敬。|It honours teachers.'], ['能打倒地的人吗？|May you hit a downed fighter?', '不能|No', '能|Yes', '只能踢|Kicks only', '裁判会立刻阻止。|The referee stops it.']],
      calls: [['膝击对手腹部。|A knee to the body.', false, '合法。|Legal.'], ['踢到对手裆部。|A kick to the groin.', true, '低击犯规。|Low blow.'], ['抓着围绳踢人。|Kicking while holding the rope.', true, '犯规。|Foul.']],
      body: ['国际泰拳联合会 IFMA 规则手册|IFMA Rules and Regulations', 'https://muaythai.sport/wp-content/uploads/2026/05/IFMA-Rules-and-Regulations-v3.057_110526.pdf', '只读到目录：回合、拳台、10分评分制、犯规、Wai Kru 等章节名称。|Only the contents were reached: sections on rounds, ring, ten-point scoring, fouls and Wai Kru.', '回合时长、拳台尺寸和具体犯规为一般知识。|Round length, ring size and specific fouls are general knowledge.'],
      cmp: [1, 6.1, 6.1, false], wiki: ['Muay Thai', '泰拳'], media: 'muay thai fight', ctrlName: '进攻|Attack', names: ['直拳|Punch', '扫踢|Round kick', '膝撞|Knee'], results: ['小优势|Small edge', '清晰得分|Clear score', '重击|Heavy blow']
    },
    venue: ring, el: 21, gap: 0.62, labels: [['拳台约6.1米|Ring about 6.1 m', [2.6, 0.2, 2.6], { to: 0 }]], u: { shirt: '#f8f9fa' },
    startText: '开始：行礼后摆出高架，铃响开打。|Start: after the respects, guards up at the bell.', engageText: '试探：高架护头，前腿轻点地面测距。|Feeling out: high guard, the lead foot tapping to find range.', clock: say('第1回合', 'Round 1'),
    score: function (v) {
      var k = v === 1 ? punch(1.8, 0.62) : v === 2 ? kick('body', 1.8, 0.62) : { a: [stand(0.6, 180), [1.2, m(B.low, { p: [0, 0.3], RH: ['b', 'head', [0.05, -0.05, -0.1]], LH: ['b', 'head', [-0.05, -0.05, -0.1]] })], [1.8, { y: 0.95, lean: -0.25, rf: [-0.08, 0.72, 0.45], p: [0, 0.22] }], [2.3, {}], [3.0, m(B.guard, { RH: null, LH: null, p: [0, 0.7] })]], b: [stand(-0.6, 0), [1.2, { p: [0, -0.25] }], [1.8, {}], [2.2, { y: 0.74, lean: 0.55, p: [0, -0.38] }], [3.4, m(B.guard, { p: [0, -0.7] })]] };
      k.u = umpFlag(1.8, 'none');
      return m([{ c: '后手直拳击中胸口，力量一般，略占优势。|A straight punch lands: a small edge.', b: '击中|Lands', col: '#1971c2', sc: say('红 10 : 9 蓝', 'Red 10 : 9 Blue'), shot: 0.34 }, { c: '扫踢：转髋用胫骨扫向身体，裁判看得清清楚楚！|Round kick: the hip turns and the shin sweeps into the body!', b: '有力扫踢|Strong kick', col: '#2f9e44', sc: say('红 10 : 8 蓝', 'Red 10 : 8 Blue'), win: true, shot: 0.335 }, { c: '抱住后颈缠抱，提膝撞向身体，重击！|Clinch behind the neck and drive the knee into the body!', b: '膝撞重击|Heavy knee', col: '#2f9e44', sc: say('红 10 : 8 蓝', 'Red 10 : 8 Blue'), win: true, shot: 0.35 }][v - 1], { cho: k, t: 1.8 });
    },
    foul: { c: '犯规示例：踢到裆部。裁判喊停，给对方恢复时间并警告。|Foul: a kick to the groin. The referee stops the bout and warns.', banner: [[2.3, '低击犯规|Low blow', '#d6336c']], snd: [[1.6, 'thud'], [2.2, 'whistle']],
      cho: foulStop({ a: [stand(0.6, 180), [1.0, m(B.chamber, { p: [0, 0.5] })], [1.6, { y: 0.92, lean: -0.2, RF: ['b', 'body', [0, 0.82, 0.08]], p: [0, 0.4] }], [2.2, { RF: null, rf: [-0.15, 0.15, 0.1] }], [3.2, m(B.attn, { p: [0, 1.0] })]], b: [stand(-0.6, 0), [1.65, {}], [2.3, { y: 0.52, lean: 0.65, rh: [-0.08, 0.55, 0.22], lh: [0.08, 0.55, 0.22], p: [0, -0.8] }], [4.5, {}]] }) },
    endText: '结束：裁判举起胜者的手，互相行礼。|The end: the referee raises the winner’s hand.'
  });

  /* ---------- wrestling ---------- */
  duel({
    a: { suit: '#c92a2a', shoes: '#111827' }, b: { suit: '#1c4fd6', shoes: '#111827' }, gap: 0.55,
    info: {
      id: 'wrestling', fam: 'combat', region: 'asia', e: '🤼', n: '摔跤|Wrestling',
      what: '不打不踢，靠摔、控制和压制让对手双肩着地。|No strikes: throw, control and pin the opponent’s shoulders.',
      how: ['在中圈面对面站好。|Face off in the centre.', '抢手、抢位置。|Fight for grips and position.', '抱腿或抱身把对手摔倒。|Shoot for the legs or body and take down.', '翻转控制得更多分。|Turn the opponent for more points.', '双肩压地即“绝对胜”。|Pinning both shoulders wins outright.'],
      rules: ['自由式可攻击腿；古典式禁止抱腿和用腿。|Freestyle allows leg attacks; Greco-Roman does not.', '成人两节，每节3分钟。|Seniors wrestle two 3-minute periods.', '双肩同时着地即胜（fall）。|Both shoulders down is a fall.', '摔投按落地方式得2分或4分。|Throws score 2 or 4 by how the opponent lands.', '古典式领先8分、自由式10分提前结束。|An 8-point (Greco) or 10-point (freestyle) lead ends the bout.'],
      score: '摔投2或4分，推出场1分。|2 or 4 for throws, 1 for a step out.',
      fouls: ['违规抱法。|Illegal holds.', '消极逃避。|Passivity.', '拉头发、抓服装。|Hair or clothing grabs.'],
      field: '直径9米圆形垫子，中间比赛区直径7米。|A 9 m round mat with a 7 m wrestling area.', equip: '连体摔跤服、摔跤鞋。|Singlet and wrestling shoes.',
      squad: '按体重分级。|By weight class.', time: '2节×3分钟。|2 × 3 minutes.',
      hist: '人类最古老的运动之一，几乎各大文明都有。|One of the oldest sports, found in almost every civilisation.',
      year: -708, place: ['奥林匹亚, 希腊|Olympia, Greece', 37.64, 21.63],
      comps: ['奥运会|Olympic Games', '世界摔跤锦标赛|World Wrestling Championships', '亚运会|Asian Games'],
      safety: '在垫子上、有教练时练习，学会安全落地。|Only on mats with a coach; learn to fall.',
      tips: ['重心比对手低。|Stay lower than your opponent.', '先练步法和抢手。|Drill stance and hand-fighting.', '颈部力量要练好。|Strengthen your neck.'],
      quiz: [['怎样直接获胜？|What wins outright?', '让对手双肩着地|Pinning both shoulders', '推出场一次|One step out', '抓头发|Pulling hair', '称为 fall。|A fall.'], ['哪种不能抱腿？|Which forbids leg holds?', '古典式|Greco-Roman', '自由式|Freestyle', '都可以|Neither', '也不能用腿做动作。|Legs cannot be used either.'], ['垫子形状？|Mat shape?', '圆形|Round', '长方形|Rectangle', '三角形|Triangle', '直径9米。|Nine metres across.']],
      calls: [['古典式比赛中抱对手大腿。|Grabbing a thigh in Greco-Roman.', true, '古典式禁止。|Not allowed.'], ['自由式抱双腿放倒对手。|A double-leg takedown in freestyle.', false, '合法得分。|Legal.'], ['一直后退不交手。|Backing away all the time.', true, '消极。|Passivity.']],
      body: ['世界摔跤联合会 UWW 国际摔跤规则|United World Wrestling International Wrestling Rules', 'https://cdn.uww.org/2026-01/wrestling_rules.pdf', '摔投分值、出场分、时长、双肩着地、领先结束、垫子尺寸、古典式限制、消极。|Throw points, step out, periods, fall, superiority, mat size, Greco limits, passivity.', '历史为一般知识。|History is general knowledge.'],
      cmp: [1, 9, 9, true], wiki: ['Wrestling', '摔跤'], media: 'freestyle wrestling takedown', ctrlName: '冲抱力量|Shot power', names: ['被压住|Stuffed', '抱摔|Takedown', '抱起过背|Big lift'], results: ['0分|0', '2分|2', '4分|4']
    },
    venue: function (K, V) { hall(K, V); V.field({ w: 10, l: 10, margin: 0.8, tex: 'mat', color: '#1c4fd6', marginColor: '#0b2a6b', y: 0.004, draw: function (g) { g.circle(0, 0, 4.5, { fill: '#d9480f', line: false }); g.circle(0, 0, 3.5, { fill: '#f0c93a', line: false }); g.circle(0, 0, 0.5, { lw: 0.08, color: '#c92a2a' }); } }); }, labels: [['比赛区直径7米|Wrestling area 7 m', [2.8, 0.1, 2], { to: 0 }]],
    base: m(B.low, { y: 0.72, lean: 0.55, head: -0.35, pitch: 0, roll: 0, lift: 0 }),
    startText: '开始：两人进入中圈，握手后摆出低架势。|Start: step into the centre, shake hands and crouch.', engageText: '抢手：低重心推拉，寻找抱腿机会。|Hand-fighting: pushing and pulling low, looking for the legs.', clock: '3:00',
    engage: function (gap) { var lo = m(B.low, { y: 0.72, lean: 0.6, head: -0.4 }); return { a: [[0, m(lo, { p: [0, 0.75], f: 180 })], [1.0, { p: [0, 0.5], RH: ['b', 'ls', [0.02, 0, 0.04]], LH: ['b', 're', [0, 0, 0.04]] }], [2.2, { p: [0.45, 0.25], f: 215 }], [3.4, { p: [-0.3, 0.45], f: 160 }], [4.6, { p: [0, 0.6], f: 180, RH: null, LH: null }]], b: [[0, m(lo, { p: [0, -0.75], f: 0 })], [1.0, { p: [0, -0.45], RH: ['a', 'ls', [0.02, 0, 0.04]], LH: ['a', 're', [0, 0, 0.04]] }], [2.2, { p: [-0.35, -0.4], f: 35 }], [3.4, { p: [0.35, -0.3], f: -20 }], [4.6, { p: [0, -0.6], f: 0, RH: null, LH: null }]], u: [ref(-2.4, 0, 90)] }; },
    score: function (v) {
      var lo = m(B.low, { y: 0.72, lean: 0.6, head: -0.4, p: [0, 0.6], f: 180 }), lob = m(B.low, { y: 0.72, lean: 0.6, head: -0.4, p: [0, -0.6], f: 0 }), legs = { RH: ['b', 'rt', [0.0, -0.22, -0.09]], LH: ['b', 'lt', [0.0, -0.22, -0.09]] };
      var k;
      if (v === 1) k = { a: [[0, lo], [1.3, {}], [1.9, { y: 0.45, lean: 0.9, p: [0, 0.2], rh: [-0.3, 0.6, 0.6], lh: [0.3, 0.6, 0.6] }], [3.0, { y: 0.35, lean: 1.2 }], [4.2, m(lo)]], b: [[0, lob], [1.4, {}], [2.0, { p: [0, -0.75], y: 0.55, lean: 1.1, rf: [-0.3, 0, -0.55], lf: [0.3, 0, -0.55], RH: ['a', 'torso', [-0.14, 0.4, -0.12]], LH: ['a', 'torso', [0.14, 0.4, -0.12]] }], [3.2, {}], [4.2, m(lob, { RH: null, LH: null })]] };
      else if (v === 2) k = { a: [[0, lo], [1.2, {}], [1.8, m({ y: 0.55, lean: 0.85, head: -0.2, p: [0, -0.1] }, legs)], [2.4, { p: [0, -0.35], y: 0.62 }], [3.2, m({ pitch: 1.2, lift: -0.42, p: [0, -0.35], lean: 0.2 }, legs)], [4.6, {}]], b: [[0, lob], [1.8, { p: [0, -0.62] }], [2.4, { lean: -0.3, y: 0.82 }], [3.2, m(B.fallen, { p: [0, -1.35] })], [4.6, {}]] };
      else k = { a: [[0, lo], [1.1, {}], [1.6, m({ y: 0.5, lean: 0.8, p: [0, -0.15] }, legs)], [2.4, m({ y: 0.95, lean: -0.25, p: [0, 0.0] }, legs)], [3.1, { lean: -0.6, p: [0, 0.15], f: 180 }], [3.8, { RH: null, LH: null, y: 0.6, lean: 0.5, f: 80 }], [5.0, m(lo, { f: 100 })]], b: [[0, lob], [1.6, { p: [0, -0.55] }], [2.4, { p: [0, -0.3, -0.35], y: 0.93, lean: 0.4, pitch: 0.6, rf: [-0.3, 0.25, -0.2], lf: [0.3, 0.25, -0.2] }], [3.1, { p: [0, 0.55, 0.3], pitch: 2.6 }], [3.8, m(B.fallen, { p: [1.0, 0.6], f: -60 })], [5.0, {}]] };
      k.u = [ref(-2.4, 0, 90), [3.4, {}], [4.0, v === 1 ? {} : { rh: [-0.24, 2.08, 0.05] }]];
      return m([{ c: '被对手后撤下压（sprawl）挡住，没有得分。|The shot is stuffed by a sprawl. No points.', b: '防住了|Stuffed', col: '#e8590c', sc: say('红 0 : 0 蓝', 'Red 0 : 0 Blue'), t: 2.0, shot: 0.45, hit: false }, { c: '下潜抱双腿，往前顶把对手放倒，得2分！|Level change, grab both legs and drive: a two-point takedown!', b: '+2 分|+2', col: '#2f9e44', sc: say('红 2 : 0 蓝', 'Red 2 : 0 Blue'), t: 3.2, win: true, shot: 0.62 }, { c: '抱起对手抛向身后，大摔投得4分！|Lift and throw the opponent over: a four-point move!', b: '大摔 +4|Big throw +4', col: '#2f9e44', sc: say('红 4 : 0 蓝', 'Red 4 : 0 Blue'), t: 3.8, win: true, shot: 0.5, d: 6 }][v - 1], { cho: k });
    },
    foul: { c: '犯规示例：抓对手的连体服借力。裁判喊停警告。|Foul: grabbing the opponent’s singlet. The referee stops and cautions.', banner: [[2.4, '抓衣服：警告|Grabbing the singlet: caution', '#d6336c']], snd: [[2.3, 'whistle']],
      cho: foulStop({ a: [[0, m(B.low, { p: [0, 0.6], f: 180 })], [1.4, { p: [0, 0.3], RH: ['b', 'torso', [0.1, 0.5, 0.15]] }], [2.2, { p: [0.15, 0.5] }], [3.2, m(B.attn, { RH: null, p: [0, 1.0] })]], b: [[0, m(B.low, { p: [0, -0.6], f: 0 })], [1.4, { p: [0, -0.3] }], [2.2, { p: [0.15, -0.12], lean: 0.75 }], [3.2, m(B.attn, { p: [0, -1.0] })]] }) },
    endText: '结束：分高者胜（或双肩压地），裁判举起胜者的手。|The end: more points, or a fall, wins. The referee raises the hand.'
  });

  /* ---------- fencing ---------- */
  var EN = { b: 'stand', y: 0.8, lean: 0.05, twist: -0.75, rh: [-0.12, 1.18, 0.55], lh: [0.35, 1.6, -0.28], rf: [-0.05, 0, 0.42], lf: [0.12, 0, -0.36], dir: [0, 0.05, 1], pitch: 0, roll: 0, lift: 0 };
  var LUNGE = { y: 0.66, lean: 0.22, twist: -1.0, rh: [-0.08, 1.3, 0.92], lh: [0.55, 0.9, -0.55], rf: [-0.05, 0, 0.98], lf: [0.12, 0, -0.55], dir: [0, 0.0, 1] };
  var SAL = { b: 'attn', rh: [-0.08, 1.45, 0.32], lh: [0.3, 0.9, -0.1], dir: [0, 1, 0.05] };
  duel({
    a: { suit: '#f8f9fa', shoes: '#f8f9fa', eq: { type: 'sword' } }, b: { suit: '#eef1f6', shoes: '#f8f9fa', eq: { type: 'sword' } }, gap: 1.35, hitSound: 'clash', dist: 6.4, base: EN, hold: { rh: [-0.3, 0.9, 0.2], dir: [0, -0.4, 1] },
    info: {
      id: 'fencing', fam: 'combat', region: 'europe', e: '🤺', n: '击剑|Fencing',
      what: '在窄长剑道上用剑刺击（佩剑还可劈）对方得分。|Score touches with a blade on a long narrow strip.',
      how: ['行剑礼，戴上面罩。|Salute, then mask on.', '摆实战姿势“En garde”。|Come on guard.', '前进、后退、弓步进攻。|Advance, retreat and lunge.', '挡开后立刻还击。|Parry and riposte.', '电子裁判器亮灯确认击中。|Lights on the scoring machine show hits.'],
      rules: ['三个剑种：花剑、重剑、佩剑。|Three weapons: foil, épée, sabre.', '剑道长14米、宽1.5米。|The piste is 14 m by 1.5 m.', '小组赛先中5剑，淘汰赛15剑。|Pool bouts to 5 touches, knock-outs to 15.', '花剑佩剑讲“优先权”；重剑可互中。|Foil and sabre use right of way; épée allows double hits.', '佩剑有效部位在腰以上。|Sabre target is everything above the hips.'],
      score: '每次有效击中得1分。|One point per valid touch.',
      fouls: ['身体冲撞（花剑、佩剑）。|Body contact.', '两脚出剑道边线。|Stepping off the side.', '用非持剑手遮挡。|Covering with the off hand.'],
      field: '剑道长14米、宽1.5米，两端有延长区。|A 14 × 1.5 m piste with run-offs.', equip: '面罩、击剑服、手套、电子剑。|Mask, jacket, glove, electric weapon.',
      squad: '个人与3人团体。|Individual and teams of three.', time: '淘汰赛3局×3分钟。|Knock-outs: three 3-minute periods.',
      hist: '从欧洲剑术发展为运动；1896年首届现代奥运会就有。|Sport grew from European swordsmanship; in the 1896 Olympics.',
      year: 1896, place: ['巴黎, 法国|Paris, France', 48.86, 2.35],
      comps: ['奥运会|Olympic Games', '世界击剑锦标赛|World Fencing Championships', '亚运会|Asian Games'],
      safety: '没穿全套防护、没戴面罩绝不能持剑对打。|Never cross blades without a mask and full kit.',
      tips: ['脚步比手更重要。|Footwork matters most.', '弓步后能迅速收回。|Recover quickly from a lunge.', '用手指控制剑尖。|Guide the point with your fingers.'],
      quiz: [['哪个剑种可以两人同时得分？|Which weapon allows double hits?', '重剑|Épée', '花剑|Foil', '佩剑|Sabre', '两人都亮灯各得一分。|Both score.'], ['剑道多长？|Piste length?', '14米|14 m', '5米|5 m', '50米|50 m', '宽1.5米。|And 1.5 m wide.'], ['淘汰赛打到几剑？|Touches in a knock-out bout?', '15|15', '100|100', '3|3', '小组赛是5剑。|Pools are to 5.']],
      calls: [['佩剑刺中对手大腿。|A sabre hit on the thigh.', false, '不是犯规，但部位无效不得分。|Not a foul, but off target: no point.'], ['用不持剑的手挡开对方剑。|Blocking the blade with the free hand.', true, '犯规。|Not allowed.'], ['两只脚都踏出剑道侧面。|Both feet off the side of the piste.', true, '停止并退让距离。|Halt and lose ground.']],
      body: ['国际剑联 FIE 竞赛规则（技术规则与器材规则）|FIE technical and material rules', 'https://static.fie.org/uploads/39/197428-technical%20rules%20ang.pdf', '剑道尺寸、5剑与15剑、花剑优先权、重剑互中、佩剑有效部位。|Piste size, 5 and 15 touches, foil right of way, épée double hits, sabre target.', '犯规处罚细节和历史为一般知识。画面演示的是重剑。|Penalty detail and history are general knowledge. The scene shows épée.'],
      cmp: [1, 14, 1.5, true], wiki: ['Fencing', '击剑'], media: 'fencing epee olympic', ctrlName: '弓步距离|Lunge distance', names: ['太近被挡|Parried', '正好|On target', '太远|Too far'], results: ['被还击|Riposte', '得分|Touch', '刺空|Short']
    },
    gear: { a: [H.cbt.headguard('#343a40')], b: [H.cbt.headguard('#343a40')] },
    venue: function (K, V) { hall(K, V); var M = K.m; K.box(1.5, 0.08, 17.6, M.metal('#9aa3b2'), [0, 0.0, 0], { r: 0 }); [0, -2, 2, -5, 5, -7, 7].forEach(function (z) { K.box(1.5, 0.004, 0.06, M.matte(Math.abs(z) === 7 ? '#c92a2a' : '#f8f9fa'), [0, 0.043, z], { r: 0 }); }); K.box(0.4, 1.0, 0.3, M.matte('#111827'), [-2.4, 0.5, 2.4]); [['#2f9e44', -0.1], ['#e03131', 0.1]].forEach(function (l) { K.ball(0.07, M.gloss(l[0]), [-2.4 + l[1], 1.1, 2.4]); }); },
    labels: [['剑道 14×1.5米|Piste 14 × 1.5 m', [0.9, 0.1, 3.5], { to: 0 }]],
    startText: '开始：举剑行礼，裁判喊“En garde, prêts, allez”。|Start: salute, then "En garde, prêts, allez".', engageText: '步法：一进一退控制距离，剑尖始终指向对手。|Footwork: advance and retreat, point always on the opponent.',
    engage: function () { return { a: [[0, m(EN, { p: [0, 1.55], f: 180 })], [1.0, { p: [0, 1.15] }], [2.0, { p: [0, 1.55] }], [3.0, { p: [0, 1.05], rh: [-0.2, 1.25, 0.6] }], [4.6, { p: [0, 1.35] }]], b: [[0, m(EN, { p: [0, -1.55], f: 0 })], [1.0, { p: [0, -1.9] }], [2.0, { p: [0, -1.25] }], [3.0, { p: [0, -1.65] }], [4.6, { p: [0, -1.35] }]], u: [ref(-2.4, 0, 90)] }; },
    score: function (v) {
      var a = [[0, m(EN, { p: [0, 1.35], f: 180 })], [1.2, {}], [1.9, m(LUNGE, { p: [0, v === 3 ? 1.55 : 0.75] }, v === 2 ? { RH: ['b', 'torso', [0.02, 0.35, 0.95]] } : {})], [2.6, {}], [3.6, m(EN, { RH: null, p: [0, 1.35] })]];
      if (v === 2) a[2][1].RH = null;
      var b = [[0, m(EN, { p: [0, -1.35], f: 0 })], [1.3, {}], [1.85, v === 1 ? { rh: [0.1, 1.3, 0.5], dir: [0.5, 0.3, 0.8] } : { p: [0, v === 3 ? -1.7 : -1.35] }], [2.5, v === 1 ? m(LUNGE, { p: [0, -0.8] }) : v === 2 ? { lean: -0.15 } : {}], [3.6, m(EN, { p: [0, -1.35] })]];
      return m([{ c: '蓝方用剑挡开，立即还击刺中红方。|Blue parries and ripostes straight back onto Red.', b: '格挡还击：蓝得分|Parry-riposte: Blue', col: '#e8590c', sc: say('红 0 : 1 蓝', 'Red 0 : 1 Blue'), t: 2.4, shot: 0.46 }, { c: '弓步直刺：手臂先伸，后腿猛蹬，剑尖点中！|The lunge: arm first, then drive from the back leg. Touch!', b: '击中！+1|Touch! +1', col: '#2f9e44', sc: say('红 1 : 0 蓝', 'Red 1 : 0 Blue'), t: 1.9, win: true, shot: 0.37 }, { c: '距离判断错了：弓步到底还差一点。|Misjudged: the lunge finishes just short.', b: '刺空|Short', col: '#d9480f', sc: say('红 0 : 0 蓝', 'Red 0 : 0 Blue'), t: 1.9, shot: 0.37, hit: false }][v - 1], { cho: { a: a, b: b, u: [ref(-2.4, 0, 90), [3.0, {}], [3.5, v === 3 ? {} : v === 1 ? { lh: [0.8, 1.42, 0.1] } : { rh: [-0.8, 1.42, 0.1] }]] }, cam: { at: [0, 1, 0], az: 90, el: 7, dist: 6.2 } });
    },
    foul: { c: '违规示例：用不持剑的手拨开对方的剑。裁判喊“Halte（停）”。|Fault: pushing the blade away with the free hand. "Halte!"', banner: [[2.3, '手挡剑：犯规|Hand on blade: foul', '#d6336c']], snd: [[2.2, 'whistle']],
      cho: foulStop({ a: [[0, m(EN, { p: [0, 1.1], f: 180 })], [1.5, { p: [0, 0.75], lh: [0.05, 1.3, 0.5] }], [2.0, {}], [3.0, m(EN, { p: [0, 1.4] })]], b: [[0, m(EN, { p: [0, -1.1], f: 0 })], [1.5, { p: [0, -0.8], rh: [-0.05, 1.25, 0.75] }], [2.0, {}], [3.0, m(EN, { p: [0, -1.4] })]] }) },
    endText: '结束：先到规定剑数者胜，摘面罩行礼握手。|The end: first to the target score wins; masks off, salute and shake.'
  });

  /* ---------- sumo ---------- */
  var SHIKI = { b: 'stand', y: 0.55, lean: 0.95, head: -0.7, rh: [-0.18, 0.12, 0.55], lh: [0.18, 0.12, 0.55], rf: [-0.42, 0, -0.05], lf: [0.42, 0, -0.05], pitch: 0, roll: 0, lift: 0 };
  function mawashi(col) { return function (K, g) { var t = K.torus(0.16, 0.055, K.m.matte(col), [0, 0.06, 0], { p: g.torso, rx: PI / 2, shell: true }); t.scale.y = 0.85; K.box(0.14, 0.34, 0.04, K.m.matte(col), [0, -0.1, 0.13], { p: g.torso, shell: true }); }; }
  var SUMO = { shirt: '#d9a679', skin: '#d9a679', shorts: '#d9a679', bare: true, scale: 1.12, hair: '#111111' };
  duel({
    a: m(SUMO), b: m(SUMO, { shirt: '#c99268', skin: '#c99268', shorts: '#c99268' }), u: { shirt: '#7048e8', shorts: '#7048e8' }, gap: 0.55, dist: 6, base: SHIKI,
    info: {
      id: 'sumo', fam: 'combat', region: 'asia', e: '🤼', n: '相扑|Sumo',
      what: '两名力士在土俵上相搏，把对手推出圈或让其身体着地即胜。|Two wrestlers in a ring: force the other out, or to the ground, to win.',
      how: ['撒盐、踏脚、蹲踞等仪式。|Rituals: salt, leg stamps, squat.', '双手触地后同时起身对撞（立合）。|Touch down, then charge together (tachiai).', '抓腰带推、拉、摔。|Grip the belt to push, pull and throw.', '把对手逼出土俵。|Drive the opponent out.', '行司宣布胜者。|The gyoji names the winner.'],
      rules: ['脚底以外任何部位先着地者输。|Touching down with anything but the soles loses.', '被推出土俵边界者输。|Stepping outside the ring loses.', '不准握拳打、抓头发、掐喉。|No punching with a fist, hair-pulling or choking.', '不准踢胸腹、戳眼。|No kicks to the body or eye pokes.', '开始前双手要在分界线后触地。|Hands must touch behind the start line.'],
      score: '一回合定胜负。|A single bout decides it.',
      fouls: ['拳打、掐喉、抓发。|Punching, choking, grabbing hair.', '抓腰带前面的下垂部分。|Grabbing the front pouch.', '抢跑（matta）要重来。|A false start is restarted.'],
      field: '土俵直径约4.55米，稻草圈界。|A ring about 4.55 m across, marked with straw bales.', equip: '腰带（mawashi）。|The belt (mawashi).',
      squad: '个人，业余有团体赛。|Individual; amateurs also have team events.', time: '多数回合几秒到一分钟。|Most bouts last seconds to a minute.',
      hist: '有一千五百年以上历史的日本传统，与神道仪式相关。|A Japanese tradition over 1,500 years old, tied to Shinto rites.',
      year: 700, place: ['东京两国, 日本|Ryogoku, Tokyo, Japan', 35.7, 139.79],
      comps: ['大相扑六场本场所|Six grand tournaments a year', '世界相扑锦标赛（业余）|World Sumo Championships (amateur)', '世界运动会|The World Games'],
      safety: '撞击很猛，只能在教练指导下练习。|Heavy collisions: train only under supervision.',
      tips: ['重心低、脚不离地滑步。|Stay low and slide your feet.', '抓到腰带更有利。|A belt grip gives control.', '每天练四股踏。|Practise shiko stamps.'],
      quiz: [['怎样算输？|How do you lose?', '出圈或脚底外着地|Out of the ring or touching down', '流汗|Sweating', '后退一步|Stepping back', '一旦触地即分胜负。|The moment you touch, it is over.'], ['裁判叫什么？|The referee is called?', '行司 gyoji|Gyoji', '主裁 umpire|Umpire', '教练|Coach', '穿传统服装。|Wears traditional robes.'], ['能用拳头打吗？|May you punch?', '不能|No', '能|Yes', '只打身体|Body only', '属于禁手。|It is kinjite.']],
      calls: [['用张开的手掌推对手胸口。|Open-hand thrusts to the chest.', false, '合法的“突张”。|Legal thrusts.'], ['握拳打对手脸。|A closed-fist punch.', true, '禁手，判负。|Forbidden.'], ['对手还没出圈，自己的手先撑地。|Your hand touches the ground first.', true, '判负。|You lose.']],
      body: ['国际相扑联盟 IFS 裁判规程|International Sumo Federation refereeing regulations', 'http://ifs-sumo.org/documents/E_1_regulations_202409.pdf', '胜负判定、禁手、立合与抢跑、裁判组。|How bouts are lost, forbidden moves, tachiai and false starts, officials.', '土俵直径、仪式和历史为一般知识（业余规则与大相扑略有不同）。|Ring size, rituals and history are general knowledge; amateur rules differ a little from professional.'],
      cmp: [1, 4.55, 4.55, false], wiki: ['Sumo', '相扑'], media: 'sumo wrestling bout', ctrlName: '立合冲力|Charge', names: ['太弱|Weak', '凶猛|Strong', '变化摔|Sidestep'], results: ['被推出|Pushed out', '寄切|Force out', '上手投|Belt throw']
    },
    gear: { a: [mawashi('#c92a2a')], b: [mawashi('#1c4fd6')] },
    venue: function (K, V) { hall(K, V); var M = K.m; K.box(5.6, 0.36, 5.6, M.matte('#c9a36a'), [0, -0.19, 0], { r: 0.1 }); K.cyl(2.275, 2.275, 0.012, M.matte('#e0c088'), [0, 0.0, 0], { seg: 64 }); K.torus(2.3, 0.065, M.matte('#b8934e'), [0, 0.03, 0], { rx: PI / 2 }); [-0.42, 0.42].forEach(function (z) { K.box(0.9, 0.012, 0.07, M.matte('#f8f9fa'), [0, 0.012, z], { r: 0 }); });
      [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6]].forEach(function (p, i) { K.cyl(0.07, 0.07, 3.4, M.gloss(['#2f9e44', '#c92a2a', '#f8f9fa'][i]), [p[0], 1.6, p[1]]); }); },
    labels: [['土俵 直径约4.55米|Ring about 4.55 m', [1.8, 0.15, 1.6], { to: 0 }], ['仕切线|Start line', [0.7, 0.1, 0.42], { to: 0 }]],
    startText: '开始：两人蹲下，拳头触地，气息一致后同时起身。|Start: both crouch, fists to the clay, and rise together.', engageText: '立合：同时猛冲对撞，抢抓腰带。|Tachiai: a head-on charge and a fight for the belt.',
    engage: function () { var g = { y: 0.74, lean: 0.55, head: -0.3, rf: [-0.34, 0, -0.25], lf: [0.34, 0, 0.2] }; return { a: [[0, m(SHIKI, { p: [0, 0.75], f: 180 })], [1.2, {}], [1.7, m(g, { p: [0, 0.32], RH: ['b', 'body', [0.17, 0.07, 0.04]], LH: ['b', 'body', [-0.17, 0.07, 0.04]] })], [3.0, { p: [0.12, 0.45] }], [4.6, { p: [-0.1, 0.25] }]], b: [[0, m(SHIKI, { p: [0, -0.75], f: 0 })], [1.2, {}], [1.7, m(g, { p: [0, -0.32], RH: ['a', 'body', [0.17, 0.07, 0.04]], LH: ['a', 'body', [-0.17, 0.07, 0.04]] })], [3.0, { p: [0.1, -0.2] }], [4.6, { p: [-0.1, -0.42] }]], u: [ref(-2.6, 0, 90), [1.2, { rh: [-0.2, 1.4, 0.6] }], [2.0, { p: [-1.9, 0.3] }]] }; },
    engageExtra: { shot: 0.42, snd: [[1.6, 'thud']] },
    score: function (v) {
      var g = { y: 0.72, lean: 0.62, head: -0.3, rf: [-0.34, 0, -0.3], lf: [0.34, 0, 0.2] }, A2 = { RH: ['b', 'body', [0.17, 0.07, 0.04]], LH: ['b', 'body', [-0.17, 0.07, 0.04]] }, B2 = { RH: ['a', 'body', [0.17, 0.07, 0.04]], LH: ['a', 'body', [-0.17, 0.07, 0.04]] };
      var k;
      if (v === 1) k = { a: [[0, m(g, A2, { p: [0, 0.32], f: 180 })], [1.0, { p: [0, 0.6] }], [2.6, { p: [0, 1.7], lean: 0.2 }], [3.4, { p: [0, 2.6], y: 0.9, lean: -0.3 }]], b: [[0, m(g, B2, { p: [0, -0.32], f: 0 })], [1.0, { p: [0, -0.02] }], [2.6, { p: [0, 1.05] }], [3.4, { p: [0, 1.85] }]] };
      else if (v === 2) k = { a: [[0, m(g, A2, { p: [0, 0.32], f: 180 })], [1.0, { p: [0, 0.0] }], [2.6, { p: [0, -1.1] }], [3.4, { p: [0, -1.85] }]], b: [[0, m(g, B2, { p: [0, -0.32], f: 0 })], [1.0, { p: [0, -0.62] }], [2.6, { p: [0, -1.72], lean: 0.2 }], [3.4, { p: [0, -2.6], y: 0.9, lean: -0.3 }]] };
      else k = { a: [[0, m(g, A2, { p: [0, 0.32], f: 180 })], [1.0, {}], [1.8, { p: [0.45, 0.1], f: 250, twist: -0.6 }], [2.6, { f: 300, lean: 0.8 }], [3.6, { RH: null, LH: null, f: 320, y: 0.75, lean: 0.4 }]], b: [[0, m(g, B2, { p: [0, -0.32], f: 0 })], [1.0, {}], [1.8, { p: [-0.2, -0.2], f: 40, roll: 0.3 }], [2.6, { p: [-0.55, 0.45], roll: 1.1, lift: -0.3, RH: null, LH: null }], [3.2, { p: [-0.85, 0.85], roll: 1.55, lift: -0.72, y: 0.93 }]] };
      k.u = [ref(-2.2, 0.3, 90), [3.4, {}], [4.0, { rh: [-0.8, 1.42, 0.1] }]];
      return m([{ c: '冲力不够：被对手一路推出土俵。|A weak charge: driven straight back out of the ring.', b: '被推出：蓝胜|Pushed out: Blue wins', col: '#e8590c', sc: say('蓝胜', 'Blue wins'), t: 3.0, shot: 0.6 }, { c: '寄切：贴紧对手抓住腰带，一步步逼出圈外！|Yorikiri: chest to chest with a belt grip, march them out!', b: '寄切：红胜！|Force out: Red wins!', col: '#2f9e44', sc: say('红胜（寄切）', 'Red wins by yorikiri'), t: 3.0, win: true, shot: 0.6 }, { c: '上手投：侧身转腰，借腰带把对手摔倒！|Belt throw: turn aside and pull the opponent down!', b: '上手投：红胜！|Belt throw: Red wins!', col: '#2f9e44', sc: say('红胜（上手投）', 'Red wins by uwatenage'), t: 3.0, win: true, shot: 0.6 }][v - 1], { cho: k, cam: { at: [0, 0.6, v === 1 ? 1.4 : v === 2 ? -1.5 : 0], az: 80, el: 24, dist: 8.2 } });
    },
    foul: { c: '违规示例：没等对方就抢先起身（matta），重新来过。|Fault: charging early (matta). They reset and start again.', banner: [[2.0, '抢跑：重来 Matta|False start: matta', '#d6336c']], snd: [[1.9, 'whistle']],
      cho: foulStop({ a: [[0, m(SHIKI, { p: [0, 0.75], f: 180 })], [1.2, {}], [1.6, { y: 0.8, lean: 0.4, p: [0, 0.2] }], [2.4, {}], [3.6, m(SHIKI, { p: [0, 0.75] })]], b: [[0, m(SHIKI, { p: [0, -0.75], f: 0 })], [4.5, {}]] }) },
    endText: '结束：胜者蹲踞受礼，双方回位行礼。|The end: the winner crouches to receive the call; both return and bow.'
  });

  /* ---------- kendo ---------- */
  var CH = { b: 'stand', y: 0.88, lean: 0.04, twist: 0, rh: [-0.02, 1.05, 0.42], rf: [-0.1, 0, 0.18], lf: [0.12, 0, -0.18], dir: [0, 0.62, 0.78], pitch: 0, roll: 0, lift: 0 };
  var UPS = { rh: [-0.02, 1.86, 0.18], dir: [0, 0.75, -0.66] };
  var MEN = { y: 0.82, lean: 0.14, rh: [-0.02, 1.42, 0.66], dir: [0, 0.12, 1], rf: [-0.1, 0, 0.62], lf: [0.12, 0, -0.3] };
  duel({
    a: { suit: '#14223f', bare: true, gloves: '#0b1428', two: true, eq: { type: 'shinai' } }, b: { suit: '#14223f', bare: true, gloves: '#0b1428', two: true, eq: { type: 'shinai' } }, u: { shirt: '#1d2b45', shorts: '#868e96' }, gap: 1.05, hitSound: 'clash', base: CH, hold: { rh: [-0.2, 0.95, 0.3], dir: [0, 0.2, 1] },
    info: {
      id: 'kendo', fam: 'combat', region: 'asia', e: '⚔️', n: '剑道|Kendo',
      what: '戴护具用竹刀击打指定部位的日本剑术。|Japanese fencing with bamboo swords, striking set targets in armour.',
      how: ['行礼，蹲踞拔刀。|Bow and crouch to draw.', '中段架对峙。|Face off in the middle guard.', '上步挥击面、手、胴，或刺喉。|Strike head, wrist, torso or thrust the throat.', '击中同时大声喊出部位并保持气势。|Shout and follow through with spirit.', '先取两分者胜。|First to two points wins.'],
      rules: ['有效部位：面、笼手、胴、突。|Targets: men, kote, do, tsuki.', '要有气势、姿势正确、用刀身前段并保持“残心”。|A point needs spirit, posture, the right part of the blade and zanshin.', '三名裁判，两面旗即有效。|Three referees; two flags make a point.', '比赛5分钟，加时3分钟。|Five minutes, three-minute extensions.', '出界两次对方得一分。|Two fouls such as stepping out give the opponent a point.'],
      score: '三本胜负：先得2分者胜。|Best of three points.',
      fouls: ['出场。|Stepping out of the court.', '竹刀掉落。|Dropping the sword.', '绊、推等违规动作。|Tripping or improper pushing.'],
      field: '9到11米见方的场地，木地板。|A wooden court 9–11 m a side.', equip: '竹刀、面、胴、笼手、垂。|Shinai, mask, breastplate, gauntlets, waist guard.',
      squad: '个人赛与5人团体赛。|Individual and five-person teams.', time: '5分钟。|Five minutes.',
      hist: '由日本武士剑术演变，19至20世纪定型为现代剑道。|Developed from samurai swordsmanship into the modern sport in the 1800s–1900s.',
      year: 1920, place: ['东京, 日本|Tokyo, Japan', 35.68, 139.75],
      comps: ['世界剑道锦标赛|World Kendo Championships', '全日本剑道锦标赛|All Japan Championships', '世界武搏运动会|World Combat Games'],
      safety: '竹刀要检查有无裂刺，对打必须穿护具。|Check the shinai for splinters; always wear armour.',
      tips: ['素振（空挥）天天练。|Practise swings daily.', '步法是“送足”。|Glide with suriashi footwork.', '礼仪和技术一样重要。|Etiquette matters as much as technique.'],
      quiz: [['哪个不是有效部位？|Which is not a target?', '腿|Legs', '面|Head', '胴|Torso', '另有笼手和突。|Plus wrist and throat.'], ['几名裁判？|How many referees?', '3名|3', '1名|1', '7名|7', '两面旗算有效。|Two flags decide.'], ['竹刀用什么做？|The sword is made of?', '竹子|Bamboo', '钢|Steel', '塑料管|Plastic pipe', '名叫 shinai。|It is called a shinai.']],
      calls: [['击中面部但没有气势和残心。|A hit without spirit or follow-through.', false, '不算犯规，但不给分。|No foul, but no point.'], ['一只脚完全踏到场外。|One foot fully outside the line.', true, '出界（jogai）。|Jogai.'], ['故意绊倒对手。|Tripping the opponent.', true, '违规。|A foul.']],
      body: ['国际剑道联盟 FIK 比赛与裁判规则|International Kendo Federation shiai and shinpan regulations', 'https://www.kendo-fik.org/wp-content/uploads/2025/04/Regulations-of-Kendo-Shiai-and-Shinpan-EN_Jul2023.pdf', '场地、有效部位、有效打突定义、时长、三本胜负、三名裁判、出界。|Court, targets, a valid strike, duration, best of three, referees, jogai.', '历史与护具说明为一般知识。|History and equipment notes are general knowledge.'],
      cmp: [1, 11, 11, false], wiki: ['Kendo', '剑道'], media: 'kendo tournament', ctrlName: '击打|Strike', names: ['打偏到肩|Off target', '面|Men (head)', '笼手|Kote (wrist)'], results: ['无效|No point', '面一本|Men', '笼手一本|Kote']
    },
    gear: { a: [H.cbt.headguard('#22262e'), H.cbt.trunk('#7a1f1f')], b: [H.cbt.headguard('#22262e'), H.cbt.trunk('#1b1f27')] },
    venue: function (K, V) { hall(K, V); V.field({ w: 10, l: 10, margin: 1.5, tex: 'wood', color: '#e0b477', y: 0.004, draw: function (g) { g.box(0, 0, 10, 10, { lw: 0.08, color: '#ffffff' }); g.line(-0.25, 0, 0.25, 0, 0.06); g.line(0, -0.25, 0, 0.25, 0.06); g.line(-0.3, 1.4, 0.3, 1.4, 0.06); g.line(-0.3, -1.4, 0.3, -1.4, 0.06); } }); },
    labels: [['场地 9–11米|Court 9–11 m', [3.4, 0.1, 3.4], { to: 0 }]],
    startText: '开始：相互行礼，上前拔竹刀，蹲踞后起立。|Start: bow, step up with swords, crouch and rise.', engageText: '对峙：剑尖相触试探，保持中段。|Sword tips touch and probe from the middle guard.', clock: '5:00',
    engage: function () { return { a: [[0, m(CH, { p: [0, 1.25], f: 180 })], [1.0, { p: [0, 1.0], rh: [0.05, 1.08, 0.45] }], [2.0, { p: [0.3, 1.0], f: 195, dir: [0.15, 0.62, 0.77] }], [3.2, { p: [-0.3, 1.0], f: 165, dir: [-0.15, 0.62, 0.77] }], [4.6, { p: [0, 1.05], f: 180, dir: [0, 0.62, 0.78] }]], b: [[0, m(CH, { p: [0, -1.25], f: 0 })], [1.0, { p: [0, -1.0] }], [2.0, { p: [-0.3, -1.0], f: 15 }], [3.2, { p: [0.3, -1.0], f: -15, rh: [0.04, 1.1, 0.42] }], [4.6, { p: [0, -1.05], f: 0 }]], u: [ref(-2.6, 0, 90)] }; },
    score: function (v) {
      var hit = v === 1 ? { rh: [-0.2, 1.32, 0.66], dir: [-0.22, 0.05, 1] } : v === 3 ? { rh: [-0.05, 1.12, 0.66], dir: [0.08, -0.05, 1] } : {};
      var a = [[0, m(CH, { p: [0, 1.05], f: 180 })], [1.0, {}], [1.5, m(UPS, { p: [0, 0.9] })], [1.95, m(MEN, hit, { p: [0, 0.55] })], [2.4, {}], [3.3, { p: [0.7, -0.6], rh: [-0.02, 1.2, 0.5], dir: [0, 0.4, 0.9] }], [4.4, m(CH, { p: [0.4, -1.5], f: 0 })]];
      var b = [[0, m(CH, { p: [0, -1.05], f: 0 })], [1.7, {}], [2.2, { lean: -0.1, p: [0, -1.1] }], [3.3, {}], [4.4, { p: [-0.1, -0.2], f: 165 }]];
      return m([{ c: '打到了肩上，不是有效部位，裁判挥旗表示无效。|It lands on the shoulder, not a target. Flags wave it off.', b: '无效|No point', col: '#e8590c', sc: say('红 0 : 0 蓝', 'Red 0 : 0 Blue') }, { c: '上步挥刀正中面部，大喊“面！”，穿过对手保持残心。|Step in and strike the head with a shout of "Men!", then carry through.', b: '面！一本|Men! Point', col: '#2f9e44', sc: say('红 1 : 0 蓝', 'Red 1 : 0 Blue'), win: true }, { c: '趁对手抬手，一击打中手腕护具：“笼手！”|As the wrists rise, a crisp cut to the gauntlet: "Kote!"', b: '笼手！一本|Kote! Point', col: '#2f9e44', sc: say('红 1 : 0 蓝', 'Red 1 : 0 Blue'), win: true }][v - 1], { cho: { a: a, b: b, u: umpFlag(2.6, v === 1 ? 'none' : 'up') }, t: 1.95, shot: 0.365, cam: { at: [0, 1.1, 0], az: 88, el: 8, dist: 5.2 } });
    },
    foul: { c: '违规示例：后退时一只脚踏出边线。两次反则对方得分。|Foul: stepping back out of the court. Two fouls give the opponent a point.', banner: [[2.4, '出场 反则|Out of bounds: foul', '#d6336c']], snd: [[2.3, 'whistle']], cam: { at: [0, 0.9, -4.4], az: 66, el: 16, dist: 6 },
      cho: { a: [[0, m(CH, { p: [0, -2.6], f: 180 })], [1.6, { p: [0, -3.6] }], [2.4, {}]], b: [[0, m(CH, { p: [0, -4.0], f: 0 })], [1.6, { p: [0, -4.9] }], [2.2, { p: [0, -5.3], lean: -0.15 }]], u: [ref(-2.4, -4.2, 90), [2.4, { rh: [-0.24, 2.08, 0.05] }]] } },
    endText: '结束：收刀行礼，先得两分者胜。|The end: swords sheathed, bows; first to two points wins.'
  });

  /* ---------- capoeira and wushu: performance, built step by step ---------- */
  var GINGA_R = { b: 'stand', y: 0.72, lean: 0.35, twist: 0.3, rh: [-0.35, 1.0, 0.1], lh: [0.02, 1.38, 0.4], rf: [-0.28, 0, -0.55], lf: [0.3, 0, 0.12], pitch: 0, roll: 0, lift: 0 };
  var GINGA_L = { b: 'stand', y: 0.72, lean: 0.35, twist: -0.3, lh: [0.35, 1.0, 0.1], rh: [-0.02, 1.38, 0.4], lf: [0.28, 0, -0.55], rf: [-0.3, 0, 0.12], pitch: 0, roll: 0, lift: 0 };
  var DUCK = { y: 0.42, lean: 0.75, head: -0.3, rh: [-0.45, 0.15, 0.3], lh: [0.2, 1.05, 0.3], rf: [-0.4, 0, -0.1], lf: [0.4, 0, 0.1] };
  function ginga(x, z, f, t0, t1, start) { var out = [], i = start || 0; for (var t = t0; t <= t1 + 0.001; t += 0.65, i++) out.push([t, m(i % 2 ? GINGA_R : GINGA_L, { p: [x, z], f: f })]); return out; }
  var CART = { y: 0.93, lean: 0, twist: 0, rh: [-0.5, 2.0, 0], lh: [0.5, 2.0, 0], rf: [-0.55, 0.1, 0], lf: [0.55, 0.1, 0] };
  H.sport({
    id: 'capoeira', fam: 'combat', region: 'americas', e: '🤸', n: '卡波耶拉（战舞）|Capoeira',
    what: '融合格斗、舞蹈、杂技和音乐的巴西传统，两人在人圈中“对话”。|A Brazilian art mixing fight, dance, acrobatics and music, played inside a circle.',
    how: ['大家围成圈（roda），唱歌打拍子。|Form a circle (roda), sing and clap.', '两人蹲在乐器前握手进场。|Two players crouch by the berimbau and enter.', '以基本步 ginga 不停摆动。|Keep moving with the ginga.', '用踢击和闪避互相“对话”。|Trade kicks and escapes.', '其他人接替上场。|Others cut in to take over.'],
    rules: ['节奏和速度由师傅的乐器决定。|The master’s instrument sets rhythm and pace.', '重在配合与控制，一般不实打。|Control and dialogue matter; blows are usually held back.', '尊重圈内的礼仪和师傅。|Respect the circle’s codes and the mestre.', '不分性别都可参加。|People of any gender take part.'],
    score: '传统的roda不计分；比赛形式各协会不同。|The traditional circle keeps no score; competitions vary by group.',
    fouls: ['恶意踢人。|Kicking to hurt.', '不按节奏硬来。|Ignoring the rhythm.', '不守礼仪插入。|Cutting in without respect.'],
    field: '人围成的圆圈，直径约3–5米。|A circle of people about 3–5 m across.', equip: '单弦琴 berimbau、手鼓、白色练功裤和腰绳。|Berimbau, drums and tambourines; white trousers and cord.',
    squad: '两人对玩，其他人伴奏。|Two play while everyone else makes music.', time: '每组几分钟。|A few minutes per pair.',
    hist: '由被掠到巴西的非洲人及其后代创造，曾被禁止；2014年列入联合国教科文组织非遗。|Created by enslaved Africans and their descendants in Brazil, once banned; UNESCO-listed in 2014.',
    year: 1600, place: ['萨尔瓦多, 巴西|Salvador, Brazil', -12.97, -38.5],
    comps: ['各团体的换绳仪式 batizado|Group grading ceremonies (batizado)', '世界卡波耶拉运动会|World Capoeira Games'],
    safety: '空翻和踢腿要在师傅指导下练；留足空间。|Learn kicks and flips with a teacher and space around you.',
    tips: ['先练好 ginga。|Master the ginga first.', '眼睛始终看着对方。|Never lose sight of your partner.', '也学唱歌和乐器。|Learn the songs and instruments too.'],
    quiz: [['单弦乐器叫什么？|The one-string instrument?', 'berimbau|Berimbau', '二胡|Erhu', '吉他|Guitar', '它带领节奏。|It leads the rhythm.'], ['基本摆步叫？|The basic swaying step?', 'ginga|Ginga', 'kata|Kata', 'dribble|Dribble', '一直不停。|It never stops.'], ['起源地？|Origin?', '巴西（非洲裔传统）|Brazil, from African roots', '日本|Japan', '希腊|Greece', '2014年列入非遗。|UNESCO-listed in 2014.']],
    calls: [['踢腿时对方下蹲闪开。|A kick sails over a ducking partner.', false, '这正是精彩之处。|That is the game.'], ['故意踢中对方头部。|Deliberately kicking the head.', true, '违背礼仪。|Against the code.'], ['在空中做侧手翻闪避。|Escaping with a cartwheel.', false, '常见动作。|A classic move.']],
    body: ['联合国教科文组织 非物质文化遗产（无单一管理机构）|UNESCO Intangible Cultural Heritage (no single governing body)', 'https://ich.unesco.org/RL/00892', '人圈形式、两人对阵、歌唱拍手打击乐、师傅职责、不分性别。|The circle, two players, singing and percussion, the master’s role, open to all.', '礼仪细节、尺寸、历史年份为一般知识。|Etiquette detail, size and dates are general knowledge.'],
    cmp: [1, 5, 5, false], wiki: ['Capoeira', '卡波耶拉'], media: 'capoeira roda', ctrlName: '闪避方式|Escape', names: ['慢半拍|Late', '下蹲 esquiva|Duck', '侧手翻 aú|Cartwheel'], out: function (v) { return [['结果|Result', ['被轻轻扫到|Brushed', '漂亮闪过|Clean escape', '翻身绕开|Flips away'][v - 1]], ['圈内反应|The circle', ['笑声|Laughter', '喝彩|Cheers', '热烈喝彩|Big cheers'][v - 1]]]; },
    view: { at: [0, 0.8, 0], dist: 7, az: 66, el: 27 }, top: { dist: 16 }, ump: [-3.4, 1.8, 0.5], eye: 'a', eyeAt: 'b', sound: 'crowd', hitSound: 'clack', shadow: 8, close: { follow: 'a', az: 84, el: 10, dist: 4.4 },
    players: [{ id: 'a', pos: [0, 0.9], face: 180, shirt: '#f8f9fa', shorts: '#f8f9fa', long: true, bare: true, i: 0 }, { id: 'b', pos: [0, -0.9], face: 0, shirt: '#ffd43b', shorts: '#f8f9fa', long: true, bare: true, i: 3 }].concat([125, 160, 200, 235, 270, 305, 340, 15].map(function (deg, i) { var a = deg * PI / 180; return { id: 'c' + i, pos: [Math.sin(a) * 2.9, Math.cos(a) * 2.9], face: a * 180 / PI + 180, shirt: i % 2 ? '#f8f9fa' : '#2f9e44', shorts: '#f8f9fa', long: true, bare: true, noDisc: true, i: i }; })),
    venue: function (K, V) {
      V.ground({ tex: 'concrete', color: '#d9c7a8', size: 80 }); V.field({ w: 9, l: 9, margin: 0, tex: 'concrete', color: '#e8d8b8', y: 0.004, draw: function (g) { g.circle(0, 0, 2.4, { lw: 0.12, color: '#f8f9fa' }); } });
      var M = K.m;
      for (var i = 0; i < 7; i++) { var x = -10 + i * 3.4, h = 2.6 + H.rnd(i) * 1.6; K.box(3, h, 1.2, M.matte(['#f4a261', '#e9c46a', '#8ab6d6', '#e76f51'][i % 4]), [x, h / 2, -7.5]); K.box(0.8, 1, 0.1, M.matte('#495057'), [x, 1.1, -6.85]); }
      K.label('人圈 roda|The circle (roda)', [0, 0.15, 2.6], { to: 0 }); K.label('berimbau 单弦琴|Berimbau', [-2.9, 2.0, 0], { to: 0 });
      H.cbt.go(K, {}, null);
      var bb = K.group([0, 0, 0]); K.rod([-2.75, 0.5, 0.05], [-2.55, 2.0, 0.05], 0.018, M.wood('#b5793f'), { p: bb }); K.rod([-2.75, 0.5, 0.06], [-2.55, 2.0, 0.06], 0.004, M.metal('#cbd5e1'), { p: bb }); K.ball(0.13, M.wood('#8a5226'), [-2.66, 0.85, 0.1], { p: bb });
    },
    play: function (v) {
      var clap = [0.6, 1.25, 1.9, 2.55, 3.2, 3.85, 4.5].map(function (t) { return [t, 'clack']; });
      function ring() { var o = {}; for (var i = 0; i < 8; i++) { var list = [[0, { b: 'stand', rh: [-0.1, 1.2, 0.3], lh: [0.1, 1.2, 0.3] }]]; for (var t = 0.33; t < 5.6; t += 0.65) { list.push([t, { rh: [-0.02, 1.2, 0.32], lh: [0.02, 1.2, 0.32] }]); list.push([t + 0.32, { rh: [-0.2, 1.2, 0.3], lh: [0.2, 1.2, 0.3] }]); } o['c' + i] = list; } return o; }
      function step(a, b) { var o = ring(); o.a = a; o.b = b; return o; }
      var t = 2.0;
      var KICK = m(B.kickHead, { tilt: 0.35 });
      var aKick = [[0, m(GINGA_L, { p: [0, 0.75], f: 180 })], [0.65, m(GINGA_R, { p: [0, 0.7] })], [1.3, m(B.chamber, { p: [0, 0.55], f: 120 })], [t, m(KICK, { p: [0, 0.45], f: 180 })], [2.6, { f: 250 }], [3.3, m(GINGA_R, { p: [0, 0.75], f: 180 })], [4.2, m(GINGA_L)]];
      var bDodge = v === 3 ? [[0, m(GINGA_R, { p: [0, -0.75], f: 0 })], [1.0, m(GINGA_L)], [1.45, m(CART, { p: [0.15, -0.95], f: 0, roll: 0.9 })], [t, m(CART, { p: [0.9, -0.95], roll: PI })], [2.55, m(CART, { p: [1.6, -0.9], roll: PI * 1.7 })], [3.0, m(GINGA_R, { p: [1.7, -0.8], roll: PI * 2, f: -50 })], [4.2, { roll: PI * 2 }]]
        : [[0, m(GINGA_R, { p: [0, -0.75], f: 0 })], [0.9, m(GINGA_L)], [v === 2 ? t - 0.25 : t + 0.1, v === 2 ? m(DUCK, { p: [0, -0.7] }) : m(GINGA_R)], [v === 2 ? t + 0.6 : t + 0.5, v === 2 ? {} : m(B.hit)], [3.6, m(GINGA_L, { p: [0, -0.75] })]];
      return [
        { d: 5.2, c: '开场：两人蹲在单弦琴前，握手进入人圈。|Opening: both crouch by the berimbau, touch hands and enter the circle.', shot: 0.4, score: [[0, say('roda 开始', 'The roda begins')]], snd: clap, cho: step([[0, m(DUCK, { b: 'stand', p: [-1.9, 0.45], f: -90 })], [2.2, { rh: [-0.2, 0.9, 0.55] }], [3.0, {}], [3.8, m(GINGA_L, { p: [-0.9, 0.7], f: 140 })], [5.0, { p: [0, 0.75], f: 180 }]], [[0, m(DUCK, { b: 'stand', p: [-1.9, -0.45], f: -90 })], [2.2, { rh: [-0.2, 0.9, 0.55] }], [3.0, {}], [3.8, m(GINGA_R, { p: [-0.9, -0.7], f: 40 })], [5.0, { p: [0, -0.75], f: 0 }]]) },
        { d: 5.2, c: 'ginga：左右脚轮换后撤，身体摇摆，永不停下。|Ginga: alternate stepping back, swaying, never still.', shot: 0.5, snd: clap, cho: step(ginga(0, 0.85, 180, 0, 5.2), ginga(0, -0.85, 0, 0, 5.2, 1)), cam: { at: [0, 0.9, 0], az: 82, el: 10, dist: 5.4 } },
        { d: 5.4, c: ['反应慢了半拍，被脚背轻轻扫到。|Half a beat late: brushed by the foot.', '弧线踢扫来，对手下蹲（esquiva）轻松闪过！|A crescent kick sweeps over as the partner ducks (esquiva)!', '对手做侧手翻（aú）翻出踢腿范围！|The partner cartwheels (aú) out of range!'][v - 1], slow: 0.55, shot: t / 5.4, snd: [[t, v === 1 ? 'thud' : 'swish'], [t + 0.8, 'cheer']], banner: [[t + 0.7, ['被扫到|Brushed', '漂亮闪避！|Clean escape!', '翻身躲开！|Cartwheel away!'][v - 1], v === 1 ? '#e8590c' : '#2f9e44']], cho: step(aKick, bDodge), cam: { at: [0.2, 0.9, -0.2], az: 78, el: 12, dist: 5 } },
        { d: 5, c: '违规示例：脱离节奏硬踢对方，师傅敲停。|Against the code: a hard kick meant to hurt. The master stops the game.', shot: 0.45, banner: [[2.4, '恶意踢击：叫停|Rough play: stopped', '#d6336c']], snd: [[1.6, 'thud'], [2.3, 'whistle']], cho: step([[0, m(GINGA_R, { p: [0, 0.75], f: 180 })], [1.0, m(B.chamber, { p: [0, 0.5] })], [1.6, m(B.kickBody, { p: [0, 0.4], RF: ['b', 'torso', [0, 0.3, 0.14]] })], [2.2, {}], [3.0, m(B.attn, { RF: null, p: [0, 1.0] })]], [[0, m(GINGA_L, { p: [0, -0.75], f: 0 })], [1.65, {}], [2.1, m(B.hit, { y: 0.6, lean: -0.5, p: [0, -1.25] })], [4.0, m(B.attn, { p: [0, -1.1] })]]) },
        { d: 5, c: '结束：两人握手拥抱退场，下一对接上。|The end: a handshake and embrace, and the next pair steps in.', shot: 0.6, snd: clap.concat([[3.0, 'cheer']]), banner: [[1.8, '握手致意|A handshake ends the game', '#1668d6', 3]], cho: step([[0, m(GINGA_L, { p: [0, 0.8], f: 180 })], [1.4, m(B.attn, { p: [0, 0.4] })], [2.0, { rh: [-0.05, 1.15, 0.45] }], [3.4, {}], [4.2, m(B.bow)]], [[0, m(GINGA_R, { p: [0, -0.8], f: 0 })], [1.4, m(B.attn, { p: [0, -0.4] })], [2.0, { rh: [-0.05, 1.15, 0.45] }], [3.4, {}], [4.2, m(B.bow)]]), cam: { at: [0, 1, 0], az: 70, el: 14, dist: 5.6 } }
      ];
    }
  });

  H.sport({
    id: 'wushu', fam: 'combat', region: 'asia', e: '🐉', n: '武术（套路）|Wushu taolu',
    what: '把中国武术动作编成套路，按质量和难度打分。|Chinese martial arts performed as routines and judged for quality and difficulty.',
    how: ['抱拳礼开始。|Open with the fist-and-palm salute.', '连续完成步型、拳法、腿法。|Link stances, strikes and kicks.', '腾空跳跃与旋转。|Add leaps and spins.', '落地稳、停得住。|Land firmly and freeze.', '收势抱拳。|Close and salute.'],
    rules: ['套路满分10分。|Each routine is marked out of 10.', '动作质量和整体表现各占一部分。|Movement quality and overall performance are scored.', '动作不到位按次扣0.1起。|Faults are deducted from 0.1 each.', '另有对抗项目散打。|Sanda is the full-contact branch.'],
    score: '裁判打分，总分高者胜。|Judges mark; highest score wins.',
    fouls: ['失去平衡或跌倒。|Losing balance or falling.', '漏做规定动作。|Missing a compulsory movement.', '出界。|Leaving the carpet.'],
    field: '长方形地毯，约14×8米。|A carpet of about 14 × 8 m.', equip: '练功服、软底鞋；器械套路用刀、剑、棍、枪。|Silk uniform and light shoes; sword, broadsword, staff or spear forms.',
    squad: '个人为主，也有对练和集体。|Mostly individual, with duets and groups.', time: '长拳类约1分20秒以上。|A changquan routine runs about 1 minute 20 seconds.',
    hist: '源自几千年的中国武术传统，20世纪形成现代竞技套路。|From millennia of Chinese martial arts; modern competition forms date from the 1900s.',
    year: 1958, place: ['北京, 中国|Beijing, China', 39.9, 116.4],
    comps: ['世界武术锦标赛|World Wushu Championships', '亚运会|Asian Games', '东南亚运动会|SEA Games'],
    safety: '充分热身，跳跃在地毯上练；器械用比赛专用软器械。|Warm up well, jump on a carpet, use competition weapons with care.',
    tips: ['基本功：压腿、马步。|Basics: stretching and horse stance.', '眼神跟着手走。|Eyes follow the hand.', '动静分明。|Make stillness and speed clear.'],
    quiz: [['套路满分？|Top mark for a routine?', '10分|10', '100分|100', '5分|5', '从中扣分。|Deductions come off.'], ['对抗项目叫？|The fighting event is?', '散打|Sanda', '套路|Taolu', '太极|Taiji', '有擂台。|Fought on a platform.'], ['开场礼是？|The opening salute?', '抱拳礼|Fist and palm', '敬军礼|Military salute', '拍手|Clapping', '右拳左掌。|Right fist, left palm.']],
    calls: [['腾空落地后踉跄一步。|A stumble after a leap.', true, '扣分。|A deduction.'], ['马步稳稳定住。|A firm, still horse stance.', false, '高质量。|Good quality.'], ['脚踩出地毯。|A foot off the carpet.', true, '出界扣分。|Out of bounds.']],
    body: ['国际中学生体育联合会 ISF 武术技术规程（依据 IWUF 规则）|ISF school wushu technical regulations, which refer to IWUF rules', 'https://www.isfsports.org/sites/default/files/documents/2023-08/41_WUSHU%20-%20Technical%20Rules%20and%20Regulations.pdf', '套路满分10分、质量与整体表现、扣分幅度。|Ten-point routines, quality and overall performance, deduction sizes.', 'IWUF 成人规则、场地尺寸和时长未核对。|IWUF senior rules, carpet size and durations were not checked.'],
    cmp: [1, 14, 8, false], wiki: ['Wushu (sport)', '武术'], media: 'wushu taolu competition', ctrlName: '腾空高度|Jump height', names: ['偏低|Low', '高而稳|High and clean', '转过头|Over-spin'], out: function (v) { return [['落地|Landing', ['勉强站住|Just holds', '稳稳定住|Stuck', '踉跄一步|Stumble'][v - 1]], ['得分|Score', ['8.90', '9.65', '8.60'][v - 1]]]; },
    view: { at: [0, 1, 0], dist: 8, az: 40, el: 14 }, top: { dist: 22 }, ump: [0, 1.8, 7], eye: 'a', sound: 'crowd', hitSound: 'clack', shadow: 10, close: { follow: 'a', az: 70, el: 10, dist: 4.6 },
    players: [{ id: 'a', pos: [0, 0], face: 0, shirt: '#c92a2a', shorts: '#c92a2a', long: true, longSleeves: true, belt: '#ffd43b', i: 0 }, { id: 'u', pos: [6.4, 1], face: -95, shirt: '#e9ecef', shorts: '#212529', long: true, noDisc: true, i: 4 }],
    venue: function (K, V) { hall(K, V); V.field({ w: 14, l: 8, margin: 0.6, tex: 'carpet', color: '#d6336c', marginColor: '#862e50', y: 0.004, draw: function (g) { g.box(0, 0, 14, 8, { lw: 0.08, color: '#ffd43b' }); } }); C_table(K); K.label('地毯约14×8米|Carpet about 14 × 8 m', [5, 0.1, 3], { to: 0 }); H.cbt.go(K, {}, null); },
    play: function (v) {
      var SAL2 = { b: 'attn', rh: [-0.02, 1.3, 0.38], lh: [0.04, 1.3, 0.4] };
      var HORSE = { b: 'stand', y: 0.66, lean: 0, rf: [-0.52, 0, 0], lf: [0.52, 0, 0], rh: [-0.2, 0.95, 0.15], lh: [0.1, 1.3, 0.7] };
      var BOW = { b: 'stand', y: 0.7, lean: 0.1, twist: 0.5, lf: [0.18, 0, 0.6], rf: [-0.22, 0, -0.55], rh: [-0.05, 1.35, 0.8], lh: [0.2, 1.0, 0.0] };
      var CRANE = { b: 'stand', y: 0.93, lean: 0, rf: [-0.1, 0.62, 0.2], lf: [0.1, 0, 0], rh: [-0.75, 1.85, 0.1], lh: [0.8, 1.4, 0.0] };
      var FLY = { y: 0.93, lean: -0.35, rf: [-0.12, 1.45, 0.7], lf: [0.16, 0.55, -0.15], rh: [-0.05, 1.45, 0.75], lh: [0.65, 1.6, -0.1] };
      var h = [0.35, 0.85, 0.8][v - 1], spin = v === 3 ? 430 : 360;
      return [
        { d: 4.8, c: '起势：右拳左掌抱拳礼。|Opening: the fist-and-palm salute.', shot: 0.6, score: [[0, say('长拳套路', 'Changquan routine')]], cho: { a: [[0, { b: 'attn', p: [0, 0], f: 0 }], [1.4, SAL2], [3.0, {}], [4.2, HORSE]], u: [[0, { b: 'attn', p: [6.4, 1], f: -95 }]] } },
        { d: 5.2, c: '连招：马步冲拳、弓步推掌、独立亮相。|A sequence: horse-stance punch, bow stance, crane balance.', shot: 0.75, snd: [[1.0, 'swish'], [2.4, 'swish'], [3.8, 'swish']], cho: { a: [[0, HORSE], [0.8, { rh: [-0.05, 1.3, 0.8], lh: [0.2, 1.0, 0.05] }], [2.0, m(BOW, { p: [0.4, 0.5], f: 60 })], [2.8, {}], [3.8, m(CRANE, { p: [0.4, 0.5], f: 0 })], [5.0, {}]] }, cam: { at: [0.3, 1, 0.3], az: 24, el: 10, dist: 6 } },
        { d: 6, c: ['跳得不高：旋风脚勉强完成。|A low jump: the whirlwind kick is only just made.', '助跑起跳，空中旋转一周踢响脚掌，稳稳落地！|Run, leap, spin a full turn, slap the foot and stick the landing!', '旋转过度：落地后踉跄一步。|Over-rotated: a stumble on landing.'][v - 1], slow: 0.55, shot: 0.475, banner: [[3.9, ['难度完成 8.90|8.90', '高质量 9.65！|9.65!', '落地不稳 8.60|8.60'][v - 1], v === 2 ? '#2f9e44' : '#e8590c']], score: [[3.9, ['8.90', '9.65', '8.60'][v - 1]]], snd: [[2.85, 'clack'], [3.6, 'thud'], [3.9, v === 2 ? 'cheer' : 'beep']],
          cho: { a: [[0, m(B.attn, { p: [-3, 0.4], f: 90 })], [1.8, m({ b: 'stand', y: 0.72, lean: 0.35, rh: [-0.5, 1.0, -0.4], lh: [0.5, 1.0, -0.4] }, { p: [-1.1, 0.4], f: 90 })], [2.3, { y: 0.93, p: [-0.5, h * 0.5, 0.4], f: 90 + spin * 0.3, rh: [-0.6, 1.9, 0], lh: [0.6, 1.9, 0] }], [2.85, m(FLY, { p: [0.1, h, 0.4], f: 90 + spin * 0.75, RH: ['a', 'rf', [0, 0.02, 0.05]] })], [3.6, m(HORSE, { b: null, p: [0.8, 0, 0.4], f: 90 + spin, RH: null })], v === 3 ? [4.4, m(BOW, { b: null, p: [1.6, 0, 0.7], lean: 0.5 })] : [4.4, {}], [5.6, m(HORSE, { b: null })]] }, cam: { at: [0, 1.3, 0.4], az: 8, el: 8, dist: 6.4 } },
        { d: 4.8, c: '失误示例：收势时一脚踩到地毯外，扣分。|Error: a foot strays off the carpet and marks are lost.', shot: 0.6, banner: [[2.4, '出界扣分|Off the carpet', '#d6336c']], ring: [[2.2, [0, 4.35], '#ff3b30', 0.4]], snd: [[2.4, 'beep']], cho: { a: [[0, m(BOW, { p: [0, 2.6], f: 0 })], [2.2, m(BOW, { b: null, p: [0, 3.8] })], [3.4, {}]] }, cam: { at: [0, 0.8, 3.8], az: 70, el: 18, dist: 5.4 } },
        { d: 4.8, c: '收势：抱拳行礼，等待评分。|Closing: salute and await the marks.', shot: 0.65, score: [[0, say('总分 9.65', 'Total 9.65')]], banner: [[2.0, '最高分者胜|Highest mark wins', '#1668d6', 3]], snd: [[2.0, 'cheer']], cho: { a: [[0, m(HORSE, { p: [0, 0], f: 0 })], [1.4, SAL2], [3.0, {}], [3.8, B.attn]] }, cam: { at: [0, 1, 0], az: 12, el: 10, dist: 5 } }
      ];
    }
  });
  function C_table(K) { H.cbt.table(K, 7.2, -1, 2.4, -PI / 2, '#1d3f7c'); }
})();
