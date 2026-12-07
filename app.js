'use strict';
const $ = s => document.querySelector(s);
const cat = $('#cat'), mouth = $('#mouth'), msg = $('#msg');

/* ================= estado salvo ================= */
const KEY = 'gatinho-save-v2';
const DEF = { food: 80, energy: 90, hygiene: 85, fun: 80, coins: 10, hats: ['none'], hat: 'none', voice: 1, last: Date.now(),
  xp: 0, level: 1, day: '', streak: 0, album: [], st: { talks: 0, meals: 0, baths: 0, games: 0, pets: 0 } };
let S = { ...DEF };
try { const r = JSON.parse(localStorage.getItem(KEY)); if (r) S = { ...DEF, ...r }; } catch (e) {}
S.hats = [...S.hats]; S.album = [...S.album]; S.st = { ...DEF.st, ...S.st };
const clamp = v => Math.max(0, Math.min(100, v));
const save = () => { S.last = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
function decay(mins, f = 1) {
  S.food = clamp(S.food - 2 * mins * f);
  S.energy = clamp(S.energy - 1.2 * mins * f);
  S.hygiene = clamp(S.hygiene - 1.5 * mins * f);
  S.fun = clamp(S.fun - 2 * mins * f);
}
decay(Math.min(120, (Date.now() - S.last) / 60000), 0.5); // o tempo fora pesa metade

/* ================= efeitos ================= */
function fx(e, x, y) {
  const d = document.createElement('div');
  d.className = 'fx'; d.textContent = e;
  d.style.left = (x - 14) + 'px'; d.style.top = (y - 14) + 'px';
  document.body.appendChild(d); setTimeout(() => d.remove(), 1000);
}
function confetti(n = 36) {
  const em = ['🎉', '⭐', '✨', '🎊', '💖', '🌈'];
  for (let i = 0; i < n; i++) {
    const d = document.createElement('div');
    d.className = 'conf'; d.textContent = em[i % em.length];
    d.style.left = Math.random() * 95 + 'vw';
    document.body.appendChild(d);
    const a = d.animate([{ transform: 'translateY(0) rotate(0)', opacity: 1 },
      { transform: `translateY(${105 + Math.random() * 10}vh) rotate(${Math.random() * 720 - 360}deg)`, opacity: 0.9 }],
      { duration: 1600 + Math.random() * 1400, delay: Math.random() * 500, easing: 'ease-in' });
    a.onfinish = () => d.remove();
  }
}

/* ================= progressão ================= */
const need = l => 25 + l * 15;
const ALBUM = [
  { id: 'talk1', e: '🗣️', n: 'Primeira conversa', h: 'Fale com ele', ok: () => S.st.talks >= 1 },
  { id: 'talk25', e: '📣', n: 'Tagarela', h: 'Fale 25 vezes', ok: () => S.st.talks >= 25 },
  { id: 'meal5', e: '🍽️', n: 'Barriguinha cheia', h: 'Dê 5 comidas', ok: () => S.st.meals >= 5 },
  { id: 'bath3', e: '🛁', n: 'Cheirosinho', h: 'Dê 3 banhos', ok: () => S.st.baths >= 3 },
  { id: 'game3', e: '🎈', n: 'Brincalhão', h: 'Jogue 3 vezes', ok: () => S.st.games >= 3 },
  { id: 'pet30', e: '💕', n: 'Muito carinho', h: 'Faça 30 carinhos', ok: () => S.st.pets >= 30 },
  { id: 'hat4', e: '👒', n: 'Estiloso', h: 'Tenha 3 chapéus', ok: () => S.hats.length >= 4 },
  { id: 'streak3', e: '📅', n: 'Amigo de verdade', h: 'Volte 3 dias seguidos', ok: () => S.streak >= 3 },
  { id: 'lv5', e: '🌟', n: 'Super gatinho', h: 'Chegue ao nível 5', ok: () => S.level >= 5 },
];
function checkAlbum() {
  ALBUM.forEach(a => {
    if (S.album.includes(a.id) || !a.ok()) return;
    S.album.push(a.id); S.coins += 10; confetti(30);
    setTimeout(() => say(`Figurinha nova! ${a.e} ${a.n}`, 3500), 600);
  });
}
function addXp(n) {
  S.xp += n;
  while (S.xp >= need(S.level)) {
    S.xp -= need(S.level); S.level++; S.coins += 5;
    confetti(40); say(`⭐ Nível ${S.level}! +5 🪙`, 3500);
  }
  checkAlbum(); renderHud(); save();
}
const today = () => new Date().toDateString();
const dailyReady = () => S.day !== today();
function claimDaily() {
  if (!dailyReady()) return;
  S.streak = S.day === new Date(Date.now() - 864e5).toDateString() ? S.streak + 1 : 1;
  S.day = today();
  const r = 10 + 5 * Math.min(S.streak, 5);
  S.coins += r; confetti(50); say(`🎁 +${r} 🪙  (${S.streak} dia${S.streak > 1 ? 's' : ''} seguido${S.streak > 1 ? 's' : ''})`, 3500);
  addXp(10);
}
function progress() {
  const box = document.createElement('div');
  box.innerHTML = `<div class="lv">⭐ Nível ${S.level}<i><b style="width:${S.xp / need(S.level) * 100}%"></b></i></div>`;
  if (dailyReady()) {
    const b = document.createElement('button'); b.id = 'gift'; b.textContent = '🎁 Pegar presente do dia!';
    b.onclick = () => { claimDaily(); progress(); }; box.appendChild(b);
  } else {
    const p = document.createElement('p'); p.className = 'sheetp';
    p.textContent = `🔥 ${S.streak} dia${S.streak > 1 ? 's' : ''} seguido${S.streak > 1 ? 's' : ''}! Volte amanhã para outro presente.`;
    box.appendChild(p);
  }
  openPanel('Meu gatinho 🐱', ALBUM.map(a => {
    const u = S.album.includes(a.id);
    return { e: u ? a.e : '❓', n: u ? a.n : a.h, sub: u ? '✔' : '', on: u, dis: !u, fn: () => {} };
  }), box);
}
$('#starBtn').addEventListener('click', () => { if (started) progress(); });

/* ================= céu da janela (hora real) ================= */
function updateSky() {
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60;
  let top = '#6ec6ff', bot = '#d4f1ff', night = 0, sunY = 160;
  if ((h >= 17 && h < 19) || (h >= 5 && h < 7)) { top = '#ff9a6e'; bot = '#ffe2b0'; sunY = 262; }
  else if (h >= 19 || h < 5) { top = '#0a1438'; bot = '#2b3f86'; night = 1; }
  $('#skyTop').setAttribute('stop-color', top); $('#skyBot').setAttribute('stop-color', bot);
  $('#sunC').setAttribute('cy', sunY); $('#sunC').style.opacity = night ? 0 : 1;
  $('#moonG').style.opacity = night; $('#stars').style.opacity = night;
  $('#clouds').style.opacity = night ? 0.12 : 0.95;
}
updateSky(); setInterval(updateSky, 60000);

/* ================= vozes ================= */
const VOICES = [
  { n: 'Fofinho', e: '🐭', rate: 1.6 },
  { n: 'Normal', e: '🐱', rate: 1.3 },
  { n: 'Grosso', e: '🐻', rate: 0.78 },
  { n: 'Robô', e: '🤖', rate: 1.05, ring: 70 },
];

/* ================= variáveis ================= */
let ctx, analyserOut, stream;
let busy = false, talking = false, sleeping = false, started = false, bathing = false;
let playing = false, deafUntil = 0, voiceTimer; // playing: minijogo/novelo; deafUntil: anti-eco
let purr = null, msgTimer;

/* ================= interface ================= */
const mouthOpen = v => { mouth.style.transform = `scaleY(${0.12 + Math.min(1, v) * 1.5})`; };
function say(t, ms = 2500) {
  msg.textContent = t; msg.classList.add('on');
  clearTimeout(msgTimer); msgTimer = setTimeout(() => msg.classList.remove('on'), ms);
}
const HUD = ['food', 'energy', 'hygiene', 'fun'];
const NEED = { food: '🍗', energy: '😴', hygiene: '🛁', fun: '🎮' };
function renderHud() {
  HUD.forEach(k => {
    const b = $('#b_' + k);
    b.style.width = S[k] + '%';
    b.style.background = `hsl(${S[k] * 1.2},80%,48%)`;
  });
  const c = $('#coins');
  c.textContent = `⭐ ${S.level}  🪙 ${Math.floor(S.coins)}`;
  const pc = Math.round(S.xp / need(S.level) * 100);
  c.style.background = `linear-gradient(90deg,#ffe58a ${pc}%,#fff ${pc}%)`;
  $('#starBtn').classList.toggle('badge', dailyReady());
  cat.classList.toggle('sad', !sleeping && HUD.some(k => S[k] < 25));
  $('#voiceBtn').textContent = VOICES[S.voice].e;
  $('#hat').textContent = S.hat === 'none' ? '' : S.hat;
  const low = HUD.filter(k => S[k] < 30).sort((a, b) => S[a] - S[b])[0];
  $('#thought').textContent = low && !sleeping ? '💭' + NEED[low] : '';
}

// boca acompanha o volume do que está tocando
const tbuf = new Uint8Array(512);
(function loop() {
  if (talking && analyserOut) {
    analyserOut.getByteTimeDomainData(tbuf);
    let s = 0; for (let i = 0; i < tbuf.length; i++) { const x = (tbuf[i] - 128) / 128; s += x * x; }
    mouthOpen(Math.sqrt(s / tbuf.length) * 5);
  }
  requestAnimationFrame(loop);
})();

/* ================= sons ================= */
function endSound() {
  clearTimeout(voiceTimer);
  busy = false; talking = false; mouthOpen(0);
  // espera o eco/latência (fone, bluetooth) acabar antes de voltar a ouvir
  deafUntil = performance.now() + 450 + (ctx && ctx.outputLatency ? ctx.outputLatency * 1000 : 0);
}
function sound(dur) { busy = true; talking = true; setTimeout(endSound, dur * 1000 + 80); }
function noiseBuf() {
  const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
function blip(f, d = 0.08, type = 'square', vol = 0.12) {
  if (!ctx) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(vol, t); g.gain.linearRampToValueAtTime(0, t + d);
  o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + d);
}
function meow(f = [450, 950, 600], dur = 0.6, q = 3) {
  if (busy) return;
  sound(dur);
  const t = ctx.currentTime;
  const o = ctx.createOscillator(); o.type = 'sawtooth';
  o.frequency.setValueAtTime(f[0], t);
  o.frequency.linearRampToValueAtTime(f[1], t + dur * 0.3);
  o.frequency.linearRampToValueAtTime(f[2], t + dur);
  const lfo = ctx.createOscillator(), lg = ctx.createGain();
  lfo.frequency.value = 6; lg.gain.value = 12; lfo.connect(lg); lg.connect(o.frequency);
  const fl = ctx.createBiquadFilter(); fl.type = 'bandpass'; fl.Q.value = q;
  fl.frequency.setValueAtTime(f[0] * 2, t);
  fl.frequency.linearRampToValueAtTime(f[1] * 2, t + dur * 0.3);
  fl.frequency.linearRampToValueAtTime(f[2] * 1.7, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(1.2, t + 0.05);
  g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(fl); fl.connect(g); g.connect(analyserOut);
  o.start(t); lfo.start(t); o.stop(t + dur + 0.02); lfo.stop(t + dur + 0.02);
}
function laugh() {
  if (busy) return;
  sound(0.75);
  const t = ctx.currentTime;
  for (let i = 0; i < 5; i++) {
    const s = t + i * 0.13;
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(700 + i * 50, s);
    o.frequency.linearRampToValueAtTime(900 + i * 50, s + 0.05);
    o.frequency.linearRampToValueAtTime(650 + i * 40, s + 0.1);
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(1.1, s + 0.015); g.gain.linearRampToValueAtTime(0, s + 0.1);
    o.connect(f); f.connect(g); g.connect(analyserOut); o.start(s); o.stop(s + 0.11);
  }
}
function angry() {
  if (busy) return;
  const t = ctx.currentTime;
  const n = ctx.createBufferSource(); n.buffer = noiseBuf();
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3500;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.35, t); g.gain.linearRampToValueAtTime(0, t + 0.3);
  n.connect(hp); hp.connect(g); g.connect(ctx.destination); n.start(t); n.stop(t + 0.3);
  meow([800, 1250, 600], 0.4, 4);
}
function startPurr() {
  if (purr || !ctx) return;
  const src = ctx.createBufferSource(); src.buffer = noiseBuf(); src.loop = true;
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 230; bp.Q.value = 0.7;
  const g = ctx.createGain(); g.gain.value = 0.12;
  const l = ctx.createOscillator(), lg = ctx.createGain();
  l.type = 'square'; l.frequency.value = 24; lg.gain.value = 0.12;
  l.connect(lg); lg.connect(g.gain);
  src.connect(bp); bp.connect(g); g.connect(ctx.destination);
  src.start(); l.start();
  cat.classList.add('happy');
  const iv = setInterval(() => {
    S.fun = clamp(S.fun + 1.5); renderHud();
    const r = cat.getBoundingClientRect();
    fx('💖', r.left + r.width * (0.3 + Math.random() * 0.4), r.top + r.height * 0.2);
  }, 500);
  purr = { src, l, iv };
}
function stopPurr() {
  if (!purr) return;
  clearInterval(purr.iv);
  try { purr.src.stop(); purr.l.stop(); } catch (e) {}
  purr = null; cat.classList.remove('happy'); save();
}

/* ================= voz do gato ================= */
function playVoice(ab) {
  const v = VOICES[S.voice];
  busy = true; talking = true;
  S.st.talks++; addXp(2);
  const src = ctx.createBufferSource();
  src.buffer = ab; src.playbackRate.value = v.rate;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = v.rate < 1 ? 90 : 180;
  const pk = ctx.createBiquadFilter(); pk.type = 'peaking'; pk.Q.value = 0.8; pk.gain.value = 5;
  pk.frequency.value = v.rate < 1 ? 500 : 2800;
  const cmp = ctx.createDynamicsCompressor(); cmp.threshold.value = -24; cmp.ratio.value = 6;
  const g = ctx.createGain(); g.gain.value = 1.4;
  src.connect(hp); hp.connect(pk);
  let last = pk, ringOsc = null;
  if (v.ring) {
    const rg = ctx.createGain(); rg.gain.value = 0;
    ringOsc = ctx.createOscillator(); ringOsc.frequency.value = v.ring;
    ringOsc.connect(rg.gain); ringOsc.start();
    pk.connect(rg); last = rg;
  }
  last.connect(cmp); cmp.connect(g); g.connect(analyserOut);
  const stop = () => { if (ringOsc) try { ringOsc.stop(); ringOsc = null; } catch (e) {} endSound(); };
  src.onended = stop;
  // se o áudio for interrompido (ligação, tela bloqueada) o onended pode nunca vir
  voiceTimer = setTimeout(stop, ab.duration / v.rate * 1000 + 1500);
  src.start();
}

// limpa a gravação: corta silêncio, normaliza o volume e suaviza as pontas
function finish(chunks) {
  const len = chunks.reduce((n, c) => n + c.length, 0);
  const all = new Float32Array(len);
  let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; }
  const sr = ctx.sampleRate, gate = 0.02;
  let a = 0, b = len - 1;
  while (a < len && Math.abs(all[a]) < gate) a++;
  while (b > a && Math.abs(all[b]) < gate) b--;
  a = Math.max(0, a - Math.floor(sr * 0.05));
  b = Math.min(len - 1, b + Math.floor(sr * 0.12));
  const n = b - a + 1;
  if (n < sr * 0.2) return;
  const out = all.slice(a, b + 1);
  let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(out[i]));
  const gain = Math.min(6, 0.9 / (peak || 1));
  const fade = Math.floor(sr * 0.01);
  for (let i = 0; i < n; i++) {
    let m = gain;
    if (i < fade) m *= i / fade;
    if (n - i < fade) m *= (n - i) / fade;
    out[i] *= m;
  }
  const ab = ctx.createBuffer(1, n, sr);
  ab.copyToChannel(out, 0);
  playVoice(ab);
}

