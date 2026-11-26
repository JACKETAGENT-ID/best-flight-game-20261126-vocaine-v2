// City Sky Taxi — the sunset city: skyline, river, bridge and rooftop pads.
// The city is generated once from a fixed seed, so every flight and every
// screenshot sees the same recognisable streets, towers and river bend.

import { makeSeededRandom, rangeBetween } from './rng.js';
import { WORLD_WIDTH, PADS } from './config.js';

export const RIVER_START_X = 5600;
export const RIVER_END_X = 7600;
export const BRIDGE_X = 6600;

export function buildCity(seed) {
  const random = makeSeededRandom(seed);
  const farSkyline = [];
  const nearBuildings = [];
  let cursor = 0;
  while (cursor < WORLD_WIDTH) {
    const width = rangeBetween(random, 90, 210);
    const height = rangeBetween(random, 120, 420);
    farSkyline.push({ x: cursor, width, height });
    cursor += width + rangeBetween(random, 6, 26);
  }
  cursor = 0;
  while (cursor < WORLD_WIDTH) {
    const width = rangeBetween(random, 130, 300);
    let height = rangeBetween(random, 150, 560);
    let pad = null;
    for (const [name, spec] of Object.entries(PADS)) {
      if (Math.abs(spec.x - (cursor + width / 2)) < width / 2 + 40) {
        height = spec.roof;
        pad = name;
        break;
      }
    }
    const litWindows = [];
    const cols = Math.max(2, Math.floor(width / 34));
    const rows = Math.max(3, Math.floor(height / 42));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (random() < 0.42) litWindows.push({ col: c, row: r });
      }
    }
    nearBuildings.push({ x: cursor, width, height, pad, litWindows, cols, rows });
    cursor += width + rangeBetween(random, 10, 60);
  }
  const boats = [];
  for (let i = 0; i < 5; i++) {
    boats.push({
      x: RIVER_START_X + random() * (RIVER_END_X - RIVER_START_X),
      speed: rangeBetween(random, 6, 16) * (random() < 0.5 ? 1 : -1),
      size: rangeBetween(random, 26, 52),
    });
  }
  return { farSkyline, nearBuildings, boats, seed };
}

export function buildingAt(city, worldX) {
  for (const building of city.nearBuildings) {
    if (worldX >= building.x && worldX <= building.x + building.width) return building;
  }
  return null;
}

export function groundHeightAt(city, worldX) {
  const building = buildingAt(city, worldX);
  if (building) return building.height;
  if (worldX >= RIVER_START_X && worldX <= RIVER_END_X) return -40;
  return 0;
}

export function padByName(name) {
  return PADS[name];
}
