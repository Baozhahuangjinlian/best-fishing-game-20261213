// Screenshot presets: deterministic real game states for the dossier.
import { HOLES, SPECIES } from './config.js';

const sp = id => SPECIES.find(q => q.id === id);
function fish(id, x, depth, dir, state = 'swim') {
  return { sp: sp(id), x, depth, dir, speed: 20, wig: x * 0.01, interest: 0, state };
}
function seedLedger(S) {
  S.ledger = [
    { id: 'trout', name: 'Aurora Trout', kg: 1.8, value: 21 },
    { id: 'pike', name: 'Spear Pike', kg: 3.2, value: 31 },
    { id: 'burbot', name: 'Lantern Burbot', kg: 2.6, value: 36 },
    { id: 'char', name: 'Cinder Char', kg: 1.4, value: 22 },
  ];
  S.catchCount = 7; S.coins = 148; S.worth = 186;
  S.seen = new Set(['perch', 'trout', 'pike', 'char', 'burbot', 'cod', 'minnow']);
  S.best = { trout: 1.8, pike: 3.2, burbot: 2.6, char: 1.4, perch: 0.7, cod: 2.9, minnow: 0.2 };
  S.timeLeft = 132; S.aurora = 0.86; S.sonar = true; S.rodLevel = 1;
  S.owned = { rod: 1, sonar: 1 };
}
function seedWater(S) {
  S.fishes = [
    fish('perch', 210, 0.16, 1), fish('trout', 420, 0.3, -1),
    fish('eel', 1050, 0.72, -1), fish('burbot', 320, 0.72, 1),
    fish('viper', 1085, 0.9, -1), fish('minnow', 760, 0.12, -1),
    fish('cod', 205, 0.48, 1),
  ];
}

export function applyShot(S, shot) {
  S.t = 12.4;
  if (shot === 'title') {
    S.phase = 'title'; S.hole = 1; S.aurora = 0.92;
    seedWater(S);
    return;
  }
  seedLedger(S); seedWater(S);
  S.hole = 1; S.bait = 'glow'; S.baitStock = 6;
  if (shot === 'cover') {
    // Mid-fight: a giant Aurora Sturgeon on the line under the ice.
    const hero = fish('sturgeon', 712, 0.52, -1, 'hooked');
    S.fishes.push(hero);
    S.phase = 'fight'; S.hookDepth = 0.52; S.hookX = HOLES[1].x; S.spaceHeld = true;
    S.fight = {
      sp: sp('sturgeon'), kg: 11.4, fish: hero, distance: 0.38, tension: 0.6,
      green: [0.3, 0.72], surgeCycle: 3, surgeT: 0.4, surging: false, x: 712, depth: 0.52,
    };
    for (let i = 0; i < 22; i++) S.particles.push({
      x: 640 + Math.sin(i * 2.4) * 30, y: 252 - (i % 6) * 7,
      vx: Math.sin(i) * 40, vy: -30, life: 0.9, col: '#dff4ff', r: 2.4,
    });
  } else if (shot === 'shop') {
    S.phase = 'shop'; S.hookDepth = null;
    S.coins = 96;
  } else if (shot === 'catch') {
    S.phase = 'caught'; S.hookDepth = null;
    S.catchCount = 8; S.worth = 241; S.coins = 203;
    S.ledger.push({ id: 'koi', name: 'Moon Koi', kg: 2.4, value: 55 });
    S.seen.add('koi'); S.best.koi = 2.4;
    S.lastCatch = { id: 'koi', name: 'Moon Koi', kg: 2.4, value: 55 };
    S.catchCardT = 99;
    S.fishes.push(fish('sturgeon', 430, 0.82, 1));
    for (let i = 0; i < 34; i++) S.particles.push({
      x: 640 + Math.sin(i * 1.9) * 44, y: 252 - (i % 8) * 9,
      vx: Math.cos(i) * 55, vy: -40, life: 0.95, col: '#dff4ff', r: 2.6,
    });
  }
}
