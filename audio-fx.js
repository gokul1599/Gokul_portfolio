/**
 * GOKUL LABS — Procedural Web Audio SFX Engine
 * Zero audio files. 100% synthesized mathematical waveforms.
 * Non-intrusive, zero-bandwidth, respecting user mute preference.
 */
(function () {
  'use strict';

  let audioCtx = null;
  const STORAGE_KEY = 'gokul_audio_fx_state';
  function isStoredAudioEnabled() {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'enabled';
    } catch (_) {
      return false;
    }
  }
  function setStoredAudioState(enabled) {
    try {
      localStorage.setItem(STORAGE_KEY, enabled ? 'enabled' : 'muted');
    } catch (_) {}
  }
  // Default to muted for polite browser behavior
  let isMuted = !isStoredAudioEnabled();
  let lastHoverTime = 0;

  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playSound(type) {
    if (isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;

      switch (type) {
        case 'click': {
          // Tactile micro-click (12ms sine drop)
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(1200, now);
          osc.frequency.exponentialRampToValueAtTime(300, now + 0.012);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.015);
          break;
        }

        case 'hover': {
          // Quiet 8ms tick, throttled
          const t = Date.now();
          if (t - lastHoverTime < 60) return;
          lastHoverTime = t;

          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(1800, now);
          gain.gain.setValueAtTime(0.015, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.008);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.01);
          break;
        }

        case 'mode': {
          // Harmonic A-major chord (440Hz + 554Hz + 659Hz)
          const freqs = [440, 554.37, 659.25];
          freqs.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.02);
            gain.gain.setValueAtTime(0.04, now + idx * 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + idx * 0.02);
            osc.stop(now + 0.2);
          });
          break;
        }

        case 'terminalKey': {
          // Crisp mechanical key click (narrow noise click + 800Hz body)
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(750 + Math.random() * 120, now);
          gain.gain.setValueAtTime(0.03, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.009);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.011);
          break;
        }

        case 'terminalReturn': {
          // Ascending 2-tone execution confirm
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(580, now);
          osc.frequency.setValueAtTime(880, now + 0.04);
          gain.gain.setValueAtTime(0.05, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.1);
          break;
        }

        case 'terminalError': {
          // Low 2-tone error bump
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(220, now);
          osc.frequency.setValueAtTime(160, now + 0.05);
          gain.gain.setValueAtTime(0.04, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.14);
          break;
        }

        case 'gesture': {
          // Futuristic pitch sweep
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(320, now);
          osc.frequency.exponentialRampToValueAtTime(960, now + 0.12);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.16);
          break;
        }
      }
    } catch (_) {
      // Audio fails silently without crashing page
    }
  }

  function updateAudioUI() {
    const soundIcon = document.getElementById('sound-icon');
    const soundLabel = document.getElementById('sound-label');
    const soundBtn = document.getElementById('sound-toggle-btn');
    const mSoundIcon = document.getElementById('m-sound-icon');
    const mSoundText = document.getElementById('m-sound-text');

    if (soundIcon) soundIcon.textContent = isMuted ? '🔇' : '🔊';
    if (soundLabel) soundLabel.textContent = isMuted ? 'SOUND' : 'AUDIO: ON';
    if (soundBtn) {
      soundBtn.classList.toggle('audio-active', !isMuted);
      soundBtn.title = isMuted ? 'Enable Procedural Audio FX' : 'Mute Audio FX';
      soundBtn.setAttribute('aria-pressed', !isMuted ? 'true' : 'false');
    }
    if (mSoundIcon) mSoundIcon.textContent = isMuted ? '🔇' : '🔊';
    if (mSoundText) mSoundText.textContent = isMuted ? 'SOUND: MUTED' : 'SOUND: ACTIVE';
  }

  function toggleAudio() {
    isMuted = !isMuted;
    setStoredAudioState(!isMuted);
    if (!isMuted) {
      getAudioContext();
      playSound('click');
    }
    updateAudioUI();
    return !isMuted;
  }

  function initAudioListeners() {
    updateAudioUI();

    const soundBtn = document.getElementById('sound-toggle-btn');
    if (soundBtn) {
      soundBtn.addEventListener('click', (e) => {
        e.preventDefault();
        toggleAudio();
      });
    }

    const mSoundBtn = document.getElementById('m-btn-sound');
    if (mSoundBtn) {
      mSoundBtn.addEventListener('click', (e) => {
        e.preventDefault();
        toggleAudio();
      });
    }

    // Attach quiet tactile hover & click sounds to interactive elements
    document.addEventListener('pointerenter', (e) => {
      if (isMuted) return;
      const target = e.target;
      if (target && target.closest && target.closest('a, button, .mode-chip, .project-card, .cmd-option-item')) {
        playSound('hover');
      }
    }, true);

    document.addEventListener('click', (e) => {
      if (isMuted) return;
      const target = e.target;
      if (target && target.closest && target.closest('a, button, .mode-chip')) {
        playSound('click');
      }
    }, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAudioListeners);
  } else {
    initAudioListeners();
  }

  // Public API
  window.GokulAudio = {
    play: playSound,
    toggle: toggleAudio,
    mute: () => { isMuted = true; setStoredAudioState(false); updateAudioUI(); },
    unmute: () => { isMuted = false; setStoredAudioState(true); getAudioContext(); updateAudioUI(); },
    isMuted: () => isMuted
  };
})();
