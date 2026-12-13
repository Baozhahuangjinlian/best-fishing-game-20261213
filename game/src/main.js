// The Aurora Ledger — game loop: holes, bait, depth, bite, tension fight, ledger.
import { W, H, ICE_Y, WATER_TOP, HOLES, BAITS, SPECIES, SHOP, NIGHT_SECONDS, depthY } from './config.js';
import { drawFish } from './fish.js';
import { drawSky, drawWater, drawIce, drawHut, drawFisher } from './world.js';
import { drawHUD, drawBaitBar, drawLedgerStrip, drawDepthMeter, drawTension, drawPrompt, drawCatchCard, drawTitle, drawShopLedger, drawDawn } from './hud.js';
import { mulberry, clamp, lerp } from './random.js';
import { sfx, toggleMute } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '7', 10);
let rng = mulberry(seed);

function fit() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = W; canvas.height = H;
  canvas.style.width = W * scale + 'px'; canvas.style.height = H * scale + 'px';
  canvas.style.margin = ((innerHeight - H * scale) / 2) + 'px auto';
}
addEventListener('resize', fit); fit();

export const S = {
  t: 0, phase: 'title', // title | idle | lowering | waiting | bite | fight | caught | shop | dawn
  hole: 1, bait: 'glow', baitStock: 8,
  hookDepth: null, hookX: HOLES[1].x, biteTimer: 0, biteFish: null, nibble: 0,
  fishes: [], fight: null, particles: [],
  catchCount: 0, coins: 0, worth: 0, ledger: [], seen: new Set(), best: {}, lastCatch: null, catchCardT: 0,
  timeLeft: NIGHT_SECONDS, nightTotal: NIGHT_SECONDS, aurora: 0.65,
  owned: {}, sonar: false, rodLevel: 0,
  crackHole: -1, crackT: 0, nextCrack: 55, message: '', messageT: 0, paused: false,
  keys: {}, spaceHeld: false, reelClickT: 0,
};
window.__aurora = S;

function pickSpecies(depthBias) {
  const hole = HOLES[S.hole];
  const pool = SPECIES.filter(sp => sp.zone[0] <= hole.maxDepth + 0.05);
  let total = 0;
  const weights = pool.map(sp => {
    let w = 1 / (0.35 + sp.value / 40);
    if (sp.rare) w *= S.aurora > 0.72 ? 0.55 : 0.06;
    if (sp.aurora) w *= 0.25 + S.aurora * 0.9;
    if (depthBias != null) {
      const mid = (sp.zone[0] + sp.zone[1]) / 2;
      w *= Math.exp(-Math.pow(mid - depthBias, 2) * 6);
    }
    total += w; return w;
  });
  let r = rng() * total;
  for (let i = 0; i < pool.length; i++) { r -= weights[i]; if (r <= 0) return pool[i]; }
  return pool[0];
}

function spawnFish(anywhere = false) {
  const sp = pickSpecies();
  const depth = clamp(lerp(sp.zone[0], sp.zone[1], rng()), 0.03, 0.97);
  const dir = rng() > 0.5 ? 1 : -1;
  return {
    sp, depth, dir,
    x: anywhere ? 90 + rng() * (W - 180) : (dir > 0 ? -90 : W + 90),
    speed: (14 + rng() * 22) * (1.25 - sp.size * 0.28),
    wig: rng() * 9, interest: 0, state: 'swim',
  };
}
function ensureFish() { while (S.fishes.length < 10) S.fishes.push(spawnFish(true)); }

export function resetNight() {
  rng = mulberry(seed + Math.floor(S.t));
  Object.assign(S, {
    phase: 'idle', hole: 1, bait: 'glow', baitStock: 8, hookDepth: null, fight: null,
    fishes: [], catchCount: 0, coins: 0, worth: 0, ledger: [], seen: new Set(), best: {},
    lastCatch: null, timeLeft: NIGHT_SECONDS, nightTotal: NIGHT_SECONDS,
    owned: {}, sonar: false, rodLevel: 0, crackHole: -1, nextCrack: 55,
  });
  ensureFish();
}
ensureFish();

