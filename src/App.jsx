import { useState, useEffect, useRef, useCallback } from "react";

// ─── Styles ───────────────────────────────────────────────────────────────────
const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=IM+Fell+English:ital@0;1&display=swap');`;
const styleTag = document.createElement("style");
styleTag.innerHTML = `
  ${FONTS}
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #060608; --surface: #0c0c0f; --border: #181820;
    --text: #b8b8c0; --text-dim: #303038; --text-bright: #eeeef4;
    --accent: #c8b89a; --danger: #7a3030; --glow: rgba(200,184,154,0.07);
  }
  body { background: var(--bg); color: var(--text); font-family: 'Courier Prime', monospace; overflow-x: hidden; }

  /* ── Layout ── */
  .app { min-height: 100vh; display: flex; flex-direction: column; max-width: 680px; margin: 0 auto; padding: 0 24px; }
  .header { padding: 44px 0 28px; border-bottom: 1px solid var(--border); margin-bottom: 36px; }
  .header h1 { font-family: 'IM Fell English', serif; font-size: 26px; font-weight: 400; color: var(--text-bright); letter-spacing: 0.02em; margin-bottom: 6px; }
  .header p { font-size: 11px; color: var(--text-dim); letter-spacing: 0.14em; text-transform: uppercase; }
  .tab-row { display: flex; gap: 0; margin-bottom: 32px; border-bottom: 1px solid var(--border); }
  .tab { background: none; border: none; color: var(--text-dim); font-family: 'Courier Prime', monospace; font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; padding: 10px 20px 10px 0; cursor: pointer; transition: color 0.2s; position: relative; }
  .tab.active { color: var(--accent); }
  .tab.active::after { content: ''; position: absolute; bottom: -1px; left: 0; right: 20px; height: 1px; background: var(--accent); }
  .tab:hover { color: var(--text); }
  .tab-count { margin-left: 5px; font-size: 10px; color: var(--text-dim); }

  /* ── Compose ── */
  .compose-wrap { position: relative; margin-bottom: 10px; }
  .compose-area { width: 100%; min-height: 110px; background: var(--surface); border: 1px solid var(--border); color: var(--text-bright); font-family: 'Courier Prime', monospace; font-size: 15px; line-height: 1.7; padding: 18px 18px 18px 18px; resize: none; outline: none; transition: border-color 0.3s; letter-spacing: 0.01em; }
  .compose-area:focus { border-color: #252530; }
  .compose-area::placeholder { color: var(--text-dim); font-style: italic; }
  .compose-footer { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; gap: 16px; }
  .char-count { font-size: 11px; color: var(--text-dim); letter-spacing: 0.1em; transition: color 0.3s; }
  .btn-row { display: flex; gap: 10px; }
  .btn { background: none; border: 1px solid var(--border); color: var(--text-dim); font-family: 'Courier Prime', monospace; font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; padding: 8px 16px; cursor: pointer; transition: all 0.2s; }
  .btn:hover { border-color: var(--accent); color: var(--accent); }
  .btn.primary { border-color: var(--accent); color: var(--accent); }
  .btn.primary:hover { background: var(--glow); }
  .btn:disabled { opacity: 0.25; cursor: default; }
  .whisper-btn { font-size: 10px; opacity: 0.7; }
  .contagion-words { margin-top: 14px; min-height: 20px; display: flex; flex-wrap: wrap; gap: 6px; }
  .contagion-word { font-family: 'IM Fell English', serif; font-size: 12px; font-style: italic; letter-spacing: 0.04em; animation: wordFloat 0.5s ease; opacity: 0.55; cursor: pointer; transition: opacity 0.2s; }
  .contagion-word:hover { opacity: 0.9; }
  @keyframes wordFloat { from { opacity: 0; transform: translateY(4px); } to { opacity: 0.55; transform: translateY(0); } }

  /* ── Void canvas ── */
  .void-canvas { position: fixed; inset: 0; pointer-events: none; z-index: 1; overflow: hidden; }
  .void-canvas.interactive { pointer-events: all; }

  /* Atmosphere overlay */
  .void-atmosphere { position: fixed; inset: 0; pointer-events: none; z-index: 0; transition: background 4s ease; }

  /* Star (empty room) */
  .void-star { position: fixed; top: 50%; left: 50%; transform: translate(-50%,-50%); pointer-events: none; z-index: 2; }
  .void-star-dot { width: 3px; height: 3px; border-radius: 50%; background: #c8b89a; animation: starPulse 3s ease infinite; }
  @keyframes starPulse { 0%,100% { opacity: 0.2; box-shadow: 0 0 4px 1px rgba(200,184,154,0.1); } 50% { opacity: 0.7; box-shadow: 0 0 12px 3px rgba(200,184,154,0.25); } }

  /* Echo splats */
  .echo-splat { position: absolute; pointer-events: none; border-radius: 50%; animation: echoFade 10s ease forwards; }
  @keyframes echoFade { 0% { opacity: 0.18; } 100% { opacity: 0; } }

  /* Floating messages */
  .floating-msg { position: absolute; pointer-events: all; max-width: 280px; transition: left 8s cubic-bezier(0.25,0.46,0.45,0.94), top 8s cubic-bezier(0.25,0.46,0.45,0.94); }
  .floating-msg-inner { position: relative; animation: floatIn 1.4s cubic-bezier(0.16,1,0.3,1) forwards; }
  @keyframes floatIn { from { opacity: 0; transform: translateY(14px) scale(0.95); } to { opacity: 1; transform: translateY(0) scale(1); } }
  @keyframes dissolve { 0% { opacity: 1; filter: blur(0); } 50% { opacity: 0.18; filter: blur(2px); } 100% { opacity: 0; filter: blur(10px); transform: scale(1.04); } }
  .floating-msg.dissolving .floating-msg-inner { animation: dissolve 2.6s ease forwards; pointer-events: none; }
  .floating-msg-text { font-family: 'IM Fell English', serif; font-size: 14px; line-height: 1.9; letter-spacing: 0.025em; white-space: pre-wrap; word-break: break-word; font-style: italic; transition: font-size 1s linear, opacity 1s linear, filter 1s linear; }
  .floating-msg-text.whisper { font-size: 11px !important; opacity: 0.45 !important; }

  /* Resonance glow */
  .floating-msg.resonating .floating-msg-inner::after { content: ''; position: absolute; inset: -8px; border-radius: 4px; opacity: 0.15; animation: resonateGlow 1.5s ease; pointer-events: none; }
  @keyframes resonateGlow { 0%,100% { opacity: 0; } 50% { opacity: 0.3; } }

  /* Ghost @mention tag */
  .ghost-tag { text-decoration: line-through; opacity: 0.5; }

  /* Typing ghost */
  .typing-ghost { position: absolute; pointer-events: none; max-width: 280px; }
  .typing-ghost-text { font-family: 'IM Fell English', serif; font-size: 13px; line-height: 1.85; letter-spacing: 0.025em; white-space: pre-wrap; word-break: break-word; font-style: italic; animation: ghostPulse 2s ease infinite; }
  @keyframes ghostPulse { 0%,100% { opacity: 0.12; } 50% { opacity: 0.28; } }
  .typing-cursor { display: inline-block; width: 6px; height: 12px; margin-left: 2px; vertical-align: middle; animation: blink 1s step-end infinite; opacity: 0.55; }
  @keyframes blink { 50% { opacity: 0; } }

  /* TTL ring */
  .floating-ttl-ring { position: absolute; top: -8px; right: -8px; width: 14px; height: 14px; }
  .floating-ttl-ring circle { fill: none; stroke: #181820; stroke-width: 1.5; }
  .floating-ttl-ring .progress { fill: none; stroke-width: 1.5; stroke-linecap: round; transform: rotate(-90deg); transform-origin: 50% 50%; transition: stroke-dashoffset 1s linear; opacity: 0.45; }

  /* Resonance button */
  .resonate-btn { display: block; margin-top: 6px; background: none; border: none; font-family: 'Courier Prime', monospace; font-size: 9px; letter-spacing: 0.15em; text-transform: uppercase; cursor: pointer; opacity: 0; transition: opacity 0.2s; padding: 0; }
  .floating-msg:hover .resonate-btn { opacity: 0.4; }
  .resonate-btn:hover { opacity: 0.8 !important; }

  /* Static list */
  .section-label { font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; color: var(--text-dim); margin-bottom: 20px; }
  .message-list { display: flex; flex-direction: column; }
  .message-item { border-top: 1px solid var(--border); padding: 18px 0; animation: listFadeIn 0.6s ease forwards; }
  .message-item:last-child { border-bottom: 1px solid var(--border); }
  @keyframes listFadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes listDissolve { 0% { opacity: 1; } 100% { opacity: 0; filter: blur(3px); } }
  .message-item.dissolving { animation: listDissolve 1.8s ease forwards; pointer-events: none; }
  .message-text { font-family: 'IM Fell English', serif; font-size: 14px; font-style: italic; line-height: 1.8; letter-spacing: 0.01em; margin-bottom: 10px; white-space: pre-wrap; word-break: break-word; }
  .message-meta { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .message-time { font-size: 10px; color: var(--text-dim); letter-spacing: 0.12em; }
  .message-ttl { font-size: 10px; color: var(--text-dim); display: flex; align-items: center; gap: 6px; }
  .ttl-bar { width: 50px; height: 1px; background: var(--border); position: relative; overflow: hidden; }
  .ttl-fill { position: absolute; top: 0; left: 0; height: 100%; transition: width 1s linear; }

  /* Modal */
  .overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.9); display: flex; align-items: center; justify-content: center; z-index: 100; animation: listFadeIn 0.3s ease; }
  .modal { background: var(--bg); border: 1px solid var(--border); padding: 32px; max-width: 460px; width: calc(100% - 48px); }
  .modal h2 { font-family: 'IM Fell English', serif; font-size: 19px; font-weight: 400; color: var(--text-bright); margin-bottom: 8px; }
  .modal p { font-size: 12px; color: var(--text-dim); line-height: 1.7; margin-bottom: 20px; letter-spacing: 0.04em; }
  .link-box { background: var(--surface); border: 1px solid var(--border); padding: 10px 14px; font-size: 11px; color: var(--accent); letter-spacing: 0.04em; word-break: break-all; margin-bottom: 18px; cursor: text; user-select: all; }
  .modal-footer { display: flex; justify-content: flex-end; gap: 10px; align-items: center; }
  .copied-badge { font-size: 10px; color: var(--accent); letter-spacing: 0.1em; }

  /* Private view */
  .private-view { padding: 80px 0; text-align: center; }
  .ghost-msg { font-family: 'IM Fell English', serif; font-size: 21px; font-weight: 400; line-height: 1.85; margin-bottom: 28px; font-style: italic; max-width: 460px; margin-left: auto; margin-right: auto; animation: listFadeIn 1.2s ease; }
  .private-warning { font-size: 10px; color: var(--text-dim); letter-spacing: 0.14em; text-transform: uppercase; animation: ghostPulse 2.5s ease infinite; }

  /* Misc */
  .burn-notice { position: fixed; top: 20px; right: 20px; background: var(--danger); color: #f0b0b0; font-size: 10px; letter-spacing: 0.15em; text-transform: uppercase; padding: 7px 12px; z-index: 200; animation: listFadeIn 0.3s ease, fadeNotice 0.5s ease 2.2s forwards; }
  @keyframes fadeNotice { to { opacity: 0; } }
  .void-hint { position: fixed; bottom: 32px; left: 50%; transform: translateX(-50%); font-size: 10px; color: var(--text-dim); letter-spacing: 0.2em; text-transform: uppercase; pointer-events: none; z-index: 2; animation: ghostPulse 3.5s ease infinite; white-space: nowrap; }
  .noise { position: fixed; inset: 0; pointer-events: none; opacity: 0.018; background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); background-size: 128px; z-index: 999; }
  .empty-state { padding: 40px 0; text-align: center; color: var(--text-dim); font-size: 12px; letter-spacing: 0.1em; font-style: italic; }
  .cursor-blink { display: inline-block; width: 7px; height: 13px; background: var(--accent); margin-left: 2px; vertical-align: middle; animation: blink 1s step-end infinite; }

  /* Night gate */
  .night-gate { position: fixed; inset: 0; background: var(--bg); display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 500; gap: 20px; }
  .night-gate h2 { font-family: 'IM Fell English', serif; font-size: 22px; font-weight: 400; color: var(--text-dim); letter-spacing: 0.04em; font-style: italic; }
  .night-gate p { font-size: 11px; color: var(--text-dim); letter-spacing: 0.18em; text-transform: uppercase; }
  .night-clock { font-family: 'Courier Prime', monospace; font-size: 28px; color: #2a2a35; letter-spacing: 0.08em; }

  /* Counter */
  .total-counter { position: fixed; bottom: 20px; right: 24px; font-size: 10px; color: var(--text-dim); letter-spacing: 0.12em; pointer-events: none; z-index: 5; }

  /* Sala message (from la sala) */
  .sala-msg { font-style: italic; opacity: 0.55; }

  /* ── Welcome screen ── */
  .welcome { position: fixed; inset: 0; background: var(--bg); z-index: 600; display: flex; align-items: center; justify-content: center; padding: 24px; animation: welcomeIn 0.8s ease forwards; }
  @keyframes welcomeIn { from { opacity: 0; } to { opacity: 1; } }
  .welcome.leaving { animation: welcomeOut 0.9s ease forwards; }
  @keyframes welcomeOut { from { opacity: 1; transform: scale(1); } to { opacity: 0; transform: scale(1.015); } }

  .welcome-inner { max-width: 480px; width: 100%; }
  .welcome-title { font-family: 'IM Fell English', serif; font-size: 42px; font-weight: 400; color: var(--text-bright); letter-spacing: 0.01em; margin-bottom: 6px; line-height: 1; }
  .welcome-sub { font-size: 11px; color: var(--text-dim); letter-spacing: 0.2em; text-transform: uppercase; margin-bottom: 48px; }

  .welcome-rules { list-style: none; margin-bottom: 48px; display: flex; flex-direction: column; gap: 0; }
  .welcome-rule { display: flex; gap: 20px; padding: 16px 0; border-top: 1px solid var(--border); align-items: flex-start; }
  .welcome-rule:last-child { border-bottom: 1px solid var(--border); }
  .welcome-rule-icon { font-size: 13px; color: var(--accent); opacity: 0.7; min-width: 18px; margin-top: 1px; font-style: normal; }
  .welcome-rule-text { display: flex; flex-direction: column; gap: 3px; }
  .welcome-rule-title { font-size: 12px; color: var(--text-bright); letter-spacing: 0.06em; }
  .welcome-rule-desc { font-size: 11px; color: var(--text-dim); letter-spacing: 0.04em; line-height: 1.6; }

  .welcome-enter { background: none; border: 1px solid var(--accent); color: var(--accent); font-family: 'Courier Prime', monospace; font-size: 12px; letter-spacing: 0.2em; text-transform: uppercase; padding: 14px 36px; cursor: pointer; transition: all 0.25s; width: 100%; }
  .welcome-enter:hover { background: var(--glow); letter-spacing: 0.26em; }

  .welcome-footer { margin-top: 20px; font-size: 10px; color: var(--text-dim); letter-spacing: 0.1em; text-align: center; opacity: 0.6; }

  /* ── Legibilidad mejorada de mensajes flotantes ── */
  .floating-msg-text { text-shadow: 0 0 20px rgba(0,0,0,0.9), 0 0 40px rgba(0,0,0,0.7), 0 2px 4px rgba(0,0,0,1); }
  .floating-msg-bg { position: absolute; inset: -10px -14px; background: radial-gradient(ellipse at center, rgba(6,6,8,0.75) 0%, transparent 75%); pointer-events: none; z-index: -1; border-radius: 4px; }
`;
document.head.appendChild(styleTag);

