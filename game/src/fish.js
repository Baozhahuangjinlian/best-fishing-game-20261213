// Fish rendering: each species has its own silhouette, pattern and fins.
import { clamp } from './random.js';

// Draw a fish centred at (x,y), facing dir (+1 right / -1 left).
// size ~ body length in px = 120*scale. wig = tail phase.
export function drawFish(c, sp, x, y, dir, scale, wig = 0, alpha = 1, tilt = 0) {
  const L = 128 * scale, Hh = L * (sp.long ? 0.24 : 0.36);
  c.save();
  c.translate(x, y); c.rotate(tilt); c.scale(dir, 1); c.globalAlpha = alpha;
  const tailSwing = Math.sin(wig) * Hh * 0.34;
  const bend = Math.sin(wig - 0.6) * Hh * 0.1;

  // tail fin
  c.fillStyle = sp.fin;
  c.beginPath();
  c.moveTo(-L * 0.42, bend);
  c.quadraticCurveTo(-L * 0.62, -Hh * 0.62 + tailSwing, -L * 0.68, -Hh * 0.78 + tailSwing);
  c.quadraticCurveTo(-L * 0.56, tailSwing * 0.7, -L * 0.68, Hh * 0.78 + tailSwing);
  c.quadraticCurveTo(-L * 0.62, Hh * 0.62 + tailSwing, -L * 0.42, bend);
  c.fill();
  // dorsal fin
  c.beginPath();
  c.moveTo(-L * 0.18, -Hh * 0.42);
  c.quadraticCurveTo(L * 0.02, -Hh * 0.95, L * 0.24, -Hh * 0.4);
  c.quadraticCurveTo(0, -Hh * 0.3, -L * 0.18, -Hh * 0.42);
  c.fill();

  // body
  const g = c.createLinearGradient(0, -Hh / 2, 0, Hh / 2);
  g.addColorStop(0, sp.body); g.addColorStop(0.72, sp.body); g.addColorStop(1, sp.belly);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(L * 0.5, 0);                                        // nose
  c.quadraticCurveTo(L * 0.3, -Hh * 0.52, -L * 0.05, -Hh * 0.5);
  c.quadraticCurveTo(-L * 0.38, -Hh * 0.42, -L * 0.46, bend);
  c.quadraticCurveTo(-L * 0.38, Hh * 0.42, -L * 0.05, Hh * 0.5);
  c.quadraticCurveTo(L * 0.3, Hh * 0.5, L * 0.5, 0);
  c.fill();

  // patterns, clipped to body
  c.save(); c.clip();
  if (sp.pattern === 'bands') {
    c.fillStyle = 'rgba(40,30,20,0.35)';
    for (let i = 0; i < 4; i++) c.fillRect(-L * 0.3 + i * L * 0.17, -Hh / 2, L * 0.07, Hh);
  } else if (sp.pattern === 'stripes') {
    c.strokeStyle = 'rgba(255,255,240,0.4)'; c.lineWidth = Hh * 0.09;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(-L * 0.4, -Hh * 0.18 + i * Hh * 0.18);
      c.quadraticCurveTo(0, -Hh * 0.3 + i * Hh * 0.18, L * 0.44, -Hh * 0.1 + i * Hh * 0.16);
      c.stroke();
    }
  } else if (sp.pattern === 'spots') {
    c.fillStyle = 'rgba(255,255,255,0.55)';
    const pts = [[-0.3,-0.15],[-0.12,0.1],[0.02,-0.22],[0.16,0.05],[-0.2,0.22],[0.28,-0.12],[-0.38,0.05],[0.08,0.26]];
    for (const [px, py] of pts) { c.beginPath(); c.arc(px * L, py * Hh * 1.6, Hh * 0.09, 0, 7); c.fill(); }
  } else if (sp.pattern === 'scutes') {
    c.fillStyle = 'rgba(230,255,240,0.75)';
    for (let i = 0; i < 6; i++) {
      const px = -L * 0.36 + i * L * 0.14;
      c.beginPath();
      c.moveTo(px, -Hh * 0.34); c.lineTo(px + L * 0.05, 0); c.lineTo(px, Hh * 0.34); c.lineTo(px - L * 0.03, 0);
      c.closePath(); c.fill();
    }
    if (sp.aurora) { // aurora sheen along the back
      const ag = c.createLinearGradient(-L / 2, 0, L / 2, 0);
      ag.addColorStop(0, 'rgba(90,255,190,0)'); ag.addColorStop(0.5, 'rgba(90,255,190,0.55)');
      ag.addColorStop(0.8, 'rgba(190,120,255,0.5)'); ag.addColorStop(1, 'rgba(190,120,255,0)');
      c.fillStyle = ag; c.fillRect(-L / 2, -Hh / 2, L, Hh * 0.42);
    }
  } else if (sp.pattern === 'glow') {
    c.fillStyle = '#c8ffb0';
    c.shadowColor = '#9dff7a'; c.shadowBlur = 12 * scale;
    for (let i = 0; i < 7; i++) {
      c.beginPath(); c.arc(-L * 0.36 + i * L * 0.12, Hh * 0.28, Hh * 0.07, 0, 7); c.fill();
    }
    c.shadowBlur = 0;
  }
  c.restore();

  // gill + pectoral fin
  c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = Math.max(1.5, Hh * 0.045);
  c.beginPath(); c.arc(L * 0.3, 0, Hh * 0.34, -1.1, 1.1); c.stroke();
  c.fillStyle = sp.fin; c.globalAlpha = alpha * 0.9;
  c.beginPath();
  c.moveTo(L * 0.18, Hh * 0.12);
  c.quadraticCurveTo(L * 0.02, Hh * 0.55 + Math.sin(wig) * 4, -L * 0.08, Hh * 0.5);
  c.quadraticCurveTo(L * 0.06, Hh * 0.2, L * 0.18, Hh * 0.12);
  c.fill(); c.globalAlpha = alpha;

  // mouth + teeth
  c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = Math.max(1.5, Hh * 0.04);
  c.beginPath(); c.moveTo(L * 0.5, 0); c.quadraticCurveTo(L * 0.42, Hh * 0.1, L * 0.36, Hh * 0.08); c.stroke();
  if (sp.teeth) {
    c.fillStyle = '#fff';
    for (let i = 0; i < 4; i++) {
      const px = L * (0.36 + i * 0.04);
      c.beginPath(); c.moveTo(px, Hh * 0.06); c.lineTo(px + L * 0.015, Hh * 0.24); c.lineTo(px + L * 0.03, Hh * 0.06); c.fill();
    }
    // lure
    c.strokeStyle = sp.fin; c.beginPath();
    c.moveTo(L * 0.34, -Hh * 0.4); c.quadraticCurveTo(L * 0.52, -Hh * 0.85, L * 0.62, -Hh * 0.6); c.stroke();
    c.fillStyle = '#d8ffb0'; c.shadowColor = '#9dff7a'; c.shadowBlur = 16;
    c.beginPath(); c.arc(L * 0.62, -Hh * 0.6, Hh * 0.11, 0, 7); c.fill(); c.shadowBlur = 0;
  }
  // eye
  c.fillStyle = '#fff'; c.beginPath(); c.arc(L * 0.36, -Hh * 0.14, Hh * 0.11, 0, 7); c.fill();
  c.fillStyle = '#101820'; c.beginPath(); c.arc(L * 0.385, -Hh * 0.14, Hh * 0.06, 0, 7); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(L * 0.4, -Hh * 0.18, Hh * 0.022, 0, 7); c.fill();
  c.restore();
}

export function fishMouth(sp, x, y, dir, scale) {
  return { x: x + dir * 64 * scale, y };
}
export const fightName = f => f < 0.45 ? 'gentle' : f < 0.75 ? 'lively' : f < 1.05 ? 'strong' : 'legendary';
export { clamp };