function say(msg, secs = 2.6) { S.message = msg; S.messageT = secs; }
function splash(x, y, n = 26, col = '#dff4ff') {
  for (let i = 0; i < n; i++) S.particles.push({
    x, y, vx: (rng() - 0.5) * 190, vy: -60 - rng() * 190, life: 0.55 + rng() * 0.5, col, r: 1.6 + rng() * 3,
  });
}
function bubbles(x, y, n = 10) {
  for (let i = 0; i < n; i++) S.particles.push({
    x: x + (rng() - 0.5) * 30, y, vx: (rng() - 0.5) * 24, vy: -26 - rng() * 40, life: 1 + rng(), col: 'rgba(210,245,255,0.8)', r: 1.4 + rng() * 3.4, bubble: true,
  });
}

function startLowering() {
  if (S.bait !== 'krill' && S.baitStock <= 0) { say('Out of ' + S.bait + ' — krill is free, or buy a bait tin (B)'); return; }
  S.phase = 'lowering'; S.hookDepth = 0.02; S.hookX = HOLES[S.hole].x; sfx.cast();
}
function settleHook() {
  S.phase = 'waiting'; S.biteTimer = 0; S.nibble = 0;
  if (S.bait !== 'krill') S.baitStock--;
  sfx.plip(); bubbles(S.hookX, depthY(S.hookDepth), 8);
}
function strike() {
  const f = S.biteFish;
  if (!f) { S.phase = 'idle'; S.hookDepth = null; say('Too soon — the water settles. Cast again.'); return; }
  const kg = lerp(f.sp.kg[0], f.sp.kg[1], rng());
  const greenHalf = 0.16 + S.rodLevel * 0.045;
  S.fight = {
    sp: f.sp, kg, fish: f, distance: 0.92, tension: 0.42,
    green: [0.5 - greenHalf, 0.5 + greenHalf],
    surgeCycle: 1.6 + rng() * 1.6, surgeT: 0, surging: false, x: f.x, depth: f.depth,
  };
  f.state = 'hooked';
  S.phase = 'fight'; sfx.hook(); splash(S.hookX, ICE_Y, 12);
}
function landFish() {
  const f = S.fight;
  const value = Math.round(f.sp.value * (0.7 + (f.kg / f.sp.kg[1]) * 0.7));
  const entry = { id: f.sp.id, name: f.sp.name, kg: f.kg, value };
  S.ledger.push(entry); S.catchCount++; S.coins += value; S.worth += value;
  S.seen.add(f.sp.id); S.best[f.sp.id] = Math.max(S.best[f.sp.id] || 0, f.kg);
  S.lastCatch = entry; S.catchCardT = 3.2; S.phase = 'caught';
  S.fishes = S.fishes.filter(q => q !== f.fish);
  splash(HOLES[S.hole].x, ICE_Y, 46); sfx.splash(); setTimeout(() => sfx.coin(), 160);
  S.fight = null; S.hookDepth = null; ensureFish();
}
function loseFish(why) {
  if (S.fight) S.fight.fish.state = 'swim';
  S.fight = null; S.hookDepth = null; S.phase = 'idle';
  say(why, 3); sfx.snap();
}

