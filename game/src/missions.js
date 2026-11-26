// City Sky Taxi — missions: pickup rings, landings, fares and timers.
// A mission is a little story: fly through the guide ring, set down gently
// on the pickup pad, take the passengers aboard, then deliver them to the
// drop-off pad before the meter runs out. Hard touchdowns cost damage.

import { MISSIONS, PADS, RING_RADIUS, LANDING_VSPEED_MAX, LANDING_HSPEED_MAX } from './config.js';
import { groundHeightAt } from './city.js';

export function createMissionRun(index) {
  const mission = MISSIONS[index % MISSIONS.length];
  return {
    mission,
    index: index % MISSIONS.length,
    phase: 'toPickup',
    timeLeft: mission.timeLimit,
    ringsPassed: 0,
    fareEarned: 0,
    message: '',
    messageUntil: 0,
  };
}

export function ringTargetFor(run) {
  const padName = run.phase === 'toPickup' ? run.mission.pickupPad : run.mission.dropoffPad;
  const pad = PADS[padName];
  return { x: pad.x, y: pad.roof + 190, padName, pad };
}

export function objectiveTextFor(run) {
  const pad = run.phase === 'toPickup' ? PADS[run.mission.pickupPad] : PADS[run.mission.dropoffPad];
  if (run.phase === 'toPickup') return `Fly through the ring, land on ${pad.label}`;
  if (run.phase === 'toDropoff') return `Passengers aboard — deliver to ${pad.label}`;
  return 'Mission complete';
}

export function distanceToTargetText(run, taxi) {
  const target = ringTargetFor(run);
  const metres = Math.max(0, Math.round(Math.abs(target.x - taxi.x) * 0.09));
  return `${metres} m to ${target.pad.label}`;
}

export function updateMission(run, game, dt) {
  run.timeLeft -= dt;
  if (run.timeLeft <= 0) {
    game.state = 'failed';
    game.endReason = 'OUT OF TIME — the passengers took another cab.';
    return;
  }
  const taxi = game.taxi;
  const target = ringTargetFor(run);
  const dx = taxi.x - target.x;
  const dy = taxi.y - target.y;
  const inRing = Math.hypot(dx, dy) < RING_RADIUS;
  if (inRing && !run.ringClaimed) {
    run.ringClaimed = true;
    run.ringsPassed += 1;
    run.fareEarned += 25;
    setMessage(run, game, 'RING! +$25 — nice flying', 2.2);
    game.playChime();
  }
  if (!inRing) run.ringClaimed = false;
  const ground = groundHeightAt(game.city, taxi.x);
  const onGround = taxi.y <= ground + 2 && taxi.vy <= 0.5;
  if (onGround) {
    const pad = padUnderTaxi(game, taxi);
    if (pad) {
      const soft = Math.abs(taxi.vy) <= LANDING_VSPEED_MAX && Math.abs(taxi.vx) <= LANDING_HSPEED_MAX;
      if (soft) {
        taxi.y = ground;
        taxi.vy = 0;
        taxi.vx *= 0.9;
        taxi.landed = true;
        handlePadLanding(run, game, pad);
      } else {
        taxi.damage += 18;
        game.state = taxi.damage >= 100 ? 'crashed' : game.state;
        if (game.state === 'crashed') game.endReason = 'HARD LANDING — the cab is wrecked.';
        setMessage(run, game, 'HARD TOUCHDOWN! Damage +18', 2.2);
        taxi.y = ground + 4;
        taxi.vy = 90;
      }
    } else if (game.elapsed - game.lastGroundHit > 1) {
      game.lastGroundHit = game.elapsed;
      taxi.damage += 30;
      game.state = taxi.damage >= 100 ? 'crashed' : game.state;
      const inWater = ground < 0;
      if (game.state === 'crashed') {
        game.endReason = inWater ? 'You ditched in the river. The cab is wrecked.' : 'You clipped a rooftop. The cab is wrecked.';
      }
      setMessage(run, game, inWater ? 'SPLASHDOWN! Damage +30' : 'ROOFTOP STRIKE! Damage +30', 2.2);
      taxi.y = ground + 4;
      taxi.vy = Math.abs(taxi.vy) * 0.4 + 60;
    }
  } else {
    taxi.landed = false;
  }
}

function padUnderTaxi(game, taxi) {
  for (const [name, pad] of Object.entries(PADS)) {
    if (Math.abs(taxi.x - pad.x) < 95) {
      const ground = groundHeightAt(game.city, taxi.x);
      if (Math.abs(ground - pad.roof) < 12) return name;
    }
  }
  return null;
}

function handlePadLanding(run, game, padName) {
  if (run.phase === 'toPickup' && padName === run.mission.pickupPad) {
    run.phase = 'toDropoff';
    run.fareEarned += 40;
    setMessage(run, game, `PICKED UP ${run.mission.passengers} PASSENGER${run.mission.passengers > 1 ? 'S' : ''} — +$40`, 3);
    game.playChime();
  } else if (run.phase === 'toDropoff' && padName === run.mission.dropoffPad) {
    const timeBonus = Math.round(run.timeLeft * 0.5);
    const fuelBonus = Math.round(game.taxi.fuel * 0.4);
    run.fareEarned += run.mission.fare + timeBonus + fuelBonus;
    game.state = 'missionComplete';
    game.endReason = `DELIVERED! Fare $${run.mission.fare} + time $${timeBonus} + fuel $${fuelBonus}.`;
    game.playFanfare();
  }
}

function setMessage(run, game, text, seconds) {
  run.message = text;
  run.messageUntil = game.elapsed + seconds;
  game.toast = text;
  game.toastUntil = game.elapsed + seconds;
}
