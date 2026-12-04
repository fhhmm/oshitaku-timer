// 画面の常時点灯（Screen Wake Lock API）。非対応・失敗時は何もしない。

let sentinel: WakeLockSentinel | null = null;

export async function acquireWakeLock() {
  if (sentinel || !('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
  try {
    const s = await navigator.wakeLock.request('screen');
    sentinel = s;
    s.addEventListener('release', () => {
      if (sentinel === s) sentinel = null;
    });
  } catch {
    /* 省電力モードなどで拒否されても動作は続ける */
  }
}

/** 点灯を維持する。画面復帰・タップのたびに取り直す。戻り値で解除。 */
export function keepScreenOn(): () => void {
  const retry = () => void acquireWakeLock();
  retry();
  document.addEventListener('visibilitychange', retry);
  document.addEventListener('pointerup', retry);
  return () => {
    document.removeEventListener('visibilitychange', retry);
    document.removeEventListener('pointerup', retry);
    void sentinel?.release();
    sentinel = null;
  };
}