// ─── Constants ────────────────────────────────────────────────────────────────
const MAX_CHARS = 77;
const MSG_LIFETIME = 90;
const WHISPER_LIFETIME = 8;
const CIRC = 31.4;
const ROOM_KEY = "efimero_room";
const TYPING_KEY = "efimero_typing";
const COUNTER_KEY = "efimero_total";
const SALA_KEY = "efimero_sala_ts";
const ECHOES_KEY = "efimero_echoes";

const USER_PALETTE = [
  "#a8c4d4","#b8d4b0","#d4b8a8","#c4a8d4","#d4caa8",
  "#a8d4cc","#d4a8b8","#b8c4d8","#c8d4a8","#d4b4a0",
];

const generateId = () => Math.random().toString(36).slice(2, 10);
const formatTime = ts => new Date(ts).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });

const colorCache = {};
let colorIdx = 0;
const getAuthorColor = id => {
  if (!colorCache[id]) { colorCache[id] = USER_PALETTE[colorIdx % USER_PALETTE.length]; colorIdx++; }
  return colorCache[id];
};

const getRoom = () => { try { return JSON.parse(sessionStorage.getItem(ROOM_KEY)) || []; } catch { return []; } };
const saveRoom = ms => { try { sessionStorage.setItem(ROOM_KEY, JSON.stringify(ms)); } catch {} };
const getTyping = () => { try { return JSON.parse(sessionStorage.getItem(TYPING_KEY)) || {}; } catch { return {}; } };
const saveTyping = d => { try { sessionStorage.setItem(TYPING_KEY, JSON.stringify(d)); } catch {} };
const getEchoes = () => { try { return JSON.parse(sessionStorage.getItem(ECHOES_KEY)) || []; } catch { return []; } };
const saveEchoes = e => { try { sessionStorage.setItem(ECHOES_KEY, JSON.stringify(e)); } catch {} };

