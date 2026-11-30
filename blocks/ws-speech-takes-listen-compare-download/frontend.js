// ── EsaSim block ──────────────────────────────────────────────────────
// Speech takes · listen, compare, download (ws-speech-takes-listen-compare-download) · version 2 · view, JavaScript: function render(ctx)
// One row per spoken take with its versions (original and each effect preset) as chips: A/B switch keeping the position, waveform seek, MP3/WAV downloads, details
// Workspace: Gianluca De Novi's workspace · Author: Gianluca De Novi
// Saved: 2026-11-30
//
// Inputs   ctx.input("id") gives { files, stream }; ctx.rows("id"), ctx.json("id"), ctx.text("id")
//   speech      Files (wav)               Speech · several
//   speech_mp3  Files (mp3)               Speech MP3 · several · optional
//   takes       Table (csv)               Takes table · several · optional
//   filtered    Files (wav)               Filtered · several · optional
//   filtered_mp3 Files (mp3)               Filtered MP3 · several · optional
//   filters     Table (csv)               Filters table · several · optional
//   manifest    Files (json)              Manifest · several · optional
// Settings ctx.params.key
//   volume      number    Volume = 80
// EsaSim rewrites these lines from the block's definition each time it is saved: change the definition, not them.
// ── end of EsaSim block header ────────────────────────────────────────

/* Speech takes as one list: a row per spoken take (voice and seed), with its versions as chips (the original and every
 * effect preset). Switching version while it plays keeps the position, for an A/B comparison. Waveform with a moving
 * playback cursor (click or drag to seek), WAV / MP3 downloads of the version shown, details with the effect chain.
 * While a take plays its levels go to the other views (peer topic ttm-level) for the Studio's rings.
 * Only ASCII in this file: special characters are HTML entities or String.fromCharCode. */
