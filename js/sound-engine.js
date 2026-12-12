(() => {
  "use strict";

  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  const toggleButton = document.getElementById("sound-toggle");
  const toggleLabel = document.getElementById("sound-toggle-label");
  const volumeInput = document.getElementById("sound-volume");
  const volumeOutput = document.getElementById("sound-volume-value");
  const volumeToggle = document.getElementById("sound-volume-toggle");
  const volumePanel = document.getElementById("sound-volume-panel");
  let context = null;
  let masterGain = null;
  let noiseBuffer = null;
  let beachGain = null;
  let underwaterGain = null;
  let volcanicGain = null;
  let depth = 0;
  let volume = volumeInput ? Number(volumeInput.value) / 100 : 0.34;
  let muted = false;
  let bubbleTimer = 0;
  let volcanicHissTimer = 0;
  let lastAmbientMix = null;

  function updateToggle() {
    if (!toggleButton) return;
    toggleButton.setAttribute("aria-pressed", String(muted));
    toggleButton.setAttribute("aria-label", muted ? "Unmute ocean audio" : "Mute ocean audio");
    if (toggleLabel) toggleLabel.textContent = muted ? "SOUND OFF" : "SOUND ON";
  }

  function setOutputGain() {
    if (!masterGain || !context) return;
    masterGain.gain.setTargetAtTime(muted ? 0 : volume, context.currentTime, 0.04);
  }

  function makeNoiseBuffer(audioContext) {
    const length = audioContext.sampleRate * 2;
    const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
    const channel = buffer.getChannelData(0);
    let last = 0;
    for (let index = 0; index < length; index += 1) {
      const white = Math.random() * 2 - 1;
      last = last * 0.985 + white * 0.015;
      channel[index] = white * 0.55 + last * 2.8;
    }
    return buffer;
  }

  function makeTone(frequency, duration, amplitude, type, endFrequency, delay) {
    if (!context || !masterGain) return;
    const start = context.currentTime + (delay || 0);
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type || "sine";
    oscillator.frequency.setValueAtTime(frequency, start);
    if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, amplitude), start + Math.min(0.035, duration / 3));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(masterGain);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
    oscillator.addEventListener("ended", () => {
      oscillator.disconnect();
      gain.disconnect();
    }, { once: true });
  }

  function makeNoiseBurst(duration, amplitude, filterType, frequency, endFrequency, delay) {
    if (!context || !noiseBuffer || !masterGain) return;
    const start = context.currentTime + (delay || 0);
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = noiseBuffer;
    filter.type = filterType || "bandpass";
    filter.frequency.setValueAtTime(frequency || 900, start);
    if (endFrequency) filter.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
    filter.Q.value = 0.8;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, amplitude), start + Math.min(0.025, duration / 3));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    source.start(start);
    source.stop(start + duration + 0.02);
    source.addEventListener("ended", () => {
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    }, { once: true });
  }

  function makeAmbient(audioContext) {
    const noise = audioContext.createBufferSource();
    const beachFilter = audioContext.createBiquadFilter();
    const beachModulation = audioContext.createOscillator();
    const modulationDepth = audioContext.createGain();
    beachGain = audioContext.createGain();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    beachFilter.type = "bandpass";
    beachFilter.frequency.value = 470;
    beachFilter.Q.value = 0.42;
    beachGain.gain.value = 0.0001;
    beachModulation.frequency.value = 0.085;
    modulationDepth.gain.value = 0.035;
    noise.connect(beachFilter);
    beachFilter.connect(beachGain);
    beachGain.connect(masterGain);
    beachModulation.connect(modulationDepth);
    modulationDepth.connect(beachGain.gain);
    noise.start();
    beachModulation.start();

    underwaterGain = audioContext.createGain();
    underwaterGain.gain.value = 0.0001;
    underwaterGain.connect(masterGain);
    const lowpass = audioContext.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 720;
    lowpass.connect(underwaterGain);
    [
      { frequency: 110, type: "sine", amplitude: 0.015 },
      { frequency: 164.81, type: "triangle", amplitude: 0.007 },
      { frequency: 55, type: "sine", amplitude: 0.022 }
    ].forEach((voice) => {
      const oscillator = audioContext.createOscillator();
      const voiceGain = audioContext.createGain();
      oscillator.type = voice.type;
      oscillator.frequency.value = voice.frequency;
      voiceGain.gain.value = voice.amplitude;
      oscillator.connect(voiceGain);
      voiceGain.connect(lowpass);
      oscillator.start();
    });

    volcanicGain = audioContext.createGain();
    volcanicGain.gain.value = 0.0001;
    volcanicGain.connect(masterGain);
    const volcanicTone = audioContext.createOscillator();
    const volcanicToneGain = audioContext.createGain();
    volcanicTone.type = "sine";
    volcanicTone.frequency.value = 38;
    volcanicToneGain.gain.value = 0.035;
    volcanicTone.connect(volcanicToneGain);
    volcanicToneGain.connect(volcanicGain);
    volcanicTone.start();
    const volcanicNoise = audioContext.createBufferSource();
    const volcanicFilter = audioContext.createBiquadFilter();
    const volcanicNoiseGain = audioContext.createGain();
    volcanicNoise.buffer = noiseBuffer;
    volcanicNoise.loop = true;
    volcanicFilter.type = "lowpass";
    volcanicFilter.frequency.value = 180;
    volcanicNoiseGain.gain.value = 0.025;
    volcanicNoise.connect(volcanicFilter);
    volcanicFilter.connect(volcanicNoiseGain);
    volcanicNoiseGain.connect(volcanicGain);
    volcanicNoise.start();

    updateAmbientDepth();
  }

  function updateAmbientDepth() {
    if (!context || !beachGain || !underwaterGain || !volcanicGain) return;
    const mix = Math.max(0, Math.min(1, (depth - 80) / 90));
    const now = context.currentTime;
    if (lastAmbientMix === null || Math.abs(mix - lastAmbientMix) >= 0.015) {
      lastAmbientMix = mix;
      beachGain.gain.setTargetAtTime(mix >= 1 ? 0.0001 : 0.16 * (1 - mix), now, 0.8);
      underwaterGain.gain.setTargetAtTime(mix <= 0 ? 0.0001 : 0.12 * mix, now, 0.8);
    }
    const volcanicMix = Math.max(0, Math.min(1, (depth - 4550) / 450));
    volcanicGain.gain.setTargetAtTime(volcanicMix ? 0.28 * volcanicMix : 0.0001, now, 1.4);
    if (depth >= 4700 && !volcanicHissTimer) scheduleVolcanicHiss();
    if (depth < 4700 && volcanicHissTimer) {
      window.clearTimeout(volcanicHissTimer);
      volcanicHissTimer = 0;
    }
  }

  function scheduleVolcanicHiss() {
    volcanicHissTimer = window.setTimeout(() => {
      volcanicHissTimer = 0;
      if (depth < 4700) return;
      if (!muted && context && context.state === "running") {
        makeNoiseBurst(0.75, 0.012, "lowpass", 1250, 360);
      }
      scheduleVolcanicHiss();
    }, 14000 + Math.random() * 11000);
  }

  function playBubble() {
    if (depth > 80 && !muted && context && context.state === "running") {
      const frequency = 380 + Math.random() * 480;
      makeTone(frequency, 0.18, 0.035, "sine", frequency * 1.12);
    }
    bubbleTimer = window.setTimeout(playBubble, 10500 + Math.random() * 9000);
  }

  function unlock() {
    if (!AudioContextConstructor) {
      if (toggleButton) {
        toggleButton.disabled = true;
        toggleButton.setAttribute("aria-label", "Web Audio is not supported in this browser");
      }
      return Promise.resolve(false);
    }
    if (!context) {
      context = new AudioContextConstructor();
      masterGain = context.createGain();
      masterGain.gain.value = muted ? 0 : volume;
      masterGain.connect(context.destination);
      noiseBuffer = makeNoiseBuffer(context);
      makeAmbient(context);
      bubbleTimer = window.setTimeout(playBubble, 9000);
    }
    return context.resume().then(() => true).catch((error) => {
      console.warn("Ocean audio could not start in this browser.", error);
      return false;
    });
  }

  function play(name, options) {
    if (!context) return;
    if (context.state !== "running") {
      context.resume().then(() => play(name, options)).catch((error) => {
        console.warn("Ocean sound effect could not resume.", error);
      });
      return;
    }
    const settings = options || {};
    if (name === "ui-hover") {
      makeTone(920, 0.075, 0.012, "sine", 1120);
    } else if (name === "ui-click") {
      makeTone(640, 0.09, 0.022, "sine", 430);
      makeNoiseBurst(0.075, 0.009, "bandpass", 1800, 900);
    } else if (name === "panel-open") {
      makeNoiseBurst(0.56, 0.055, "lowpass", 720, 180);
      makeTone(160, 0.42, 0.025, "sine", 80);
    } else if (name === "panel-close") {
      makeNoiseBurst(0.38, 0.04, "lowpass", 340, 90);
      makeTone(140, 0.32, 0.02, "sine", 220);
    } else if (name === "keypad") {
      makeTone(540, 0.085, 0.045, "square", 500);
    } else if (name === "error") {
      makeTone(190, 0.24, 0.07, "sawtooth", 82);
      makeNoiseBurst(0.2, 0.045, "bandpass", 780, 300);
    } else if (name === "strike") {
      makeNoiseBurst(0.62, 0.14, "bandpass", 1200, 260);
      makeTone(118, 0.5, 0.13, "triangle", 56, 0.035);
      makeTone(690, 0.16, 0.065, "square", 360, 0.12);
    } else if (name === "breach") {
      makeNoiseBurst(1.05, 0.24, "lowpass", 2100, 80);
      makeNoiseBurst(0.68, 0.15, "highpass", 3100, 520, 0.035);
      makeTone(82, 0.95, 0.19, "sawtooth", 29, 0.02);
      makeTone(310, 0.6, 0.12, "triangle", 48, 0.08);
    } else if (name === "bonk") {
      makeTone(205, 0.16, 0.045, "sine", 88);
      makeNoiseBurst(0.12, 0.022, "lowpass", 780, 230);
    } else if (name === "toggle" || name === "gate") {
      makeNoiseBurst(0.08, 0.025, "highpass", 2100, 800);
      makeTone(name === "gate" ? 280 : 360, 0.09, 0.025, "triangle", 190);
    } else if (name === "sonar") {
      makeTone(1200, 0.34, 0.12, "sine", 720);
      makeTone(960, 0.42, 0.035, "sine", 520, 0.12);
    } else if (name === "splash") {
      makeNoiseBurst(0.62, 0.22, "lowpass", 1900, 280);
      makeTone(170, 0.42, 0.12, "sine", 62, 0.05);
      makeTone(390, 0.25, 0.07, "sine", 180, 0.08);
    } else if (name === "chest" || name === "clam") {
      makeNoiseBurst(name === "clam" ? 0.19 : 0.34, 0.12, "bandpass", 340, 140);
      makeTone(112, 0.32, 0.1, "triangle", 76, 0.04);
      makeTone(690, 0.4, 0.075, "sine", 1380, 0.28);
      makeTone(1040, 0.55, 0.04, "sine", 1760, 0.42);
    } else if (name === "coin") {
      const ranks = ["Common", "Uncommon", "Rare", "Epic", "Mythic", "Legendary", "Raullion"];
      const rankIndex = Math.max(0, ranks.indexOf(settings.rank));
      const base = 760 + rankIndex * 115;
      const notes = settings.rank === "Legendary" || settings.rank === "Raullion"
        ? [1, 1.25, 1.5, 2, 2.5]
        : [1, 1.5, 2];
      notes.forEach((interval, index) => {
        makeTone(base * interval, 0.19 + index * 0.025, 0.065, "sine", base * interval * 1.015, index * 0.065);
      });
    } else if (name === "shark") {
      makeTone(74, 0.9, 0.23, "sawtooth", 32);
      makeNoiseBurst(0.78, 0.16, "lowpass", 450, 75, 0.04);
    } else if (name === "anchor") {
      makeNoiseBurst(0.62, 0.1, "bandpass", 820, 210, 0.02);
      makeTone(112, 0.58, 0.09, "sawtooth", 54, 0.04);
      [0, 0.13, 0.26, 0.39].forEach((delay) => {
        makeNoiseBurst(0.09, 0.03, "highpass", 1650, 620, delay);
      });
    } else if (name === "lock") {
      makeTone(240, 0.5, 0.18, "square", 72);
      makeNoiseBurst(0.55, 0.22, "highpass", 2400, 300, 0.12);
      makeTone(880, 0.3, 0.12, "triangle", 180, 0.2);
    } else if (name === "bubble") {
      makeTone(620, 0.1, 0.025, "sine", 870);
    } else if (name === "sub-start") {
      makeTone(78, 0.52, 0.09, "triangle", 112, 0.08);
      makeTone(168, 0.42, 0.035, "sine", 92, 0.14);
      makeNoiseBurst(0.28, 0.08, "lowpass", 620, 150, 0.05);
    } else if (name === "sub-engine") {
      makeTone(92, 0.22, 0.045, "triangle", 66);
      makeTone(184, 0.16, 0.018, "sine", 220, 0.025);
      makeNoiseBurst(0.12, 0.025, "lowpass", 430, 180);
    } else if (name === "sub-splash") {
      makeNoiseBurst(0.2, 0.05, "lowpass", 1250, 340);
      makeTone(310, 0.2, 0.025, "sine", 150, 0.025);
    } else if (name === "sub-stop") {
      makeTone(112, 0.34, 0.05, "sine", 48);
      makeNoiseBurst(0.2, 0.035, "lowpass", 520, 110, 0.04);
    }
  }

  function setMuted(value) {
    muted = Boolean(value);
    setOutputGain();
    updateToggle();
  }

  function setVolume(value) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return;
    volume = Math.max(0, Math.min(1, parsed / 100));
    setOutputGain();
  }

  toggleButton?.addEventListener("click", () => {
    setMuted(!muted);
  });
  volumeInput?.addEventListener("input", () => {
    setVolume(volumeInput.value);
    if (volumeOutput) volumeOutput.value = `${volumeInput.value}%`;
  });
  volumeToggle?.addEventListener("click", () => {
    const expanded = volumePanel.hidden;
    volumePanel.hidden = !expanded;
    volumeToggle.setAttribute("aria-expanded", String(expanded));
  });
  document.addEventListener("ocean:depth", (event) => {
    if (!Number.isFinite(event.detail?.depth)) return;
    depth = event.detail.depth;
    updateAmbientDepth();
  });

  const unlockEvents = ["pointerdown", "touchstart", "keydown", "scroll"];
  const unlockOnGesture = () => {
    unlockEvents.forEach((eventName) => window.removeEventListener(eventName, unlockOnGesture, true));
    unlock();
  };
  unlockEvents.forEach((eventName) => {
    window.addEventListener(eventName, unlockOnGesture, { once: true, capture: true, passive: true });
  });
  if (volumeInput && volumeOutput) volumeOutput.value = `${volumeInput.value}%`;
  updateToggle();

  window.OceanSoundEngine = Object.freeze({
    unlock,
    play,
    setMuted,
    setVolume,
    get muted() { return muted; },
    get volume() { return volume; }
  });
})();
