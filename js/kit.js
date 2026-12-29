/* World Sports 360 — 3D building kit. Units: 1 unit = 1 metre. y is up. */
(function () {
  'use strict';
  var T = window.THREE;
  var H = (window.S360 = { items: [], byId: {} });
  H.item = function (o) { H.items.push(o); H.byId[o.id] = o; };

  var V = (H.V = function (a) { return a.isVector3 ? a.clone() : new T.Vector3(a[0], a[1], a[2]); });
  var clamp = (H.clamp = function (v, a, b) { if (a == null) a = 0; if (b == null) b = 1; return v < a ? a : v > b ? b : v; });
  H.rnd = function (i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  H.frac = function (v) { return v - Math.floor(v); };
  H.ease = function (u) { u = clamp(u); return u * u * (3 - 2 * u); };
  H.lerp = function (a, b, u) { return a + (b - a) * u; };
  var rnd = H.rnd;

  /* ---------- textures (drawn once, shared) ---------- */
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function tex(c, rep) {
    var t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    t.userData.shared = true;
    return t;
  }
  var TC = {};
  function cached(k, f) { return TC[k] || (TC[k] = f()); }
  var TX = (H.tex = {
    wood: function (base) {
      return cached('wood' + base, function () {
        var c = canvas(512, 512), g = c.getContext('2d');
        g.fillStyle = base || '#c99a66'; g.fillRect(0, 0, 512, 512);
        for (var p = 0; p < 4; p++) {
          g.fillStyle = 'rgba(' + (p % 2 ? '255,235,205' : '90,55,25') + ',' + (0.05 + rnd(p) * 0.06) + ')';
          g.fillRect(0, p * 128, 512, 128);
          for (var i = 0; i < 60; i++) {
            var y = p * 128 + rnd(i + p * 99) * 128;
            g.strokeStyle = 'rgba(80,45,15,' + (0.05 + rnd(i * 3 + p) * 0.18) + ')';
            g.lineWidth = 0.6 + rnd(i * 7) * 2;
            g.beginPath(); g.moveTo(0, y);
            g.bezierCurveTo(170, y + rnd(i) * 14 - 7, 340, y + rnd(i + 5) * 14 - 7, 512, y);
            g.stroke();
          }
          g.fillStyle = 'rgba(60,35,12,.45)'; g.fillRect(0, p * 128, 512, 2);
          g.fillRect(rnd(p + 40) * 500, p * 128, 2, 128);
        }
        return tex(c, [2, 2]);
      });
    },
    tile: function (base, grout, rep) {
      return cached('tile' + base + grout + rep, function () {
        var c = canvas(256, 256), g = c.getContext('2d');
        g.fillStyle = grout || '#c9ced3'; g.fillRect(0, 0, 256, 256);
        for (var x = 0; x < 2; x++) for (var y = 0; y < 2; y++) {
          g.fillStyle = base || '#f3f6f7'; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122);
          var gr = g.createLinearGradient(x * 128, y * 128, x * 128 + 128, y * 128 + 128);
          gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(0,0,0,.05)');
          g.fillStyle = gr; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122);
        }
        return tex(c, rep || [6, 4]);
      });
    },
    speckle: function (base, rep) {
      return cached('speckle' + base, function () {
        var c = canvas(256, 256), g = c.getContext('2d');
        g.fillStyle = base || '#d9d5cd'; g.fillRect(0, 0, 256, 256);
        for (var i = 0; i < 2600; i++) {
          g.fillStyle = 'rgba(' + (i % 3 ? '60,55,50' : '255,255,255') + ',' + (0.08 + rnd(i) * 0.3) + ')';
          g.fillRect(rnd(i + 1) * 256, rnd(i + 2) * 256, 1 + rnd(i + 3) * 2, 1 + rnd(i + 4) * 2);
        }
        return tex(c, rep || [4, 2]);
      });
    },
    brushed: function (base) {
      return cached('brushed' + base, function () {
        var c = canvas(256, 256), g = c.getContext('2d');
        g.fillStyle = base || '#cfd3d8'; g.fillRect(0, 0, 256, 256);
        for (var i = 0; i < 1400; i++) {
          g.fillStyle = i % 2 ? 'rgba(255,255,255,.12)' : 'rgba(40,45,55,.09)';
          g.fillRect(rnd(i) * 256 - 40, rnd(i + 9) * 256, 40 + rnd(i + 3) * 100, 1);
        }
        return tex(c, [1, 1]);
      });
    },
    fabric: function (base, rep) {
      return cached('fabric' + base + rep, function () {
        var c = canvas(128, 128), g = c.getContext('2d');
        g.fillStyle = base; g.fillRect(0, 0, 128, 128);
        for (var i = 0; i < 128; i += 4) {
          g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(i, 0, 1, 128); g.fillRect(0, i, 128, 1);
          g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(i + 2, 0, 1, 128); g.fillRect(0, i + 2, 128, 1);
        }
        return tex(c, rep || [4, 4]);
      });
    },
    sprite: function (kind) {
      return cached('sp' + kind, function () {
        var c = canvas(64, 64), g = c.getContext('2d'), r;
        if (kind === 'drop') {
          r = g.createRadialGradient(25, 24, 2, 32, 32, 30);
          r.addColorStop(0, '#fff'); r.addColorStop(0.5, 'rgba(225,242,255,.95)'); r.addColorStop(0.85, 'rgba(180,215,250,.8)'); r.addColorStop(1, 'rgba(180,215,250,0)');
        } else if (kind === 'spark') {
          r = g.createRadialGradient(32, 32, 1, 32, 32, 31);
          r.addColorStop(0, '#fff'); r.addColorStop(0.18, 'rgba(255,255,255,.95)'); r.addColorStop(0.45, 'rgba(255,255,255,.28)'); r.addColorStop(1, 'rgba(255,255,255,0)');
        } else {
          r = g.createRadialGradient(32, 32, 2, 32, 32, 31);
          r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.55, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
        }
        g.fillStyle = r; g.fillRect(0, 0, 64, 64);
        return tex(c);
      });
    }
  });

  /* ---------- rounded box geometry ---------- */
  var GC = {};
  function geo(k, f) { var g = GC[k]; if (!g) { g = GC[k] = f(); g.userData.shared = true; } return g; }
  function roundedBox(w, h, d, r) {
    var hw = w / 2, hh = h / 2, hd = d / 2;
    r = Math.min(r, hw * 0.99, hh * 0.99, hd * 0.99);
    function axis(half) {
      var inner = half - r, a = [], steps = [1, 0.7, 0.35, 0];
      for (var i = 0; i < 4; i++) a.push(-inner - r * steps[i]);
      for (var j = 3; j >= 0; j--) a.push(inner + r * steps[j]);
      return a;
    }
    var A = [axis(hw), axis(hh), axis(hd)], half = [hw, hh, hd];
    var pos = [], nor = [], uv = [], idx = [];
    /* faces: [normal axis, sign, u axis, v axis] with u x v = normal */
    var faces = [[0, 1, 2, 1, -1, 1], [0, -1, 2, 1, 1, 1], [1, 1, 0, 2, 1, -1], [1, -1, 0, 2, 1, 1], [2, 1, 0, 1, 1, 1], [2, -1, 0, 1, -1, 1]];
    faces.forEach(function (f) {
      var n = f[0], s = f[1], ua = f[2], va = f[3], us = f[4], vs = f[5];
      var U = A[ua], W = A[va], base = pos.length / 3;
      for (var j = 0; j < W.length; j++) for (var i = 0; i < U.length; i++) {
        var p = [0, 0, 0];
        p[n] = s * half[n]; p[ua] = U[i] * us; p[va] = W[j] * vs;
        var q = [clamp(p[0], -hw + r, hw - r), clamp(p[1], -hh + r, hh - r), clamp(p[2], -hd + r, hd - r)];
        var dx = p[0] - q[0], dy = p[1] - q[1], dz = p[2] - q[2], L = Math.hypot(dx, dy, dz) || 1;
        dx /= L; dy /= L; dz /= L;
        pos.push(q[0] + dx * r, q[1] + dy * r, q[2] + dz * r);
        nor.push(dx, dy, dz);
        uv.push(i / (U.length - 1), j / (W.length - 1));
      }
      for (var y = 0; y < W.length - 1; y++) for (var x = 0; x < U.length - 1; x++) {
        var a = base + y * U.length + x, b = a + 1, c = a + U.length, e = c + 1;
        idx.push(a, b, e, a, e, c);
      }
    });
    var g = new T.BufferGeometry();
    g.setIndex(idx);
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    return g;
  }

  /* ---------- one scene = one Kit ---------- */
  H.Kit = function () {
    var K = this;
    K.root = new T.Group();
    K.updates = [];
    K.labels = [];
    K.shells = [];
    K.xrayOnly = [];
    var mats = {};

    /* ----- materials ----- */
    function std(key, p, phys) {
      if (key && mats[key]) return mats[key];
      var m = phys ? new T.MeshPhysicalMaterial(p) : new T.MeshStandardMaterial(p);
      if (key) mats[key] = m;
      return m;
    }
    function mix(a, b) { if (b) for (var k in b) a[k] = b[k]; return a; }
    function key(n, c, o) { return o && (o.own || o.map) ? null : n + c + (o ? JSON.stringify(o) : ''); }
    function mk(n, c, base, o, phys) {
      var k = key(n, c, o), p = mix(mix({ color: c }, base), o);
      delete p.own;
      return std(k, p, phys);
    }
    var M = (K.m = {
      plastic: function (c, o) { return mk('pl', c, { roughness: 0.34, metalness: 0, clearcoat: 0.45, clearcoatRoughness: 0.28 }, o, true); },
      gloss: function (c, o) { return mk('gl', c, { roughness: 0.14, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08 }, o, true); },
      matte: function (c, o) { return mk('ma', c, { roughness: 0.86, metalness: 0 }, o); },
      metal: function (c, o) { return mk('me', c || '#aeb4bc', { roughness: 0.3, metalness: 0.92 }, o); },
      chrome: function (o) { return mk('ch', '#eef1f4', { roughness: 0.07, metalness: 1 }, o); },
      steel: function (o) { return mk('st', '#d8dce1', { roughness: 0.34, metalness: 0.9, map: TX.brushed('#d4d8dd') }, o || {}); },
      copper: function (o) { return mk('cu', '#d98748', { roughness: 0.28, metalness: 0.95 }, o); },
      brass: function (o) { return mk('br', '#d9b25a', { roughness: 0.3, metalness: 0.95 }, o); },
      iron: function (o) { return mk('ir', '#6b7078', { roughness: 0.48, metalness: 0.85 }, o); },
      black: function (o) { return mk('bk', '#1d2026', { roughness: 0.38, metalness: 0.05, clearcoat: 0.3 }, o, true); },
      white: function (o) { return mk('wh', '#f4f5f4', { roughness: 0.3, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.2 }, o, true); },
      rubber: function (c, o) { return mk('ru', c || '#2b2e33', { roughness: 0.92, metalness: 0 }, o); },
      glass: function (c, op, o) {
        return mk('ga' + op, c || '#cfe8f5', { roughness: 0.04, metalness: 0.1, transparent: true, opacity: op == null ? 0.24 : op, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.7, clearcoat: 1 }, o, true);
      },
      wood: function (c, o) { return mk('wd' + c, '#ffffff', { roughness: 0.55, metalness: 0, map: TX.wood(c || '#c99a66') }, o || {}); },
      fabric: function (c, o) { return mk('fb' + c, '#ffffff', { roughness: 0.96, metalness: 0, map: TX.fabric(c || '#8aa0c8') }, o || {}); },
      ceramic: function (c, o) { return mk('ce', c || '#fbfaf6', { roughness: 0.16, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1 }, o, true); },
      /* glowing: always its own material so it can be changed live: m.emissiveIntensity */
      glow: function (c, i) { return std(null, { color: c, emissive: new T.Color(c), emissiveIntensity: i == null ? 1 : i, roughness: 0.4 }); },
      water: function (op) { return mk('wa' + op, '#59b7f0', { roughness: 0.06, metalness: 0.1, transparent: true, opacity: op == null ? 0.55 : op, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.6 }); }
    });
    function toMat(c) { return typeof c === 'string' ? M.plastic(c) : c || M.white(); }

    /* ----- shapes. Every one: (dims..., material|colour, [x,y,z], o) where o = {p:parent, rx, ry, rz, shell:true, cast:false} ----- */
    function place(obj, pos, o) {
      if (pos) obj.position.set(pos[0], pos[1], pos[2]);
      if (o.rx) obj.rotation.x = o.rx;
      if (o.ry) obj.rotation.y = o.ry;
      if (o.rz) obj.rotation.z = o.rz;
      if (o.name) obj.name = o.name;
      (o.p || K.root).add(obj);
      return obj;
    }
    function mesh(g, mat, pos, o) {
      o = o || {};
      var m = new T.Mesh(g, toMat(mat));
      var see = m.material.transparent;
      m.castShadow = o.cast !== false && !see;
      m.receiveShadow = !see;
      if (o.shell) K.shell(m);
      return place(m, pos, o);
    }
    K.mesh = mesh;
    K.shell = function (obj) {
      obj.traverse(function (x) { if (x.isMesh && !x.userData.shell) { x.userData.shell = true; K.shells.push(x); } });
      return obj;
    };
    /* shown only while X-ray is on */
    K.onlyXray = function (obj) { obj.visible = false; K.xrayOnly.push(obj); return obj; };
    K.group = function (pos, o) { return place(new T.Group(), pos, o || {}); };
    K.box = function (w, h, d, mat, pos, o) {
      o = o || {};
      var r = o.r == null ? Math.min(0.06, Math.min(w, h, d) * 0.18) : o.r;
      var g = r > 0.004 ? geo('rb' + [w, h, d, r], function () { return roundedBox(w, h, d, r); }) : geo('b' + [w, h, d], function () { return new T.BoxGeometry(w, h, d); });
      return mesh(g, mat, pos, o);
    };
    K.cyl = function (rt, rb, h, mat, pos, o) {
      o = o || {};
      var n = o.seg || 40;
      var m = mesh(geo('c' + [rt, rb, h, !!o.open, n], function () { return new T.CylinderGeometry(rt, rb, h, n, 1, !!o.open); }), mat, pos, o);
      if (o.open) { m.material = m.material.clone(); m.material.side = T.DoubleSide; }
      return m;
    };
    K.ball = function (r, mat, pos, o) {
      var n = r > 0.6 ? 40 : r > 0.15 ? 24 : 12;
      var m = mesh(geo('s' + r, function () { return new T.SphereGeometry(r, n, Math.round(n * 0.75)); }), mat, pos, o);
      if (o && o.s) m.scale.set(o.s[0], o.s[1], o.s[2]);
      return m;
    };
    K.dome = function (r, mat, pos, o) {
      var m = mesh(geo('d' + r, function () { return new T.SphereGeometry(r, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2); }), mat, pos, o);
      m.material = m.material.clone(); m.material.side = T.DoubleSide;
      return m;
    };
    K.torus = function (R, r, mat, pos, o) {
      o = o || {};
      var arc = o.arc || Math.PI * 2;
      return mesh(geo('t' + [R, r, arc], function () { return new T.TorusGeometry(R, r, 14, 56, arc); }), mat, pos, o);
    };
    /* surface of revolution about y: profile = [[radius, y], ...] bottom to top */
    K.lathe = function (prof, mat, pos, o) {
      o = o || {};
      var g = new T.LatheGeometry(prof.map(function (p) { return new T.Vector2(p[0], p[1]); }), o.seg || 48, o.start || 0, o.arc || Math.PI * 2);
      var m = mesh(g, mat, pos, o);
      m.material = m.material.clone(); m.material.side = T.DoubleSide;
      return m;
    };
    /* flat outline [[x,y],...] pushed out along z, centred on z */
    K.extrude = function (pts, depth, mat, pos, o) {
      o = o || {};
      var s = new T.Shape();
      pts.forEach(function (p, i) { if (i) s.lineTo(p[0], p[1]); else s.moveTo(p[0], p[1]); });
      var b = o.bevel == null ? Math.min(0.03, depth * 0.3) : o.bevel;
      var g = new T.ExtrudeGeometry(s, { depth: Math.max(0.001, depth - b * 2), bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 24 });
      g.translate(0, 0, -(depth - b * 2) / 2);
      return mesh(g, mat, pos, o);
    };
    K.curve = function (pts, sharp) {
      var v = pts.map(V);
      if (!sharp) return new T.CatmullRomCurve3(v, false, 'centripetal');
      var path = new T.CurvePath();
      for (var i = 1; i < v.length; i++) path.add(new T.LineCurve3(v[i - 1], v[i]));
      return path;
    };
    K.tube = function (pts, r, mat, o) {
      o = o || {};
      var cv = K.curve(pts, o.sharp);
      var m = mesh(new T.TubeGeometry(cv, o.seg || Math.max(24, pts.length * (o.sharp ? 24 : 14)), r, o.sides || 10, false), mat, null, o);
      m.curve = cv;
      return m;
    };
    var UP = new T.Vector3(0, 1, 0);
    K.rod = function (a, b, r, mat, o) {
      var A = V(a), B = V(b), d = B.clone().sub(A), L = d.length() || 0.001;
      var m = mesh(geo('r' + r, function () { return new T.CylinderGeometry(r, r, 1, 14, 1, false); }), mat, null, o);
      m.position.copy(A).addScaledVector(d, 0.5);
      m.scale.y = L;
      m.quaternion.setFromUnitVectors(UP, d.normalize());
      return m;
    };
    K.arrow = function (a, b, color, r, o) {
      o = o || {};
      r = r || 0.035;
      var g = K.group(null, o), A = V(a), B = V(b), d = B.clone().sub(A), L = d.length();
      d.normalize();
      var mat = M.glow(color, 0.55);
      K.rod(A, A.clone().addScaledVector(d, Math.max(0.01, L - r * 5)), r, mat, { p: g, cast: false });
      var cone = mesh(geo('ac' + r, function () { return new T.ConeGeometry(r * 2.8, r * 5.5, 16); }), mat, null, { p: g, cast: false });
      cone.position.copy(B).addScaledVector(d, -r * 2.7);
      cone.quaternion.setFromUnitVectors(UP, d);
      return g;
    };
    /* a helix of wire (copper coil) along axis 'x'|'y'|'z' */
    K.coil = function (pos, R, len, turns, wire, mat, o) {
      o = o || {};
      var pts = [], n = turns * 14, ax = o.axis || 'y';
      for (var i = 0; i <= n; i++) {
        var u = i / n, a = u * turns * Math.PI * 2, c = Math.cos(a) * R, s = Math.sin(a) * R, l = (u - 0.5) * len;
        pts.push(ax === 'x' ? [l, c, s] : ax === 'z' ? [c, s, l] : [c, l, s]);
      }
      var m = K.tube(pts, wire, mat || M.copper(), { seg: n, sides: 8, p: o.p, shell: o.shell });
      if (pos) m.position.set(pos[0], pos[1], pos[2]);
      return m;
    };
    /* flat spiral in the x-z plane (induction / ceramic hob coils) */
    K.spiral = function (pos, r0, r1, turns, wire, mat, o) {
      var pts = [], n = turns * 24;
      for (var i = 0; i <= n; i++) { var u = i / n, a = u * turns * Math.PI * 2, r = r0 + (r1 - r0) * u; pts.push([Math.cos(a) * r, 0, Math.sin(a) * r]); }
      var m = K.tube(pts, wire, mat || M.copper(), mix({ seg: n, sides: 8 }, o || {}));
      m.position.set(pos[0], pos[1], pos[2]);
      return m;
    };
    /* a zig-zag heating element in the x-z plane, w wide, d deep, n loops. Returns mesh with its own glowing material (set .material.emissiveIntensity) */
    K.element = function (pos, w, d, n, wire, o) {
      var pts = [];
      for (var i = 0; i < n; i++) {
        var x = -w / 2 + (w * i) / (n - 1);
        pts.push([x, 0, i % 2 ? d / 2 : -d / 2], [x, 0, i % 2 ? -d / 2 : d / 2]);
      }
      var mat = M.glow('#ff5a1f', 0); mat.color.set('#8d9096'); mat.metalness = 0.7;
      var m = K.tube(pts, wire || 0.04, mat, mix({ sharp: false, seg: n * 24 }, o || {}));
      m.position.set(pos[0], pos[1], pos[2]);
      return m;
    };
    /* set how hot a glowing element looks, 0..1 */
    K.heat = function (m, k) { var mt = m.material; mt.emissiveIntensity = k * 1.5; mt.color.setRGB(0.3 + k * 0.45, 0.31 - k * 0.2, 0.33 - k * 0.27); };

    K.gear = function (R, teeth, depth, mat, pos, o) {
      var pts = [];
      for (var i = 0; i < teeth * 4; i++) {
        var a = (i / (teeth * 4)) * Math.PI * 2, r = i % 4 < 2 ? R : R * (1 - 2.2 / teeth);
        pts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      var g = K.group(pos, o);
      K.extrude(pts, depth, mat || M.metal(), null, { p: g, bevel: 0.008 });
      K.cyl(R * 0.2, R * 0.2, depth * 1.5, M.iron(), null, { p: g, rx: Math.PI / 2 });
      for (var k = 0; k < 4; k++) K.cyl(R * 0.12, R * 0.12, depth * 1.04, M.black(), [Math.cos(k * 1.571) * R * 0.5, Math.sin(k * 1.571) * R * 0.5, 0], { p: g, rx: Math.PI / 2 });
      return g;
    };

    /* a printed circuit board w x d lying flat, with chips, capacitors and tracks */
    K.pcb = function (w, d, pos, o) {
      var g = K.group(pos, o);
      var c = canvas(256, 256), x = c.getContext('2d');
      x.fillStyle = '#0f7a45'; x.fillRect(0, 0, 256, 256);
      x.strokeStyle = 'rgba(190,255,200,.5)'; x.lineWidth = 2.5;
      for (var i = 0; i < 34; i++) {
        var px = rnd(i) * 256, py = rnd(i + 7) * 256, qx = rnd(i + 13) * 256;
        x.beginPath(); x.moveTo(px, py); x.lineTo(qx, py); x.lineTo(qx + 18, py + 18); x.lineTo(qx + 18, rnd(i + 21) * 256); x.stroke();
        x.fillStyle = '#e8c35a'; x.beginPath(); x.arc(px, py, 3.5, 0, 7); x.fill();
      }
      var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding;
      K.box(w, 0.035, d, new T.MeshStandardMaterial({ map: t, roughness: 0.5 }), [0, 0, 0], { p: g, r: 0 });
      K.box(w * 0.24, 0.06, d * 0.3, M.black(), [-w * 0.12, 0.045, 0], { p: g });
      K.box(w * 0.12, 0.045, d * 0.18, M.black(), [w * 0.22, 0.04, -d * 0.22], { p: g });
      for (var k = 0; k < 4; k++) {
        K.cyl(w * 0.035, w * 0.035, 0.12, M.plastic('#2b56b8'), [w * 0.14 + (k % 2) * w * 0.16, 0.075, d * (0.1 + 0.18 * (k >> 1))], { p: g, seg: 14 });
        K.box(w * 0.07, 0.025, d * 0.05, M.plastic('#c9a45a'), [-w * 0.34 + k * w * 0.11, 0.03, -d * 0.32], { p: g });
      }
      return g;
    };

    /* a small electric motor. o.axis = direction of the shaft ('z' default). Returns {g, rotor, spin(angle), field(k, angle)} */
    K.motor = function (pos, o) {
      o = o || {};
      var r = o.r || 0.45, len = o.len || 0.6, ax = o.axis || 'z';
      var g = K.group(pos, o.p ? { p: o.p } : {}), inner = K.group(null, { p: g });
      if (ax === 'x') inner.rotation.y = Math.PI / 2; else if (ax === 'y') inner.rotation.x = -Math.PI / 2;
      /* shell */
      if (!o.bare) {
        K.cyl(r, r, len, M.metal('#b9bec6'), [0, 0, 0], { p: inner, rx: Math.PI / 2, open: true, shell: true });
        [-1, 1].forEach(function (s) { K.torus(r * 0.92, r * 0.09, M.metal('#9aa0a9'), [0, 0, s * len / 2], { p: inner, shell: true }); });
      }
      var stator = K.group(null, { p: inner }), coils = [];
      for (var i = 0; i < 6; i++) {
        var a = (i / 6) * Math.PI * 2, cg = K.group([Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74, 0], { p: stator });
        cg.rotation.z = a;
        K.box(r * 0.3, r * 0.17, len * 0.72, M.iron(), [r * 0.06, 0, 0], { p: cg });
        var cm = M.copper({ own: true });
        for (var t = -1; t <= 1; t++) K.torus(r * 0.17, r * 0.04, cm, [r * 0.02 + t * r * 0.065, 0, 0], { p: cg, ry: Math.PI / 2 }).scale.set(Math.min(2.4, len * 0.72 / (r * 0.34)), 1, 1);
        coils.push(cm);
      }
      var rotor = K.group(null, { p: inner });
      K.cyl(r * 0.42, r * 0.42, len * 0.66, M.iron(), null, { p: rotor, rx: Math.PI / 2 });
      for (var j = 0; j < 8; j++) {
        var b = (j / 8) * Math.PI * 2;
        K.box(r * 0.07, r * 0.07, len * 0.68, j % 4 < 2 ? M.plastic('#d83b3b') : M.plastic('#2f6fe0'), [Math.cos(b) * r * 0.42, Math.sin(b) * r * 0.42, 0], { p: rotor });
      }
      K.cyl(r * 0.1, r * 0.1, len * 1.7 + (o.shaft || 0), M.chrome(), [0, 0, (o.shaft || 0) / 2], { p: rotor, rx: Math.PI / 2 });
      /* rotating magnetic field arrows (X-ray) */
      var field = K.group(null, { p: inner });
      K.arrow([-r * 0.62, 0, len * 0.4], [r * 0.62, 0, len * 0.4], '#ff3b6b', r * 0.035, { p: field });
      K.onlyXray(field);
      return {
        g: g, rotor: rotor, inner: inner,
        /* angle in radians of the shaft; k 0..1 = how strongly it is powered */
        run: function (angle, k) {
          rotor.rotation.z = angle;
          field.rotation.z = angle + 1.2;
          for (var i = 0; i < 6; i++) {
            var e = k > 0.02 ? Math.max(0, Math.cos(angle + 1.2 - (i / 6) * Math.PI * 2)) * k : 0;
            coils[i].emissive.set('#ff7a18'); coils[i].emissiveIntensity = e * 0.9;
          }
        }
      };
    };

    /* n fan blades around the z axis, facing +z. Returns a group: spin with group.rotation.z */
    K.blades = function (n, r0, r1, width, pitch, mat, pos, o) {
      var g = K.group(pos, o || {});
      var R = 10, C = 6, pos3 = [], idx = [];
      for (var i = 0; i <= R; i++) {
        var u = i / R, rad = r0 + (r1 - r0) * u;
        var wid = width * (0.45 + 0.75 * Math.sin(Math.PI * (0.12 + u * 0.8)));
        var tw = pitch * (1.25 - 0.5 * u);
        for (var j = 0; j <= C; j++) {
          var v = j / C - 0.5, cam = (0.25 - v * v) * wid * 0.28;
          var y = v * wid * Math.cos(tw) + u * u * width * 0.25, z = v * wid * Math.sin(tw) + cam;
          pos3.push(rad, y, z);
        }
      }
      for (var a = 0; a < R; a++) for (var b = 0; b < C; b++) {
        var p = a * (C + 1) + b, q = p + C + 1;
        idx.push(p, q, p + 1, q, q + 1, p + 1);
      }
      var bg = new T.BufferGeometry();
      bg.setIndex(idx);
      bg.setAttribute('position', new T.Float32BufferAttribute(pos3, 3));
      bg.computeVertexNormals();
      var m = toMat(mat).clone(); m.side = T.DoubleSide;
      for (var k = 0; k < n; k++) {
        var bl = new T.Mesh(bg, m); bl.castShadow = true; bl.receiveShadow = true;
        bl.rotation.z = (k / n) * Math.PI * 2;
        g.add(bl);
      }
      return g;
    };

    /* wire safety guard facing +z, radius R */
    K.grille = function (R, pos, o) {
      o = o || {};
      var g = K.group(pos, o), m = o.mat || M.chrome(), wr = o.wire || R * 0.008;
      for (var i = 1; i <= 5; i++) K.torus((R * i) / 5, i === 5 ? wr * 2.2 : wr, m, [0, 0, o.dome ? (o.dome * (1 - (i / 5) * (i / 5))) : 0], { p: g, cast: false });
      for (var k = 0; k < (o.spokes || 24); k++) {
        var a = (k / (o.spokes || 24)) * Math.PI * 2, pts = [];
        for (var s = 1; s <= 5; s++) pts.push([Math.cos(a) * R * s / 5, Math.sin(a) * R * s / 5, o.dome ? o.dome * (1 - (s / 5) * (s / 5)) : 0]);
        K.tube(pts, wr, m, { p: g, seg: 16, sides: 5, cast: false });
      }
      return g;
    };

    /* a screen w x h facing +z. draw(ctx, W, H, S) is called about 12 times a second. Returns the mesh. */
    K.screen = function (w, h, draw, pos, o) {
      var c = canvas(512, Math.max(32, Math.round(512 * h / w))), g = c.getContext('2d');
      var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding;
      var m = mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false }), pos, mix({ cast: false }, o || {}));
      var last = -9;
      K.on(function (S) {
        if (Math.abs(S.t - last) < 0.08 && !S.force) return;
        last = S.t;
        g.save(); draw(g, c.width, c.height, S); g.restore();
        t.needsUpdate = true;
      });
      return m;
    };
    /* printed words on a flat label facing +z (no brand names) */
    K.text = function (str, w, h, pos, o) {
      o = o || {};
      var c = canvas(512, Math.max(32, Math.round(512 * h / w))), g = c.getContext('2d');
      if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, c.width, c.height); }
      g.fillStyle = o.color || '#333a45'; g.textAlign = 'center'; g.textBaseline = 'middle';
      var fs = c.height * 0.62; g.font = '700 ' + fs + 'px system-ui, sans-serif';
      var tw = g.measureText(str).width; if (tw > 490) g.font = '700 ' + fs * 490 / tw + 'px system-ui, sans-serif';
      g.fillText(str, 256, c.height / 2 + 2);
      var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding;
      return mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }), pos, mix({ cast: false }, o));
    };
    /* indicator lamp: .set(true/false) */
    K.led = function (pos, color, r, o) {
      var mat = M.glow(color || '#27d17c', 0.05);
      var m = K.ball(r || 0.045, mat, pos, o);
      var halo = K.glow(pos, color || '#27d17c', (r || 0.045) * 7, o);
      halo.material.opacity = 0;
      m.set = function (on) { mat.emissiveIntensity = on ? 1.6 : 0.05; halo.material.opacity = on ? 0.6 : 0; };
      return m;
    };
    /* soft additive glow sprite; change .material.opacity */
    K.glow = function (pos, color, size, o) {
      var s = new T.Sprite(new T.SpriteMaterial({ map: TX.sprite('spark'), color: color, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0.8 }));
      s.scale.set(size, size, 1);
      return place(s, pos, o || {});
    };
    /* a light cone from point a towards point b with end radius r; change .material.opacity */
    K.beam = function (a, b, r, color, o) {
      var A = V(a), B = V(b), d = B.clone().sub(A), L = d.length();
      var m = new T.Mesh(new T.CylinderGeometry(0.04, r, L, 32, 1, true), new T.MeshBasicMaterial({ color: color || '#fff3bd', transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide, blending: T.NormalBlending, toneMapped: false }));
      m.position.copy(A).addScaledVector(d, 0.5);
      m.quaternion.setFromUnitVectors(UP, d.normalize().negate());
      return place(m, null, o || {});
    };

    /* ----- animation ----- */
    K.on = function (fn) { K.updates.push(fn); return fn; };
    function visible(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }

    /* n sprites moved by fn(i, v, S): set v (a Vector3) or return false to hide. o = {tex:'soft'|'drop'|'spark', o:opacity, add:true, p} */
    K.particles = function (n, color, size, fn, o) {
      o = o || {};
      var g = new T.BufferGeometry(), arr = new Float32Array(n * 3);
      g.setAttribute('position', new T.BufferAttribute(arr, 3));
      var m = new T.PointsMaterial({ color: color, size: size, map: TX.sprite(o.tex || 'soft'), transparent: true, opacity: o.o == null ? 0.9 : o.o, depthWrite: false, blending: o.add ? T.AdditiveBlending : T.NormalBlending, toneMapped: false });
      var p = new T.Points(g, m);
      p.frustumCulled = false;
      (o.p || K.root).add(p);
      var v = new T.Vector3();
      K.on(function (S) {
        if (!visible(p)) return;
        for (var i = 0; i < n; i++) {
          v.set(0, -999, 0);
          if (fn(i, v, S) === false) v.set(0, -999, 0);
          arr[i * 3] = v.x; arr[i * 3 + 1] = v.y; arr[i * 3 + 2] = v.z;
        }
        g.attributes.position.needsUpdate = true;
      });
      return p;
    };
    /* electricity: glowing beads running along a path of points. o = {color, n, size, speed, when:function(S){return bool}, sharp} */
    K.flow = function (pts, o) {
      o = o || {};
      var cv = K.curve(pts, o.sharp !== false), n = o.n || Math.max(5, Math.round(cv.getLength() * 3.5));
      var spd = o.speed || 1.1, len = cv.getLength() || 1, ph = 0;
      var p = K.particles(n, o.color || '#ffc400', o.size || 0.17, function (i, v, S) {
        if (o.when ? !o.when(S) : !S.on) return false;
        cv.getPointAt(H.frac(i / n + ph / len), v);
      }, { tex: 'spark', o: 1, p: o.p });
      p.material.depthTest = false; p.renderOrder = 8;
      K.updates.unshift(function (S) { ph += S.dt * spd * (o.rev ? -1 : 1); });
      return p;
    };
    /* moving air / wind: streaks starting around `from` moving along `dir`. strength(S) 0..1. o = {n, spread, len, speed, color} */
    K.wind = function (from, dir, strength, o) {
      o = o || {};
      var n = o.n || 46, spread = o.spread || 0.8, L = o.len || 3.5, spd = o.speed || 1;
      var d = V(dir).normalize(), a = new T.Vector3(0, 1, 0);
      if (Math.abs(d.y) > 0.9) a.set(1, 0, 0);
      var b = new T.Vector3().crossVectors(d, a).normalize(), c = new T.Vector3().crossVectors(d, b).normalize();
      var arr = new Float32Array(n * 6), g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(arr, 3));
      var m = new T.LineSegments(g, new T.LineBasicMaterial({ color: o.color || '#2f9be8', transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false }));
      m.frustumCulled = false; (o.p || K.root).add(m);
      var F = V(from), ph = 0;
      K.on(function (S) {
        var k = clamp(strength(S), 0, 1.5);
        m.visible = k > 0.02;
        if (!m.visible) return;
        ph += S.dt * spd * (0.35 + k);
        for (var i = 0; i < n; i++) {
          var u = H.frac(ph * (0.45 + rnd(i) * 0.3) + rnd(i + 3)), an = rnd(i + 5) * 6.283, rr = Math.sqrt(rnd(i + 9)) * spread * (1 + u * (o.fan == null ? 0.5 : o.fan));
          var x = F.x + d.x * u * L + (b.x * Math.cos(an) + c.x * Math.sin(an)) * rr;
          var y = F.y + d.y * u * L + (b.y * Math.cos(an) + c.y * Math.sin(an)) * rr;
          var z = F.z + d.z * u * L + (b.z * Math.cos(an) + c.z * Math.sin(an)) * rr;
          var sl = 0.12 + 0.3 * Math.min(1, k) * Math.sin(Math.PI * u);
          arr.set([x, y, z, x + d.x * sl, y + d.y * sl, z + d.z * sl], i * 6);
        }
        g.attributes.position.needsUpdate = true;
      });
      return m;
    };
    /* rising steam / smoke puffs. amount(S) 0..1 */
    K.steam = function (pos, amount, o) {
      o = o || {};
      var n = o.n || 44, r = o.r || 0.2, h = o.h || 1.8;
      return K.particles(n, o.color || '#ffffff', o.size || 0.34, function (i, v, S) {
        var k = amount(S);
        if (i >= n * k) return false;
        var u = H.frac(S.t * (0.35 + rnd(i) * 0.25) + rnd(i + 1));
        var w = r * (0.4 + u * 1.6);
        v.set(pos[0] + Math.sin(S.t * 1.4 + i) * w * 0.5 + (rnd(i + 2) - 0.5) * w, pos[1] + u * h, pos[2] + Math.cos(S.t * 1.1 + i * 2) * w * 0.5 + (rnd(i + 3) - 0.5) * w);
      }, { o: o.o == null ? 0.55 : o.o, p: o.p });
    };
    /* bubbles rising inside a cylinder of water: base centre pos, radius r, height h */
    K.bubbles = function (pos, r, h, amount, o) {
      o = o || {};
      var n = o.n || 60;
      return K.particles(n, o.color || '#ffffff', o.size || 0.1, function (i, v, S) {
        if (i >= n * amount(S)) return false;
        var u = H.frac(S.t * (0.5 + rnd(i) * 0.9) + rnd(i + 4)), a = rnd(i + 6) * 6.283, q = Math.sqrt(rnd(i + 8)) * r;
        v.set(pos[0] + Math.cos(a) * q + Math.sin(S.t * 6 + i) * 0.02, pos[1] + u * h, pos[2] + Math.sin(a) * q);
      }, { tex: 'drop', p: o.p });
    };
    /* water filling a round vessel: returns {g, set(level 0..h, wobble)} with base centre at pos */
    K.liquid = function (pos, r, h, color, o) {
      var g = K.group(pos, o || {});
      var mat = M.water(0.55).clone(); if (color) mat.color.set(color);
      var body = K.mesh(geo('lq' + r, function () { var c = new T.CylinderGeometry(r, r, 1, 40, 1, true); c.translate(0, 0.5, 0); return c; }), mat, null, { p: g });
      var top = K.mesh(new T.CircleGeometry(r, 40, 0), mat, null, { p: g, rx: -Math.PI / 2 });
      var tp = top.geometry.attributes.position, base = tp.array.slice(), t = 0;
      return {
        g: g, mat: mat,
        set: function (level, wob, time) {
          level = Math.max(0.001, level); body.scale.y = level; top.position.y = level;
          t = time == null ? t + 0.05 : time;
          for (var i = 0; i < tp.count; i++) { var x = base[i * 3], y = base[i * 3 + 1]; tp.array[i * 3 + 2] = (wob || 0) * Math.sin(x * 9 + t * 8) * Math.cos(y * 8 + t * 6); }
          tp.needsUpdate = true;
        }
      };
    };
    /* expanding rings: sound, radio, microwaves, heat. o = {n, color, r0, r1, axis:'x'|'y'|'z', move:[x,y,z], speed, when(S)} */
    K.waves = function (pos, o) {
      o = o || {};
      var n = o.n || 4, r0 = o.r0 || 0.15, r1 = o.r1 || 1.4, mv = o.move || [0, 0, 0], ph = 0;
      var rings = [];
      for (var i = 0; i < n; i++) {
        var m = new T.Mesh(geo('wv', function () { return new T.TorusGeometry(1, 0.012, 6, 64); }), new T.MeshBasicMaterial({ color: o.color || '#8b5cf6', transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }));
        if (o.axis === 'y') m.rotation.x = Math.PI / 2; else if (o.axis === 'x') m.rotation.y = Math.PI / 2;
        (o.p || K.root).add(m); rings.push(m);
      }
      K.on(function (S) {
        var on = o.when ? o.when(S) : S.on;
        ph += S.dt * (o.speed || 0.7);
        for (var i = 0; i < n; i++) {
          var u = H.frac(ph + i / n), r = r0 + (r1 - r0) * u, q = rings[i];
          q.visible = !!on; q.scale.set(r, r, 1);
          q.position.set(pos[0] + mv[0] * u, pos[1] + mv[1] * u, pos[2] + mv[2] * u);
          q.material.opacity = 0.75 * (1 - u);
        }
      });
      return rings;
    };
    /* magnetic field loops around an axis (shown when when(S)) */
    K.field = function (pos, r, o) {
      o = o || {};
      var g = K.group(pos, o.p ? { p: o.p } : {}), mats = [];
      for (var i = 0; i < (o.n || 6); i++) {
        var a = (i / (o.n || 6)) * Math.PI * 2, half = K.group(null, { p: g }); half.rotation.y = a;
        var mat = new T.MeshBasicMaterial({ color: o.color || '#e0338a', transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false });
        var t = new T.Mesh(geo('fl' + r, function () { return new T.TorusGeometry(r * 0.55, 0.012, 6, 48); }), mat);
        t.position.x = r * 0.55; t.scale.y = o.tall || 0.8; half.add(t); mats.push(mat);
      }
      K.on(function (S) {
        g.visible = o.when ? !!o.when(S) : S.on;
        var p = 0.35 + 0.35 * Math.abs(Math.sin(S.t * 5));
        for (var i = 0; i < mats.length; i++) mats[i].opacity = p;
      });
      return g;
    };

    /* a floating name tag at a point (or following an object). o = {from, to: step numbers, xray:true = only in X-ray} */
    K.label = function (str, pos, o) { K.labels.push({ text: str, pos: pos.isObject3D ? pos : V(pos), o: o || {} }); };

    /* ----- the mains: Malaysian/UK style 3-pin socket on the wall, plug, cable and the current in it -----
       K.mains([x,y,z] of socket (on the wall, facing +z), [points of the cable ... ending at the appliance inlet], o={when}) */
    K.mains = function (at, path, o) {
      o = o || {};
      var s = K.group(at);
      K.box(0.56, 0.56, 0.07, M.white(), [0, 0, 0], { p: s });
      K.box(0.1, 0.16, 0.04, M.white(), [0.17, 0.14, 0.05], { p: s });
      var led = K.led([at[0] - 0.19, at[1] + 0.19, at[2] + 0.05], '#ff3b30', 0.025);
      K.on(function (S) { led.set(o.when ? o.when(S) : S.on); });
      K.box(0.26, 0.25, 0.16, M.white(), [-0.03, -0.07, 0.1], { p: s });
      var pts = [[at[0] - 0.03, at[1] - 0.2, at[2] + 0.13]].concat(path);
      K.tube(pts, o.r || 0.035, M.rubber(o.color || '#3a3f47'), { seg: pts.length * 24 });
      K.flow(pts, { sharp: false, n: o.n, when: o.when });
      return pts;
    };
    /* a battery pack, lying along x. charge(S) 0..1 shows level in x-ray */
    K.battery = function (pos, w, o) {
      o = o || {};
      var g = K.group(pos, o);
      var r = w * 0.17;
      K.cyl(r, r, w * 0.9, M.gloss('#2f8f5b'), [0, 0, 0], { p: g, rz: Math.PI / 2 });
      K.cyl(r * 0.45, r * 0.45, w * 0.08, M.chrome(), [w * 0.49, 0, 0], { p: g, rz: Math.PI / 2 });
      K.cyl(r * 0.9, r * 0.9, w * 0.03, M.metal(), [-w * 0.46, 0, 0], { p: g, rz: Math.PI / 2 });
      K.text('+  3.7V  −', w * 0.62, r * 0.9, [0, 0, r + 0.004], { p: g, color: '#fff' });
      return g;
    };

    /* ----- backdrops. Top of the floor / counter / desk is y = 0. ----- */
    K.room = function (kind, o) {
      o = o || {};
      function flat(w, h, mat, pos, rx) { var m = new T.Mesh(new T.PlaneGeometry(w, h), mat); if (rx) m.rotation.x = rx; m.position.set(pos[0], pos[1], pos[2]); m.receiveShadow = true; K.root.add(m); return m; }
      var z = o.wall == null ? -3 : o.wall;
      var paint = function (c) { return new T.MeshStandardMaterial({ color: c, roughness: 0.95 }); };
      if (kind === 'counter') {
        K.box(16, 0.3, 6.4, new T.MeshStandardMaterial({ map: TX.speckle(o.top || '#ded9cf', [6, 2]), roughness: 0.3, metalness: 0.05 }), [0, -0.15, z + 3.2], { r: 0.05, cast: false });
        flat(16, 9, new T.MeshStandardMaterial({ map: TX.tile(o.tile || '#eef4f4', '#c4cfd2', [10, 6]), roughness: 0.25 }), [0, 4.2, z]);
      } else if (kind === 'bath') {
        flat(18, 14, new T.MeshStandardMaterial({ map: TX.tile('#dfe9ee', '#b9c7ce', [9, 7]), roughness: 0.35 }), [0, 0, z + 7], -Math.PI / 2);
        flat(18, 11, new T.MeshStandardMaterial({ map: TX.tile(o.tile || '#e4f3f6', '#bcd3d9', [11, 7]), roughness: 0.22 }), [0, 5.5, z]);
      } else if (kind === 'desk') {
        K.box(13, 0.28, 6, M.wood(o.top || '#c99a66'), [0, -0.14, z + 3.1], { r: 0.05, cast: false });
        flat(18, 12, paint(o.paint || '#e6ecf5'), [0, 4, z - 0.02]);
      } else if (kind === 'outdoor') {
        flat(40, 30, paint(o.ground || '#9cc47a'), [0, 0, 0], -Math.PI / 2);
        if (o.house !== false) flat(18, 8, new T.MeshStandardMaterial({ map: TX.speckle(o.paint || '#efe3cf', [8, 4]), roughness: 0.95 }), [0, 4, z]);
      } else if (kind === 'studio') {
        flat(40, 30, paint(o.ground || '#e9edf3'), [0, 0, 0], -Math.PI / 2);
      } else { /* 'room': wooden floor and painted wall */
        flat(18, 14, new T.MeshStandardMaterial({ map: TX.wood(o.floor || '#cfa673'), roughness: 0.5 }), [0, 0, z + 7], -Math.PI / 2);
        flat(18, 11, paint(o.paint || '#eee7da'), [0, 5.5, z]);
        K.box(18, 0.22, 0.07, M.white(), [0, 0.11, z + 0.035], { cast: false });
      }
    };
  };
})();
