import { useCallback } from "react";

/*
 * Small interface sounds, made with the Web Audio API (no sound files to load).
 * play("toggle-theme") gives a soft two-note blip. Unknown names are ignored.
 * The audio context starts on the first call, which is always a click, so browsers allow it.
 */
let audio = null;

const SOUNDS = {
  "toggle-theme": [
    { freq: 660, at: 0, length: 0.07 },
    { freq: 990, at: 0.06, length: 0.09 },
  ],
};

function tone(ctx, { freq, at, length }) {
  const start = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.06, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

export function useSound() {
  return useCallback((name) => {
    const notes = SOUNDS[name];
    if (!notes) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = audio || new Ctx();
      if (audio.state === "suspended") audio.resume();
      notes.forEach((n) => tone(audio, n));
    } catch (e) {
      // Sound is a nicety; never let it break the click
    }
  }, []);
}
