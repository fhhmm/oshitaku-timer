// タスク終了の音（Web Audioで生成。音声ファイルは持たない）

export const BEEP_COUNT = 3; // 規定回数。到達したら自動で止まる
const BEEP_SEC = 0.25;
const GAP_SEC = 0.25;
const FREQ = 880;

let ctx: AudioContext | null = null;

/** ユーザー操作の中で呼ぶ（Androidの自動再生制限への対応）。何度呼んでもよい。 */
export function unlockAudio() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

export function playChime() {
  if (!ctx) return;
  void ctx.resume();
  const t0 = ctx.currentTime + 0.05;
  for (let i = 0; i < BEEP_COUNT; i++) {
    const t = t0 + i * (BEEP_SEC + GAP_SEC);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = FREQ;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.4, t + 0.02);
    gain.gain.linearRampToValueAtTime(0, t + BEEP_SEC);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + BEEP_SEC + 0.05);
  }
}