// escuta contínua com detecção de fala (tudo local, nada é enviado)
const WORKLET = `class Cap extends AudioWorkletProcessor {
  process(i) { const c = i[0] && i[0][0]; if (c) this.port.postMessage(c.slice()); return true; }
}
registerProcessor('cap', Cap);`;
async function setupListening() {
  const srcNode = ctx.createMediaStreamSource(stream);
  const mute = ctx.createGain(); mute.gain.value = 0; mute.connect(ctx.destination);
  let pre = [], rec = null, lastLoud = 0, recStart = 0, noise = 0.01, acc = [];

  const onChunk = d => {
    if (busy || sleeping || purr || bathing || playing || performance.now() < deafUntil) {
      rec = null; pre = []; cat.classList.remove('listen'); return;
    }
    let s = 0; for (let i = 0; i < d.length; i++) s += d[i] * d[i];
    const rms = Math.sqrt(s / d.length);
    const thr = Math.max(0.035, noise * 3.5);
    const now = performance.now();
    if (!rec) {
      if (rms < thr) noise = noise * 0.95 + rms * 0.05;
      pre.push(d); if (pre.length > 12) pre.shift();
      if (rms > thr) { rec = pre.slice(); pre = []; lastLoud = recStart = now; cat.classList.add('listen'); }
    } else {
      rec.push(d);
      if (rms > thr) lastLoud = now;
      if (now - lastLoud > 650 || now - recStart > 8000) {
        const chunks = rec, dur = lastLoud - recStart;
        rec = null; cat.classList.remove('listen');
        if (dur > 250) finish(chunks);
      }
    }
  };
  // o worklet entrega blocos de 128 amostras; juntamos em ~2048 como antes
  const feed = c => { acc.push(c); if (acc.length >= 16) { const d = new Float32Array(acc.length * 128); acc.forEach((x, i) => d.set(x, i * 128)); acc = []; onChunk(d); } };

  try {
    if (!ctx.audioWorklet) throw 0;
    const url = URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' }));
    await ctx.audioWorklet.addModule(url); URL.revokeObjectURL(url);
    const node = new AudioWorkletNode(ctx, 'cap');
    node.port.onmessage = e => feed(e.data);
    srcNode.connect(node); node.connect(mute);
  } catch (e) { // navegadores sem AudioWorklet
    const proc = ctx.createScriptProcessor(2048, 1, 1);
    srcNode.connect(proc); proc.connect(mute);
    proc.onaudioprocess = e => onChunk(new Float32Array(e.inputBuffer.getChannelData(0)));
  }
}

