/* World Sports 360 — jointed athletes: rig, two-bone IK, poses, loops and actions.
   Athlete local frame: origin on the ground between the feet, +z = forward, +x = the athlete's LEFT, -x = RIGHT. */
(function () {
  'use strict';
  var T = window.THREE, H = window.S360, clamp = H.clamp;
  var UA = 0.30, FA = 0.30, TH = 0.45, SH = 0.45;
  var DOWN = new T.Vector3(0, -1, 0), UP = new T.Vector3(0, 1, 0);
  var SKIN = ['#e9b48c', '#c98d63', '#a8704a', '#7a4a2f', '#f2c6a0', '#b97f55'];
  var HAIR = ['#1d1612', '#3a2416', '#151515', '#5a3a1c', '#8a5a2a'];
  H.SKIN = SKIN;

  /* ---------- geometry ---------- */
  var GC = {};
  function geo(k, f) { var g = GC[k]; if (!g) { g = GC[k] = f(); g.userData.shared = true; } return g; }
  /* a limb segment hanging from its joint: rounded, tapered r0 (top) -> r1 (bottom) */
  function limbGeo(len, r0, r1) {
    return geo('limb' + [len, r0, r1], function () {
      var pts = [], i, a;
      for (i = 0; i <= 5; i++) { a = -Math.PI / 2 + (i / 5) * Math.PI / 2; pts.push(new T.Vector2(Math.max(0.001, Math.cos(a) * r1), -len + Math.sin(a) * r1)); }
      pts.push(new T.Vector2((r0 + r1) / 2 * 1.06, -len * 0.55));
      for (i = 0; i <= 5; i++) { a = (i / 5) * Math.PI / 2; pts.push(new T.Vector2(Math.max(0.001, Math.cos(a) * r0), Math.sin(a) * r0)); }
      return new T.LatheGeometry(pts, 14);
    });
  }
  function latheGeo(key, prof) {
    return geo(key, function () { return new T.LatheGeometry(prof.map(function (p) { return new T.Vector2(p[0], p[1]); }), 22); });
  }
  var sph = function (r) { return geo('sp' + r, function () { return new T.SphereGeometry(r, 20, 14); }); };

  /* ---------- pose data ---------- */
  var BASE = { y: 0.93, lean: 0, twist: 0, tilt: 0, rh: [-0.27, 0.82, 0.03], lh: [0.27, 0.82, 0.03], rf: [-0.12, 0, 0], lf: [0.12, 0, 0], head: 0, pitch: 0, roll: 0, lift: 0 };
  function P(o, from) {
    var p = {}, f = from || BASE, k;
    for (k in BASE) { var v = o && o[k] != null ? o[k] : f[k]; p[k] = Array.isArray(v) ? v.slice() : v; }
    return p;
  }
  function mix(a, b, u) {
    if (u <= 0) return a; if (u >= 1) return b;
    var p = {}, k;
    for (k in BASE) {
      if (Array.isArray(BASE[k])) p[k] = [a[k][0] + (b[k][0] - a[k][0]) * u, a[k][1] + (b[k][1] - a[k][1]) * u, a[k][2] + (b[k][2] - a[k][2]) * u];
      else p[k] = a[k] + (b[k] - a[k]) * u;
    }
    return p;
  }
  H.pose = P; H.mixPose = mix;
  var S = Math.sin, C = Math.cos, TAU = Math.PI * 2;

  /* ---------- looping base states: f(t seconds, run phase, speed m/s) -> pose ---------- */
  var LOOP = H.loops = {
    stand: function (t) { return P({ y: 0.93 + S(t * 2) * 0.004 }); },
    ready: function (t) { return P({ y: 0.86 + S(t * 5) * 0.012, lean: 0.22, rh: [-0.3, 1.05, 0.34], lh: [0.3, 1.0, 0.34], rf: [-0.26, 0, -0.04], lf: [0.26, 0, 0.1] }); },
    run: function (t, ph, sp) {
      var a = clamp(sp / 5, 0.35, 1), s = S(ph), c = C(ph);
      return P({
        y: 0.9 - a * 0.04 + Math.abs(C(ph)) * 0.04 * a, lean: 0.08 + a * 0.2, twist: -s * 0.12 * a,
        rf: [-0.1, Math.max(0, -c) * 0.32 * a, -s * 0.48 * a], lf: [0.1, Math.max(0, c) * 0.32 * a, s * 0.48 * a],
        rh: [-0.27, 1.0 + s * 0.16 * a, 0.05 + s * 0.36 * a], lh: [0.27, 1.0 - s * 0.16 * a, 0.05 - s * 0.36 * a]
      });
    },
    /* side-on fencing / karate guard, boxing guard */
    guard: function (t) { return P({ y: 0.86 + S(t * 6) * 0.015, lean: 0.12, twist: 0.2, rh: [-0.13, 1.42, 0.24], lh: [0.1, 1.4, 0.34], rf: [-0.2, 0, -0.22], lf: [0.16, 0, 0.24] }); },
    fence: function (t) { return P({ y: 0.82 + S(t * 6) * 0.01, twist: 0.85, rh: [-0.2, 1.18, 0.5], lh: [0.28, 1.52, -0.3], rf: [-0.06, 0, 0.34], lf: [0.14, 0, -0.34] }); },
    grip: function () { return P({ y: 0.82, lean: 0.35, rh: [-0.18, 1.2, 0.48], lh: [0.18, 1.15, 0.48], rf: [-0.3, 0, 0.05], lf: [0.28, 0, -0.12] }); },
    crouch: function () { return P({ y: 0.6, lean: 0.55, rh: [-0.3, 0.72, 0.42], lh: [0.3, 0.72, 0.42], rf: [-0.28, 0, 0], lf: [0.28, 0, 0.1] }); },
    squat: function () { return P({ y: 0.45, lean: 0.5, rh: [-0.25, 0.5, 0.45], lh: [0.25, 0.5, 0.45], rf: [-0.3, 0, 0.1], lf: [0.3, 0, 0.1] }); },
    blocks: function () { return P({ y: 0.6, lean: 1.3, head: -0.7, rh: [-0.3, 0.03, 0.46], lh: [0.3, 0.03, 0.46], rf: [-0.14, 0.05, -0.62], lf: [0.14, 0.05, -0.28] }); },
    sit: function () { return P({ y: 0.55, lean: 0.05, rh: [-0.2, 0.8, 0.35], lh: [0.2, 0.8, 0.35], rf: [-0.18, 0.1, 0.45], lf: [0.18, 0.1, 0.45] }); },
    floor: function () { return P({ y: 0.16, lean: 0.25, rh: [-0.2, 0.25, 0.4], lh: [0.2, 0.25, 0.4], rf: [-0.42, 0.05, 0.3], lf: [0.42, 0.05, 0.3] }); },
    kneel: function () { return P({ y: 0.5, lean: 0.15, rh: [-0.25, 0.7, 0.3], lh: [0.25, 0.7, 0.3], rf: [-0.14, 0.05, -0.35], lf: [0.16, 0, 0.3] }); },
    cycle: function (t, ph) {
      var a = ph || t * 7;
      return P({ y: 0.98, lean: 0.95, head: -0.6, rh: [-0.21, 0.98, 0.62], lh: [0.21, 0.98, 0.62], rf: [-0.11, 0.3 + S(a) * 0.17, 0.12 + C(a) * 0.17], lf: [0.11, 0.3 - S(a) * 0.17, 0.12 - C(a) * 0.17] });
    },
    skate: function (t, ph) {
      var a = ph ? ph * 0.45 : t * 4, s = S(a);
      return P({ y: 0.72, lean: 0.75, head: -0.45, tilt: s * 0.1, rh: [-0.3 - Math.max(0, s) * 0.3, 0.9, -s * 0.4], lh: [0.3 + Math.max(0, -s) * 0.3, 0.9, s * 0.4], rf: [-0.14 - Math.max(0, s) * 0.45, Math.max(0, -s) * 0.1, -Math.max(0, s) * 0.3], lf: [0.14 + Math.max(0, -s) * 0.45, Math.max(0, s) * 0.1, -Math.max(0, -s) * 0.3] });
    },
    tuck: function () { return P({ y: 0.55, lean: 1.0, head: -0.7, rh: [-0.14, 0.75, 0.55], lh: [0.14, 0.75, 0.55], rf: [-0.14, 0, 0.02], lf: [0.14, 0, 0.02] }); },
    ski: function (t) { var s = S(t * 2.4); return P({ y: 0.72, lean: 0.55, tilt: s * 0.18, head: -0.3, rh: [-0.45, 0.85, 0.28], lh: [0.45, 0.85, 0.28], rf: [-0.15, 0, s * 0.05], lf: [0.15, 0, -s * 0.05] }); },
    board: function () { return P({ y: 0.72, lean: 0.3, twist: 0.45, rh: [-0.55, 1.1, -0.2], lh: [0.55, 1.15, 0.25], rf: [-0.04, 0, -0.34], lf: [0.04, 0, 0.34] }); },
    swim: function (t, ph) {
      var a = ph ? ph * 0.9 : t * 4;
      return P({ pitch: 1.5, y: 0.93, head: -0.35, roll: S(a) * 0.35,
        rh: [-0.24, 1.4 - C(a) * 0.62, 0.05 + S(a) * 0.45], lh: [0.24, 1.4 + C(a) * 0.62, 0.05 - S(a) * 0.45],
        rf: [-0.12, 0.05, S(a * 3) * 0.16], lf: [0.12, 0.05, -S(a * 3) * 0.16] });
    },
    backstroke: function (t, ph) { var a = ph ? ph * 0.9 : t * 4, p = LOOP.swim(t, ph); p.pitch = -1.52; p.head = 0.45; p.rh = [-0.3 - Math.abs(S(a)) * 0.2, 1.4 + C(a) * 0.62, -S(a) * 0.45]; p.lh = [0.3 + Math.abs(S(a)) * 0.2, 1.4 - C(a) * 0.62, S(a) * 0.45]; return p; },
    breaststroke: function (t, ph) { var a = ph ? ph * 0.8 : t * 3.4, o = Math.max(0, S(a)), k = Math.max(0, -S(a)); return P({ pitch: 1.3 - o * 0.3, head: -0.5 - o * 0.3, rh: [-0.1 - o * 0.45, 1.95 - o * 0.55, 0.05], lh: [0.1 + o * 0.45, 1.95 - o * 0.55, 0.05], rf: [-0.12 - k * 0.35, 0.05 + k * 0.45, -k * 0.2], lf: [0.12 + k * 0.35, 0.05 + k * 0.45, -k * 0.2] }); },
    butterfly: function (t, ph) { var a = ph ? ph * 0.8 : t * 3.6; return P({ pitch: 1.5 + S(a) * 0.15, head: -0.4, y: 0.93, rh: [-0.35 - Math.abs(S(a)) * 0.3, 1.4 - C(a) * 0.65, S(a) * 0.4], lh: [0.35 + Math.abs(S(a)) * 0.3, 1.4 - C(a) * 0.65, S(a) * 0.4], rf: [-0.07, 0.05, S(a * 2) * 0.2], lf: [0.07, 0.05, S(a * 2) * 0.2] }); },
    tread: function (t) { return P({ y: 0.9, rh: [-0.45, 1.15 + S(t * 4) * 0.08, 0.2], lh: [0.45, 1.15 - S(t * 4) * 0.08, 0.2], rf: [-0.2, 0.3 + S(t * 5) * 0.15, 0.1], lf: [0.2, 0.3 - S(t * 5) * 0.15, 0.1] }); },
    row: function (t) { var u = (S(t * 3.2) + 1) / 2; return P({ y: 0.34, lean: -0.3 + u * 0.75, rh: [-0.16, 0.66, 0.18 + u * 0.55], lh: [0.16, 0.66, 0.18 + u * 0.55], rf: [-0.14, 0.16, 0.72], lf: [0.14, 0.16, 0.72] }); },
    paddle: function (t) { var u = S(t * 4), v = C(t * 4); return P({ y: 0.45, lean: 0.3 + u * 0.15, twist: 0.35 + u * 0.2, rh: [-0.42, 0.62 + Math.max(0, v) * 0.3, 0.2 + u * 0.4], lh: [-0.14, 1.12 + Math.max(0, v) * 0.15, 0.2 + u * 0.35], rf: [-0.14, 0.05, 0.6], lf: [0.14, 0.05, -0.3] }); },
    ride: function (t) { return P({ y: 0.9 + S(t * 8) * 0.03, lean: 0.25, rh: [-0.14, 1.05, 0.38], lh: [0.14, 1.05, 0.38], rf: [-0.34, 0.36, 0.2], lf: [0.34, 0.36, 0.2] }); },
    handstand: function () { return P({ pitch: Math.PI, rh: [-0.2, 2.0, 0.02], lh: [0.2, 2.0, 0.02], rf: [-0.06, 0, 0], lf: [0.06, 0, 0] }); },
    lie: function () { return P({ pitch: -1.5, rh: [-0.35, 0.9, 0.05], lh: [0.35, 0.9, 0.05] }); },
    prone: function () { return P({ pitch: 1.5, head: -0.8, rh: [-0.15, 1.6, 0.3], lh: [0.15, 1.75, 0.3] }); },
    hang: function () { return P({ rh: [-0.2, 1.98, 0.02], lh: [0.2, 1.98, 0.02], rf: [-0.1, 0.02, 0.05], lf: [0.1, 0.06, -0.04] }); },
    aim: function () { return P({ twist: 1.25, head: 0, rh: [-0.12, 1.5, 0.05], lh: [0.1, 1.45, 0.72], rf: [-0.06, 0, -0.3], lf: [0.06, 0, 0.3] }); }
  };

  /* ---------- one-shot actions. wind -> hit (at u=0.5) -> follow. limb = what touches the ball ---------- */
  function A(dur, limb, wind, hit, follow, o) { var a = { dur: dur, limb: limb, wind: wind, hit: hit, follow: follow }; for (var k in o) a[k] = o[k]; return a; }
  var ACT = H.actions = {
    smash: A(0.9, 'rh', { twist: -0.75, lean: -0.22, head: -0.35, rh: [-0.5, 1.75, -0.35], lh: [0.25, 1.95, 0.3], rf: [-0.22, 0.2, -0.3], lf: [0.2, 0.25, 0.15] }, { twist: 0.15, lean: 0.12, head: -0.3, rh: [-0.25, 2.1, 0.25], lh: [0.3, 1.2, 0.15], rf: [-0.18, 0.12, 0], lf: [0.2, 0.15, -0.1] }, { twist: 0.65, lean: 0.45, rh: [0.2, 0.8, 0.35], lh: [0.35, 0.95, -0.2], rf: [-0.15, 0, 0.3], lf: [0.2, 0.1, -0.35] }, { air: true }),
    overhead: A(0.9, 'rh', { twist: -0.6, lean: -0.15, head: -0.3, rh: [-0.45, 1.7, -0.25], lh: [0.25, 1.9, 0.25], rf: [-0.22, 0, -0.3] }, { rh: [-0.28, 2.08, 0.15], lh: [0.3, 1.2, 0.15], head: -0.3 }, { twist: 0.45, lean: 0.25, rh: [0.1, 1.0, 0.45] }, { air: true }),
    forehand: A(0.8, 'rh', { twist: -0.8, lean: 0.15, rh: [-0.65, 1.0, -0.35], lh: [0.2, 1.15, 0.4] }, { twist: 0.05, lean: 0.2, y: 0.84, rh: [-0.65, 0.95, 0.35], lh: [0.35, 1.05, 0.1] }, { twist: 0.8, rh: [0.15, 1.45, 0.3], lh: [0.35, 1.0, -0.1] }),
    backhand: A(0.8, 'rh', { twist: 0.85, lean: 0.2, rh: [0.3, 1.0, -0.05], lh: [0.45, 1.0, -0.2], rf: [0.0, 0, 0.3] }, { twist: 0.15, lean: 0.25, y: 0.82, rh: [-0.5, 1.0, 0.45], lh: [0.35, 1.0, -0.2] }, { twist: -0.6, rh: [-0.7, 1.35, -0.15], lh: [0.4, 1.0, 0.0] }),
    twohand: A(0.8, 'rh', { twist: -0.85, lean: 0.2, rh: [-0.55, 0.95, -0.3], lh: [-0.45, 1.0, -0.22] }, { y: 0.84, lean: 0.25, rh: [-0.45, 0.9, 0.42], lh: [-0.28, 0.95, 0.45] }, { twist: 0.85, rh: [0.3, 1.4, 0.15], lh: [0.4, 1.45, 0.05] }),
    lunge: A(0.9, 'rh', { y: 0.82, lean: 0.2, rh: [-0.4, 1.2, 0.15] }, { y: 0.52, lean: 0.55, head: -0.3, rh: [-0.35, 0.75, 0.85], lh: [0.45, 1.0, -0.5], rf: [-0.18, 0, 0.82], lf: [0.2, 0.08, -0.5] }, { y: 0.62, lean: 0.4, rh: [-0.3, 1.25, 0.6], rf: [-0.18, 0, 0.6] }),
    serve: A(1.1, 'rh', { y: 0.9, lean: 0.12, twist: -0.4, rh: [-0.55, 0.85, -0.2], lh: [0.02, 1.08, 0.48] }, { rh: [-0.3, 0.9, 0.42], lh: [0.12, 1.05, 0.4] }, { twist: 0.3, rh: [-0.05, 1.35, 0.5], lh: [0.3, 0.9, 0.2] }),
    tennisServe: A(1.4, 'rh', { twist: -0.9, lean: -0.3, head: -0.6, y: 0.8, rh: [-0.55, 1.4, -0.45], lh: [0.18, 2.15, 0.35] }, { head: -0.4, lean: 0.1, rh: [-0.2, 2.12, 0.28], lh: [0.25, 1.3, 0.2], rf: [-0.14, 0.15, 0], lf: [0.14, 0.2, 0] }, { twist: 0.75, lean: 0.55, rh: [0.35, 0.75, 0.3], lh: [0.2, 1.0, 0.1] }, { air: true }),
    push: A(0.6, 'rh', { rh: [-0.3, 1.1, 0.2] }, { lean: 0.3, rh: [-0.2, 1.05, 0.62] }, { rh: [-0.2, 1.15, 0.55] }),
    throw: A(1.0, 'rh', { twist: -0.95, lean: -0.15, rh: [-0.5, 1.65, -0.45], lh: [0.3, 1.45, 0.45], lf: [0.14, 0.2, 0.35], rf: [-0.16, 0, -0.25] }, { twist: 0.15, lean: 0.15, rh: [-0.3, 1.9, 0.35], lh: [0.35, 1.1, 0.1], lf: [0.14, 0, 0.45], rf: [-0.16, 0, -0.35] }, { twist: 0.7, lean: 0.55, rh: [0.2, 0.85, 0.45], lh: [0.35, 1.0, -0.25], lf: [0.14, 0, 0.45], rf: [-0.16, 0.25, -0.2] }, { release: true }),
    bowlArm: A(1.1, 'rh', { twist: -0.6, lean: -0.1, rh: [-0.35, 0.75, -0.65], lh: [0.25, 1.9, 0.3], lf: [0.12, 0.25, 0.4] }, { lean: 0.1, rh: [-0.26, 2.1, 0.02], lh: [0.35, 0.95, 0.15], lf: [0.12, 0, 0.5], rf: [-0.14, 0.1, -0.3] }, { lean: 0.6, twist: 0.6, rh: [0.15, 0.7, 0.4], lh: [0.3, 1.0, -0.3], rf: [-0.1, 0.3, 0.1] }, { release: true }),
    underarm: A(1.1, 'rh', { y: 0.82, lean: 0.25, rh: [-0.3, 1.05, -0.55], lh: [0.45, 1.0, 0.2], rf: [-0.14, 0, -0.3], lf: [0.14, 0, 0.3] }, { y: 0.62, lean: 0.5, head: -0.3, rh: [-0.26, 0.35, 0.45], lh: [0.55, 0.9, 0.0], lf: [0.16, 0, 0.55], rf: [-0.14, 0.05, -0.45] }, { y: 0.75, lean: 0.3, rh: [-0.24, 1.4, 0.55], rf: [0.2, 0.12, -0.4] }, { release: true }),
    chest: A(0.8, 'both', { y: 0.86, lean: 0.15, rh: [-0.16, 1.2, 0.18], lh: [0.16, 1.2, 0.18] }, { lean: 0.15, rh: [-0.14, 1.3, 0.55], lh: [0.14, 1.3, 0.55] }, { rh: [-0.18, 1.35, 0.65], lh: [0.18, 1.35, 0.65] }, { release: true }),
    shoot: A(1.1, 'rh', { y: 0.72, lean: 0.2, rh: [-0.14, 1.25, 0.3], lh: [0.14, 1.25, 0.3] }, { y: 0.93, head: -0.2, rh: [-0.18, 2.05, 0.28], lh: [0.12, 1.9, 0.22], rf: [-0.14, 0.08, 0], lf: [0.14, 0.08, 0] }, { rh: [-0.16, 1.95, 0.5], lh: [0.22, 1.5, 0.2] }, { air: true, release: true }),
    dunk: A(1.1, 'rh', { y: 0.7, lean: 0.25, rh: [-0.25, 1.1, 0.3], lh: [0.2, 1.1, 0.3] }, { rh: [-0.2, 2.12, 0.3], lh: [0.35, 1.5, 0.1], rf: [-0.15, 0.3, -0.2], lf: [0.15, 0.2, 0.15] }, { rh: [-0.2, 1.6, 0.5], lh: [0.3, 1.2, 0.2] }, { air: true, release: true }),
    block: A(0.9, 'both', { y: 0.72, lean: 0.15, rh: [-0.25, 1.3, 0.25], lh: [0.25, 1.3, 0.25] }, { head: -0.25, rh: [-0.2, 2.12, 0.18], lh: [0.2, 2.12, 0.18], rf: [-0.14, 0.05, 0], lf: [0.14, 0.05, 0] }, { rh: [-0.25, 1.75, 0.3], lh: [0.25, 1.75, 0.3] }, { air: true }),
    set: A(0.8, 'both', { y: 0.8, rh: [-0.16, 1.55, 0.2], lh: [0.16, 1.55, 0.2], head: -0.3 }, { y: 0.9, head: -0.5, rh: [-0.11, 1.86, 0.2], lh: [0.11, 1.86, 0.2] }, { rh: [-0.15, 2.05, 0.3], lh: [0.15, 2.05, 0.3], head: -0.5 }),
    dig: A(0.9, 'both', { y: 0.68, lean: 0.4, rh: [-0.06, 0.75, 0.45], lh: [0.06, 0.75, 0.45], rf: [-0.34, 0, 0], lf: [0.34, 0, 0.12] }, { y: 0.66, lean: 0.4, rh: [-0.04, 0.82, 0.58], lh: [0.04, 0.82, 0.58], rf: [-0.34, 0, 0], lf: [0.34, 0, 0.12] }, { y: 0.82, rh: [-0.05, 1.15, 0.6], lh: [0.05, 1.15, 0.6] }),
    kick: A(0.85, 'rf', { lean: 0.05, twist: -0.3, rf: [-0.2, 0.45, -0.55], lf: [0.14, 0, 0.1], lh: [0.6, 1.15, 0.25], rh: [-0.45, 0.95, -0.25] }, { lean: 0.12, rf: [-0.08, 0.14, 0.42], lf: [0.16, 0, 0.0], lh: [0.55, 1.15, -0.1], rh: [-0.4, 1.0, 0.1] }, { lean: -0.15, twist: 0.35, rf: [0.12, 0.85, 0.65], lh: [0.35, 0.9, -0.35], rh: [-0.35, 1.2, 0.4] }),
    pass: A(0.7, 'rf', { rf: [-0.25, 0.2, -0.25], lh: [0.45, 1.0, 0.1] }, { rf: [-0.05, 0.1, 0.35], twist: 0.2 }, { rf: [0.0, 0.3, 0.5] }),
    highkick: A(0.9, 'rf', { twist: -0.4, rh: [-0.2, 1.35, 0.2], lh: [0.18, 1.45, 0.3], rf: [-0.3, 0.6, 0.0], lf: [0.14, 0, 0.05] }, { lean: -0.45, twist: 0.6, tilt: 0.25, rf: [-0.05, 1.5, 0.78], lf: [0.16, 0, -0.02], rh: [-0.55, 1.0, -0.25], lh: [0.2, 1.35, 0.25] }, { twist: 0.8, rf: [0.3, 0.7, 0.45] }),
    overheadKick: A(1.2, 'rf', { y: 0.8, lean: -0.3, rf: [-0.15, 0.4, 0.2], lf: [0.15, 0.2, 0.3] }, { pitch: -1.7, lift: 0.55, rf: [-0.1, 0.55, 0.85], lf: [0.15, 0.1, 0.1], rh: [-0.6, 1.2, -0.1], lh: [0.6, 1.2, -0.1] }, { pitch: -0.8, lift: 0.2, rf: [-0.1, 0.4, 0.3] }),
    head: A(0.8, 'head', { y: 0.7, lean: -0.25, rh: [-0.45, 1.1, -0.1], lh: [0.45, 1.1, -0.1] }, { lean: 0.3, head: 0.3, rh: [-0.5, 1.2, -0.25], lh: [0.5, 1.2, -0.25], rf: [-0.13, 0.15, -0.2], lf: [0.13, 0.1, -0.15] }, { y: 0.82, lean: 0.35 }, { air: true }),
    catch: A(1.0, 'both', { rh: [-0.22, 1.25, 0.4], lh: [0.22, 1.25, 0.4] }, { y: 0.86, rh: [-0.11, 1.3, 0.48], lh: [0.11, 1.3, 0.48] }, { rh: [-0.13, 1.15, 0.25], lh: [0.13, 1.15, 0.25] }),
    pickup: A(1.0, 'rh', { y: 0.7, lean: 0.5 }, { y: 0.45, lean: 1.0, rh: [-0.15, 0.1, 0.45], lh: [0.3, 0.6, 0.2], rf: [-0.18, 0, 0.1], lf: [0.2, 0, -0.2] }, { y: 0.8, lean: 0.25, rh: [-0.25, 1.0, 0.35] }),
    dive: A(1.3, 'both', { y: 0.65, lean: 0.4, rh: [-0.35, 0.9, 0.35], lh: [0.35, 0.9, 0.35] }, { roll: 1.35, lift: 0.1, rh: [-0.15, 2.0, 0.15], lh: [0.15, 2.0, 0.15], rf: [-0.2, 0.05, -0.2], lf: [0.14, 0.2, 0.15] }, { roll: 1.45, lift: -0.5, rh: [-0.15, 1.9, 0.3], lh: [0.15, 1.9, 0.3] }, { keepRoll: true }),
    tackle: A(1.1, 'both', { y: 0.7, lean: 0.6, rh: [-0.35, 0.9, 0.4], lh: [0.35, 0.9, 0.4] }, { y: 0.6, pitch: 0.75, rh: [-0.3, 1.45, 0.55], lh: [0.3, 1.45, 0.55], rf: [-0.15, 0.1, -0.35], lf: [0.15, 0.3, -0.2] }, { pitch: 1.35, lift: -0.55, rh: [-0.3, 1.7, 0.35], lh: [0.3, 1.7, 0.35] }),
    slide: A(1.2, 'rf', { y: 0.75, lean: 0.15 }, { y: 0.28, lean: -0.55, rf: [-0.1, 0.06, 0.95], lf: [0.3, 0.05, 0.2], rh: [-0.55, 0.3, -0.35], lh: [0.5, 0.9, 0.0] }, { y: 0.35, lean: -0.3, rf: [-0.1, 0.06, 0.8], lf: [0.3, 0.05, 0.25] }),
    punch: A(0.55, 'rh', { twist: -0.45, rh: [-0.28, 1.35, 0.05] }, { twist: 0.55, lean: 0.2, rh: [-0.06, 1.47, 0.78] }, { twist: 0.2, rh: [-0.2, 1.38, 0.4] }),
    jab: A(0.45, 'lh', { lh: [0.2, 1.38, 0.2] }, { twist: -0.35, lh: [0.04, 1.48, 0.8] }, { lh: [0.14, 1.4, 0.4] }),
    thrust: A(0.9, 'rh', { rh: [-0.2, 1.15, 0.35] }, { y: 0.66, rh: [-0.12, 1.2, 1.0], lh: [0.35, 0.95, -0.55], rf: [-0.06, 0, 0.82], lf: [0.14, 0, -0.55], lean: 0.25 }, { rh: [-0.2, 1.2, 0.7] }),
    grab: A(0.8, 'both', { rh: [-0.3, 1.2, 0.35], lh: [0.3, 1.2, 0.35] }, { lean: 0.35, rh: [-0.16, 1.25, 0.62], lh: [0.16, 1.15, 0.62] }, { rh: [-0.18, 1.2, 0.5], lh: [0.18, 1.15, 0.5] }),
    hipThrow: A(1.4, 'both', { twist: -0.2, lean: 0.25, rh: [-0.2, 1.25, 0.5], lh: [0.2, 1.3, 0.5] }, { y: 0.72, twist: 1.3, lean: 0.7, rh: [0.1, 1.1, 0.35], lh: [0.4, 1.2, 0.1], rf: [0.05, 0, 0.2], lf: [0.25, 0, -0.1] }, { y: 0.62, twist: 1.1, lean: 1.0, rh: [0.25, 0.7, 0.45], lh: [0.45, 0.8, 0.2] }),
    fall: A(1.2, 'none', { lean: -0.35, rh: [-0.5, 1.2, 0.3], lh: [0.5, 1.2, 0.3] }, { pitch: -1.0, lift: -0.3, rf: [-0.2, 0.35, 0.3], lf: [0.2, 0.15, 0.1], rh: [-0.65, 1.1, -0.1], lh: [0.65, 1.1, -0.1] }, { pitch: -1.5, lift: -0.8, rh: [-0.6, 0.9, 0.05], lh: [0.6, 0.9, 0.05] }, { hold: true }),
    cheer: A(1.6, 'none', { y: 0.82 }, { rh: [-0.45, 2.0, 0.1], lh: [0.45, 2.0, 0.1], lift: 0.18, head: -0.2 }, { rh: [-0.45, 1.95, 0.1], lh: [0.45, 1.95, 0.1] }),
    armUp: A(1.8, 'none', {}, { rh: [-0.22, 2.1, 0.05] }, { rh: [-0.22, 2.1, 0.05] }, { hold: true }),
    armOut: A(1.8, 'none', {}, { rh: [-0.9, 1.42, 0.05] }, { rh: [-0.9, 1.42, 0.05] }, { hold: true }),
    armsOut: A(1.8, 'none', {}, { rh: [-0.9, 1.42, 0.05], lh: [0.9, 1.42, 0.05] }, { rh: [-0.9, 1.42, 0.05], lh: [0.9, 1.42, 0.05] }, { hold: true }),
    point: A(1.8, 'none', {}, { rh: [-0.3, 1.35, 0.72] }, { rh: [-0.3, 1.35, 0.72] }, { hold: true }),
    pointDown: A(1.8, 'none', {}, { lean: 0.25, rh: [-0.3, 0.75, 0.6] }, { lean: 0.25, rh: [-0.3, 0.75, 0.6] }, { hold: true }),
    golf: A(1.8, 'rh', { twist: -1.35, lean: 0.45, head: 0.3, rh: [0.0, 1.75, -0.35], lh: [0.05, 1.72, -0.3] }, { y: 0.88, lean: 0.55, head: 0.35, rh: [-0.03, 0.82, 0.45], lh: [0.03, 0.84, 0.45] }, { twist: 1.4, lean: 0.05, rh: [0.3, 1.75, -0.1], lh: [0.35, 1.72, -0.12] }),
    batSwing: A(1.0, 'rh', { twist: -1.0, rh: [-0.45, 1.45, -0.3], lh: [-0.38, 1.42, -0.25], lf: [0.14, 0.15, 0.3] }, { twist: 0.2, lean: 0.15, rh: [-0.4, 1.05, 0.45], lh: [-0.25, 1.08, 0.45], lf: [0.14, 0, 0.45] }, { twist: 1.3, rh: [0.4, 1.4, -0.1], lh: [0.45, 1.42, -0.15], lf: [0.14, 0, 0.45] }),
    stick: A(0.8, 'rh', { twist: -0.6, lean: 0.35, rh: [-0.45, 1.1, -0.35], lh: [-0.2, 1.1, -0.15] }, { y: 0.76, lean: 0.55, rh: [-0.3, 0.75, 0.35], lh: [-0.05, 0.9, 0.38] }, { twist: 0.6, lean: 0.25, rh: [0.15, 1.15, 0.45], lh: [0.25, 1.2, 0.3] }),
    cue: A(1.2, 'rh', { lean: 1.0, y: 0.82, head: -0.7, rh: [-0.3, 1.0, -0.35], lh: [0.0, 1.0, 0.65] }, { lean: 1.0, y: 0.82, head: -0.7, rh: [-0.24, 1.0, -0.05], lh: [0.0, 1.0, 0.65] }, { lean: 1.0, y: 0.82, head: -0.7, rh: [-0.2, 1.0, 0.1], lh: [0.0, 1.0, 0.65] }),
    release: A(1.2, 'rh', {}, { twist: 1.25, rh: [-0.3, 1.5, -0.15], lh: [0.1, 1.45, 0.72] }, { twist: 1.25, rh: [-0.42, 1.5, -0.3], lh: [0.1, 1.4, 0.72] }),
    lift: A(3.0, 'none', { y: 0.45, lean: 0.75, head: -0.5, rh: [-0.45, 0.25, 0.35], lh: [0.45, 0.25, 0.35], rf: [-0.22, 0, 0.1], lf: [0.22, 0, 0.1] }, { y: 0.55, rh: [-0.45, 1.7, 0.05], lh: [0.45, 1.7, 0.05], rf: [-0.3, 0, 0], lf: [0.3, 0, 0] }, { y: 0.93, rh: [-0.48, 2.06, 0.0], lh: [0.48, 2.06, 0.0], rf: [-0.2, 0, 0], lf: [0.2, 0, 0] }, { hold: true }),
    move: A(0.8, 'rh', { rh: [-0.2, 1.1, 0.35], lean: 0.1 }, { lean: 0.45, rh: [-0.1, 0.9, 0.55] }, { lean: 0.2, rh: [-0.2, 0.9, 0.4] }),
    hop: A(0.7, 'none', { y: 0.72, lean: 0.2 }, { lift: 0.45, rf: [-0.14, 0.18, -0.08], lf: [0.14, 0.18, 0.08], rh: [-0.4, 1.3, 0.1], lh: [0.4, 1.3, 0.1] }, { y: 0.75 })
  };

  /* pose at action progress u (0..1) on top of the base pose */
  function actionPose(base, a, u) {
    var w = P(a.wind, base), h = P(a.hit, w), f = P(a.follow, h);
    if (u < 0.3) return mix(base, w, H.ease(u / 0.3));
    if (u < 0.5) { var k = (u - 0.3) / 0.2; return mix(w, h, k * k * 0.4 + k * 0.6); }
    if (u < 0.72) return mix(h, f, H.ease((u - 0.5) / 0.22));
    if (a.hold) return f;
    return mix(f, base, H.ease((u - 0.72) / 0.28));
  }
  H.actionPose = actionPose;

  /* ---------- the rig ----------
     o: { skin, hair, shirt, shorts, socks, shoes, long (trousers), sleeves, skirt, bare (feet), gloves, helmet, cap, hairLong, goggles, belt, vest, suit (one colour body suit), scale, n (number text) } */
  H.Athlete = function (K, o) {
    o = o || {};
    var me = this, M = K.m, i = o.i || 0;
    var skin = M.matte(o.skin || SKIN[i % SKIN.length], { roughness: 0.62 });
    var hair = M.matte(o.hair || HAIR[i % HAIR.length], { roughness: 0.75 });
    var shirt = M.matte(o.suit || o.shirt || '#d7263d', { roughness: 0.72 });
    var shorts = M.matte(o.suit || o.shorts || '#1d2b45', { roughness: 0.75 });
    var socks = M.matte(o.socks || '#f4f4f4', { roughness: 0.8 });
    var shoes = o.bare ? skin : M.plastic(o.shoes || '#f7f7f7');
    var root = (me.root = new T.Group());
    K.root.add(root);
    root.scale.setScalar(o.scale || 1);
    function add(parent, g, mat, x, y, z) {
      var m = new T.Mesh(g, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; m.receiveShadow = true; parent.add(m);
      m.userData.shell = true; K.shells.push(m); return m;
    }
    function G(parent, x, y, z) { var g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); parent.add(g); return g; }
    var boneMat = M.glow('#fff3b0', 0.85), jointMat = M.glow('#ff8a2a', 0.9);
    function bone(parent, len) {
      var m = new T.Mesh(geo('bone' + len, function () { return new T.CylinderGeometry(0.027, 0.027, len, 8); }), boneMat);
      m.position.y = -len / 2; parent.add(m); K.onlyXray(m);
      var j = new T.Mesh(sph(0.046), jointMat); parent.add(j); K.onlyXray(j);
    }
    var body = G(root, 0, 0.93, 0); body.rotation.order = 'YXZ';
    var torso = G(body, 0, 0, 0); torso.rotation.order = 'YXZ';
    /* pelvis + chest */
    var pel = add(body, latheGeo('pelvis', [[0.001, -0.11], [0.1, -0.09], [0.15, -0.02], [0.145, 0.08], [0.13, 0.13]]), shorts); pel.scale.z = 0.72;
    var chest = add(torso, latheGeo('chest', [[0.125, 0.08], [0.128, 0.2], [0.162, 0.36], [0.19, 0.47], [0.165, 0.55], [0.08, 0.6], [0.001, 0.61]]), shirt); chest.scale.z = 0.66;
    if (o.belt) { var bl = add(torso, geo('belt', function () { return new T.TorusGeometry(0.135, 0.025, 8, 28); }), M.matte(o.belt), 0, 0.1, 0); bl.rotation.x = Math.PI / 2; bl.scale.y = 0.72; }
    if (o.vest) { var vs = add(torso, latheGeo('vest', [[0.134, 0.14], [0.17, 0.36], [0.198, 0.47], [0.17, 0.555]]), M.matte(o.vest)); vs.scale.z = 0.7; }
    if (o.skirt) { var sk = add(body, latheGeo('skirt', [[0.22, -0.3], [0.2, -0.2], [0.15, 0.04], [0.135, 0.1]]), M.matte(o.skirt, { side: T.DoubleSide })); sk.scale.z = 0.85; }
    if (o.n != null) {
      var cv = document.createElement('canvas'); cv.width = cv.height = 64; var g2 = cv.getContext('2d');
      g2.fillStyle = o.numColor || '#ffffff'; g2.font = 'bold 46px sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(String(o.n), 32, 34);
      var tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding;
      var pm = new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      var pl = new T.Mesh(geo('numpl', function () { return new T.PlaneGeometry(0.17, 0.17); }), pm); pl.position.set(0, 0.38, -0.124); pl.rotation.y = Math.PI; torso.add(pl);
    }
    /* head */
    var neck = G(torso, 0, 0.6, 0);
    add(neck, geo('neck', function () { return new T.CylinderGeometry(0.045, 0.055, 0.1, 12); }), skin, 0, 0.02, 0);
    var headG = G(neck, 0, 0.17, 0.005); me.headG = headG; me.neck = neck;
    var hd = add(headG, sph(0.112), skin); hd.scale.set(0.93, 1.08, 1);
    var hc = add(headG, geo('haircap', function () { return new T.SphereGeometry(0.118, 22, 14, 0, TAU, 0, Math.PI * 0.55); }), hair, 0, 0.012, -0.008); hc.rotation.x = -0.45; hc.scale.set(0.96, 1.08, 1.02);
    add(headG, sph(0.014), M.matte('#2a1c16'), -0.035, 0.012, 0.102); add(headG, sph(0.014), M.matte('#2a1c16'), 0.035, 0.012, 0.102);
    var ns = add(headG, sph(0.018), skin, 0, -0.018, 0.108); ns.scale.set(0.8, 1, 0.9);
    if (o.hairLong) { var pt = add(headG, limbGeo(0.2, 0.045, 0.02), hair, 0, 0.04, -0.11); pt.rotation.x = 0.35; }
    if (o.helmet) { var he = add(headG, geo('helmet', function () { return new T.SphereGeometry(0.14, 26, 16, 0, TAU, 0, Math.PI * 0.62); }), M.gloss(o.helmet), 0, 0.015, -0.006); he.rotation.x = -0.3; }
    if (o.cap) { add(headG, geo('capd', function () { return new T.SphereGeometry(0.123, 22, 12, 0, TAU, 0, Math.PI * 0.45); }), M.matte(o.cap), 0, 0.028, 0); var br = add(headG, geo('brim', function () { return new T.CylinderGeometry(0.07, 0.07, 0.012, 18, 1, false, -Math.PI / 2, Math.PI); }), M.matte(o.cap), 0, 0.048, 0.1); br.scale.z = 1.2; }
    if (o.goggles) { var gg = add(headG, geo('gogg', function () { return new T.TorusGeometry(0.11, 0.02, 8, 30); }), M.gloss(o.goggles), 0, 0.02, 0); gg.rotation.x = Math.PI / 2; }
    if (o.mask) { var mk = add(headG, sph(0.135), M.metal(o.mask, { transparent: true, opacity: 0.8 }), 0, 0, 0.012); mk.scale.set(0.95, 1.12, 1); }
    /* arms */
    function arm(side) {
      var sh = G(torso, side * 0.185, 0.49, 0), el = G(sh, 0, -UA, 0), hand = G(el, 0, -FA, 0);
      var sleeve = o.sleeves || o.suit || o.longSleeves;
      add(sh, sph(0.066), shirt, side * -0.006, -0.005, 0);
      add(sh, limbGeo(UA, 0.056, 0.042), sleeve ? shirt : skin);
      if (!sleeve) add(sh, limbGeo(0.13, 0.062, 0.053), shirt);
      add(el, limbGeo(FA * 0.94, 0.043, 0.03), o.longSleeves ? shirt : skin);
      var hm = o.gloves ? add(hand, sph(o.gloveR || 0.085), M.gloss(o.gloves), 0, -0.04, 0) : add(hand, sph(0.042), skin, 0, -0.03, 0);
      if (!o.gloves) hm.scale.set(0.75, 1.25, 1);
      bone(sh, UA); bone(el, FA);
      return { sh: sh, el: el, hand: hand, side: side };
    }
    function leg(side) {
      var hp = G(body, side * 0.093, -0.02, 0), kn = G(hp, 0, -TH, 0), an = G(kn, 0, -SH, 0);
      add(hp, limbGeo(TH, 0.082, 0.052), o.long || o.suit ? shorts : skin);
      if (!(o.long || o.suit)) add(hp, limbGeo(0.26, 0.09, 0.072), shorts);
      add(kn, limbGeo(SH * 0.96, 0.054, 0.034), o.long || o.suit ? shorts : skin);
      if (!(o.long || o.suit || o.bare)) add(kn, limbGeo(0.001 + SH * 0.5, 0.047, 0.038), socks, 0, -SH * 0.46, 0);
      var foot = new T.Group(); root.add(foot);
      var sm = add(foot, sph(0.06), shoes, 0, -0.005, 0.055); sm.scale.set(0.85, 0.7, o.bare ? 1.7 : 2.0);
      if (!o.bare) { var sole = add(foot, sph(0.056), M.matte(o.sole || '#3a3f47'), 0, -0.028, 0.058); sole.scale.set(0.92, 0.3, 2.1); }
      bone(hp, TH); bone(kn, SH);
      return { sh: hp, el: kn, hand: an, side: side, foot: foot };
    }
    var R = arm(-1), L = arm(1), RL = leg(-1), LL = leg(1);
    var spine = new T.Mesh(geo('spine', function () { return new T.CylinderGeometry(0.018, 0.018, 0.58, 6); }), boneMat); spine.position.y = 0.3; torso.add(spine); K.onlyXray(spine);

    /* ----- IK ----- */
    var vS = new T.Vector3(), vT = new T.Vector3(), vD = new T.Vector3(), vP = new T.Vector3(), vE = new T.Vector3(), vU = new T.Vector3(), vF = new T.Vector3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), qi = new T.Quaternion();
    function solve(limb, target, a, b, pole) {
      vS.copy(limb.sh.position);
      vD.copy(target).sub(vS);
      var d = vD.length() || 0.001;
      vD.divideScalar(d);
      d = clamp(d, Math.abs(a - b) + 0.02, a + b - 0.002);
      var ca = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
      vP.copy(pole).addScaledVector(vD, -pole.dot(vD));
      if (vP.lengthSq() < 1e-6) vP.set(1, 0, 0).addScaledVector(vD, -vD.x);
      vP.normalize();
      vE.copy(vS).addScaledVector(vD, a * ca).addScaledVector(vP, a * sa);
      vU.copy(vE).sub(vS).normalize();
      vF.copy(vS).addScaledVector(vD, d).sub(vE).normalize();
      q1.setFromUnitVectors(DOWN, vU);
      q2.setFromUnitVectors(DOWN, vF);
      limb.sh.quaternion.copy(q1);
      limb.el.quaternion.copy(qi.copy(q1).invert().multiply(q2));
    }
    var m4 = new T.Matrix4(), inv = new T.Matrix4(), tg = new T.Vector3(), pole = new T.Vector3();

    /* apply a pose. Hand/foot targets are in the upright frame (feet on y=0 when y is the hip height) */
    me.apply = function (p) {
      me.pose = p;
      body.position.set(0, p.y + p.lift, 0);
      body.rotation.set(p.pitch, 0, p.roll);
      torso.rotation.set(p.lean, p.twist, p.tilt);
      body.updateMatrix(); torso.updateMatrix();
      headG.rotation.x = p.head - p.lean * 0.5; neck.rotation.y = -p.twist * 0.7;
      inv.copy(torso.matrix).invert();
      [[R, p.rh], [L, p.lh]].forEach(function (x) {
        var limb = x[0], t = x[1];
        /* upright frame -> hips frame -> torso frame */
        tg.set(t[0], t[1] - p.y, t[2]).applyMatrix4(inv);
        pole.set(limb.side * 0.7, -0.5, -0.6);
        solve(limb, tg, UA, FA, pole);
      });
      [[RL, p.rf], [LL, p.lf]].forEach(function (x) {
        var limb = x[0], t = x[1];
        tg.set(t[0], t[1] + 0.055 - p.y, t[2]);
        pole.set(limb.side * 0.12, 0, 1);
        solve(limb, tg, TH, SH, pole);
        /* shoe stays flat unless the whole body is turned */
        limb.sh.updateMatrix(); limb.el.updateMatrix(); limb.hand.updateMatrix();
        m4.copy(body.matrix).multiply(limb.sh.matrix).multiply(limb.el.matrix).multiply(limb.hand.matrix);
        limb.foot.position.setFromMatrixPosition(m4);
        limb.foot.rotation.set(p.pitch, 0, p.roll);
        if (t[1] > 0.12) limb.foot.rotation.x = p.pitch + clamp(t[1], 0, 0.6) * 0.9;
      });
      me.equip.forEach(placeEquip);
    };

    /* positions in the athlete's local (root) frame */
    var w1 = new T.Matrix4();
    function local(limb, out) {
      limb.sh.updateMatrix(); limb.el.updateMatrix(); limb.hand.updateMatrix(); body.updateMatrix(); torso.updateMatrix();
      w1.copy(body.matrix);
      if (limb === R || limb === L) w1.multiply(torso.matrix);
      w1.multiply(limb.sh.matrix).multiply(limb.el.matrix).multiply(limb.hand.matrix);
      return out.setFromMatrixPosition(w1);
    }
    var elb = new T.Vector3(), hnd = new T.Vector3();
    function elbowLocal(limb, out) {
      w1.copy(body.matrix).multiply(torso.matrix).multiply(limb.sh.matrix).multiply(limb.el.matrix);
      return out.setFromMatrixPosition(w1);
    }
    me.limbs = { rh: R, lh: L, rf: RL, lf: LL };
    me.world = function (name, out) {
      out = out || new T.Vector3();
      root.updateMatrix();
      if (name === 'head') { body.updateMatrix(); torso.updateMatrix(); out.set(0, 0.77, 0).applyMatrix4(torso.matrix).applyMatrix4(body.matrix); }
      else if (name === 'chest') { body.updateMatrix(); torso.updateMatrix(); out.set(0, 0.4, 0.14).applyMatrix4(torso.matrix).applyMatrix4(body.matrix); }
      else if (name === 'hips') out.set(0, body.position.y, 0);
      else if (name === 'hands') { local(R, out); local(L, hnd); out.add(hnd).multiplyScalar(0.5); }
      else local(me.limbs[name] || R, out);
      return out.applyMatrix4(root.matrix);
    };

    /* ----- equipment held in a hand: obj built along +y from the grip, its face looking +z ----- */
    me.equip = [];
    var bx = new T.Vector3(), by = new T.Vector3(), bz = new T.Vector3(), mm = new T.Matrix4();
    me.hold = function (obj, hand, opt) {
      opt = opt || {};
      root.add(obj);
      obj.traverse(function (x) { if (x.isMesh) { x.userData.shell = false; } });
      var e = { obj: obj, limb: hand === 'l' ? L : R, up: opt.up || 0, dir: opt.dir ? H.V(opt.dir).normalize() : null, two: !!opt.two };
      me.equip.push(e);
      return obj;
    };
    function placeEquip(e) {
      local(e.limb, hnd); elbowLocal(e.limb, elb);
      if (e.dir) by.copy(e.dir);
      else if (e.two) { local(e.limb === R ? L : R, by); by.sub(hnd).negate().normalize(); if (!by.lengthSq()) by.set(0, -1, 0); }
      else {
        by.copy(hnd).sub(elb).normalize();
        /* tip the tool up a little when the hand is low and in front, like a player ready to swing */
        var lift = e.up * clamp((1.6 - hnd.y) / 0.6);
        if (lift > 0) by.lerp(UP, lift).normalize();
      }
      bz.set(0, 0, 1).addScaledVector(by, -by.z);
      if (bz.lengthSq() < 0.05) bz.set(0, -1, 0).addScaledVector(by, by.y);
      bz.normalize();
      bx.crossVectors(by, bz).normalize();
      mm.makeBasis(bx, by, bz);
      e.obj.position.copy(hnd);
      e.obj.quaternion.setFromRotationMatrix(mm);
    }
    me.apply(P());
  };
})();
