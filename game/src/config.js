// City Sky Taxi — shared tuning constants and mission definitions.
// Every number here is picked so the taxi feels heavy but responsive:
// throttle answers at once, turns stay readable, and a gentle landing
// is always possible when the pilot slows down early.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const WORLD_WIDTH = 15000;
export const GROUND_Y = 0;
export const GRAVITY = 340;
export const MAX_FUEL = 100;
export const MAX_DAMAGE = 100;

// Sunset palette: one warm style for sky, city, river and HUD.
export const PALETTE = {
  skyTop: '#2b1e4f',
  skyMid: '#7a3a6e',
  skyLow: '#e8703f',
  sunCore: '#ffd97a',
  sunGlow: '#ff9a4d',
  buildingFar: '#3d2b5c',
  buildingNear: '#241a3d',
  windowLit: '#ffd97a',
  windowDark: '#4a3a72',
  river: '#5a4a9e',
  riverGlint: '#ffb37a',
  padRing: '#37f2c3',
  ringGlow: '#19c8a0',
  hudAmber: '#ffb347',
  hudCyan: '#37f2c3',
  hudRed: '#ff5a5a',
  hudPanel: 'rgba(12, 8, 28, 0.72)',
};

export const MISSIONS = [
  {
    id: 1,
    name: 'RUSH HOUR PICKUP',
    brief: 'Pick up Maya at Meridian Tower, then fly her to Riverside Pad.',
    pickupPad: 'meridian',
    dropoffPad: 'riverside',
    passengers: 2,
    fare: 180,
    timeLimit: 240,
    wind: 0,
  },
  {
    id: 2,
    name: 'RIVER CROSSING',
    brief: 'Cross the bridge in gusty wind. Collect Dr. Arif at Riverside, land at Hospital Pad.',
    pickupPad: 'riverside',
    dropoffPad: 'hospital',
    passengers: 1,
    fare: 260,
    timeLimit: 210,
    wind: 55,
  },
  {
    id: 3,
    name: 'SUNSET EXPRESS',
    brief: 'Two stops before dark: Meridian, then the Marina pad. The meter is running.',
    pickupPad: 'meridian',
    dropoffPad: 'marina',
    passengers: 3,
    fare: 420,
    timeLimit: 180,
    wind: 25,
  },
];

// Helipads sit on rooftops; x is the pad centre in world units.
export const PADS = {
  meridian: { x: 1450, roof: 300, label: 'MERIDIAN TOWER' },
  riverside: { x: 6900, roof: 260, label: 'RIVERSIDE PAD' },
  hospital: { x: 11300, roof: 330, label: 'HOSPITAL PAD' },
  marina: { x: 13900, roof: 210, label: 'MARINA PAD' },
};

export const RING_RADIUS = 95;
export const LANDING_VSPEED_MAX = 95;
export const LANDING_HSPEED_MAX = 120;
export const STALL_SPEED = 55;
export const CRASH_VSPEED = 260;
