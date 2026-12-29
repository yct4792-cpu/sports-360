/* World Sports 360 — shared helpers for writing sports compactly. */
(function () {
  'use strict';
  var H = window.S360;
  H.RED = '#e03131'; H.BLUE = '#1c6dd0';
  H.sc = function (a, b) { return '红 ' + a + ' : ' + b + ' 蓝|Red ' + a + ' : ' + b + ' Blue'; };
  var NAMES = ['太轻|Too soft', '刚好|Just right', '太大|Too hard'];

  /* a sport written compactly:
     quiz: [question, right, wrong, wrong, why] · calls: [situation, isFoul, why] · cmp: [perSide, len, wid, olympic]
     body: [name, url, checked, notChecked] · ctrlName / names / results for the slider */
  H.sport = function (s) {
    s.quiz = s.quiz.map(function (q) { return [q[0], [q[1], q[2], q[3]], 0, q[4]]; });
    var c = s.cmp; s.cmp = { side: c[0], len: c[1], wid: c[2], olympic: !!c[3] };
    var b = s.body; s.body = { n: b[0], url: b[1], ok: b[2], no: b[3] };
    var names = s.names || NAMES;
    if (!s.ctrl) s.ctrl = { n: s.ctrlName || '力量|Power', min: 1, max: names.length, step: 1, val: s.val || 2, names: names };
    if (!s.out && s.results) s.out = function (v) { return [['结果|Result', s.results[v - 1]], [s.ctrl.n, s.ctrl.names[v - 1]]]; };
    H.item(s);
  };
  /* one official (referee, umpire, judge) */
  H.official = function (id, pos, face, o) {
    var p = { id: id, pos: pos, face: face, base: 'stand', shirt: '#f1c40f', shorts: '#1b1f27', long: true, noDisc: true, i: 4 };
    for (var k in o) p[k] = o[k];
    return p;
  };
  H.pl = function (id, team, pos, o) {
    var red = team === 'r';
    var p = { id: id, pos: pos, face: red ? 180 : 0, shirt: red ? H.RED : H.BLUE, shorts: red ? '#1d2b45' : '#f1f3f5' };
    for (var k in o) p[k] = o[k];
    return p;
  };
  /* indoor hall with a floor, or an outdoor ground, then the court itself */
  H.indoor = function (K, V, court, o) {
    o = o || {};
    V.ground({ tex: o.ground || 'wood', color: o.groundColor || '#b98a58', size: 90 });
    V.field(court);
    var w = court.w, l = court.l;
    V.hall({ w: Math.max(30, w + 18), l: Math.max(34, l + 22), h: o.h || 10 });
    V.stands({ w: w + (court.margin || 2) * 2 + 2, l: l + (court.margin || 2) * 2 + 2, rows: o.rows || 4, sides: o.sides || 'nw' });
  };
  H.outdoor = function (K, V, field, o) {
    o = o || {};
    V.ground({ tex: o.ground || 'grass', color: o.groundColor || '#5a9a45', size: o.size || 260 });
    V.field(field);
    var mg = field.margin == null ? 2 : field.margin;
    if (o.sides !== '') V.stands({ w: field.w + mg * 2 + 4, l: field.l + mg * 2 + 4, rows: o.rows || 6, sides: o.sides || 'nw', step: 1, rise: 0.55 });
  };
})();
