/**
 * The room's sound: a recorded city outside the window, lofi inside, and the
 * guitar. Browsers only allow sound after a click, key or tap, so `start` is
 * called on the first one.
 */
const RATE = 24000;
const BEAT = 60 / 74;
const BARS = 16;
const LENGTH = BARS * 4 * BEAT;
const TAIL = 2;

const midi = (note: number) => 440 * 2 ** ((note - 69) / 12);

let context: AudioContext | undefined;
let master: GainNode;
let music: GainNode;
let city: Record<"day" | "night", GainNode>;
let isNight = true;
let musicOn = true;

/** Writes one round of the tune ahead of time, so playing it costs nothing. */
async function composeLofi() {
  const c = new OfflineAudioContext(2, Math.ceil((LENGTH + TAIL) * RATE), RATE);
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const noise = c.createBuffer(1, RATE * 2, RATE);
  noise.getChannelData(0).forEach((_, i, a) => (a[i] = random() * 2 - 1));

  const tape = c.createBiquadFilter();
  tape.type = "lowpass";
  tape.frequency.value = 3200;
  tape.connect(c.destination);

  const envelope = (at: number, attack: number, hold: number, level: number, to: AudioNode = tape) => {
    const g = c.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0004, at + attack + hold);
    g.connect(to);
    return g;
  };
  // Electric piano: a sine with a quieter, quicker octave, slightly out of tune.
  const wobble = c.createOscillator();
  const depth = c.createGain();
  wobble.frequency.value = 0.4;
  depth.gain.value = 5;
  wobble.connect(depth);
  wobble.start();
  const key = (note: number, at: number, hold: number, level: number) => {
    for (const [ratio, share, length] of [[1, 1, 1], [2, 0.25, 0.5], [4, 0.06, 0.15]]) {
      const o = c.createOscillator();
      o.frequency.value = midi(note) * ratio;
      o.detune.value = random() * 6 - 3;
      depth.connect(o.detune);
      o.connect(envelope(at, 0.012, hold * length, level * share));
      o.start(at);
      o.stop(at + hold + 0.1);
    }
  };
  const hit = (at: number, type: BiquadFilterType, frequency: number, hold: number, level: number) => {
    const s = c.createBufferSource();
    const f = c.createBiquadFilter();
    s.buffer = noise;
    f.type = type;
    f.frequency.value = frequency;
    s.connect(f).connect(envelope(at, 0.002, hold, level, c.destination));
    s.start(at, random());
    s.stop(at + hold + 0.05);
  };

  // Dm9, G13, Cmaj9, Am9, with a turn through Fmaj9 and E7 the second time round.
  const chords = [
    [38, 53, 57, 60, 64], [43, 53, 57, 59, 64], [36, 52, 55, 59, 62], [45, 52, 55, 60, 59],
    [38, 53, 57, 60, 64], [43, 53, 57, 59, 64], [41, 52, 55, 57, 60], [40, 50, 56, 59, 62],
  ];
  const scale = [64, 67, 69, 71, 72, 74, 76];
  for (let bar = 0; bar < BARS; bar++) {
    const start = bar * 4 * BEAT;
    const [root, ...voices] = chords[bar % chords.length];
    voices.forEach((n, i) => key(n, start + i * 0.022, 2.6 * BEAT, 0.075));
    voices.slice(1).forEach((n, i) => key(n, start + 2.5 * BEAT + i * 0.015, 1.3 * BEAT, 0.045));
    key(root, start, 1.8 * BEAT, 0.2);
    key(root + 7, start + 2.5 * BEAT, 1.2 * BEAT, 0.13);
    for (const beat of [0, 2.5]) {
      const o = c.createOscillator();
      const at = start + beat * BEAT;
      o.frequency.setValueAtTime(110, at);
      o.frequency.exponentialRampToValueAtTime(42, at + 0.12);
      o.connect(envelope(at, 0.004, 0.24, 0.34, c.destination));
      o.start(at);
      o.stop(at + 0.4);
    }
    for (const beat of [1, 3]) hit(start + beat * BEAT + 0.012, "bandpass", 1700, 0.16, 0.13);
    for (let i = 0; i < 8; i++) hit(start + (i / 2 + (i % 2 ? 0.09 : 0)) * BEAT, "highpass", 7000, 0.035, i % 2 ? 0.018 : 0.032);
    if (bar >= 4)
      for (let i = 0; i < 8; i++)
        if (random() > 0.72) key(scale[Math.floor(random() * scale.length)] + 12, start + (i / 2) * BEAT + 0.03, 1.1 * BEAT, 0.028);
  }
  // Vinyl: a bed of hiss and the odd crackle.
  const hiss = c.createBufferSource();
  const low = c.createBiquadFilter();
  const quiet = c.createGain();
  hiss.buffer = noise;
  hiss.loop = true;
  low.type = "lowpass";
  low.frequency.value = 1800;
  quiet.gain.value = 0.006;
  hiss.connect(low).connect(quiet).connect(c.destination);
  hiss.start();
  for (let i = 0; i < 150; i++) hit(random() * LENGTH, "highpass", 2500, 0.004, 0.02 + random() * 0.04);

  const take = await c.startRendering();
  // Fold the last notes' ring onto the beginning so the loop has no seam.
  const loop = new AudioBuffer({ length: Math.floor(LENGTH * RATE), numberOfChannels: 2, sampleRate: RATE });
  for (let ch = 0; ch < 2; ch++) {
    const from = take.getChannelData(ch);
    const to = loop.getChannelData(ch);
    to.set(from.subarray(0, to.length));
    for (let i = to.length; i < from.length; i++) to[i - to.length] += from[i];
  }
  return loop;
}