const getTotal = () => { try { return parseInt(localStorage.getItem(COUNTER_KEY) || "0"); } catch { return 0; } };
const incTotal = () => { try { localStorage.setItem(COUNTER_KEY, String(getTotal() + 1)); } catch {} };

const posCache = {};
const getPos = id => {
  if (!posCache[id]) posCache[id] = { x: 8 + Math.random() * 60, y: 16 + Math.random() * 54 };
  return posCache[id];
};

// Night gate: only open 23:00 – 05:00
// For demo we disable this — set NIGHT_MODE = true to enable
const NIGHT_MODE = false;
const isNightOpen = () => {
  if (!NIGHT_MODE) return true;
  const h = new Date().getHours();
  return h >= 23 || h < 5;
};
const timeUntilNight = () => {
  const now = new Date();
  const h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();
  const totalSecs = h * 3600 + m * 60 + s;
  const openSecs = 23 * 3600;
  const diff = totalSecs < openSecs ? openSecs - totalSecs : (24 * 3600 - totalSecs + openSecs);
  const hh = Math.floor(diff / 3600), mm = Math.floor((diff % 3600) / 60), ss = diff % 60;
  return `${String(hh).padStart(2,"0")}:${String(mm).padStart(2,"0")}:${String(ss).padStart(2,"0")}`;
};

