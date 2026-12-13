// World rendering: aurora sky, ice sheet in cross-section, underwater strata.
import { W, H, ICE_Y, WATER_TOP, HOLES } from './config.js';
import { mulberry } from './random.js';

const stars = (() => { const r = mulberry(77); return Array.from({ length: 170 }, () => [r() * W, r() * 215, r() * 1.7 + 0.4, r()]); })();
const plankton = (() => { const r = mulberry(31); return Array.from({ length: 130 }, () => [r() * W, WATER_TOP + 20 + r() * (H - WATER_TOP - 60), r() * 2 + 0.6, r()]); })();
const reeds = (() => { const r = mulberry(9); return Array.from({ length: 26 }, () => [40 + r() * 430, 60 + r() * 150, r()]); })();
const rocks = (() => { const r = mulberry(55); return Array.from({ length: 22 }, () => [r() * W, 26 + r() * 70, r()]); })();

export function drawSky(c, t, aurora) {
  const g = c.createLinearGradient(0, 0, 0, ICE_Y);
  g.addColorStop(0, '#050d24'); g.addColorStop(0.55, '#0a2140'); g.addColorStop(1, '#14425e');
  c.fillStyle = g; c.fillRect(0, 0, W, ICE_Y + 2);
  for (const [x, y, s, tw] of stars) {
    c.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + tw * 9));
    c.fillStyle = '#eaf4ff'; c.fillRect(x, y, s, s);
  }
  c.globalAlpha = 1;
  // moon
  c.fillStyle = '#f4ecd2'; c.beginPath(); c.arc(1128, 62, 30, 0, 7); c.fill();
  c.fillStyle = '#0a2140'; c.beginPath(); c.arc(1144, 52, 26, 0, 7); c.fill();
  // aurora ribbons (intensity 0..1 gates rare fish)
  const ribbons = [
    ['rgba(70,255,180,', 40, 0.85], ['rgba(90,220,255,', 76, 0.55], ['rgba(190,130,255,', 112, 0.4],
  ];
  for (let i = 0; i < ribbons.length; i++) {
    const [col, baseY, a] = ribbons[i];
    c.beginPath();
    for (let x = -40; x <= W + 40; x += 32) {
      const y = baseY + Math.sin(x * 0.004 + t * 0.35 + i * 1.7) * 26 + Math.sin(x * 0.011 - t * 0.2) * 10;
      x === -40 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    for (let x = W + 40; x >= -40; x -= 32) {
      const y = baseY + 58 + Math.sin(x * 0.004 + t * 0.35 + i * 1.7) * 26;
      c.lineTo(x, y);
    }
    c.closePath();
    const rg = c.createLinearGradient(0, baseY - 30, 0, baseY + 90);
    rg.addColorStop(0, col + (a * aurora) + ')'); rg.addColorStop(1, col + '0)');
    c.fillStyle = rg; c.fill();
  }
  // far mountains + pines
  c.fillStyle = '#0d2c46';
  c.beginPath(); c.moveTo(0, ICE_Y);
  const peaks = [[0,196],[120,140],[235,190],[360,118],[480,182],[610,132],[730,188],[860,124],[985,184],[1100,142],[1280,196]];
  for (const [x, y] of peaks) c.lineTo(x, y);
  c.lineTo(W, ICE_Y); c.closePath(); c.fill();
  c.fillStyle = 'rgba(230,245,255,0.85)';
  for (const [x, y] of peaks.slice(1, -1)) {
    c.beginPath(); c.moveTo(x - 17, y + 20); c.lineTo(x, y); c.lineTo(x + 17, y + 20);
    c.lineTo(x + 6, y + 13); c.lineTo(x, y + 19); c.lineTo(x - 7, y + 12); c.closePath(); c.fill();
  }
  c.fillStyle = '#081c30';
  for (let x = 8; x < W; x += 46) {
    const h = 34 + ((x * 37) % 26);
    c.beginPath(); c.moveTo(x, ICE_Y); c.lineTo(x + 11, ICE_Y - h); c.lineTo(x + 22, ICE_Y); c.fill();
    c.beginPath(); c.moveTo(x + 3, ICE_Y - h * 0.45); c.lineTo(x + 11, ICE_Y - h * 1.18); c.lineTo(x + 19, ICE_Y - h * 0.45); c.fill();
  }
}