/* ================= instalar o app ================= */
let installEv = null;
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e; if (!standalone) $('#installBtn').hidden = false; });
window.addEventListener('appinstalled', () => { $('#installBtn').hidden = true; installEv = null; });
$('#installBtn').addEventListener('click', async () => {
  if (!installEv) return;
  installEv.prompt(); await installEv.userChoice.catch(() => {}); installEv = null; $('#installBtn').hidden = true;
});
if (!standalone && /iphone|ipad|ipod/i.test(navigator.userAgent)) $('#iosTip').hidden = false;

/* ================= início ================= */
async function openMic() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    await setupListening();
    $('#micBtn').hidden = true;
    return true;
  } catch (err) {
    stream = null; $('#micBtn').hidden = false;
    return false;
  }
}
async function start() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  await ctx.resume();
  analyserOut = ctx.createAnalyser(); analyserOut.fftSize = 512;
  analyserOut.connect(ctx.destination);
  $('#start').classList.add('hide');
  started = true; renderHud();
  say((await openMic()) ? 'Fale alguma coisa! 🎤' : 'Sem microfone. Toque no 🎤 para tentar de novo, ou brinque com toques 🐾', 5000);
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if (S.energy <= 0) sleepNow(true);
  else if (dailyReady()) setTimeout(() => say('🎁 Tem um presente esperando! Toque na ⭐', 4500), 5500);
}
$('#micBtn').addEventListener('click', async () => {
  if (!started) return;
  say((await openMic()) ? 'Fale alguma coisa! 🎤' : 'Libere o microfone nas configurações do navegador e toque de novo 🔒', 5000);
});
$('#startBtn').addEventListener('click', start);

