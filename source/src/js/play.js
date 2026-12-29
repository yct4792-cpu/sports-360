/* World Sports 360 — the "playbook": turns a sport's scripted steps into positions of players, ball and things at any time.
   Everything is a pure function of (step, time-in-step), so replay, seek and slow motion are exact. */
(function () {
  'use strict';
  var T = window.THREE, H = window.S360, clamp = H.clamp, P = H.pose, mix = H.mixPose;
  var V3 = T.Vector3;

  /* ball position key: [t, [x,y,z] | 'playerId' | 'playerId:lh' | 'playerId:hands' | 'playerId:rf' | null, {h, drag, spin}] */
  function lerp(a, b, u) { return a + (b - a) * u; }

  H.Play = function (K, item, world) {
    var me = this, actors = (me.actors = {}), order = [];
    (item.things || []).forEach(function (d) {
      var obj = d.make(K, world);
      K.root.add(obj);
      actors[d.id] = { id: d.id, def: d, obj: obj, thing: true };
      order.push(actors[d.id]);
    });
    (item.players || []).forEach(function (d, i) {
      var look = {}, k;
      for (k in d) look[k] = d[k];
      if (look.i == null) look.i = i;
      var a = new H.Athlete(K, look);
      var rec = { id: d.id, def: d, a: a, obj: a.root, reach: 0 };
      if (d.eq) {
        (Array.isArray(d.eq) ? d.eq : [d.eq]).forEach(function (e) {
          var spec = typeof e === 'string' ? { type: e } : e;
          var made = H.equip(K, spec.type, spec);
          if (made.reach && spec.hand !== 'l') rec.reach = made.reach;
          a.hold(made.obj, spec.hand || 'r', { up: spec.up == null ? made.up : spec.up, two: spec.two || made.two, dir: spec.dir });
        });
      }
      if (d.reach != null) rec.reach = d.reach;
      if (d.feet) ['rf', 'lf'].forEach(function (f) { var g = H.footGear(K, d.feet, d.feetColor); a.limbs[f].foot.add(g); });
      if (d.on && actors[d.on]) actors[d.on].obj.add(a.root);
      actors[d.id] = rec;
      order.push(rec);
    });
    var ball = null;
    if (item.ball) {
      var bm = H.equip(K, item.ball.type || 'ball', item.ball);
      ball = me.ball = { obj: bm.obj, def: item.ball };
      K.root.add(ball.obj);
    }

    function p3(p, y) { return p == null ? null : p.length === 2 ? [p[0], y || 0, p[1]] : [p[0], p[1], p[2]]; }

    /* ---------- prepare: the state every actor starts each step with ---------- */
    var steps = [], starts = [];
    me.load = function (v) {
      steps = item.play(v);
      starts = [];
      var cur = {};
      order.forEach(function (r) {
        var d = r.def;
        cur[r.id] = { pos: p3(d.pos || [0, 0]), base: d.base || (r.thing ? null : 'ready'), face: d.face == null ? (r.thing ? 0 : 'ball') : d.face, rot: (d.rot || [0, 0, 0]).slice(), dist: 0 };
      });
      var bstart = item.ball && item.ball.at != null ? item.ball.at : null;
      steps.forEach(function (st, s) {
        st.who = st.who || {}; st.act = st.act || []; st.ball = st.ball || [];
        for (var id in st.who) st.who[id].sort(function (a, b) { return a[0] - b[0]; });
        st.act.sort(function (a, b) { return a[0] - b[0]; });
        var here = { actors: {}, ball: bstart };
        order.forEach(function (r) { var c = cur[r.id]; here.actors[r.id] = { pos: c.pos.slice(), base: c.base, face: c.face, rot: c.rot.slice(), dist: c.dist }; });
        starts.push(here);
        order.forEach(function (r) {
          var c = cur[r.id], keys = st.who[r.id] || [];
          keys.forEach(function (k) {
            var o = k[2] || {};
            if (k[1] != null) { var q = p3(k[1], 0); c.dist += Math.hypot(q[0] - c.pos[0], q[2] - c.pos[2]); c.pos = q; }
            if (o.base) c.base = o.base;
            if (o.face != null) c.face = o.face;
            if (o.rot) c.rot = o.rot.slice();
          });
        });
        if (st.ball.length) bstart = st.ball[st.ball.length - 1][1];
      });
      return steps;
    };

    /* where an actor is (without action corrections) at time t of step s */
    function track(s, r, t) {
      var st = steps[s], c = starts[s].actors[r.id], keys = st.who[r.id] || [];
      var pos = c.pos, base = c.base, face = c.face, rot = c.rot, prevT = 0, dist = c.dist, speed = 0, dir = null, baseT = -9, prevBase = c.base;
      var out = null;
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i], o = k[2] || {}, to = k[1] != null ? p3(k[1], 0) : pos, rto = o.rot || rot;
        var d = Math.hypot(to[0] - pos[0], to[2] - pos[2]);
        if (t < k[0]) {
          var span = Math.max(0.001, k[0] - prevT), u = clamp((t - prevT) / span), sm = u * u * (3 - 2 * u);
          var e = o.ease === 'linear' ? u : o.ease === 'in' ? u * u : o.ease === 'out' ? 1 - (1 - u) * (1 - u) : lerp(u, sm, 0.55);
          var y = lerp(pos[1], to[1], e) + (o.arc ? 4 * o.arc * u * (1 - u) : 0);
          var sp = d / span * (o.ease === 'linear' ? 1 : lerp(1, 6 * u * (1 - u), 0.55));
          out = { pos: [lerp(pos[0], to[0], e), y, lerp(pos[2], to[2], e)], rot: [lerp(rot[0], rto[0], u), lerp(rot[1], rto[1], u), lerp(rot[2], rto[2], u)], speed: sp, dist: dist + d * e, dir: d > 0.05 ? [to[0] - pos[0], to[2] - pos[2]] : null };
          break;
        }
        if (o.base && o.base !== base) { prevBase = base; base = o.base; baseT = k[0]; }
        if (o.face != null) face = o.face;
        if (d > 0.05) dir = [to[0] - pos[0], to[2] - pos[2]];
        dist += d; pos = to; rot = rto; prevT = k[0];
      }
      if (!out) out = { pos: pos.slice(), rot: rot.slice(), speed: 0, dist: dist, dir: null };
      out.base = base; out.face = face; out.prevBase = prevBase; out.baseU = clamp((t - baseT) / 0.3); out.lastDir = out.dir || dir;
      return out;
    }

    var tmpA = new V3(), tmpB = new V3();
    function ballAt(s, t, depth) {
      var keys = steps[s].ball, prev = starts[s].ball, pt = 0;
      function resolve(v, at, out) {
        if (v == null) return null;
        if (typeof v !== 'string') return out.set(v[0], v[1], v[2]);
        var q = v.split(':'), r = actors[q[0]];
        if (!r) return out.set(0, 1, 0);
        if ((depth || 0) > 0) { var tr = track(s, r, at); return out.set(tr.pos[0], tr.pos[1] + 1.1, tr.pos[2]); }
        poseActor(s, r, at, 1);
        if (r.thing) return out.setFromMatrixPosition(r.obj.matrix);
        r.a.world(q[1] || 'rh', out);
        if (r.def.on && actors[r.def.on]) out.applyMatrix4(actors[r.def.on].obj.matrix);
        return out;
      }
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (t < k[0]) {
          var o = k[2] || {}, a = resolve(prev == null ? k[1] : prev, pt, tmpA), b = resolve(k[1], k[0], tmpB);
          if (a == null || b == null) return null;
          if (typeof prev === 'string' && typeof k[1] === 'string' && prev === k[1]) return resolve(prev, t, new V3());
          var u = clamp((t - pt) / Math.max(0.001, k[0] - pt));
          var hu = o.drag ? (1 - Math.pow(1 - u, 1 + o.drag * 1.6)) : o.ease === 'in' ? u * u : o.ease === 'out' ? 1 - (1 - u) * (1 - u) : u;
          var p = new V3(lerp(a.x, b.x, hu), lerp(a.y, b.y, u) + 4 * (o.h || 0) * u * (1 - u), lerp(a.z, b.z, hu));
          if (o.curve) { var dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1, w = 4 * o.curve * u * (1 - u); p.x += -dz / L * w; p.z += dx / L * w; }
          return p;
        }
        prev = k[1]; pt = k[0];
      }
      return prev == null ? null : resolve(prev, typeof prev === 'string' ? t : pt, new V3());
    }
    me.ballAt = function (s, t) { return ballAt(s, t, 0); };

    var yawCache = {};
    function yawFor(s, r, tr, t) {
      var f = tr.face;
      if (tr.speed > 3.2 && tr.dir && (f === 'ball' || f === 'move') && !r.def.keepFace) return Math.atan2(tr.dir[0], tr.dir[1]);
      if (typeof f === 'number') return f * Math.PI / 180;
      if (f === 'move') return tr.lastDir ? Math.atan2(tr.lastDir[0], tr.lastDir[1]) : 0;
      if (Array.isArray(f)) return Math.atan2(f[0] - tr.pos[0], f[1] - tr.pos[2]);
      if (actors[f]) { var o = track(s, actors[f], t); return Math.atan2(o.pos[0] - tr.pos[0], o.pos[2] - tr.pos[2]); }
      var b = ball && !tr.noBall ? ballAt(s, t, 1) : null;
      if (b && Math.hypot(b.x - tr.pos[0], b.z - tr.pos[2]) > 0.4) return Math.atan2(b.x - tr.pos[0], b.z - tr.pos[2]);
      return yawCache[r.id] || 0;
    }

    function bump(u, a, c, b) { return u <= a || u >= b ? 0 : u < c ? H.ease((u - a) / (c - a)) : 1 - H.ease((u - c) / (b - c)); }

    /* set actor r to how it looks at time t of step s. mode 1 = for locating the ball (no ball-chasing corrections) */
    var cp = new V3(), lp = new V3(), sh = new V3();
    function poseActor(s, r, t, mode) {
      var tr = track(s, r, t), obj = r.obj, st = steps[s];
      if (r.thing) {
        var yaw = typeof tr.face === 'number' ? tr.face * Math.PI / 180 : tr.face === 'move' && tr.lastDir ? Math.atan2(tr.lastDir[0], tr.lastDir[1]) : Array.isArray(tr.face) ? Math.atan2(tr.face[0] - tr.pos[0], tr.face[1] - tr.pos[2]) : 0;
        obj.position.set(tr.pos[0], tr.pos[1], tr.pos[2]);
        obj.rotation.set(tr.rot[0], yaw + tr.rot[1], tr.rot[2], 'YXZ');
        obj.updateMatrix();
        r.track = tr;
        return tr;
      }
      var a = r.a, act = null, u = 0;
      for (var i = 0; i < st.act.length; i++) {
        var x = st.act[i];
        if (x[1] !== r.id) continue;
        var def = x[2] === 'pose' ? null : H.actions[x[2]], o = x[3] || {}, dur = o.dur || (def ? def.dur : 1.4);
        var uu = 0.5 + (t - x[0]) / dur;
        if (uu >= 0 && (uu <= 1 || (def && def.hold) || o.hold)) { act = x; u = Math.min(1, uu); }
      }
      tr.noBall = mode === 1;
      var yaw2 = yawFor(s, r, tr, t);
      yawCache[r.id] = yaw2;
      obj.position.set(tr.pos[0], tr.pos[1], tr.pos[2]);
      obj.rotation.set(0, yaw2, 0);
      /* base pose */
      var loop = function (name) {
        var f = H.loops[name] || H.loops.ready;
        var ph = tr.dist > 0.01 ? tr.dist * (name === 'swim' || name === 'backstroke' || name === 'butterfly' || name === 'breaststroke' ? 3.2 : name === 'cycle' ? 2.6 : 2.7) : 0;
        var pose = f(st.clock0 + t + (r.def.i || 0) * 1.3, ph, tr.speed);
        var groundLoop = name === 'ready' || name === 'stand' || name === 'guard' || name === 'crouch';
        if (groundLoop && tr.speed > 0.4 && tr.pos[1] < 0.3) pose = mix(pose, H.loops.run(0, ph || 0, tr.speed), clamp((tr.speed - 0.4) / 1.6));
        return pose;
      };
      var pose = loop(tr.base);
      if (tr.baseU < 1 && tr.prevBase !== tr.base) pose = mix(loop(tr.prevBase), pose, H.ease(tr.baseU));
      var liftAdd = 0;
      if (act) {
        var o2 = act[3] || {}, name = act[2];
        if (name === 'pose') {
          var tp = P(o2.p, pose), w0 = u < 0.3 ? H.ease(u / 0.3) : u > 0.75 && !o2.hold ? 1 - H.ease((u - 0.75) / 0.25) : 1;
          pose = mix(pose, tp, w0);
        } else {
          var A = H.actions[name];
          if (A) {
            var mirror = o2.left;
            var base0 = pose, ap = H.actionPose(mirror ? flip(base0) : base0, A, u);
            pose = mirror ? flip(ap) : ap;
            /* reach the ball: move, jump and aim the limb so that contact happens exactly */
            var limb = o2.limb || A.limb;
            if (mirror) limb = limb === 'rh' ? 'lh' : limb === 'rf' ? 'lf' : limb === 'lh' ? 'rh' : limb === 'lf' ? 'rf' : limb;
            var wantContact = mode !== 1 && limb !== 'none' && !o2.miss && (o2.at || (ball && o2.touch !== false));
            var we = bump(u, 0.12, 0.5, 0.9), wl = bump(u, 0.3, 0.5, 0.68);
            if (wantContact && we > 0) {
              var B = o2.at ? cp.set(o2.at[0], o2.at[1], o2.at[2]) : null;
              if (!B) { var bb = ballAt(s, act[0], 1); if (bb) B = cp.copy(bb); }
              if (B) {
                var at = track(s, r, act[0]);
                at.noBall = true;
                var cy = o2.yaw != null ? o2.yaw * Math.PI / 180 : yawFor(s, r, at, act[0]);
                var hit = H.actionPose(mirror ? flip(base0) : base0, A, 0.5); if (mirror) hit = flip(hit);
                var tool = (limb === 'rh' || limb === 'both') ? r.reach : 0;
                /* contact point of this action in the athlete's own frame */
                if (limb === 'head') lp.set(0, hit.y + 0.78, 0.16);
                else if (limb === 'both') lp.set((hit.rh[0] + hit.lh[0]) / 2, (hit.rh[1] + hit.lh[1]) / 2, (hit.rh[2] + hit.lh[2]) / 2);
                else { var hv = hit[limb]; lp.set(hv[0], hv[1], hv[2]); }
                if (tool) { sh.set(-0.19, hit.y + 0.48, 0); var d0 = lp.clone().sub(sh).normalize(); lp.addScaledVector(d0, tool); }
                var c = Math.cos(cy), sn = Math.sin(cy), wx = lp.x * c + lp.z * sn, wz = -lp.x * sn + lp.z * c;
                var dx = B.x - wx - at.pos[0], dz = B.z - wz - at.pos[2], dl = Math.hypot(dx, dz);
                var lim = o2.reachMove == null ? 1.6 : o2.reachMove;
                if (dl > lim) { dx *= lim / dl; dz *= lim / dl; }
                if (!r.def.on && !o2.still) { obj.position.x += dx * we; obj.position.z += dz * we; }
                var dy = B.y - (lp.y + at.pos[1]);
                if (dy > 0 && (A.air || o2.air)) liftAdd = Math.min(dy, o2.maxLift || 1.3) * bump(u, 0.22, 0.5, 0.8);
                if (A.air && !liftAdd) liftAdd = 0.12 * bump(u, 0.25, 0.5, 0.75);
                pose.lift += liftAdd;
                if (wl > 0 && limb !== 'head') {
                  obj.updateMatrix();
                  var q = B.clone(); obj.worldToLocal(q);
                  var tl = [q.x, q.y - pose.lift, q.z];
                  if (limb === 'both') {
                    var gap = o2.gap == null ? 0.12 : o2.gap;
                    ['rh', 'lh'].forEach(function (h) { var sx = h === 'rh' ? -gap : gap; for (var j = 0; j < 3; j++) pose[h][j] = lerp(pose[h][j], tl[j] + (j === 0 ? sx : 0), wl); });
                  } else {
                    if (tool) { var s0 = [limb === 'rh' ? -0.19 : 0.19, pose.y + 0.48, 0], vx = tl[0] - s0[0], vy = tl[1] - s0[1], vz = tl[2] - s0[2], L = Math.hypot(vx, vy, vz) || 1, k = Math.max(0.2, L - tool) / L; tl = [s0[0] + vx * k, s0[1] + vy * k, s0[2] + vz * k]; }
                    for (var j = 0; j < 3; j++) pose[limb][j] = lerp(pose[limb][j], tl[j], wl);
                  }
                }
              }
            } else if (A.air && !o2.noJump) pose.lift += 0.16 * bump(u, 0.25, 0.5, 0.75);
          }
        }
      }
      pose.pitch += tr.rot[0]; pose.roll += tr.rot[2]; obj.rotation.y += tr.rot[1];
      a.apply(pose);
      obj.updateMatrix();
      r.track = tr;
      return tr;
    }
    function flip(p) {
      var q = {}, k;
      for (k in p) q[k] = Array.isArray(p[k]) ? p[k].slice() : p[k];
      var m = function (v) { return [-v[0], v[1], v[2]]; };
      q.rh = m(p.lh); q.lh = m(p.rh); q.rf = m(p.lf); q.lf = m(p.rf); q.twist = -p.twist; q.tilt = -p.tilt; q.roll = -p.roll;
      return q;
    }

    var up = new V3(0, 1, 0), dirv = new V3(), axis = new V3(), qa = new T.Quaternion();
    me.update = function (s, t, clock) {
      var st = steps[s];
      st.clock0 = 0;
      for (var i = 0; i < steps.length; i++) steps[i].clock0 = clock - t;
      order.forEach(function (r) { if (r.thing) poseActor(s, r, t, 0); });
      var bp = ball ? ballAt(s, t, 0) : null;
      order.forEach(function (r) { if (!r.thing) poseActor(s, r, t, 0); });
      if (ball) {
        ball.obj.visible = !!bp;
        if (bp) {
          ball.obj.position.copy(bp);
          var nx = ballAt(s, t + 0.02, 1) , pv = ballAt(s, Math.max(0, t - 0.02), 1);
          var moving = nx && pv && nx.distanceToSquared(pv) > 0.0004;
          if (ball.def.type === 'shuttle' || ball.def.point) {
            if (moving) { dirv.copy(nx).sub(pv).normalize(); ball.obj.quaternion.setFromUnitVectors(up, dirv); }
          } else if (ball.def.flat) {
            ball.obj.rotation.set(0, clock * 9 * (moving ? 1 : 0), 0);
          } else if (moving) {
            dirv.copy(nx).sub(pv); axis.set(dirv.z, 0, -dirv.x).normalize(); qa.setFromAxisAngle(axis, clock * 14);
            ball.obj.quaternion.copy(qa);
          }
        }
      }
      me.bp = bp;
    };
    me.steps = function () { return steps; };
  };
})();
