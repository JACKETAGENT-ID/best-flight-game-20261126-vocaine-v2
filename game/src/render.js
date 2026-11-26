// City Sky Taxi — the sunset scene: sky gradient, low sun, two parallax
// skylines, the river with its bridge, rooftop helipads and guide rings.
// The camera chases the cab with a look-ahead so the ring and the next
// pad stay in frame ahead of the aircraft.

import { VIEW_WIDTH, VIEW_HEIGHT, PALETTE, RING_RADIUS } from './config.js';
import { RIVER_START_X, RIVER_END_X, BRIDGE_X } from './city.js';
import { drawTaxi } from './taxi.js';

export function cameraFor(taxi) {
  const lookAhead = taxi.vx * 0.55;
  const x = Math.max(0, Math.min(15000 - VIEW_WIDTH, taxi.x - VIEW_WIDTH * 0.38 + lookAhead));
  const y = Math.max(0, Math.min(700, 560 - taxi.y - VIEW_HEIGHT * 0.42));
  return { x, y };
}

function worldToScreen(camera, wx, wy) {
  return { x: wx - camera.x, y: VIEW_HEIGHT - (wy - camera.y) - 40 };
}

export function drawScene(ctx, game, time) {
  drawSky(ctx, time);
  drawSun(ctx, time);
  drawFarSkyline(ctx, game, time);
  drawRiverAndBridge(ctx, game, time);
  drawNearCity(ctx, game, time);
  drawGuideRing(ctx, game, time);
  drawBoats(ctx, game, time);
  drawTaxiInWorld(ctx, game, time);
  drawClouds(ctx, game, time);
}

