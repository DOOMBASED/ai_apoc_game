const VOLUME = 0.15; // Sets the loudness from 0 to 1.

let keySoundOn = false;
let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

export function setKeySound(on: boolean): void {
  keySoundOn = on;
}

function wake(): void {
  if (!keySoundOn) return;
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
}

window.addEventListener("click", () => wake());
window.addEventListener("keydown", () => wake());

export function playKey(): void {
  if (!keySoundOn) return;
  wake();
  if (!audioCtx || audioCtx.state !== "running") return;

  if (!noiseBuffer) {
    const sampleRate = audioCtx.sampleRate;
    const length = sampleRate * 2;
    noiseBuffer = audioCtx.createBuffer(1, length, sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }

  const now = audioCtx.currentTime;

  // Click: white noise through bandpass filter
  const clickDuration = 0.015;
  const clickFreq = 2500 + Math.random() * 1500;
  const clickSource = audioCtx.createBufferSource();
  clickSource.buffer = noiseBuffer;

  const clickFilter = audioCtx.createBiquadFilter();
  clickFilter.type = "bandpass";
  clickFilter.frequency.value = clickFreq;
  clickFilter.Q.value = 1;

  const clickGain = audioCtx.createGain();
  clickGain.gain.setValueAtTime(VOLUME, now);
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + clickDuration);

  clickSource.connect(clickFilter);
  clickFilter.connect(clickGain);
  clickGain.connect(audioCtx.destination);

  clickSource.start(now);
  clickSource.stop(now + clickDuration);

  // Thock: triangle oscillator
  const thockDuration = 0.04;
  const thockFreq = 140 + Math.random() * 50;
  const thockOsc = audioCtx.createOscillator();
  thockOsc.type = "triangle";
  thockOsc.frequency.value = thockFreq;

  const thockGain = audioCtx.createGain();
  thockGain.gain.setValueAtTime(VOLUME * 0.6, now);
  thockGain.gain.exponentialRampToValueAtTime(0.001, now + thockDuration);

  thockOsc.connect(thockGain);
  thockGain.connect(audioCtx.destination);

  thockOsc.start(now);
  thockOsc.stop(now + thockDuration);
}