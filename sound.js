// sound.js: three short, soft sounds, made with the Web Audio API.
const NOTES = [98, 130.8, 164.8, 196]; // one low note per team
let context, noise, isOn = true;

// Browsers only allow sound after a touch or a key, so the context is created then.
export function unlock() {
  if (!window.AudioContext) return;
  if (!context) {
    context = new AudioContext();
    noise = makeNoise();
  }
  context.resume();
}

export const setSound = on => { isOn = on; };
export const pauseSound = () => context?.suspend();
export const resumeSound = () => context?.resume();

function makeNoise() {
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  return buffer;
}

// A volume that rises to `peak`, then dies away.
function envelope(peak, attack, seconds) {
  const gain = context.createGain(), now = context.currentTime;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  gain.connect(context.destination);
  return gain;
}

function filteredNoise(type, from, to, seconds, output) {
  const source = context.createBufferSource(), filter = context.createBiquadFilter(), now = context.currentTime;
  source.buffer = noise;
  filter.type = type;
  filter.frequency.setValueAtTime(from, now);
  filter.frequency.exponentialRampToValueAtTime(to, now + seconds);
  source.connect(filter).connect(output);
  source.start(now, Math.random());
  source.stop(now + seconds);
}

function tone(type, from, to, seconds, output) {
  const oscillator = context.createOscillator(), now = context.currentTime;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, now);
  oscillator.frequency.exponentialRampToValueAtTime(to, now + seconds);
  oscillator.connect(output);
  oscillator.start(now);
  oscillator.stop(now + seconds);
}

const play = make => (...values) => { if (isOn && context) make(...values); };

// A brush on stone, as long as the line it draws. Returns a function that lifts the brush.
export function brush(seconds) {
  if (!isOn || !context) return () => {};
  const volume = envelope(0.17, seconds * 0.25, seconds);
  filteredNoise("bandpass", 2600, 1500, seconds, volume);
  return () => volume.disconnect();
}

export const teamNote = play(team => {
  tone("sine", NOTES[team], NOTES[team], 1.1, envelope(0.32, 0.015, 1.1));
  tone("triangle", NOTES[team] * 2, NOTES[team] * 2, 0.6, envelope(0.12, 0.01, 0.6));
});

export const sigh = play(() => {
  filteredNoise("lowpass", 1100, 300, 0.7, envelope(0.12, 0.18, 0.7));
  tone("sine", 300, 170, 0.6, envelope(0.07, 0.15, 0.6));
});
