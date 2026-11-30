// ── EsaSim block ──────────────────────────────────────────────────────
// Speech Studio (ws-text-to-speech-studio) · version 9 · view, JavaScript: function render(ctx)
// Three steps to a spoken take: what to say, the voices, the effects; a gear for the model and GPU/CPU; Speak starts a run and follows it with wavy rings
// Workspace: Gianluca De Novi's workspace · Author: Gianluca De Novi
// Saved: 2026-11-30
//
// Inputs   ctx.input("id") gives { files, stream }; ctx.rows("id"), ctx.json("id"), ctx.text("id")
//   status      Live telemetry            Live progress · several · optional
// Settings ctx.params.key
//   tts_node    text      Text to speech node id = "tts"
//   fx_node     text      Voice filters node id = "fx"
// EsaSim rewrites these lines from the block's definition each time it is saved: change the definition, not them.
// ── end of EsaSim block header ────────────────────────────────────────

/* Speech Studio: three steps to a spoken take, on a blue-pink-peach gradient. A gear opens the model and where it runs;
 * 1 what to say, 2 the voices (several give one take each), 3 the voice effects (a preset, presets to compare, fine-tuning),
 * then Speak: a run with those settings for that run only, followed on a run screen with wavy rings around the logo.
 * Only ASCII in this file: special characters are HTML entities or String.fromCharCode. */