export function drawWater(c, t) {
  const g = c.createLinearGradient(0, WATER_TOP, 0, H);
  g.addColorStop(0, '#17607e'); g.addColorStop(0.35, '#0e4767'); g.addColorStop(0.72, '#082f4e'); g.addColorStop(1, '#041c33');
  c.fillStyle = g; c.fillRect(0, WATER_TOP, W, H - WATER_TOP);
  // light shafts from the holes
  for (const hole of HOLES) {
    const lg = c.createLinearGradient(0, WATER_TOP, 0, H - 60);
    lg.addColorStop(0, 'rgba(190,240,255,0.20)'); lg.addColorStop(1, 'rgba(190,240,255,0)');
    c.fillStyle = lg;
    c.beginPath();
    c.moveTo(hole.x - 26, WATER_TOP); c.lineTo(hole.x + 26, WATER_TOP);
    c.lineTo(hole.x + 120, H - 40); c.lineTo(hole.x - 120, H - 40);
    c.closePath(); c.fill();
  }
  // depth zone bands + labels (right edge, out of the action)
  const zones = [[0.02, 'SHALLOWS'], [0.36, 'MIDWATER'], [0.66, 'THE DEEP'], [0.9, 'ABYSS']];
  c.font = '700 13px system-ui, sans-serif'; c.textAlign = 'right';
  for (const [d, name] of zones) {
    const y = WATER_TOP + 26 + d * (H - WATER_TOP - 92);
    c.strokeStyle = 'rgba(180,230,255,0.13)'; c.setLineDash([6, 8]);
    c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(200,238,255,0.5)'; c.fillText(name, W - 14, y - 6);
  }
  c.textAlign = 'left';
  // reeds in the shallows (left), rocks on the bottom
  c.strokeStyle = 'rgba(70,160,120,0.75)'; c.lineWidth = 3;
  for (const [x, h, r] of reeds) {
    const sway = Math.sin(t * 0.8 + r * 8) * 7;
    c.beginPath(); c.moveTo(x, H - 34);
    c.quadraticCurveTo(x + sway * 0.4, H - 34 - h * 0.6, x + sway, H - 34 - h); c.stroke();
  }
  c.fillStyle = '#0a2a42'; c.fillRect(0, H - 36, W, 36);
  for (const [x, s, r] of rocks) {
    c.fillStyle = r > 0.5 ? '#123c5c' : '#0e3350';
    c.beginPath(); c.ellipse(x, H - 30, s, s * 0.42, 0, Math.PI, 0); c.fill();
  }
  // plankton drift
  for (const [x, y, s, r] of plankton) {
    c.globalAlpha = 0.16 + 0.3 * Math.abs(Math.sin(t * 0.5 + r * 12));
    c.fillStyle = '#cfeeff';
    c.beginPath(); c.arc(x + Math.sin(t * 0.3 + r * 20) * 9, y + Math.cos(t * 0.22 + r * 14) * 6, s, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}

export function drawIce(c, t, activeHole, crackHole, crackAmt) {
  // ice sheet cross-section
  const g = c.createLinearGradient(0, ICE_Y - 6, 0, WATER_TOP + 8);
  g.addColorStop(0, '#eaf6ff'); g.addColorStop(0.5, '#b9dcf2'); g.addColorStop(1, '#7fb8d9');
  c.fillStyle = g; c.fillRect(0, ICE_Y - 4, W, WATER_TOP - ICE_Y + 10);
  c.fillStyle = 'rgba(255,255,255,0.9)'; c.fillRect(0, ICE_Y - 6, W, 5);
  // strata + trapped bubbles
  c.strokeStyle = 'rgba(90,160,200,0.4)'; c.lineWidth = 2;
  for (const y of [ICE_Y + 12, ICE_Y + 24]) {
    c.beginPath();
    for (let x = 0; x <= W; x += 64) c.lineTo(x, y + Math.sin(x * 0.02 + y) * 2.5);
    c.stroke();
  }
  const r = mulberry(4);
  c.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 60; i++) { c.beginPath(); c.arc(r() * W, ICE_Y + 4 + r() * 28, 1 + r() * 2.4, 0, 7); c.fill(); }
  // holes
  HOLES.forEach((hole, i) => {
    c.fillStyle = '#0b3d5c';
    c.beginPath(); c.ellipse(hole.x, ICE_Y + 3, 34, 9, 0, 0, 7); c.fill();
    c.fillStyle = '#155e86';
    c.beginPath(); c.ellipse(hole.x, ICE_Y + 2, 27, 6.5, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(hole.x, ICE_Y + 3, 34, 9, 0, 0.15, Math.PI - 0.15); c.stroke();
    // ripples in the hole
    c.strokeStyle = 'rgba(190,240,255,0.7)'; c.lineWidth = 1.6;
    const rr = 8 + ((t * 14 + i * 7) % 18);
    c.beginPath(); c.ellipse(hole.x, ICE_Y + 3, rr, rr * 0.26, 0, 0, 7); c.stroke();
    if (i === activeHole) {
      c.fillStyle = '#ffd166'; c.font = '800 15px system-ui, sans-serif'; c.textAlign = 'center';
      c.fillText('▼ ' + hole.name + ' · ' + hole.depth, hole.x, ICE_Y - 14);
      c.textAlign = 'left';
    }
  });
  // crack warning
  if (crackHole >= 0 && crackAmt > 0) {
    const hx = HOLES[crackHole].x;
    c.strokeStyle = 'rgba(255,90,80,0.95)'; c.lineWidth = 3;
    c.beginPath();
    let x = hx - 90, y = ICE_Y + 8; c.moveTo(x, y);
    for (let i = 0; i < 7; i++) { x += 26; y += (i % 2 ? -7 : 8); c.lineTo(x, y); }
    c.stroke();
    c.fillStyle = '#ff6b5e'; c.font = '800 17px system-ui, sans-serif'; c.textAlign = 'center';
    if (Math.sin(t * 7) > -0.3) c.fillText('⚠ ICE CRACKING — MOVE! (A/D)', hx, ICE_Y - 38);
    c.textAlign = 'left';
  }
}

export function drawHut(c, t) {
  const x = 78, y = ICE_Y;
  c.fillStyle = 'rgba(10,30,50,0.35)'; c.beginPath(); c.ellipse(x + 52, y + 4, 78, 8, 0, 0, 7); c.fill();
  c.fillStyle = '#7a4a2e'; c.fillRect(x, y - 74, 104, 74);
  c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 2;
  for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(x, y - i * 15); c.lineTo(x + 104, y - i * 15); c.stroke(); }
  c.fillStyle = '#5d3620';
  c.beginPath(); c.moveTo(x - 12, y - 72); c.lineTo(x + 52, y - 118); c.lineTo(x + 116, y - 72); c.closePath(); c.fill();
  c.fillStyle = '#eef7ff';
  c.beginPath(); c.moveTo(x - 12, y - 72); c.lineTo(x + 52, y - 118); c.lineTo(x + 116, y - 72);
  c.lineTo(x + 100, y - 72); c.lineTo(x + 52, y - 106); c.lineTo(x + 4, y - 72); c.closePath(); c.fill();
  // warm window + smoke
  const flick = 0.85 + Math.sin(t * 9) * 0.08;
  c.fillStyle = `rgba(255,190,90,${flick})`; c.fillRect(x + 34, y - 56, 34, 30);
  c.strokeStyle = '#4a2a16'; c.lineWidth = 3; c.strokeRect(x + 34, y - 56, 34, 30);
  c.beginPath(); c.moveTo(x + 51, y - 56); c.lineTo(x + 51, y - 26); c.stroke();
  c.fillStyle = '#4a2a16'; c.fillRect(x + 82, y - 104, 13, 30);
  for (let i = 0; i < 4; i++) {
    const p = ((t * 0.24 + i * 0.25) % 1);
    c.globalAlpha = 0.4 * (1 - p); c.fillStyle = '#dfeaf2';
    c.beginPath(); c.arc(x + 88 + p * 26, y - 112 - p * 44, 6 + p * 11, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
  // sled with caught fish + crate
  c.fillStyle = '#8a5a34'; c.fillRect(x + 122, y - 16, 62, 10);
  c.strokeStyle = '#5d3620'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(x + 116, y - 2); c.lineTo(x + 192, y - 2); c.stroke();
  c.fillStyle = '#a06a3a'; c.fillRect(x + 128, y - 38, 34, 24);
}

export function drawFisher(c, x, t, rodBend, reeling) {
  const y = ICE_Y;
  c.fillStyle = 'rgba(10,30,50,0.35)'; c.beginPath(); c.ellipse(x, y + 4, 44, 7, 0, 0, 7); c.fill();
  // stool
  c.fillStyle = '#8a5a34'; c.fillRect(x - 34, y - 26, 30, 7);
  c.fillRect(x - 31, y - 20, 6, 20); c.fillRect(x - 14, y - 20, 6, 20);
  const bob = Math.sin(t * (reeling ? 7 : 1.6)) * (reeling ? 2.4 : 1.1);
  // legs / boots
  c.fillStyle = '#2e3d55';
  c.fillRect(x - 26, y - 30, 34, 13);
  c.fillRect(x + 2, y - 22, 11, 20);
  c.fillStyle = '#1b2434'; c.fillRect(x - 2, y - 5, 22, 6);
  // parka body (red, reads at thumbnail size)
  c.fillStyle = '#d63c2e';
  c.beginPath();
  c.moveTo(x - 30, y - 26);
  c.quadraticCurveTo(x - 34, y - 78 + bob, x - 12, y - 88 + bob);
  c.quadraticCurveTo(x + 14, y - 92 + bob, x + 18, y - 62 + bob);
  c.quadraticCurveTo(x + 18, y - 34, x + 8, y - 26);
  c.closePath(); c.fill();
  c.fillStyle = '#f2e3c8'; c.fillRect(x - 30, y - 32, 40, 7); // fur hem
  // head + hood
  c.fillStyle = '#f2c894'; c.beginPath(); c.arc(x + 2, y - 100 + bob, 13, 0, 7); c.fill();
  c.strokeStyle = '#f2e3c8'; c.lineWidth = 8;
  c.beginPath(); c.arc(x + 1, y - 101 + bob, 15, Math.PI * 0.75, Math.PI * 2.05); c.stroke();
  c.fillStyle = '#d63c2e'; c.beginPath(); c.arc(x - 2, y - 108 + bob, 13, Math.PI, 0); c.fill();
  c.fillStyle = '#20262e'; c.beginPath(); c.arc(x + 8, y - 100 + bob, 2.1, 0, 7); c.fill();
  // scarf streaming
  c.strokeStyle = '#ffd166'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 6, y - 88 + bob);
  c.quadraticCurveTo(x - 34, y - 86 + bob + Math.sin(t * 3) * 4, x - 52, y - 76 + bob + Math.sin(t * 3.4) * 6);
  c.stroke(); c.lineCap = 'butt';
  // arms to rod grip
  const grip = { x: x + 30, y: y - 58 + bob };
  c.strokeStyle = '#c03327'; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + 8, y - 74 + bob); c.lineTo(grip.x, grip.y); c.stroke();
  c.lineCap = 'butt';
  c.fillStyle = '#f2c894'; c.beginPath(); c.arc(grip.x, grip.y, 6, 0, 7); c.fill();
  // rod: bends toward the hole under load
  const tip = { x: x + 96 - rodBend * 26, y: y - 104 + rodBend * 44 + bob };
  c.strokeStyle = '#3a2a1a'; c.lineWidth = 4.5;
  c.beginPath(); c.moveTo(grip.x - 14, grip.y + 8);
  c.quadraticCurveTo(x + 66, y - 96 + bob + rodBend * 10, tip.x, tip.y); c.stroke();
  // reel
  c.fillStyle = '#c8d4de'; c.beginPath(); c.arc(grip.x + 4, grip.y + 9, 7, 0, 7); c.fill();
  c.fillStyle = '#5a6a78'; c.beginPath(); c.arc(grip.x + 4, grip.y + 9, 3, 0, 7); c.fill();
  return tip;
}