function update(dt) {
  S.t += dt;
  S.aurora = clamp(0.55 + Math.sin(S.t * 0.045) * 0.42 + Math.sin(S.t * 0.013) * 0.18, 0.05, 1);
  if (S.messageT > 0) S.messageT -= dt;
  for (const p of S.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.bubble ? -30 : 520) * dt; p.life -= dt; }
  S.particles = S.particles.filter(p => p.life > 0);

  const playing = ['idle', 'lowering', 'waiting', 'bite', 'fight', 'caught'].includes(S.phase);
  if (playing && !S.paused) {
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; S.phase = 'dawn'; S.fight = null; S.hookDepth = null; return; }
    // ice crack event: the hole you stand on starts to go
    S.nextCrack -= dt;
    if (S.nextCrack <= 0 && S.crackHole < 0) { S.crackHole = S.hole; S.crackT = 7; sfx.crack(); }
    if (S.crackHole >= 0) {
      S.crackT -= dt;
      if (S.hole !== S.crackHole) { S.crackHole = -1; S.nextCrack = 45 + rng() * 35; say('Safe ice. The old hole groans shut.'); }
      else if (S.crackT <= 0) {
        S.crackHole = -1; S.nextCrack = 45 + rng() * 35; S.timeLeft = Math.max(1, S.timeLeft - 12);
        splash(HOLES[S.hole].x, ICE_Y, 40); sfx.splash();
        if (S.phase === 'fight') loseFish('The ice gave way — fish gone, 12 s lost drying off!');
        else { S.phase = 'idle'; S.hookDepth = null; say('Through the ice! 12 s lost drying off.'); }
      }
    }
  }

  // fish swimming / interest in the bait
  for (const f of S.fishes) {
    f.wig += dt * (4.5 + f.sp.fight * 3);
    if (f.state === 'hooked') continue;
    const hookY = S.hookDepth != null ? depthY(S.hookDepth) : -999;
    const fy = depthY(f.depth);
    const baitMatch = f.sp.bait === S.bait;
    const inZone = S.hookDepth != null && S.hookDepth >= f.sp.zone[0] - 0.06 && S.hookDepth <= f.sp.zone[1] + 0.06;
    if ((S.phase === 'waiting' || S.phase === 'bite') && baitMatch && inZone && Math.abs(f.x - S.hookX) < 430) {
      f.state = 'approach';
      const tx = S.hookX - f.dir * (52 * f.sp.size + 16);
      f.x += clamp(tx - f.x, -1, 1) * (46 + f.sp.fight * 26) * dt;
      f.depth += clamp(S.hookDepth - f.depth, -1, 1) * 0.16 * dt;
      if (Math.abs(f.x - tx) < 14 && Math.abs(fy - hookY) < 44) f.interest += dt;
    } else {
      f.state = 'swim'; f.interest = Math.max(0, f.interest - dt);
      f.x += f.dir * f.speed * dt;
      f.depth = clamp(f.depth + Math.sin(S.t * 0.6 + f.wig) * 0.008 * dt, 0.03, 0.97);
      if (f.x < -170 || f.x > W + 170) Object.assign(f, spawnFish());
    }
  }

  if (S.paused) return;
  switch (S.phase) {
    case 'lowering': {
      if (S.spaceHeld) S.hookDepth = clamp(S.hookDepth + dt * 0.34, 0.02, HOLES[S.hole].maxDepth);
      else settleHook();
      break;
    }
    case 'waiting': {
      S.biteTimer += dt;
      const eager = S.fishes.filter(f => f.state === 'approach' && f.interest > 0.55)
        .sort((a, b) => b.interest - a.interest)[0];
      if (eager && S.biteTimer > 0.7) {
        S.biteFish = eager; S.phase = 'bite'; S.nibble = 1.15; sfx.bite();
        bubbles(S.hookX, depthY(S.hookDepth), 14);
      } else if (S.biteTimer > 16) {
        S.phase = 'idle'; S.hookDepth = null; say('Nothing down there wants ' + S.bait + '. Try another depth or bait.');
      }
      break;
    }
    case 'bite': {
      S.nibble -= dt;
      if (S.nibble <= 0) {
        if (S.biteFish) S.biteFish.interest = 0;
        S.biteFish = null; S.phase = 'idle'; S.hookDepth = null;
        say('It spat the hook — strike on the ! next time.');
      }
      break;
    }
    case 'fight': {
      const f = S.fight;
      f.surgeT += dt;
      const cyc = f.surgeCycle;
      f.surging = (f.surgeT % cyc) > cyc * 0.68;
      const reel = S.spaceHeld ? 1 : 0;
      if (reel) { S.reelClickT -= dt; if (S.reelClickT <= 0) { sfx.click(); S.reelClickT = 0.09; } }
      const surgePush = f.surging ? f.sp.fight * 0.34 : f.sp.fight * 0.07;
      f.tension += (reel * 0.52 + surgePush - 0.3) * dt;
      f.tension = clamp(f.tension, 0, 1.12);
      const inGreen = f.tension >= f.green[0] && f.tension <= f.green[1];
      if (reel && f.tension < 0.92) f.distance -= dt * (inGreen ? 0.17 : 0.085) / (0.55 + f.sp.fight * 0.6);
      if (f.surging && !reel) f.distance += dt * 0.035 * f.sp.fight;
      if (!reel && f.tension < 0.12) f.distance += dt * 0.05; // slack line, fish runs
      f.distance = clamp(f.distance, 0, 1.15);
      // fish position: pulled toward the hole as distance falls
      const hx = HOLES[S.hole].x;
      f.x = lerp(hx, f.x, 0.94) + Math.sin(S.t * (f.surging ? 11 : 5)) * (f.surging ? 3.4 : 1.4);
      f.depth = clamp(f.distance * 0.85, 0.02, 0.95);
      f.fish.x = f.x; f.fish.depth = f.depth; f.fish.dir = f.x < hx ? 1 : -1;
      if (f.tension >= 1) loseFish('SNAP! The line parted in the red. Ease off on surges.');
      else if (f.distance >= 1.14) loseFish('It shook free in the deep.');
      else if (f.distance <= 0.015) landFish();
      break;
    }
    case 'caught': {
      S.catchCardT -= dt;
      if (S.catchCardT <= 0) { S.phase = 'idle'; S.lastCatch = null; }
      break;
    }
  }
}

