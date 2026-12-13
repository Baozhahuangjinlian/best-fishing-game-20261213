// The Aurora Ledger — static data: holes, baits, species, shop.
export const W = 1280, H = 800;
export const ICE_Y = 252;            // ice surface line
export const WATER_TOP = 286;        // underside of the ice
export const NIGHT_SECONDS = 210;    // one night until the dawn market

export const HOLES = [
  { x: 296,  name: 'REED SHALLOWS', depth: '2–9 m',  note: 'small, eager fish', maxDepth: 0.52 },
  { x: 640,  name: 'THE CRACK',     depth: '5–16 m', note: 'mixed water, thin ice', maxDepth: 0.78 },
  { x: 984,  name: 'DEEP HOLE',     depth: '10–24 m', note: 'slow giants below', maxDepth: 1.0 },
];

export const BAITS = [
  { id: 'krill', name: 'Krill',       key: '1', color: '#ff8a7a', blurb: 'shallows love it' },
  { id: 'glow',  name: 'Glowworm',    key: '2', color: '#b8ff9e', blurb: 'deep fish see it' },
  { id: 'spoon', name: 'Silver Spoon', key: '3', color: '#e8f2ff', blurb: 'predators strike it' },
];

// pattern: stripes | spots | bands | plain | glow | scutes
export const SPECIES = [
  { id:'perch',   name:'Ember Perch',     bait:'krill', zone:[0.05,0.34], size:0.55, kg:[0.3,0.9],   value:6,   fight:0.35, body:'#e88b3a', belly:'#ffd9a0', fin:'#b85a1e', pattern:'bands' },
  { id:'minnow',  name:'Glass Minnow',    bait:'krill', zone:[0.04,0.26], size:0.38, kg:[0.1,0.3],   value:3,   fight:0.2,  body:'#bfe3ea', belly:'#ffffff', fin:'#7fb6c4', pattern:'plain' },
  { id:'trout',   name:'Aurora Trout',    bait:'spoon', zone:[0.18,0.48], size:0.8,  kg:[0.8,2.2],   value:16,  fight:0.6,  body:'#3fae8a', belly:'#d8ffe9', fin:'#1e6e54', pattern:'spots' },
  { id:'pike',    name:'Spear Pike',      bait:'spoon', zone:[0.22,0.55], size:1.05, kg:[1.5,4.0],   value:24,  fight:0.8,  body:'#5d7d3c', belly:'#e6efc8', fin:'#3c5524', pattern:'stripes', long:true },
  { id:'char',    name:'Cinder Char',     bait:'krill', zone:[0.34,0.62], size:0.75, kg:[0.7,1.8],   value:18,  fight:0.55, body:'#c7503f', belly:'#ffd2b8', fin:'#8a2f22', pattern:'spots' },
  { id:'burbot',  name:'Lantern Burbot',  bait:'glow',  zone:[0.5,0.8],   size:0.95, kg:[1.2,3.4],   value:30,  fight:0.7,  body:'#6b5a8e', belly:'#d9d0f2', fin:'#463a63', pattern:'glow', long:true },
  { id:'eel',     name:'Ribbon Eel',      bait:'glow',  zone:[0.55,0.85], size:1.0,  kg:[0.9,2.6],   value:34,  fight:0.85, body:'#2e8f9e', belly:'#c8f4f2', fin:'#17616e', pattern:'stripes', long:true },
  { id:'cod',     name:'Frost Cod',       bait:'spoon', zone:[0.45,0.75], size:0.9,  kg:[1.4,3.8],   value:28,  fight:0.65, body:'#8aa3b8', belly:'#eef4fa', fin:'#5a728c', pattern:'spots' },
  { id:'sturgeon',name:'Aurora Sturgeon', bait:'glow',  zone:[0.68,0.98], size:1.7,  kg:[6,14],      value:90,  fight:1.15, body:'#2f6e63', belly:'#bfe8d8', fin:'#17463e', pattern:'scutes', aurora:true },
  { id:'koi',     name:'Moon Koi',        bait:'krill', zone:[0.3,0.6],   size:0.85, kg:[1.0,2.8],   value:55,  fight:0.75, body:'#f2e7d5', belly:'#ffffff', fin:'#d96a4a', pattern:'bands', rare:true },
  { id:'viper',   name:'Viperfish',       bait:'glow',  zone:[0.78,1.0],  size:0.8,  kg:[0.6,1.6],   value:64,  fight:1.0,  body:'#27354f', belly:'#8fb6d9', fin:'#101c2e', pattern:'glow', teeth:true },
  { id:'mother',  name:'Old Mother',      bait:'spoon', zone:[0.82,1.0],  size:2.15, kg:[16,28],     value:220, fight:1.45, body:'#7a4a8e', belly:'#e6d4f2', fin:'#4c2a5e', pattern:'scutes', aurora:true, rare:true },
];

export const SHOP = [
  { id:'rod',    name:'Braided Rod',   price:40, max:3, blurb:'wider green tension zone' },
  { id:'sonar',  name:'Sonar Bell',    price:35, max:1, blurb:'names every fish below' },
  { id:'bait',   name:'Bait Tin ×6',   price:12, max:9, blurb:'six more glowworms & spoons' },
  { id:'thermos',name:'Hot Thermos',   price:25, max:3, blurb:'+30 s of night' },
];

export const depthY = d => WATER_TOP + 26 + d * (H - WATER_TOP - 92);
export const yDepth = y => Math.max(0, Math.min(1, (y - WATER_TOP - 26) / (H - WATER_TOP - 92)));