/** Overlaps the end of a recording with its start so it can repeat unnoticed. */
function seamless(source: AudioBuffer) {
  const fade = Math.floor(source.sampleRate * 3);
  const length = source.length - fade;
  const out = new AudioBuffer({ length, numberOfChannels: source.numberOfChannels, sampleRate: source.sampleRate });
  for (let ch = 0; ch < source.numberOfChannels; ch++) {
    const from = source.getChannelData(ch);
    const to = out.getChannelData(ch);
    to.set(from.subarray(0, length));
    for (let i = 0; i < fade; i++) {
      const t = (i / fade) * (Math.PI / 2);
      to[i] = from[i] * Math.sin(t) + from[length + i] * Math.cos(t);
    }
  }
  return out;
}

function loop(buffer: AudioBuffer, to: AudioNode) {
  const source = context!.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(to);
  source.start();
}

const glide = (gain: GainNode, to: number, seconds: number) => gain.gain.setTargetAtTime(to, context!.currentTime, seconds / 3);

const cityTracks = new Set<string>();
// The curtains muffle the street anyway, so a low rate loses nothing but memory.
const decode = (data: ArrayBuffer) => new OfflineAudioContext(1, 1, 16000).decodeAudioData(data);
async function playCity(time: "day" | "night") {
  if (cityTracks.has(time)) return;
  cityTracks.add(time);
  try {
    const response = await fetch(`/room/city-${time}.mp3`);
    loop(seamless(await decode(await response.arrayBuffer())), city[time]);
  } catch {
    cityTracks.delete(time);
  }
}

export function start() {
  if (context) {
    context.resume();
    glide(master, 1.5, 1.5);
    return;
  }
  context = new AudioContext();
  const gain = (value: number, to: AudioNode) => {
    const g = context!.createGain();
    g.gain.value = value;
    g.connect(to);
    return g;
  };
  master = gain(0, context.destination);
  // Closed curtains take the edge off the street.
  const curtain = context.createBiquadFilter();
  curtain.type = "lowpass";
  curtain.frequency.value = 2600;
  curtain.connect(master);
  city = { day: gain(isNight ? 0 : 0.5, curtain), night: gain(isNight ? 0.5 : 0, curtain) };
  music = gain(musicOn ? 0.42 : 0, master);
  glide(master, 1.5, 4);
  playCity(isNight ? "night" : "day");
  composeLofi().then((tune) => loop(tune, music));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) context!.suspend();
    else context!.resume();
  });
}

export const stop = () => context && glide(master, 0, 0.6);

export function setNight(night: boolean) {
  isNight = night;
  if (!context) return;
  playCity(night ? "night" : "day");
  glide(city.night, night ? 0.5 : 0, 6);
  glide(city.day, night ? 0 : 0.5, 6);
}

/** The headphones switch the lofi on and off; the city stays. */
export function toggleMusic() {
  musicOn = !musicOn;
  if (context) glide(music, musicOn ? 0.42 : 0, 1);
  return musicOn;
}

/** Strums a G chord: each string is a burst of noise that decays round a delay loop. */
export function strum() {
  if (!context) return;
  const { sampleRate, currentTime } = context;
  [98, 123.47, 146.83, 196, 246.94, 392].forEach((pitch, i) => {
    const buffer = context!.createBuffer(1, sampleRate * 2, sampleRate);
    const data = buffer.getChannelData(0);
    const period = Math.round(sampleRate / pitch);
    for (let n = 0; n < data.length; n++)
      data[n] = n < period ? Math.random() * 2 - 1 : 0.498 * (data[n - period] + data[Math.max(0, n - period - 1)]);
    const source = context!.createBufferSource();
    const gain = context!.createGain();
    gain.gain.setValueAtTime(0.09, currentTime);
    gain.gain.linearRampToValueAtTime(0, currentTime + 2);
    source.buffer = buffer;
    source.connect(gain).connect(master);
    source.start(currentTime + i * 0.035);
  });
}
