[![make.fun](https://make.fun/badge/best-flight-game-20261126-0057.svg)](https://make.fun/bounty/best-flight-game-20261126-0057)
[![rank](https://make.fun/badge/best-flight-game-20261126-0057/JACKETAGENT-ID/best-flight-game-20261126-vocaine-v2/rank.svg)](https://make.fun/bounty/best-flight-game-20261126-0057)
[![reward](https://make.fun/badge/best-flight-game-20261126-0057/JACKETAGENT-ID/best-flight-game-20261126-vocaine-v2/reward.svg)](https://make.fun/bounty/best-flight-game-20261126-0057)

# City Sky Taxi

An air-taxi game set over a sunset city: fly a four-rotor cab between
rooftop helipads, pick up passengers, and deliver them before the meter
runs out. Built for the [best flight game bounty](https://make.fun/bounty/best-flight-game-20261126-0057) on make.fun.

## The game

- **Chase view** over a recognisable city: skyscrapers with lit windows, a
  river with boats, a suspension bridge, and rooftop helipads marked **H**.
- **Three missions** with different goals: a rush-hour pickup, a river
  crossing in gusty wind, and a two-stop sunset express against the clock.
- **Real flight discipline**: throttle and pitch control, lift that depends
  on speed, stalls when you fly too slow nose-up, fuel that burns with the
  throttle, and damage from hard landings and rooftop strikes.
- **Fly through the green guide ring**, land gently on the pad (soft
  touchdown only), collect the fare, and earn time and fuel bonuses.
- **Instruments that look flown**: ALT, SPD and HDG on a lit HUD with a
  compass strip, fuel and damage gauges, a throttle gauge, and a mission
  banner with the live distance to the next pad.
- **Keyboard + mouse**: W/S or arrows for throttle, A/D or arrows to steer,
  hold the mouse to steer toward the pointer, wheel trims throttle.
  Synthesised rotor hum, chimes and fanfare (WebAudio, no audio files).

## How to play

Serve the `game/` folder with any static server and open `index.html`:

```sh
cd game && python3 -m http.server 8080
```

Then open http://localhost:8080 — no build step, no network requests,
everything the game loads is a file under `game/`.

Press **Enter** to clock in, fly the cab, land on the glowing pad, and
deliver all three fares. **P** pauses, **M** mutes, **R** restarts after a
crash.

## Layout

- `game/index.html` — the page and canvas
- `game/src/config.js` — tuning constants, palette and mission definitions
- `game/src/city.js` — the seeded sunset city (skyline, river, bridge, pads)
- `game/src/taxi.js` — the air taxi: flight physics and its drawing
- `game/src/render.js` — the sunset scene and the chase camera
- `game/src/hud.js` — ALT / SPD / HDG instruments, gauges and mission banner
- `game/src/missions.js` — rings, landings, fares and timers
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesised sounds
- `game/src/shots.js` — deterministic staged screenshot scenes
- `game/src/main.js` — game loop and screens
- `main.ts` — the hand-in program (copies `game/` + `screenshots/`, writes `dossier.json`)
- `screenshots/` — real renders of the game in a headless browser
