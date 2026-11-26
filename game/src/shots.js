// City Sky Taxi — staged screenshot scenes (?shot=...).
// Each shot is a deterministic moment of the real game: the same seeded
// city, a fixed flight state, a fixed number of simulated steps, then the
// frame freezes. The cover shows the whole game at a glance: chase view,
// the cab in frame, the city and river, the guide ring ahead, and the
// ALT / SPD / HDG instruments lit.

import { PADS } from './config.js';

const SHOT_STATES = {
  cover: {
    missionIndex: 0,
    phase: 'toDropoff',
    taxi: { x: 6280, y: 430, vx: 150, vy: 18, angle: 0.1, throttle: 0.72, fuel: 78, damage: 4 },
    steps: 0,
  },
  pickup: {
    missionIndex: 0,
    phase: 'toPickup',
    taxi: { x: 1350, y: 520, vx: 60, vy: -12, angle: 0.06, throttle: 0.5, fuel: 86, damage: 0 },
    steps: 0,
  },
  landing: {
    missionIndex: 1,
    phase: 'toDropoff',
    taxi: { x: 11040, y: 520, vx: 55, vy: -28, angle: 0.05, throttle: 0.48, fuel: 54, damage: 12 },
    steps: 0,
  },
  dusk: {
    missionIndex: 2,
    phase: 'toDropoff',
    taxi: { x: 13300, y: 520, vx: 170, vy: 10, angle: 0.12, throttle: 0.8, fuel: 41, damage: 8 },
    steps: 0,
  },
};

export function shotStateFor(name) {
  return SHOT_STATES[name] || null;
}

export function applyShotState(game, name) {
  const shot = shotStateFor(name);
  if (!shot) return false;
  const mission = game.missions[shot.missionIndex];
  game.missionIndex = shot.missionIndex;
  game.run = game.createRun(shot.missionIndex);
  game.run.phase = shot.phase;
  game.mission = mission;
  const taxi = game.taxi;
  taxi.x = shot.taxi.x;
  taxi.y = shot.taxi.y;
  taxi.vx = shot.taxi.vx;
  taxi.vy = shot.taxi.vy;
  taxi.angle = shot.taxi.angle;
  taxi.throttle = shot.taxi.throttle;
  taxi.fuel = shot.taxi.fuel;
  taxi.damage = shot.taxi.damage;
  taxi.stalled = false;
  game.state = 'flying';
  game.shotMode = name;
  game.elapsed = 3.2;
  return true;
}

export function shotTargetPadName(game) {
  if (game.shotMode === 'cover') return PADS.riverside.label;
  return game.ringTarget ? game.ringTarget.padLabel : '';
}
