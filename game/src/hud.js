// HUD and panels: night clock, catch counter, ledger, shop, tension meter.
import { W, H, BAITS, SPECIES, SHOP, WATER_TOP } from './config.js';
import { drawFish } from './fish.js';
import { clamp } from './random.js';

export function panel(c, x, y, w, h, fill = 'rgba(8,26,44,0.88)') {
  c.fillStyle = fill;
  c.beginPath(); c.roundRect(x, y, w, h, 14); c.fill();
  c.strokeStyle = 'rgba(160,220,255,0.45)'; c.lineWidth = 2; c.stroke();
}
const font = (c, s, w = 700) => { c.font = `${w} ${s}px system-ui, sans-serif`; };

export function drawHUD(c, s) {
  panel(c, 14, 12, W - 28, 54, 'rgba(6,20,38,0.82)');
  c.textAlign = 'left'; c.fillStyle = '#eaf6ff'; font(c, 21, 800);
  c.fillText('THE AURORA LEDGER', 30, 47);
  // night clock
  const frac = clamp(s.timeLeft / s.nightTotal, 0, 1);
  c.fillStyle = '#9fd8f2'; font(c, 13, 700); c.fillText('NIGHT → DAWN MARKET', 318, 32);
  c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.roundRect(318, 38, 190, 12, 6); c.fill();
  const ng = c.createLinearGradient(318, 0, 508, 0);
  ng.addColorStop(0, '#ffd166'); ng.addColorStop(1, '#5ee0b8');
  c.fillStyle = ng; c.beginPath(); c.roundRect(318, 38, 190 * frac, 12, 6); c.fill();
  c.fillStyle = '#fff'; font(c, 15, 800);
  c.fillText(Math.ceil(s.timeLeft) + 's', 516, 49);
  // aurora meter
  c.fillStyle = '#9fd8f2'; font(c, 13, 700); c.fillText('AURORA', 578, 32);
  c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.roundRect(578, 38, 110, 12, 6); c.fill();
  c.fillStyle = '#5ee0b8'; c.beginPath(); c.roundRect(578, 38, 110 * s.aurora, 12, 6); c.fill();
  if (s.aurora > 0.72) { c.fillStyle = '#b8ffdf'; font(c, 13, 800); c.fillText('RARE FISH RISE!', 578, 62); }
  // catch count + money — the counted catch, always on screen
  c.textAlign = 'right';
  c.fillStyle = '#ffd166'; font(c, 24, 800);
  c.fillText('🐟 ' + s.catchCount + ' caught', 880, 48);
  c.fillStyle = '#ffe9a8';
  c.fillText('◉ ' + s.coins + ' coins', 1064, 48);
  c.fillStyle = '#9fd8f2'; font(c, 15, 700);
  c.fillText('ledger worth ' + s.worth + ' ◉', 1250, 48);
  c.textAlign = 'left';
}

export function drawBaitBar(c, s) {
  panel(c, 14, 76, 344, 44, 'rgba(6,20,38,0.78)');
  BAITS.forEach((b, i) => {
    const x = 26 + i * 112, on = s.bait === b.id;
    if (on) { c.fillStyle = 'rgba(255,209,102,0.25)'; c.beginPath(); c.roundRect(x - 6, 82, 106, 32, 9); c.fill(); }
    c.fillStyle = b.color; c.beginPath(); c.arc(x + 8, 98, 7, 0, 7); c.fill();
    c.fillStyle = on ? '#fff' : '#b9d6e8'; font(c, 14, 800);
    c.fillText(b.key + ' ' + ({krill:'Krill',glow:'Glowworm',spoon:'Spoon'})[b.id], x + 20, 103);
  });
  c.fillStyle = '#b9d6e8'; font(c, 13, 600);
  const bait = BAITS.find(b => b.id === s.bait);
  c.fillText(bait.name + ' — ' + bait.blurb + '  ·  stock ' + s.baitStock, 26, 140);
}

