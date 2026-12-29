/* World Sports 360 — pages: home, list, one sport, compare, referee game, timeline + map, quiz, about. */
(function () {
  'use strict';
  var H = window.S360;
  var view = document.getElementById('view'), nav = document.getElementById('nav');
  var sim = null, lang = 'both';
  try { lang = localStorage.getItem('ws360-lang') || 'both'; } catch (e) {}

  var FAMS = [
    ['ball', '⚽', '球类团队|Team ball games'], ['racket', '🏸', '球拍类|Racket sports'], ['precision', '🎯', '瞄准与精准|Target & precision'],
    ['athletics', '🏃', '田径与耐力|Athletics & endurance'], ['water', '🏊', '水上运动|Water sports'], ['snow', '⛷️', '冰雪运动|Snow & ice'],
    ['combat', '🥋', '格斗武术|Combat & martial arts'], ['gym', '🤸', '体操、力量与攀爬|Gymnastics, strength & climbing'], ['wheels', '🚴', '轮上与马术|Wheels & horses'],
    ['motor', '🏎️', '赛车|Motor sports'], ['mind', '♟️', '智力运动|Mind sports'], ['trad', '🪁', '传统游戏|Traditional games']
  ];
  var REGIONS = [['asia', '亚洲|Asia'], ['europe', '欧洲|Europe'], ['americas', '美洲|Americas'], ['africa', '非洲|Africa'], ['oceania', '大洋洲|Oceania']];
  var famById = {}, regById = {};
  FAMS.forEach(function (r) { famById[r[0]] = r; });
  REGIONS.forEach(function (r) { regById[r[0]] = r; });
  function part(s, i) { s = String(s == null ? '' : s); var k = s.indexOf('|'); return k < 0 ? s : i ? s.slice(k + 1) : s.slice(0, k); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  /* bilingual html: both languages are always there, CSS shows the chosen ones */
  function B(s) {
    s = String(s == null ? '' : s);
    if (s.indexOf('|') < 0) return esc(s);
    return '<span class="zh">' + esc(part(s, 0)) + '</span><span class="en">' + esc(part(s, 1)) + '</span>';
  }
  /* plain text in the chosen language(s), for canvas tags and attributes */
  function tx(s) { if (String(s).indexOf('|') < 0) return String(s); return lang === 'zh' ? part(s, 0) : lang === 'en' ? part(s, 1) : part(s, 0) + ' ' + part(s, 1); }
  function $(q, el) { return (el || document).querySelector(q); }
  function $$(q, el) { return Array.from((el || document).querySelectorAll(q)); }
  var inClaude = /claude|anthropic/i.test(location.hostname) || location.protocol === 'about:';

  /* ---------- language ---------- */
  function setLang(l) {
    lang = l; try { localStorage.setItem('ws360-lang', l); } catch (e) {}
    document.body.dataset.lang = l;
    document.documentElement.lang = l === 'en' ? 'en' : 'zh';
    $$('#langs button').forEach(function (b) { b.classList.toggle('on', b.dataset.l === l); });
  }
  $$('#langs button').forEach(function (b) { b.onclick = function () { setLang(b.dataset.l); route(); }; });

  /* ---------- pieces ---------- */
  /* years before the common era are stored as negative numbers */
  function yr(y) { return y < 0 ? B('前' + -y + '|' + -y + ' BC') : y; }
  function items() { return H.items; }
  function card(it) {
    return '<a class="card" href="#i-' + it.id + '"><span class="pic"><em>' + it.e + '</em><img loading="lazy" alt="" src="' + ((window.THUMBS && window.THUMBS[it.id]) || 'img/' + it.id + '.jpg') + '" onerror="this.remove()"></span><b>' + B(it.n) + '</b></a>';
  }
  function quizBlock(q, n) {
    var order = q[1].map(function (_, i) { return i; });
    order.sort(function () { return Math.random() - 0.5; });
    return '<div class="quiz"><p class="qq"><i>' + n + '</i> ' + B(q[0]) + '</p>' + order.map(function (i) {
      return '<button type="button" data-ok="' + (i === q[2] ? 1 : 0) + '">' + B(q[1][i]) + '</button>';
    }).join('') + '<p class="why" hidden>' + B(q[3]) + '</p></div>';
  }
  function wireQuiz(root, done) {
    var got = 0, answered = 0, total = $$('.quiz', root).length;
    $$('.quiz', root).forEach(function (box) {
      $$('button', box).forEach(function (b) {
        b.onclick = function () {
          if (box.dataset.done) return;
          box.dataset.done = 1; answered++;
          if (b.dataset.ok === '1') got++; else b.classList.add('bad');
          $('button[data-ok="1"]', box).classList.add('good');
          $('.why', box).hidden = false;
          done(got, answered, total);
        };
      });
    });
  }

  /* ---------- pop-up for Wikipedia, photos, videos, maps ---------- */
  var modal = document.getElementById('modal'), mbody = document.getElementById('mbody'), mtitle = document.getElementById('mtitle'), mtabs = document.getElementById('mtabs');
  function closeModal() { modal.hidden = true; mbody.textContent = ''; }
  $('#mclose').onclick = closeModal;
  modal.onclick = function (e) { if (e.target === modal) closeModal(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  function out(url, label) { return '<a class="btn ghost" target="_blank" rel="noopener" href="' + esc(url) + '">' + label + ' ↗</a>'; }
  function openModal(it, tab) {
    modal.hidden = false;
    mtitle.innerHTML = it.e + ' ' + B(it.n);
    var tabs = [['wiki', '📖', '维基|Wiki'], ['photo', '🖼️', '照片|Photos'], ['video', '🎬', '视频|Videos'], ['map', '🗺️', '地图|Map']];
    mtabs.innerHTML = tabs.map(function (t) { return '<button type="button" data-t="' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '">' + t[1] + ' ' + B(t[2]) + '</button>'; }).join('');
    $$('button', mtabs).forEach(function (b) { b.onclick = function () { openModal(it, b.dataset.t); }; });
    mbody.textContent = '';
    var offline = inClaude ? '<p class="note">' + B('这个预览页不能载入外部网站，请用下面的按钮打开。安装版（网页托管后）会在这里直接显示。|This preview page cannot load outside sites, so use the button below. The hosted app shows it right here.') + '</p>' : '';
    if (tab === 'wiki') {
      var codes = lang === 'en' ? ['en', 'zh'] : ['zh', 'en'];
      var show = function (c) {
        var title = it.wiki[c === 'en' ? 0 : 1];
        var url = 'https://' + c + '.m.wikipedia.org/wiki/' + encodeURIComponent(title.replace(/ /g, '_')) + (c === 'zh' ? '?variant=zh-cn' : '');
        mbody.innerHTML = '<div class="row">' + codes.map(function (k) { return '<button type="button" class="chip ' + (k === c ? 'on' : '') + '" data-c="' + k + '">' + (k === 'zh' ? '中文' : 'English') + '</button>'; }).join('') + out(url, B('在浏览器打开|Open in browser')) + '</div>' + offline + (inClaude ? '' : '<iframe title="Wikipedia" src="' + esc(url) + '"></iframe>');
        $$('button[data-c]', mbody).forEach(function (b) { b.onclick = function () { show(b.dataset.c); }; });
      };
      show(codes[0]);
    } else if (tab === 'map') {
      var p = it.place, lat = p[1], lon = p[2];
      var osm = 'https://www.openstreetmap.org/export/embed.html?bbox=' + [lon - 9, lat - 6, lon + 9, lat + 6].join('%2C') + '&layer=mapnik&marker=' + lat + '%2C' + lon;
      mbody.innerHTML = '<p><b>📍 ' + B(p[0]) + '</b> · ' + yr(it.year) + '</p><p>' + B(it.hist) + '</p>' + offline + (inClaude ? '' : '<iframe title="Map" src="' + osm + '"></iframe>') + '<div class="row">' + out('https://www.openstreetmap.org/?mlat=' + lat + '&mlon=' + lon + '#map=8/' + lat + '/' + lon, B('打开大地图|Open full map')) + '</div>';
    } else {
      var video = tab === 'video';
      var search = video ? 'https://www.youtube.com/results?search_query=' + encodeURIComponent(it.wiki[0] + ' rules explained') : 'https://commons.wikimedia.org/w/index.php?search=' + encodeURIComponent(it.media) + '&title=Special%3AMediaSearch&type=image';
      var foot = '<div class="row">' + out(search, video ? B('在 YouTube 搜索规则视频|Search YouTube for how it is played') : B('在 Wikimedia 看更多|More on Wikimedia')) + '</div>';
      if (inClaude) { mbody.innerHTML = offline + foot; return; }
      mbody.innerHTML = '<p class="note">' + B('正在载入…|Loading…') + '</p>' + foot;
      var api = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=' + (video ? 8 : 18) +
        '&gsrsearch=' + encodeURIComponent(it.media + (video ? ' filetype:video' : ' filetype:bitmap')) +
        (video ? '&prop=videoinfo&viprop=url|mime|derivatives&viurlwidth=480' : '&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=480');
      fetch(api).then(function (r) { return r.json(); }).then(function (j) {
        if (modal.hidden || !$('button[data-t="' + tab + '"].on', mtabs)) return;
        var pages = Object.values((j.query && j.query.pages) || {}).sort(function (a, b) { return a.index - b.index; });
        var html = '';
        pages.forEach(function (pg) {
          var name = esc(pg.title.replace(/^File:/, '').replace(/\.\w+$/, ''));
          if (video) {
            var vi = pg.videoinfo && pg.videoinfo[0]; if (!vi) return;
            var src = (vi.derivatives || []).filter(function (d) { return /webm|mp4|quicktime/.test(d.type) && (d.height || 999) <= 480; });
            html += '<figure><video controls playsinline preload="none" poster="' + esc(vi.thumburl || '') + '">' + src.map(function (d) { return '<source src="' + esc(d.src) + '" type=\'' + esc(d.type) + '\'>'; }).join('') + '<source src="' + esc(vi.url) + '"></video><figcaption><a target="_blank" rel="noopener" href="' + esc(vi.descriptionurl) + '">' + name + ' ↗</a></figcaption></figure>';
          } else {
            var ii = pg.imageinfo && pg.imageinfo[0]; if (!ii) return;
            html += '<figure class="ph"><img loading="lazy" src="' + esc(ii.thumburl) + '" alt="' + name + '"><figcaption><a target="_blank" rel="noopener" href="' + esc(ii.descriptionurl) + '">' + name + ' ↗</a></figcaption></figure>';
          }
        });
        mbody.innerHTML = (html ? '<div class="' + (video ? 'vids' : 'grid') + '">' + html + '</div>' : '<p class="note">' + B('没有找到，试试下面的按钮。|Nothing found. Try the button below.') + '</p>') + '<p class="note">' + B('来自 Wikimedia Commons 搜索，未逐一核对。|From a Wikimedia Commons search, not checked one by one.') + '</p>' + foot;
        $$('figure.ph img', mbody).forEach(function (im) { im.onclick = function () { im.parentNode.classList.toggle('big'); }; });
      }).catch(function () { mbody.innerHTML = '<p class="note">' + B('载入失败（需要网络）。|Could not load (needs internet).') + '</p>' + foot; });
    }
  }

  /* ---------- one sport ---------- */
  var VIEWS = [['auto', '自动|Auto'], ['top', '战术|Tactics'], ['eye', '球员|Player'], ['ref', '裁判|Referee'], ['close', '特写|Close-up'], ['xray', 'X光慢镜|X-ray slow']];
  function list_(a) { return '<ul>' + a.map(function (f) { return '<li>' + B(f) + '</li>'; }).join('') + '</ul>'; }
  function sec(title, body, cls) { return '<section' + (cls ? ' class="' + cls + '"' : '') + '><h2>' + title + '</h2>' + body + '</section>'; }
  function itemPage(it) {
    var all = items(), i = all.indexOf(it), prev = all[(i - 1 + all.length) % all.length], next = all[(i + 1) % all.length];
    var c = it.ctrl, fam = famById[it.fam], b = it.body;
    view.innerHTML =
      '<div class="ih"><a href="#list-' + it.fam + '" class="back" aria-label="Back">‹</a><h1>' + it.e + ' ' + B(it.n) + '</h1></div>' +
      '<p class="sub">' + (fam ? fam[1] + ' ' + B(fam[2]) : '') + ' · ' + B(regById[it.region] ? regById[it.region][1] : it.region) + '</p>' +
      '<div id="simbox"><div id="stage">' +
      '<div class="ov tr"><button type="button" id="full" title="Full screen">⛶</button><button type="button" id="sound" title="Sound">🔇</button><button type="button" id="tags" title="Labels" class="on">🏷️</button></div>' +
      '<div class="ov bl"><button type="button" id="zin" title="Zoom in">＋</button><button type="button" id="zout" title="Zoom out">－</button><button type="button" id="rst" title="Reset view">⟲</button></div>' +
      '</div><div id="panel">' +
      '<div class="views" id="modes">' + VIEWS.map(function (m, k) { return '<button type="button" data-m="' + m[0] + '" class="' + (k ? '' : 'on') + '">' + B(m[1]) + '</button>'; }).join('') + '</div>' +
      '<div class="cap" id="cap"></div>' +
      '<div class="ctl"><button type="button" id="pre" title="Previous step">⏮</button><button type="button" id="pp" title="Play or pause" class="big">⏸</button><button type="button" id="nx" title="Next step">⏭</button><button type="button" id="re" title="Replay">↻</button><select id="spd" aria-label="Speed"><option value="0.25">0.25×</option><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></div>' +
      '<div class="steps" id="steps"></div>' +
      '<label class="slider"><span>🎚️ ' + B(c.n) + ' <b id="cval"></b></span><input type="range" id="ctrl" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + c.val + '"></label>' +
      '<div class="reads" id="reads"></div>' +
      '</div></div>' +
      '<div class="row media"><button type="button" class="btn" data-t="wiki">📖 ' + B('维基|Wiki') + '</button><button type="button" class="btn" data-t="photo">🖼️ ' + B('照片|Photos') + '</button><button type="button" class="btn" data-t="video">🎬 ' + B('视频|Videos') + '</button><button type="button" class="btn" data-t="map">🗺️ ' + B('地图|Map') + '</button></div>' +
      sec(B('这是什么|What it is'), '<p>' + B(it.what) + '</p>') +
      sec(B('怎么玩|How to play'), '<ol>' + it.how.map(function (s) { return '<li>' + B(s) + '</li>'; }).join('') + '</ol>') +
      sec(B('主要规则|Main rules'), list_(it.rules)) +
      sec(B('得分|Scoring'), '<p>' + B(it.score) + '</p>') +
      sec(B('常见犯规|Common fouls'), list_(it.fouls)) +
      sec(B('场地与装备|Field & equipment'), '<p><b>' + B('场地|Field') + '</b> ' + B(it.field) + '</p><p><b>' + B('装备|Equipment') + '</b> ' + B(it.equip) + '</p>') +
      sec(B('人数、位置与时长|Players & match length'), '<p>' + B(it.squad) + '</p><p>' + B(it.time) + '</p>') +
      sec(B('历史与起源|History'), '<p><b>' + yr(it.year) + '</b> · ' + B(it.place[0]) + '</p><p>' + B(it.hist) + '</p>') +
      sec(B('著名赛事|Famous competitions'), list_(it.comps)) +
      sec('⚠️ ' + B('安全|Safety'), '<p>' + B(it.safety) + '</p>', 'safe') +
      sec(B('新手建议|Beginner tips'), list_(it.tips)) +
      '<section id="quizzes"><h2>' + B('小测验|Quiz') + ' <span id="score"></span></h2>' + it.quiz.map(function (q, k) { return quizBlock(q, k + 1); }).join('') + '</section>' +
      sec(B('规则来源与核对|Rule source & what was checked'),
        '<p>' + B(b.n) + '</p><div class="row"><a class="btn ghost" target="_blank" rel="noopener" href="' + esc(b.url) + '">' + B('打开官方来源|Open the source') + ' ↗</a></div>' +
        (b.ok ? '<p class="ok">✅ <b>' + B('已对照|Checked') + '</b> ' + B(b.ok) + '</p>' : '') +
        (b.no ? '<p class="warn">❓ <b>' + B('未能确认|Not confirmed') + '</b> ' + B(b.no) + '</p>' : '')) +
      '<div class="row"><a class="btn ghost" href="#compare-' + it.id + '">⚖️ ' + B('和另一项运动比较|Compare with another sport') + '</a></div>' +
      '<div class="pn"><a href="#i-' + prev.id + '">‹ ' + prev.e + ' ' + B(prev.n) + '</a><a href="#i-' + next.id + '">' + B(next.n) + ' ' + next.e + ' ›</a></div>';

    $$('.media .btn', view).forEach(function (bt) { bt.onclick = function () { openModal(it, bt.dataset.t); }; });
    wireQuiz($('#quizzes'), function (got, n, total) { $('#score').textContent = '⭐ ' + got + ' / ' + total; });

    var stage = $('#stage'), box = $('#simbox');
    if (!H.webgl()) { stage.innerHTML = '<p class="note pad">' + B('这台设备无法显示 3D（WebGL 未开启）。文字与测验仍可使用。|This device cannot show 3D (WebGL is off). Text and quiz still work.') + '</p>'; return; }
    var stepBtns = [];
    var hooks = {
      text: tx,
      step: function (k) {
        if (!sim) return;
        var steps = sim.steps(), s = steps[k];
        $('#cap').innerHTML = '<em>' + (k + 1) + '/' + steps.length + '</em><p>' + B(s.c) + '</p>';
        stepBtns.forEach(function (bt, j) { bt.classList.toggle('on', j === k); });
      },
      view: function (m) { $$('#modes button').forEach(function (bt) { bt.classList.toggle('on', bt.dataset.m === m); }); },
      play: function (p) { $('#pp').textContent = p ? '⏸' : '▶'; },
      tick: function (S) {
        stepBtns.forEach(function (bt, j) { bt.firstChild.style.width = j < S.step ? '100%' : j > S.step ? '0' : Math.round(S.f * 100) + '%'; });
        $('#cval').innerHTML = c.names ? B(c.names[Math.round((S.v - c.min) / c.step)]) : esc(c.unit ? S.v + ' ' + c.unit : S.v);
        if (it.out) {
          var html = it.out(S.v, S).map(function (x) { return '<span><small>' + B(x[0]) + '</small><b>' + B(x[1]) + '</b></span>'; }).join('');
          var el = $('#reads'); if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; }
        }
      }
    };
    try { sim = H.Sim(stage, it, hooks); }
    catch (err) { console.error(err); stage.innerHTML = '<p class="note pad">3D error: ' + esc(err.message) + '</p>'; return; }
    H.current = sim;
    $('#steps').innerHTML = sim.steps().map(function (s, k) { return '<button type="button" data-i="' + k + '"><i></i>' + (k + 1) + '</button>'; }).join('');
    stepBtns = $$('#steps button');
    hooks.step(0); hooks.tick(sim.S);
    $$('#modes button').forEach(function (bt) { bt.onclick = function () { sim.view(bt.dataset.m); sim.play(true); }; });
    $('#pp').onclick = function () { sim.play(!sim.st.playing); };
    $('#re').onclick = function () { sim.replay(); };
    $('#pre').onclick = function () { sim.go(sim.S.step - 1); };
    $('#nx').onclick = function () { sim.go(sim.S.step + 1); };
    stepBtns.forEach(function (bt) { bt.onclick = function () { sim.go(+bt.dataset.i); sim.play(true); }; });
    $('#spd').onchange = function () { sim.speed(+this.value); };
    /* the control changes what happens: jump to the step where it matters so the difference is seen */
    $('#ctrl').oninput = function () { var v = +this.value; sim.value(v); var at = it.ctrlStep == null ? 2 : it.ctrlStep; if (sim.S.step !== at) sim.go(at); else sim.value(v); sim.play(true); };
    $('#zin').onclick = function () { sim.zoom(1 / 1.25); };
    $('#zout').onclick = function () { sim.zoom(1.25); };
    $('#rst').onclick = function () { sim.reset(); };
    $('#tags').onclick = function () { var on = !this.classList.contains('on'); this.classList.toggle('on', on); sim.labels(on); };
    var sbtn = $('#sound');
    sbtn.textContent = H.sound.on ? '🔊' : '🔇';
    sbtn.onclick = function () { sbtn.textContent = H.sound.toggle() ? '🔊' : '🔇'; };
    $('#full').onclick = function () {
      var on = !box.classList.contains('fs');
      box.classList.toggle('fs', on); document.body.classList.toggle('has-fs', on);
      $('#full').textContent = on ? '✕' : '⛶';
      try {
        if (on && box.requestFullscreen) box.requestFullscreen().catch(function () {});
        else if (!on && document.fullscreenElement) document.exitFullscreen();
      } catch (e) {}
    };
  }
  document.addEventListener('fullscreenchange', function () {
    var box = document.getElementById('simbox');
    if (!document.fullscreenElement && box && box.classList.contains('fs')) { box.classList.remove('fs'); document.body.classList.remove('has-fs'); var f = document.getElementById('full'); if (f) f.textContent = '⛶'; }
  });

  /* ---------- pages ---------- */
  function home() {
    var all = items(), pick = all.length ? all[Math.floor(Math.random() * all.length)] : null;
    view.innerHTML = '<div class="hero"><h1>' + B('运动 360|World Sports 360') + '</h1><p>' + B(all.length + ' 项来自世界各地的运动：会动的 3D 场地、规则、裁判题和小测验。|' + all.length + ' sports from around the world with moving 3D courts, rules, referee calls and quizzes.') + '</p></div>' +
      '<div class="shortcuts"><a href="#calls">🟨 ' + B('犯规还是好球？|Foul or fair?') + '</a><a href="#compare">⚖️ ' + B('比较两项运动|Compare two sports') + '</a><a href="#time">🗺️ ' + B('时间线与地图|Timeline & map') + '</a><a href="#quiz">🧠 ' + B('大挑战|Big quiz') + '</a></div>' +
      '<h2>' + B('按种类找|By family') + '</h2><div class="rooms">' + FAMS.map(function (r) {
        var n = all.filter(function (i) { return i.fam === r[0]; }).length;
        return n ? '<a href="#list-' + r[0] + '"><span>' + r[1] + '</span><b>' + B(r[2]) + '</b><small>' + n + '</small></a>' : '';
      }).join('') + '</div>' +
      '<h2>' + B('按发源地找|By where it began') + '</h2><div class="chips wrap">' + REGIONS.map(function (r) {
        var n = all.filter(function (i) { return i.region === r[0]; }).length;
        return n ? '<a class="chip" href="#region-' + r[0] + '">' + B(r[1]) + ' · ' + n + '</a>' : '';
      }).join('') + '</div>' +
      (pick ? '<h2>' + B('今天看看|Try one') + '</h2><div class="cards one">' + card(pick) + '</div>' : '') +
      '<div class="row"><a class="btn ghost" href="#about">ℹ️ ' + B('说明与安装|About & install') + '</a><button type="button" class="btn" id="install" hidden>⬇️ ' + B('安装到手机|Install app') + '</button></div>';
    var ib = $('#install');
    if (deferred) { ib.hidden = false; ib.onclick = function () { deferred.prompt(); deferred = null; ib.hidden = true; }; }
  }
  var q = '';
  function listPage(fam, reg) {
    var all = items();
    view.innerHTML = '<h1>' + B('全部运动|All sports') + '</h1><input id="q" type="search" placeholder="🔍 搜索 search: football, 羽毛球…" value="' + esc(q) + '">' +
      '<div class="chips" id="fams"><a class="chip' + (!fam ? ' on' : '') + '" href="#list">' + B('全部种类|All families') + '</a>' + FAMS.map(function (r) {
        return all.some(function (i) { return i.fam === r[0]; }) ? '<a class="chip' + (fam === r[0] ? ' on' : '') + '" href="#list-' + r[0] + '">' + r[1] + ' ' + B(r[2]) + '</a>' : '';
      }).join('') + '</div><div class="chips" id="regs"><a class="chip' + (!reg ? ' on' : '') + '" href="#list">' + B('全部地区|All regions') + '</a>' + REGIONS.map(function (r) {
        return all.some(function (i) { return i.region === r[0]; }) ? '<a class="chip' + (reg === r[0] ? ' on' : '') + '" href="#region-' + r[0] + '">' + B(r[1]) + '</a>' : '';
      }).join('') + '</div><p class="note" id="count"></p><div id="cards"></div>';
    function fill() {
      var s = q.trim().toLowerCase();
      var list = all.filter(function (i) { return (s || ((!fam || i.fam === fam) && (!reg || i.region === reg))) && (!s || (i.n + ' ' + i.id + ' ' + i.wiki.join(' ') + ' ' + i.what).toLowerCase().indexOf(s) >= 0); });
      if (s) list.sort(function (a, b) { return (b.n.toLowerCase().indexOf(s) >= 0) - (a.n.toLowerCase().indexOf(s) >= 0); });
      /* grouped by family, then by region */
      var html = '';
      FAMS.forEach(function (f) {
        var g = list.filter(function (i) { return i.fam === f[0]; });
        if (!g.length) return;
        g.sort(function (a, b) { return REGIONS.findIndex(function (r) { return r[0] === a.region; }) - REGIONS.findIndex(function (r) { return r[0] === b.region; }); });
        html += '<h2 class="grp">' + f[1] + ' ' + B(f[2]) + '</h2><div class="cards">' + g.map(card).join('') + '</div>';
      });
      $('#cards').innerHTML = html;
      $('#count').textContent = list.length + ' / ' + all.length;
    }
    $('#q').oninput = function () { q = this.value; fill(); };
    fill();
    $$('.chips .on').forEach(function (on) { on.parentNode.scrollLeft = on.offsetLeft - 60; });
  }
  function comparePage(a, b) {
    var all = items();
    var A = H.byId[a] || H.byId.badminton || all[0], Bb = H.byId[b] || H.byId.tennis || all.filter(function (i) { return i !== A; })[0] || A;
    function opts(sel) { return FAMS.map(function (f) { var g = all.filter(function (i) { return i.fam === f[0]; }); return g.length ? '<optgroup label="' + esc(tx(f[2])) + '">' + g.map(function (i) { return '<option value="' + i.id + '"' + (i === sel ? ' selected' : '') + '>' + i.e + ' ' + esc(tx(i.n)) + '</option>'; }).join('') + '</optgroup>' : ''; }).join(''); }
    function cell(it, k) {
      var c = it.cmp || {};
      if (k === 'side') return c.side == null ? '—' : '' + c.side;
      if (k === 'size') return c.len ? c.len + ' × ' + c.wid + ' m' : '—';
      if (k === 'oly') return B(c.olympic ? '是|Yes' : '否|No');
      if (k === 'year') return yr(it.year) + ' · ' + B(it.place[0]);
      return B(it[k]);
    }
    var rows = [['side', '每边人数|Players a side'], ['size', '场地（长×宽）|Field (length × width)'], ['time', '比赛时长|Match length'], ['score', '得分方式|Scoring'], ['equip', '装备|Equipment'], ['year', '起源|Began'], ['safety', '安全|Safety'], ['oly', '奥运项目（夏季或冬季）|Olympic sport (summer or winter)']];
    var la = A.cmp && A.cmp.len, lb = Bb.cmp && Bb.cmp.len, bar = '';
    if (la && lb) { var mx = Math.max(la, lb, A.cmp.wid, Bb.cmp.wid); bar = '<section><h2>' + B('场地大小比一比|Field size side by side') + '</h2><div class="sizes">' + [A, Bb].map(function (i, k) { return '<figure><div class="pitch p' + k + '" style="width:' + Math.max(3, i.cmp.wid / mx * 100) + '%;height:' + Math.max(3, i.cmp.len / mx * 220) + 'px"></div><figcaption>' + i.e + ' ' + i.cmp.len + ' × ' + i.cmp.wid + ' m</figcaption></figure>'; }).join('') + '</div><p class="note">' + B('两块按同一比例画。|Both drawn to the same scale.') + '</p></section>'; }
    view.innerHTML = '<h1>' + B('比较两项运动|Compare two sports') + '</h1><div class="pick"><select id="ca">' + opts(A) + '</select><select id="cb">' + opts(Bb) + '</select></div>' + bar +
      '<div class="cmp"><div class="cr ch"><a href="#i-' + A.id + '">' + A.e + ' ' + B(A.n) + ' ›</a><a href="#i-' + Bb.id + '">' + Bb.e + ' ' + B(Bb.n) + ' ›</a></div>' + rows.map(function (r) { return '<h3>' + B(r[1]) + '</h3><div class="cr"><div>' + cell(A, r[0]) + '</div><div>' + cell(Bb, r[0]) + '</div></div>'; }).join('') + '</div>';
    var go = function () { location.hash = '#compare-' + $('#ca').value + '~' + $('#cb').value; };
    $('#ca').onchange = go; $('#cb').onchange = go;
  }
  function callsPage() {
    var pool = [];
    items().forEach(function (it) { (it.calls || []).forEach(function (c) { pool.push([it, c]); }); });
    pool.sort(function () { return Math.random() - 0.5; });
    var round = pool.slice(0, 10), k = 0, got = 0;
    var best = 0; try { best = +localStorage.getItem('ws360-calls') || 0; } catch (e) {}
    function show() {
      if (k >= round.length) {
        if (got > best) { try { localStorage.setItem('ws360-calls', got); } catch (e) {} }
        view.innerHTML = '<h1>' + B('裁判成绩|Your score') + '</h1><p class="big">⭐ ' + got + ' / ' + round.length + '</p><div class="row"><button type="button" class="btn" id="again">↻ ' + B('再来一局|Play again') + '</button></div>';
        $('#again').onclick = callsPage; return;
      }
      var it = round[k][0], c = round[k][1];
      view.innerHTML = '<h1>' + B('犯规还是好球？|Foul or fair?') + '</h1><p class="note">' + (k + 1) + ' / ' + round.length + ' · ⭐ ' + got + ' · ' + B('最高分|Best') + ' ' + best + '</p>' +
        '<div class="call"><a href="#i-' + it.id + '">' + it.e + ' ' + B(it.n) + ' ›</a><p>' + B(c[0]) + '</p><div class="two"><button type="button" data-f="1">🚩 ' + B('犯规|Foul') + '</button><button type="button" data-f="0">👍 ' + B('好球|Fair') + '</button></div><p class="why" id="why" hidden></p><button type="button" class="btn" id="nextc" hidden>' + B('下一题|Next') + ' ›</button></div>';
      var done = false;
      $$('.two button', view).forEach(function (bt) {
        bt.onclick = function () {
          if (done) return; done = true;
          var right = (bt.dataset.f === '1') === !!c[1];
          if (right) got++;
          bt.classList.add(right ? 'good' : 'bad');
          $('#why').innerHTML = (right ? '✅ ' : '❌ ') + B((c[1] ? '犯规。|Foul. ' : '好球。|Fair. ')) + ' ' + B(c[2]);
          $('#why').hidden = false; $('#nextc').hidden = false;
        };
      });
      $('#nextc').onclick = function () { k++; show(); window.scrollTo(0, 0); };
    }
    show();
  }
  function timePage() {
    var all = items().filter(function (i) { return i.year; }).sort(function (a, b) { return a.year - b.year; });
    view.innerHTML = '<h1>' + B('起源时间线与地图|Origins timeline & map') + '</h1><p class="note">' + B('点地图上的圆点看哪些运动从那里开始。古老运动的年份和地点只是大约的说法。|Tap a dot to see which sports began there. Years and places for old games are approximate.') + '</p><canvas id="map" width="1000" height="500"></canvas><div id="picked"></div><ol class="line" id="line"></ol>';
    var cv = $('#map'), g = cv.getContext('2d');
    var X = function (lon) { return (lon + 180) / 360 * 1000; }, Y = function (lat) { return (84 - lat) / 144 * 500; };
    g.fillStyle = '#d9ecfb'; g.fillRect(0, 0, 1000, 500);
    g.fillStyle = '#c6dfae'; g.strokeStyle = '#8fb877'; g.lineWidth = 1;
    (window.LAND || []).forEach(function (r) { g.beginPath(); r.forEach(function (p, k) { if (k) g.lineTo(X(p[0]), Y(p[1])); else g.moveTo(X(p[0]), Y(p[1])); }); g.closePath(); g.fill(); g.stroke(); });
    all.forEach(function (i) { g.beginPath(); g.arc(X(i.place[2]), Y(i.place[1]), 6, 0, 7); g.fillStyle = '#e8590c'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); });
    var rows = function (list) {
      return list.map(function (i) { return '<li><span class="yr">' + yr(i.year) + '</span><a href="#i-' + i.id + '">' + i.e + ' ' + B(i.n) + '<small>📍 ' + B(i.place[0]) + '</small></a></li>'; }).join('');
    };
    $('#line').innerHTML = rows(all);
    cv.onclick = function (e) {
      var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 1000, y = (e.clientY - r.top) / r.height * 500;
      var near = all.filter(function (i) { return Math.hypot(X(i.place[2]) - x, Y(i.place[1]) - y) < 22; });
      $('#picked').innerHTML = near.length ? '<ol class="line picked">' + rows(near) + '</ol>' : '';
    };
  }
  function quizPage() {
    var pool = [];
    items().forEach(function (it) { it.quiz.forEach(function (qq) { pool.push([it, qq]); }); });
    pool.sort(function () { return Math.random() - 0.5; });
    var ten = pool.slice(0, 10);
    var best = 0; try { best = +localStorage.getItem('ws360-best') || 0; } catch (e) {}
    view.innerHTML = '<h1>' + B('运动大挑战|Big quiz') + '</h1><p><b id="score">⭐ 0 / 10</b> <span class="note">' + B('最高分|Best') + ': ' + best + '</span></p><div id="quizzes">' + ten.map(function (p, k) {
      return '<div class="qi"><a href="#i-' + p[0].id + '">' + p[0].e + ' ' + B(p[0].n) + ' ›</a>' + quizBlock(p[1], k + 1) + '</div>';
    }).join('') + '</div><div class="row"><button type="button" class="btn" id="again">↻ ' + B('换一组题目|New questions') + '</button></div>';
    wireQuiz($('#quizzes'), function (got, n, total) {
      $('#score').textContent = '⭐ ' + got + ' / ' + total;
      if (got > best) { try { localStorage.setItem('ws360-best', got); } catch (e) {} }
    });
    $('#again').onclick = function () { quizPage(); window.scrollTo(0, 0); };
  }
  function aboutPage() {
    view.innerHTML = '<h1>' + B('关于|About') + '</h1>' +
      sec(B('哪些只是示意|What is only an illustration'), '<ul><li>' + B('所有 3D 人物、场地周围和器材都是代码画出的简化模型；场地线按常见比赛尺寸画，观众席、灯光和颜色只是装饰。|All 3D players, surroundings and equipment are simplified models made in code. Court lines follow common competition sizes; stands, lighting and colours are decoration.') + '</li><li>' + B('动作、球路、速度和比分是编排好的示范，不是物理计算，也不是真实比赛。慢镜里的箭头和路线是为了看清楚。|Movements, ball paths, speeds and scores are choreographed examples, not physics or a real match. Arrows and paths in slow motion are drawn to help you see.') + '</li><li>' + B('声音由浏览器合成。没有使用任何真实运动员的脸、队徽或品牌标志。|Sounds are made by the browser. No real athletes’ faces, team badges or brand logos are used.') + '</li></ul>') +
      sec(B('哪些内容没有核对|What was not checked'), '<ul><li>' + B('每项运动页面底部写明哪些规则对照过官方来源、哪些没有。历史、年份、地点、赛事、安全和技巧来自一般知识，没有逐条核对。|Each sport page says which rules were checked against its source and which were not. History, years, places, competitions, safety and tips are from general knowledge and were not checked one by one.') + '</li><li>' + B('维基、照片、视频和地图来自外部网站，需要网络，内容没有逐一看过。|Wikipedia, photos, videos and maps come from outside sites, need internet, and were not reviewed one by one.') + '</li><li>' + B('只在电脑上的手机大小浏览器里测试过，没有在真手机上试过。|Tested only in a phone-sized browser on a computer, not on a real phone.') + '</li></ul>') +
      sec(B('装到手机|Install on your phone'), '<ul><li>Android (Chrome): ⋮ → ' + B('添加到主屏幕|Add to Home screen') + '</li><li>iPhone (Safari): ' + B('分享 → 添加到主屏幕|Share → Add to Home Screen') + '</li></ul>');
  }
  /* ---------- router ---------- */
  var scroll = {}, prevHash = '';
  function route() {
    if (sim) { sim.stop(); sim = null; H.current = null; }
    closeModal(); document.body.classList.remove('has-fs');
    scroll[prevHash] = window.scrollY;
    var h = location.hash.slice(1) || 'home';
    var tab = 'home';
    if (h.indexOf('i-') === 0 && H.byId[h.slice(2)]) { itemPage(H.byId[h.slice(2)]); tab = 'list'; }
    else if (h === 'list' || h.indexOf('list-') === 0) { listPage(h.slice(5), ''); tab = 'list'; }
    else if (h.indexOf('region-') === 0) { listPage('', h.slice(7)); tab = 'list'; }
    else if (h === 'compare' || h.indexOf('compare-') === 0) { var p = h.slice(8).split('~'); comparePage(p[0], p[1]); tab = 'compare'; }
    else if (h === 'calls') { callsPage(); tab = 'calls'; }
    else if (h === 'time') { timePage(); tab = 'time'; }
    else if (h === 'quiz') quizPage();
    else if (h === 'about') aboutPage();
    else home();
    $$('a', nav).forEach(function (a) { a.classList.toggle('on', a.dataset.t === tab); });
    window.scrollTo(0, /^(list|region)/.test(h) ? scroll[h] || 0 : 0);
    prevHash = h;
  }
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; if (!location.hash || location.hash === '#home') route(); });
  window.addEventListener('hashchange', route);
  setLang(lang);
  route();
})();
