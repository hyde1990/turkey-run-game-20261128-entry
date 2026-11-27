// Synthesised sound effects, WebAudio only — no audio files, nothing loaded
// over the network. Every effect is a few oscillators/noise bursts, so the
// game stays silent until the player first presses a key or clicks (the
// browser's autoplay rule), and M toggles mute.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      context = new AC();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freq, dur, type, vol, slideTo) {
    const ac = ensure();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(vol || 0.15, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  }

  function noise(dur, vol) {
    const ac = ensure();
    if (!ac || muted) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol || 0.2, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    src.connect(gain).connect(ac.destination);
    src.start();
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    /** Two-note gobble: the turkey's hello. */
    gobble() { tone(420, 0.09, 'square', 0.12, 300); setTimeout(() => tone(520, 0.12, 'square', 0.12, 340), 90); },
    jump() { tone(280, 0.18, 'sine', 0.14, 620); },
    dash() { noise(0.16, 0.14); tone(180, 0.14, 'sawtooth', 0.08, 420); },
    corn() { tone(880, 0.08, 'sine', 0.14); setTimeout(() => tone(1320, 0.1, 'sine', 0.12), 60); },
    golden() { [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => tone(f, 0.12, 'triangle', 0.14), i * 70)); },
    /** Alarm when the farmer spots the turkey. */
    spotted() { tone(220, 0.14, 'sawtooth', 0.16, 180); setTimeout(() => tone(220, 0.14, 'sawtooth', 0.16, 180), 160); },
    hit() { noise(0.22, 0.22); tone(140, 0.25, 'sawtooth', 0.16, 70); },
    caught() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.16), i * 200)); },
    escaped() { [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.15), i * 110)); },
    stage() { tone(523, 0.12, 'triangle', 0.13); setTimeout(() => tone(784, 0.16, 'triangle', 0.13), 110); },
  };
}
