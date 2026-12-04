(function () {
  const AUG = (window.AUG = window.AUG || {});

  let ctx = null;
  let masterGain = null;
  let volume = 0.75;

  // Transport / Drum Machine State
  let isPlaying = false;
  let bpm = 90;
  let groove = 'rock';
  let jamTrack = 'off';
  let jamKey = 'A';
  let stepIndex = 0; // 16th-note subdivisions (or 8th-note triplet steps in shuffle)
  let barIndex = 0;
  let timerId = null;
  let nextStepTime = 0;
  let beatCallbacks = [];
  let jamChordCallbacks = [];

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = volume;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    return ctx;
  }

  function setVolume(v) {
    volume = Math.max(0, Math.min(1, v));
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.02);
    }
  }

  // Warm plucked acoustic/clean-electric guitar synth voice
  function playMidi(midi, when, duration = 1.15, gainAmt = 0.28) {
    const c = ensureContext();
    const t = when || c.currentTime;
    const freq = AUG.theory.midiToFreq(midi);

    const osc1 = c.createOscillator();
    const osc2 = c.createOscillator();
    const filter = c.createBiquadFilter();
    const env = c.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq * 1.001, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(5200, freq * 6.5), t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 1.6), t + duration * 0.75);

    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gainAmt, t + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0008, t + duration);

    const osc2Mix = c.createGain();
    osc2Mix.gain.value = 0.28;

    osc1.connect(filter);
    osc2.connect(osc2Mix);
    osc2Mix.connect(filter);
    filter.connect(env);
    env.connect(masterGain);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + duration + 0.05);
    osc2.stop(t + duration + 0.05);
  }

  // Natural Harmonic chime (Lesson 8: 12th, 7th, 5th fret!)
  function playHarmonic(midi, duration = 1.6) {
    const c = ensureContext();
    const t = c.currentTime;
    const freq = AUG.theory.midiToFreq(midi);
    const osc = c.createOscillator();
    const env = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.32, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0005, t + duration);
    osc.connect(env);
    env.connect(masterGain);
    osc.start(t);
    osc.stop(t + duration + 0.05);
  }

  function playChordMidis(midis, arpeggiated = false) {
    const c = ensureContext();
    const now = c.currentTime;
    const gap = arpeggiated ? 0.14 : 0.032;
    midis.forEach((m, i) => {
      playMidi(m, now + i * gap, arpeggiated ? 1.1 : 1.5, 0.22);
    });
  }

  function playScaleMidis(midis, stepSec = 0.24) {
    const c = ensureContext();
    const now = c.currentTime;
    midis.forEach((m, i) => {
      playMidi(m, now + i * stepSec, 0.55, 0.24);
    });
  }

  function playInterval(baseMidi, semitones, harmonic = false) {
    const c = ensureContext();
    const now = c.currentTime;
    playMidi(baseMidi, now, 1.1, 0.26);
    playMidi(baseMidi + semitones, now + (harmonic ? 0.02 : 0.48), 1.15, 0.26);
  }

  // Sustained Tonic Pedal Drone for Modal Ear Training (Lesson 18)
  let activeDrone = null;

  function stopDrone() {
    if (!activeDrone || !ctx) {
      activeDrone = null;
      return;
    }
    const { osc1, osc2, env } = activeDrone;
    const now = ctx.currentTime;
    try {
      env.gain.cancelScheduledValues(now);
      env.gain.setValueAtTime(Math.max(0.0001, env.gain.value), now);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc1.stop(now + 0.18);
      osc2.stop(now + 0.18);
    } catch {}
    activeDrone = null;
  }

  function playDroneNote(midi, duration = 6, gainAmt = 0.16) {
    stopDrone();
    const c = ensureContext();
    const t = c.currentTime;
    const freq = AUG.theory.midiToFreq(midi);
    const osc1 = c.createOscillator();
    const osc2 = c.createOscillator();
    const filter = c.createBiquadFilter();
    const env = c.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq * 2, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, t);

    const osc2Mix = c.createGain();
    osc2Mix.gain.value = 0.35;

    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gainAmt, t + 0.12);
    env.gain.setValueAtTime(gainAmt, t + Math.max(0.2, duration - 0.5));
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc1.connect(filter);
    osc2.connect(osc2Mix);
    osc2Mix.connect(filter);
    filter.connect(env);
    env.connect(masterGain);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + duration + 0.05);
    osc2.stop(t + duration + 0.05);

    const handle = { osc1, osc2, env };
    activeDrone = handle;
    osc1.onended = () => {
      if (activeDrone === handle) activeDrone = null;
    };
  }

  // Drum Synthesis (Kick, Snare, Hi-Hat, Click)
  function triggerKick(t, vel = 0.8) {
    const c = ensureContext();
    const osc = c.createOscillator();
    const env = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.13);
    env.gain.setValueAtTime(vel * 0.85, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    osc.connect(env);
    env.connect(masterGain);
    osc.start(t);
    osc.stop(t + 0.26);
  }

  function triggerSnare(t, vel = 0.5) {
    const c = ensureContext();
    const bufferSize = c.sampleRate * 0.14;
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = c.createBufferSource();
    noise.buffer = buffer;

    const hp = c.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1100, t);

    const env = c.createGain();
    env.gain.setValueAtTime(vel * 0.5, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.13);

    noise.connect(hp);
    hp.connect(env);
    env.connect(masterGain);
    noise.start(t);

    const body = c.createOscillator();
    const bodyEnv = c.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(185, t);
    body.frequency.exponentialRampToValueAtTime(95, t + 0.07);
    bodyEnv.gain.setValueAtTime(vel * 0.35, t);
    bodyEnv.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    body.connect(bodyEnv);
    bodyEnv.connect(masterGain);
    body.start(t);
    body.stop(t + 0.1);
  }

  function triggerHiHat(t, open = false, vel = 0.22) {
    const c = ensureContext();
    const dur = open ? 0.18 : 0.045;
    const bufferSize = Math.floor(c.sampleRate * dur);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = c.createBufferSource();
    noise.buffer = buffer;
    const hp = c.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6800, t);
    const env = c.createGain();
    env.gain.setValueAtTime(vel, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + dur);
    noise.connect(hp);
    hp.connect(env);
    env.connect(masterGain);
    noise.start(t);
  }

  function triggerClick(t, accent = false) {
    const c = ensureContext();
    const osc = c.createOscillator();
    const env = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 1320 : 880, t);
    env.gain.setValueAtTime(accent ? 0.42 : 0.24, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    osc.connect(env);
    env.connect(masterGain);
    osc.start(t);
    osc.stop(t + 0.045);
  }

  // 5 Mode Jam Tracks from Handbook Page 39 & Page 50
  function getJamSequence(trackId, keyName) {
    const rootPc = AUG.theory.noteToPc(keyName);
    const name = (offset, suffix) => AUG.theory.pcToNote(rootPc + offset, keyName) + suffix;
    const makeChord = (offset, ivs, suffix, modeName, modeRootOffset) => ({
      label: name(offset, suffix),
      modeLabel: AUG.theory.pcToNote(rootPc + modeRootOffset, keyName) + ' ' + modeName,
      rootPc: (rootPc + offset) % 12,
      midis: ivs.map(v => 48 + ((rootPc + offset) % 12) + v)
    });

    if (trackId === 'prog1') {
      const I = makeChord(0, [0, 4, 7, 12], ' Maj', 'Ionian', 0);
      const IV = makeChord(5, [0, 4, 7, 12], ' Maj', 'Lydian', 5);
      return [I, I, IV, IV];
    }
    if (trackId === 'prog2') {
      const I = makeChord(0, [0, 4, 7, 12], ' Maj', 'Ionian', 0);
      const V = makeChord(7, [0, 4, 7, 10], '7', 'Mixolydian', 7);
      return [I, I, V, V];
    }
    if (trackId === 'prog3') {
      const I = makeChord(0, [0, 4, 7, 12], ' Maj', 'Ionian', 0);
      const vi = makeChord(9, [0, 3, 7, 12], 'm', 'Aeolian', 9);
      return [I, I, vi, vi];
    }
    if (trackId === 'prog4') {
      const vi = makeChord(9, [0, 3, 7, 12], 'm', 'Aeolian', 9);
      const ii = makeChord(2, [0, 3, 7, 12], 'm', 'Dorian', 2);
      return [vi, vi, ii, ii];
    }
    if (trackId === 'prog5') {
      const I7 = makeChord(0, [0, 4, 7, 10], '7', 'Minor Pent / Blues', 0);
      const IV7 = makeChord(5, [0, 4, 7, 10], '7', 'Minor Pent / Blues', 0);
      const V7 = makeChord(7, [0, 4, 7, 10], '7', 'Minor Pent / Blues', 0);
      return [I7, IV7, I7, I7, IV7, IV7, I7, I7, V7, IV7, I7, V7];
    }
    return [];
  }

  function scheduleStep() {
    const c = ensureContext();
    const stepsPerBar = groove === 'waltz' ? 12 : (groove === 'shuffle' ? 12 : 16);
    const subPerBeat = (groove === 'waltz' || groove === 'shuffle') ? (groove === 'shuffle' ? 3 : 4) : 4;
    const stepDur = (60 / bpm) / subPerBeat;

    while (nextStepTime < c.currentTime + 0.14) {
      const s = stepIndex % stepsPerBar;
      const t = nextStepTime;

      // Drums
      if (groove === 'click') {
        if (s % 4 === 0) triggerClick(t, s === 0);
      } else if (groove === 'rock') {
        if (s % 2 === 0) triggerHiHat(t, s === 14, s % 4 === 0 ? 0.24 : 0.14);
        if (s === 0 || s === 8 || s === 10) triggerKick(t, 0.85);
        if (s === 4 || s === 12) triggerSnare(t, 0.55);
      } else if (groove === 'shuffle') {
        // 12/8 triplet feel: steps 0..11
        if (s % 3 === 0 || s % 3 === 2) triggerHiHat(t, false, s % 3 === 0 ? 0.24 : 0.14);
        if (s === 0 || s === 6) triggerKick(t, 0.82);
        if (s === 3 || s === 9) triggerSnare(t, 0.55);
      } else if (groove === 'funk') {
        triggerHiHat(t, s === 14, s % 4 === 0 ? 0.24 : 0.11);
        if (s === 0 || s === 6 || s === 10) triggerKick(t, 0.88);
        if (s === 4 || s === 12 || s === 15) triggerSnare(t, s === 15 ? 0.25 : 0.58);
      } else if (groove === 'waltz') {
        if (s === 0) triggerKick(t, 0.85);
        if (s === 4 || s === 8) triggerSnare(t, 0.35);
        if (s % 4 === 0) triggerHiHat(t, false, 0.2);
      }

      // Jam Track Chord accompaniment
      if (jamTrack !== 'off') {
        const seq = getJamSequence(jamTrack, jamKey);
        if (seq.length) {
          const chordObj = seq[barIndex % seq.length];
          if (s === 0) {
            // Bass root + chord pad
            playMidi(chordObj.midis[0] - 12, t, stepDur * stepsPerBar * 0.9, 0.22);
            chordObj.midis.forEach((m, idx) => playMidi(m, t + idx * 0.02, stepDur * stepsPerBar * 0.85, 0.12));
            const delayMs = Math.max(0, (t - c.currentTime) * 1000);
            setTimeout(() => {
              jamChordCallbacks.forEach(cb => cb(chordObj));
            }, delayMs);
          } else if (groove === 'shuffle' && (s === 2 || s === 6 || s === 8)) {
            // Blues 5th->6th shuffle pulse on beat/triplet
            const bassMidi = chordObj.midis[0] - 12;
            const fifth = bassMidi + 7;
            const sixth = bassMidi + 9;
            playMidi(s === 6 ? sixth : fifth, t, stepDur * 1.4, 0.14);
          }
        }
      }

      // Visual beat LED notification on each beat
      if (s % subPerBeat === 0) {
        const beatNum = Math.floor(s / subPerBeat) + 1;
        const delayMs = Math.max(0, (t - c.currentTime) * 1000);
        setTimeout(() => {
          beatCallbacks.forEach(cb => cb(beatNum, barIndex));
        }, delayMs);
      }

      nextStepTime += stepDur;
      stepIndex++;
      if (stepIndex % stepsPerBar === 0) {
        barIndex++;
      }
    }
  }

  function startTransport() {
    const c = ensureContext();
    if (isPlaying) return;
    isPlaying = true;
    stepIndex = 0;
    barIndex = 0;
    nextStepTime = c.currentTime + 0.05;
    timerId = setInterval(scheduleStep, 25);
  }

  function stopTransport() {
    isPlaying = false;
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    jamChordCallbacks.forEach(cb => cb(null));
  }

  function toggleTransport() {
    if (isPlaying) stopTransport();
    else startTransport();
    return isPlaying;
  }

  AUG.audio = {
    playMidi,
    playHarmonic,
    playChordMidis,
    playScaleMidis,
    playInterval,
    playDroneNote,
    stopDrone,
    setVolume,
    startTransport,
    stopTransport,
    toggleTransport,
    getState: () => ({ isPlaying, bpm, groove, jamTrack, jamKey }),
    setBpm: (val) => { bpm = Math.max(40, Math.min(220, Number(val) || 90)); },
    setGroove: (g) => { groove = g; },
    setJamTrack: (jt) => { jamTrack = jt; if (jt === 'off') jamChordCallbacks.forEach(cb => cb(null)); },
    setJamKey: (k) => { jamKey = k; },
    onBeat: (cb) => { beatCallbacks.push(cb); },
    onJamChord: (cb) => { jamChordCallbacks.push(cb); }
  };
})();