function render(ctx) {
  var el = ctx.el, p = ctx.params;
  var U = function (n) { return String.fromCharCode(n); }, DOT = U(183), ELL = U(8230);
  var PLAY = '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    PAUSE = '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>',
    DL = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    INFO = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r=".6" fill="currentColor"/></svg>';
  var TRASH = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
  var FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  el.innerHTML = '<style>'
    + '.sk{position:relative;display:flex;flex-direction:column;height:100%;min-height:0;font:13px/1.4 ' + FONT + ';color:#1d1640;background:#fbf9ff;border-radius:14px;overflow:hidden}.sk *{box-sizing:border-box}'
    + '.sk-head{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 14px;color:#fff;'
    + 'background:radial-gradient(60% 160% at 100% 50%,#ffd08a 0%,rgba(255,208,138,0) 70%),radial-gradient(50% 160% at 55% 100%,#ff86c8 0%,rgba(255,134,200,0) 70%),linear-gradient(90deg,#5b5cf0 0%,#8a7cf0 45%,#e9a2c8 80%,#ffd08a 100%)}'
    + '.sk-title{font-weight:800;font-size:15px;text-shadow:0 1px 8px rgba(40,20,110,.25)}.sk-sum{font-size:12px;opacity:.95;margin-right:auto;text-shadow:0 1px 8px rgba(40,20,110,.25)}'
    + '.sk-hb{border:1px solid rgba(255,255,255,.7);background:rgba(255,255,255,.22);color:#fff;border-radius:999px;padding:5px 12px;font:600 12px ' + FONT + ';cursor:pointer;display:inline-flex;gap:5px;align-items:center;text-shadow:0 1px 6px rgba(40,20,110,.25)}'
    + '.sk-hb:hover{background:rgba(255,255,255,.36)}.sk-hb:disabled{opacity:.45;cursor:default}'
    + '.sk-text{padding:10px 16px;font-size:13.5px;color:#3d2a78;background:#f4f0fd;border-bottom:1px solid #ece4f8;white-space:pre-wrap;display:none}'
    + '.sk-list{flex:1;overflow:auto;padding:8px 10px;display:flex;flex-direction:column;gap:6px}'
    + '.sk-row{display:grid;grid-template-columns:44px minmax(130px,190px) 1fr auto auto 30px 30px;gap:12px;align-items:center;padding:9px 12px;border-radius:12px;background:#fff;border:1px solid #ece4f8;box-shadow:0 1px 3px rgba(60,20,110,.06);outline:none}'
    + '.sk-row:focus-visible,.sk-row.cur{border-color:#a98be6;box-shadow:0 4px 16px rgba(91,92,240,.14)}'
    + '.sk-play{width:40px;height:40px;border-radius:50%;border:0;color:#fff;cursor:pointer;display:grid;place-items:center;padding:0;background:linear-gradient(135deg,#5b5cf0,#ff7ab8);box-shadow:0 3px 10px rgba(91,92,240,.3)}'
    + '.sk-play:disabled{opacity:.35;cursor:default;box-shadow:none}.sk-play.busy{position:relative;opacity:.75;cursor:progress}.sk-play.busy svg{opacity:0}'
    + '.sk-play.busy::after{content:"";position:absolute;inset:11px;border-radius:50%;border:2.5px solid rgba(255,255,255,.35);border-top-color:#fff;animation:skspin .8s linear infinite}@keyframes skspin{to{transform:rotate(360deg)}}'
    + '.sk-info{min-width:0}.sk-info b{display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sk-info span{display:block;font-size:11.5px;color:#6a5a8c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.sk-main{min-width:0;display:flex;flex-direction:column;gap:6px}'
    + '.sk-vers{display:flex;flex-wrap:wrap;gap:5px}.sk-vers button{border:1px solid #e4dcf5;background:#fff;color:#4d3f70;border-radius:999px;padding:2px 10px;font:600 11.5px ' + FONT + ';cursor:pointer}'
    + '.sk-vers button:hover{border-color:#a98be6}.sk-vers button.on{background:linear-gradient(135deg,#5b5cf0,#ff7ab8);border-color:transparent;color:#fff}'
    + '.sk-wave{position:relative;height:44px;min-width:120px;cursor:pointer;border-radius:8px;background:#f6f1fd;overflow:hidden}.sk-wave canvas{position:absolute;inset:0;width:100%;height:100%}'
    + '.sk-wave .wait{position:absolute;inset:0;display:grid;place-items:center;font-size:11px;color:#8a7bab}'
    + '.sk-wave .tip{position:absolute;top:2px;transform:translateX(-50%);font-size:10.5px;padding:1px 5px;border-radius:5px;background:#2a1b5c;color:#fff;pointer-events:none;display:none;white-space:nowrap}'
    + '.sk-time{font-size:11.5px;color:#4d3f70;font-variant-numeric:tabular-nums;white-space:nowrap}'
    + '.sk-dl{display:flex;gap:5px}.sk-dl button{display:inline-flex;align-items:center;gap:4px;border:1px solid #d9cdea;background:#fff;color:#3a24b8;border-radius:8px;padding:6px 9px;font:700 11.5px ' + FONT + ';cursor:pointer}'
    + '.sk-dl button:hover{background:#f3edfd}.sk-dl button:disabled{opacity:.35;cursor:default}'
    + '.sk-ic{width:30px;height:30px;border:0;border-radius:8px;background:transparent;color:#9b8cc0;cursor:pointer;display:grid;place-items:center;padding:0}.sk-ic:hover,.sk-ic.on{background:#f1eaf9;color:#3a24b8}.sk-ic.del:hover{background:#ffe8ec;color:#d0304f}'
    + '.sk-undo{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);display:none;align-items:center;gap:12px;padding:8px 8px 8px 16px;border-radius:999px;background:#2a1b5c;color:#fff;font-size:12.5px;box-shadow:0 8px 24px rgba(40,20,110,.3);z-index:3;white-space:nowrap}'
    + '.sk-undo.on{display:flex}.sk-undo button{border:0;border-radius:999px;padding:4px 12px;font:700 12px ' + FONT + ';cursor:pointer;background:#fff;color:#2a1b5c}'
    + '.sk-det{grid-column:1/-1;display:none;border-top:1px dashed #e4d9f5;padding:10px 4px 4px;font-size:12px}.sk-row.open .sk-det{display:block}'
    + '.sk-det dl{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:6px 14px;margin:0 0 8px}'
    + '.sk-det dt{font-size:10.5px;text-transform:uppercase;letter-spacing:.05em;color:#8a7bab;font-weight:700}.sk-det dd{margin:0;word-break:break-word}'
    + '.sk-det .ch{font-size:11.5px;color:#4d3f70;padding:3px 0}.sk-det .ch b{color:#24184d}'
    + '.sk-empty{padding:40px 20px;text-align:center;color:#6a5a8c}'
    + '@media (max-width:700px){.sk-row{grid-template-columns:44px 1fr auto 30px 30px}.sk-main{grid-column:1/-1;order:5}.sk-dl{grid-column:1/-1;order:6;justify-content:flex-end}}'
    + '.sk.dk{background:var(--bg,var(--panel,#15161c));color:var(--ink,#e7e5ef)}'
    + '.sk.dk .sk-head{background:radial-gradient(60% 160% at 100% 50%,#8a5a2e 0%,rgba(138,90,46,0) 70%),radial-gradient(50% 160% at 55% 100%,#8a2f64 0%,rgba(138,47,100,0) 70%),linear-gradient(90deg,#2c2b8a 0%,#45388a 45%,#6a3a66 80%,#7a5a36 100%)}'
    + '.sk.dk .sk-text{background:var(--panel-2,#252632);color:var(--ink,#e7e5ef);border-bottom-color:var(--line,#2e2f3a)}'
    + '.sk.dk .sk-row{background:var(--panel,#1d1e26);border-color:var(--line,#2e2f3a);box-shadow:none}.sk.dk .sk-row.cur{border-color:#7d7ef5}'
    + '.sk.dk .sk-info span,.sk.dk .sk-wave .wait,.sk.dk .sk-empty,.sk.dk .sk-det dt{color:var(--ink-3,#8d8a9e)}.sk.dk .sk-time,.sk.dk .sk-det .ch{color:var(--ink-2,#b9b6c8)}.sk.dk .sk-det .ch b{color:var(--ink,#e7e5ef)}'
    + '.sk.dk .sk-wave{background:var(--panel-2,#252632)}.sk.dk .sk-vers button,.sk.dk .sk-dl button{background:var(--panel-2,#252632);border-color:var(--line,#2e2f3a);color:#c4b3ff}'
    + '.sk.dk .sk-vers button.on{background:linear-gradient(135deg,#5b5cf0,#ff7ab8);color:#fff;border-color:transparent}.sk.dk .sk-ic{color:var(--ink-3,#8d8a9e)}.sk.dk .sk-ic:hover,.sk.dk .sk-ic.on{background:var(--panel-2,#252632);color:#c4b3ff}'
    + '.sk.dk .sk-det{border-top-color:var(--line,#2e2f3a)}.sk.dk .sk-ic.del:hover{background:rgba(208,48,79,.2);color:#ff8fa3}.sk.dk .sk-undo{background:#5b5cf0}'
    + '</style><div class="sk"><div class="sk-head"><span class="sk-title">Your takes</span><span class="sk-sum"></span>'
    + '<button class="sk-hb sk-zip" type="button" title="Every take and version (WAV and MP3), as one zip">' + DL + 'All</button></div>'
    + '<div class="sk-text"></div><div class="sk-list"></div><div class="sk-undo"><span></span><button type="button">Undo</button></div></div>';
  var $ = function (s) { return el.querySelector(s); };
  var list = $('.sk-list'), root = $('.sk'), dark = false;
  var takes = {}, order = [], playing = null, actx = null, raf = 0, an = null, fbuf = null, meterT = 0, lastKey = '';
  var hidden = (ctx.state && ctx.state.hidden) || {}, undoT = 0;   // deleted takes, "run|stem" -> 1, kept with the view
  function hkey(t) { return lastKey + '|' + t.key; }
  function shown() { return order.filter(function (t) { return !hidden[hkey(t)]; }); }
  function keepHidden() { var k = {}; Object.keys(hidden).forEach(function (x) { if (x.indexOf(lastKey + '|') === 0) k[x] = 1; }); hidden = k; if (ctx.saveState) ctx.saveState({ hidden: hidden }, true); }

  // ---------------------------------------------------------------- data in
  function stem(n) { return String(n || '').split('/').pop().replace(/\.[^.]+$/, ''); }
  var ACC = { a: 'American', b: 'British', i: 'Italian', f: 'French', e: 'Spanish', p: 'Portuguese', h: 'Hindi' };
  function voiceName(v) {
    v = String(v || '');
    var m = /^([abifeph])([fm])_(.+)$/.exec(v);
    if (m) return m[3].charAt(0).toUpperCase() + m[3].slice(1) + ' (' + ACC[m[1]] + ' ' + (m[2] === 'f' ? 'female' : 'male') + ')';
    m = /^v2\/([a-z]+)_speaker_(\d+)$/.exec(v);
    if (m) return ({ en: 'English', it: 'Italian', fr: 'French', de: 'German', es: 'Spanish' }[m[1]] || m[1]) + ' speaker ' + m[2];
    return v || 'Voice';
  }
  var csv = {}, textShown = null;               // tables read once per file: file id -> rows
  function rowsOf(port) {
    var out = [];
    ((ctx.input(port) || {}).files || []).forEach(function (f) {
      if (!/\.csv$/i.test(f.name)) return;
      var k = f.id || f.name;
      if (csv[k]) { out = out.concat(csv[k]); return; }
      if (csv[k] === undefined) { csv[k] = null; ctx.files.text(f).then(function (t) { csv[k] = ctx.parseCsv(t); load(); }, function () { csv[k] = []; }); }
    });
    return out;
  }
  function manifest() {
    var f = ((ctx.input('manifest') || {}).files || []).filter(function (x) { return /\.json$/i.test(x.name); })[0];
    if (!f || textShown === (f.id || f.name)) return;
    textShown = f.id || f.name;
    ctx.files.text(f).then(function (t) {
      var j = null; try { j = JSON.parse(t); } catch (e) {}
      var box = $('.sk-text');
      if (j && j.text) { box.style.display = 'block'; box.textContent = U(8220) + j.text + U(8221) + (j.model ? '   ' + DOT + ' ' + j.model : ''); } else box.style.display = 'none';
    }, function () {});
  }
  function files(port, re) { return ((ctx.input(port) || {}).files || []).filter(function (f) { return re.test(f.name); }); }
  function take(st0) {
    if (!takes[st0]) { takes[st0] = { key: st0, seq: order.length, vers: [{ id: 'orig', label: 'Original', wav: null, mp3: null }], sel: null, meta: {} }; order.push(takes[st0]); }
    return takes[st0];
  }
  function ver(t, id, label) {
    var v = t.vers.filter(function (x) { return x.id === id; })[0];
    if (!v) { v = { id: id, label: label, wav: null, mp3: null }; t.vers.push(v); }
    if (label) v.label = label;
    return v;
  }
  function load() {
    theme();
    var key = String((ctx.run && ctx.run.id) || '');
    if (key !== lastKey) {                  // another run: start from its takes
      lastKey = key; stopAll();
      takes = {}; order = []; textShown = null; $('.sk-text').style.display = 'none';
    }
    files('speech', /\.wav$/i).forEach(function (f) { var t = take(stem(f.name)); var v = t.vers[0]; if (!v.wav || v.wav.id !== f.id) { v.wav = f; v.src = null; v.peaks = null; } });
    files('speech_mp3', /\.mp3$/i).forEach(function (f) { var t = takes[stem(f.name)]; if (t) t.vers[0].mp3 = f; });
    rowsOf('takes').forEach(function (r) { var t = r.file && takes[stem(r.file)]; if (t) t.meta = r; });
    var chain = {}; rowsOf('filters').forEach(function (r) { if (r.file) chain[stem(r.file)] = r; });
    var orig = Object.keys(takes).sort(function (a, b) { return b.length - a.length; });
    function owner(s) { for (var i = 0; i < orig.length; i++) if (s === orig[i] || s.indexOf(orig[i] + '_fx-') === 0) return takes[orig[i]]; return null; }
    files('filtered', /\.wav$/i).forEach(function (f) {
      var s = stem(f.name), t = owner(s); if (!t) return;
      var c = chain[s] || {}, label = c.preset || (s.split('_fx-')[1] || 'Processed').replace(/-/g, ' ');
      var v = ver(t, 'fx:' + s, label); if (!v.wav || v.wav.id !== f.id) { v.wav = f; v.src = null; v.peaks = null; }
      v.chain = c.chain || '';
      if (!t.sel) t.sel = v.id;
    });
    files('filtered_mp3', /\.mp3$/i).forEach(function (f) { var s = stem(f.name), t = owner(s); if (t) { var v = t.vers.filter(function (x) { return x.id === 'fx:' + s; })[0]; if (v) v.mp3 = f; } });
    order.forEach(function (t) { if (!t.sel) t.sel = 'orig'; });
    manifest();
    layout();
  }

  // ---------------------------------------------------------------- rows
  function fmt(s) { s = Math.max(0, s || 0); var m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(1); }
  function cur(t) { return t.vers.filter(function (v) { return v.id === t.sel; })[0] || t.vers[0]; }
  function row(t) {
    if (t.el) return t.el;
    var r = document.createElement('div'); r.className = 'sk-row'; r.tabIndex = 0;
    r.innerHTML = '<button class="sk-play" type="button" title="Play">' + PLAY + '</button>'
      + '<div class="sk-info"><b></b><span></span></div>'
      + '<div class="sk-main"><div class="sk-vers"></div><div class="sk-wave"><canvas></canvas><div class="wait">loading the audio' + ELL + '</div><div class="tip"></div></div></div>'
      + '<span class="sk-time">0:00.0</span>'
      + '<div class="sk-dl"><button type="button" data-d="mp3" title="Download the MP3 of this version">' + DL + 'MP3</button><button type="button" data-d="wav" title="Download the WAV of this version">' + DL + 'WAV</button></div>'
      + '<button class="sk-ic" type="button" title="Details and effect chain">' + INFO + '</button><button class="sk-ic del" type="button" title="Delete this take (Del)">' + TRASH + '</button><div class="sk-det"></div>';
    var audio = new Audio(); audio.preload = 'none'; audio.volume = (p.volume == null ? 80 : +p.volume) / 100; t.audio = audio;
    var pb = r.querySelector('.sk-play'), wave = r.querySelector('.sk-wave'), tip = r.querySelector('.tip');
    pb.onclick = function () { toggle(t); };
    audio.addEventListener('timeupdate', function () { time(t); if (audio.paused) draw(t); });
    audio.addEventListener('play', function () { pb.innerHTML = PAUSE; r.classList.add('cur'); tick(); meter(t); });
    audio.addEventListener('pause', function () { pb.innerHTML = PLAY; draw(t); });
    audio.addEventListener('ended', function () { pb.innerHTML = PLAY; audio.currentTime = 0; draw(t); time(t); });
    audio.addEventListener('loadedmetadata', function () { time(t); });
    function frac(e) { var b = wave.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)); }
    var dragging = false;
    wave.addEventListener('pointerdown', function (e) { dragging = true; try { wave.setPointerCapture(e.pointerId); } catch (x) {} t.hover = frac(e); draw(t); });
    wave.addEventListener('pointermove', function (e) { var f = frac(e), d = audio.duration || 0; t.hover = f; tip.style.display = d ? 'block' : 'none'; tip.style.left = (f * 100) + '%'; tip.textContent = fmt(f * d); if (audio.paused) draw(t); });
    wave.addEventListener('pointerleave', function () { tip.style.display = 'none'; t.hover = null; if (audio.paused) draw(t); });
    wave.addEventListener('pointerup', function (e) {
      if (!dragging) return; dragging = false; var f = frac(e);
      ready(t).then(function () { var go = function () { audio.currentTime = f * (audio.duration || 0); draw(t); time(t); if (audio.paused) toggle(t); }; if (audio.readyState >= 1) go(); else audio.addEventListener('loadedmetadata', go, { once: true }); });
    });
    r.querySelector('[data-d="wav"]').onclick = function () { download(t, 'wav', this); };
    r.querySelector('[data-d="mp3"]').onclick = function () { download(t, 'mp3', this); };
    r.querySelector('.sk-ic').onclick = function () { var on = r.classList.toggle('open'); this.classList.toggle('on', on); if (on) details(t); };
    r.querySelector('.sk-ic.del').onclick = function () { remove(t); };
    r.addEventListener('keydown', function (e) {
      if (e.target !== r) return;
      if (e.key === ' ') { toggle(t); e.preventDefault(); }
      else if (e.key === 'Delete' || e.key === 'Backspace') { remove(t); e.preventDefault(); }
      else if (e.key >= '1' && e.key <= '9') { var v = t.vers[+e.key - 1]; if (v) choose(t, v.id); e.preventDefault(); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { if (audio.duration) { audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + (e.key === 'ArrowRight' ? 2 : -2))); draw(t); } e.preventDefault(); }
    });
    t.el = r; return r;
  }
  function paint(t) {
    var r = row(t), m = t.meta || {};
    r.querySelector('.sk-info b').textContent = voiceName(m.voice) + (m.voice ? '' : ' ' + (t.seq + 1));
    r.querySelector('.sk-info span').textContent = ['Take ' + (m.take || t.seq + 1), m.seed !== undefined && m.seed !== '' ? 'seed ' + m.seed : '', m.model || ''].filter(Boolean).join(' ' + DOT + ' ');
    var vs = r.querySelector('.sk-vers'); vs.innerHTML = '';
    t.vers.forEach(function (v, i) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = v.label; b.className = v.id === t.sel ? 'on' : '';
      b.title = (i < 9 ? 'Key ' + (i + 1) + ': ' : '') + (v.chain || (v.id === 'orig' ? 'The voice as the model made it' : v.label));
      b.onclick = function () { choose(t, v.id); }; vs.appendChild(b);
    });
    var c = cur(t);
    r.querySelector('[data-d="wav"]').disabled = !c.wav; r.querySelector('[data-d="mp3"]').disabled = !c.mp3;
    var pb = r.querySelector('.sk-play'); pb.disabled = !c.wav; pb.classList.toggle('busy', !!c.wav && !c.src && !c.failed);
    var w = r.querySelector('.wait');
    if (c.peaks) w.style.display = 'none'; else { w.style.display = ''; w.textContent = c.failed ? 'could not load this version' : 'loading the audio' + ELL; }
    if (r.classList.contains('open')) details(t);
    if (c.wav && !c.src && !c.loading && !c.failed) fetchV(t, c);
    time(t); draw(t);
  }
  function choose(t, id) {                    // switch version; while playing, keep the position (A/B)
    if (t.sel === id) return;
    var a = t.audio, was = a && !a.paused, at = a ? a.currentTime : 0;
    t.sel = id; paint(t);
    var c = cur(t);
    ready(t).then(function () {
      if (a.src !== c.src) { a.src = c.src; }
      var go = function () { try { a.currentTime = Math.min(at, (a.duration || at) - 0.05); } catch (e) {} if (was) a.play().catch(function () {}); draw(t); time(t); };
      if (a.readyState >= 1) go(); else a.addEventListener('loadedmetadata', go, { once: true });
    });
  }
  function fetchV(t, v) {                     // fetch once: the playback source and the waveform
    v.loading = true;
    var f = v.mp3 || v.wav, mime = v.mp3 ? 'audio/mpeg' : 'audio/wav';
    v.wait = ctx.files.buffer(f).then(function (buf) {
      v.src = URL.createObjectURL(new Blob([buf], { type: mime })); v.loading = false;
      if (cur(t) === v && t.audio.src !== v.src) { t.audio.src = v.src; t.audio.preload = 'auto'; }
      paint(t);
      if (t.wantPlay && cur(t) === v) { t.wantPlay = false; toggle(t); }
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      return new Promise(function (ok, no) { actx.decodeAudioData(buf.slice(0), ok, no); });
    }).then(function (ab) {
      var n = 600, len = ab.length, step = Math.max(1, Math.floor(len / n)), pk = new Float32Array(n), top = 0;
      for (var c = 0; c < ab.numberOfChannels; c++) { var d = ab.getChannelData(c); for (var i = 0; i < n; i++) { var m = 0, a = i * step, b = Math.min(len, a + step); for (var j = a; j < b; j += 2) { var x = Math.abs(d[j]); if (x > m) m = x; } if (m > pk[i]) pk[i] = m; } }
      for (i = 0; i < n; i++) if (pk[i] > top) top = pk[i];
      if (top > 0) for (i = 0; i < n; i++) pk[i] /= top;
      v.peaks = pk; v.secs = ab.duration; paint(t);
    }).catch(function () { v.loading = false; if (!v.src) v.failed = true; paint(t); });
    return v.wait;
  }
  function ready(t) { var c = cur(t); if (c.src) return Promise.resolve(); return c.wait || fetchV(t, c); }
  function toggle(t) {
    var c = cur(t); if (!c.wav) return;
    try { if (actx && actx.state === 'suspended') actx.resume(); } catch (e) {}
    if (!c.src) { t.wantPlay = true; ready(t); return; }
    if (playing && playing !== t) { playing.audio.pause(); if (playing.el) playing.el.classList.remove('cur'); }
    playing = t;
    if (!t.audio.paused) { t.audio.pause(); return; }
    if (t.audio.src !== c.src) t.audio.src = c.src;
    t.audio.play().catch(function (e) { ctx.status && ctx.status('Cannot play: ' + (e && e.message ? e.message : e)); });
  }
  function stopAll() { order.forEach(function (t) { if (t.audio) t.audio.pause(); t.vers.forEach(function (v) { if (v.src) URL.revokeObjectURL(v.src); }); }); playing = null; }
  function time(t) { if (!t.el) return; var c = cur(t), a = t.audio; t.el.querySelector('.sk-time').textContent = fmt(a && a.currentTime) + ' / ' + fmt((a && a.duration) || c.secs || +(t.meta || {}).seconds || 0); }
  function tick() { cancelAnimationFrame(raf); var step = function () { if (playing && !playing.audio.paused) { draw(playing); raf = requestAnimationFrame(step); } }; raf = requestAnimationFrame(step); }
  function draw(t) {
    var c = cur(t); if (!c.peaks || !t.el || !t.el.isConnected) return;
    var cv = t.el.querySelector('canvas'), rc = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    var w = Math.max(10, Math.round(rc.width * dpr)), h = Math.max(10, Math.round(rc.height * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var g = cv.getContext('2d'), a = t.audio, dur = a && a.duration ? a.duration : 0, pos = dur && a.src === c.src ? a.currentTime / dur : 0;
    var bars = Math.max(40, Math.floor(w / (3 * dpr))), bw = w / bars, n = c.peaks.length;
    var grad = g.createLinearGradient(0, 0, w, 0); grad.addColorStop(0, '#5b5cf0'); grad.addColorStop(1, '#ff7ab8');
    g.clearRect(0, 0, w, h);
    for (var i = 0; i < bars; i++) {
      var k0 = Math.floor(i * n / bars), k1 = Math.max(k0 + 1, Math.floor((i + 1) * n / bars)), v = 0;
      for (var k = k0; k < k1; k++) if (c.peaks[k] > v) v = c.peaks[k];
      var bh = Math.max(2 * dpr, v * h * 0.86);
      g.fillStyle = (i + 0.5) / bars <= pos ? grad : (dark ? 'rgba(200,190,240,.24)' : 'rgba(122,100,170,.32)');
      g.fillRect(i * bw + bw * 0.15, (h - bh) / 2, Math.max(1, bw * 0.7), bh);
    }
    if (t.hover != null) { g.fillStyle = dark ? 'rgba(255,255,255,.35)' : 'rgba(42,27,92,.25)'; g.fillRect(Math.round(t.hover * w), 0, Math.max(1, dpr), h); }
    if (dur && (pos > 0 || !a.paused)) { var cx = Math.round(pos * w); g.fillStyle = dark ? '#f1ecff' : '#2a1b5c'; g.fillRect(cx - dpr, 0, 2 * dpr, h); g.beginPath(); g.arc(cx, 3 * dpr, 3.5 * dpr, 0, Math.PI * 2); g.fill(); }
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function details(t) {
    var m = t.meta || {}, d = t.el.querySelector('.sk-det');
    var kv = [['Voice', voiceName(m.voice)], ['Voice id', m.voice], ['Model', m.model], ['Take', m.take], ['Seed', m.seed], ['Speed', m.speed ? m.speed + 'x' : ''],
      ['Length', m.seconds ? m.seconds + ' s' : ''], ['Sample rate', m.rate ? (+m.rate / 1000) + ' kHz' : ''], ['Made in', m.made_in_s ? m.made_in_s + ' s' : ''], ['From the cache', m.from_cache], ['Ran on', m.device]]
      .filter(function (x) { return x[1] !== undefined && x[1] !== null && x[1] !== ''; });
    d.innerHTML = '<dl>' + kv.map(function (x) { return '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>'
      + t.vers.map(function (v) { return '<div class="ch"><b>' + esc(v.label) + '</b>: ' + esc(v.id === 'orig' ? 'as the model made it' : (v.chain || '')) + '</div>'; }).join('');
  }
  function download(t, kind, btn) {
    var c = cur(t), f = kind === 'wav' ? c.wav : c.mp3; if (!f) return;
    var label = btn.innerHTML; btn.disabled = true; btn.textContent = ELL;
    ctx.files.buffer(f).then(function (buf) { return ctx.save(f.name, new Blob([buf], { type: kind === 'wav' ? 'audio/wav' : 'audio/mpeg' })); })
      .catch(function (e) { ctx.status && ctx.status('Download failed: ' + (e && e.message ? e.message : e)); })
      .then(function () { btn.innerHTML = label; btn.disabled = false; });
  }
  $('.sk-zip').onclick = function () {
    var fs = []; shown().forEach(function (t) { t.vers.forEach(function (v) { if (v.wav) fs.push({ name: v.wav.name, file: v.wav }); if (v.mp3) fs.push({ name: v.mp3.name, file: v.mp3 }); }); });
    if (!fs.length) return;
    var btn = this, label = btn.innerHTML; btn.disabled = true; btn.textContent = 'Gathering' + ELL;
    var done = function () { btn.innerHTML = label; btn.disabled = false; };
    (ctx.saveFiles ? ctx.saveFiles(fs, fs.length + ' speech files') : Promise.reject(new Error('this EsaSim version cannot save several files at once'))).then(done).catch(function (e) { done(); ctx.status && ctx.status('Could not gather the files: ' + e.message); });
  };
  function remove(t) {                        // delete a take from the list, with Undo
    if (t.audio && !t.audio.paused) t.audio.pause();
    if (playing === t) playing = null;
    hidden[hkey(t)] = 1; keepHidden(); layout();
    var u = $('.sk-undo'), m = t.meta || {};
    u.querySelector('span').textContent = voiceName(m.voice) + ', take ' + (m.take || t.seq + 1) + ' deleted';
    u.querySelector('button').onclick = function () { delete hidden[hkey(t)]; keepHidden(); layout(); u.classList.remove('on'); };
    u.classList.add('on'); clearTimeout(undoT); undoT = setTimeout(function () { u.classList.remove('on'); }, 7000);
  }
  function layout() {
    var vis = shown();
    list.replaceChildren.apply(list, vis.map(row));
    vis.forEach(paint);
    if (!vis.length) { var e = document.createElement('div'); e.className = 'sk-empty'; e.textContent = order.length ? 'You deleted every take of this run. Press Speak in the Speech Studio for new ones.' : 'No takes yet: type a text in the Speech Studio and press Speak. Every voice gives a take, with a version for each effect preset.'; list.appendChild(e); }
    var nv = vis.reduce(function (s, t) { return s + t.vers.length; }, 0);
    $('.sk-sum').textContent = vis.length ? vis.length + ' take' + (vis.length > 1 ? 's' : '') + ' ' + DOT + ' ' + nv + ' versions ' + DOT + ' keys 1' + U(8211) + '9 switch versions' : '';
    $('.sk-zip').disabled = !vis.length;
  }

  // ---------------------------------------------------------------- levels for the Studio's rings
  function meter(t) {
    var c = cur(t);
    if (!ctx.peer || !c.src || c.src.indexOf('blob:') !== 0) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (!an) { an = actx.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = 0.55; an.connect(actx.destination); fbuf = new Uint8Array(an.frequencyBinCount); }
      if (!t.mnode) { t.mnode = actx.createMediaElementSource(t.audio); t.mnode.connect(an); }
      if (actx.state === 'suspended') actx.resume();
    } catch (e) { return; }
    if (meterT) return;
    meterT = setInterval(function () {
      if (!playing || playing.audio.paused || !playing.mnode) { clearInterval(meterT); meterT = 0; try { ctx.peer('ttm-level', { stop: true }); } catch (e) {} return; }
      an.getByteFrequencyData(fbuf);
      var n = fbuf.length, hz = actx.sampleRate / 2 / n;
      var band = function (lo, hi) { var a = Math.max(1, Math.floor(lo / hz)), b = Math.min(n - 1, Math.ceil(hi / hz)), s = 0; for (var i = a; i <= b; i++) s += fbuf[i]; return s / Math.max(1, b - a + 1) / 255; };
      var bs = [band(80, 300), band(300, 2500), band(2500, 8000)];
      try { ctx.peer('ttm-level', { b: bs, l: bs[0] * 0.4 + bs[1] * 0.45 + bs[2] * 0.15 }); } catch (e) {}
    }, 50);
  }
  function theme() { var d = ctx.theme === 'dark'; if (d !== dark || root.classList.contains('dk') !== d) { dark = d; root.classList.toggle('dk', d); order.forEach(draw); } }
  ctx.on('update', load);
  ctx.on('run', load);
  ctx.on('resize', function () { order.forEach(draw); });
  try { ctx.on('theme', theme); } catch (e) {}
  setInterval(theme, 1500);
  load();
}