// Word similarity (simple shared words)
const sharedWords = (a, b) => {
  const stopWords = new Set(["de","la","el","en","que","y","a","lo","se","un","una","no","es","con","por","para","del","al","su","las","los","más","como","pero","si","me","te","le","mi","tu","ya","hay"]);
  const words = t => t.toLowerCase().split(/\s+/).filter(w => w.length > 3 && !stopWords.has(w));
  const wa = new Set(words(a)); const wb = new Set(words(b));
  return [...wa].filter(w => wb.has(w)).length;
};

// ─── Audio ────────────────────────────────────────────────────────────────────
let audioCtx = null;
const getCtx = () => { if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)(); return audioCtx; };

const playChime = (color, whisper = false) => {
  try {
    const ctx = getCtx();
    if (ctx.state === "suspended") ctx.resume();
    const hue = parseInt(color.slice(1), 16) % 360;
    const base = 180 + (hue / 360) * 520;
    const now = ctx.currentTime;
    const vol = whisper ? 0.3 : 1;
    [1, 1.498, 2, 2.667, 4].forEach((r, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const pan = ctx.createStereoPanner();
      osc.type = "sine";
      osc.frequency.setValueAtTime(base * r, now);
      osc.frequency.exponentialRampToValueAtTime(base * r * 0.993, now + 4);
      const v = (0.05 / (i + 1)) * (i < 2 ? 1.4 : 1) * vol;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(v, now + 0.05 + i * 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2 + i * 0.5);
      pan.pan.value = (Math.random() * 2 - 1) * 0.55;
      osc.connect(gain); gain.connect(pan); pan.connect(ctx.destination);
      osc.start(now); osc.stop(now + 3.5);
    });
    // shimmer
    const sz = ctx.sampleRate * 0.3;
    const buf = ctx.createBuffer(1, sz, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < sz; i++) d[i] = (Math.random()*2-1) * Math.pow(1-i/sz,3);
    const ns = ctx.createBufferSource(); ns.buffer = buf;
    const ng = ctx.createGain(); const flt = ctx.createBiquadFilter();
    flt.type = "bandpass"; flt.frequency.value = base * 2.5; flt.Q.value = 3.5;
    ng.gain.setValueAtTime(0.01 * vol, now); ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    ns.connect(flt); flt.connect(ng); ng.connect(ctx.destination); ns.start(now);
  } catch {}
};

const playResonance = (colorA, colorB) => {
  try {
    const ctx = getCtx();
    if (ctx.state === "suspended") ctx.resume();
    const now = ctx.currentTime;
    [colorA, colorB].forEach((c, ci) => {
      const hue = parseInt(c.slice(1), 16) % 360;
      const freq = 280 + (hue / 360) * 300;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine"; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.1 + ci * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 2.5);
    });
  } catch {}
};

// ─── Components ───────────────────────────────────────────────────────────────

// ─── Welcome Screen ───────────────────────────────────────────────────────────
function WelcomeScreen({ onEnter }) {
  const [leaving, setLeaving] = useState(false);
  const handleEnter = () => {
    setLeaving(true);
    setTimeout(onEnter, 850);
  };

  const rules = [
    { icon: "◌", title: "los mensajes flotan", desc: "cada texto aparece en el vacío de la sala, visible para todos los que estén presentes en ese momento." },
    { icon: "◎", title: "todo desaparece", desc: "al cerrar la pestaña, tus mensajes se destruyen. nadie los podrá leer después. no hay historial." },
    { icon: "◐", title: "cada persona tiene su color", desc: "tu color es tuyo y es fijo. los demás te reconocen por él sin saber quién sos." },
    { icon: "◑", title: "podés susurrar", desc: "un susurro dura solo 8 segundos. aparece más pequeño, más tenue. casi no se puede leer." },
    { icon: "◒", title: "podés resonar", desc: "pasá el mouse sobre el mensaje de alguien y presioná resonar. los dos mensajes se acercan. un sonido los une brevemente." },
    { icon: "@", title: "podés escribirle a quien no está", desc: "empezá con @nombre. el nombre aparecerá tachado en la sala. para los mensajes que nunca llegan." },
  ];

  return (
    <div className={`welcome ${leaving ? "leaving" : ""}`}>
      <div className="noise" />
      <div className="welcome-inner">
        <h1 className="welcome-title">efímero</h1>
        <p className="welcome-sub">una sala donde las palabras no duran</p>

        <ul className="welcome-rules">
          {rules.map((r, i) => (
            <li key={i} className="welcome-rule" style={{ animationDelay: `${i * 0.06}s` }}>
              <span className="welcome-rule-icon">{r.icon}</span>
              <div className="welcome-rule-text">
                <span className="welcome-rule-title">{r.title}</span>
                <span className="welcome-rule-desc">{r.desc}</span>
              </div>
            </li>
          ))}
        </ul>

        <button className="welcome-enter" onClick={handleEnter}>
          entrar
        </button>
        <p className="welcome-footer">no se guarda nada · no hay cuentas · no hay rastro</p>
      </div>
    </div>
  );
}