/* ================= toques no gato ================= */
let down = null, acc = 0;
cat.addEventListener('pointerdown', e => {
  if (!started) return;
  if (sleeping) { wake(); return; }
  try { cat.setPointerCapture(e.pointerId); } catch (err) {}
  const z = e.target.closest('[data-zone]');
  const zone = z ? z.dataset.zone : 'body';
  down = { x: e.clientX, y: e.clientY };
  if (!bathing) react(zone, e.target);
});
cat.addEventListener('pointermove', e => {
  if (!down) return;
  const d = Math.hypot(e.clientX - down.x, e.clientY - down.y);
  down.x = e.clientX; down.y = e.clientY;
  if (bathing) scrub(e, d);
});
const release = () => { down = null; stopPurr(); };
cat.addEventListener('pointerup', release);
cat.addEventListener('pointercancel', release);

function react(zone, target) {
  if (zone === 'head') {
    cat.classList.add('poke'); setTimeout(() => cat.classList.remove('poke'), 350);
    startPurr(); S.st.pets++; addXp(1);
  } else if (zone === 'belly') {
    laugh(); flashHappy(); S.fun = clamp(S.fun + 3); S.st.pets++; addXp(1);
  } else if (zone === 'tail') {
    const n = streak('tail', 5000);
    cat.classList.add('angry'); setTimeout(() => cat.classList.remove('angry'), 800);
    angry();
    if (n >= 2) { cat.classList.add('huff'); setTimeout(() => cat.classList.remove('huff'), 1500); const r = cat.getBoundingClientRect(); fx('💢', r.left + r.width * 0.75, r.top + r.height * 0.45); }
    if (n === 2) say('Ele não gostou! 😾', 2000);
    if (n >= 4) say('Chega! Faça carinho na cabeça 💕', 2500);
  } else if (zone === 'feet') {
    const p = target.closest('.paw');
    if (p) { p.classList.add('kick'); setTimeout(() => p.classList.remove('kick'), 400); }
    if (streak('feet', 1600) >= 3) { laugh(); flashHappy(); say('Cócegas! 😆', 1800); S.fun = clamp(S.fun + 3); addXp(1); }
    else meow([320, 480, 300], 0.3);
  } else meow();
  renderHud();
}
const hits = {};
function streak(k, win) { // quantos toques seguidos dentro da janela de tempo
  const now = performance.now();
  hits[k] = (hits[k] || []).filter(t => now - t < win); hits[k].push(now);
  return hits[k].length;
}
function flashHappy() {
  if (purr) return;
  cat.classList.add('happy'); setTimeout(() => { if (!purr) cat.classList.remove('happy'); }, 800);
}