// Ledger strip on the cover frame: recent catches + what the night is worth.
export function drawLedgerStrip(c, s) {
  const x = 946, y = 76, w = 320;
  panel(c, x, y, w, 158, 'rgba(24,18,10,0.9)');
  c.strokeStyle = 'rgba(255,209,102,0.6)'; c.beginPath(); c.roundRect(x, y, w, 158, 14); c.stroke();
  c.fillStyle = '#ffd166'; font(c, 17, 800); c.fillText('📒 CATCH LEDGER', x + 16, y + 28);
  c.textAlign = 'right'; c.fillStyle = '#ffe9a8'; font(c, 16, 800);
  c.fillText(s.catchCount + ' fish · ' + s.worth + ' ◉', x + w - 16, y + 28); c.textAlign = 'left';
  const rows = s.ledger.slice(-3).reverse();
  rows.forEach((e, i) => {
    const ry = y + 58 + i * 34;
    const sp = SPECIES.find(q => q.id === e.id);
    if (sp) drawFish(c, sp, x + 44, ry - 5, 1, 0.42, i * 2);
    c.fillStyle = '#f4ecd2'; font(c, 15, 700); c.fillText(e.name, x + 92, ry);
    c.textAlign = 'right'; c.fillStyle = '#ffd166'; font(c, 15, 800);
    c.fillText(e.kg.toFixed(1) + ' kg · ' + e.value + ' ◉', x + w - 16, ry); c.textAlign = 'left';
  });
  if (!rows.length) { c.fillStyle = '#cbbd97'; font(c, 14, 600); c.fillText('No catches yet — first fish writes the page.', x + 16, y + 62); }
}

export function drawDepthMeter(c, s) {
  const x = 26, y0 = WATER_TOP + 30, y1 = H - 66;
  panel(c, x - 12, y0 - 26, 64, y1 - y0 + 44, 'rgba(6,20,38,0.72)');
  c.fillStyle = '#9fd8f2'; font(c, 12, 800); c.fillText('DEPTH', x - 4, y0 - 8);
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, '#2a8fb8'); g.addColorStop(1, '#06263f');
  c.fillStyle = g; c.beginPath(); c.roundRect(x + 8, y0, 16, y1 - y0, 8); c.fill();
  c.fillStyle = '#dff4ff'; font(c, 11, 700);
  [0, 6, 12, 18, 24].forEach(m => c.fillText(m + 'm', x + 28, y0 + (m / 24) * (y1 - y0) + 4));
  if (s.sonar) for (const f of s.fishes) {
    c.fillStyle = f.sp.rare || f.sp.aurora ? '#ffd166' : 'rgba(200,240,255,0.8)';
    c.beginPath(); c.arc(x + 16, y0 + f.depth * (y1 - y0), 3.2, 0, 7); c.fill();
  }
  if (s.hookDepth != null) {
    const hy = y0 + s.hookDepth * (y1 - y0);
    c.fillStyle = '#ffd166';
    c.beginPath(); c.moveTo(x + 2, hy); c.lineTo(x + 14, hy - 7); c.lineTo(x + 14, hy + 7); c.closePath(); c.fill();
  }
}

// The fight: keep the needle in the green, ease off on the surge.
export function drawTension(c, s) {
  const f = s.fight; if (!f) return;
  const x = 330, y = H - 100, w = 620;
  panel(c, x - 18, y - 44, w + 36, 112, 'rgba(6,20,38,0.88)');
  c.fillStyle = '#fff'; font(c, 19, 800);
  c.fillText('🎣 ' + f.sp.name + '  ·  ' + f.kg.toFixed(1) + ' kg', x, y - 16);
  c.textAlign = 'right';
  c.fillStyle = f.surging ? '#ff6b5e' : '#5ee0b8'; font(c, 19, 800);
  c.fillText(f.surging ? '⚠ SURGE — EASE OFF!' : 'HOLD SPACE TO REEL', x + w, y - 16);
  c.textAlign = 'left';
  // distance to the hole
  c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.roundRect(x, y - 4, w, 12, 6); c.fill();
  c.fillStyle = '#5ee0b8'; c.beginPath(); c.roundRect(x, y - 4, w * (1 - f.distance), 12, 6); c.fill();
  c.fillStyle = '#b9d6e8'; font(c, 12, 700); c.fillText('TO THE HOLE', x, y + 22);
  // tension bar with green zone
  const ty = y + 30;
  c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.roundRect(x, ty, w, 18, 9); c.fill();
  c.fillStyle = 'rgba(94,224,184,0.85)';
  c.beginPath(); c.roundRect(x + w * f.green[0], ty, w * (f.green[1] - f.green[0]), 18, 9); c.fill();
  c.fillStyle = 'rgba(255,107,94,0.9)';
  c.beginPath(); c.roundRect(x + w * 0.88, ty, w * 0.12, 18, 9); c.fill();
  const nx = x + w * clamp(f.tension, 0, 1);
  c.fillStyle = '#fff'; c.fillRect(nx - 3, ty - 6, 6, 30);
  c.beginPath(); c.moveTo(nx - 9, ty - 8); c.lineTo(nx + 9, ty - 8); c.lineTo(nx, ty + 2); c.closePath(); c.fill();
  c.fillStyle = '#b9d6e8'; font(c, 12, 700);
  c.fillText('LINE TENSION — green reels fastest, red snaps', x, ty + 36);
}

