// === FOR: effects.js ===
let sparks = new Array(), popups = new Array(), prevCombo = 0;

function addSparks(x, y, col, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 5;
    sparks.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, col: col, life: 16 });
  }
}

const origDraw = draw;
draw = function() {
  origDraw();
  if (combo > prevCombo && bosses.length > 0) {
    const t = tgt();
    addSparks(t.x, t.y, '#00ffaa', 12);
    popups.push({ x: t.x, y: t.y - 22, txt: 'HIT! x' + combo, col: '#00ffaa', life: 24 });
  }
  prevCombo = combo;

  const pct = p.dCd <= 0 ? 1 : Math.max(0, 1 - p.dCd / 42);
  ctx.fillStyle = '#13131f'; ctx.fillRect(p.x - 14, p.y + 15, 28, 4);
  ctx.fillStyle = pct === 1 ? '#00ffaa' : '#00f3ff'; ctx.fillRect(p.x - 14, p.y + 15, 28 * pct, 4);

  for (let i = 0; i < sparks.length; i++) {
    const s = sparks[i]; ctx.fillStyle = s.col; ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
    s.x += s.vx; s.y += s.vy; s.vx *= 0.92; s.vy *= 0.92; s.life--;
  }
  sparks = sparks.filter(function(s) { return s.life > 0; });

  ctx.font = 'bold 14px Courier New'; ctx.textAlign = 'center';
  for (let i = 0; i < popups.length; i++) {
    const m = popups[i]; ctx.fillStyle = m.col; ctx.fillText(m.txt, m.x, m.y);
    m.y -= 1.1; m.life--;
  }
  popups = popups.filter(function(m) { return m.life > 0; });
};