/* ================= reações e ócio ================= */
const flash = (c, ms) => { cat.classList.add(c); setTimeout(() => cat.classList.remove(c), ms); };
function noiseBurst(dur, f, vol = 0.3) {
  const t = ctx.currentTime, n = ctx.createBufferSource(); n.buffer = noiseBuf();
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.linearRampToValueAtTime(0, t + dur);
  n.connect(bp); bp.connect(g); g.connect(analyserOut); n.start(t); n.stop(t + dur);
}
const REACT = {
  yawn() { flash('yawn', 1600); meow([320, 430, 230], 1.3, 2); },
  sneeze() { flash('sneeze', 550); noiseBurst(0.14, 2500, 0.5); setTimeout(() => meow([700, 1100, 500], 0.25, 4), 150); const r = cat.getBoundingClientRect(); fx('🤧', r.left + r.width * 0.5, r.top + r.height * 0.15); },
  trip() { flash('trip', 900); meow([520, 300, 180], 0.5, 3); const r = cat.getBoundingClientRect(); fx('💫', r.left + r.width * 0.5, r.top + r.height * 0.25); },
  look() { flash('look', 2400); },
  burp() {
    if (busy) return; sound(0.4);
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(130, t); o.frequency.linearRampToValueAtTime(60, t + 0.4);
    l.frequency.value = 38; lg.gain.value = 25; l.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.9, t); g.gain.linearRampToValueAtTime(0, t + 0.4);
    o.connect(g); g.connect(analyserOut); o.start(t); l.start(t); o.stop(t + 0.42); l.stop(t + 0.42);
    const r = cat.getBoundingClientRect(); fx('💨', r.left + r.width * 0.5, r.top + r.height * 0.55); say('Opa! 🫢', 1500);
  },
};
// os olhos seguem o dedo
const pupils = [...cat.querySelectorAll('.pupil')]; let eyeT;
document.addEventListener('pointermove', e => lookAt(e.clientX, e.clientY));
document.addEventListener('pointerdown', e => lookAt(e.clientX, e.clientY));
function lookAt(x, y) {
  if (!started || sleeping) return;
  const r = cat.getBoundingClientRect(), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * 0.4);
  const k = Math.min(1, Math.hypot(dx, dy) / 150), a = Math.atan2(dy, dx);
  const tx = Math.cos(a) * 7 * k, ty = Math.sin(a) * 6 * k;
  pupils.forEach(p => { p.style.transform = `translate(${tx}px,${ty}px)`; });
  clearTimeout(eyeT); eyeT = setTimeout(() => pupils.forEach(p => { p.style.transform = ''; }), 2500);
}
// de vez em quando o gatinho faz alguma coisa sozinho
let nextIdle = performance.now() + 8000;
setInterval(() => {
  const now = performance.now();
  if (!started || now < nextIdle) return;
  nextIdle = now + 9000 + Math.random() * 9000;
  if (busy || sleeping || bathing || purr || playing || panel.classList.contains('on') || document.hidden) return;
  const pool = ['look', 'look', 'trip', 'sneeze', 'yawn'];
  if (S.energy < 35) pool.push('yawn', 'yawn', 'yawn');
  if (S.hygiene < 30) pool.push('sneeze', 'sneeze', 'sneeze');
  REACT[pool[Math.floor(Math.random() * pool.length)]]();
}, 1000);

