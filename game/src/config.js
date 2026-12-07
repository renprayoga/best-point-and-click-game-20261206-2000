// Warung Kopi Hantu — config.js
// One job: every tunable number, colour and piece of text the other
// modules share, so a balance tweak never means hunting through render code.

export const GAME_TITLE = 'Warung Kopi Hantu';
export const GAME_SUBTITLE = 'The Ghost\u2019s Coffee Stall \u2014 a point-and-click tale in one night';

export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 560;          // where feet stand
export const INVENTORY_Y = 648;        // top of the inventory strip
export const DIALOGUE_Y = 556;         // top of the dialogue box

// Night-warung palette: deep indigo sky, warm lamp amber, teal stall paint.
export const PALETTE = {
  skyTop: '#0d1030',
  skyMid: '#232a5e',
  skyLow: '#4a3a6e',
  moon: '#f7e8b0',
  moonGlow: 'rgba(247,232,176,0.25)',
  hillFar: '#2c2a55',
  hillNear: '#1d1c40',
  road: '#241f33',
  roadLine: '#8a7f5c',
  stallWood: '#6b4a2f',
  stallWoodDark: '#4e3421',
  stallTeal: '#2f6f6a',
  stallTealDark: '#20504c',
  roof: '#8a2f2b',
  roofDark: '#5f1f1c',
  counter: '#7a5233',
  lampGlow: 'rgba(255,190,90,0.55)',
  lampCore: '#ffd98a',
  jarGlass: 'rgba(180,220,230,0.35)',
  steam: 'rgba(230,235,240,0.5)',
  text: '#f5edd8',
  textDim: '#c9bfa4',
  accent: '#ffb84d',
  danger: '#ff7a6b',
  ok: '#8fe3a0',
  panel: 'rgba(16,14,34,0.88)',
  panelEdge: '#8a7f5c',
};

export const WALK_SPEED = 260; // px per second

// Items the player can carry. `useOn` names the hotspot each item solves;
// the puzzle logic lives in world.js, this is only the catalogue.
export const ITEMS = {
  matches:   { id: 'matches',   name: 'Korek Api',      blurb: 'A box of matches, half full.',           color: '#d94f3d' },
  beans:     { id: 'beans',     name: 'Biji Kopi',      blurb: 'Dark robusta beans, still warm from the tin.', color: '#5a3a22' },
  grounds:   { id: 'grounds',   name: 'Kopi Bubuk',     blurb: 'Freshly ground coffee, smelling of smoke and earth.', color: '#3d2716' },
  sugar:     { id: 'sugar',     name: 'Gula Aren',      blurb: 'A lump of palm sugar, amber and sticky.', color: '#c98a2e' },
  cup:       { id: 'cup',       name: 'Cangkir',        blurb: 'A chipped enamel cup. It has waited years.', color: '#e8e0c8' },
  coffee:    { id: 'coffee',    name: 'Kopi Tubruk',    blurb: 'Black, sweet, steaming. Exactly how she liked it.', color: '#2b1a0e' },
  ticket:    { id: 'ticket',    name: 'Karcis Bus Tua', blurb: 'A faded bus ticket, dated tonight.',    color: '#7fb3d5' },
};

// Hotspot geometry in scene coordinates. `label` is the verb the cursor shows.
export const HOTSPOTS = [
  { id: 'lamp',    x: 356, y: 180, w: 88,  h: 120, label: 'Lampu Gantung' },
  { id: 'matches', x: 430, y: 470, w: 70,  h: 46,  label: 'Kotak Korek' },
  { id: 'shelf',   x: 830, y: 250, w: 220, h: 130, label: 'Rak Toples' },
  { id: 'grinder', x: 760, y: 470, w: 90,  h: 90,  label: 'Gilingan Kopi' },
  { id: 'kettle',  x: 950, y: 430, w: 110, h: 130, label: 'Ketel & Kompor' },
  { id: 'cups',    x: 300, y: 300, w: 110, h: 120, label: 'Rak Cangkir' },
  { id: 'radio',   x: 180, y: 470, w: 90,  h: 80,  label: 'Radio Tua' },
  { id: 'cat',     x: 1120, y: 520, w: 110, h: 60, label: 'Mochi si Kucing' },
  { id: 'nek',     x: 560, y: 300, w: 130, h: 220, label: 'Nek Sari' },
  { id: 'door',    x: 60,  y: 300, w: 110, h: 260, label: 'Pintu & Halte Bus' },
];

export const PLAYER_START_X = 150;
export const NEK_X = 625;
export const NEK_Y = 330;
