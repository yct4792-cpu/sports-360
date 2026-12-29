/* World Sports 360 — chess, xiangqi and go: a table, two seated players and pieces that really move.
   Each step has its own position and a list of moves; piece places are worked out from the step time alone. */
(function () {
  'use strict';
  var H = window.S360, T = window.THREE, PI = Math.PI;
  function say(zh, en) { return zh + '|' + en; }
  H.cbt.POSE.seat = { y: 0.55, lean: 0.12, head: 0.3, twist: 0, pitch: 0, roll: 0, lift: 0, rh: [-0.2, 0.79, 0.3], lh: [0.2, 0.79, 0.3], rf: [-0.16, 0.06, 0.42], lf: [0.16, 0.06, 0.42] };
  var TOP = 0.76;

  function canvasTex(w, draw) { var c = document.createElement('canvas'); c.width = c.height = w; draw(c.getContext('2d'), w); var t = new T.CanvasTexture(c); t.anisotropy = 8; if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; return t; }
  function boardPlane(K, size, tex, y) { var m = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshStandardMaterial({ map: tex, color: '#a8a8a8', roughness: 0.75 })); m.rotation.x = -PI / 2; m.position.y = y; m.receiveShadow = true; K.root.add(m); return m; }
  function room(K, V, noClock) {
    var M = K.m;
    V.ground({ tex: 'wood', color: '#c9a675', size: 40 }); V.hall({ w: 14, l: 14, h: 4.5 });
    K.box(1.1, 0.05, 0.8, M.wood('#9a6a3c'), [0, TOP - 0.04, 0]); [[-0.48, -0.33], [0.48, -0.33], [-0.48, 0.33], [0.48, 0.33]].forEach(function (p) { K.box(0.06, TOP - 0.06, 0.06, M.wood('#7a5230'), [p[0], (TOP - 0.06) / 2, p[1]]); });
    H.cbt.chair(K, 0, 0.74, PI, '#495057'); H.cbt.chair(K, 0, -0.74, 0, '#495057');
    /* other tables of the tournament, set back */
    [[-2.6, -2.4], [2.6, -2.4], [-2.6, 2.6]].forEach(function (p) { K.box(1.1, 0.05, 0.8, M.wood('#b08a5e'), [p[0], TOP - 0.04, p[1]]); K.box(0.5, 0.02, 0.5, M.matte('#e9d8a6'), [p[0], TOP, p[1]]); K.box(0.08, TOP, 0.08, M.matte('#495057'), [p[0], TOP / 2, p[1]]); });
    if (noClock) return;
    /* clock */
    K.box(0.2, 0.09, 0.07, M.matte('#1b1f27'), [0.44, TOP + 0.045, 0]); [-0.05, 0.05].forEach(function (x) { K.box(0.07, 0.04, 0.005, M.matte('#d8f3dc'), [0.44 + x, TOP + 0.05, 0.038]); K.cyl(0.015, 0.015, 0.025, M.metal('#cbd5e1'), [0.44 + x, TOP + 0.1, 0]); });
  }

  /* boardSport(cfg): cfg.to(square) -> [x, z]; cfg.make(K, id) -> mesh group; cfg.steps(v) -> [{d, c, setup:{id:sq}, moves:[[t, 'a'|'b'|null, id, to, hop]], ...}] */
  function boardSport(cfg) {
    var cur = { steps: null };
    var spec = cfg.info;
    Object.assign(spec, {
      eye: 'a', sound: 'quiet', hitSound: 'clack', shadow: 3,
      view: { at: [0, 0.8, 0], dist: 2.3, az: 62, el: 34 }, top: { dist: cfg.topDist, at: [0, TOP, 0] }, ump: [1.8, 1.5, 0], look: [0, TOP, 0], close: { az: 90, el: 58, dist: cfg.closeDist, follow: 'board' },
      players: [H.pl('a', 'r', [0, 0.74], { face: 180, base: 'sit', noDisc: true, long: true, longSleeves: true, shirt: '#f8f9fa', shorts: '#343a40' }), H.pl('b', 'b', [0, -0.74], { face: 0, base: 'sit', noDisc: true, long: true, longSleeves: true, shirt: '#1d3f7c', shorts: '#343a40', i: 3 }), H.official('u', [-1.25, 0], 90, { shirt: '#e9ecef' })],
      things: [{ id: 'board', pos: [0, TOP, 0], make: function (K) { return K.group([0, TOP - 1, 0]); } }],
      venue: function (K, V) {
        room(K, V, cfg.noClock);
        cfg.board(K);
        var made = {};
        cfg.ids.forEach(function (id) { made[id] = cfg.make(K, id); made[id].visible = false; });
        K.on(function (S) {
          var st = cur.steps[S.step], id;
          for (id in made) made[id].visible = false;
          var at = {};
          for (id in st.setup) at[id] = { p: cfg.to(st.setup[id]), y: 0 };
          (st.moves || []).forEach(function (m) {
            var u = H.clamp((S.tau - m[0]) / 0.7), e = H.ease(u), pid = m[2];
            if (m[3] === 'off') { if (S.tau > m[0] + 0.5) delete at[pid]; return; }
            var q = cfg.to(m[3]);
            if (!at[pid]) { if (S.tau >= m[0]) at[pid] = { p: q, y: (1 - e) * 0.12 }; return; }
            if (u > 0) at[pid] = { p: [at[pid].p[0] + (q[0] - at[pid].p[0]) * e, at[pid].p[1] + (q[1] - at[pid].p[1]) * e], y: Math.sin(PI * u) * (m[4] == null ? 0.07 : m[4]) };
          });
          for (id in at) { var o = made[id]; o.visible = true; o.position.set(at[id].p[0], TOP + cfg.lift + at[id].y, at[id].p[1]); }
        });
        H.cbt.go(K, {}, null);
        (cfg.labels || []).forEach(function (l) { K.label(l[0], l[1], l[2]); });
      },
      play: function (v) {
        var steps = cfg.steps(v);
        cur.steps = steps;
        steps.forEach(function (st) {
          var cho = { a: [[0, { b: 'seat', p: [0, 0.74], f: 180 }]], b: [[0, { b: 'seat', p: [0, -0.74], f: 0 }]], u: [[0, { b: 'attn', p: [-1.25, 0], f: 90 }]] };
          var snd = st.snd || [];
          (st.moves || []).forEach(function (m) {
            var who = m[1], from = null;
            snd.push([m[0] + 0.7, 'clack']);
            if (!who) return;
            (st.moves || []).some(function (n) { if (n !== m && n[2] === m[2] && n[0] < m[0]) { from = n[3]; } return false; });
            from = from || st.setup[m[2]] || m[3];
            var a = cfg.to(from), b = cfg.to(m[3] === 'off' ? from : m[3]), y = TOP + 0.075;
            var k = cho[who];
            k.push([Math.max(0.02, m[0] - 0.65), {}]);
            k.push([m[0], { RH: ['w', 0, [a[0], y, a[1]]], lean: 0.34 }]);
            k.push([m[0] + 0.7, { RH: ['w', 0, [b[0], y, b[1]]] }]);
            k.push([m[0] + 1.25, { RH: null, lean: 0.12, rh: [-0.2, 0.79, 0.3] }]);
          });
          (st.react || []).forEach(function (r) { cho[r[1]].push([r[0] - 0.4, {}]); cho[r[1]].push([r[0], r[2]]); });
          (st.hand || []).forEach(function (h) { var p = cfg.to(h[2]); cho[h[1]].push([h[0], h[3] ? { RH: null, lean: 0.12, rh: [-0.2, 0.79, 0.3] } : { RH: ['w', 0, [p[0], TOP + 0.085, p[1]]], lean: 0.34 }]); });
          st.cho = cho; st.snd = snd;
        });
        return steps;
      }
    });
    H.sport(spec);
  }
  H.boardSport = boardSport; H.boardTOP = TOP;
  var SHAKE = function (z) { return { rh: [-0.05, 1.0, 0.6], lean: 0.4 }; };

  /* ================= chess ================= */
  var SQ = 0.056;
  function chessXZ(s) { var f = s.charCodeAt(0) - 97, r = +s.slice(1) - 1; return [(f - 3.5) * SQ, (3.5 - r) * SQ]; }
  var START = {};
  ['R1:a1', 'N1:b1', 'B1:c1', 'Q:d1', 'K:e1', 'B2:f1', 'N2:g1', 'R2:h1', 'r1:a8', 'n1:b8', 'b1:c8', 'q:d8', 'k:e8', 'b2:f8', 'n2:g8', 'r2:h8'].forEach(function (x) { var p = x.split(':'); START[p[0]] = p[1]; });
  'abcdefgh'.split('').forEach(function (f, i) { START['P' + i] = f + '2'; START['p' + i] = f + '7'; });
  function after(base, list) { var o = {}, k; for (k in base) o[k] = base[k]; list.forEach(function (m) { if (m[1] === 'off') delete o[m[0]]; else o[m[0]] = m[1]; }); return o; }
  function chessPiece(K, id) {
    var white = id[0] === id[0].toUpperCase(), M = K.m, c = M.gloss(white ? '#f4ead5' : '#3b2a20'), t = id[0].toUpperCase(), g = K.group([0, 0, 0]);
    var prof = { P: [[0.019, 0], [0.019, 0.006], [0.008, 0.016], [0.006, 0.026], [0.011, 0.028], [0.005, 0.031], [0.009, 0.039], [0.007, 0.047], [0.001, 0.05]], R: [[0.022, 0], [0.022, 0.008], [0.013, 0.018], [0.012, 0.045], [0.018, 0.048], [0.018, 0.062], [0.001, 0.062]], N: [[0.022, 0], [0.022, 0.008], [0.012, 0.018], [0.01, 0.03], [0.001, 0.032]], B: [[0.022, 0], [0.022, 0.008], [0.011, 0.02], [0.007, 0.045], [0.012, 0.048], [0.006, 0.052], [0.012, 0.064], [0.004, 0.078], [0.001, 0.082]], Q: [[0.024, 0], [0.024, 0.009], [0.013, 0.022], [0.007, 0.06], [0.014, 0.064], [0.008, 0.07], [0.015, 0.088], [0.006, 0.09], [0.001, 0.096]], K: [[0.025, 0], [0.025, 0.009], [0.014, 0.022], [0.008, 0.064], [0.016, 0.068], [0.009, 0.074], [0.013, 0.092], [0.001, 0.095]] }[t];
    K.lathe(prof, c, [0, 0, 0], { p: g, seg: 18 });
    if (t === 'N') { var d = white ? -1 : 1; K.box(0.016, 0.036, 0.02, c, [0, 0.046, -d * 0.002], { p: g, rx: d * 0.25 }); K.box(0.016, 0.018, 0.034, c, [0, 0.062, d * 0.008], { p: g, rx: d * 0.35 }); K.box(0.005, 0.012, 0.005, c, [0, 0.076, -d * 0.006], { p: g }); }
    if (t === 'K') { K.box(0.005, 0.022, 0.005, c, [0, 0.105, 0], { p: g }); K.box(0.016, 0.005, 0.005, c, [0, 0.108, 0], { p: g }); }
    if (t === 'Q') K.ball(0.006, c, [0, 0.1, 0], { p: g });
    return g;
  }
  var OPEN = [['P4', 'e4'], ['p4', 'e5']], DEV = OPEN.concat([['B2', 'c4'], ['n1', 'c6'], ['Q', 'h5'], ['n2', 'f6']]);
  boardSport({
    ids: Object.keys(START), to: chessXZ, make: chessPiece, lift: 0.002, topDist: 0.95, closeDist: 0.9,
    board: function (K) {
      K.box(0.52, 0.02, 0.52, K.m.wood('#6b4423'), [0, TOP - 0.012, 0]);
      boardPlane(K, SQ * 8, canvasTex(512, function (g, w) { var s = w / 8; for (var i = 0; i < 8; i++) for (var j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#9c6b3f' : '#f0d9b5'; g.fillRect(i * s, j * s, s, s); } }), TOP + 0.001);
    },
    labels: [['国际象棋钟|Chess clock', [0.44, TOP + 0.2, 0], { to: 0 }]],
    steps: function (v) {
      var mid = after(START, OPEN.concat([['B2', 'c4'], ['n1', 'c6']])), dev = after(START, DEV);
      var res = [{ c: '贪吃：后去吃 e5 兵，但这个兵有马保护——后被吃掉，亏大了。|Greedy: the queen grabs the e5 pawn, but a knight guards it. The queen is lost.', b: '丢后！|Queen lost!', col: '#e8590c', moves: [[0.9, 'a', 'Q', 'e5'], [2.6, null, 'P4', 'e4'], [3.0, 'b', 'n1', 'e5'], [3.2, null, 'Q', 'off']] },
        { c: '王前兵 f7 只有王保护：后吃 f7，象在后面撑腰——王吃不得也逃不掉，将死！|Only the king guards f7. Queen takes f7, backed by the bishop: the king can neither capture nor escape. Checkmate!', b: '将死！Checkmate|Checkmate!', col: '#2f9e44', moves: [[1.0, 'a', 'Q', 'f7'], [1.5, null, 'p5', 'off']] },
        { c: '用象去将军：后护着象，黑王走到 e7 就解了将——只是将军，不是将死。|Bishop check instead: the queen protects the bishop, but the king steps to e7. Check, not mate.', b: '将军，对方走王解将|Check, but the king escapes', col: '#1971c2', moves: [[1.0, 'a', 'B2', 'f7'], [1.5, null, 'p5', 'off'], [2.6, 'b', 'k', 'e7']] }][v - 1];
      var mate = after(dev, [['Q', 'f7'], ['p5', 'off']]);
      return [
        { d: 5.2, c: '开局：白先走。双方抢占中心——1.e4 e5。|Opening: White moves first and both fight for the centre, 1.e4 e5.', setup: START, moves: [[1.2, 'a', 'P4', 'e4'], [3.2, 'b', 'p4', 'e5']], score: [[0, say('白方走棋', 'White to move')]], shot: 0.5, cam: { at: [0, 0.82, 0], az: 70, el: 30, dist: 2.3 } },
        { d: 6, c: '进攻：象出到 c4、后到 h5，一起瞄准黑方最弱的 f7。|Attack: bishop to c4 and queen to h5, both aimed at the weak f7 square.', setup: after(START, OPEN), moves: [[0.5, 'a', 'B2', 'c4'], [1.9, 'b', 'n1', 'c6'], [3.3, 'a', 'Q', 'h5'], [4.7, 'b', 'n2', 'f6']], shot: 0.92, score: [[0, say('第2、3回合', 'Moves 2 and 3')]], ring: [[4.2, [chessXZ('f7')[0], TOP, chessXZ('f7')[1]], '#ff3b30', 0.04, 1.6]], cam: { at: [0, TOP, 0], az: 90, el: 66, dist: 1.05 } },
        { d: 5.4, c: res.c, setup: dev, moves: res.moves, shot: 0.6, slow: 0.7, banner: [[3.4, res.b, res.col]], score: [[3.4, res.b]], snd: [[3.4, v === 2 ? 'cheer' : 'beep']], cam: { at: [0, TOP, -0.02], az: 90, el: 62, dist: 1.0 } },
        { d: 5.6, score: [[0, say('违规示例', 'Foul example')]], c: '违规：摸子走子。白方先碰了马，却想改走兵——裁判要求必须走那个马。|Foul: touch-move. White touches the knight then tries to move a pawn; the arbiter insists the knight must move.', setup: mid, moves: [[0.8, 'a', 'N2', 'g1', 0.03], [2.0, 'a', 'P3', 'd3'], [3.8, null, 'P3', 'd2'], [4.3, 'a', 'N2', 'f3']], shot: 0.55, banner: [[2.6, '摸子走子：必须走马|Touch-move: the knight must move', '#d6336c']], snd: [[2.6, 'whistle']], react: [[2.9, 'u', { rh: [-0.2, 1.2, 0.5] }]], cam: { at: [0, 0.82, 0], az: 66, el: 34, dist: 2.0 } },
        { d: 5.2, c: '结束：将死、认输或和棋后，双方握手并记录结果。|The end: after mate, resignation or a draw, players shake hands and record the result.', setup: mate, moves: [], shot: 0.6, score: [[0, say('白胜 1-0', 'White wins 1-0')]], banner: [[1.8, '白方胜 1-0|White wins 1-0', '#1668d6', 3]], react: [[1.4, 'a', SHAKE()], [1.4, 'b', SHAKE()], [3.2, 'a', SHAKE()], [3.2, 'b', SHAKE()]], cam: { at: [0, 0.95, 0], az: 82, el: 16, dist: 2.6 } }
      ];
    },
    info: {
      id: 'chess', fam: 'mind', region: 'asia', e: '♟️', n: '国际象棋|Chess',
      what: '两人在8×8棋盘上对弈，目标是将死对方的王。|Two players on an 8×8 board; the aim is to checkmate the enemy king.',
      how: ['白方先走。|White moves first.', '兵、车、马、象、后、王走法各不相同。|Each piece moves its own way.', '出子、控制中心、保护王。|Develop, control the centre, keep the king safe.', '找战术：捉双、牵制。|Look for forks and pins.', '将死对方的王即胜。|Checkmate wins.'],
      rules: ['摸到自己的子就得走它（能合法走时）。|Touch your piece and you must move it if it can move.', '王不能走进或穿过被攻击的格。|The king may not move into or through attack.', '王或该车走过就不能易位。|No castling once the king or that rook has moved.', '无子可走且未被将军是和棋。|No legal move and not in check is stalemate, a draw.', '违规着法：对方加时，第三次判负。|Illegal moves give the opponent time; the third loses.'],
      score: '胜1分、和0.5分、负0分。|1 for a win, ½ for a draw.',
      fouls: ['违规着法。|Illegal moves.', '摸子不走。|Ignoring touch-move.', '用手机或外部帮助。|Using a phone or outside help.'],
      field: '8×8共64格的棋盘，右下角是白格。|A 64-square board with a light square at each player’s right.', equip: '32枚棋子、棋钟、记录纸。|32 pieces, a clock and a scoresheet.',
      squad: '1对1，也有团体赛。|One against one; also team events.', time: '超快棋几分钟，慢棋可达数小时。|From a few minutes (blitz) to several hours.',
      hist: '源自约1500年前印度的恰图兰卡，经波斯、阿拉伯传入欧洲。|From Indian chaturanga about 1,500 years ago, via Persia and the Arab world to Europe.',
      year: 600, place: ['印度北部|Northern India', 27.0, 78.0],
      comps: ['世界冠军赛|World Championship', '国际象棋奥林匹克团体赛|Chess Olympiad', '亚运会|Asian Games'],
      safety: '久坐注意休息；网上下棋注意时间。|Take breaks from sitting; mind your screen time.',
      tips: ['开局先出马和象。|Bring out knights and bishops early.', '早点易位。|Castle early.', '走之前看对方在威胁什么。|Before moving, ask what your opponent threatens.'],
      quiz: [['谁先走？|Who moves first?', '白方|White', '黑方|Black', '抽签决定每步|Coin toss each move', '固定规则。|It is the rule.'], ['逼和（无子可走未被将军）算什么？|Stalemate is?', '和棋|A draw', '胜|A win', '负|A loss', '各得半分。|Half a point each.'], ['哪个子能跳过别的子？|Which piece jumps?', '马|Knight', '象|Bishop', '车|Rook', '走“日”字。|It moves in an L.']],
      calls: [['王车易位时王经过被攻击的格。|Castling through an attacked square.', true, '不允许。|Not allowed.'], ['说“我摆正一下”后扶正棋子。|Saying “j’adoube” and adjusting a piece.', false, '允许。|Allowed.'], ['对局中看手机。|Checking a phone during play.', true, '严重违规。|A serious offence.']],
      body: ['国际棋联 FIDE 国际象棋规则|FIDE Laws of Chess', 'https://www.fide.com/FIDE/handbook/LawsOfChess.pdf', '摸子走子、易位条件、违规着法处罚、将死、逼和、重复与50回合。|Touch-move, castling conditions, illegal-move penalties, checkmate, stalemate, repetition and 50-move rules.', '历史和开局建议为一般知识。|History and opening advice are general knowledge.'],
      cmp: [1, null, null, false], wiki: ['Chess', '国际象棋'], media: 'chess checkmate', ctrlName: '第4步怎么走|The fourth move', names: ['后吃e5|Qxe5', '后吃f7|Qxf7', '象吃f7|Bxf7'], results: ['丢后|Queen lost', '将死|Checkmate', '只是将军|Only check']
    }
  });

  /* ================= xiangqi ================= */
  var XS = 0.052;
  /* square "e3": files a..i from red's left, ranks 1..10 from red's side */
  function xqXZ(s) { var f = s.charCodeAt(0) - 97, r = +s.slice(1) - 1; return [(f - 4) * XS, (4.5 - r) * XS]; }
  var XCH = { RK: '帥', RA: '仕', RE: '相', RH: '傌', RR: '俥', RC: '炮', RP: '兵', BK: '將', BA: '士', BE: '象', BH: '馬', BR: '車', BC: '砲', BP: '卒' };
  var XSTART = {};
  (function () {
    var back = ['R', 'H', 'E', 'A', 'K', 'A', 'E', 'H', 'R'];
    back.forEach(function (t, i) { var f = 'abcdefghi'[i]; XSTART['R' + t + i] = f + '1'; XSTART['B' + t + i] = f + '10'; });
    [['b', 1], ['h', 7]].forEach(function (c) { XSTART['RC' + c[1]] = c[0] + '3'; XSTART['BC' + c[1]] = c[0] + '8'; });
    ['a', 'c', 'e', 'g', 'i'].forEach(function (f, i) { XSTART['RP' + i] = f + '4'; XSTART['BP' + i] = f + '7'; });
  })();
  function xqPiece(K, id) {
    var red = id[0] === 'R', ch = XCH[id.slice(0, 2)], g = K.group([0, 0, 0]);
    K.cyl(0.023, 0.024, 0.016, K.m.wood('#b98a4a'), [0, 0.008, 0], { p: g, seg: 28 });
    var tex = canvasTex(128, function (c, w) { c.fillStyle = '#e8cd92'; c.beginPath(); c.arc(w / 2, w / 2, w / 2, 0, 2 * PI); c.fill(); c.strokeStyle = c.fillStyle = red ? '#b3141b' : '#14161c'; c.lineWidth = 9; c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 14, 0, 2 * PI); c.stroke(); c.font = 'bold 82px "Noto Serif CJK SC","Songti SC",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, w / 2, w / 2 + 4); });
    var face = new T.Mesh(new T.CircleGeometry(0.022, 28), new T.MeshBasicMaterial({ map: tex, color: '#e4e4e4' })); face.rotation.x = -PI / 2; face.rotation.z = red ? 0 : PI; face.position.y = 0.0166; g.add(face);
    return g;
  }
  boardSport({
    ids: Object.keys(XSTART), to: xqXZ, make: xqPiece, lift: 0.001, topDist: 1.0, closeDist: 0.95,
    board: function (K) {
      var W = XS * 10, L = XS * 11;
      K.box(W + 0.03, 0.02, L + 0.03, K.m.wood('#8a5a2b'), [0, TOP - 0.012, 0]);
      var c = document.createElement('canvas'); c.width = 1000; c.height = 1100; var g = c.getContext('2d'), s = 100, ox = 100, oy = 100;
      g.fillStyle = '#ecd29a'; g.fillRect(0, 0, 1000, 1100); g.strokeStyle = '#3b2a14'; g.lineWidth = 6;
      function line(a, b, x, y) { g.beginPath(); g.moveTo(ox + a * s, oy + b * s); g.lineTo(ox + x * s, oy + y * s); g.stroke(); }
      for (var r = 0; r < 10; r++) line(0, r, 8, r);
      for (var f = 0; f < 9; f++) { if (f === 0 || f === 8) line(f, 0, f, 9); else { line(f, 0, f, 4); line(f, 5, f, 9); } }
      line(3, 0, 5, 2); line(5, 0, 3, 2); line(3, 7, 5, 9); line(5, 7, 3, 9); g.strokeRect(ox - 12, oy - 12, 8 * s + 24, 9 * s + 24);
      g.fillStyle = '#3b2a14'; g.font = 'bold 60px "Noto Serif CJK SC","Songti SC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('楚 河', ox + 2 * s, oy + 4.5 * s); g.fillText('漢 界', ox + 6 * s, oy + 4.5 * s);
      var t = new T.CanvasTexture(c); t.anisotropy = 8; if (T.sRGBEncoding) t.encoding = T.sRGBEncoding;
      var m = new T.Mesh(new T.PlaneGeometry(W, L), new T.MeshStandardMaterial({ map: t, color: '#a2a2a2', roughness: 0.75 })); m.rotation.x = -PI / 2; m.position.y = TOP + 0.001; K.root.add(m);
    },
    steps: function (v) {
      var open = after(XSTART, [['RC7', 'e3'], ['BH7', 'g8']]);
      /* double-cannon position */
      var pos = { RK4: 'd1', RA3: 'e2', RC1: 'e3', RC7: 'h5', BK4: 'e10', BA3: 'd10', BA5: 'f10', BR0: 'a10', BP0: 'a7', BP1: 'c7', BP3: 'g7', BP4: 'i7' };
      delete pos.RA3;
      var res = [{ c: '走了一步闲着：没有威胁，黑方从容应对。|A quiet move with no threat: Black has time.', b: '没有将军|No check', col: '#e8590c', moves: [[1.0, 'a', 'RC7', 'h4'], [2.8, 'b', 'BR0', 'a9']] },
        { c: '重炮绝杀：第二个炮跟到中路，后炮借前炮当“炮架”将军，黑将无处可躲——赢！|Double cannons: the second cannon joins the file, so the rear one checks over the front one. No escape: mate!', b: '绝杀！重炮|Checkmate!', col: '#2f9e44', moves: [[1.2, 'a', 'RC7', 'e5']] },
        { c: '炮到底线借士当炮架将军，但黑将上一步就解了——只是将军。|The cannon checks along the back rank using the advisor as a screen, but the general simply steps up.', b: '将军，上将可解|Check, but it can be answered', col: '#1971c2', moves: [[1.0, 'a', 'RC7', 'h10'], [2.8, 'b', 'BK4', 'e9']] }][v - 1];
      return [
        { d: 5.2, c: '开局：红先走。“炮二平五”架中炮，黑方跳马应对。|Opening: Red moves first with the central cannon; Black answers with a horse.', setup: XSTART, moves: [[1.2, 'a', 'RC7', 'e3'], [3.2, 'b', 'BH7', 'g8']], score: [[0, say('红方走棋', 'Red to move')]], shot: 0.5, cam: { at: [0, 0.82, 0], az: 70, el: 32, dist: 2.3 } },
        { d: 6, c: '出子：马二进三护住中兵，黑车开出，双方抢占要道。|Development: Red’s horse guards the centre pawn and Black’s chariot comes out.', setup: open, moves: [[0.6, 'a', 'RH7', 'g3'], [2.0, 'b', 'BR8', 'h10'], [3.4, 'a', 'RR8', 'h1'], [4.8, 'b', 'BH1', 'c8']], shot: 0.92, score: [[0, say('布局阶段', 'The opening')]], cam: { at: [0, TOP, 0], az: 90, el: 66, dist: 1.15 } },
        { d: 5.4, c: res.c, setup: pos, moves: res.moves, shot: 0.6, slow: 0.7, banner: [[3.4, res.b, res.col]], score: [[3.4, res.b]], snd: [[3.4, v === 2 ? 'cheer' : 'beep']], cam: { at: [0, TOP, -0.03], az: 90, el: 62, dist: 1.12 } },
        { d: 5.6, score: [[0, say('违规示例', 'Foul example')]], c: '违规示例：将帅照面。帅走到中路，和黑将之间没有子——这步不允许。|Not allowed: “flying general”. The two generals may never face each other on an open file.', setup: { RK4: 'd1', BK4: 'e10', BA3: 'd10', BA5: 'f10', RP2: 'a5', BP4: 'i6' }, moves: [[1.0, 'a', 'RK4', 'e1'], [4.0, 'a', 'RK4', 'd1']], shot: 0.45, banner: [[2.2, '将帅照面：违规|Generals facing: illegal', '#d6336c']], snd: [[2.2, 'whistle']], ring: [[2.0, [0, TOP, 0], '#ff3b30', 0.05, 1.6]], react: [[2.6, 'u', { rh: [-0.2, 1.2, 0.5] }]], cam: { at: [0, TOP, 0], az: 90, el: 60, dist: 1.15 } },
        { d: 5.2, c: '结束：将死、认输或判和后，双方握手。|The end: after mate, resignation or a draw, the players shake hands.', setup: after(pos, [['RC7', 'e5']]), moves: [], shot: 0.6, score: [[0, say('红胜', 'Red wins')]], banner: [[1.8, '红方胜|Red wins', '#1668d6', 3]], react: [[1.4, 'a', SHAKE()], [1.4, 'b', SHAKE()], [3.2, 'a', SHAKE()], [3.2, 'b', SHAKE()]], cam: { at: [0, 0.95, 0], az: 82, el: 16, dist: 2.6 } }
      ];
    },
    info: {
      id: 'xiangqi', fam: 'mind', region: 'asia', e: '🀄', n: '中国象棋|Xiangqi',
      what: '两人在9×10交叉点上对弈，目标是将死对方的将（帅）。|Chinese chess, played on the points of a 9×10 grid; the aim is to trap the enemy general.',
      how: ['红方先走。|Red moves first.', '子放在交叉点上。|Pieces sit on intersections.', '马走日、象飞田、车走直线。|Horses move in an L, elephants two diagonally, chariots in straight lines.', '炮吃子要隔一个“炮架”。|A cannon captures by jumping exactly one piece.', '将死或困毙对方即胜。|Mate, or leave the opponent no move, to win.'],
      rules: ['将帅和士只能在九宫内。|General and advisors stay in the palace.', '象不能过河。|Elephants may not cross the river.', '兵过河后可以横走。|Soldiers may move sideways once across the river.', '将帅不能照面。|The generals may not face each other.', '不允许长将。|Perpetual checking is not allowed.'],
      score: '胜、和、负；赛事按积分排名。|Win, draw or loss; events rank by points.',
      fouls: ['违规着法。|Illegal moves.', '长将、长捉。|Perpetual check or chase.', '外部帮助。|Outside help.'],
      field: '9条直线×10条横线，中间是“楚河汉界”。|Nine files by ten ranks with a river across the middle.', equip: '红黑各16子、棋盘、棋钟。|16 pieces a side, board and clock.',
      squad: '1对1，也有团体赛。|One against one; also team events.', time: '快棋几分钟，慢棋数小时。|From minutes to hours.',
      hist: '中国流传上千年，现代规则约在宋代定型。|Played in China for over a thousand years; the modern form took shape around the Song dynasty.',
      year: 1100, place: ['开封, 中国|Kaifeng, China', 34.8, 114.3],
      comps: ['世界象棋锦标赛|World Xiangqi Championship', '亚运会|Asian Games', '亚洲象棋锦标赛|Asian Xiangqi Championship'],
      safety: '久坐要活动身体。|Get up and move now and then.',
      tips: ['开局快出车。|Bring your chariots out early.', '别让将被“闷”住。|Don’t smother your own general.', '每步先看有没有将军。|Check for checks first.'],
      quiz: [['炮怎样吃子？|How does a cannon capture?', '隔一个子打|By jumping one piece', '直接走过去|Straight on', '走斜线|Diagonally', '叫“炮架”。|The screen.'], ['哪个子不能过河？|Which piece cannot cross the river?', '象|Elephant', '车|Chariot', '马|Horse', '相也一样。|Both sides’ elephants.'], ['将帅能照面吗？|May the generals face each other?', '不能|No', '能|Yes', '残局可以|In endgames', '中间必须有子。|Something must be between them.']],
      calls: [['兵过河后横走一步。|A soldier moves sideways after crossing.', false, '合法。|Legal.'], ['象飞过了河。|An elephant crosses the river.', true, '不允许。|Not allowed.'], ['一直反复将军不变着。|Checking again and again without change.', true, '长将要变着。|Perpetual check must be changed.']],
      body: ['世界象棋联合会 WXF 世界象棋规则（2018）|World Xiangqi Federation, World XiangQi Rules (2018)', 'https://www.wxf-xiangqi.org/images/wxf-rules/2018_World_XiangQi_Rules_English2018.pdf', '只读到章节目录。|Only the chapter headings could be read.', '走法、将帅照面、长将和历史均为一般知识，请以 WXF 原文为准。|Piece moves, flying generals, perpetual check and history are general knowledge; check the WXF text.'],
      cmp: [1, null, null, false], wiki: ['Xiangqi', '象棋'], media: '象棋 重炮 杀法', ctrlName: '红方怎么走|Red’s move', names: ['走闲着|Quiet move', '重炮|Second cannon', '沉底炮|Back-rank check'], results: ['没威胁|No threat', '绝杀|Mate', '将军可解|Check answered']
    }
  });

  /* ================= go ================= */
  var GS = 0.0222;
  function goXZ(p) { return [(p[0] - 9) * GS, (9 - p[1]) * GS]; }
  var GIDS = []; for (var i = 0; i < 26; i++) GIDS.push('k' + i, 'w' + i);
  function stone(K, id) { var g = K.group([0, 0, 0]); var m = K.ball(0.0108, K.m.gloss(id[0] === 'k' ? '#15161a' : '#f8f7f2'), [0, 0.0045, 0], { p: g }); m.scale.y = 0.45; return g; }
  function set(list) { var o = {}; var n = { k: 0, w: 0 }; list.forEach(function (s) { o[s[0] + n[s[0]]++] = [s[1], s[2]]; }); return o; }
  boardSport({
    ids: GIDS, to: goXZ, make: stone, lift: 0.001, topDist: 0.95, closeDist: 0.85,
    board: function (K) {
      var size = GS * 19.4;
      K.box(size + 0.02, 0.04, size + 0.02, K.m.wood('#c9973f'), [0, TOP - 0.022, 0]);
      boardPlane(K, size, canvasTex(1024, function (g, w) {
        var s = w / 19.4, o = s * 0.7; g.fillStyle = '#e3b766'; g.fillRect(0, 0, w, w); g.strokeStyle = '#3b2a14'; g.lineWidth = 3.4;
        for (var i = 0; i < 19; i++) { g.beginPath(); g.moveTo(o, o + i * s); g.lineTo(o + 18 * s, o + i * s); g.stroke(); g.beginPath(); g.moveTo(o + i * s, o); g.lineTo(o + i * s, o + 18 * s); g.stroke(); }
        g.fillStyle = '#3b2a14'; [3, 9, 15].forEach(function (a) { [3, 9, 15].forEach(function (b) { g.beginPath(); g.arc(o + a * s, o + b * s, 7, 0, 2 * PI); g.fill(); }); });
      }), TOP + 0.001);
      [[-0.36, 0.16, '#15161a'], [0.36, -0.16, '#f8f7f2']].forEach(function (b) { K.lathe([[0.001, 0], [0.055, 0.004], [0.075, 0.04], [0.058, 0.075], [0.048, 0.072], [0.001, 0.02]], K.m.wood('#7a5230'), [b[0], TOP - 0.01, b[1]], {}); for (var i = 0; i < 9; i++) { var s = K.ball(0.0108, K.m.gloss(b[2]), [b[0] + Math.cos(i * 2.4) * 0.028 * (i % 3), TOP + 0.04 + (i % 2) * 0.006, b[1] + Math.sin(i * 2.4) * 0.028 * (i % 3)]); s.scale.y = 0.45; } });
    },
    steps: function (v) {
      var open = set([['k', 15, 15], ['w', 3, 3], ['k', 3, 15], ['w', 15, 3]]);
      /* a white stone at (9,9) with three black neighbours */
      var cap = set([['w', 9, 9], ['k', 8, 9], ['k', 10, 9], ['k', 9, 10], ['w', 12, 9], ['w', 6, 9]]);
      /* a two-stone white group with one liberty left at (10,8) */
      var grp = set([['w', 8, 9], ['w', 9, 9], ['k', 7, 9], ['k', 8, 10], ['k', 9, 10], ['k', 8, 8], ['k', 9, 8], ['w', 3, 3], ['w', 15, 4]]);
      var res = [{ c: '下错地方：没有堵住最后一口气，白子从缺口长出来逃掉了。|Wrong point: the last liberty stays open and White extends out.', b: '白棋逃脱|White escapes', col: '#e8590c', moves: [[1.0, 'a', 'k20', [12, 12]], [2.6, 'b', 'w20', [10, 9]]] },
        { c: '堵住最后一口气：两颗白子没气了，整块提走！|Fill the last liberty: the two white stones have none left and come off the board!', b: '提子！+2|Captured! +2', col: '#2f9e44', moves: [[1.0, 'a', 'k20', [10, 9]], [2.4, null, 'w0', 'off'], [2.7, null, 'w1', 'off']] },
        { c: '下在别处把自己送进虎口：黑子只剩一口气，反被吃掉。|A careless move leaves a black stone with one liberty, and White takes it.', b: '送子被吃|Stone lost', col: '#d9480f', moves: [[1.0, 'a', 'k20', [15, 3]], [2.6, 'b', 'w20', [16, 3]]] }][v - 1];
      return [
        { d: 5.4, c: '开局：黑先下，双方先占角上的“星位”。|Opening: Black plays first; both claim the corners at the star points.', setup: {}, moves: [[0.6, 'a', 'k0', [15, 15]], [1.8, 'b', 'w0', [3, 3]], [3.0, 'a', 'k1', [3, 15]], [4.2, 'b', 'w1', [15, 3]]], score: [[0, say('黑先', 'Black first')]], shot: 0.9, cam: { at: [0, 0.8, 0], az: 72, el: 38, dist: 2.1 } },
        { d: 5.4, c: '气与提子：白子四周有四口“气”。黑棋占掉最后一口，就把它提走。|Liberties: a stone has four neighbouring points. Black takes the last one and lifts it off.', setup: cap, moves: [[1.6, 'a', 'k20', [9, 8]], [3.2, null, 'w0', 'off']], shot: 0.8, score: [[0, say('只剩一口气', 'One liberty left')], [3.3, say('提 1 子', '1 captured')]], ring: [[0.2, [goXZ([9, 8])[0], TOP, goXZ([9, 8])[1]], '#ff3b30', 0.018, 1.4]], cam: { at: [0, TOP, 0], az: 90, el: 68, dist: 0.62 } },
        { d: 5.4, c: res.c, setup: grp, moves: res.moves, shot: 0.6, slow: 0.7, banner: [[3.4, res.b, res.col]], score: [[3.4, res.b]], snd: [[3.4, v === 2 ? 'cheer' : 'beep']], cam: { at: [0, TOP, 0], az: 90, el: 66, dist: v === 2 ? 0.72 : 0.95 } },
        { d: 5.6, score: [[0, say('打劫', 'Ko')]], c: '劫（ko）：刚被提一子，不能马上提回来，否则会无限重复。要先下别处。|Ko: you may not recapture at once, or the position would repeat for ever. Play elsewhere first.', setup: set([['k', 8, 9], ['k', 9, 10], ['k', 9, 8], ['w', 11, 9], ['w', 10, 10], ['w', 10, 8], ['w', 9, 9]]), moves: [[0.8, 'a', 'k20', [10, 9]], [1.7, null, 'w3', 'off'], [3.0, 'b', 'w20', [9, 9]], [4.4, null, 'w20', 'off']], shot: 0.62, banner: [[3.7, '打劫：不能立即提回|Ko: no immediate recapture', '#d6336c']], snd: [[3.7, 'whistle']], react: [[4.0, 'u', { rh: [-0.2, 1.2, 0.5] }]], cam: { at: [0, TOP, 0], az: 90, el: 66, dist: 0.62 } },
        { d: 5.2, c: '结束：双方都停一手后数地盘和提子，白棋另加“贴目”补偿后手。|The end: after both pass, count territory and captures; White gets komi points for moving second.', setup: (function () { var l = []; for (var y = 0; y < 19; y += 1) { if (y % 2 === 0 || y > 5 && y < 13) { l.push(['k', 8 + (y % 3 === 0 ? 1 : 0), y]); l.push(['w', 10 + (y % 3 === 0 ? 1 : 0), y]); } } return set(l); })(), moves: [], shot: 0.6, score: [[0, say('数目中', 'Counting')]], banner: [[1.8, '地多者胜|More points wins', '#1668d6', 3]], react: [[2.4, 'a', SHAKE()], [2.4, 'b', SHAKE()], [4, 'a', SHAKE()], [4, 'b', SHAKE()]], cam: { at: [0, 0.85, 0], az: 80, el: 36, dist: 2.0 } }
      ];
    },
    info: {
      id: 'go', fam: 'mind', region: 'asia', e: '⚫', n: '围棋|Go (weiqi)',
      what: '黑白双方轮流落子，用棋子围地，地盘多者胜。|Black and White place stones in turn to surround territory; the bigger share wins.',
      how: ['黑先，轮流在交叉点落子。|Black first, one stone per turn on a point.', '落下的子不再移动。|Stones do not move once played.', '围住对方使其无“气”即可提子。|Remove stones that have no liberties.', '做出两个“眼”的棋是活棋。|A group with two eyes is alive.', '双方停手后数目。|After both pass, count.'],
      rules: ['棋盘19×19（也有13×13、9×9）。|A 19×19 board (13×13 and 9×9 for practice).', '没有气的子被提走。|Stones with no liberties are captured.', '不许自杀着。|Suicide moves are illegal.', '劫：不能立即还原上一个局面。|Ko: you may not repeat the previous position.', '白棋贴目补偿（各规则数值不同）。|White receives komi (the amount varies by rule set).'],
      score: '地盘（加提子或活子）多者胜。|Territory plus captures (or area) decides.',
      fouls: ['打劫时立即提回。|Retaking a ko at once.', '悔棋。|Taking a move back.', '外部帮助。|Outside help.'],
      field: '19×19条线，361个交叉点。|19 × 19 lines, 361 points.', equip: '黑子181、白子180、棋盘、棋钟。|181 black and 180 white stones, board, clock.',
      squad: '1对1，也有团体赛。|One against one; also team events.', time: '快棋一小时内，大赛可达两天。|Under an hour to two days.',
      hist: '起源于中国，已有两千五百多年；经朝鲜半岛传入日本。|From China over 2,500 years ago, passing through Korea to Japan.',
      year: -500, place: ['中国中原|Central China', 34.6, 112.4],
      comps: ['应氏杯|Ing Cup', '三星杯|Samsung Cup', '亚运会|Asian Games'],
      safety: '久坐注意休息眼睛和身体。|Rest your eyes and stretch.',
      tips: ['先占角，再占边，最后中腹。|Corners first, then sides, then centre.', '从9×9小棋盘学起。|Start on 9×9.', '数清自己的气。|Count your liberties.'],
      quiz: [['谁先下？|Who plays first?', '黑棋|Black', '白棋|White', '年长者|The elder', '让子棋时白先。|In handicap games White starts after the stones.'], ['什么是“气”？|What is a liberty?', '相邻的空交叉点|An empty neighbouring point', '剩余时间|Time left', '提掉的子|Captured stones', '斜对角不算。|Diagonals do not count.'], ['怎样的棋一定活？|A group is safe with?', '两个眼|Two eyes', '一个眼|One eye', '十颗子|Ten stones', '对方下不进去。|The opponent cannot fill both.']],
      calls: [['停一手。|Passing.', false, '任何时候都可以。|Always allowed.'], ['下在没有气且提不到子的地方。|A self-capture move.', true, '禁止。|Illegal.'], ['劫中马上提回。|Retaking the ko immediately.', true, '禁止。|Not allowed.']],
      body: ['美国围棋协会 AGA 简明规则（各地规则不同，无全球统一规则书）|American Go Association concise rules (rule sets differ; there is no single world rulebook)', 'https://www.cs.cmu.edu/~wjh/go/rules/AGA.concise.html', '棋盘大小、黑先、气与提子、自杀禁着、劫、停手、贴目、数目法。|Board sizes, Black first, liberties and capture, self-capture, ko, passing, komi, scoring.', '中、日、韩规则的贴目与数法不同；历史为一般知识。|Chinese, Japanese and Korean komi and counting differ; history is general knowledge.'],
      cmp: [1, null, null, false], wiki: ['Go (game)', '围棋'], media: '围棋 吃子 入门', ctrlName: '黑棋下哪里|Black’s move', names: ['偏了|Elsewhere', '紧气|Last liberty', '脱先|Careless'], results: ['白逃|Escapes', '提子|Capture', '丢子|Loses a stone']
    }
  });
})();