/* ================= painéis ================= */
const panel = $('#panel'), sheet = $('#sheet');
panel.addEventListener('click', e => { if (e.target === panel) closePanel(); });
const closePanel = () => panel.classList.remove('on');
function openPanel(title, items, extra) {
  sheet.innerHTML = '';
  const h = document.createElement('h2'); h.textContent = title;
  const grid = document.createElement('div'); grid.className = 'grid';
  items.forEach(it => {
    const d = document.createElement('div');
    d.className = 'item' + (it.on ? ' on' : '') + (it.dis ? ' dis' : '');
    d.innerHTML = `<span>${it.e}</span>${it.n}<br>${it.sub || ''}`;
    d.onclick = it.fn; grid.appendChild(d);
  });
  sheet.append(h); if (extra) sheet.append(extra); sheet.append(grid); panel.classList.add('on');
}
function guard() {
  if (!started) return false;
  if (sleeping) { say('Shhh... ele está dormindo 💤'); return false; }
  return true;
}

/* ---- comida ---- */
const FOODS = [
  { e: '🥛', n: 'Leite', p: 0, food: 20 },
  { e: '🐟', n: 'Peixe', p: 5, food: 35 },
  { e: '🥩', n: 'Bife', p: 8, food: 45 },
  { e: '🍰', n: 'Bolo', p: 10, food: 30, fun: 15 },
  { e: '🍣', n: 'Sushi', p: 12, food: 40, fun: 10 },
  { e: '🍦', n: 'Sorvete', p: 12, food: 15, fun: 30 },
];
$('#feed').addEventListener('click', () => {
  if (!guard()) return;
  openPanel('Comida 🍽️', FOODS.map(f => ({
    e: f.e, n: f.n, sub: f.p ? '🪙 ' + f.p : 'grátis', dis: S.coins < f.p, fn: () => eat(f),
  })));
});
function eat(f) {
  if (busy) return;
  if (S.coins < f.p) return say('Faltam moedas 🪙');
  if (S.food >= 98 && !f.fun) return say('Estou cheio! 🤰');
  S.coins -= f.p; busy = true; closePanel(); renderHud();
  const food = $('#food');
  food.textContent = f.e;
  food.animate([{ top: '-70px' }, { top: '38%' }], { duration: 700, easing: 'ease-in', fill: 'forwards' });
  setTimeout(() => {
    food.getAnimations().forEach(a => a.cancel());
    let n = 0;
    const iv = setInterval(() => {
      mouthOpen(n % 2 ? 0.1 : 0.7); blip(300 + (n % 2) * 120, 0.06, 'triangle', 0.18);
      if (++n > 7) {
        clearInterval(iv); mouthOpen(0); busy = false;
        S.food = clamp(S.food + f.food); S.fun = clamp(S.fun + (f.fun || 0));
        say('Nham! Delícia 😻'); S.st.meals++; addXp(3);
        if (Math.random() < 0.3) setTimeout(REACT.burp, 900);
      }
    }, 150);
  }, 700);
}