function render(ctx) {
  var TTS = ctx.params.tts_node || 'tts', FX = ctx.params.fx_node || 'fx';
  var U = function (n) { return String.fromCharCode(n); }, DOT = U(183), ELL = U(8230);
  // one Studio at a time: when EsaSim rebuilds the view (a run starts), the previous copy is removed with its timers
  try { if (window.__speechStudio) window.__speechStudio.dispose(); } catch (e) {}
  var timers = [], alive = true;

  // ---------- catalogues
  function nums(prefix, label) { var a = []; for (var i = 0; i < 10; i++) a.push([prefix + i, label + ' ' + i]); return a; }
  var VOICES = {
    'Kokoro 82M': [
      ['American male', [['am_michael', 'Michael'], ['am_adam', 'Adam'], ['am_eric', 'Eric'], ['am_liam', 'Liam'], ['am_onyx', 'Onyx'], ['am_fenrir', 'Fenrir'], ['am_echo', 'Echo'], ['am_puck', 'Puck']]],
      ['American female', [['af_heart', 'Heart'], ['af_bella', 'Bella'], ['af_nicole', 'Nicole'], ['af_sarah', 'Sarah'], ['af_sky', 'Sky'], ['af_nova', 'Nova'], ['af_jessica', 'Jessica'], ['af_river', 'River']]],
      ['British male', [['bm_george', 'George'], ['bm_lewis', 'Lewis'], ['bm_daniel', 'Daniel'], ['bm_fable', 'Fable']]],
      ['British female', [['bf_emma', 'Emma'], ['bf_isabella', 'Isabella'], ['bf_alice', 'Alice'], ['bf_lily', 'Lily']]],
      ['Italian', [['im_nicola', 'Nicola'], ['if_sara', 'Sara']]],
      ['French', [['ff_siwis', 'Siwis']]],
      ['Spanish', [['em_alex', 'Alex'], ['ef_dora', 'Dora']]],
      ['Portuguese (BR)', [['pm_alex', 'Alex'], ['pf_dora', 'Dora']]],
      ['Hindi', [['hm_omega', 'Omega'], ['hf_alpha', 'Alpha']]]
    ],
    'Bark small': [['English', nums('v2/en_speaker_', 'Speaker')], ['Italian', nums('v2/it_speaker_', 'Speaker')], ['French', nums('v2/fr_speaker_', 'Speaker')], ['German', nums('v2/de_speaker_', 'Speaker')], ['Spanish', nums('v2/es_speaker_', 'Speaker')]],
    'MMS-TTS': [['Languages', [['eng', 'English'], ['ita', 'Italian'], ['fra', 'French'], ['deu', 'German'], ['spa', 'Spanish'], ['por', 'Portuguese'], ['nld', 'Dutch'], ['pol', 'Polish'], ['ron', 'Romanian'], ['swe', 'Swedish']]]]
  };
  VOICES['Bark'] = VOICES['Bark small'];
  var MODELS = [
    { id: 'Kokoro 82M', size: '82M', tag: 'Best quality', note: 'Natural, clear narration. Fast even on a CPU.', hw: 'CPU OK', lic: 'Apache-2.0', speed: true, fmt: 'FP32', gpu: 4, parts: [[0.082, 0.3]], rest: 0 },
    { id: 'Bark small', size: 'small', tag: 'Expressive', note: 'A new reading on every seed; write [laughs], [sighs] or ... in the text.', hw: 'GPU recommended', lic: 'MIT', speed: false, fmt: 'FP32', gpu: 2, parts: [[0.36, 0.97]], rest: 0.015 },
    { id: 'Bark', size: 'large', tag: 'Richer Bark', note: 'Larger Bark: richer, slower.', hw: 'GPU recommended', lic: 'MIT', speed: false, fmt: 'FP32', gpu: 2, parts: [[1.06, 0.97]], rest: 0.015 },
    { id: 'MMS-TTS', size: 'light', tag: '1,100+ languages', note: 'One voice per language; light and fast.', hw: 'CPU OK', lic: 'CC-BY-NC (non-commercial)', speed: true, fmt: 'FP32', gpu: 4, parts: [[0.036, 0.5]], rest: 0 }
  ];
  var BY = {}; MODELS.forEach(function (m) { BY[m.id] = m; });
  var DEFAULT_VOICES = { 'Kokoro 82M': ['am_michael'], 'Bark small': ['v2/en_speaker_6'], 'Bark': ['v2/en_speaker_6'], 'MMS-TTS': ['eng'] };
  var CATALOGUE = [
    ['Clean & broadcast', [['None', 'The voice as the model made it.'], ['Studio voice', 'Rumble removed, gently compressed: clear and even.'], ['Podcast', 'Close-mic podcast: tight, compressed, no room.'], ['Broadcast announcer', 'Slightly deeper, compressed, a touch of booth.'], ['Warm narrator', 'Lower and softer, for audiobooks.'], ['Whisper-soft', 'Airy and intimate.']]],
    ['Devices', [['Telephone', 'Landline call, 300 to 3400 Hz.'], ['Mobile call', 'Crunchy cellphone codec.'], ['AM radio', 'Narrow, saturated radio.'], ['Old radio (1940s)', 'Valve radio with hiss and crackle.'], ['Vinyl record', 'Warm record with surface crackle.'], ['Walkie-talkie', 'Two-way radio: narrow, distorted, hissy.'], ['Intercom', 'Building or ship intercom.'], ['Drive-thru speaker', 'Cheap outdoor speaker.'], ['Megaphone', 'Bullhorn outdoors.'], ['Stadium PA', 'Slap-back echo in a huge space.'], ['Space helmet', 'Astronaut radio inside a helmet.']]],
    ['Spaces', [['Small room', 'A furnished room.'], ['Bathroom', 'Tiled, bright reflections.'], ['Concert hall', 'Long, smooth tail.'], ['Cathedral', 'Stone nave, huge and echoing.'], ['Cave', 'Dark rock with distinct echoes.'], ['Canyon echo', 'Long repeating echo.'], ['Distant voice', 'Far away in a big space.'], ['Next room', 'Heard through a wall.'], ['Underwater', 'Muffled and wobbly.']]],
    ['Characters & sci-fi', [['Deep voice', 'Four semitones lower.'], ['Giant', 'A huge creature.'], ['Demon', 'Dark, doubled, growling.'], ['Robot', 'Classic metallic robot.'], ['Cyborg', 'Half human, half machine.'], ['Alien', 'Higher, warbling, phased.'], ['Ghost', 'Thin, trembling, endless space.'], ['Chipmunk', 'Seven semitones higher.'], ['Helium', 'Squeaky.'], ['Sci-fi computer', 'A ship\'s computer.']]],
    ['Creative & lo-fi', [['Lo-fi', 'Dull, low bit depth.'], ['8-bit arcade', 'Retro game console.'], ['Dreamy', 'Soft, wide, floating.'], ['Slow motion', 'Slowed down and lowered.'], ['Fast forward', 'Faster, same pitch.'], ['Tremolo', 'Pulsing volume.'], ['Phaser sweep', 'Swirling jet phaser.']]]
  ];
  var DESC = {}, CAT_OF = {};
  CATALOGUE.forEach(function (g) { g[1].forEach(function (p) { DESC[p[0]] = p[1]; CAT_OF[p[0]] = g[0]; }); });
  var SLIDERS = [
    ['pitch', 'Pitch', -12, 12, 0.5, 0, ' st'], ['fspeed', 'Speed', 0.5, 2, 0.05, 1, 'x'], ['reverb', 'Reverb', 0, 1, 0.05, 0, ''],
    ['echo_ms', 'Echo delay', 0, 1500, 10, 0, ' ms'], ['echo_feedback', 'Echo feedback', 0, 0.9, 0.05, 0.3, ''], ['highpass_hz', 'Low cut', 0, 2000, 10, 0, ' Hz'],
    ['lowpass_hz', 'High cut', 0, 16000, 100, 0, ' Hz'], ['distortion_db', 'Distortion', 0, 40, 1, 0, ' dB'], ['robot_hz', 'Robot (ring mod)', 0, 300, 5, 0, ' Hz'],
    ['tremolo_hz', 'Tremolo', 0, 30, 0.5, 0, ' Hz'], ['noise_db', 'Tape hiss', -80, 0, 1, 0, ' dB'], ['gain_db', 'Gain', -20, 20, 1, 0, ' dB']
  ];
  var TOGGLES = [['chorus', 'Chorus'], ['phaser', 'Phaser'], ['crackle', 'Vinyl crackle'], ['compress', 'Compressor']];
  var IDEAS = [
    ['Physical AI', 'Physical AI.'],
    ['Welcome aboard', 'Good evening, ladies and gentlemen, and welcome aboard. Please take your seats: we will be departing shortly.'],
    ['Breaking news', 'Breaking news tonight: scientists have confirmed the discovery of a new planet, just forty light years from Earth.'],
    ['Movie trailer', 'In a world where machines can dream, one engineer will discover what it means to be human.'],
    ['Once upon a time', 'Once upon a time, in a quiet village by the sea, there lived a clockmaker who could fix anything except his own heart.'],
    ['Podcast intro', 'Hi everyone, and welcome back to the show. Today we are talking about robots that learn by watching us.'],
    ['Ship computer', 'Warning. Hull breach detected on deck seven. All crew, please proceed to the nearest escape pod.'],
    ['Customer line', 'Thank you for calling. Your call is important to us. Please stay on the line and an operator will be with you shortly.'],
    ['Pep talk', 'You have trained for this. Breathe, focus, and give it everything you have got. Let us go!']
  ];
  var DEVICES = ['Auto (GPU if present)', 'NVIDIA GPU', 'CPU'];
  // quantization: the values the Text to speech block takes, and the size of the model at each (estimates: the run's log
  // gives the measured sizes). A model part: [billions of parameters, share of them in Linear layers (what is quantized)].
  var QV = { original: "Original (the model's own precision)", dyn8: '8-bit dynamic (weights and activations)', w8: '8-bit weights' };
  var QUANTS = [['original', 'Original'], ['dyn8', '8-bit dynamic'], ['w8', '8-bit weights']];
  function qsize(m, mode, bytes) {
    var gb = (m.rest || 0) * bytes;
    (m.parts || []).forEach(function (p) {
      var lin = p[0] * p[1];
      gb += mode === 'original' ? p[0] * bytes : lin * 1.03 + (p[0] - lin) * bytes;
    });
    return gb;
  }
  function gbs(x) { return x < 0.1 ? Math.round(x * 1000) + ' MB' : (x < 1 ? Math.round(x * 100) / 100 : Math.round(x * 10) / 10) + ' GB'; }

  // ---------- state
  var defaults = { text: '', model: 'Kokoro 82M', voiceList: ['am_michael'], vgroup: '', takes: 1, seed: 1, speed: 1, device: DEVICES[0], quant: 'original',
    category: 'Clean & broadcast', preset: 'Studio voice', compareList: [] };
  SLIDERS.forEach(function (s) { defaults[s[0]] = s[5]; });
  TOGGLES.forEach(function (t) { defaults[t[0]] = false; });
  var saved = (ctx.state && ctx.state.settings) || {};
  var st = Object.assign({}, defaults, saved);
  if (!BY[st.model]) st.model = 'Kokoro 82M';
  if (!Array.isArray(st.voiceList)) st.voiceList = DEFAULT_VOICES[st.model].slice();
  if (!Array.isArray(st.compareList)) st.compareList = [];
  if (!CAT_OF[st.preset]) st.preset = 'Studio voice';
  st.category = CAT_OF[st.preset];
  if (DEVICES.indexOf(st.device) < 0) st.device = DEVICES[0];
  if (!QV[st.quant]) st.quant = 'original';
  var page = (ctx.state && ctx.state.page) || 1, gear = false, busy = false, msg = '', lastRun = (ctx.state && ctx.state.lastRun) || null;
  function persist(sync) { if (ctx.saveState) ctx.saveState({ settings: st, page: page, lastRun: lastRun }, !!sync); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- look
  var FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  var GEAR = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.820-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
  var ARROW = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var BACK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  var MIC = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  var css = '<style>'
    + '.sp{position:relative;display:flex;flex-direction:column;height:100%;min-height:560px;overflow:hidden;color:#fff;border-radius:14px;'
    + 'font:14px/1.45 ' + FONT + ';box-sizing:border-box;'
    + 'background:radial-gradient(70% 60% at 100% 35%,#ffd68c 0%,rgba(255,214,140,0) 70%),'
    + 'radial-gradient(65% 55% at 38% 78%,#ff86c8 0%,rgba(255,134,200,0) 70%),'
    + 'radial-gradient(60% 45% at 42% 0%,#6fa8f2 0%,rgba(111,168,242,0) 70%),'
    + 'linear-gradient(90deg,#5b5cf0 0%,#7b72f0 30%,#e9a2c8 70%,#ffd08a 100%)}'
    + '.sp *{box-sizing:border-box}'
    + '.sp-logo{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);height:min(34vh,180px);width:auto;opacity:.13;pointer-events:none;z-index:0;display:none}'
    + '.sp-ring{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}'
    + '.sp-top{position:relative;z-index:2;display:flex;align-items:center;gap:10px;padding:14px 16px 0;min-height:58px}'
    + '.sp-gear{width:40px;height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.5);background:rgba(255,255,255,.2);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(8px);transition:transform .25s,background .2s}'
    + '.sp-gear:hover{background:rgba(255,255,255,.34)}.sp-gear.on{transform:rotate(60deg)}'
    + '.sp-model{display:flex;flex-direction:column;min-width:0;cursor:pointer;text-shadow:0 1px 10px rgba(40,20,110,.25)}.sp-model b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.sp-model span{font-size:11.5px;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.sp-dots{margin-left:auto;display:flex;gap:6px;align-items:center}.sp-dot{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.45);transition:all .3s}.sp-dot.on{width:22px;border-radius:4px;background:#fff}'
    + '.sp-badge{font-size:11.5px;background:rgba(40,20,110,.25);border-radius:999px;padding:3px 10px;cursor:pointer;white-space:nowrap}'
    + '.sp-page{position:relative;z-index:1;flex:1;display:none;flex-direction:column;padding:0 22px 22px;min-height:0;overflow:auto;animation:sp-in .35s ease}.sp-page.on{display:flex}'
    + '@keyframes sp-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'
    + '.sp-hero{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:22px 4px 14px}'
    + '.sp-hero.grow{flex:1;min-height:140px}'
    + '.sp-kicker{font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.9)}'
    + '.sp-q{font-size:clamp(26px,4.2vw,40px);font-weight:800;letter-spacing:-.03em;line-height:1.1;margin:6px 0 0;text-shadow:0 2px 24px rgba(40,20,110,.3)}'
    + '.sp-qs{color:rgba(255,255,255,.94);margin-top:8px;font-size:14px;max-width:600px;text-shadow:0 1px 10px rgba(40,20,110,.25)}'
    + '.sp-bottom{display:flex;flex-direction:column;gap:12px}'
    + '.sp-glass{background:rgba(255,255,255,.8);border:1px solid rgba(255,255,255,.95);border-radius:18px;box-shadow:0 10px 40px rgba(60,30,120,.18);backdrop-filter:blur(14px);color:#24184d}'
    + '.sp-box{display:flex;align-items:flex-end;gap:10px;padding:10px 10px 10px 16px}'
    + '.sp-box textarea{flex:1;border:0;outline:0;background:transparent;resize:none;font:16px/1.5 ' + FONT + ';color:#1d1640;min-height:52px;max-height:200px;padding:6px 0}'
    + '.sp-box textarea::placeholder{color:#7d6f9a}'
    + '.sp-count{font-size:11.5px;color:#7d6f9a;align-self:center;white-space:nowrap}'
    + '.sp-send{width:46px;height:46px;border-radius:50%;border:0;cursor:pointer;color:#fff;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#5b5cf0,#ff7ab8);box-shadow:0 6px 18px rgba(91,92,240,.35);transition:transform .15s,opacity .2s}'
    + '.sp-send:hover{transform:translateX(2px)}.sp-send:disabled{opacity:.4;cursor:default;transform:none}'
    + '.sp-chips{display:flex;flex-wrap:wrap;gap:7px}'
    + '.sp-chip{font:600 12.5px ' + FONT + ';border:1px solid rgba(255,255,255,.9);background:rgba(255,255,255,.55);color:#2a1b5c;border-radius:999px;padding:6px 13px;cursor:pointer;transition:background .15s,transform .15s}'
    + '.sp-chip:hover{background:#fff;transform:translateY(-1px)}.sp-chip.on{background:#2a1b5c;color:#fff;border-color:#2a1b5c}'
    + '.sp-card{padding:14px 16px;display:flex;flex-direction:column;gap:10px}'
    + '.sp-lab{font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#6a5a8c;display:flex;justify-content:space-between;gap:8px;align-items:center}'
    + '.sp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}'
    + '.sp-v{position:relative;text-align:left;border:1.5px solid #e4dcf5;background:#fff;color:#24184d;border-radius:12px;padding:9px 12px;cursor:pointer;font:600 13px ' + FONT + ';transition:all .15s}'
    + '.sp-v small{display:block;font-weight:500;font-size:11px;color:#7d6f9a;margin-top:1px}'
    + '.sp-v:hover{border-color:#a98be6}.sp-v.on{border-color:#5b5cf0;background:linear-gradient(135deg,#f0efff,#ffeaf4);box-shadow:0 3px 12px rgba(91,92,240,.18)}'
    + '.sp-v.on::after{content:"";position:absolute;top:8px;right:9px;width:8px;height:8px;border-radius:50%;background:#5b5cf0}'
    + '.sp-p{position:relative;text-align:left;border:1.5px solid #e4dcf5;background:#fff;color:#24184d;border-radius:12px;padding:10px 12px 10px 12px;cursor:pointer;font:700 13px ' + FONT + ';transition:all .15s;display:flex;flex-direction:column;gap:3px;min-height:78px}'
    + '.sp-p small{font-weight:500;font-size:11.5px;color:#6a5a8c;line-height:1.3}'
    + '.sp-p:hover{border-color:#a98be6}.sp-p.on{border-color:#5b5cf0;background:linear-gradient(135deg,#f0efff,#ffeaf4);box-shadow:0 3px 12px rgba(91,92,240,.18)}'
    + '.sp-p.cmp{border-color:#ff7ab8;border-style:dashed}'
    + '.sp-p .pl{margin-top:auto;align-self:flex-start;border:0;border-radius:8px;padding:2px 8px;font:700 10.5px ' + FONT + ';cursor:pointer;background:#f1eaf9;color:#5b3ce0}'
    + '.sp-p .pl:hover{background:#e4d8fb}.sp-p.cmp .pl{background:#ff7ab8;color:#fff}.sp-p.on .pl{display:none}'
    + '.sp-pick{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12.5px;color:#4d3f70}'
    + '.sp-tag{display:inline-flex;align-items:center;gap:5px;font-size:12px;padding:3px 6px 3px 10px;border-radius:999px;background:#efe7fb;color:#3d2a78;font-weight:600}'
    + '.sp-tag button{border:0;background:transparent;color:inherit;cursor:pointer;opacity:.6;font-size:14px;line-height:1;padding:0 3px}.sp-tag button:hover{opacity:1}'
    + '.sp-tag.plain{padding:3px 10px}'
    + '.sp-seg{display:inline-flex;background:#f1eaf9;border-radius:12px;padding:3px;gap:3px}.sp-seg button{border:0;background:transparent;border-radius:9px;padding:7px 13px;font:600 12.5px ' + FONT + ';color:#4d3f70;cursor:pointer}'
    + '.sp-seg button.on{background:#fff;color:#2a1b5c;box-shadow:0 1px 4px rgba(60,20,110,.15)}'
    + '.sp-qseg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));width:100%}.sp-qseg button{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:7px 6px}.sp-qseg button small{display:block;font-size:10px;font-weight:500;opacity:.8;margin-top:1px}'
    + '.sp-row{display:flex;flex-wrap:wrap;gap:16px 22px;align-items:center}'
    + '.sp-f{display:flex;flex-direction:column;gap:5px}.sp-f>span{font-size:11.5px;font-weight:700;color:#6a5a8c}'
    + '.sp input[type=range]{width:100%;accent-color:#5b5cf0}'
    + '.sp input[type=number],.sp select{padding:8px 10px;border-radius:10px;border:1px solid #d9cdea;background:#fff;color:#1d1640;font:inherit}'
    + '.sp-hint{font-size:12px;color:#6a5a8c}'
    + '.sp-hint-w{font-size:12.5px;color:#2a1b5c;background:rgba(255,255,255,.75);border:1px solid rgba(255,255,255,.95);border-radius:999px;padding:6px 14px;align-self:flex-start}'
    + '.sp details summary{cursor:pointer;font-weight:700;font-size:13px;color:#2a1b5c}'
    + '.sp-sl{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px 18px;padding-top:10px}'
    + '.sp-s{display:flex;flex-direction:column;gap:3px}.sp-s>div{display:flex;justify-content:space-between;font-size:12px;color:#4d3f70}.sp-s b{font-variant-numeric:tabular-nums;color:#24184d}'
    + '.sp-tg{display:flex;flex-wrap:wrap;gap:8px;padding-top:10px;align-items:center}'
    + '.sp-tg label{display:inline-flex;gap:6px;align-items:center;padding:5px 10px;border-radius:9px;border:1px solid #e4dcf5;background:#fff;cursor:pointer;font-size:12px;color:#24184d}'
    + '.sp-nav{display:flex;align-items:center;gap:10px;margin-top:4px}'
    + '.sp-back{display:flex;align-items:center;gap:6px;border:1px solid rgba(255,255,255,.95);background:rgba(255,255,255,.62);color:#2a1b5c;font:600 13px ' + FONT + ';padding:9px 14px;border-radius:999px;cursor:pointer}.sp-back:hover{background:#fff}'
    + '.sp-next{margin-left:auto;display:flex;align-items:center;gap:8px;border:0;cursor:pointer;color:#fff;font:700 15px ' + FONT + ';padding:12px 18px 12px 22px;border-radius:999px;background:linear-gradient(135deg,#5b5cf0,#ff7ab8);box-shadow:0 8px 22px rgba(91,92,240,.35)}'
    + '.sp-next:disabled{opacity:.45;cursor:default}'
    + '.sp-msg{padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.94);color:#8a2b3c;font-weight:600;font-size:13px}'
    + '.sp-prog{height:8px;background:rgba(42,27,92,.12);border-radius:8px;overflow:hidden;flex:1}.sp-prog>div{height:100%;width:0;border-radius:8px;background:linear-gradient(90deg,#5b5cf0,#ff7ab8);transition:width .4s}'
    + '.sp-pulse{width:14px;height:14px;border-radius:50%;background:#ff7ab8;animation:sp-pulse 1.6s infinite;flex-shrink:0}'
    + '@keyframes sp-pulse{0%{box-shadow:0 0 0 0 rgba(255,122,184,.6)}70%{box-shadow:0 0 0 12px rgba(255,122,184,0)}100%{box-shadow:0 0 0 0 rgba(255,122,184,0)}}'
    + '.sp-ev{display:flex;flex-direction:column;gap:3px;max-height:120px;overflow:auto;font-size:12px;color:#4d3f70}'
    + '.sp-veil{position:absolute;inset:0;background:rgba(30,15,80,.28);opacity:0;pointer-events:none;transition:opacity .25s;z-index:4}.sp-veil.on{opacity:1;pointer-events:auto}'
    + '.sp-drawer{position:absolute;top:0;left:0;bottom:0;width:min(440px,100%);z-index:5;transform:translateX(-104%);transition:transform .3s ease;background:rgba(255,255,255,.95);backdrop-filter:blur(18px);box-shadow:10px 0 40px rgba(40,10,90,.25);display:flex;flex-direction:column;color:#24184d}'
    + '.sp-drawer.on{transform:none}.sp-dh{display:flex;align-items:center;gap:10px;padding:16px 18px;border-bottom:1px solid #eadff6;font-weight:800;font-size:16px}'
    + '.sp-db{flex:1;overflow:auto;padding:16px 18px;display:flex;flex-direction:column;gap:16px}'
    + '.sp-m{display:flex;flex-direction:column;gap:2px;text-align:left;border:1.5px solid #e4dcf5;background:#fff;border-radius:12px;padding:10px 12px;cursor:pointer;font:inherit;color:#24184d}'
    + '.sp-m b{font-size:14px}.sp-m span{font-size:12px;color:#6a5a8c}.sp-m.on{border-color:#5b5cf0;background:linear-gradient(135deg,#f0efff,#ffeaf4)}'
    + '.sp-done{margin:12px 18px 18px;border:0;border-radius:12px;padding:12px;font:700 14px ' + FONT + ';color:#fff;cursor:pointer;background:linear-gradient(135deg,#5b5cf0,#ff7ab8)}'
    // dark mode: EsaSim's dark tones instead of white (the white text on the gradient stays)
    + '.sp.dk{background:radial-gradient(70% 60% at 100% 35%,#8a5a2e 0%,rgba(138,90,46,0) 70%),radial-gradient(65% 55% at 38% 78%,#8a2f64 0%,rgba(138,47,100,0) 70%),radial-gradient(60% 45% at 42% 0%,#284f8a 0%,rgba(40,79,138,0) 70%),linear-gradient(90deg,#2c2b8a 0%,#3d348a 30%,#6a3a66 70%,#7a5a36 100%)}'
    + '.sp.dk .sp-glass,.sp.dk .sp-drawer{background:color-mix(in srgb,var(--panel,#1d1e26) 92%,transparent);border-color:var(--line,#2e2f3a);color:var(--ink,#e7e5ef);box-shadow:0 10px 40px rgba(0,0,0,.35)}'
    + '.sp.dk .sp-box textarea{color:var(--ink,#e7e5ef)}.sp.dk .sp-box textarea::placeholder,.sp.dk .sp-count,.sp.dk .sp-lab,.sp.dk .sp-hint,.sp.dk .sp-f>span{color:var(--ink-3,#8d8a9e)}'
    + '.sp.dk .sp-chip,.sp.dk .sp-back,.sp.dk .sp-hint-w{background:color-mix(in srgb,var(--panel,#1d1e26) 80%,transparent);border-color:var(--line,#2e2f3a);color:var(--ink,#e7e5ef)}'
    + '.sp.dk .sp-chip:hover,.sp.dk .sp-back:hover{background:var(--panel-2,#252632)}.sp.dk .sp-chip.on{background:#5b5cf0;border-color:#5b5cf0;color:#fff}'
    + '.sp.dk .sp-v,.sp.dk .sp-p,.sp.dk .sp-m,.sp.dk .sp-tg label,.sp.dk input[type=number],.sp.dk select{background:var(--panel-2,#252632);border-color:var(--line,#2e2f3a);color:var(--ink,#e7e5ef)}'
    + '.sp.dk .sp-v small,.sp.dk .sp-p small,.sp.dk .sp-m span{color:var(--ink-3,#8d8a9e)}'
    + '.sp.dk .sp-v.on,.sp.dk .sp-p.on,.sp.dk .sp-m.on{background:rgba(91,92,240,.22);border-color:#7d7ef5}'
    + '.sp.dk .sp-seg{background:var(--panel-2,#252632)}.sp.dk .sp-seg button{color:var(--ink-2,#b9b6c8)}.sp.dk .sp-seg button.on{background:linear-gradient(135deg,#5b5cf0,#ff7ab8);color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.4)}'
    + '.sp.dk .sp-tag{background:rgba(140,110,240,.22);color:#d6c9ff}.sp.dk .sp-pick,.sp.dk .sp-ev,.sp.dk .sp-s>div{color:var(--ink-2,#b9b6c8)}.sp.dk .sp-s b,.sp.dk details summary{color:var(--ink,#e7e5ef)}'
    + '.sp.dk .sp-dh{border-bottom-color:var(--line,#2e2f3a)}.sp.dk .sp-msg{background:var(--panel,#1d1e26);color:#ff9fb0}.sp.dk .sp-prog{background:rgba(255,255,255,.12)}'
    + '.sp.dk [data-o="pct"]{color:var(--ink,#e7e5ef)!important}'
    + '</style>';

  function dots() { return '<div class="sp-dots"><span class="sp-badge" data-o="badge" style="display:none"></span><i class="sp-dot" data-d="1"></i><i class="sp-dot" data-d="2"></i><i class="sp-dot" data-d="3"></i></div>'; }
  ctx.el.innerHTML = css + '<div class="sp"><img class="sp-logo" data-o="logo" alt="">'
    + '<div class="sp-top"><button class="sp-gear" data-o="gear" title="Settings: model and where it runs">' + GEAR + '</button>'
    + '<div class="sp-model" data-o="mname" title="Change the model"><b></b><span></span></div>' + dots() + '</div>'
    // step 1
    + '<section class="sp-page" data-p="1"><div class="sp-hero grow"><div class="sp-kicker">Step 1 &middot; the words</div><h1 class="sp-q">What should it say?</h1>'
    + '<div class="sp-qs">Type exactly the words to speak. Punctuation makes the pauses.</div></div>'
    + '<div class="sp-bottom"><div class="sp-glass sp-box"><textarea data-o="text" rows="2" placeholder="e.g. Good evening, and welcome aboard."></textarea><span class="sp-count" data-o="count"></span>'
    + '<button class="sp-send" data-o="go1" title="Next (Enter)">' + ARROW + '</button></div>'
    + '<div class="sp-chips" data-o="ideas"></div></div></section>'
    // step 2
    + '<section class="sp-page" data-p="2"><div class="sp-hero"><div class="sp-kicker">Step 2 &middot; the voice</div><h1 class="sp-q">Who should say it?</h1>'
    + '<div class="sp-qs">Pick one or more voices: each gives its own take, so you can compare them.</div></div>'
    + '<div class="sp-bottom"><div class="sp-chips" data-o="vgroups"></div>'
    + '<div class="sp-glass sp-card"><div class="sp-lab"><span data-o="vglab"></span><span data-o="vcount"></span></div><div class="sp-grid" data-o="vgrid"></div>'
    + '<div class="sp-pick" data-o="vpicked"></div></div>'
    + '<div class="sp-glass sp-card"><div class="sp-row"><div class="sp-f"><span>Takes per voice</span><div class="sp-seg" data-o="takes"></div></div>'
    + '<div class="sp-f" style="flex:1;min-width:200px" data-o="speedbox"><span>Speaking speed <b data-o="speedv" style="color:inherit"></b></span><input type="range" min="0.5" max="2" step="0.05" data-o="speed"></div></div>'
    + '<div class="sp-hint" data-o="takeshint"></div></div>'
    + '<div class="sp-nav"><button class="sp-back" data-back="1">' + BACK + 'Back</button><button class="sp-next" data-o="go2">Next' + ARROW + '</button></div></div></section>'
    // step 3
    + '<section class="sp-page" data-p="3"><div class="sp-hero"><div class="sp-kicker">Step 3 &middot; the sound</div><h1 class="sp-q">How should it sound?</h1>'
    + '<div class="sp-qs">Click a preset. &ldquo;+ compare&rdquo; renders more presets of the same take, side by side.</div></div>'
    + '<div class="sp-bottom"><div class="sp-chips" data-o="cats"></div>'
    + '<div class="sp-glass sp-card"><div class="sp-grid" data-o="pgrid" style="grid-template-columns:repeat(auto-fill,minmax(170px,1fr))"></div><div class="sp-pick" data-o="ppicked"></div>'
    + '<details data-o="adj"><summary>Fine-tune</summary><div class="sp-sl" data-o="sliders"></div><div class="sp-tg" data-o="toggles"></div></details></div>'
    + '<div class="sp-msg" data-o="msg" style="display:none"></div>'
    + '<div class="sp-nav"><button class="sp-back" data-back="2">' + BACK + 'Back</button><span class="sp-hint-w" data-o="sum"></span>'
    + '<button class="sp-next" data-o="go3">' + MIC + 'Speak</button></div></div></section>'
    // run
    + '<section class="sp-page" data-p="run"><div class="sp-hero"><div class="sp-kicker" data-o="rkick">Starting</div><h1 class="sp-q" data-o="rphase">Speaking' + ELL + '</h1>'
    + '<div class="sp-qs" data-o="rdetail"></div></div>'
    + '<div class="sp-bottom" style="flex:1;justify-content:flex-end"><div data-o="eq" style="flex:1;min-height:120px"></div>'
    + '<div class="sp-glass sp-card"><div style="display:flex;align-items:center;gap:10px"><div class="sp-pulse" data-o="pulse"></div><div class="sp-prog"><div data-o="bar"></div></div>'
    + '<b data-o="pct" style="font-variant-numeric:tabular-nums;color:#2a1b5c">0%</b></div><div class="sp-pick" data-o="rsum"></div><div class="sp-ev" data-o="events"></div></div>'
    + '<div class="sp-nav" data-o="after"><button class="sp-back" data-o="revoice" title="The same text with other voices">Other voices</button><button class="sp-back" data-o="refx" title="The same speech, other effects: the takes come from the worker cache">Try other effects</button>'
    + '<button class="sp-next" data-o="newtext" title="Clear the text and type a new one; voices and effects stay">Say something else' + ARROW + '</button></div>'
    + '<span class="sp-hint-w">Listen, compare and download the takes in <b>2 &middot; Listen and download</b>.</span></div></section>'
    // settings drawer
    + '<div class="sp-veil" data-o="veil"></div><aside class="sp-drawer" data-o="drawer"><div class="sp-dh">' + GEAR + 'Settings</div><div class="sp-db">'
    + '<div class="sp-f"><span>Model</span><div style="display:flex;flex-direction:column;gap:8px" data-o="models"></div></div>'
    + '<div class="sp-f"><span>Run on</span><div class="sp-seg" data-o="device"></div><div class="sp-hint">Auto: the worker\'s NVIDIA GPU if PyTorch sees one, else the CPU. The voice effects always run on the CPU.</div></div>'
    + '<div class="sp-f"><span>Quantization</span><div class="sp-seg sp-qseg" data-o="quant"></div><div class="sp-hint" data-o="qinfo"></div></div>'
    + '<div class="sp-f"><span>First seed (0 = random)</span><input type="number" min="0" max="2147483647" step="1" data-o="seed" style="width:160px"><div class="sp-hint">Take 1 uses this seed, take 2 the next. Bark and MMS-TTS read differently on each seed; Kokoro does not.</div></div>'
    + '</div><button class="sp-done" data-o="done">Done</button></aside>'
    + '</div>';
  function o(key) { return ctx.el.querySelector('[data-o="' + key + '"]'); }
  function all(sel) { return Array.prototype.slice.call(ctx.el.querySelectorAll(sel)); }
  var root = ctx.el.querySelector('.sp');

  // ---------- pages, gear
  function show(p) {
    page = p; persist();
    all('.sp-page').forEach(function (s) { s.classList.toggle('on', String(s.getAttribute('data-p')) === String(p)); });
    all('.sp-dot').forEach(function (d) { d.classList.toggle('on', +d.getAttribute('data-d') === +p); d.style.display = p === 'run' ? 'none' : ''; });
    if (p === 1) setTimeout(function () { try { o('text').focus(); } catch (e) {} }, 30);
    if (p === 2) drawVoices();
    if (p === 3) drawPresets();
    refresh();
  }
  all('[data-back]').forEach(function (b) { b.onclick = function () { show(+b.getAttribute('data-back')); }; });
  function setGear(on) { gear = on; o('drawer').classList.toggle('on', on); o('veil').classList.toggle('on', on); o('gear').classList.toggle('on', on); if (on) drawModels(); }
  o('gear').onclick = function () { setGear(!gear); };
  o('mname').onclick = function () { setGear(true); };
  o('veil').onclick = o('done').onclick = function () { setGear(false); };
  function header() {
    var m = BY[st.model];
    o('mname').querySelector('b').textContent = m.id;
    o('mname').querySelector('span').textContent = [m.tag, st.device.split(' ')[0] === 'Auto' ? 'GPU or CPU' : st.device].concat(st.quant !== 'original' ? [QUANTS.filter(function (q) { return q[0] === st.quant; })[0][1]] : []).concat([m.lic]).join(' ' + DOT + ' ');
  }
  function drawModels() {
    o('models').innerHTML = MODELS.map(function (m) { return '<button type="button" class="sp-m' + (m.id === st.model ? ' on' : '') + '" data-m="' + esc(m.id) + '"><b>' + esc(m.id) + '</b><span>' + esc(m.note) + '</span><span>' + esc([m.fmt + ' ' + gbs(qsize(m, 'original', 4)), m.hw, m.lic].join(' ' + DOT + ' ')) + '</span></button>'; }).join('');
    all('[data-m]').forEach(function (b) { b.onclick = function () {
      var v = b.getAttribute('data-m'); if (v === st.model) return;
      st.model = v; st.voiceList = DEFAULT_VOICES[v].slice(); st.vgroup = ''; persist(); drawModels(); header(); drawVoices();
    }; });
    o('device').innerHTML = DEVICES.map(function (d) { return '<button type="button" data-dv="' + esc(d) + '" class="' + (d === st.device ? 'on' : '') + '">' + esc(d.split(' (')[0]) + '</button>'; }).join('');
    all('[data-dv]').forEach(function (b) { b.onclick = function () { st.device = b.getAttribute('data-dv'); persist(); drawModels(); header(); }; });
    var m = BY[st.model], cpu = st.device === 'CPU', bytes = cpu ? 4 : m.gpu;   // Bark computes in FP16 on a GPU, the others in FP32
    o('quant').innerHTML = QUANTS.map(function (q) { return '<button type="button" data-qu="' + q[0] + '" class="' + (q[0] === st.quant ? 'on' : '') + '">' + q[1] + '<small>' + (q[0] === 'original' ? '' : U(8776) + ' ') + gbs(qsize(m, q[0], bytes)) + '</small></button>'; }).join('');
    all('[data-qu]').forEach(function (b) { b.onclick = function () { st.quant = b.getAttribute('data-qu'); persist(); drawModels(); header(); }; });
    o('qinfo').innerHTML = '<b>' + esc(m.id) + '</b> is stored in ' + m.fmt + ' (' + gbs(qsize(m, 'original', 4)) + ') and runs in ' + (bytes === 2 ? 'FP16 on the GPU' : 'FP32') + ': ' + gbs(qsize(m, 'original', bytes)) + ' of weights. '
      + (m.parts[0][1] < 0.6 ? 'It is mostly convolutions: 8-bit changes little. Keep Original.' : '8-bit makes it about ' + gbs(qsize(m, 'w8', bytes)) + ': worth it only when memory is short; the voice changes slightly.')
      + ' Quantized takes are kept apart from the original ones.';
    o('seed').value = st.seed;
  }
  o('seed').addEventListener('input', function () { st.seed = Math.max(0, Math.floor(+o('seed').value || 0)); persist(); });

  // ---------- step 1
  var tx = o('text');
  tx.value = st.text;
  function grow() { tx.style.height = 'auto'; tx.style.height = Math.min(200, tx.scrollHeight) + 'px'; }
  function syncText() {
    var n = String(st.text || '').trim().length;
    o('count').textContent = n ? n + ' character' + (n === 1 ? '' : 's') : '';
    o('go1').disabled = !n;
    all('[data-o="ideas"] .sp-chip').forEach(function (b, i) { b.classList.toggle('on', IDEAS[i][1] === st.text); });
  }
  tx.addEventListener('input', function () { st.text = tx.value; grow(); syncText(); persist(); });
  tx.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); start(); }
    else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (String(st.text).trim()) show(2); }
  });
  o('go1').onclick = function () { if (String(st.text).trim()) show(2); };
  IDEAS.forEach(function (it) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sp-chip'; b.textContent = it[0]; b.title = it[1];
    b.onclick = function () { st.text = it[1]; tx.value = it[1]; grow(); syncText(); persist(); };
    o('ideas').appendChild(b);
  });

  // ---------- step 2: voices
  function groups() { return VOICES[st.model] || []; }
  function voiceName(id) {
    var out = id; groups().forEach(function (g) { g[1].forEach(function (v) { if (v[0] === id) out = v[1] + ' (' + g[0] + ')'; }); }); return out;
  }
  function drawVoices() {
    var gs = groups();
    if (!gs.some(function (g) { return g[0] === st.vgroup; })) {
      var first = st.voiceList[0], hit = gs[0] && gs[0][0];
      gs.forEach(function (g) { g[1].forEach(function (v) { if (v[0] === first) hit = g[0]; }); });
      st.vgroup = hit;
    }
    o('vgroups').innerHTML = gs.map(function (g) {
      var n = g[1].filter(function (v) { return st.voiceList.indexOf(v[0]) >= 0; }).length;
      return '<button type="button" class="sp-chip' + (g[0] === st.vgroup ? ' on' : '') + '" data-g="' + esc(g[0]) + '">' + esc(g[0]) + (n ? ' &middot; ' + n : '') + '</button>';
    }).join('');
    all('[data-g]').forEach(function (b) { b.onclick = function () { st.vgroup = b.getAttribute('data-g'); persist(); drawVoices(); }; });
    var g = gs.filter(function (x) { return x[0] === st.vgroup; })[0] || gs[0];
    o('vglab').textContent = g ? g[0] : '';
    o('vgrid').innerHTML = g ? g[1].map(function (v) {
      return '<button type="button" class="sp-v' + (st.voiceList.indexOf(v[0]) >= 0 ? ' on' : '') + '" data-v="' + esc(v[0]) + '">' + esc(v[1]) + '<small>' + esc(v[0]) + '</small></button>';
    }).join('') : '';
    all('[data-v]').forEach(function (b) { b.onclick = function () {
      var id = b.getAttribute('data-v'), i = st.voiceList.indexOf(id);
      if (i >= 0) st.voiceList.splice(i, 1); else st.voiceList.push(id);
      persist(); drawVoices();
    }; });
    var box = o('vpicked'); box.innerHTML = '';
    if (!st.voiceList.length) { box.innerHTML = '<span class="sp-hint">No voice chosen: pick at least one.</span>'; }
    st.voiceList.forEach(function (id) {
      var t = document.createElement('span'); t.className = 'sp-tag'; t.title = id;
      t.innerHTML = '<span></span><button type="button" title="Remove">&times;</button>'; t.firstChild.textContent = voiceName(id);
      t.lastChild.onclick = function () { st.voiceList = st.voiceList.filter(function (x) { return x !== id; }); persist(); drawVoices(); };
      box.appendChild(t);
    });
    var n = st.voiceList.length * Math.max(1, +st.takes || 1);
    o('vcount').textContent = st.voiceList.length ? st.voiceList.length + ' voice' + (st.voiceList.length > 1 ? 's' : '') + ' ' + DOT + ' ' + n + ' take' + (n > 1 ? 's' : '') : '';
    o('takes').innerHTML = [1, 2, 3, 4].map(function (k) { return '<button type="button" data-t="' + k + '" class="' + (+st.takes === k ? 'on' : '') + '">' + k + '</button>'; }).join('');
    all('[data-t]').forEach(function (b) { b.onclick = function () { st.takes = +b.getAttribute('data-t'); persist(); drawVoices(); }; });
    var sp = BY[st.model].speed;
    o('speedbox').style.display = sp ? '' : 'none';
    o('speed').value = st.speed; o('speedv').textContent = (Math.round(st.speed * 100) / 100) + 'x';
    o('takeshint').textContent = st.model === 'Kokoro 82M' ? 'Kokoro reads the same way on every seed: more takes per voice only help with Bark and MMS-TTS.'
      : (sp ? 'Each extra take is a new reading from the next seed.' : 'Each extra take is a new reading from the next seed. For Bark, change the speed with the Speed slider of the effects.');
    o('go2').disabled = !st.voiceList.length;
  }
  o('speed').addEventListener('input', function () { st.speed = +o('speed').value; o('speedv').textContent = (Math.round(st.speed * 100) / 100) + 'x'; persist(); });
  o('go2').onclick = function () { if (st.voiceList.length) show(3); };

  // ---------- step 3: effects
  o('cats').innerHTML = CATALOGUE.map(function (g) { return '<button type="button" class="sp-chip" data-c="' + esc(g[0]) + '">' + esc(g[0]) + '</button>'; }).join('');
  all('[data-c]').forEach(function (b) { b.onclick = function () { st.category = b.getAttribute('data-c'); persist(); drawPresets(); }; });
  function drawPresets() {
    all('[data-c]').forEach(function (b) {
      var c = b.getAttribute('data-c'), n = [st.preset].concat(st.compareList).filter(function (p) { return CAT_OF[p] === c; }).length;
      b.classList.toggle('on', c === st.category); b.innerHTML = esc(c) + (n ? ' &middot; ' + n : '');
    });
    var g = CATALOGUE.filter(function (x) { return x[0] === st.category; })[0] || CATALOGUE[0];
    o('pgrid').innerHTML = g[1].map(function (p) {
      var on = p[0] === st.preset, cmp = st.compareList.indexOf(p[0]) >= 0;
      return '<div class="sp-p' + (on ? ' on' : '') + (cmp ? ' cmp' : '') + '" data-p0="' + esc(p[0]) + '" role="button" tabindex="0">' + esc(p[0]) + '<small>' + esc(p[1]) + '</small>'
        + '<button type="button" class="pl" title="' + (cmp ? 'Stop comparing' : 'Also render this preset, to compare') + '">' + (cmp ? '&times; compare' : '+ compare') + '</button></div>';
    }).join('');
    all('[data-p0]').forEach(function (d) {
      var name = d.getAttribute('data-p0');
      d.onclick = function (e) {
        if (e.target.classList.contains('pl')) {
          var i = st.compareList.indexOf(name); if (i >= 0) st.compareList.splice(i, 1); else st.compareList.push(name);
        } else { st.preset = name; st.compareList = st.compareList.filter(function (x) { return x !== name; }); }
        persist(); drawPresets();
      };
    });
    var box = o('ppicked'); box.innerHTML = '';
    var main = document.createElement('span'); main.className = 'sp-tag plain'; main.textContent = st.preset; main.title = DESC[st.preset]; box.appendChild(main);
    if (st.compareList.length) {
      var lab = document.createElement('span'); lab.textContent = 'compared with'; box.appendChild(lab);
      st.compareList.forEach(function (name) {
        var t = document.createElement('span'); t.className = 'sp-tag'; t.innerHTML = '<span></span><button type="button" title="Remove">&times;</button>'; t.firstChild.textContent = name; t.title = DESC[name];
        t.lastChild.onclick = function () { st.compareList = st.compareList.filter(function (x) { return x !== name; }); persist(); drawPresets(); };
        box.appendChild(t);
      });
    } else { var d0 = document.createElement('span'); d0.textContent = DESC[st.preset] || ''; box.appendChild(d0); }
    summary();
  }
  function fmtv(v, unit, def) { return (v === def && def === 0 && unit !== 'x') ? 'off' : (Math.round(v * 100) / 100) + unit; }
  var sliderHosts = SLIDERS.map(function (s) {
    var host = document.createElement('div'); host.className = 'sp-s';
    host.innerHTML = '<div><span>' + s[1] + '</span><b></b></div><input type="range" min="' + s[2] + '" max="' + s[3] + '" step="' + s[4] + '">';
    var r = host.querySelector('input'), b = host.querySelector('b');
    r.value = st[s[0]]; b.textContent = fmtv(+st[s[0]], s[6], s[5]);
    r.addEventListener('input', function () { st[s[0]] = Number(r.value); b.textContent = fmtv(+r.value, s[6], s[5]); persist(); adjCount(); });
    r.addEventListener('dblclick', function () { st[s[0]] = s[5]; r.value = s[5]; b.textContent = fmtv(s[5], s[6], s[5]); persist(); adjCount(); });
    host._reset = function () { st[s[0]] = s[5]; r.value = s[5]; b.textContent = fmtv(s[5], s[6], s[5]); };
    o('sliders').appendChild(host); return host;
  });
  var toggleHosts = TOGGLES.map(function (t) {
    var l = document.createElement('label'); l.innerHTML = '<input type="checkbox"> ' + t[1];
    var c = l.querySelector('input'); c.checked = !!st[t[0]];
    c.addEventListener('change', function () { st[t[0]] = c.checked; persist(); adjCount(); });
    l._reset = function () { st[t[0]] = false; c.checked = false; };
    o('toggles').appendChild(l); return l;
  });
  var rst = document.createElement('button'); rst.type = 'button'; rst.className = 'sp-chip'; rst.textContent = 'Reset fine-tuning'; rst.style.marginLeft = 'auto';
  rst.onclick = function () { sliderHosts.concat(toggleHosts).forEach(function (h) { h._reset(); }); persist(); adjCount(); };
  o('toggles').appendChild(rst);
  function adjCount() {
    var n = SLIDERS.filter(function (s) { return +st[s[0]] !== s[5]; }).length + TOGGLES.filter(function (t) { return st[t[0]]; }).length;
    o('adj').querySelector('summary').textContent = 'Fine-tune, on top of the preset' + (n ? ' ' + DOT + ' ' + n + ' change' + (n > 1 ? 's' : '') : '') + ' (double-click a slider to reset it)';
    summary();
  }
  function summary() {
    var takes = st.voiceList.length * Math.max(1, +st.takes || 1), versions = 1 + st.compareList.length;
    o('sum').textContent = takes + ' take' + (takes > 1 ? 's' : '') + (versions > 1 ? ' ' + U(215) + ' ' + versions + ' presets' : '') + ' ' + DOT + ' ' + st.model;
  }

  // ---------- run
  function params() {
    var tts = { text: String(st.text || '').trim(), model: st.model, voices: st.voiceList.join(', '), takes: Math.max(1, Math.floor(+st.takes || 1)), seed: Math.max(0, Math.floor(+st.seed || 0)), speed: +st.speed || 1, device: st.device, use_cache: true, quant: QV[st.quant] };
    var fx = { preset: st.preset, compare: st.compareList.length ? [st.preset].concat(st.compareList).join(', ') : '', speed: +st.fspeed || 1 };
    SLIDERS.forEach(function (s) { if (s[0] !== 'fspeed') fx[s[0]] = +st[s[0]] || 0; });
    fx.echo_feedback = +st.echo_feedback;
    TOGGLES.forEach(function (t) { fx[t[0]] = !!st[t[0]]; });
    var out = {}; out[TTS] = tts; out[FX] = fx; return out;
  }
  function say(t) { msg = t; o('msg').textContent = t; o('msg').style.display = t ? '' : 'none'; }
  function start() {
    if (busy) return;
    if (ctx.run && ctx.run.active) { say('Run #' + ctx.run.id + ' is still going: the next one can start when it ends.'); show('run'); return; }
    if (!String(st.text || '').trim()) { show(1); return; }
    if (!st.voiceList.length) { show(2); return; }
    say(''); busy = true;
    lastRun = { model: st.model, voices: st.voiceList.length, takes: st.voiceList.length * Math.max(1, +st.takes || 1), preset: st.preset, compare: st.compareList.length };
    persist(true); show('run');
    ctx.run({ params: params() }).then(function () { busy = false; refresh(); }, function (e) { busy = false; say(e && e.message ? e.message : 'Could not start the run.'); show(3); });
  }
  o('go3').onclick = start;
  o('revoice').onclick = function () { show(2); };
  o('newtext').onclick = function () { st.text = ''; tx.value = ''; grow(); syncText(); persist(); show(1); };
  o('refx').onclick = function () { show(3); };
  o('badge').onclick = function () { show('run'); };
  ctx.el.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && gear) setGear(false);
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target !== tx) { e.preventDefault(); start(); }
  });

  function items() {
    var a = [];
    ((ctx.input('status') || {}).stream || []).forEach(function (it) { if (it.channel === 'studio_status' && it.data && typeof it.data === 'object') a.push(it.data); });
    return a;
  }
  var active = false;
  function refresh() {
    active = !!(busy || (ctx.run && ctx.run.active));
    var its = items(), last = its.length ? its[its.length - 1] : null;
    var failed = !active && ctx.run && ['failed', 'canceled', 'lost'].indexOf(ctx.run.status) >= 0;
    var done = !active && ctx.run && ctx.run.status === 'succeeded';
    var pct = done ? 100 : last ? (last.block === 'fx' ? 90 + 0.1 * (+last.percent || 0) : 0.9 * (+last.percent || 0)) : 0;
    o('badge').style.display = active && page !== 'run' ? '' : 'none';
    o('badge').textContent = active && ctx.run && ctx.run.id ? 'Run #' + ctx.run.id + ' ' + DOT + ' ' + Math.round(pct) + '%' : 'speaking';
    o('go3').disabled = active;
    o('after').style.display = active ? 'none' : '';
    o('pulse').style.display = active ? '' : 'none';
    o('rkick').textContent = ctx.run && ctx.run.id ? 'Run #' + ctx.run.id + (ctx.run.status ? ' ' + DOT + ' ' + ctx.run.status : '') : 'Starting';
    o('rphase').textContent = failed ? 'Run ' + ctx.run.status : done ? 'Done' : active ? (last && last.block === 'fx' ? 'Applying the effects' + ELL : 'Speaking' + ELL) : 'Ready';
    o('rdetail').textContent = failed ? (last && last.message ? last.message : 'Open the run log for the details.') : done ? 'Listen to the takes, compare the effects, keep the best.' : last ? last.message : (active ? 'Waiting for a worker' + ELL : '');
    o('bar').style.width = Math.round(pct) + '%'; o('pct').textContent = Math.round(pct) + '%';
    var tags = [];
    if (lastRun) { tags.push(lastRun.model); tags.push(lastRun.takes + ' take' + (lastRun.takes > 1 ? 's' : '')); tags.push(lastRun.preset + (lastRun.compare ? ' +' + lastRun.compare : '')); }
    its.forEach(function (d) { var m = /on (NVIDIA [A-Za-z0-9 ]+?|CPU)(?= in | \(|\.|,|$)/.exec(d.message || ''); if (m) tags.device = m[1]; });
    if (tags.device) tags.push(tags.device);
    o('rsum').innerHTML = tags.map(function (t) { return '<span class="sp-tag plain">' + esc(t) + '</span>'; }).join('');
    var seen = {}, ev = [];
    its.forEach(function (d) { if (d.message && !seen[d.message]) { seen[d.message] = 1; ev.push(d.message); } });
    o('events').innerHTML = '';
    ev.slice(-6).reverse().forEach(function (t) { var x = document.createElement('div'); x.textContent = DOT + ' ' + t; o('events').appendChild(x); });
    if (active) kick();
  }
  function theme() { root.classList.toggle('dk', ctx.theme === 'dark'); }
  ctx.on('update', function () { theme(); refresh(); });
  ctx.on('run', function () { if (ctx.run && ctx.run.active && page !== 'run') show('run'); else refresh(); });
  try { ctx.on('theme', theme); } catch (e) {}
  timers.push(setInterval(theme, 1500));

  // ---------- wavy rings around the logo: fast while speaking, with the voice while a take plays
  var lg = o('logo'), cv = document.createElement('canvas'); cv.className = 'sp-ring'; root.insertBefore(cv, lg.nextSibling);
  var g2 = cv.getContext('2d'), raf = 0, lastF = 0, lastT = performance.now(), energy = 0, ph = [0, 0, 0], sm = [0, 0, 0], lvl = { at: 0, b: [0, 0, 0], l: 0 };
  try { ctx.on('peer', function (topic, d) { if (topic !== 'ttm-level' || !d) return; lvl.at = d.stop ? 0 : performance.now(); lvl.b = d.b || [0, 0, 0]; lvl.l = +d.l || 0; kick(); }); } catch (e) {}
  function drawRing(mus) {
    var b = root.getBoundingClientRect(), dpr = window.devicePixelRatio || 1, W = Math.round(b.width * dpr), H = Math.round(b.height * dpr);
    if (!W || !H) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    g2.clearRect(0, 0, W, H);
    var lb = lg.style.display === 'block' ? lg.getBoundingClientRect() : null; if (lb && (!lb.width || !lb.height)) lb = null;
    var cx = (lb ? lb.left + lb.width / 2 - b.left : b.width / 2) * dpr, cy = (lb ? lb.top + lb.height / 2 - b.top : b.height / 2) * dpr;
    var R = (lb ? Math.max(lb.width, lb.height) / 2 * 1.08 + 16 : Math.min(b.width, b.height) * 0.24) * dpr, e = energy;
    var cols = ['255,255,255', '255,190,225', '190,205,255'];
    for (var k = 2; k >= 0; k--) {
      var amp = (mus ? 3 + 46 * sm[k] : 4 + 18 * e) * dpr, rk = R + k * 11 * dpr + (mus ? 14 * sm[0] * dpr : 0), p = ph[k];
      g2.beginPath();
      for (var i = 0; i <= 200; i++) {
        var a = i / 200 * Math.PI * 2;
        var w = Math.sin(a * (5 + k) + p) * 0.55 + Math.sin(a * (9 + 2 * k) - p * 1.4) * 0.3 + Math.sin(a * 3 + p * 0.45 + k * 2) * 0.15;
        var r = rk + w * amp, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        if (i) g2.lineTo(x, y); else g2.moveTo(x, y);
      }
      g2.closePath();
      g2.strokeStyle = 'rgba(' + cols[k] + ',' + ((k ? 0.45 : 0.85) * e).toFixed(3) + ')';
      g2.lineWidth = (k ? 1.6 : 2.6) * dpr; g2.shadowColor = 'rgba(255,255,255,.55)'; g2.shadowBlur = (k ? 6 : 16) * dpr * e;
      g2.stroke();
    }
  }
  function frame(now) {
    raf = 0; if (!alive || !cv.isConnected) return;
    var dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
    var gen = active && page === 'run', mus = !gen && now - lvl.at < 400;
    for (var k = 0; k < 3; k++) { var tg = mus ? (+lvl.b[k] || 0) : 0; sm[k] += (tg - sm[k]) * (tg > sm[k] ? 0.55 : 0.15); }
    var want = gen ? 1 : mus ? 0.45 + 0.55 * Math.min(1, lvl.l * 2.5) : 0;
    energy += (want - energy) * (want > energy ? 0.08 : 0.05);
    var speed = gen ? 3.4 : mus ? 1 + 6 * lvl.l : 1.5;
    for (k = 0; k < 3; k++) ph[k] += dt * speed * (1 + k * 0.3);
    if (energy > 0.01) { if (now - lastF > 30) { lastF = now; drawRing(mus); } } else { energy = 0; g2.clearRect(0, 0, cv.width, cv.height); }
    if (gen || mus || energy > 0) raf = requestAnimationFrame(frame);
  }
  function kick() { if (alive && !raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }
  function oneLogo() {                              // only this logo: hide any other copy drawn in this frame
    try {
      Array.prototype.forEach.call(document.querySelectorAll('img'), function (im) {
        if (im === lg || root.contains(im) && !im.classList.contains('sp-logo')) return;
        if (im.classList.contains('sp-logo') || im.classList.contains('vs-logo') || /esacode-logo/i.test(im.currentSrc || im.src || '') || (lg.src && im.src === lg.src)) im.style.display = 'none';
      });
    } catch (e) {}
  }
  timers.push(setInterval(function () { kick(); oneLogo(); }, 400));
  window.__speechStudio = { dispose: function () {
    alive = false; timers.forEach(clearInterval); if (raf) cancelAnimationFrame(raf); raf = 0;
    try { if (root && root.parentNode) root.parentNode.removeChild(root); } catch (e) {}
  } };

  try {
    var lgA = ctx.assets && ctx.assets.find(['textures/esacode-logo.png', 'esacode-logo.png']);
    if (lgA) Promise.resolve(ctx.assets.url(lgA)).then(function (u) { if (u) { lg.src = u; lg.style.display = 'block'; } }).catch(function () {});
  } catch (e) {}

  header(); syncText(); grow(); adjCount(); theme();
  if (ctx.run && ctx.run.active) page = 'run';
  if (page === 'run' && !(ctx.run && ctx.run.id)) page = 1;
  show(page);
}
