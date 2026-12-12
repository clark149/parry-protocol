// === FOR: game.js (PART 1 OF 2 — PASTE AT TOP) ===
const c = document.getElementById('c'), ctx = c.getContext('2d');
let ac = null, bgm = null, beat = 0, keys = new Object(), bullets = new Array(), slashes = new Array(), trails = new Array();
let shake = 0, wave = 1, combo = 0, state = 'play', bTime = 0, fast = true, cut = 0;
let p = { x: 450, y: 440, r: 12, dCd: 0, dTime: 0, sCd: 0, side: 1 }, bosses = new Array();

function tone(f1, f2, t, d, v) {
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = t || 'triangle'; o.frequency.setValueAtTime(f1, ac.currentTime); o.frequency.exponentialRampToValueAtTime(f2, ac.currentTime + d);
    g.gain.setValueAtTime(v || 0.2, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d);
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
  } catch (e) {}
}
function ding() { tone(1760, 1750, 'sine', 0.28, 0.28); tone(2637, 2630, 'triangle', 0.18, 0.15); }
function stopBgm() { if (bgm) { clearInterval(bgm); bgm = null; } }
function startBgm() {
  stopBgm(); beat = 0;
  const bass = new Array(73.42, 73.42, 146.83, 73.42, 87.31, 87.31, 98.0, 110.0), lead = new Array(587.33, 698.46, 880.0, 1046.5);
  bgm = setInterval(function() {
    if (state !== 'play' || wave !== 4) { stopBgm(); return; }
    const b = bass[beat % 8]; tone(b, b * 0.98, 'sawtooth', 0.11, 0.13);
    if (beat % 2 === 1) { const l = lead[(beat >> 1) % 4]; tone(l, l, 'square', 0.08, 0.06); }
    beat++;
  }, 125);
}
function mkB(t, x, y, hp) { return { t: t, x: x, y: y, r: t === 2 ? 32 : 26, hp: hp, max: hp, vx: t === 3 ? 0.85 : (t === 2 ? -2.2 : 3.4), vy: t === 3 ? 0.65 : 2.1, cd: t === 3 ? (wave === 4 ? 130 : 75) : (t === 1 ? 38 : 55), lsr: null }; }
function spawn() {
  bullets = new Array(); bTime = 0; state = 'play';
  if (wave === 1) bosses = new Array(mkB(1, 450, 120, 180));
  else if (wave === 2) bosses = new Array(mkB(2, 450, 120, 240));
  else if (wave === 3) bosses = new Array(mkB(3, 450, 120, 280));
  else { bosses = new Array(mkB(1, 220, 110, 140), mkB(2, 450, 140, 160), mkB(3, 680, 110, 180)); startBgm(); }
  document.getElementById('wave').innerText = wave === 4 ? '4/4 [HIDDEN]' : wave + '/3';
  document.getElementById('bossName').innerText = new Array('THE ENFORCER', 'THE JUGGERNAUT', 'SOLARIS_V', 'TRINITY_PROTOCOL')[wave - 1];
  hud();
}
function resetGame() { stopBgm(); wave = 1; combo = 0; state = 'play'; fast = true; cut = 0; p = { x: 450, y: 440, r: 12, dCd: 0, dTime: 0, sCd: 0, side: 1 }; spawn(); }
function tgt() { let b = bosses[0], m = 9999; for (let i = 0; i < bosses.length; i++) { const d = Math.hypot(bosses[i].x - p.x, bosses[i].y - p.y); if (d < m) { m = d; b = bosses[i]; } } return b; }
function hud() {
  let hp = 0, max = 0; for (let i = 0; i < bosses.length; i++) { hp += Math.max(0, bosses[i].hp); max += bosses[i].max; }
  document.getElementById('bossBar').style.width = (max > 0 ? (hp / max) * 100 : 0) + '%';
  document.getElementById('combo').innerText = combo;
  document.getElementById('styleRank').innerText = new Array('D', 'C', 'B', 'A', 'S', 'SS', 'SSS')[Math.min(6, Math.floor(combo / 3))];
}
function slash() {
  if (state !== 'play' || p.sCd > 0 || bosses.length === 0) return;
  const target = tgt(), rng = (wave === 3 || wave === 4) ? 120 : 65; p.sCd = 14; p.side *= -1; tone(520, 110, 'sawtooth', 0.09, 0.16);
  slashes.push({ ang: Math.atan2(target.y - p.y, target.x - p.x), life: 8, rad: rng });
  for (let i = 0; i < bosses.length; i++) if (Math.hypot(bosses[i].x - p.x, bosses[i].y - p.y) < bosses[i].r + rng) { bosses[i].hp -= 18; combo++; shake = 10; tone(160, 45, 'square', 0.12, 0.22); }
  let def = false;
  for (let i = 0; i < bullets.length; i++) { const o = bullets[i]; if (!o.ok && Math.hypot(o.x - p.x, o.y - p.y) < 85 + o.r) { const a = Math.atan2(target.y - o.y, target.x - o.x); o.vx = Math.cos(a) * 13; o.vy = Math.sin(a) * 13; o.ok = true; combo++; shake = 8; def = true; } }
  if (def) ding();
  checkClear();
}
function checkClear() {
  bosses = bosses.filter(function(b) { return b.hp > 0; }); hud();
  if (bosses.length === 0) {
    if (bTime > 12) fast = false;
    if (wave < 3) { wave++; spawn(); }
    else if (wave === 3 && fast) { state = 'fake'; cut = 170; bullets = new Array(); tone(523, 1046, 'sine', 0.35, 0.25); }
    else { stopBgm(); state = 'win'; tone(523, 1046, 'sine', 0.4, 0.25); }
  }
}
function die() { stopBgm(); state = 'dead'; shake = 20; tone(180, 40, 'sawtooth', 0.35, 0.28); }
window.onkeydown = function(e) { const k = e.key.toLowerCase(); keys[k] = true; if (k === 'q' && state === 'play' && p.dCd <= 0) { p.dCd = 42; p.dTime = 10; shake = 4; tone(260, 780, 'sine', 0.11, 0.18); } if (k === 'r') resetGame(); };
window.onkeyup = function(e) { keys[e.key.toLowerCase()] = false; };
c.onmousedown = function(e) { if (e.button === 0) slash(); };
function lDist(px, py, x1, y1, x2, y2) { const l2 = (x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1), t = Math.max(0, Math.min(1, ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / (l2 || 1))); return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1))); }
// === FOR: game.js (PART 2 OF 2 — PASTE RIGHT BELOW PART 1) ===
function update() {
  if (shake > 0) shake--;
  if (state === 'fake') { if (--cut === 105) { shake = 24; tone(120, 45, 'sawtooth', 0.45, 0.3); } if (cut === 55) { shake = 14; tone(330, 880, 'square', 0.25, 0.25); } if (cut <= 0) { wave = 4; spawn(); } return; }
  if (state !== 'play' || bosses.length === 0) return;
  bTime += 1 / 60; if (p.dCd > 0) p.dCd--; if (p.dTime > 0) p.dTime--; if (p.sCd > 0) p.sCd--;
  const mx = (keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0), my = (keys['s'] ? 1 : 0) - (keys['w'] ? 1 : 0), len = Math.hypot(mx, my) || 1, spd = p.dTime > 0 ? 13 : 4.5;
  p.x = Math.max(16, Math.min(884, p.x + (mx / len) * spd)); p.y = Math.max(16, Math.min(544, p.y + (my / len) * spd));
  if (p.dTime > 0) trails.push({ x: p.x, y: p.y, life: 8 });
  for (let i = 0; i < bosses.length; i++) {
    const b = bosses[i];
    if (b.t === 2) { const dp = Math.hypot(b.x - p.x, b.y - p.y); if (dp < 260) { const aw = Math.atan2(b.y - p.y, b.x - p.x); b.x = Math.max(45, Math.min(855, b.x + Math.cos(aw) * 3.2)); b.y = Math.max(45, Math.min(515, b.y + Math.sin(aw) * 3.2)); } else { b.x += b.vx; b.y += b.vy; if (b.x < 45 || b.x > 855) b.vx *= -1; if (b.y < 45 || b.y > 515) b.vy *= -1; } }
    else if (b.t !== 3 || !b.lsr) { b.x += b.vx; b.y += b.vy; if (b.x < 45 || b.x > 855) b.vx *= -1; if (b.y < 45 || b.y > 250) b.vy *= -1; }
    if (b.t !== 3 && p.dTime <= 0 && Math.hypot(b.x - p.x, b.y - p.y) < b.r + p.r - 4) { die(); return; }
    const base = Math.atan2(p.y - b.y, p.x - b.x);
    if (b.t === 3) {
      if (!b.lsr && --b.cd <= 0) { b.lsr = { ang: base, chg: 75, fire: 14 }; tone(220, 880, 'sine', 0.75, 0.14); }
      else if (b.lsr && b.lsr.chg > 0) { if (b.lsr.chg > 28) b.lsr.ang = base; if (--b.lsr.chg === 0) { shake = 16; tone(980, 90, 'sawtooth', 0.25, 0.28); } }
      else if (b.lsr) { for (let s = -1; s <= 1; s++) { const a = b.lsr.ang + s * 0.38, lx = b.x + Math.cos(a) * 1200, ly = b.y + Math.sin(a) * 1200; if (p.dTime <= 0 && lDist(p.x, p.y, b.x, b.y, lx, ly) < p.r + 7) { die(); return; } } if (--b.lsr.fire <= 0) { b.lsr = null; b.cd = wave === 4 ? 145 : 75; } }
    } else if (--b.cd <= 0) {
      if (b.t === 1) { b.cd = wave === 4 ? 52 : 38; for (let s = -1; s <= 1; s++) bullets.push({ x: b.x, y: b.y, vx: Math.cos(base + s * 0.22) * 5.2, vy: Math.sin(base + s * 0.22) * 5.2, r: 5, dmg: 14, ok: false, col: '#ffea00' }); }
      else { b.cd = wave === 4 ? 55 : 60; bullets.push({ x: b.x, y: b.y, vx: Math.cos(base) * 2.8, vy: Math.sin(base) * 2.8, r: 16, dmg: 28, ok: false, col: '#ff6600' }); }
    }
  }
  let next = new Array();
  for (let i = 0; i < bullets.length; i++) {
    const o = bullets[i]; o.x += o.vx; o.y += o.vy; if (o.x < -20 || o.x > 920 || o.y < -20 || o.y > 580) continue;
    let hit = false;
    if (o.ok) { for (let j = 0; j < bosses.length; j++) if (Math.hypot(o.x - bosses[j].x, o.y - bosses[j].y) < bosses[j].r + o.r) { bosses[j].hp -= o.dmg; shake = 10; tone(160, 45, 'square', 0.12, 0.22); hit = true; break; } if (hit) { checkClear(); continue; } }
    else if (p.dTime <= 0 && Math.hypot(o.x - p.x, o.y - p.y) < p.r + o.r - 2) { die(); return; }
    next.push(o);
  }
  bullets = next;
}
function draw() {
  ctx.save(); if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  for (let gx = 0; gx < 900; gx += 20) for (let gy = 0; gy < 560; gy += 20) { ctx.fillStyle = ((gx / 20 + gy / 20) % 2 === 0) ? '#0b0b14' : '#0f0f1c'; ctx.fillRect(gx, gy, 20, 20); }
  for (let i = 0; i < bosses.length; i++) {
    const b = bosses[i]; if (!b.lsr) continue;
    for (let s = -1; s <= 1; s++) {
      const a = b.lsr.ang + s * 0.38, lx = b.x + Math.cos(a) * 1200, ly = b.y + Math.sin(a) * 1200;
      if (b.lsr.chg > 0) { ctx.strokeStyle = b.lsr.chg <= 28 ? '#ffffff' : 'rgba(217, 0, 255, 0.75)'; ctx.lineWidth = b.lsr.chg <= 28 ? 4 : 2; ctx.setLineDash(b.lsr.chg <= 28 ? new Array() : new Array(8, 8)); ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(lx, ly); ctx.stroke(); ctx.setLineDash(new Array()); }
      else { ctx.strokeStyle = 'rgba(217, 0, 255, 0.45)'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(lx, ly); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(lx, ly); ctx.stroke(); }
    }
  }
  for (let i = 0; i < trails.length; i++) { ctx.fillStyle = 'rgba(0, 243, 255, ' + (trails[i].life / 12) + ')'; ctx.fillRect(trails[i].x - 10, trails[i].y - 10, 20, 20); trails[i].life--; }
  trails = trails.filter(function(t) { return t.life > 0; });
  const target = bosses.length > 0 ? tgt() : { x: 450, y: 120 }, lock = Math.atan2(target.y - p.y, target.x - p.x), ext = (wave === 3 || wave === 4) ? 14 : 0;
  ctx.fillStyle = p.dTime > 0 ? '#ffffff' : '#00f3ff'; ctx.fillRect(p.x - 10, p.y - 10, 20, 20); ctx.fillStyle = '#07070c'; ctx.fillRect(p.x - 6, p.y - 4, 12, 4);
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(lock + (p.sCd > 6 ? p.side * (p.sCd - 6) * 0.22 : p.side * -0.55));
  ctx.fillStyle = '#1f1f2e'; ctx.fillRect(6, -2, 10, 4); ctx.fillStyle = '#fcee0a'; ctx.fillRect(16, -5, 3, 10); ctx.fillStyle = '#e0ffff'; ctx.fillRect(19, -2, 14 + ext, 3); ctx.fillRect(33 + ext, -3, 12, 3); ctx.fillRect(45 + ext, -4, 8, 2); ctx.fillStyle = '#00ffaa'; ctx.fillRect(19, -3, 34 + ext, 1); ctx.restore();
  for (let i = 0; i < slashes.length; i++) { ctx.strokeStyle = 'rgba(0, 255, 170, ' + (slashes[i].life / 8) + ')'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(p.x, p.y, slashes[i].rad, slashes[i].ang - 1.1, slashes[i].ang + 1.1); ctx.stroke(); slashes[i].life--; }
  slashes = slashes.filter(function(s) { return s.life > 0; });
  const cols = new Array('#ff0055', '#ff6600', '#d900ff');
  for (let i = 0; i < bosses.length; i++) { const b = bosses[i]; ctx.fillStyle = cols[b.t - 1]; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); if (b === target) { ctx.strokeStyle = '#00f3ff'; ctx.lineWidth = 2; ctx.strokeRect(b.x - b.r - 6, b.y - b.r - 6, (b.r + 6) * 2, (b.r + 6) * 2); } }
  for (let i = 0; i < bullets.length; i++) { const o = bullets[i]; ctx.fillStyle = o.ok ? '#00ff66' : o.col; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill(); }
  if (state === 'play') { ctx.fillStyle = '#00f3ff'; ctx.font = 'bold 14px Courier New'; ctx.textAlign = 'left'; ctx.fillText('TIME: ' + bTime.toFixed(1) + 's', 14, 22); }
  if (state === 'fake') {
    ctx.fillStyle = 'rgba(7, 7, 12, 0.9)'; ctx.fillRect(0, 0, 900, 560); ctx.textAlign = 'center';
    if (cut > 105) { ctx.fillStyle = '#00ff66'; ctx.font = 'bold 36px Courier New'; ctx.fillText('PROTOCOL COMPLETE // ALL 3 BOSSES SLAIN', 450, 270); }
    else if (cut > 55) { ctx.fillStyle = '#ff0055'; ctx.font = 'bold 40px Courier New'; ctx.fillText('ERROR // SYSTEM BREACH DETECTED', 450 + (Math.random() - 0.5) * 14, 270); }
    else { ctx.fillStyle = '#00f3ff'; ctx.font = 'bold 46px Courier New'; ctx.fillText('HIDDEN WAVE', 450, 265); ctx.fillStyle = '#ff0055'; ctx.font = 'bold 24px Courier New'; ctx.fillText('TRINITY_PROTOCOL', 450, 308); }
  } else if (state !== 'play') {
    ctx.fillStyle = 'rgba(7, 7, 12, 0.85)'; ctx.fillRect(0, 0, 900, 560); ctx.fillStyle = state === 'win' ? '#00ff66' : '#ff0055'; ctx.font = 'bold 34px Courier New'; ctx.textAlign = 'center';
    ctx.fillText(state === 'win' ? (wave === 4 ? 'TRUE ENDING // TRINITY PROTOCOL SLAIN' : 'PROTOCOL COMPLETE // ALL 3 BOSSES SLAIN') : 'FLATLINED // PRESS [R] TO RESTART', 450, 270);
    ctx.font = 'bold 18px Courier New'; ctx.fillStyle = '#00f3ff'; ctx.fillText('FINAL COMBO: ' + combo + 'x // PRESS [R] TO PLAY AGAIN', 450, 310);
  }
  ctx.restore();
}
function loop() { update(); draw(); requestAnimationFrame(loop); }
resetGame(); loop();
