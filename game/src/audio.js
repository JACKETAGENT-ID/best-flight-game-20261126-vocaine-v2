// City Sky Taxi — tiny synthesised sounds (WebAudio, no audio files).
// A soft rotor hum that follows the throttle, a chime for rings and
// pickups, and a short fanfare when a fare is delivered.

export function createSoundBank() {
  return { context: null, hum: null, humGain: null, enabled: true };
}

export function ensureAudio(bank) {
  if (bank.context || !bank.enabled) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    bank.context = new AudioContext();
    bank.hum = bank.context.createOscillator();
    bank.hum.type = 'sawtooth';
    bank.hum.frequency.value = 52;
    const filter = bank.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    bank.humGain = bank.context.createGain();
    bank.humGain.gain.value = 0.0;
    bank.hum.connect(filter);
    filter.connect(bank.humGain);
    bank.humGain.connect(bank.context.destination);
    bank.hum.start();
  } catch (error) {
    bank.enabled = false;
  }
}

export function updateRotorHum(bank, throttle, flying) {
  if (!bank.context || !bank.humGain) return;
  const target = flying ? 0.015 + throttle * 0.05 : 0.0;
  bank.humGain.gain.setTargetAtTime(target, bank.context.currentTime, 0.1);
  bank.hum.frequency.setTargetAtTime(46 + throttle * 46, bank.context.currentTime, 0.1);
}

function blip(bank, frequency, startAt, duration, volume) {
  if (!bank.context) return;
  const osc = bank.context.createOscillator();
  const gain = bank.context.createGain();
  osc.type = 'sine';
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, bank.context.currentTime + startAt);
  gain.gain.exponentialRampToValueAtTime(volume, bank.context.currentTime + startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, bank.context.currentTime + startAt + duration);
  osc.connect(gain);
  gain.connect(bank.context.destination);
  osc.start(bank.context.currentTime + startAt);
  osc.stop(bank.context.currentTime + startAt + duration + 0.05);
}

export function playChime(bank) {
  blip(bank, 880, 0, 0.22, 0.12);
  blip(bank, 1318, 0.09, 0.3, 0.1);
}

export function playFanfare(bank) {
  blip(bank, 523, 0, 0.2, 0.12);
  blip(bank, 659, 0.12, 0.2, 0.12);
  blip(bank, 784, 0.24, 0.34, 0.14);
  blip(bank, 1046, 0.38, 0.5, 0.12);
}

export function playAlarm(bank) {
  blip(bank, 220, 0, 0.16, 0.1);
  blip(bank, 180, 0.18, 0.2, 0.1);
}