/* ---- banho ---- */
$('#bathBtn').addEventListener('click', () => {
  if (!guard()) return;
  if (bathing) { endBath(); return; }
  if (S.hygiene >= 95) return say('Já está limpinho ✨');
  bathing = true; cat.classList.add('bath');
  $('#bathBtn').style.outline = '4px solid #4caf50';
  say('Esfregue o gatinho com o dedo! 🫧', 4000);
});
function endBath() {
  bathing = false; cat.classList.remove('bath');
  $('#bathBtn').style.outline = ''; save();
}
function scrub(e, d) {
  acc += d;
  S.hygiene = clamp(S.hygiene + d / 25);
  if (acc > 22) {
    acc = 0;
    const b = document.createElement('div');
    b.className = 'fx'; b.textContent = Math.random() < 0.5 ? '🫧' : '✨';
    b.style.left = (e.clientX - 12) + 'px'; b.style.top = (e.clientY - 12) + 'px';
    document.body.appendChild(b); setTimeout(() => b.remove(), 1000);
  }
  if (S.hygiene >= 100) { endBath(); say('Limpinho e cheiroso! ✨'); S.fun = clamp(S.fun + 5); S.st.baths++; confetti(16); addXp(5); }
  renderHud();
}

/* ---- loja de chapéus ---- */
const HATS = [
  { id: 'none', e: '🚫', n: 'Sem chapéu', p: 0 },
  { id: '🎀', e: '🎀', n: 'Laço', p: 15 },
  { id: '🎩', e: '🎩', n: 'Cartola', p: 20 },
  { id: '🧢', e: '🧢', n: 'Boné', p: 25 },
  { id: '🎓', e: '🎓', n: 'Formatura', p: 30 },
  { id: '🤠', e: '🤠', n: 'Cowboy', p: 35 },
  { id: '🌸', e: '🌸', n: 'Flor', p: 10 },
  { id: '👒', e: '👒', n: 'Chapéu de sol', p: 20 },
  { id: '🎧', e: '🎧', n: 'Fones', p: 40, lv: 2 },
  { id: '👑', e: '👑', n: 'Coroa', p: 50, lv: 3 },
  { id: '🦄', e: '🦄', n: 'Unicórnio', p: 60, lv: 5 },
];
function shop() {
  openPanel('Loja de chapéus 🛍️  (🪙 ' + Math.floor(S.coins) + ')', HATS.map(h => {
    const own = S.hats.includes(h.id), locked = !own && S.level < (h.lv || 1);
    return {
      e: locked ? '🔒' : h.e, n: h.n, on: S.hat === h.id,
      sub: locked ? '⭐ nível ' + h.lv : own ? (S.hat === h.id ? 'usando' : 'usar') : '🪙 ' + h.p,
      dis: locked || (!own && S.coins < h.p),
      fn: () => {
        if (locked) return say(`Chegue ao nível ${h.lv} ⭐`);
        if (!own) {
          if (S.coins < h.p) return say('Faltam moedas 🪙');
          S.coins -= h.p; S.hats.push(h.id);
        }
        S.hat = h.id; save(); checkAlbum(); renderHud(); shop(); blip(880, 0.1, 'triangle', 0.2);
      },
    };
  }));
}
$('#shopBtn').addEventListener('click', () => { if (started) shop(); });