function drawSky(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.45, PALETTE.skyMid);
  sky.addColorStop(0.8, PALETTE.skyLow);
  sky.addColorStop(1, '#f08a4b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 26; i++) {
    const sx = (i * 173.3 + 40) % VIEW_WIDTH;
    const sy = (i * 97.7 + 30) % 260;
    const twinkle = 0.35 + 0.3 * Math.sin(time * 1.4 + i);
    ctx.globalAlpha = twinkle;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function drawSun(ctx, time) {
  const sx = VIEW_WIDTH * 0.72;
  const sy = VIEW_HEIGHT * 0.52 + Math.sin(time * 0.1) * 2;
  const glow = ctx.createRadialGradient(sx, sy, 10, sx, sy, 190);
  glow.addColorStop(0, 'rgba(255, 217, 122, 0.95)');
  glow.addColorStop(0.35, 'rgba(255, 154, 77, 0.55)');
  glow.addColorStop(1, 'rgba(255, 154, 77, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sx - 200, sy - 200, 400, 400);
  ctx.fillStyle = PALETTE.sunCore;
  ctx.beginPath();
  ctx.arc(sx, sy, 46, 0, Math.PI * 2);
  ctx.fill();
}

function drawFarSkyline(ctx, game, time) {
  const camera = game.camera;
  ctx.fillStyle = PALETTE.buildingFar;
  for (const tower of game.city.farSkyline) {
    const sx = tower.x * 0.55 - camera.x * 0.55;
    if (sx < -260 || sx > VIEW_WIDTH + 60) continue;
    const base = VIEW_HEIGHT - 60;
    ctx.fillRect(sx, base - tower.height * 0.55, tower.width, tower.height * 0.55);
    ctx.fillStyle = 'rgba(255, 217, 122, 0.5)';
    for (let w = 0; w < 4; w++) {
      ctx.fillRect(sx + 8 + w * ((tower.width - 16) / 4), base - tower.height * 0.55 + 14, 3, 3);
    }
    ctx.fillStyle = PALETTE.buildingFar;
  }
}

function drawRiverAndBridge(ctx, game, time) {
  const camera = game.camera;
  const start = worldToScreen(camera, RIVER_START_X, 0);
  const end = worldToScreen(camera, RIVER_END_X, 0);
  if (end.x < 0 || start.x > VIEW_WIDTH) return;
  const riverTop = VIEW_HEIGHT - 40;
  const water = ctx.createLinearGradient(0, riverTop, 0, VIEW_HEIGHT);
  water.addColorStop(0, PALETTE.river);
  water.addColorStop(1, '#2c2154');
  ctx.fillStyle = water;
  ctx.fillRect(start.x, riverTop, end.x - start.x, 40);
  ctx.strokeStyle = PALETTE.riverGlint;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const gx = start.x + ((time * 22 + i * 260) % (end.x - start.x + 200)) - 100;
    ctx.beginPath();
    ctx.moveTo(gx, riverTop + 10 + i * 4);
    ctx.lineTo(gx + 60, riverTop + 10 + i * 4);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const bridge = worldToScreen(camera, BRIDGE_X, 0);
  ctx.strokeStyle = '#1d1436';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(bridge.x - 190, riverTop - 130);
  ctx.lineTo(bridge.x + 190, riverTop - 130);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(bridge.x - 190, riverTop - 130);
  ctx.lineTo(bridge.x, riverTop - 30);
  ctx.lineTo(bridge.x + 190, riverTop - 130);
  ctx.stroke();
  ctx.fillStyle = '#ffb347';
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.arc(bridge.x + i * 55, riverTop - 136, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawNearCity(ctx, game, time) {
  const camera = game.camera;
  for (const building of game.city.nearBuildings) {
    const top = worldToScreen(camera, building.x, building.height);
    const left = building.x - camera.x;
    if (left + building.width < 0 || left > VIEW_WIDTH) continue;
    const ground = VIEW_HEIGHT - 40;
    const grad = ctx.createLinearGradient(0, top.y, 0, ground);
    grad.addColorStop(0, '#3a2a63');
    grad.addColorStop(1, PALETTE.buildingNear);
    ctx.fillStyle = grad;
    ctx.fillRect(left, top.y, building.width, ground - top.y);
    ctx.fillStyle = '#17102e';
    ctx.fillRect(left, top.y - 8, building.width, 8);
    ctx.fillStyle = PALETTE.windowLit;
    for (const win of building.litWindows) {
      const wx = left + 10 + win.col * 34;
      const wy = top.y + 16 + win.row * 42;
      if (wy > ground - 20) continue;
      ctx.globalAlpha = 0.75 + 0.25 * Math.sin(time * 0.8 + win.col + win.row);
      ctx.fillRect(wx, wy, 16, 22);
    }
    ctx.globalAlpha = 1;
    if (building.pad) drawHelipad(ctx, game, building, left, top.y, time);
  }
  ctx.fillStyle = '#120b26';
  ctx.fillRect(0, VIEW_HEIGHT - 40, VIEW_WIDTH, 40);
}

function drawHelipad(ctx, game, building, left, roofY, time) {
  const cx = left + building.width / 2;
  ctx.fillStyle = '#2c2154';
  ctx.fillRect(left + 6, roofY - 4, building.width - 12, 10);
  ctx.strokeStyle = PALETTE.padRing;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, roofY - 2, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.padRing;
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('H', cx, roofY + 7);
  const pulse = 0.5 + 0.5 * Math.sin(time * 3);
  ctx.strokeStyle = `rgba(55, 242, 195, ${0.25 + pulse * 0.5})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, roofY - 2, 44 + pulse * 8, 0, Math.PI * 2);
  ctx.stroke();
}

function drawGuideRing(ctx, game, time) {
  if (game.state !== 'flying' && game.state !== 'paused') return;
  const target = game.ringTarget;
  const pos = worldToScreen(game.camera, target.x, target.y);
  if (pos.x < -160 || pos.x > VIEW_WIDTH + 160) return;
  const pulse = 1 + 0.06 * Math.sin(time * 4);
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.scale(pulse, pulse);
  const glow = ctx.createRadialGradient(0, 0, RING_RADIUS * 0.6, 0, 0, RING_RADIUS * 1.35);
  glow.addColorStop(0, 'rgba(25, 200, 160, 0)');
  glow.addColorStop(0.8, 'rgba(25, 200, 160, 0.35)');
  glow.addColorStop(1, 'rgba(25, 200, 160, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, RING_RADIUS * 1.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.padRing;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, RING_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, RING_RADIUS - 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(target.padLabel, 0, RING_RADIUS + 26);
  ctx.restore();
  const taxiPos = worldToScreen(game.camera, game.taxi.x, game.taxi.y);
  ctx.strokeStyle = 'rgba(55, 242, 195, 0.4)';
  ctx.setLineDash([8, 10]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(taxiPos.x, taxiPos.y);
  ctx.lineTo(pos.x, pos.y);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawBoats(ctx, game, time) {
  const camera = game.camera;
  ctx.fillStyle = '#1d1436';
  for (const boat of game.city.boats) {
    const pos = worldToScreen(camera, boat.x, 0);
    if (pos.x < -80 || pos.x > VIEW_WIDTH + 80) continue;
    ctx.fillRect(pos.x - boat.size / 2, VIEW_HEIGHT - 34, boat.size, 10);
    ctx.fillRect(pos.x - 6, VIEW_HEIGHT - 44, 12, 10);
    ctx.fillStyle = '#ffd97a';
    ctx.fillRect(pos.x - 4, VIEW_HEIGHT - 42, 8, 6);
    ctx.fillStyle = '#1d1436';
  }
}

function drawTaxiInWorld(ctx, game, time) {
  const pos = worldToScreen(game.camera, game.taxi.x, game.taxi.y);
  ctx.save();
  ctx.translate(pos.x, pos.y);
  drawTaxi(ctx, game.taxi, time);
  ctx.restore();
  const shadowY = VIEW_HEIGHT - 40;
  const ground = game.groundBelow;
  if (ground !== null && ground > 0) {
    const heightAbove = Math.max(0, game.taxi.y - ground);
    const alpha = Math.max(0, 0.35 - heightAbove / 1400);
    if (alpha > 0.02) {
      ctx.fillStyle = `rgba(0,0,0,${alpha})`;
      ctx.beginPath();
      ctx.ellipse(pos.x, shadowY, 60, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawClouds(ctx, game, time) {
  ctx.fillStyle = 'rgba(255, 170, 120, 0.16)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 331 + time * 6) % (VIEW_WIDTH + 320)) - 160;
    const cy = 90 + i * 52;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 120, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 70, cy + 8, 90, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
