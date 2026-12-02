// Eigen Beaver sound effects, made with the Web Audio API (no audio files).
// Browsers only allow sound after the player taps something, so the game
// calls SFX.unlock() on the first tap.
window.SFX = (() => {
  let ac = null, master = null, amb = null, nb = null, on = true;
  try { on = localStorage.getItem('eb-sound') !== 'off'; } catch (e) {}

  function ctx() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ac = new C();
      master = ac.createGain();
      master.gain.value = 0.6;
      master.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    return ac;
  }

  // A single note that fades out, optionally sliding to a second pitch.
  function tone(f, t0, d, { type = 'sine', g = 0.3, f2 = null, att = 0.005 } = {}) {
    const a = ctx(); if (!a || !on) return;
    const o = a.createOscillator(), v = a.createGain(), t = a.currentTime + t0;
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    v.gain.setValueAtTime(0, t);
    v.gain.linearRampToValueAtTime(g, t + att);
    v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v); v.connect(master);
    o.start(t); o.stop(t + d + 0.05);
  }

  function noiseBuf(a) {
    if (!nb) {
      nb = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
      const d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return nb;
  }

  // A burst of filtered noise: splashes, clacks, rustles.
  function noise(t0, d, { g = 0.3, type = 'bandpass', f = 1000, f2 = null, q = 1 } = {}) {
    const a = ctx(); if (!a || !on) return;
    const s = a.createBufferSource(), fl = a.createBiquadFilter(), v = a.createGain(), t = a.currentTime + t0;
    s.buffer = noiseBuf(a);
    fl.type = type;
    fl.frequency.setValueAtTime(f, t);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
    fl.Q.value = q;
    v.gain.setValueAtTime(0, t);
    v.gain.linearRampToValueAtTime(g, t + 0.01);
    v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(fl); fl.connect(v); v.connect(master);
    s.start(t, Math.random()); s.stop(t + d + 0.05);
  }

  // Quiet flowing-water background that gently swells.
  function ambient(start) {
    if (!start) { if (amb) { try { amb.src.stop(); amb.lfo.stop(); } catch (e) {} amb = null; } return; }
    const a = ctx(); if (!a || !on || amb) return;
    const src = a.createBufferSource(), lp = a.createBiquadFilter(), v = a.createGain();
    const lfo = a.createOscillator(), lg = a.createGain();
    src.buffer = noiseBuf(a); src.loop = true;
    lp.type = 'lowpass'; lp.frequency.value = 420;
    v.gain.value = 0.035;
    lfo.frequency.value = 0.17; lg.gain.value = 0.015;
    lfo.connect(lg); lg.connect(v.gain);
    src.connect(lp); lp.connect(v); v.connect(master);
    src.start(); lfo.start();
    amb = { src, lfo };
  }

  const S = {
    unlock() { ctx(); if (on) ambient(true); },
    // a log landing
    thunk() { tone(140, 0, 0.25, { g: 0.5, f2: 70 }); noise(0, 0.08, { g: 0.25, type: 'lowpass', f: 900 }); },
    // log dropped on a calm line
    success() { S.thunk(); [523, 659, 784].forEach((f, i) => tone(f, 0.12 + i * 0.09, 0.35, { type: 'triangle', g: 0.18 })); },
    // log washed away
    splash() { noise(0, 0.6, { g: 0.35, f: 2500, f2: 400, q: 0.8 }); tone(600, 0.05, 0.6, { g: 0.12, f2: 180 }); },
    right() { tone(659, 0, 0.18, { type: 'triangle', g: 0.2 }); tone(988, 0.12, 0.35, { type: 'triangle', g: 0.2 }); },
    wrong() { tone(220, 0, 0.3, { type: 'square', g: 0.07, f2: 150 }); },
    // floating leaves
    rustle() { for (let i = 0; i < 6; i++) noise(i * 0.12, 0.18, { g: 0.12, type: 'highpass', f: 3000 }); },
    // a rock landing on the dam
    rock() { noise(0, 0.06, { g: 0.35, f: 2200, q: 3 }); tone(900, 0, 0.05, { type: 'square', g: 0.04 }); },
    // the whole dam is finished
    fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.4, { type: 'triangle', g: 0.2 })); tone(1047, 0.48, 0.8, { g: 0.12 }); },
    toggle() {
      on = !on;
      try { localStorage.setItem('eb-sound', on ? 'on' : 'off'); } catch (e) {}
      if (on) { ctx(); ambient(true); } else ambient(false);
      return on;
    },
    get on() { return on; }
  };
  return S;
})();