/* ---- minigames ---- */
const GAMES = [
  { e: '🐟', n: 'Pescaria', a: '🐟', gold: '🐠', anim: 'fall', bg: 'linear-gradient(#6ec6ff,#1b6ca8)', tip: 'Toque nos peixes!' },
  { e: '🎈', n: 'Balões', a: '🎈', gold: '🎁', anim: 'floatup', bg: 'linear-gradient(#ffd6f0,#8fc9ff)', tip: 'Estoure os balões!' },
];
$('#gameBtn').addEventListener('click', () => {
  if (!guard()) return;
  if (S.energy < 15) return say('Estou cansado demais 😴');
  openPanel('Brincar 🎮', GAMES.map(g => ({ e: g.e, n: g.n, sub: 'jogar', fn: () => { closePanel(); playGame(g); } })));
});
function playGame(G) {
  playing = true;
  const g = $('#game'); g.style.background = G.bg; $('#gtip').textContent = G.tip; g.classList.add('on');
  let score = 0, left = 20;
  const upd = () => { $('#gscore').textContent = G.a + ' ' + score; $('#gtime').textContent = left; };
  upd();
  const spawn = () => {
    const f = document.createElement('div');
    const gold = Math.random() < 0.2;
    f.className = 'fish' + (G.anim === 'floatup' ? ' up' : ''); f.textContent = gold ? G.gold : G.a;
    f.style.animationName = G.anim;
    f.style.left = (4 + Math.random() * 80) + '%';
    f.style.animationDuration = (2 + Math.random() * 1.5) + 's';
    f.addEventListener('pointerdown', e => {
      score += gold ? 2 : 1; blip(900 + score * 15, 0.08, 'triangle', 0.2);
      fx(gold ? '🌟' : '💥', e.clientX, e.clientY); f.remove(); upd();
    });
    f.addEventListener('animationend', () => f.remove());
    g.appendChild(f);
  };
  const sp = setInterval(spawn, 600);
  const tm = setInterval(() => {
    left--; upd();
    if (left <= 0) {
      clearInterval(sp); clearInterval(tm);
      g.querySelectorAll('.fish').forEach(x => x.remove());
      g.classList.remove('on'); playing = false; deafUntil = performance.now() + 400;
      S.coins += score; S.fun = clamp(S.fun + score * 3); S.energy = clamp(S.energy - 10); S.st.games++;
      if (score >= 15) confetti(40);
      say(`Você ganhou ${score} 🪙!`); addXp(Math.max(3, score >> 1));
    }
  }, 1000);
}

/* ---- novelo de lã ---- */
const yarn = $('#yarn');
yarn.addEventListener('pointerdown', e => {
  e.stopPropagation();
  if (!guard() || yarn.dataset.r) return;
  yarn.dataset.r = 1; playing = true;
  const dx = Math.min(innerWidth * 0.6, 240);
  cat.classList.add('listen');
  [0, 300, 600, 900, 1200].forEach((t, i) => setTimeout(() => blip(500 + i * 90, 0.07, 'triangle', 0.15), t));
  const an = yarn.animate([{ transform: 'translateX(0) rotate(0)' }, { transform: `translateX(${dx}px) rotate(540deg)` }, { transform: 'translateX(0) rotate(1080deg)' }],
    { duration: 1800, easing: 'ease-in-out' });
  an.onfinish = () => {
    delete yarn.dataset.r; playing = false; deafUntil = performance.now() + 400; cat.classList.remove('listen');
    S.fun = clamp(S.fun + 8); fx('😸', innerWidth / 2, innerHeight * 0.35); laugh(); addXp(1);
  };
});

/* ---- voz ---- */
$('#voiceBtn').addEventListener('click', () => {
  if (!started) return;
  S.voice = (S.voice + 1) % VOICES.length;
  const v = VOICES[S.voice];
  say(`Voz: ${v.n} ${v.e} — fale algo!`); renderHud(); save();
});

/* ---- sono ---- */
function sleepNow(auto) {
  sleeping = true; endBath(); stopPurr();
  cat.classList.add('sleep'); $('#night').classList.add('on'); $('#sleepBtn').textContent = '☀️';
  say(auto ? 'Estou exausto... zzz 💤' : 'Boa noite 💤'); renderHud();
}
function wake(auto) {
  sleeping = false;
  cat.classList.remove('sleep'); $('#night').classList.remove('on'); $('#sleepBtn').textContent = '😴';
  say(auto ? 'Descansado! ☀️' : 'Bom dia! ☀️'); renderHud();
}
$('#sleepBtn').addEventListener('click', () => {
  if (!started) return;
  sleeping ? wake() : sleepNow();
});

/* ================= passagem do tempo ================= */
setInterval(() => {
  if (!started) return;
  const m = 2 / 60;
  if (sleeping) {
    const e = S.energy; decay(m, 0.3); S.energy = clamp(e + 30 * m);
    if (S.energy >= 100) wake(true);
  } else {
    decay(m);
    if (S.energy <= 0) sleepNow(true);
  }
  renderHud(); save();
}, 2000);

const mic = on => stream && stream.getTracks().forEach(t => { t.enabled = on; });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { save(); mic(false); if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); }
  else if (ctx) { // volta do bloqueio de tela/ligação: reativa o áudio e destrava o gato
    ctx.resume().catch(() => {}); mic(true);
    if (busy && !talking) busy = false;
  }
});
// iOS pode "interromper" o áudio; toda vez que o usuário toca, tentamos retomar
document.addEventListener('pointerdown', () => { if (ctx && ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {}); }, true);

renderHud();
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
