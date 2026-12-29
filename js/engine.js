/* World Sports 360 — the simulator: renderer, cameras, timeline, X-ray, overlays and sound. */
(function () {
  'use strict';
  var T = window.THREE, H = window.S360;
  T.ColorManagement.legacyMode = false;

  var renderer = null, envTex = null;
  function getRenderer() {
    if (renderer) return renderer;
    renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    renderer.setClearColor('#dfeaf6', 1);
    /* a small "photo studio" rendered into an environment map, for true-looking reflections */
    var es = new T.Scene();
    es.add(new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: '#8a929e', side: T.BackSide })));
    function panel(w, h, c, x, y, z, k) {
      var m = new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }); m.color.multiplyScalar(k);
      var p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.lookAt(0, 0, 0); es.add(p);
    }
    panel(8, 8, '#ffffff', 0, 5.8, 0, 2.6);
    panel(5, 7, '#fff1dc', 9.8, 1, 3, 2.2);
    panel(5, 7, '#dbe8ff', -9.8, 1, -2, 1.5);
    panel(8, 4, '#ffffff', 0, 1, 9.8, 1.2);
    var fl = new T.Mesh(new T.PlaneGeometry(20, 20), new T.MeshBasicMaterial({ color: '#8d8274' })); fl.rotation.x = -Math.PI / 2; fl.position.y = -5.9; es.add(fl);
    var pm = new T.PMREMGenerator(renderer);
    envTex = pm.fromScene(es, 0.04).texture;
    pm.dispose();
    return renderer;
  }
  H.webgl = function () { try { getRenderer(); return true; } catch (e) { return false; } };

  function makeWorld(item) {
    var scene = new T.Scene();
    scene.environment = envTex;
    scene.background = new T.Color(item.sky || '#cfe4f7');
    var hemi = new T.HemisphereLight('#ffffff', '#8c8478', 0.42);
    var sun = new T.DirectionalLight('#fff1da', 1.45);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; sun.shadow.radius = 3;
    var fill = new T.DirectionalLight('#cfe0ff', 0.4);
    fill.position.set(-6, 5, -3);
    scene.add(hemi, sun, sun.target, fill);
    var K = new H.Kit();
    scene.add(K.root);
    K.v = H.venueFor(K);
    var world = { scene: scene, K: K, hemi: hemi, sun: sun, fill: fill, xray: false };
    if (item.venue) item.venue(K, K.v);
    return world;
  }
  function disposeWorld(w) {
    w.scene.traverse(function (o) {
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) {
        if (m.map && !m.map.userData.shared) m.map.dispose();
        m.dispose();
      });
    });
  }
  var ghostFill, ghostLine;
  function setXray(w, on) {
    if (w.xray === on) return;
    w.xray = on;
    if (!ghostFill) ghostFill = new T.MeshBasicMaterial({ color: '#2f7fd0', transparent: true, opacity: 0.2, depthWrite: false, toneMapped: false });
    w.K.shells.forEach(function (o) {
      if (on) { o.userData.solid = o.material; o.userData.cast = o.castShadow; o.material = ghostFill; o.castShadow = false; }
      else if (o.userData.solid) { o.material = o.userData.solid; o.castShadow = o.userData.cast; }
    });
    w.K.xrayOnly.forEach(function (o) { o.visible = on; });
  }

  /* ---------- sound, made in the browser (no files) ---------- */
  var snd = (H.sound = (function () {
    var ac = null, master, noiseBuf, nodes = [], preset = null, on = false, clock = 0, next = 0, note = 0;
    function ctx() {
      if (ac) return ac;
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ac = new C(); master = ac.createGain(); master.gain.value = 0.7; master.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      var d = noiseBuf.getChannelData(0), last = 0;
      for (var i = 0; i < d.length; i++) { last = last * 0.86 + (Math.random() * 2 - 1) * 0.14; d[i] = last * 3.2; }
      return ac;
    }
    function gain(v) { var g = ac.createGain(); g.gain.value = v; g.connect(master); nodes.push(g); return g; }
    function noise(type, freq, q) {
      var s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      var f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 0.7;
      var g = gain(0); s.connect(f); f.connect(g); s.start(); nodes.push(s, f);
      return { g: g, f: f };
    }
    function osc(type, freq, lp) {
      var o = ac.createOscillator(); o.type = type; o.frequency.value = freq;
      var g = gain(0), out = g;
      if (lp) { var f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); f.connect(g); nodes.push(f); } else o.connect(out);
      o.start(); nodes.push(o);
      return { g: g, o: o };
    }
    function blip(f0, f1, dur, vol, type) {
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
    }
    function burst(freq, dur, vol) {
      var s = ac.createBufferSource(); s.buffer = noiseBuf;
      var f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = freq;
      var g = ac.createGain(), t = ac.currentTime; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + dur + 0.02);
    }
    function clear() { nodes.forEach(function (n) { try { if (n.stop) n.stop(); n.disconnect(); } catch (e) {} }); nodes = []; }
    var ramp = function (p, v) { p.setTargetAtTime(v, ac.currentTime, 0.08); };
    var make = {
      fan: function () { var n = noise('lowpass', 700), h = osc('sine', 100); return function (k) { ramp(n.g.gain, k * 0.75); ramp(n.f.frequency, 300 + k * 1100); ramp(h.g.gain, k * 0.04); }; },
      air: function () { var n = noise('bandpass', 1400, 0.5); return function (k) { ramp(n.g.gain, k * 0.8); ramp(n.f.frequency, 800 + k * 1400); }; },
      motor: function () { var a = osc('sawtooth', 90, 700), n = noise('bandpass', 1200, 0.8); return function (k) { ramp(a.g.gain, k * 0.09); ramp(a.o.frequency, 60 + k * 190); ramp(n.g.gain, k * 0.25); }; },
      hum: function () { var a = osc('sine', 100), b = osc('sine', 200), c = osc('sine', 300); return function (k) { ramp(a.g.gain, k * 0.13); ramp(b.g.gain, k * 0.05); ramp(c.g.gain, k * 0.02); }; },
      water: function () { var n = noise('bandpass', 600, 0.6); return function (k) { ramp(n.g.gain, k * 0.7); if (Math.random() < k * 0.18) blip(300 + Math.random() * 500, 900, 0.06, 0.05); }; },
      boil: function () { var n = noise('lowpass', 500); return function (k) { ramp(n.g.gain, k * 0.55); if (Math.random() < k * 0.55) blip(140 + Math.random() * 260, 520, 0.05, 0.09 * k); }; },
      heat: function () { var a = osc('sine', 100); return function (k) { ramp(a.g.gain, k * 0.07); if (Math.random() < k * 0.03) burst(3000, 0.03, 0.09); }; },
      sizzle: function () { var n = noise('highpass', 3000); return function (k) { ramp(n.g.gain, k * 0.3); if (Math.random() < k * 0.3) burst(2500, 0.04, 0.12 * k); }; },
      zap: function () { var a = osc('sawtooth', 100, 900); return function (k) { ramp(a.g.gain, k * 0.035); if (Math.random() < k * 0.04) { burst(1500, 0.12, 0.4); blip(1800, 80, 0.1, 0.12, 'square'); } }; },
      beep: function () { return function (k) { if (k > 0.05 && clock > next) { next = clock + 1.8; blip(2000, 2000, 0.16, 0.12); setTimeout(function () { if (on && preset) blip(2000, 2000, 0.16, 0.12); }, 240); } }; },
      tick: function () { return function (k) { if (k > 0.05 && clock > next) { next = clock + 1; burst(2500, 0.025, 0.35); } }; },
      click: function () { var a = osc('sine', 100); return function (k) { ramp(a.g.gain, k * 0.03); if (k > 0.05 && clock > next) { next = clock + 2.4; burst(1200, 0.04, 0.45); } }; },
      bell: function () { return function (k) { if (k > 0.05 && clock > next) { next = clock + 3; blip(660, 650, 0.9, 0.2); setTimeout(function () { if (on && preset) blip(523, 515, 1.1, 0.2); }, 550); } }; },
      music: function () { var seq = [523, 587, 659, 784, 880, 784, 659, 587]; return function (k) { if (k > 0.05 && clock > next) { next = clock + 0.32; var f = seq[note++ % seq.length]; blip(f, f, 0.3, 0.12 * k, 'triangle'); if (note % 4 === 1) blip(f / 4, f / 4, 0.5, 0.14 * k); } }; },
      crowd: function () { var n = noise('bandpass', 800, 0.4); return function (k) { ramp(n.g.gain, 0.09 + 0.05 * k); ramp(n.f.frequency, 600 + Math.sin(clock * 1.3) * 150); }; },
      wind: function () { var n = noise('lowpass', 500); return function (k) { ramp(n.g.gain, 0.12 + k * 0.45); ramp(n.f.frequency, 250 + k * 900); }; },
      splash: function () { var n = noise('bandpass', 700, 0.6); return function (k) { ramp(n.g.gain, 0.12 + k * 0.3); if (Math.random() < 0.12) blip(300 + Math.random() * 500, 900, 0.06, 0.04); }; },
      ice: function () { var n = noise('highpass', 2500); return function (k) { ramp(n.g.gain, k * 0.14 * (0.6 + Math.sin(clock * 8) * 0.4)); }; },
      engine: function () { var a = osc('sawtooth', 90, 900), b2 = osc('square', 45, 500); return function (k) { ramp(a.g.gain, 0.03 + k * 0.08); ramp(a.o.frequency, 80 + k * 260); ramp(b2.g.gain, 0.03 + k * 0.05); ramp(b2.o.frequency, 40 + k * 130); }; },
      quiet: function () { return function () {}; }
    };
    var one = {
      hit: function () { burst(900, 0.07, 0.6); blip(420, 140, 0.07, 0.25, 'triangle'); },
      tock: function () { blip(900, 500, 0.05, 0.3, 'triangle'); burst(2500, 0.03, 0.2); },
      bounce: function () { blip(220, 90, 0.11, 0.35); },
      kick: function () { blip(170, 55, 0.14, 0.5); burst(600, 0.05, 0.25); },
      thud: function () { blip(110, 45, 0.25, 0.55); burst(200, 0.12, 0.3); },
      clash: function () { blip(2600, 1900, 0.2, 0.15, 'square'); burst(4000, 0.08, 0.3); },
      clack: function () { burst(3000, 0.025, 0.5); blip(1700, 1500, 0.04, 0.2, 'square'); },
      swish: function () { burst(1800, 0.22, 0.25); },
      splash: function () { burst(500, 0.5, 0.55); },
      whistle: function () { blip(2900, 3100, 0.22, 0.16, 'square'); setTimeout(function () { if (on) blip(2900, 3000, 0.35, 0.16, 'square'); }, 260); },
      gun: function () { burst(300, 0.22, 0.9); blip(180, 40, 0.2, 0.5, 'square'); },
      beep: function () { blip(1500, 1500, 0.18, 0.18); },
      bell: function () { blip(880, 870, 1.0, 0.25); blip(1320, 1310, 0.8, 0.1); },
      cheer: function () { var n = noise('bandpass', 1100, 0.5), t = ac.currentTime; n.g.gain.setValueAtTime(0.001, t); n.g.gain.linearRampToValueAtTime(0.7, t + 0.35); n.g.gain.exponentialRampToValueAtTime(0.001, t + 2.2); }
    };
    var run = null;
    function start() { clear(); run = null; if (on && preset && ctx() && make[preset]) run = make[preset](); }
    return {
      get on() { return on; },
      toggle: function () { on = !on; if (on && ctx()) { ac.resume(); start(); } else { clear(); run = null; } return on; },
      use: function (p) { preset = p; next = 0; note = 0; start(); },
      stop: function () { preset = null; clear(); run = null; },
      fx: function (name) { if (on && ac && one[name]) one[name](); },
      update: function (level, dt) { clock += dt; if (on && run && ac) run(H.clamp(level)); }
    };
  })());
  document.addEventListener('visibilitychange', function () { if (document.hidden && snd.on) snd.toggle(); });

  /* ---------- the simulator ---------- */
  var VIEWS = ['auto', 'top', 'eye', 'ref', 'close', 'xray'];
  H.views = VIEWS;
  H.Sim = function (host, item, hooks) {
    var R = getRenderer();
    var ctrl = item.ctrl || { n: '力量|Power', min: 1, max: 3, step: 1, val: 2, names: ['轻|Soft', '适中|Right', '太大|Too much'] };
    var S = { t: 0, dt: 0, step: 0, f: 0, tau: 0, v: ctrl.val, xray: false };
    var st = { playing: true, speed: 1, view: 'auto', labels: true };
    var world = makeWorld(item);
    var K = world.K, play = new H.Play(K, item, world);
    var steps = play.load(S.v);
    var camera = new T.PerspectiveCamera(38, 1, 0.05, 600);
    var cam = { th: 0, ph: 1.0, r: 12, at: new T.Vector3() };
    var want = { th: 0, ph: 1.0, r: 12, at: new T.Vector3() };
    var user = { th: 0, ph: 0, zoom: 1, pan: new T.Vector3() };

    var el = R.domElement;
    host.prepend(el);
    el.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
    var tags = document.createElement('div'); tags.className = 'tags'; host.append(tags);
    var score = document.createElement('div'); score.className = 'score'; host.append(score);
    var banner = document.createElement('div'); banner.className = 'banner'; host.append(banner);
    var labelEls = K.labels.map(function (l) {
      var d = document.createElement('span'); d.className = 'tag'; d.textContent = hooks.text(l.text); d.style.display = 'none'; tags.append(d);
      return { l: l, el: d, w: 0, h: 0 };
    });

    /* highlight ring, ball path and trail */
    var ring = new T.Mesh(new T.RingGeometry(0.75, 1, 40), new T.MeshBasicMaterial({ color: '#ff3b30', transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false, toneMapped: false }));
    ring.rotation.x = -Math.PI / 2; ring.visible = false; K.root.add(ring);
    var pathGroup = new T.Group(); K.root.add(pathGroup);
    var trail = [], trailMat = new T.MeshBasicMaterial({ color: '#ffd43b', transparent: true, opacity: 0.8, toneMapped: false, depthWrite: false });
    var dotGeo = new T.SphereGeometry(1, 8, 6);
    var br = (item.ball && (item.ball.trail || H.ballR[item.ball.type])) || 0.06;
    for (var i = 0; i < 14; i++) { var m = new T.Mesh(dotGeo, trailMat); m.visible = false; K.root.add(m); trail.push(m); }
    var vel = new T.ArrowHelper(new T.Vector3(1, 0, 0), new T.Vector3(), 1, 0xff3b30, 0.25, 0.16); vel.visible = false; K.root.add(vel);

    /* tactics view: a team-coloured disc under every player */
    var discs = [];
    for (var pid in play.actors) {
      var pa = play.actors[pid];
      if (pa.thing || pa.def.noDisc) continue;
      var dm = new T.Mesh(new T.CircleGeometry(1, 28), new T.MeshBasicMaterial({ color: pa.def.suit || pa.def.shirt || '#d7263d', transparent: true, opacity: 0.8, depthTest: false, toneMapped: false }));
      var dr = new T.Mesh(new T.RingGeometry(1, 1.28, 28), new T.MeshBasicMaterial({ color: '#ffffff', depthTest: false, toneMapped: false }));
      dm.add(dr); dm.rotation.x = -Math.PI / 2; dm.renderOrder = 5; dr.renderOrder = 6; dm.visible = false; K.root.add(dm); discs.push([dm, pa]);
    }
    var builtFor = '';
    function buildPaths() {
      var key = S.step + ':' + S.v;
      if (builtFor === key) return;
      builtFor = key;
      pathGroup.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      pathGroup.clear();
      var stp = steps[S.step], d = stp.d || 5, pts = [];
      function line(list, color, r) {
        if (list.length < 2) return;
        var path = new T.CurvePath();
        for (var i = 1; i < list.length; i++) if (list[i].distanceToSquared(list[i - 1]) > 1e-6) path.add(new T.LineCurve3(list[i - 1], list[i]));
        if (!path.curves.length) return;
        var m = new T.Mesh(new T.TubeGeometry(path, Math.min(400, path.curves.length * 4), r, 6, false), new T.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false }));
        pathGroup.add(m);
      }
      var vs = viewSize();
      for (var k = 0; k <= 90; k++) { var b = play.ballAt(S.step, d * k / 90); if (b) pts.push(b.clone()); else if (pts.length) { line(pts, '#ffb400', vs * 0.0022); pts = []; } }
      line(pts, '#ffb400', vs * 0.0022);
      (stp.mark || []).forEach(function (mk) {
        var list = mk.pts.map(function (p) { return p.length === 2 ? new T.Vector3(p[0], 0.05, p[1]) : new T.Vector3(p[0], p[1], p[2]); });
        line(list, mk.color || '#ff3b30', vs * 0.0026);
        var n = list.length, dir = list[n - 1].clone().sub(list[n - 2]).normalize(), cone = new T.Mesh(new T.ConeGeometry(vs * 0.009, vs * 0.022, 12), new T.MeshBasicMaterial({ color: mk.color || '#ff3b30', toneMapped: false }));
        cone.position.copy(list[n - 1]); cone.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); pathGroup.add(cone);
      });
    }
    function viewSize() { return item.view && item.view.dist ? item.view.dist : 14; }

    function fit() { return Math.pow(Math.max(1, 1.05 / (camera.aspect || 1)), 0.85); }
    var tmp = new T.Vector3(), tmp2 = new T.Vector3(), eyeFrom = new T.Vector3(), eyeTo = new T.Vector3();
    function hero() { return play.actors[item.eye || (item.players && item.players[0] && item.players[0].id)] || null; }
    function heroPos(out) { var h = hero(); if (!h) return out.set(0, 1, 0); if (h.thing) return out.copy(h.obj.position).setY(h.obj.position.y + 0.8); h.a.world('chest', out); if (h.def.on) out.applyMatrix4(play.actors[h.def.on].obj.matrix); return out; }
    function focusPos(name, out) {
      if (name === 'ball') return play.bp ? out.copy(play.bp) : heroPos(out);
      var a = play.actors[name];
      if (!a) return out.set(0, 1, 0);
      out.copy(a.obj.position);
      if (a.def && a.def.on && play.actors[a.def.on]) out.applyMatrix4(play.actors[a.def.on].obj.matrix);
      out.y += 1; return out;
    }
    function spherical(spec, at) {
      var az = (spec.az || 0) * Math.PI / 180, elv = (spec.el == null ? 24 : spec.el) * Math.PI / 180;
      want.th = az; want.ph = Math.PI / 2 - elv; want.r = spec.dist * fit(); want.at.copy(at);
    }
    function aimAt(from, to) {
      var d = from.clone().sub(to), r = d.length() || 0.01;
      want.r = r; want.th = Math.atan2(d.x, d.z); want.ph = Math.acos(H.clamp(d.y / r, -1, 1)); want.at.copy(to);
    }
    var base = item.view || { at: [0, 1, 0], dist: 14, az: 30, el: 22 };
    function aim() {
      var stp = steps[S.step], v = st.view, hh = hero();
      if (hh && hh.a) hh.a.neck.visible = true;
      if (v === 'auto') {
        var c = stp.cam || base;
        var at = c.follow ? focusPos(c.follow, tmp) : H.V(c.at || base.at || [0, 1, 0]);
        var azc = c.az == null ? base.az : c.az;
        if (c.toward) { /* keep the camera on the side of a line, e.g. the infield of an oval */
          var L = c.toward, lx = L[1][0] - L[0][0], lz = L[1][1] - L[0][1], k = H.clamp(((at.x - L[0][0]) * lx + (at.z - L[0][1]) * lz) / (lx * lx + lz * lz || 1));
          azc += Math.atan2(L[0][0] + lx * k - at.x, L[0][1] + lz * k - at.z) * 180 / Math.PI;
        }
        spherical({ az: azc, el: c.el == null ? base.el : c.el, dist: c.dist || base.dist }, at);
      } else if (v === 'top') {
        var tp = stp.top || item.top || { at: [0, 0, 0], dist: base.dist * 1.2 };
        spherical({ az: tp.az || 0, el: 89.4, dist: tp.dist }, H.V(tp.at || [0, 0, 0]));
      } else if (v === 'eye') {
        var h = hero();
        if (h) {
          if (h.thing) { eyeFrom.copy(h.obj.position).setY(h.obj.position.y + 1.5); }
          else { h.a.world('head', eyeFrom); if (h.def.on) eyeFrom.applyMatrix4(play.actors[h.def.on].obj.matrix); }
          if (item.eyeAt && play.actors[item.eyeAt]) play.actors[item.eyeAt].a.world('head', eyeTo); else if (play.bp && play.bp.distanceTo(eyeFrom) > 1.2) eyeTo.copy(play.bp); else { eyeTo.copy(H.V(item.look || base.at || [0, 1, 0])); }
          tmp2.copy(eyeTo).sub(eyeFrom); tmp2.y *= 0.75; tmp2.normalize();
          /* the hero's own head is hidden in this view */
          eyeFrom.addScaledVector(tmp2, 0.22); eyeFrom.y += 0.16;
          if (h.a) h.a.neck.visible = false;
          aimAt(eyeFrom, tmp.copy(eyeFrom).addScaledVector(tmp2, 5));
        }
      } else if (v === 'ref') {
        var rp = H.V(item.ref || [base.dist * 0.7, 1.7, 0]);
        focusPos('ball', tmp2); tmp.copy(H.V(base.at || [0, 1, 0])).lerp(tmp2, 0.65);
        aimAt(rp, tmp);
      } else {
        var cs = stp.close || item.close || {};
        if (cs.follow) focusPos(cs.follow, tmp); else { heroPos(tmp); if (play.bp && play.bp.distanceTo(tmp) < 4) tmp.lerp(play.bp, 0.4); }
        var az2 = cs.az == null ? 68 : cs.az; if (cs.toward) { var M2 = cs.toward, mx = M2[1][0] - M2[0][0], mz = M2[1][1] - M2[0][1], k2 = H.clamp(((tmp.x - M2[0][0]) * mx + (tmp.z - M2[0][1]) * mz) / (mx * mx + mz * mz || 1)); az2 += Math.atan2(M2[0][0] + mx * k2 - tmp.x, M2[0][1] + mz * k2 - tmp.z) * 180 / Math.PI; }
        spherical({ az: az2, el: cs.el == null ? 9 : cs.el, dist: cs.dist || 4.2 }, tmp);
      }
      if (v !== 'eye') { want.th += user.th; want.ph = H.clamp(want.ph + user.ph, 0.02, 1.62); want.r *= user.zoom; want.at.add(user.pan); }
      else { want.th += user.th; want.ph = H.clamp(want.ph + user.ph, 0.3, 2.6); }
    }
    function clearUser() { user.th = user.ph = 0; user.zoom = 1; user.pan.set(0, 0, 0); }
    function applyView() {
      var x = st.view === 'xray' || (st.view === 'auto' && !!steps[S.step].xray);
      S.xray = x; setXray(world, x);
      hooks.view(st.view, x);
    }
    var lastBanner = '', lastScore = '';
    function events(a, b) {
      var stp = steps[S.step];
      (stp.snd || []).forEach(function (e) { if (e[0] >= a && e[0] < b) snd.fx(e[1]); });
      stp.act.forEach(function (x) {
        if (x[0] >= a && x[0] < b) {
          var o = x[3] || {}, p = play.actors[x[1]];
          var name = o.snd != null ? o.snd : (H.actions[x[2]] && H.actions[x[2]].limb !== 'none' && !o.miss && o.touch !== false ? (/kick|pass|slide/.test(x[2]) ? 'kick' : item.hitSound || 'hit') : null);
          if (name) snd.fx(name);
        }
      });
    }
    function overlays() {
      var stp = steps[S.step], t = S.tau, sc = '', bn = null;
      for (var s = 0; s <= S.step; s++) (steps[s].score || []).forEach(function (e) { if (s < S.step || e[0] <= t) sc = e[1]; });
      (stp.banner || []).forEach(function (e) { if (e[0] <= t && t < e[0] + (e[3] || 2.6)) bn = e; });
      var sct = sc ? hooks.text(sc) : '', bnt = bn ? hooks.text(bn[1]) : '';
      if (sct !== lastScore) { lastScore = sct; score.textContent = sct; score.style.display = sct ? '' : 'none'; }
      if (bnt !== lastBanner) { lastBanner = bnt; banner.textContent = bnt; banner.style.display = bnt ? '' : 'none'; if (bn) banner.style.background = bn[2] || '#1668d6'; }
      var rg = null;
      (stp.ring || []).forEach(function (e) { if (e[0] <= t && t < e[0] + (e[4] || 3)) rg = e; });
      ring.visible = !!rg;
      if (rg) { var p = rg[1], r = rg[3] || 0.7; ring.position.set(p[0], (p.length === 3 ? p[1] : 0) + 0.04, p.length === 3 ? p[2] : p[1]); ring.scale.setScalar(r * (1 + 0.12 * Math.sin(S.t * 7))); ring.material.color.set(rg[2] || '#ff3b30'); }
    }
    function helpers() {
      var topv = st.view === 'top', dsz = H.clamp(cam.r * 0.011, 0.05, 0.9);
      discs.forEach(function (d) {
        d[0].visible = topv && d[1].obj.visible;
        if (!topv) return;
        d[1].a.world('hips', tmp2);
        if (d[1].def.on) tmp2.applyMatrix4(play.actors[d[1].def.on].obj.matrix);
        d[0].position.set(tmp2.x, tmp2.y + 1.2, tmp2.z); d[0].scale.setScalar(dsz);
      });
      var on = !!item.ball && (S.xray || st.view === 'top' || st.view === 'ref');
      pathGroup.visible = on;
      if (on) buildPaths();
      var prev = null, vs = br * 0.55;
      for (var i = 0; i < trail.length; i++) {
        var tt = S.tau - (i + 1) * 0.035, b = item.ball && !item.ball.noTrail && tt >= 0 ? play.ballAt(S.step, tt) : null;
        var moved = b && play.bp && b.distanceTo(play.bp) > br * 1.2;
        trail[i].visible = !!moved;
        if (moved) { trail[i].position.copy(b); trail[i].scale.setScalar(vs * (1 - i / 17)); }
        if (i === 2) prev = b ? b.clone() : null;
      }
      vel.visible = false;
      if (S.xray && play.bp && prev) {
        var d = play.bp.clone().sub(prev), sp = d.length() / 0.105;
        if (sp > 0.8) { vel.visible = true; vel.position.copy(play.bp); var len = Math.min(2.2, 0.25 + sp * 0.06); vel.setDirection(d.normalize()); vel.setLength(len, len * 0.28, len * 0.16); }
      }
    }

    function go(i, t) {
      i = Math.max(0, Math.min(steps.length - 1, i));
      var changed = i !== S.step;
      S.step = i; S.tau = t || 0; S.f = 0;
      if (changed) { applyView(); hooks.step(i); }
    }

    /* touch and mouse */
    var pts = new Map(), pinch = 0, mid = null;
    el.onpointerdown = function (e) { pts.set(e.pointerId, [e.clientX, e.clientY]); try { el.setPointerCapture(e.pointerId); } catch (x) {} pinch = 0; mid = null; };
    el.onpointerup = el.onpointercancel = el.onlostpointercapture = function (e) { pts.delete(e.pointerId); pinch = 0; mid = null; };
    el.onpointermove = function (e) {
      var p = pts.get(e.pointerId);
      if (!p) return;
      var dx = e.clientX - p[0], dy = e.clientY - p[1];
      p[0] = e.clientX; p[1] = e.clientY;
      if (pts.size === 1) { user.th -= dx * 0.009; user.ph -= dy * 0.006; }
      else if (pts.size === 2) {
        var a = Array.from(pts.values()), d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), m = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2];
        if (pinch) zoom(pinch / Math.max(1, d));
        if (mid) pan(m[0] - mid[0], m[1] - mid[1]);
        pinch = d; mid = m;
      }
    };
    el.onwheel = function (e) { e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : 1 / 1.1); };
    function zoom(k) { user.zoom = H.clamp(user.zoom * k, 0.18, 2.6); }
    var right = new T.Vector3(), up = new T.Vector3();
    function pan(dx, dy) {
      var k = cam.r / Math.max(200, el.clientHeight);
      right.setFromMatrixColumn(camera.matrix, 0); up.setFromMatrixColumn(camera.matrix, 1);
      user.pan.addScaledVector(right, -dx * k * 0.7).addScaledVector(up, dy * k * 0.7);
    }

    var w = 0, h = 0, raf = 0, last = performance.now(), tickAt = 0;
    function size() {
      var nw = host.clientWidth, nh = host.clientHeight;
      if (!nw || !nh || (nw === w && nh === h)) return;
      w = nw; h = nh;
      R.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      labelEls.forEach(function (L) { L.w = 0; });
    }
    var v = new T.Vector3();
    function placeLabels() {
      var used = [];
      labelEls.forEach(function (L) {
        var o = L.l.o, on = st.labels && st.view !== 'eye' && (o.from == null || S.step >= o.from) && (o.to == null || S.step <= o.to) && (!o.xray || S.xray);
        if (on) {
          if (L.l.pos.isObject3D) { L.l.pos.getWorldPosition(v); if (o.dy) v.y += o.dy; } else v.copy(L.l.pos);
          v.project(camera);
          if (v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) on = false;
        }
        if (on) {
          L.el.style.display = '';
          if (!L.w) { L.w = L.el.offsetWidth; L.h = L.el.offsetHeight; }
          var x = H.clamp((v.x + 1) / 2 * w, L.w / 2 + 3, w - L.w / 2 - 3), y = (1 - v.y) / 2 * h, ok = false;
          var tries = [0, -1, 1, -2, 2, -3, 3];
          for (var i = 0; i < tries.length && !ok; i++) {
            var yy = H.clamp(y + tries[i] * (L.h + 2), L.h / 2 + 3, h - L.h / 2 - 3);
            ok = !used.some(function (u) { return Math.abs(u[0] - x) < (u[2] + L.w) / 2 && Math.abs(u[1] - yy) < L.h + 1; });
            if (ok) { used.push([x, yy, L.w]); L.el.style.transform = 'translate(' + Math.round(x - L.w / 2) + 'px,' + Math.round(yy - L.h / 2) + 'px)'; }
          }
          if (!ok) L.el.style.display = 'none';
        } else L.el.style.display = 'none';
      });
    }
    var slowNow = 1;
    function render(dtReal, snap) {
      var stp = steps[S.step];
      S.f = H.clamp(S.tau / (stp.d || 5));
      play.update(S.step, S.tau, S.t);
      for (var i = 0; i < K.updates.length; i++) K.updates[i](S, play);
      overlays();
      helpers();
      aim();
      var e = snap ? 1 : Math.min(1, dtReal * (st.view === 'eye' ? 8 : 3.6)), dth = want.th - cam.th;
      dth = Math.atan2(Math.sin(dth), Math.cos(dth));
      cam.th += dth * e; cam.ph += (want.ph - cam.ph) * e; cam.r += (want.r - cam.r) * e; cam.at.lerp(want.at, e);
      camera.position.set(cam.at.x + cam.r * Math.sin(cam.ph) * Math.sin(cam.th), cam.at.y + cam.r * Math.cos(cam.ph), cam.at.z + cam.r * Math.sin(cam.ph) * Math.cos(cam.th));
      if (camera.position.y < 0.12 && !item.under) camera.position.y = 0.12;
      camera.lookAt(cam.at); camera.updateMatrixWorld();
      /* never look out from inside (or right behind) somebody's head */
      for (var pid in play.actors) {
        var pa = play.actors[pid];
        if (pa.thing) continue;
        var near = false;
        if (st.view !== 'eye' && st.view !== 'top') { pa.a.world('head', tmp2); if (pa.def.on) tmp2.applyMatrix4(play.actors[pa.def.on].obj.matrix); near = tmp2.distanceTo(camera.position) < Math.min(2.2, cam.r * 0.55); }
        pa.a.root.visible = !near && !pa.def.hidden;
      }
      /* the sun's shadow box follows what we are looking at */
      var half = H.clamp(cam.r * 0.62, 4, item.shadow || 40), sun = world.sun, sc = sun.shadow.camera;
      sun.target.position.copy(cam.at); sun.position.set(cam.at.x + half * 0.6, cam.at.y + half * 1.5, cam.at.z + half * 0.8);
      if (Math.abs(sc.right - half) > half * 0.04) { sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half; sc.near = 0.5; sc.far = half * 4; sc.updateProjectionMatrix(); }
      R.render(world.scene, camera);
      placeLabels();
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      var dtr = Math.min(0.05, (now - last) / 1000); last = now;
      if (document.hidden) return;
      size();
      if (!w) return;
      var stp = steps[S.step], dt = 0;
      var slow = st.view === 'xray' ? 0.3 : st.view === 'auto' && stp.slow ? stp.slow : 1;
      if (st.playing) {
        dt = dtr * st.speed * slow;
        var a = S.tau, d = stp.d || 5;
        S.tau += dt; S.t += dt;
        events(a, S.tau);
        if (S.tau >= d + (slow < 1 ? 0.2 : 0.7)) {
          if (S.step < steps.length - 1) go(S.step + 1, 0);
          else go(0, 0);
        }
      }
      S.dt = dt;
      render(dtr);
      snd.update(st.playing ? (item.level ? item.level(S) : 0.35 + 0.65 * H.clamp((S.v - ctrl.min) / ((ctrl.max - ctrl.min) || 1))) : 0, dtr);
      if (now - tickAt > 150) { tickAt = now; hooks.tick(S); }
    }

    size();
    go(0, 0); S.step = 0; applyView(); hooks.step(0);
    render(1, true);
    snd.use(item.sound || 'crowd');
    raf = requestAnimationFrame(frame);

    return {
      S: S, st: st, ctrl: ctrl, zoom: zoom, play_: play, camera: camera, steps: function () { return steps; },
      go: function (i) { go(i, 0); },
      play: function (p) { st.playing = p; hooks.play(p); },
      replay: function () { S.t = 0; st.view = 'auto'; clearUser(); S.step = -1; go(0, 0); st.playing = true; hooks.play(true); },
      speed: function (s) { st.speed = s; },
      value: function (x) { S.v = x; steps = play.load(x); builtFor = ''; S.tau = 0; hooks.step(S.step); hooks.tick(S); },
      view: function (m) { st.view = m; clearUser(); applyView(); },
      reset: clearUser,
      labels: function (on) { st.labels = on; },
      /* used by the screenshot tests: jump to step i at fraction f (0..1) and draw once */
      seek: function (i, f, view) {
        cancelAnimationFrame(raf); raf = 0; size();
        clearUser(); S.step = -1; go(i, 0); if (view) { st.view = view; applyView(); }
        S.tau = (steps[S.step].d || 5) * f; S.t = 10 + S.tau;
        render(1, true); render(1, true); hooks.tick(S);
      },
      stop: function () {
        cancelAnimationFrame(raf); snd.stop(); disposeWorld(world); el.remove(); tags.remove(); score.remove(); banner.remove();
        el.onpointerdown = el.onpointerup = el.onpointermove = el.onpointercancel = el.onlostpointercapture = el.onwheel = null;
      }
    };
  };
})();