function NightGate() {
  const [countdown, setCountdown] = useState(timeUntilNight());
  useEffect(() => { const id = setInterval(() => setCountdown(timeUntilNight()), 1000); return () => clearInterval(id); }, []);
  return (
    <div className="night-gate">
      <div className="void-star-dot" style={{ width: 4, height: 4 }} />
      <h2>la sala solo abre de noche</h2>
      <div className="night-clock">{countdown}</div>
      <p>volvé a las 23:00</p>
    </div>
  );
}

function TTLRing({ createdAt, color, lifetime }) {
  const [pct, setPct] = useState(1);
  useEffect(() => {
    const tick = () => setPct(Math.max(0, 1 - (Date.now() - createdAt) / (lifetime * 1000)));
    tick(); const id = setInterval(tick, 500); return () => clearInterval(id);
  }, []);
  return (
    <svg className="floating-ttl-ring" viewBox="0 0 14 14">
      <circle cx="7" cy="7" r="5" />
      <circle className="progress" cx="7" cy="7" r="5"
        style={{ stroke: color, strokeDasharray: CIRC, strokeDashoffset: CIRC * (1 - pct) }} />
    </svg>
  );
}

function FloatingMessage({ msg, isOwn, onDissolve, onResonate, resonatingWith }) {
  const [dissolving, setDissolving] = useState(false);
  const [ageRatio, setAgeRatio] = useState(0);
  const color = getAuthorColor(msg.authorId);
  const { x, y } = getPos(msg.id);
  const lifetime = msg.whisper ? WHISPER_LIFETIME : MSG_LIFETIME;
  const isSalaMsg = msg.authorId === "la_sala";

  useEffect(() => {
    const rem = lifetime * 1000 - (Date.now() - msg.createdAt);
    if (rem <= 0) { onDissolve(msg.id); return; }
    const t = setTimeout(() => { setDissolving(true); setTimeout(() => onDissolve(msg.id), 2600); }, rem);
    const ageTick = setInterval(() => setAgeRatio((Date.now() - msg.createdAt) / (lifetime * 1000)), 2000);
    return () => { clearTimeout(t); clearInterval(ageTick); };
  }, []);

  // Aging: text gets smaller/blurrier over time
  const ageFactor = Math.min(ageRatio, 1);
  const fontSize = msg.whisper ? 11 : Math.max(10, 14 - ageFactor * 3);
  const blurPx = ageFactor * 1.2;
  const textOpacity = msg.whisper ? 0.38 : Math.max(0.25, 0.88 - ageFactor * 0.45);

  // Parse @mentions
  const renderText = (text) => {
    const parts = text.split(/(@\w+)/g);
    return parts.map((p, i) =>
      p.startsWith("@") ? <span key={i} className="ghost-tag">{p}</span> : p
    );
  };

  const resonating = resonatingWith === msg.id;

  return (
    <div className={`floating-msg ${dissolving ? "dissolving" : ""} ${resonating ? "resonating" : ""}`}
      style={{ left: `${x}%`, top: `${y}%` }}>
      <div className="floating-msg-inner" style={resonating ? { boxShadow: `0 0 20px 4px ${color}22` } : {}}>
        <p className={`floating-msg-text ${msg.whisper ? "whisper" : ""} ${isSalaMsg ? "sala-msg" : ""}`}
          style={{
            color: isSalaMsg ? "#888890" : color,
            opacity: textOpacity,
            fontSize,
            filter: blurPx > 0.2 ? `blur(${blurPx}px)` : undefined,
          }}>
          {renderText(msg.text)}
        </p>
        <div className="floating-msg-bg" />
        {!msg.whisper && <TTLRing createdAt={msg.createdAt} color={color} lifetime={lifetime} />}
        {!isOwn && !isSalaMsg && !msg.whisper && (
          <button className="resonate-btn" style={{ color }} onClick={() => onResonate(msg)}>
            resonar
          </button>
        )}
      </div>
    </div>
  );
}

function EchoSplat({ echo }) {
  return (
    <div className="echo-splat" style={{
      left: `${echo.x}%`, top: `${echo.y}%`,
      width: `${echo.size}px`, height: `${echo.size}px`,
      background: echo.color,
      transform: "translate(-50%,-50%)",
      opacity: 0,
      animationDelay: "0s",
    }} />
  );
}

function TypingGhost({ ghost }) {
  const color = getAuthorColor(ghost.authorId);
  if (!posCache["t_" + ghost.authorId])
    posCache["t_" + ghost.authorId] = { x: 12 + Math.random() * 52, y: 20 + Math.random() * 48 };
  const { x, y } = posCache["t_" + ghost.authorId];
  return (
    <div className="typing-ghost" style={{ left: `${x}%`, top: `${y}%`, maxWidth: 280 }}>
      <p className="typing-ghost-text" style={{ color }}>
        {ghost.text}<span className="typing-cursor" style={{ background: color }} />
      </p>
    </div>
  );
}

function VoidCanvas({ messages, typingGhosts, echoes, myId, onDissolve, onResonate, resonatingWith }) {
  const empty = messages.length === 0 && typingGhosts.length === 0;
  const density = messages.length;
  // Atmosphere: more messages = slightly lighter (misty)
  const fogAlpha = Math.min(density * 0.012, 0.08);
  const fogColor = `rgba(20,20,35,${fogAlpha})`;

  return (
    <>
      {/* Atmospheric fog */}
      <div className="void-atmosphere" style={{ background: fogColor }} />

      {/* Lone star when empty for a while */}
      {empty && <div className="void-star"><div className="void-star-dot" /></div>}

      <div className="void-canvas interactive">
        {/* Echo splats */}
        {echoes.map(e => <EchoSplat key={e.id} echo={e} />)}
        {/* Messages */}
        {messages.map(m => (
          <FloatingMessage key={m.id} msg={m} isOwn={m.authorId === myId}
            onDissolve={onDissolve} onResonate={onResonate} resonatingWith={resonatingWith} />
        ))}
        {/* Typing ghosts */}
        {typingGhosts.map(g => <TypingGhost key={g.authorId} ghost={g} />)}
      </div>

      {empty && <div className="void-hint">la sala está vacía</div>}
    </>
  );
}

