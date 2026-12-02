// Synthesised sound: no audio files, everything is WebAudio oscillators and
// filtered noise, built on first user gesture.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type, gain, when) {
    const ac = ensure();
    if (!ac || muted) return;
    const t = ac.currentTime + (when || 0);
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain || 0.12, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  function noise(dur, gain, freq) {
    const ac = ensure();
    if (!ac || muted) return;
    const t = ac.currentTime;
    const len = Math.floor(ac.sampleRate * dur);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq || 1200;
    const g = ac.createGain();
    g.gain.value = gain || 0.15;
    src.connect(filter).connect(g).connect(ac.destination);
    src.start(t);
  }

  return {
    unlock() { ensure(); },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() { return muted; },
    plant() { tone(220, 0.12, 'triangle', 0.14); tone(330, 0.14, 'triangle', 0.1, 0.05); },
    water() { noise(0.35, 0.16, 900); },
    harvest() { tone(523, 0.12, 'sine', 0.14); tone(784, 0.2, 'sine', 0.14, 0.08); },
    buy() { tone(660, 0.1, 'square', 0.06); tone(880, 0.14, 'square', 0.06, 0.06); },
    weed() { noise(0.15, 0.12, 500); tone(180, 0.1, 'triangle', 0.1, 0.02); },
    error() { tone(140, 0.18, 'sawtooth', 0.07); },
    day() { tone(392, 0.25, 'sine', 0.12); tone(523, 0.35, 'sine', 0.12, 0.12); },
    over() {
      tone(392, 0.3, 'sine', 0.12);
      tone(523, 0.3, 'sine', 0.12, 0.15);
      tone(659, 0.5, 'sine', 0.12, 0.3);
    },
  };
}
