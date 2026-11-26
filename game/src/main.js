// City Sky Taxi — the game loop, screens and wiring.
// Boots the canvas, owns the state machine (title, briefing, flying,
// paused, mission complete, crashed, failed, won), steps physics and
// missions at a fixed 60 Hz, and renders every frame. In ?shot= mode it
// stages one deterministic frame and freezes it for the screenshot.

import { VIEW_WIDTH, VIEW_HEIGHT, MISSIONS, WORLD_WIDTH } from './config.js';
import { buildCity, groundHeightAt } from './city.js';
import { createTaxi, stepTaxi } from './taxi.js';
import { drawScene, cameraFor } from './render.js';
import { drawHud } from './hud.js';
import {
  createMissionRun,
  ringTargetFor,
  objectiveTextFor,
  updateMission,
} from './missions.js';
import { createSoundBank, ensureAudio, updateRotorHum, playChime, playFanfare, playAlarm } from './audio.js';
import { createInput, attachInput, readFlightInput } from './input.js';
import { applyShotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

const game = {
  city: buildCity(20261126),
  taxi: createTaxi(900, 650),
  missions: MISSIONS,
  missionIndex: 0,
  mission: MISSIONS[0],
  run: createMissionRun(0),
  state: 'title',
  elapsed: 0,
  fareEarned: 0,
  shiftBase: 0,
  toast: '',
  toastUntil: 0,
  endReason: '',
  camera: { x: 0, y: 0 },
  ringTarget: { x: 0, y: 0, padLabel: '' },
  objectiveText: '',
  timerText: '4:00',
  groundBelow: null,
  sound: createSoundBank(),
  input: createInput(),
  shotMode: null,
  lastGroundHit: -10,
  muted: false,
};

game.createRun = (index) => createMissionRun(index);
game.playChime = () => playChime(game.sound);
game.playFanfare = () => playFanfare(game.sound);
game.playAlarm = () => playAlarm(game.sound);

attachInput(game.input, canvas);

function startMission(index) {
  game.missionIndex = index;
  game.mission = MISSIONS[index];
  game.run = createMissionRun(index);
  game.shiftBase = game.fareEarned;
  game.taxi = createTaxi(900, 650);
  game.state = 'flying';
  game.endReason = '';
  game.toast = `MISSION ${game.mission.id} — ${game.mission.name}`;
  game.toastUntil = game.elapsed + 3;
}

function refreshDerived() {
  const target = ringTargetFor(game.run);
  game.ringTarget = { x: target.x, y: target.y, padLabel: target.pad.label };
  game.objectiveText = objectiveTextFor(game.run);
  const seconds = Math.max(0, Math.ceil(game.run.timeLeft));
  game.timerText = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  game.groundBelow = groundHeightAt(game.city, game.taxi.x);
  game.camera = cameraFor(game.taxi);
}

function step(dt) {
  const input = readFlightInput(game.input, game.taxi, VIEW_WIDTH, VIEW_HEIGHT);
  const wind = Math.sin(game.elapsed * 0.7) * game.mission.wind;
  stepTaxi(game.taxi, input, wind, dt);
  game.taxi.x = Math.max(60, Math.min(WORLD_WIDTH - 60, game.taxi.x));
  if (game.taxi.y > 640) {
    game.taxi.y = 640;
    if (game.taxi.vy > 0) game.taxi.vy = 0;
  }
  updateMission(game.run, game, dt);
  if (game.taxi.damage >= 100 && game.state === 'flying') {
    game.state = 'crashed';
    game.endReason = 'The cab took too much damage.';
  }
  game.fareEarned = game.shiftBase + game.run.fareEarned;
  updateRotorHum(game.sound, game.taxi.throttle, game.state === 'flying');
}

function render(time) {
  refreshDerived();
  drawScene(ctx, game, time);
  if (game.state === 'title') drawTitleScreen(ctx, time);
  else if (game.state === 'briefing') drawBriefingScreen(ctx);
  else if (game.state === 'missionComplete') drawEndScreen(ctx, 'MISSION COMPLETE', game.endReason, 'ENTER — next mission');
  else if (game.state === 'crashed') drawEndScreen(ctx, 'CRASHED', game.endReason, 'R — fly again');
  else if (game.state === 'failed') drawEndScreen(ctx, 'MISSION FAILED', game.endReason, 'R — try again');
  else if (game.state === 'won') drawEndScreen(ctx, 'SHIFT COMPLETE', game.endReason, 'R — fly another shift');
  else drawHud(ctx, game);
  if (game.toast && game.elapsed < game.toastUntil) drawToast(ctx, game.toast);
  if (game.state === 'paused') drawPaused(ctx);
}

function drawToast(ctx, text) {
  ctx.fillStyle = 'rgba(12, 8, 28, 0.85)';
  ctx.strokeStyle = '#37f2c3';
  ctx.lineWidth = 1.5;
  const w = ctx.measureText(text).width + 44;
  ctx.beginPath();
  ctx.roundRect((VIEW_WIDTH - w) / 2, 160, w, 44, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#37f2c3';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW_WIDTH / 2, 188);
}

function drawTitleScreen(ctx, time) {
  ctx.fillStyle = 'rgba(10, 6, 24, 0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 64px monospace';
  ctx.fillText('CITY SKY TAXI', VIEW_WIDTH / 2, 210);
  ctx.fillStyle = '#fff';
  ctx.font = '20px monospace';
  ctx.fillText('An air-taxi shift over the sunset city — three fares, one cab, no excuses.', VIEW_WIDTH / 2, 252);
  ctx.fillStyle = '#37f2c3';
  ctx.font = 'bold 18px monospace';
  const blink = Math.sin(time * 3) > -0.2;
  if (blink) ctx.fillText('PRESS ENTER TO CLOCK IN', VIEW_WIDTH / 2, 330);
  ctx.fillStyle = '#cfc4f5';
  ctx.font = '15px monospace';
  ctx.fillText('W/S or ↑/↓ throttle   •   A/D or ←/→ steer   •   Mouse: hold to steer, wheel trims throttle', VIEW_WIDTH / 2, 420);
  ctx.fillText('Fly through the green ring, land gently on the H pad, deliver before the meter runs out.', VIEW_WIDTH / 2, 448);
  ctx.fillText('Watch your fuel and your damage — hard landings cost money. P pauses, M mutes.', VIEW_WIDTH / 2, 476);
  ctx.fillStyle = '#9d8fd0';
  ctx.font = '13px monospace';
  ctx.fillText('3 missions  •  fuel, damage and stall  •  fares, time bonus and smooth-landing bonus', VIEW_WIDTH / 2, 540);
}

function drawBriefingScreen(ctx) {
  ctx.fillStyle = 'rgba(10, 6, 24, 0.72)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#37f2c3';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`MISSION ${game.mission.id} OF 3`, VIEW_WIDTH / 2, 220);
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 40px monospace';
  ctx.fillText(game.mission.name, VIEW_WIDTH / 2, 280);
  ctx.fillStyle = '#fff';
  ctx.font = '18px monospace';
  ctx.fillText(game.mission.brief, VIEW_WIDTH / 2, 330);
  ctx.fillStyle = '#cfc4f5';
  ctx.font = '16px monospace';
  ctx.fillText(`Fare $${game.mission.fare}  •  ${game.mission.passengers} passenger${game.mission.passengers > 1 ? 's' : ''}  •  ${game.mission.timeLimit}s on the meter`, VIEW_WIDTH / 2, 380);
  if (game.mission.wind > 0) ctx.fillText(`Wind gusts up to ${game.mission.wind} — hold your line over the river.`, VIEW_WIDTH / 2, 410);
  ctx.fillStyle = '#37f2c3';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('PRESS ENTER TO TAKE OFF', VIEW_WIDTH / 2, 480);
}

function drawEndScreen(ctx, title, reason, hint) {
  ctx.fillStyle = 'rgba(10, 6, 24, 0.6)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = title === 'CRASHED' || title === 'MISSION FAILED' ? '#ff5a5a' : '#37f2c3';
  ctx.font = 'bold 48px monospace';
  ctx.fillText(title, VIEW_WIDTH / 2, 280);
  ctx.fillStyle = '#fff';
  ctx.font = '20px monospace';
  ctx.fillText(reason, VIEW_WIDTH / 2, 330);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 18px monospace';
  ctx.fillText(`Total fares this shift: $${game.fareEarned}`, VIEW_WIDTH / 2, 380);
  ctx.fillStyle = '#cfc4f5';
  ctx.font = '16px monospace';
  ctx.fillText(hint, VIEW_WIDTH / 2, 440);
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(10, 6, 24, 0.6)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 36px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', VIEW_WIDTH / 2, 360);
  ctx.font = '16px monospace';
  ctx.fillText('P to resume', VIEW_WIDTH / 2, 400);
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'enter') {
    ensureAudio(game.sound);
    if (game.state === 'title') {
      game.state = 'briefing';
    } else if (game.state === 'briefing') {
      startMission(game.missionIndex);
    } else if (game.state === 'missionComplete') {
      if (game.missionIndex + 1 < MISSIONS.length) {
        game.missionIndex += 1;
        game.mission = MISSIONS[game.missionIndex];
        game.state = 'briefing';
      } else {
        game.state = 'won';
        game.endReason = `All three fares delivered. Shift total: $${game.fareEarned}.`;
      }
    }
  }
  if (key === 'r' && (game.state === 'crashed' || game.state === 'failed' || game.state === 'won')) {
    game.missionIndex = 0;
    game.fareEarned = 0;
    game.shiftBase = 0;
    game.state = 'briefing';
    game.mission = MISSIONS[0];
  }
  if (key === 'p' && (game.state === 'flying' || game.state === 'paused')) {
    game.state = game.state === 'flying' ? 'paused' : 'flying';
  }
  if (key === 'm') {
    game.muted = !game.muted;
    if (game.sound.humGain) game.sound.humGain.gain.value = 0;
    game.sound.enabled = !game.muted;
  }
});

canvas.addEventListener('click', () => {
  ensureAudio(game.sound);
  if (game.state === 'title') game.state = 'briefing';
  else if (game.state === 'briefing') startMission(game.missionIndex);
});

let lastTime = performance.now();
window.__citySkyTaxi = game;
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (game.shotMode) {
    game.elapsed = 3.2;
    render(3.2);
    return;
  }
  game.elapsed += dt;
  if (game.state === 'flying') step(dt);
  render(game.elapsed);
  requestAnimationFrame(frame);
}

if (shotName) {
  if (applyShotState(game, shotName)) {
    refreshDerived();
    render(3.2);
    document.title = `City Sky Taxi — shot ${shotName}`;
  } else {
    requestAnimationFrame(frame);
  }
} else {
  requestAnimationFrame(frame);
}
