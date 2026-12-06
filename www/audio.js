
/* =================================
   BLOOM 2.0
   RELAXING AUDIO ENGINE
================================= */

"use strict";

(() => {

  let context = null;
  let effectsGain = null;
  let musicGain = null;

  let soundEnabled = true;
  let musicEnabled = true;

  let unlocked = false;
  let everUnlocked = false;
  let musicTimer = null;
  let musicStep = 0;

  const activeMusicNotes = new Set();

  /* VOLUME SETTINGS */

  const SOUND_VOLUME = 0.22;
  const MUSIC_VOLUME = 0.09;

  /* AUDIO CONTEXT */

  function createContext() {

    if (context && context.state !== "closed") return true;
    context = null;

    const AudioContext =
      window.AudioContext ||
      window.webkitAudioContext;

    if (!AudioContext) return false;

    try {

      context = new AudioContext();
      const created = context;
      context.addEventListener("statechange", () => {
        if (context !== created) return;
        unlocked = context.state === "running";
        if (unlocked && !document.hidden) { everUnlocked = true; startMusic(); }
        else stopMusic();
      });

      effectsGain = context.createGain();
      effectsGain.gain.value =
        soundEnabled ? SOUND_VOLUME : 0;

      musicGain = context.createGain();
      musicGain.gain.value =
        musicEnabled ? MUSIC_VOLUME : 0;

      effectsGain.connect(
        context.destination
      );

      musicGain.connect(
        context.destination
      );

      return true;

    } catch {
      return false;
    }
  }

  /* UNLOCK ON USER INTERACTION */

  async function unlock() {

    if (document.hidden || !createContext()) return;

    try {

      if (context.state !== "running") {
        const current = context;
        await current.resume();
        if (context !== current) return;
      }

      unlocked =
        context.state === "running";

      if (unlocked) everUnlocked = true;

      if (
        unlocked &&
        musicEnabled &&
        !document.hidden
      ) {
        startMusic();
      }

    } catch {}
  }

  /* SOFT TONE GENERATOR */

  function tone(
    frequency,
    duration = 0.15,
    volume = 0.3,
    type = "sine",
    delay = 0,
    channel = "effects"
  ) {

    if (
      !context ||
      !unlocked ||
      context.state !== "running"
    ) return;

    const start =
      context.currentTime + delay;

    const oscillator =
      context.createOscillator();

    const envelope =
      context.createGain();

    oscillator.type = type;

    oscillator.frequency.setValueAtTime(
      frequency,
      start
    );

    envelope.gain.setValueAtTime(
      0.0001,
      start
    );

    envelope.gain.exponentialRampToValueAtTime(
      Math.max(0.0001, volume),
      start + 0.012
    );

    envelope.gain.exponentialRampToValueAtTime(
      0.0001,
      start + duration
    );

    oscillator.connect(envelope);

    envelope.connect(
      channel === "music"
        ? musicGain
        : effectsGain
    );

    if (channel === "music") {
      activeMusicNotes.add(oscillator);
    }

    oscillator.start(start);

    oscillator.stop(
      start + duration + 0.02
    );

    oscillator.onended = () => {

      activeMusicNotes.delete(oscillator);

      oscillator.disconnect();

      envelope.disconnect();
    };
  }

  /* SOFT WOODEN CLICK */

  function woodenClick(
    frequency = 440,
    volume = 0.25
  ) {

    tone(
      frequency,
      0.075,
      volume,
      "triangle"
    );

    tone(
      frequency * 1.5,
      0.045,
      volume * 0.2,
      "sine"
    );
  }

  /* GAME SOUND EFFECTS */

  // Short filtered noise bursts, synthesized locally (no audio downloads).
  const lastCardSound = new Map();
  function cardRustle(name) {
    if (!context || context.state !== 'running' || !effectsGain) return;
    const now = context.currentTime;
    if (now - (lastCardSound.get(name) ?? -Infinity) < 0.075 && now >= lastCardSound.get(name)) return;
    lastCardSound.set(name, now);
    const [duration, frequency, volume] = ({
      'card-deal':[.105,2100,.23], 'card-fall':[.24,1250,.19],
      'card-flip':[.075,3200,.17], 'card-land':[.045,750,.19]
    })[name];
    const buffer=context.createBuffer(1,Math.ceil(context.sampleRate*duration),context.sampleRate);
    const samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    const source=context.createBufferSource(), filter=context.createBiquadFilter(), gain=context.createGain();
    source.buffer=buffer;filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=.65;
    gain.gain.setValueAtTime(.0001,now);
    gain.gain.linearRampToValueAtTime(volume,now+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    source.connect(filter);filter.connect(gain);gain.connect(effectsGain);
    source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
    source.start(now);
  }

  function play(name) {

    if (
      !soundEnabled ||
      !unlocked ||
      !context ||
      document.hidden
    ) return;

    switch (name) {
      case "card-deal":
      case "card-fall":
      case "card-flip":
      case "card-land":
        cardRustle(name);
        break;

      case "button":

        woodenClick(520, 0.16);

        break;

      case "pickup":

        tone(
          330,
          0.07,
          0.18,
          "sine"
        );

        break;

      case "swap":

        woodenClick(390, 0.28);

        break;

      case "correct":

        tone(
          523.25,
          0.18,
          0.25
        );

        tone(
          659.25,
          0.22,
          0.2,
          "sine",
          0.065
        );

        break;

      case "photo-complete":
        // Original bright major-key celebration, separate from ordinary joins.
        [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
          const delay = i * 0.095;
          tone(f, i === 3 ? 0.48 : 0.28, 0.42, "sine", delay);
          tone(f * 2, 0.19, 0.10, "triangle", delay);
        });
        tone(523.25, 0.48, 0.16, "triangle", 0.285);
        tone(1318.51, 0.31, 0.13, "sine", 0.39);
        tone(1567.98, 0.27, 0.09, "sine", 0.49);
        break;

      case "shuffle":

        [392, 440, 349, 523.25]
          .forEach((frequency, index) => {

            tone(
              frequency,
              0.12,
              0.17,
              "triangle",
              index * 0.075
            );

          });

        break;

      case "complete":

        [
          523.25,
          659.25,
          783.99,
          1046.5
        ].forEach((frequency, index) => {

          tone(
            frequency,
            0.85,
            0.28,
            "sine",
            index * 0.15
          );

          tone(
            frequency / 2,
            1.1,
            0.1,
            "triangle",
            index * 0.15
          );

        });

        break;

      default:

        woodenClick(440, 0.12);
    }
  }

  /* ORIGINAL AMBIENT MUSIC */

  const chords = [

    [130.81, 261.63, 329.63, 392.00],

    [110.00, 220.00, 261.63, 329.63],

    [87.31, 174.61, 220.00, 261.63],

    [98.00, 196.00, 246.94, 293.66]

  ];

  const pattern = [
    0, 1, 2, 3,
    2, 1, 3, 2
  ];

  function musicNote() {

    if (
      !musicEnabled ||
      !unlocked ||
      !context ||
      context.state !== "running" ||
      document.hidden
    ) return;

    const chordIndex =
      Math.floor(
        musicStep / pattern.length
      ) % chords.length;

    const noteIndex =
      pattern[musicStep % pattern.length];

    const frequency =
      chords[chordIndex][noteIndex];

    /* Warm plucked instrument */

    tone(
      frequency,
      1.8,
      0.26,
      "sine",
      0,
      "music"
    );

    tone(
      frequency * 2,
      0.65,
      0.045,
      "triangle",
      0,
      "music"
    );

    /* Gentle bass accompaniment */

    if (musicStep % 8 === 0) {

      tone(
        chords[chordIndex][0],
        3.5,
        0.15,
        "sine",
        0,
        "music"
      );

    }

    musicStep =
      (musicStep + 1) %
      (chords.length * pattern.length);
  }

  /* START MUSIC */

  function startMusic() {

    if (
      musicTimer !== null ||
      !musicEnabled ||
      !unlocked ||
      !context ||
      context.state !== "running" ||
      document.hidden
    ) return;

    musicNote();

    musicTimer = setInterval(
      musicNote,
      650
    );
  }

  /* STOP MUSIC */

  function stopMusic() {

    if (musicTimer !== null) {

      clearInterval(musicTimer);

      musicTimer = null;
    }

    activeMusicNotes.forEach(note => {

      try {
        note.stop();
      } catch {}

    });

    activeMusicNotes.clear();
  }

  /* APPLY PLAYER SETTINGS */

  function configure(settings = {}) {

    soundEnabled =
      settings.sound !== false;

    musicEnabled =
      settings.music !== false;

    if (context && effectsGain) {

      effectsGain.gain.setTargetAtTime(
        soundEnabled ? SOUND_VOLUME : 0,
        context.currentTime,
        0.05
      );

    }

    if (context && musicGain) {

      musicGain.gain.setTargetAtTime(
        musicEnabled ? MUSIC_VOLUME : 0,
        context.currentTime,
        0.1
      );

    }

    if (musicEnabled) {

      if (
        unlocked &&
        context &&
        context.state === "running"
      ) {
        startMusic();
      }

    } else {

      stopMusic();

    }
  }

  /* BACKGROUND PAUSE */

  let recoveryTimer = null;
  let needsGestureReset = false;
  function resetContext() {
    stopMusic();
    unlocked = false;
    const old = context;
    context = null; effectsGain = null; musicGain = null;
    if (old && old.state !== "closed") old.close().catch(() => {});
  }
  function pause() {
    clearTimeout(recoveryTimer);
    needsGestureReset = true;
    resetContext();
  }
  function recover() {
    if (document.hidden || !everUnlocked) return;
    unlock();
    clearTimeout(recoveryTimer);
    recoveryTimer = setTimeout(() => {
      if (document.hidden || context?.state === "running") return;
      needsGestureReset = true;
    }, 700);
  }
  function gesture() {
    if (document.hidden) return;
    if (needsGestureReset || context?.state === "interrupted" || context?.state === "closed") {
      needsGestureReset = false;
      clearTimeout(recoveryTimer);
      resetContext();
    }
    unlock();
  }
  window.addEventListener("focus", recover);
  for (const event of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) {
    document.addEventListener(event, gesture, {passive:true, capture:true});
  }

  /* RETURN TO GAME */

  document.addEventListener(
    "visibilitychange",
    () => {

      if (document.hidden) {

        pause();

      } else {

        recover();

      }

    }
  );

  window.addEventListener(
    "pagehide",
    pause
  );

  window.addEventListener(
    "pageshow",
    () => {

      recover();

    }
  );

  /* PUBLIC AUDIO API */

  window.BloomAudio = {

    unlock,
    recover,

    configure,

    play,

    pause

  };

})();