export function drawPrompt(c, text, sub = '') {
  c.textAlign = 'center';
  panel(c, W / 2 - 340, H - 64, 680, sub ? 54 : 42, 'rgba(6,20,38,0.85)');
  c.fillStyle = '#fff'; font(c, 19, 800); c.fillText(text, W / 2, H - 36);
  if (sub) { c.fillStyle = '#b9d6e8'; font(c, 14, 600); c.fillText(sub, W / 2, H - 16); }
  c.textAlign = 'left';
}

export function drawCatchCard(c, s) {
  const e = s.lastCatch; if (!e) return;
  const sp = SPECIES.find(q => q.id === e.id);
  const x = W / 2 - 260, y = 128;
  panel(c, x, y, 520, 196, 'rgba(24,18,10,0.94)');
  c.strokeStyle = 'rgba(255,209,102,0.8)'; c.lineWidth = 3;
  c.beginPath(); c.roundRect(x, y, 520, 196, 14); c.stroke();
  c.textAlign = 'center'; c.fillStyle = '#ffd166'; font(c, 20, 800);
  c.fillText('✦ CAUGHT!  #' + s.catchCount + ' in the ledger ✦', W / 2, y + 36);
  if (sp) drawFish(c, sp, W / 2, y + 92, 1, Math.min(1.5, 0.7 + sp.size * 0.55), s.t * 9);
  c.fillStyle = '#fff'; font(c, 27, 800); c.fillText(e.name, W / 2, y + 152);
  c.fillStyle = '#ffe9a8'; font(c, 19, 700);
  c.fillText(e.kg.toFixed(1) + ' kg  ·  worth ' + e.value + ' ◉  ·  night total ' + s.worth + ' ◉', W / 2, y + 180);
  c.textAlign = 'left';
}

export function drawTitle(c, s) {
  c.fillStyle = 'rgba(4,14,28,0.45)'; c.fillRect(0, 0, W, H);
  c.textAlign = 'center';
  c.fillStyle = '#b8ffdf'; font(c, 19, 800);
  c.fillText('✦  ONE NIGHT · THREE HOLES · TWELVE SPECIES  ✦', W / 2, 118);
  c.fillStyle = '#fff'; font(c, 76, 900);
  c.shadowColor = 'rgba(94,224,184,0.7)'; c.shadowBlur = 26;
  c.fillText('THE AURORA LEDGER', W / 2, 192);
  c.shadowBlur = 0;
  c.fillStyle = '#dff4ff'; font(c, 22, 600);
  c.fillText('Ice-fish under the northern lights. Sell the night at the dawn market.', W / 2, 232);
  panel(c, W / 2 - 430, 470, 860, 196, 'rgba(6,20,38,0.92)');
  c.fillStyle = '#ffd166'; font(c, 19, 800); c.fillText('HOW THE NIGHT WORKS', W / 2, 504);
  c.fillStyle = '#eaf6ff'; font(c, 18, 600);
  const lines = [
    'A / D — walk between holes      1 / 2 / 3 — choose bait for the depth',
    'HOLD SPACE — lower the hook, release at your depth, wait for the bite !',
    'SPACE — strike! Then hold to reel, ease off when it surges: read the tension.',
    'B — dawn-market shop & ledger      Strong aurora wakes the rare fish.',
  ];
  lines.forEach((l, i) => c.fillText(l, W / 2, 540 + i * 32));
  c.fillStyle = '#5ee0b8'; font(c, 26, 800);
  if (Math.sin(s.t * 3.4) > -0.45) c.fillText('▶  PRESS ENTER TO DRILL THE FIRST HOLE', W / 2, 716);
  c.textAlign = 'left';
}

