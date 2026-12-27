// Gentle Web Audio chimes for positive feedback (not speech/Read-Aloud).

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  gainPeak = 0.08
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(
    gainPeak,
    ctx.currentTime + startOffset + 0.02
  );
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    ctx.currentTime + startOffset + duration
  );
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);
}

export function playCorrectChime(): void {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    playTone(ctx, 523.25, 0, 0.16, 0.07); // C5
    playTone(ctx, 659.25, 0.09, 0.22, 0.08); // E5
    window.setTimeout(() => ctx.close().catch(() => undefined), 500);
  } catch {
    // Ignore audio errors when autoplay is blocked.
  }
}

export function playCompleteFanfare(): void {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    playTone(ctx, 523.25, 0, 0.18, 0.07); // C5
    playTone(ctx, 659.25, 0.1, 0.18, 0.07); // E5
    playTone(ctx, 783.99, 0.2, 0.22, 0.08); // G5
    playTone(ctx, 1046.5, 0.32, 0.38, 0.08); // C6
    window.setTimeout(() => ctx.close().catch(() => undefined), 900);
  } catch {
    // Ignore audio errors.
  }
}
