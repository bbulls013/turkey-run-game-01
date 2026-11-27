// audio.js — every sound in Gobble Dash is synthesized with WebAudio: no audio files, no
// network. A gobble is a wobbling sawtooth, corn is a happy blip, the farmer's alarm is a
// two-tone shout, and the win/lose jingles are little note runs. The context is created on
// the first user gesture, as browsers require, and every call is safe before that.

let ctx = null;
let master = null;

// Create (or resume) the audio context. Call from any click or key handler.
export function wakeAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
}

// One short tone: frequency glide, waveform, seconds, peak volume.
function tone(from, to, seconds, type = 'sine', volume = 0.5, delay = 0) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), t0 + seconds);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

// The signature gobble: three fast pitch wobbles, played on dash and on spotting corn.
export function gobble() {
  tone(620, 380, 0.09, 'sawtooth', 0.28);
  tone(700, 420, 0.09, 'sawtooth', 0.28, 0.09);
  tone(780, 460, 0.12, 'sawtooth', 0.3, 0.18);
}

// A bright blip for eating a corn cob.
export function cornBlip() {
  tone(880, 1320, 0.12, 'triangle', 0.45);
}

// The farmer has seen you: a harsh two-tone alarm.
export function alarm() {
  tone(520, 520, 0.11, 'square', 0.32);
  tone(390, 390, 0.14, 'square', 0.32, 0.12);
}

// A dull thud for losing a life to a knife, the oven, or the farmer's hands.
export function thud() {
  tone(160, 60, 0.22, 'sine', 0.7);
  tone(90, 45, 0.25, 'triangle', 0.5, 0.02);
}

// A rising whoosh when a dash starts.
export function dashWhoosh() {
  tone(300, 900, 0.16, 'sine', 0.22);
}

// A cheerful rising run for clearing a stage or escaping for good.
export function fanfare() {
  [523, 659, 784, 1047].forEach((note, i) => tone(note, note, 0.16, 'triangle', 0.45, i * 0.11));
}

// A sinking run for the dinner table ending.
export function sadTrombone() {
  [392, 370, 349, 311].forEach((note, i) => tone(note, note * 0.97, 0.24, 'sawtooth', 0.3, i * 0.2));
}