export function drawShopLedger(c, s) {
  c.fillStyle = 'rgba(4,14,28,0.62)'; c.fillRect(0, 0, W, H);
  panel(c, 120, 92, 1040, 616, 'rgba(24,18,10,0.96)');
  c.strokeStyle = 'rgba(255,209,102,0.7)'; c.lineWidth = 3;
  c.beginPath(); c.roundRect(120, 92, 1040, 616, 14); c.stroke();
  c.fillStyle = '#ffd166'; font(c, 30, 800);
  c.fillText('📒 DAWN MARKET & CATCH LEDGER', 152, 140);
  c.textAlign = 'right'; c.fillStyle = '#ffe9a8'; font(c, 22, 800);
  c.fillText(s.catchCount + ' fish · worth ' + s.worth + ' ◉ · purse ' + s.coins + ' ◉', 1128, 140);
  c.textAlign = 'left';
  // species log grid (left)
  c.fillStyle = '#f4ecd2'; font(c, 17, 800); c.fillText('SPECIES LOG — ' + s.seen.size + ' / ' + SPECIES.length, 152, 178);
  SPECIES.forEach((sp, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 152 + col * 196, y = 196 + row * 92;
    const got = s.seen.has(sp.id);
    panel(c, x, y, 184, 82, got ? 'rgba(46,74,52,0.85)' : 'rgba(30,30,34,0.85)');
    drawFish(c, sp, x + 92, y + 30, 1, 0.62, i * 1.7, got ? 1 : 0.18);
    c.textAlign = 'center';
    c.fillStyle = got ? '#fff' : '#8a8f98'; font(c, 14, 800);
    c.fillText(got ? sp.name : '???', x + 92, y + 66);
    c.fillStyle = '#cbbd97'; font(c, 12, 600);
    c.fillText(got ? sp.value + ' ◉ · ' + (s.best[sp.id] ? s.best[sp.id].toFixed(1) + ' kg best' : '') : 'not yet caught', x + 92, y + 80);
    c.textAlign = 'left';
  });
  // shop (right)
  const sx = 776;
  c.fillStyle = '#f4ecd2'; font(c, 17, 800); c.fillText('SHOP — gear changes the cast', sx, 178);
  SHOP.forEach((item, i) => {
    const y = 196 + i * 92, owned = s.owned[item.id] || 0;
    const afford = s.coins >= item.price && owned < item.max;
    panel(c, sx, y, 352, 82, afford ? 'rgba(46,58,30,0.9)' : 'rgba(34,30,24,0.9)');
    c.fillStyle = '#fff'; font(c, 18, 800);
    c.fillText((i + 1) + '. ' + item.name + (owned ? '  ×' + owned : ''), sx + 16, y + 30);
    c.fillStyle = '#cbbd97'; font(c, 14, 600); c.fillText(item.blurb, sx + 16, y + 54);
    c.textAlign = 'right'; c.fillStyle = afford ? '#ffd166' : '#8a8f98'; font(c, 19, 800);
    c.fillText(owned >= item.max ? 'MAX' : item.price + ' ◉', sx + 336, y + 36); c.textAlign = 'left';
  });
  c.fillStyle = '#b9d6e8'; font(c, 16, 700); c.textAlign = 'center';
  c.fillText('Press 1–4 to buy · B or ESC to return to the ice', W / 2, 682);
  c.textAlign = 'left';
}

export function drawDawn(c, s) {
  c.fillStyle = 'rgba(20,16,30,0.66)'; c.fillRect(0, 0, W, H);
  panel(c, W / 2 - 360, 150, 720, 470, 'rgba(24,18,10,0.96)');
  c.strokeStyle = 'rgba(255,209,102,0.8)'; c.lineWidth = 3;
  c.beginPath(); c.roundRect(W / 2 - 360, 150, 720, 470, 14); c.stroke();
  c.textAlign = 'center';
  c.fillStyle = '#ffd166'; font(c, 22, 800); c.fillText('🌅 DAWN — THE MARKET OPENS', W / 2, 206);
  c.fillStyle = '#fff'; font(c, 54, 900);
  c.fillText(s.worth + ' ◉', W / 2, 272);
  c.fillStyle = '#f4ecd2'; font(c, 20, 700);
  c.fillText(s.catchCount + ' fish in the ledger · ' + s.seen.size + ' / ' + SPECIES.length + ' species', W / 2, 312);
  const grade = s.worth >= 600 ? 'S — LEGEND OF THE ICE' : s.worth >= 380 ? 'A — MASTER OF THE HOLES'
    : s.worth >= 220 ? 'B — A FINE NIGHT' : s.worth >= 110 ? 'C — SUPPER IS SAFE' : 'D — THE FISH SEND THANKS';
  c.fillStyle = '#5ee0b8'; font(c, 30, 800); c.fillText(grade, W / 2, 366);
  s.ledger.slice(-5).reverse().forEach((e, i) => {
    const sp = SPECIES.find(q => q.id === e.id);
    if (sp) drawFish(c, sp, W / 2 - 190, 404 + i * 40, 1, 0.5, i * 2);
    c.textAlign = 'left'; c.fillStyle = '#f4ecd2'; font(c, 17, 700);
    c.fillText(e.name, W / 2 - 120, 410 + i * 40);
    c.textAlign = 'right'; c.fillStyle = '#ffd166';
    c.fillText(e.kg.toFixed(1) + ' kg · ' + e.value + ' ◉', W / 2 + 250, 410 + i * 40);
    c.textAlign = 'center';
  });
  c.fillStyle = '#5ee0b8'; font(c, 22, 800);
  c.fillText('▶ PRESS ENTER FOR ANOTHER NIGHT', W / 2, 592);
  c.textAlign = 'left';
}