function TTLBar({ createdAt, lifetime }) {
  const [pct, setPct] = useState(100);
  useEffect(() => {
    const tick = () => setPct(Math.max(0, 1 - (Date.now() - createdAt) / (lifetime * 1000)) * 100);
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id);
  }, []);
  return (
    <div className="message-ttl">
      <div className="ttl-bar"><div className="ttl-fill" style={{ width: `${pct}%`, background: "var(--accent)" }} /></div>
      <span>{Math.ceil(Math.max(0, lifetime - (Date.now() - createdAt) / 1000))}s</span>
    </div>
  );
}

function MessageItem({ msg, isOwn, onDissolve }) {
  const [dissolving, setDissolving] = useState(false);
  const color = getAuthorColor(msg.authorId);
  const lifetime = msg.whisper ? WHISPER_LIFETIME : MSG_LIFETIME;
  useEffect(() => {
    const rem = lifetime * 1000 - (Date.now() - msg.createdAt);
    if (rem <= 0) { onDissolve(msg.id); return; }
    const t = setTimeout(() => { setDissolving(true); setTimeout(() => onDissolve(msg.id), 1800); }, rem);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className={`message-item ${dissolving ? "dissolving" : ""}`}>
      <p className="message-text" style={{ color, fontSize: msg.whisper ? 12 : 14, opacity: msg.whisper ? 0.6 : 1 }}>
        {msg.whisper && <span style={{ fontSize: 9, letterSpacing: "0.15em", opacity: 0.5, marginRight: 6 }}>SUSURRO</span>}
        {msg.text}
      </p>
      <div className="message-meta">
        <span className="message-time">{formatTime(msg.createdAt)}</span>
        {isOwn && <span style={{ fontSize: 9, color: "var(--text-dim)", fontStyle: "italic" }}>tuyo</span>}
        <TTLBar createdAt={msg.createdAt} lifetime={lifetime} />
      </div>
    </div>
  );
}

function PrivateLinkModal({ msg, onClose }) {
  const [copied, setCopied] = useState(false);
  const link = `${window.location.origin}${window.location.pathname}?msg=${btoa(encodeURIComponent(JSON.stringify({ text: msg.text, id: msg.id, createdAt: msg.createdAt, authorId: msg.authorId })))}`;
  const copy = () => navigator.clipboard.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2>link privado</h2>
        <p>Enviá este link. El mensaje solo existe mientras la pestaña esté abierta. Cuando la cierren, desaparece para siempre.</p>
        <div className="link-box" onClick={copy}>{link}</div>
        <div className="modal-footer">
          {copied && <span className="copied-badge">✓ copiado</span>}
          <button className="btn" onClick={copy}>copiar</button>
          <button className="btn primary" onClick={onClose}>cerrar</button>
        </div>
      </div>
    </div>
  );
}

