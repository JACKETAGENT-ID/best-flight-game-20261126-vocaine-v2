// City Sky Taxi — the air taxi itself: flight physics and its drawing.
// A heavy eVTOL cab: four rotors, a glass canopy, skids. Throttle lifts,
// pitch steers, speed buys lift, and slow flight near the ground stalls.

import { GRAVITY, STALL_SPEED, CRASH_VSPEED } from './config.js';

export function createTaxi(startX, startY) {
  return {
    x: startX,
    y: startY,
    vx: 0,
    vy: 0,
    angle: 0,
    throttle: 0.55,
    fuel: 100,
    damage: 0,
    rotorSpin: 0,
    stalled: false,
    landed: false,
    bank: 0,
  };
}

export function stepTaxi(taxi, input, wind, dt) {
  const thrust = 900 * taxi.throttle;
  const noseX = Math.cos(taxi.angle);
  const noseY = Math.sin(taxi.angle);
  taxi.vx += noseX * thrust * dt;
  taxi.vy += noseY * thrust * dt;
  taxi.vy -= GRAVITY * dt;
  taxi.vx += wind * dt;
  const speed = Math.hypot(taxi.vx, taxi.vy);
  const lift = Math.min(1, speed / 240) * 460;
  taxi.vy += lift * dt;
  const drag = 1.6;
  taxi.vx -= taxi.vx * drag * dt;
  taxi.vy -= taxi.vy * drag * dt;
  taxi.x += taxi.vx * dt;
  taxi.y += taxi.vy * dt;
  taxi.rotorSpin += dt * (6 + taxi.throttle * 34);
  const targetBank = input.steer * 0.42;
  taxi.bank += (targetBank - taxi.bank) * Math.min(1, dt * 6);
  taxi.angle += input.steer * dt * 1.15;
  taxi.angle = Math.max(-0.9, Math.min(0.9, taxi.angle));
  taxi.stalled = speed < STALL_SPEED && taxi.angle > 0.12 && taxi.y > 120;
  if (taxi.stalled) taxi.vy -= 260 * dt;
  taxi.fuel = Math.max(0, taxi.fuel - taxi.throttle * dt * 1.15);
  if (taxi.fuel <= 0) taxi.throttle = Math.max(0, taxi.throttle - dt * 0.4);
  return speed;
}

export function taxiSpeedKmh(taxi) {
  return Math.hypot(taxi.vx, taxi.vy) * 0.62;
}

export function taxiAltitudeMetres(taxi) {
  return Math.max(0, Math.round(taxi.y * 0.09));
}

export function taxiHeadingDegrees(taxi) {
  let heading = 90 - (taxi.angle * 180) / Math.PI;
  if (taxi.vx < 0) heading = 270 + (taxi.angle * 180) / Math.PI;
  heading = ((heading % 360) + 360) % 360;
  return Math.round(heading);
}

export function impactIsCrash(verticalSpeed) {
  return Math.abs(verticalSpeed) > CRASH_VSPEED;
}

// Draw the cab big and readable: yellow body, glass canopy, four rotors
// with motion blur, skids, a lit "TAXI" sign and a beacon that blinks.
export function drawTaxi(ctx, taxi, time) {
  ctx.save();
  ctx.translate(0, 0);
  ctx.rotate(taxi.bank * 0.35);
  const body = ctx.createLinearGradient(0, -26, 0, 22);
  body.addColorStop(0, '#ffe08a');
  body.addColorStop(0.55, '#ffb347');
  body.addColorStop(1, '#e8703f');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-78, 2);
  ctx.quadraticCurveTo(-70, -22, -30, -24);
  ctx.lineTo(38, -24);
  ctx.quadraticCurveTo(72, -20, 80, 2);
  ctx.quadraticCurveTo(70, 16, 30, 18);
  ctx.lineTo(-46, 18);
  ctx.quadraticCurveTo(-72, 14, -78, 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a2d12';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  const glass = ctx.createLinearGradient(28, -24, 62, 0);
  glass.addColorStop(0, '#bfefff');
  glass.addColorStop(1, '#3a7bd5');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(30, -22);
  ctx.lineTo(58, -20);
  ctx.quadraticCurveTo(74, -12, 72, 0);
  ctx.lineTo(30, -2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.moveTo(38, -19);
  ctx.lineTo(50, -18);
  ctx.lineTo(44, -6);
  ctx.lineTo(34, -7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241a3d';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('TAXI', -12, 6);
  ctx.strokeStyle = '#241a3d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-52, 18);
  ctx.lineTo(-58, 34);
  ctx.moveTo(48, 18);
  ctx.lineTo(54, 34);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-58, 34);
  ctx.lineTo(54, 34);
  ctx.stroke();
  drawRotor(ctx, -52, -34, taxi.rotorSpin);
  drawRotor(ctx, 48, -34, -taxi.rotorSpin);
  drawRotor(ctx, -52, -30, taxi.rotorSpin + 1.3);
  drawRotor(ctx, 48, -30, -taxi.rotorSpin + 1.3);
  const beaconOn = Math.sin(time * 6) > 0;
  ctx.fillStyle = beaconOn ? '#ff3b30' : '#7a1e1e';
  ctx.beginPath();
  ctx.arc(-6, -28, 5, 0, Math.PI * 2);
  ctx.fill();
  if (beaconOn) {
    ctx.fillStyle = 'rgba(255,59,48,0.25)';
    ctx.beginPath();
    ctx.arc(-6, -28, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRotor(ctx, x, y, spin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#241a3d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(4, 0);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(36,26,61,0.35)';
  ctx.lineWidth = 5;
  const wobble = Math.sin(spin) * 4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 4 + wobble * 0.2, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#241a3d';
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
