/* World Sports 360 — playing surfaces with real markings, structures (nets, goals, hoops, crowd) and equipment. Metres. */
(function () {
  'use strict';
  var T = window.THREE, H = window.S360;
  var rnd = H.rnd, TAU = Math.PI * 2;
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(4, Math.round(w)); c.height = Math.max(4, Math.round(h)); return c; }
  function ctex(c, rep) { var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }

  /* ---------- surface painting ---------- */
  var BASE = { grass: '#4f9a3c', wood: '#d2a366', court: '#2e8b57', clay: '#c4622d', sand: '#e3c58c', ice: '#eef6fb', tatami: '#d8c98a', mat: '#2f62b8', canvas: '#e9e4d6', asphalt: '#5c6169', tartan: '#b6492f', snow: '#f4f8fc', felt: '#1c7a4a', concrete: '#b9bcc0', water: '#2a8fd0', dirt: '#a9714b', carpet: '#8a2f3c', plain: '#cccccc' };
  H.surfaceColors = BASE;
  function paintBase(g, W, L, tex, color, color2, ppm, stripes) {
    g.fillStyle = color; g.fillRect(0, 0, W, L);
    var i, n;
    function speck(count, a, light, sz) {
      for (i = 0; i < count; i++) { g.fillStyle = 'rgba(' + (i % 2 ? (light || '255,255,255') : '0,0,0') + ',' + (a * (0.4 + rnd(i))) + ')'; g.fillRect(rnd(i + 3) * W, rnd(i + 11) * L, sz * (0.5 + rnd(i + 5)), sz * (0.5 + rnd(i + 7))); }
    }
    n = Math.min(26000, W * L / 60);
    if (tex === 'grass') {
      var s = (stripes || 5) * ppm;
      for (i = 0; i * s < L; i++) if (i % 2) { g.fillStyle = color2 || 'rgba(255,255,255,.085)'; g.fillRect(0, i * s, W, s); }
      speck(n, 0.09, '230,255,180', 3);
    } else if (tex === 'wood') {
      var bw = Math.max(5, 0.12 * ppm);
      for (i = 0; i * bw < W; i++) {
        g.fillStyle = 'rgba(' + (rnd(i) > 0.5 ? '255,235,200' : '110,60,20') + ',' + (rnd(i + 2) * 0.13) + ')'; g.fillRect(i * bw, 0, bw, L);
        g.fillStyle = 'rgba(80,45,15,.22)'; g.fillRect(i * bw, 0, 1, L);
        for (var y = rnd(i + 4) * 2 * ppm; y < L; y += (1.2 + rnd(i + y)) * ppm) g.fillRect(i * bw, y, bw, 1);
      }
    } else if (tex === 'tatami') {
      var tw = ppm * 1, tl = ppm * 2;
      for (var x = 0; x < W; x += tl) for (var z = 0; z < L; z += tw) { g.strokeStyle = 'rgba(70,60,20,.35)'; g.lineWidth = 2; g.strokeRect(x, z, tl, tw); }
      speck(n, 0.08, '255,255,200', 3);
    } else if (tex === 'sand' || tex === 'clay' || tex === 'dirt') speck(n * 1.5, 0.12, '255,230,190', 3);
    else if (tex === 'ice' || tex === 'snow') {
      speck(n / 2, 0.035, '255,255,255', 4);
      if (tex === 'ice') for (i = 0; i < 160; i++) { g.strokeStyle = 'rgba(120,150,180,' + (0.05 + rnd(i) * 0.1) + ')'; g.lineWidth = 1; g.beginPath(); g.arc(rnd(i + 1) * W, rnd(i + 2) * L, rnd(i + 3) * W * 0.3, rnd(i + 4) * 6, rnd(i + 4) * 6 + 1); g.stroke(); }
    } else speck(n, 0.06, '255,255,255', 2);
  }
  function painter(g, W, L, ppm) {
    var X = function (x) { return W / 2 + x * ppm; }, Z = function (z) { return L / 2 + z * ppm; };
    function style(o) {
      o = o || {};
      g.strokeStyle = o.color || '#ffffff'; g.lineWidth = Math.max(1.5, (o.lw == null ? 0.05 : o.lw) * ppm);
      g.setLineDash(o.dash ? [o.dash * ppm, o.dash * ppm] : []);
      g.lineCap = 'butt';
    }
    var api = {
      ctx: g, ppm: ppm, X: X, Z: Z,
      line: function (x1, z1, x2, z2, lw, color) { style({ lw: lw, color: color }); g.beginPath(); g.moveTo(X(x1), Z(z1)); g.lineTo(X(x2), Z(z2)); g.stroke(); },
      rect: function (x, z, w, l, o) { o = o || {}; if (o.fill) { g.fillStyle = o.fill; g.fillRect(X(x), Z(z), w * ppm, l * ppm); } if (o.line !== false) { style(o); g.strokeRect(X(x), Z(z), w * ppm, l * ppm); } },
      box: function (cx, cz, w, l, o) { api.rect(cx - w / 2, cz - l / 2, w, l, o); },
      circle: function (x, z, r, o) { api.arc(x, z, r, 0, TAU, o); },
      arc: function (x, z, r, a0, a1, o) { o = o || {}; g.beginPath(); g.arc(X(x), Z(z), r * ppm, a0, a1); if (o.fill) { g.fillStyle = o.fill; g.fill(); } if (o.line !== false) { style(o); g.stroke(); } },
      spot: function (x, z, r, color) { g.fillStyle = color || '#fff'; g.beginPath(); g.arc(X(x), Z(z), r * ppm, 0, TAU); g.fill(); },
      poly: function (pts, o) { o = o || {}; g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(X(p[0]), Z(p[1])); else g.moveTo(X(p[0]), Z(p[1])); }); if (o.close !== false) g.closePath(); if (o.fill) { g.fillStyle = o.fill; g.fill(); } if (o.line !== false) { style(o); g.stroke(); } },
      text: function (str, x, z, size, color, rot) { g.save(); g.translate(X(x), Z(z)); g.rotate(rot || 0); g.fillStyle = color || '#fff'; g.font = 'bold ' + Math.round(size * ppm) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, 0, 0); g.restore(); }
    };
    return api;
  }

  /* ---------- venue helpers, available as K.v ---------- */
  H.venueFor = function (K) {
    var M = K.m, V = {};
    function std(p) { return new T.MeshStandardMaterial(p); }
    function plane(w, l, mat, y, x, z) { var m = new T.Mesh(new T.PlaneGeometry(w, l), mat); m.rotation.x = -Math.PI / 2; m.position.set(x || 0, y || 0, z || 0); m.receiveShadow = true; K.root.add(m); return m; }
    V.plane = plane;
    /* big surroundings under everything */
    V.ground = function (o) {
      o = o || {};
      var c = canvas(256, 256), g = c.getContext('2d');
      paintBase(g, 256, 256, o.tex || 'plain', o.color || BASE[o.tex] || '#8d99a8', null, 40);
      var size = o.size || 160;
      return plane(size, size, std({ map: ctex(c, [size / 6, size / 6]), roughness: 0.95 }), o.y == null ? -0.02 : o.y);
    };
    /* the field of play: w across (x), l long (z); draw(g) paints markings in metres, centre = 0,0 */
    V.field = function (o) {
      var mg = o.margin == null ? 2 : o.margin, W = o.w + mg * 2, L = o.l + mg * 2;
      var ppm = o.ppm || Math.min(120, 2048 / Math.max(W, L));
      var c = canvas(W * ppm, L * ppm), g = c.getContext('2d'), tex = o.tex || 'court', color = o.color || BASE[tex];
      paintBase(g, c.width, c.height, tex, o.marginColor || color, o.color2, ppm, o.stripes);
      if (o.marginColor && o.marginColor !== color) {
        var ic = canvas(o.w * ppm, o.l * ppm), ig = ic.getContext('2d');
        paintBase(ig, ic.width, ic.height, tex, color, o.color2, ppm, o.stripes);
        g.drawImage(ic, mg * ppm, mg * ppm);
      }
      if (o.draw) o.draw(painter(g, c.width, c.height, ppm));
      var rough = tex === 'ice' ? 0.12 : tex === 'wood' ? 0.32 : tex === 'court' || tex === 'mat' ? 0.6 : 0.9;
      return plane(W, L, std({ map: ctex(c), roughness: rough, metalness: tex === 'ice' ? 0.15 : 0 }), o.y || 0, o.x || 0, o.z || 0);
    };
    /* a net across the court (along x) at z. h = top height, bottom = lower edge */
    V.net = function (o) {
      var w = o.w, top = o.h, bot = o.bottom == null ? 0 : o.bottom, z = o.z || 0, x = o.x || 0, sag = o.sag || 0;
      var c = canvas(64, 64), g = c.getContext('2d');
      g.strokeStyle = o.color || 'rgba(30,35,45,.92)'; g.lineWidth = 5; g.strokeRect(0, 0, 64, 64);
      var mesh = o.mesh || 0.08;
      var geo = new T.PlaneGeometry(w, top - bot, 24, 1), p = geo.attributes.position;
      for (var i = 0; i < p.count; i++) if (p.getY(i) > 0) { var u = p.getX(i) / (w / 2); p.setY(i, p.getY(i) - sag * (1 - u * u)); }
      var nm = new T.Mesh(geo, new T.MeshBasicMaterial({ map: ctex(c, [w / mesh, (top - bot) / mesh]), transparent: true, side: T.DoubleSide, depthWrite: false }));
      nm.position.set(x, (top + bot) / 2, z); K.root.add(nm);
      var tape = [];
      for (var k = 0; k <= 16; k++) { var uu = k / 8 - 1; tape.push([x + uu * w / 2, top - sag * (1 - uu * uu), z]); }
      K.tube(tape, 0.025, o.tape || '#ffffff', { sides: 6, seg: 32 });
      if (o.posts !== false) [-1, 1].forEach(function (s) { K.cyl(0.04, 0.045, top + 0.02, M.metal('#3b4252'), [x + s * (w / 2 + 0.03), (top + 0.02) / 2, z], { seg: 14 }); K.cyl(0.14, 0.18, 0.06, M.black(), [x + s * (w / 2 + 0.03), 0.03, z], { seg: 16 }); });
      return nm;
    };
    function netPlane(w, h, mesh, pos, rot, color) {
      var c = canvas(64, 64), g = c.getContext('2d');
      g.strokeStyle = color || 'rgba(235,238,245,.9)'; g.lineWidth = 4; g.strokeRect(0, 0, 64, 64);
      var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: ctex(c, [w / mesh, h / mesh]), transparent: true, side: T.DoubleSide, depthWrite: false }));
      m.position.set(pos[0], pos[1], pos[2]); if (rot) m.rotation.set(rot[0], rot[1], rot[2]); K.root.add(m); return m;
    }
    V.netPlane = netPlane;
    /* goal frame on a goal line at z; dir = which way the back of the goal goes (+1 or -1) */
    V.goal = function (o) {
      var w = o.w, h = o.h, d = o.d || 1.5, z = o.z, x = o.x || 0, s = o.dir || (z < 0 ? -1 : 1), r = o.r || 0.06, col = o.color || '#ffffff';
      var mat = M.gloss(col);
      K.rod([x - w / 2, 0, z], [x - w / 2, h, z], r, mat); K.rod([x + w / 2, 0, z], [x + w / 2, h, z], r, mat); K.rod([x - w / 2, h, z], [x + w / 2, h, z], r, mat);
      [-1, 1].forEach(function (k) {
        K.rod([x + k * w / 2, h, z], [x + k * w / 2, h * 0.85, z + s * d], r * 0.6, mat);
        K.rod([x + k * w / 2, h * 0.85, z + s * d], [x + k * w / 2, 0, z + s * d], r * 0.6, mat);
        netPlane(d, h * 0.9, 0.12, [x + k * w / 2, h * 0.45, z + s * d / 2], [0, Math.PI / 2, 0]);
      });
      netPlane(w, h * 0.85, 0.12, [x, h * 0.425, z + s * d]);
      netPlane(w, d, 0.12, [x, h * 0.92, z + s * d / 2], [-Math.PI / 2 + s * 0.12, 0, 0]);
    };
    /* basketball/netball post: rim centre ends up at (x, 3.05, z). face = direction the board looks (+1 = towards +z) */
    V.hoop = function (o) {
      var z = o.z, x = o.x || 0, f = o.face || (z < 0 ? 1 : -1), h = o.h || 3.05, rr = o.r || 0.23;
      K.cyl(0.08, 0.1, h + (o.board === false ? 0 : 0.5), M.metal('#2d3446'), [x, (h + (o.board === false ? 0 : 0.5)) / 2, z - f * (o.reach || 1.2)]);
      if (o.board !== false) {
        K.rod([x, h + 0.4, z - f * (o.reach || 1.2)], [x, h + 0.35, z - f * 0.4], 0.06, M.metal('#2d3446'));
        K.box(1.8, 1.05, 0.04, M.glass('#dff1ff', 0.35), [x, h + 0.38, z - f * (rr + 0.16)], { r: 0 });
        var b = '#d8352a', zb = z - f * (rr + 0.135);
        [[[-0.3, h], [0.3, h]], [[0.3, h], [0.3, h + 0.45]], [[0.3, h + 0.45], [-0.3, h + 0.45]], [[-0.3, h + 0.45], [-0.3, h]], [[-0.9, h - 0.14], [0.9, h - 0.14]], [[0.9, h - 0.14], [0.9, h + 0.9]], [[0.9, h + 0.9], [-0.9, h + 0.9]], [[-0.9, h + 0.9], [-0.9, h - 0.14]]].forEach(function (s) {
          K.rod([x + s[0][0], s[0][1], zb], [x + s[1][0], s[1][1], zb], 0.012, M.plastic(b), { cast: false });
        });
      }
      K.torus(rr, 0.018, M.gloss('#f0701c'), [x, h, z], { rx: Math.PI / 2 });
      var c = canvas(64, 64), g = c.getContext('2d'); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 64); g.moveTo(64, 0); g.lineTo(0, 64); g.stroke();
      var net = new T.Mesh(new T.CylinderGeometry(rr, rr * 0.65, 0.42, 20, 1, true), new T.MeshBasicMaterial({ map: ctex(c, [12, 4]), transparent: true, side: T.DoubleSide, depthWrite: false }));
      net.position.set(x, h - 0.21, z); K.root.add(net);
    };
    /* rugby / gridiron style H or Y posts */
    V.posts = function (o) {
      var z = o.z, x = o.x || 0, w = o.w || 5.6, bar = o.bar || 3, h = o.h || 9, r = 0.07, mat = M.gloss(o.color || '#ffffff');
      if (o.single) { K.rod([x, 0, z], [x, bar, z], r * 1.6, mat); } else { K.rod([x - w / 2, 0, z], [x - w / 2, bar, z], r, mat); K.rod([x + w / 2, 0, z], [x + w / 2, bar, z], r, mat); }
      K.rod([x - w / 2, bar, z], [x + w / 2, bar, z], r, mat);
      K.rod([x - w / 2, bar, z], [x - w / 2, h, z], r, mat); K.rod([x + w / 2, bar, z], [x + w / 2, h, z], r, mat);
    };
    /* terraces with a crowd on the sides named in o.sides ('n' = -z, 's' = +z, 'e' = +x, 'w' = -x). w,l = inner size */
    V.stands = function (o) {
      var rows = o.rows || 5, w = o.w, l = o.l, sides = o.sides || 'new', step = o.step || 0.8, rise = o.rise || 0.45;
      var cols = o.colors || ['#7d4a52', '#43597a', '#8a7350', '#4c6b57', '#a9aeb6', '#66567a', '#3c4250', '#8b939f'];
      var total = 0, spots = [];
      sides.split('').forEach(function (s, si) {
        var along = s === 'n' || s === 's' ? w : l;
        for (var r = 0; r < rows; r++) {
          var d = (s === 'n' || s === 's' ? l / 2 : w / 2) + r * step + step / 2, y = 0.5 + r * rise;
          var bw = s === 'n' || s === 's' ? along : step, bl = s === 'n' || s === 's' ? step : along;
          var px = s === 'e' ? d : s === 'w' ? -d : 0, pz = s === 's' ? d : s === 'n' ? -d : 0;
          var st = new T.Mesh(new T.BoxGeometry(bw, y, bl), std({ color: r % 2 ? '#667287' : '#75819a', roughness: 0.9 })); st.position.set(px, y / 2, pz); st.receiveShadow = true; K.root.add(st);
          for (var p = -along / 2 + 0.4; p < along / 2 - 0.3; p += 0.65) {
            var q = rnd(total++ + si * 997 + r * 31);
            if (q < 0.22) continue;
            spots.push([s === 'n' || s === 's' ? p : px, y, s === 'n' || s === 's' ? pz : p, cols[Math.floor(q * 97) % cols.length]]);
          }
        }
      });
      var body = new T.InstancedMesh(new T.CapsuleGeometry(0.16, 0.26, 3, 8), std({ roughness: 0.9 }), spots.length);
      var head = new T.InstancedMesh(new T.SphereGeometry(0.12, 8, 6), std({ color: '#c98d63', roughness: 0.8 }), spots.length);
      var m = new T.Matrix4(), c = new T.Color();
      spots.forEach(function (s, i) { m.makeTranslation(s[0], s[1] + 0.32, s[2]); body.setMatrixAt(i, m); c.set(s[3]); body.setColorAt(i, c); m.makeTranslation(s[0], s[1] + 0.75, s[2]); head.setMatrixAt(i, m); });
      K.root.add(body, head);
    };
    /* indoor hall walls (far side and left/right), pale */
    V.hall = function (o) {
      var w = o.w, l = o.l, h = o.h || 6, col = o.color || '#dfe7f2';
      [[w, 0, -l / 2, 0], [l, -w / 2, 0, Math.PI / 2], [l, w / 2, 0, -Math.PI / 2], [w, 0, l / 2, Math.PI]].forEach(function (s) {
        var m = new T.Mesh(new T.PlaneGeometry(s[0], h), std({ color: col, roughness: 0.95 })); m.position.set(s[1], h / 2, s[2]); m.rotation.y = s[3]; m.receiveShadow = true; K.root.add(m);
        var b = new T.Mesh(new T.PlaneGeometry(s[0], h * 0.14), std({ color: o.stripe || '#2f62b8', roughness: 0.8 })); b.position.set(s[1], h * 0.09, s[2]); b.rotation.y = s[3]; b.translateZ(0.02); K.root.add(b);
      });
    };
    /* a sign or scoreboard with text */
    V.board = function (text, pos, o) {
      o = o || {};
      var c = canvas(512, 128), g = c.getContext('2d');
      g.fillStyle = o.bg || '#14213d'; g.fillRect(0, 0, 512, 128);
      g.fillStyle = o.color || '#ffd43b'; g.font = 'bold 66px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 68, 490);
      var m = new T.Mesh(new T.PlaneGeometry(o.w || 3, (o.w || 3) / 4), new T.MeshBasicMaterial({ map: ctex(c), toneMapped: false }));
      m.position.set(pos[0], pos[1], pos[2]); m.rotation.y = o.ry || 0; K.root.add(m); return m;
    };
    /* swimming pool: w across, l long; water surface at y = 0, floor at -depth; the deck is around it */
    V.pool = function (o) {
      var w = o.w, l = o.l, d = o.depth || 2, deck = o.deck || 4;
      var c = canvas(512, 1024), g = c.getContext('2d');
      g.fillStyle = '#9fd8ea'; g.fillRect(0, 0, 512, 1024);
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1;
      for (var i = 0; i < 512; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.stroke(); }
      for (var j = 0; j < 1024; j += 16) { g.beginPath(); g.moveTo(0, j); g.lineTo(512, j); g.stroke(); }
      if (o.lanes) for (var k = 0; k < o.lanes; k++) { var cx = (k + 0.5) / o.lanes * 512; g.fillStyle = '#0d2b52'; g.fillRect(cx - 4, 50, 8, 924); g.fillRect(cx - 18, 50, 36, 8); g.fillRect(cx - 18, 966, 36, 8); }
      var t = ctex(c);
      plane(w, l, std({ map: t, roughness: 0.6 }), -d);
      var wall = std({ color: '#86c6de', roughness: 0.6, side: T.DoubleSide });
      [[w, 0, -l / 2, 0], [w, 0, l / 2, 0], [l, -w / 2, 0, Math.PI / 2], [l, w / 2, 0, Math.PI / 2]].forEach(function (s) { var m = new T.Mesh(new T.PlaneGeometry(s[0], d), wall); m.position.set(s[1], -d / 2, s[2]); m.rotation.y = s[3]; K.root.add(m); });
      var deckMat = std({ color: '#d9dee6', roughness: 0.85 });
      [[w + deck * 2, deck, 0, -l / 2 - deck / 2], [w + deck * 2, deck, 0, l / 2 + deck / 2], [deck, l, -w / 2 - deck / 2, 0], [deck, l, w / 2 + deck / 2, 0]].forEach(function (s) { plane(s[0], s[1], deckMat, 0.02, s[2], s[3]); });
      var water = plane(w, l, new T.MeshStandardMaterial({ color: '#2b9fe0', transparent: true, opacity: 0.42, roughness: 0.05, metalness: 0.35, depthWrite: false, side: T.DoubleSide }), 0);
      water.receiveShadow = false;
      var wg = new T.PlaneGeometry(w, l, 40, 80); water.geometry = wg;
      var base = wg.attributes.position.array.slice();
      K.on(function (S) { var a = wg.attributes.position.array; for (var i = 0; i < a.length; i += 3) a[i + 2] = Math.sin(base[i] * 2.3 + S.t * 2.2) * 0.022 + Math.sin(base[i + 1] * 1.7 - S.t * 1.7) * 0.022; wg.attributes.position.needsUpdate = true; wg.computeVertexNormals(); });
      /* lane ropes */
      if (o.lanes && o.ropes !== false) for (var r = 1; r < o.lanes; r++) {
        var x = -w / 2 + r * w / o.lanes, n = Math.floor(l / 0.35), inst = new T.InstancedMesh(new T.CylinderGeometry(0.06, 0.06, 0.24, 10), std({ roughness: 0.5 }), n), m4 = new T.Matrix4(), col = new T.Color(), q = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2), one = new T.Vector3(1, 1, 1), p = new T.Vector3();
        for (var s2 = 0; s2 < n; s2++) { p.set(x, 0.02, -l / 2 + 0.2 + s2 * 0.35); m4.compose(p, q, one); inst.setMatrixAt(s2, m4); col.set(s2 < 14 || s2 > n - 15 ? '#d9361e' : s2 % 2 ? '#1f6feb' : '#f7f7f7'); inst.setColorAt(s2, col); }
        K.root.add(inst);
      }
      return water;
    };
    /* open water (sea, lake, river) with moving swell */
    V.water = function (o) {
      o = o || {};
      var size = o.size || 200, wg = new T.PlaneGeometry(size, size, 100, 100);
      var m = new T.Mesh(wg, std({ color: o.color || '#2587c4', roughness: 0.18, metalness: 0.25, transparent: true, opacity: o.opacity || 0.9 }));
      m.rotation.x = -Math.PI / 2; m.position.y = o.y || 0; K.root.add(m);
      var base = wg.attributes.position.array.slice(), amp = o.amp == null ? 0.08 : o.amp;
      K.on(function (S) { var a = wg.attributes.position.array; for (var i = 0; i < a.length; i += 3) a[i + 2] = Math.sin(base[i] * 0.8 + S.t * 1.6) * amp + Math.sin(base[i + 1] * 0.55 + S.t * 1.1) * amp; wg.attributes.position.needsUpdate = true; wg.computeVertexNormals(); });
      return m;
    };
    /* boxing-style ring: canvas at height o.h with posts and ropes */
    V.ring = function (o) {
      var s = o.size || 6.1, h = o.h == null ? 0 : o.h, ropes = o.ropes || 4;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c, i) {
        K.cyl(0.07, 0.07, 1.55, M.gloss(i === 0 ? '#d7263d' : i === 2 ? '#1c6dd0' : '#f1f3f5'), [c[0] * s / 2, h + 0.775, c[1] * s / 2]);
      });
      var cols = ['#d7263d', '#f4f4f4', '#1c6dd0', '#f4f4f4'];
      for (var r = 0; r < ropes; r++) {
        var y = h + 0.45 + r * 0.3, a = s / 2;
        [[[-a, -a], [a, -a]], [[a, -a], [a, a]], [[a, a], [-a, a]], [[-a, a], [-a, -a]]].forEach(function (e) { K.rod([e[0][0], y, e[0][1]], [e[1][0], y, e[1][1]], 0.022, M.plastic(cols[r % 4]), { cast: false }); });
      }
    };
    return V;
  };

  /* ---------- balls and equipment ---------- */
  var BT = {};
  function ballTex(kind) {
    if (BT[kind]) return BT[kind];
    var c = canvas(256, 128), g = c.getContext('2d'), i;
    function fill(col) { g.fillStyle = col; g.fillRect(0, 0, 256, 128); }
    function seams(col, lw) { g.strokeStyle = col; g.lineWidth = lw; }
    function wave(y, amp, ph) { g.beginPath(); for (var x = 0; x <= 256; x += 4) { var yy = y + Math.sin(x / 256 * TAU * 2 + ph) * amp; if (x) g.lineTo(x, yy); else g.moveTo(x, yy); } g.stroke(); }
    if (kind === 'football') { fill('#fbfbfb'); g.fillStyle = '#1b1d22'; [[20, 30], [84, 30], [148, 30], [212, 30], [52, 96], [116, 96], [180, 96], [244, 96], [-12, 96]].forEach(function (p) { g.beginPath(); for (i = 0; i < 5; i++) { var a = i / 5 * TAU - Math.PI / 2; g.lineTo(p[0] + Math.cos(a) * 15, p[1] + Math.sin(a) * 15); } g.fill(); }); seams('#9aa0a8', 1.5); wave(63, 14, 0); }
    else if (kind === 'basketball') { fill('#e8742a'); seams('#24160d', 3.5); wave(64, 0, 0); wave(32, 18, 0); wave(96, 18, Math.PI); [0, 128].forEach(function (x) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); }); }
    else if (kind === 'volleyball') { fill('#fbd23c'); g.fillStyle = '#1d4ed8'; for (i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 43, 0); g.bezierCurveTo(i * 43 + 50, 40, i * 43 - 20, 90, i * 43 + 30, 128); g.lineTo(i * 43 + 48, 128); g.bezierCurveTo(i * 43, 90, i * 43 + 70, 40, i * 43 + 18, 0); g.fill(); } }
    else if (kind === 'tennis' || kind === 'padel') { fill('#cfe72f'); seams('#ffffff', 5); wave(64, 34, 0); }
    else if (kind === 'cricket') { fill('#a11d21'); seams('#f5e7c8', 3); wave(60, 0, 0); wave(68, 0, 0); }
    else if (kind === 'baseball' || kind === 'softball') { fill(kind === 'softball' ? '#e6f13a' : '#f7f4ea'); seams('#c02626', 3); wave(64, 34, 0); for (i = 0; i < 256; i += 9) { var y = 64 + Math.sin(i / 256 * TAU * 2) * 34; g.fillStyle = '#c02626'; g.fillRect(i, y - 6, 2, 12); } }
    else if (kind === 'netball' || kind === 'korfball' || kind === 'handball') { fill(kind === 'handball' ? '#2458c6' : kind === 'korfball' ? '#f2c230' : '#f4f4f4'); seams(kind === 'handball' ? '#f5d130' : '#2b2f38', 4); wave(34, 16, 0); wave(94, 16, 2); }
    else if (kind === 'rugby' || kind === 'american' || kind === 'aussie' || kind === 'gaelic') { fill(kind === 'aussie' ? '#b3282d' : kind === 'american' ? '#8b4a1f' : '#f4f1e8'); seams(kind === 'rugby' ? '#1f5fbf' : kind === 'gaelic' ? '#333' : '#ffffff', 5); wave(36, 6, 0); wave(92, 6, 0); if (kind === 'american') { g.fillStyle = '#fff'; g.fillRect(96, 62, 64, 4); for (i = 100; i < 160; i += 10) g.fillRect(i, 54, 3, 20); } }
    else if (kind === 'sepak') { fill('#d8b25a'); seams('#8a6320', 6); for (i = -3; i < 8; i++) { g.beginPath(); g.moveTo(i * 40, 0); g.lineTo(i * 40 + 100, 128); g.stroke(); g.beginPath(); g.moveTo(i * 40 + 100, 0); g.lineTo(i * 40, 128); g.stroke(); } }
    else fill('#ffffff');
    var t = ctex(c); t.userData.shared = true; BT[kind] = t; return t;
  }
  var R = { football: 0.11, basketball: 0.121, volleyball: 0.106, tennis: 0.034, padel: 0.034, tabletennis: 0.02, cricket: 0.036, baseball: 0.037, softball: 0.049, golf: 0.022, netball: 0.11, korfball: 0.11, handball: 0.095, rugby: 0.1, american: 0.09, aussie: 0.095, gaelic: 0.11, sepak: 0.07, billiard: 0.0286, bowling: 0.109, bowls: 0.062, petanque: 0.038, shot: 0.06, squash: 0.02, pickle: 0.037, hockey: 0.036, lacrosse: 0.032, waterpolo: 0.11, ball: 0.1, dodge: 0.11, floorball: 0.036, polo: 0.04, marble: 0.02 };
  H.ballR = R;

  /* returns {obj, reach (metres from hand to hitting point), up (tip tool up when ready), two (held in both hands)} */
  H.equip = function (K, type, o) {
    o = o || {};
    var M = K.m, g = new T.Group(), out = { obj: g, reach: 0, up: 0, two: false };
    function add(m) { g.add(m); return m; }
    function mesh(geo, mat, x, y, z) { var m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; return add(m); }
    function rod(a, b, r, mat) { return K.rod(a, b, r, mat, { p: g }); }
    function racket(len, rx, ry, frame, strings, solid) {
      var head = len - ry;
      rod([0, -0.04, 0], [0, 0.14, 0], 0.017, M.rubber('#1f2430'));
      rod([0, 0.12, 0], [0, head - ry + 0.02, 0], solid ? 0.014 : 0.007, M.metal(frame));
      if (solid) { var s = mesh(new T.CylinderGeometry(rx, rx, 0.022, 32), M.plastic(frame), 0, head, 0); s.rotation.x = Math.PI / 2; s.scale.set(1, 1, ry / rx); var f = mesh(new T.CylinderGeometry(rx * 0.86, rx * 0.86, 0.026, 32), M.matte(strings), 0, head, 0); f.rotation.x = Math.PI / 2; f.scale.set(1, 1, ry / rx); }
      else {
        var t = mesh(new T.TorusGeometry(rx, 0.0085, 8, 40), M.metal(frame), 0, head, 0); t.scale.y = ry / rx;
        var c = canvas(128, 128), x = c.getContext('2d'); x.strokeStyle = strings; x.lineWidth = 1.6;
        for (var i = 6; i < 128; i += 10) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.moveTo(0, i); x.lineTo(128, i); x.stroke(); }
        var sm = new T.Mesh(new T.CircleGeometry(rx, 32), new T.MeshBasicMaterial({ map: ctex(c), transparent: true, side: T.DoubleSide, depthWrite: false })); sm.position.y = head; sm.scale.y = ry / rx; g.add(sm);
      }
      out.reach = head; out.up = 0.9;
    }
    var col = o.color;
    if (type === 'badminton') racket(0.67, 0.11, 0.135, col || '#e8b21e', 'rgba(255,255,255,.95)');
    else if (type === 'tennisR') racket(0.69, 0.13, 0.165, col || '#d8352a', 'rgba(245,245,210,.95)');
    else if (type === 'squashR') racket(0.68, 0.1, 0.15, col || '#1c6dd0', 'rgba(255,255,255,.9)');
    else if (type === 'pickleP') racket(0.4, 0.1, 0.13, col || '#12a58a', '#1d2b45', true);
    else if (type === 'padelP') racket(0.45, 0.13, 0.15, col || '#1c6dd0', '#222a3a', true);
    else if (type === 'ttbat') racket(0.26, 0.075, 0.08, '#c08a4a', col || '#d7263d', true);
    else if (type === 'lacrosse') { rod([0, -0.3, 0], [0, 0.75, 0], 0.014, M.metal('#c9ced6')); var lt = mesh(new T.TorusGeometry(0.11, 0.014, 8, 30), M.plastic(col || '#f1f3f5'), 0, 0.86, 0); lt.scale.y = 1.35; mesh(new T.SphereGeometry(0.1, 16, 10, 0, TAU, Math.PI / 2, Math.PI / 2), M.matte('#dfe3ea', { wireframe: true }), 0, 0.86, 0).rotation.x = -Math.PI / 2; out.reach = 0.86; out.up = 1; out.two = false; }
    else if (type === 'cricketbat') { rod([0, -0.06, 0], [0, 0.26, 0], 0.018, M.rubber('#202530')); var b = mesh(new T.BoxGeometry(0.108, 0.58, 0.042), M.wood('#e0b878'), 0, 0.55, 0); out.reach = 0.6; out.up = 0; }
    else if (type === 'baseballbat') { mesh(new T.CylinderGeometry(0.033, 0.016, 0.84, 18), M.wood(col || '#b5793f'), 0, 0.36, 0); out.reach = 0.66; out.up = 1; }
    else if (type === 'hockey') { rod([0, -0.08, 0], [0, 0.8, 0], 0.016, M.wood('#c99a55')); K.tube([[0, 0.78, 0], [0, 0.9, 0.01], [0, 0.93, 0.07], [0, 0.88, 0.12]], 0.024, M.gloss(col || '#1c6dd0'), { p: g }); out.reach = 0.88; }
    else if (type === 'icehockey') { rod([0, -0.1, 0], [0, 1.25, 0], 0.017, M.black()); mesh(new T.BoxGeometry(0.02, 0.085, 0.3), M.black(), 0, 1.27, 0.12); out.reach = 1.25; }
    else if (type === 'floorball') { rod([0, -0.05, 0], [0, 0.82, 0], 0.012, M.metal('#222')); K.tube([[0, 0.8, 0], [0, 0.88, 0.02], [0, 0.9, 0.16], [0, 0.84, 0.22]], 0.014, M.plastic(col || '#f1f3f5'), { p: g }); out.reach = 0.86; }
    else if (type === 'hurley') { rod([0, -0.05, 0], [0, 0.56, 0], 0.017, M.wood('#d8ad6a')); var hb = mesh(new T.CylinderGeometry(0.085, 0.085, 0.022, 24), M.wood('#d8ad6a'), 0, 0.68, 0); hb.rotation.x = Math.PI / 2; hb.scale.z = 1.5; out.reach = 0.68; out.up = 0.6; }
    else if (type === 'golfclub') { rod([0, -0.08, 0], [0, 0.98, 0], 0.008, M.chrome()); rod([0, -0.08, 0], [0, 0.16, 0], 0.014, M.rubber()); mesh(new T.BoxGeometry(0.035, 0.055, 0.12), M.metal('#555d69'), 0, 1.0, 0.04); out.reach = 1.0; }
    else if (type === 'cue') { mesh(new T.CylinderGeometry(0.006, 0.015, 1.45, 12), M.wood('#d9b183'), 0, 0.5, 0); mesh(new T.CylinderGeometry(0.007, 0.007, 0.02, 10), M.matte('#3a7bd5'), 0, 1.23, 0); out.reach = 1.2; }
    else if (type === 'sword') { mesh(new T.CylinderGeometry(0.008, 0.013, 0.9, 8), M.metal(), 0, 0.5, 0); mesh(new T.SphereGeometry(0.06, 16, 8, 0, TAU, 0, Math.PI / 2), M.metal(), 0, 0.07, 0); rod([0, -0.08, 0], [0, 0.06, 0], 0.018, M.black()); out.reach = 0.93; out.up = 0; }
    else if (type === 'shinai') { mesh(new T.CylinderGeometry(0.014, 0.018, 1.15, 10), M.wood('#e8c98a'), 0, 0.42, 0); rod([0, -0.18, 0], [0, 0.1, 0], 0.02, M.matte('#e7dcc0')); out.reach = 0.9; out.up = 0.7; out.two = false; }
    else if (type === 'staff') { rod([0, -0.8, 0], [0, 0.9, 0], 0.017, M.wood('#b5793f')); out.reach = 0.8; }
    else if (type === 'bow') { var arc = mesh(new T.TorusGeometry(0.75, 0.014, 8, 48, Math.PI * 0.72), M.gloss(col || '#2b56b8'), 0, 0, 0); arc.rotation.set(0, -Math.PI / 2, -Math.PI * 0.36); arc.position.z = -0.6; var yy = 0.75 * Math.sin(Math.PI * 0.36), zz = 0.75 * Math.cos(Math.PI * 0.36) - 0.6; rod([0, -yy, zz], [0, yy, zz], 0.003, M.white()); out.reach = 0; }
    else if (type === 'pistol') { mesh(new T.BoxGeometry(0.035, 0.05, 0.22), M.metal('#2b2f36'), 0, 0.02, 0.07); mesh(new T.BoxGeometry(0.035, 0.1, 0.05), M.black(), 0, -0.03, 0); out.reach = 0; }
    else if (type === 'rifle') { mesh(new T.BoxGeometry(0.045, 0.085, 0.55), M.wood('#7a4f2a'), 0, 0, -0.05); var br = mesh(new T.CylinderGeometry(0.012, 0.012, 0.6, 10), M.metal('#333a44'), 0, 0.03, 0.5); br.rotation.x = Math.PI / 2; out.reach = 0; }
    else if (type === 'paddle') { rod([0, -0.9, 0], [0, 0.9, 0], 0.014, M.black()); [-1, 1].forEach(function (s) { var p = mesh(new T.BoxGeometry(0.19, 0.36, 0.018), M.gloss(col || '#d7263d'), 0, s * 1.02, 0); }); out.two = true; out.reach = 0.6; }
    else if (type === 'canoeblade') { rod([0, -0.3, 0], [0, 1.0, 0], 0.016, M.wood('#c99a55')); mesh(new T.BoxGeometry(0.2, 0.42, 0.018), M.wood('#b5793f'), 0, 1.18, 0); out.two = true; out.reach = 1.1; }
    else if (type === 'oar') { rod([0, -0.2, 0], [0, 1.9, 0], 0.02, M.metal('#e9ecef')); mesh(new T.BoxGeometry(0.2, 0.45, 0.02), M.gloss(col || '#d7263d'), 0, 2.05, 0); out.reach = 1.9; }
    else if (type === 'mitt') { var mm = mesh(new T.SphereGeometry(0.14, 18, 12), M.matte('#8a5226'), 0, 0.04, 0.02); mm.scale.set(1, 1.15, 0.55); out.reach = 0.05; }
    else if (type === 'barbell') { rod([-1.1, 0, 0], [1.1, 0, 0], 0.016, M.chrome()); [-1, 1].forEach(function (s) { [[0.225, '#d7263d', 0.82], [0.225, '#1c6dd0', 0.9]].forEach(function (p) { var d = mesh(new T.CylinderGeometry(p[0], p[0], 0.07, 32), M.plastic(p[1]), s * p[2], 0, 0); d.rotation.z = Math.PI / 2; }); }); out.reach = 0; }
    else if (type === 'pole') { rod([0, -0.3, 0], [0, 4.6, 0], 0.022, M.gloss(col || '#2f9e44')); out.reach = 0; }
    else if (type === 'javelin' || type === 'arrow') {
      var L = type === 'javelin' ? 2.5 : 0.75, r = type === 'javelin' ? 0.015 : 0.0055;
      mesh(new T.CylinderGeometry(r, r, L, 10), M.metal(type === 'javelin' ? '#c9ced6' : '#3b4252'), 0, 0, 0); mesh(new T.ConeGeometry(r * 2.2, r * 14, 10), M.chrome(), 0, L / 2 + r * 6, 0);
      if (type === 'arrow') [0, 2.09, 4.19].forEach(function (a) { var f = mesh(new T.BoxGeometry(0.04, 0.1, 0.002), M.plastic('#f76707'), Math.cos(a) * 0.016, -L / 2 + 0.07, Math.sin(a) * 0.016); f.rotation.y = -a; });
      else mesh(new T.CylinderGeometry(r * 1.5, r * 1.5, 0.16, 10), M.rubber('#f1f3f5'), 0, 0, 0);
      out.reach = 0;
    }
    else if (type === 'shuttle') { mesh(new T.SphereGeometry(0.03, 16, 10), M.plastic('#f1e8d8'), 0, 0.02, 0); var sk = mesh(new T.CylinderGeometry(0.024, 0.062, 0.085, 16, 1, true), M.matte('#ffffff', { side: T.DoubleSide, emissive: '#666666' }), 0, -0.038, 0); mesh(new T.TorusGeometry(0.028, 0.006, 6, 24), M.plastic('#2f9e44'), 0, 0.0, 0).rotation.x = Math.PI / 2; g.scale.setScalar(o.scale || 1.6); }
    else if (type === 'puck') { mesh(new T.CylinderGeometry(0.076, 0.076, 0.05, 24), M.black(), 0, 0, 0); }
    else if (type === 'discus') { var d1 = mesh(new T.SphereGeometry(0.11, 28, 12), M.plastic('#1c6dd0'), 0, 0, 0); d1.scale.y = 0.2; var rim = mesh(new T.TorusGeometry(0.11, 0.009, 8, 36), M.chrome(), 0, 0, 0); rim.rotation.x = Math.PI / 2; }
    else if (type === 'frisbee') { var f1 = mesh(new T.CylinderGeometry(0.135, 0.14, 0.022, 32), M.plastic(col || '#f8f9fa'), 0, 0, 0); var fr = mesh(new T.TorusGeometry(0.135, 0.012, 8, 36), M.plastic(col || '#f8f9fa'), 0, -0.008, 0); fr.rotation.x = Math.PI / 2; var st = mesh(new T.TorusGeometry(0.07, 0.008, 6, 30), M.plastic('#e03131'), 0, 0.012, 0); st.rotation.x = Math.PI / 2; }
    else if (type === 'hammer') { mesh(new T.SphereGeometry(0.06, 20, 14), M.metal('#d8a12a'), 0, 0, 0); rod([0, 0, 0], [0, -1.15, 0], 0.004, M.chrome()); }
    else if (type === 'curlingstone') { var s1 = mesh(new T.SphereGeometry(0.145, 32, 16), M.matte('#8d949e'), 0, 0, 0); s1.scale.y = 0.55; var band = mesh(new T.TorusGeometry(0.143, 0.012, 8, 36), M.matte('#565d68'), 0, 0, 0); band.rotation.x = Math.PI / 2; mesh(new T.CylinderGeometry(0.07, 0.085, 0.03, 24), M.gloss(col || '#e03131'), 0, 0.085, 0); K.tube([[0, 0.1, 0], [0, 0.145, 0], [0, 0.145, 0.08]], 0.016, M.gloss(col || '#e03131'), { p: g }); }
    else if (type === 'gasing') { var gs = mesh(new T.LatheGeometry([[0.001, -0.09], [0.012, -0.075], [0.07, -0.02], [0.082, 0.02], [0.06, 0.05], [0.018, 0.062], [0.014, 0.095], [0.001, 0.097]].map(function (p) { return new T.Vector2(p[0], p[1]); }), 36), M.wood('#8a4a22'), 0, 0, 0); var rg = mesh(new T.TorusGeometry(0.078, 0.006, 6, 36), M.brass(), 0, 0.012, 0); rg.rotation.x = Math.PI / 2; mesh(new T.BoxGeometry(0.035, 0.008, 0.035), M.plastic('#e8b21e'), 0.04, 0.056, 0); }
    else if (type === 'piece') { mesh(new T.CylinderGeometry(o.r || 0.018, o.r || 0.018, 0.008, 24), M.gloss(col || '#222')); }
    else if (type === 'none') { /* nothing */ }
    else {
      var r2 = o.r || R[type] || 0.1;
      var plain = { tabletennis: '#ffffff', golf: '#ffffff', billiard: col || '#f8f9fa', bowling: col || '#3b1e78', bowls: col || '#4a1b12', petanque: '#b8bec7', shot: '#8f96a0', squash: '#15171c', pickle: '#e8f02a', hockey: '#ffffff', lacrosse: '#f5c518', waterpolo: '#f7c51e', dodge: '#d7263d', floorball: '#ffffff', polo: '#ffffff', marble: '#3b6ea8', ball: col || '#ffffff' }[type];
      var mat;
      if (plain) mat = type === 'petanque' || type === 'shot' ? M.metal(plain) : type === 'bowling' || type === 'billiard' || type === 'bowls' ? M.gloss(plain) : M.plastic(plain);
      else mat = new T.MeshStandardMaterial({ map: ballTex(type), roughness: 0.55 });
      var bm = mesh(new T.SphereGeometry(r2, 32, 22), mat);
      if (type === 'rugby' || type === 'american' || type === 'aussie') bm.scale.set(type === 'american' ? 0.95 : 0.98, 1, 1.55);
      if (o.scale) g.scale.setScalar(o.scale);
    }
    return out;
  };

  /* things worn on the feet */
  H.footGear = function (K, type, color) {
    var M = K.m, g = new T.Group();
    function add(w, h, d, mat, x, y, z) { var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; g.add(m); return m; }
    if (type === 'skis') { add(0.09, 0.02, 1.7, M.gloss(color || '#d7263d'), 0, -0.05, 0.1); var tip = add(0.09, 0.02, 0.16, M.gloss(color || '#d7263d'), 0, -0.02, 1.01); tip.rotation.x = -0.4; }
    else if (type === 'skates') { add(0.008, 0.035, 0.34, M.chrome(), 0, -0.055, 0.05); add(0.07, 0.07, 0.2, M.plastic(color || '#1d2b45'), 0, 0.01, 0.04); }
    else if (type === 'inline') { [-0.09, 0, 0.09, 0.18].forEach(function (z) { var w = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.028, 16), M.rubber(color || '#f08c00')); w.rotation.z = Math.PI / 2; w.position.set(0, -0.05, z); g.add(w); }); }
    else if (type === 'xc') { add(0.045, 0.02, 1.9, M.gloss(color || '#1c6dd0'), 0, -0.05, 0.15); }
    return g;
  };
})();