function PrivateMessageView({ msgData }) {
  const [alive, setAlive] = useState(true);
  const color = getAuthorColor(msgData.authorId || "anon");
  useEffect(() => {
    const rem = MSG_LIFETIME * 1000 - (Date.now() - msgData.createdAt);
    if (rem <= 0) { setAlive(false); return; }
    const t = setTimeout(() => setAlive(false), rem);
    return () => clearTimeout(t);
  }, []);
  if (!alive) return (
    <div className="private-view">
      <p className="ghost-msg" style={{ color: "var(--text-dim)" }}>este mensaje ya no existe.</p>
      <p className="private-warning">se fue mientras no mirabas</p>
    </div>
  );
  return (
    <div className="private-view">
      <p className="ghost-msg" style={{ color }}>{msgData.text}</p>
      <p className="private-warning">cerrá esta pestaña y desaparece para siempre<span className="cursor-blink" style={{ background: color }} /></p>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Efimero() {
  const [tab, setTab] = useState("sala");
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);
  const [typingGhosts, setTypingGhosts] = useState([]);
  const [echoes, setEchoes] = useState([]);
  const [modalMsg, setModalMsg] = useState(null);
  const [notification, setNotification] = useState(null);
  const [privateMsg, setPrivateMsg] = useState(null);
  const [resonatingWith, setResonatingWith] = useState(null);
  const [total, setTotal] = useState(getTotal());
  const [contagionWords, setContagionWords] = useState([]);
  const [nightOpen, setNightOpen] = useState(isNightOpen());
  const [nightCountdown, setNightCountdown] = useState(timeUntilNight());
  const [welcomed, setWelcomed] = useState(() => {
    try { return sessionStorage.getItem("efimero_welcomed") === "1"; } catch { return false; }
  });

  const myId = useRef(generateId());
  const myColor = useRef(getAuthorColor(myId.current));
  const typingTimer = useRef(null);
  const prevMsgIds = useRef(new Set());
  const salaTimerRef = useRef(null);

  // Private link check
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("msg");
    if (raw) { try { setPrivateMsg(JSON.parse(decodeURIComponent(atob(raw)))); } catch {} }
  }, []);

  // Night gate ticker
  useEffect(() => {
    if (!NIGHT_MODE) return;
    const id = setInterval(() => { setNightOpen(isNightOpen()); setNightCountdown(timeUntilNight()); }, 1000);
    return () => clearInterval(id);
  }, []);

  // Main sync loop
  useEffect(() => {
    const load = () => {
      const now = Date.now();
      const room = getRoom().filter(m => now - m.createdAt < (m.whisper ? WHISPER_LIFETIME : MSG_LIFETIME) * 1000);

      // Detect new messages from others → add echo splat
      room.forEach(m => {
        if (!prevMsgIds.current.has(m.id) && m.authorId !== myId.current) {
          const color = getAuthorColor(m.authorId);
          const pos = getPos(m.id);
          const splat = { id: m.id + "_echo", x: pos.x + 5, y: pos.y + 5, color, size: 30 + Math.random() * 40 };
          setEchoes(prev => [...prev.filter(e => e.id !== splat.id), splat]);
          // Remove echo after 10s
          setTimeout(() => setEchoes(prev => prev.filter(e => e.id !== splat.id)), 10000);
          // Play chime for new message
          playChime(color);
        }
      });
      prevMsgIds.current = new Set(room.map(m => m.id));

      setMessages(room);
      setTotal(getTotal());

      // Typing ghosts
      const ghosts = Object.values(getTyping()).filter(g => g.authorId !== myId.current && now - g.ts < 3000 && g.text);
      setTypingGhosts(ghosts);

      // Contagion words: extract from all active messages
      const stopWords = new Set(["de","la","el","en","que","y","a","lo","se","un","una","no","es","con","por","para","del","al","su","las","los","más","como","pero","si","me","te","le","mi","tu","ya","hay","este","esta"]);
      const wordCounts = {};
      room.forEach(m => {
        m.text.toLowerCase().split(/\s+/).forEach(w => {
          const clean = w.replace(/[^a-záéíóúüñ]/gi, "");
          if (clean.length > 3 && !stopWords.has(clean)) wordCounts[clean] = (wordCounts[clean] || 0) + 1;
        });
      });
      const topWords = Object.entries(wordCounts).sort((a,b) => b[1]-a[1]).slice(0,5).map(([w]) => w);
      setContagionWords(topWords);
    };
    load();
    const id = setInterval(load, 900);
    return () => clearInterval(id);
  }, []);

  // Sala auto-message: once per hour using top words
  useEffect(() => {
    const check = () => {
      const last = parseInt(sessionStorage.getItem(SALA_KEY) || "0");
      const elapsed = Date.now() - last;
      if (elapsed > 60 * 60 * 1000 || last === 0) {
        const room = getRoom();
        const words = [];
        const stop = new Set(["de","la","el","en","que","y","a","lo","se","un","una","no","es","con","por","del","al"]);
        room.forEach(m => m.text.toLowerCase().split(/\s+/).forEach(w => { const c = w.replace(/[^a-záéíóúüñ]/gi,""); if (c.length > 3 && !stop.has(c)) words.push(c); }));
        if (words.length >= 3) {
          const unique = [...new Set(words)].slice(0, 4);
          const salaText = unique.join(" · ");
          const salaMsg = { id: generateId(), text: salaText, createdAt: Date.now(), authorId: "la_sala" };
          const updated = [salaMsg, ...getRoom()]; saveRoom(updated); setMessages(updated);
          sessionStorage.setItem(SALA_KEY, String(Date.now()));
        }
      }
    };
    check();
    salaTimerRef.current = setInterval(check, 10 * 60 * 1000);
    return () => clearInterval(salaTimerRef.current);
  }, []);

  // Cleanup on close
  useEffect(() => {
    const cleanup = () => {
      saveRoom(getRoom().filter(m => m.authorId !== myId.current));
      const t = getTyping(); delete t[myId.current]; saveTyping(t);
    };
    window.addEventListener("beforeunload", cleanup);
    return () => window.removeEventListener("beforeunload", cleanup);
  }, []);

  const handleTextChange = val => {
    setText(val.slice(0, MAX_CHARS));
    const typing = getTyping();
    if (val.trim()) typing[myId.current] = { authorId: myId.current, text: val, ts: Date.now() };
    else delete typing[myId.current];
    saveTyping(typing);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => { const t = getTyping(); delete t[myId.current]; saveTyping(t); }, 2500);
  };

  const publishMsg = useCallback((whisper = false) => {
    if (!text.trim()) return;
    const msg = { id: generateId(), text: text.trim(), createdAt: Date.now(), authorId: myId.current, whisper };
    const updated = [msg, ...getRoom()]; saveRoom(updated); setMessages(updated);
    const t = getTyping(); delete t[myId.current]; saveTyping(t);
    clearTimeout(typingTimer.current);
    setText("");
    playChime(myColor.current, whisper);
    incTotal(); setTotal(getTotal());
    setTab("sala");
  }, [text]);

  const publishPrivate = useCallback(() => {
    if (!text.trim()) return;
    const msg = { id: generateId(), text: text.trim(), createdAt: Date.now(), authorId: myId.current };
    setModalMsg(msg);
    playChime(myColor.current);
  }, [text]);

  const dissolve = useCallback(id => {
    // Add echo splat on dissolve
    const msg = getRoom().find(m => m.id === id);
    if (msg) {
      const pos = getPos(id);
      const color = getAuthorColor(msg.authorId);
      const splat = { id: id + "_d_echo", x: pos.x + 3, y: pos.y + 3, color, size: 20 + Math.random() * 30 };
      setEchoes(prev => [...prev, splat]);
      setTimeout(() => setEchoes(prev => prev.filter(e => e.id !== splat.id)), 10000);
    }
    setMessages(prev => prev.filter(m => m.id !== id));
    saveRoom(getRoom().filter(m => m.id !== id));
  }, []);

  const handleResonate = useCallback((targetMsg) => {
    const myMsgs = getRoom().filter(m => m.authorId === myId.current);
    if (myMsgs.length === 0) return;
    // Find closest message by shared words
    const myMsg = myMsgs.reduce((best, m) => {
      const score = sharedWords(m.text, targetMsg.text);
      return score > (best.score || -1) ? { ...m, score } : best;
    }, {});
    if (!myMsg.id) return;

    setResonatingWith(targetMsg.id);
    playResonance(myColor.current, getAuthorColor(targetMsg.authorId));

    // Move messages toward each other temporarily
    const posA = getPos(myMsg.id);
    const posB = getPos(targetMsg.id);
    const midX = (posA.x + posB.x) / 2;
    const midY = (posA.y + posB.y) / 2;
    const origA = { ...posA };
    const origB = { ...posB };

    posCache[myMsg.id] = { x: midX - 8, y: midY };
    posCache[targetMsg.id] = { x: midX + 8, y: midY };
    setMessages(prev => [...prev]); // force re-render

    setTimeout(() => {
      posCache[myMsg.id] = origA;
      posCache[targetMsg.id] = origB;
      setResonatingWith(null);
      setMessages(prev => [...prev]);
    }, 3000);
  }, []);

  const notify = msg => { setNotification(msg); setTimeout(() => setNotification(null), 2700); };

  const publicMessages = messages.filter(m => m.authorId !== myId.current);
  const ownMessages = messages.filter(m => m.authorId === myId.current);

  if (!welcomed && !privateMsg) return (
    <WelcomeScreen onEnter={() => {
      try { sessionStorage.setItem("efimero_welcomed", "1"); } catch {}
      setWelcomed(true);
    }} />
  );

  if (privateMsg) return (
    <div className="app"><div className="noise" />
      <div className="header"><h1>efímero</h1><p>mensaje privado — solo para vos</p></div>
      <PrivateMessageView msgData={privateMsg} />
    </div>
  );

  if (NIGHT_MODE && !nightOpen) return (
    <>
      <div className="noise" />
      <NightGate countdown={nightCountdown} />
    </>
  );

  // ── Sala (fullscreen void) ──
  if (tab === "sala") return (
    <div style={{ position: "fixed", inset: 0, background: "var(--bg)" }}>
      <div className="noise" />
      {notification && <div className="burn-notice">{notification}</div>}

      {/* Floating header */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 10, padding: "20px 26px 0", background: "linear-gradient(to bottom, #060608f5 50%, transparent)" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
          <h1 style={{ fontFamily: "'IM Fell English', serif", fontSize: 18, fontWeight: 400, color: "var(--text-bright)", letterSpacing: "0.02em" }}>
            efímero<span className="cursor-blink" />
          </h1>
          <div className="tab-row" style={{ margin: 0, border: "none" }}>
            <button className="tab active" style={{ fontSize: 10 }}>sala <span className="tab-count">({messages.length})</span></button>
            <button className="tab" style={{ fontSize: 10 }} onClick={() => setTab("escribir")}>escribir</button>
            <button className="tab" style={{ fontSize: 10 }} onClick={() => setTab("mios")}>los míos <span className="tab-count">({ownMessages.length})</span></button>
          </div>
        </div>
      </div>

      <VoidCanvas
        messages={messages} typingGhosts={typingGhosts} echoes={echoes}
        myId={myId.current} onDissolve={dissolve} onResonate={handleResonate} resonatingWith={resonatingWith}
      />

      {/* Total counter */}
      <div className="total-counter">{total.toLocaleString("es-AR")} mensajes escritos</div>
    </div>
  );

  // ── Other tabs ──
  return (
    <div className="app">
      <div className="noise" />
      {notification && <div className="burn-notice">{notification}</div>}
      <div className="header">
        <h1>efímero<span className="cursor-blink" /></h1>
        <p>lo que escribís solo existe mientras estás presente</p>
      </div>
      <div className="tab-row">
        <button className="tab" onClick={() => setTab("sala")}>sala <span className="tab-count">({messages.length})</span></button>
        <button className={`tab ${tab === "escribir" ? "active" : ""}`} onClick={() => setTab("escribir")}>escribir</button>
        <button className={`tab ${tab === "mios" ? "active" : ""}`} onClick={() => setTab("mios")}>los míos <span className="tab-count">({ownMessages.length})</span></button>
      </div>

      {tab === "escribir" && (
        <div>
          <div className="compose-wrap">
            <textarea className="compose-area"
              placeholder="escribí algo que no dure... (o @nombre para alguien que no está)"
              value={text}
              onChange={e => handleTextChange(e.target.value)}
              style={{ caretColor: myColor.current }}
              autoFocus />
          </div>
          <div className="compose-footer">
            <span className="char-count" style={{ color: text.length > 65 ? myColor.current : undefined }}>
              {text.length} / {MAX_CHARS}
            </span>
            <div className="btn-row">
              <button className="btn whisper-btn" title="Dura solo 8 segundos, aparece más pequeño" onClick={() => publishMsg(true)} disabled={!text.trim()}>susurrar</button>
              <button className="btn" onClick={publishPrivate} disabled={!text.trim()}>link privado</button>
              <button className="btn primary" onClick={() => publishMsg(false)} disabled={!text.trim()}>publicar</button>
            </div>
          </div>

          {/* Contagion words */}
          {contagionWords.length > 0 && (
            <div>
              <p style={{ fontSize: 10, color: "var(--text-dim)", letterSpacing: "0.14em", marginBottom: 8 }}>palabras en el aire</p>
              <div className="contagion-words">
                {contagionWords.map(w => (
                  <span key={w} className="contagion-word"
                    style={{ color: "#606070" }}
                    onClick={() => handleTextChange(text + (text.endsWith(" ") || text === "" ? "" : " ") + w)}>
                    {w}
                  </span>
                ))}
              </div>
            </div>
          )}

          <p style={{ fontSize: 11, color: "var(--text-dim)", letterSpacing: "0.06em", lineHeight: 1.7, marginTop: 20 }}>
            al publicar, tu mensaje flota en la sala. si cerrás esta pestaña, desaparece para siempre.
          </p>
          <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: myColor.current, opacity: 0.7 }} />
            <span style={{ fontSize: 10, color: "var(--text-dim)", letterSpacing: "0.12em" }}>tu color en la sala</span>
          </div>
        </div>
      )}

      {tab === "mios" && (
        <div>
          <p className="section-label">tus mensajes activos — cerrar esta pestaña los destruye</p>
          {ownMessages.length === 0
            ? <div className="empty-state">no publicaste nada todavía.</div>
            : <div className="message-list">
                {ownMessages.map(msg => (
                  <MessageItem key={msg.id} msg={msg} isOwn={true} onDissolve={id => { dissolve(id); notify("mensaje destruido"); }} />
                ))}
              </div>
          }
        </div>
      )}

      {modalMsg && <PrivateLinkModal msg={modalMsg} onClose={() => { setModalMsg(null); setText(""); }} />}
    </div>
  );
}