function drawLineAndHook() {
  if (S.hookDepth == null && !S.fight) return;
  const hx = HOLES[S.hole].x;
  const fisherX = hx - 96;
  const tip = { x: fisherX + 96 - (S.fight ? 18 : 0), y: ICE_Y - 104 + (S.fight ? 30 : 0) };
  let end;
  if (S.fight) {
    const f = S.fight;
    end = { x: f.x + f.fish.dir * 64 * f.sp.size * 1.12, y: depthY(f.depth) };
  } else end = { x: S.hookX, y: depthY(S.hookDepth) };
  const taut = S.fight ? clamp(S.fight.tension, 0, 1) : 0.25;
  c.strokeStyle = S.fight && S.fight.tension > 0.88 ? '#ff8a7a' : 'rgba(240,250,255,0.92)';
  c.lineWidth = S.fight ? 2.6 : 2;
  c.beginPath(); c.moveTo(tip.x, tip.y);
  c.quadraticCurveTo(hx, ICE_Y + 4, end.x + (hx - end.x) * (1 - taut) * 0.24, (ICE_Y + end.y) / 2 + (1 - taut) * 26);
  c.lineTo(end.x, end.y); c.stroke();
  if (!S.fight) {
    const bait = BAITS.find(b => b.id === S.bait);
    c.fillStyle = bait.color; c.shadowColor = bait.color; c.shadowBlur = S.bait === 'glow' ? 16 : 4;
    c.beginPath(); c.arc(end.x, end.y + 8, 7, 0, 7); c.fill(); c.shadowBlur = 0;
    c.strokeStyle = '#e8f2ff'; c.lineWidth = 2.4;
    c.beginPath(); c.arc(end.x + 3, end.y + 13, 6, 0.4, 2.6); c.stroke();
    if (S.phase === 'bite') {
      c.fillStyle = '#ffd166'; c.font = '900 44px system-ui, sans-serif'; c.textAlign = 'center';
      c.fillText('!', end.x, end.y - 34 + Math.sin(S.t * 14) * 4); c.textAlign = 'left';
    }
  }
}

function draw() {
  c.clearRect(0, 0, W, H);
  drawSky(c, S.t, S.aurora);
  drawWater(c, S.t);
  // fish (hooked one last, biggest)
  const sorted = [...S.fishes].sort((a, b) => (a.state === 'hooked') - (b.state === 'hooked'));
  for (const f of sorted) {
    const y = depthY(f.depth);
    const hooked = f.state === 'hooked';
    drawFish(c, f.sp, f.x, y, f.dir, f.sp.size * (hooked ? 1.12 : 1), f.wig, 1,
      hooked && S.fight?.surging ? Math.sin(S.t * 16) * 0.14 : Math.sin(f.wig * 0.5) * 0.04);
    if (S.sonar && !hooked) {
      c.fillStyle = 'rgba(190,240,255,0.85)'; c.font = '700 12px system-ui, sans-serif'; c.textAlign = 'center';
      c.fillText(f.sp.name, f.x, y - 34 * f.sp.size - 8); c.textAlign = 'left';
    }
  }
  drawIce(c, S.t, S.phase === 'title' ? -1 : S.hole, S.crackHole, S.crackHole >= 0 ? 1 : 0);
  drawHut(c, S.t);
  const rodBend = S.fight ? clamp(S.fight.tension, 0, 1) : S.phase === 'bite' ? 0.55 : 0.08;
  if (S.phase !== 'title') drawFisher(c, HOLES[S.hole].x - 96, S.t, rodBend, S.phase === 'fight' && S.spaceHeld);
  drawLineAndHook();
  for (const p of S.particles) {
    c.globalAlpha = clamp(p.life, 0, 1); c.fillStyle = p.col;
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
  }
  c.globalAlpha = 1;

  if (S.phase === 'title') { drawTitle(c, S); return; }
  drawHUD(c, S);
  if (S.phase !== 'shop' && S.phase !== 'dawn') { drawBaitBar(c, S); drawLedgerStrip(c, S); drawDepthMeter(c, S); }
  if (S.phase === 'fight') drawTension(c, S);
  else if (S.phase === 'caught') drawCatchCard(c, S);
  else if (S.phase === 'shop') drawShopLedger(c, S);
  else if (S.phase === 'dawn') drawDawn(c, S);
  else if (S.messageT > 0) drawPrompt(c, S.message);
  else if (S.phase === 'idle') drawPrompt(c, 'A/D hole · 1/2/3 bait · HOLD SPACE to lower the hook', HOLES[S.hole].name + ' — ' + HOLES[S.hole].note + ' · B shop & ledger');
  else if (S.phase === 'lowering') drawPrompt(c, 'Release SPACE at your depth…', 'Shallows: krill · Deep: glowworm · Predators: silver spoon');
  else if (S.phase === 'waiting') drawPrompt(c, 'Waiting under the ice… watch who comes to the bait', 'Wrong bait or depth and nothing bites');
  else if (S.phase === 'bite') drawPrompt(c, 'BITE! PRESS SPACE TO STRIKE!');
  if (S.paused) drawPrompt(c, 'PAUSED — P to resume');
}

addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  if (e.repeat) return;
  S.keys[k] = true;
  if (k === ' ') S.spaceHeld = true;
  if (k === 'm') { say(toggleMute() ? 'Sound off' : 'Sound on'); return; }
  if (S.phase === 'title' && (k === 'enter' || k === ' ')) { resetNight(); return; }
  if (S.phase === 'dawn' && k === 'enter') { resetNight(); return; }
  if (k === 'p' && S.phase !== 'title') { S.paused = !S.paused; return; }
  if (S.phase === 'shop') {
    if (k === 'b' || k === 'escape') { S.phase = 'idle'; return; }
    const idx = ['1', '2', '3', '4'].indexOf(k);
    if (idx >= 0) buy(SHOP[idx]);
    return;
  }
  if (k === 'b' && ['idle', 'caught'].includes(S.phase)) { S.phase = 'shop'; S.lastCatch = null; return; }
  if (['idle', 'waiting'].includes(S.phase)) {
    if (k === 'a' || k === 'arrowleft') moveHole(-1);
    if (k === 'd' || k === 'arrowright') moveHole(1);
    const bi = ['1', '2', '3'].indexOf(k);
    if (bi >= 0 && S.phase === 'idle') { S.bait = BAITS[bi].id; say(BAITS[bi].name + ' — ' + BAITS[bi].blurb, 1.6); }
  }
  if (k === ' ') {
    if (S.phase === 'idle') startLowering();
    else if (S.phase === 'bite') strike();
    else if (S.phase === 'caught') { S.phase = 'idle'; S.lastCatch = null; }
  }
});
addEventListener('keyup', e => { if (e.key === ' ') S.spaceHeld = false; S.keys[e.key.toLowerCase()] = false; });
canvas.addEventListener('pointerdown', () => {
  S.spaceHeld = true;
  if (S.phase === 'title') resetNight();
  else if (S.phase === 'idle') startLowering();
  else if (S.phase === 'bite') strike();
});
addEventListener('pointerup', () => { S.spaceHeld = false; });

function moveHole(d) {
  const next = clamp(S.hole + d, 0, HOLES.length - 1);
  if (next === S.hole) return;
  S.hole = next; S.hookDepth = null; if (S.phase === 'waiting') S.phase = 'idle';
  say(HOLES[S.hole].name + ' · ' + HOLES[S.hole].depth + ' — ' + HOLES[S.hole].note, 1.8);
}
function buy(item) {
  const owned = S.owned[item.id] || 0;
  if (owned >= item.max) { say(item.name + ' is maxed'); return; }
  if (S.coins < item.price) { say('Not enough coins for ' + item.name); return; }
  S.coins -= item.price; S.owned[item.id] = owned + 1; sfx.buy();
  if (item.id === 'rod') S.rodLevel++;
  if (item.id === 'sonar') S.sonar = true;
  if (item.id === 'bait') S.baitStock += 6;
  if (item.id === 'thermos') { S.timeLeft += 30; S.nightTotal += 30; }
  say(item.name + ' bought — ' + item.blurb);
}

// screenshot presets (?shot=cover|title|shop|catch) — real game states
const shot = params.get('shot');
if (shot) applyShot(S, shot, { resetNight, ensureFish, splash, SPECIES, HOLES });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) update(dt); else { S.t += dt; }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
