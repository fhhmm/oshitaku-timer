// 時間ロジック（画面から独立した純関数）。時刻はすべて epoch ms。

export type Task = { id: string; name: string; emoji: string; minutes: number; color: string };

/** startedAt: 開始時刻 / skippedAt[i]: タスクiを「次へ」で打ち切った時刻 / notified: 終了の音を処理済みのタスク数 */
export type Run = { startedAt: number; skippedAt: Record<number, number>; notified: number };

export type Segment = { task: Task; start: number; end: number };

export const MAX_TOTAL_MINUTES = 60;
export const totalMinutes = (tasks: Task[]) => tasks.reduce((sum, t) => sum + t.minutes, 0);

/** 各タスクの実際の開始・終了時刻。「次へ」で打ち切ると以降が前倒しになる。 */
export function buildTimeline(tasks: Task[], run: Run): Segment[] {
  let cursor = run.startedAt;
  return tasks.map((task, i) => {
    const start = cursor;
    const end = run.skippedAt[i] ?? start + task.minutes * 60_000;
    cursor = end;
    return { task, start, end };
  });
}

/** 現在のタスクの添字。全タスク終了なら -1。 */
export function currentIndex(timeline: Segment[], now: number): number {
  return timeline.findIndex((s) => now < s.end);
}

export const MAX_TASKS = 5;

/** 問題なければ null、あれば理由を返す */
export function validateTasks(tasks: Task[]): string | null {
  if (tasks.length < 1) return 'タスクを1つ以上入れてください';
  if (tasks.length > MAX_TASKS) return `タスクは${MAX_TASKS}つまでです`;
  if (tasks.some((t) => !Number.isInteger(t.minutes) || t.minutes < 1 || t.minutes > MAX_TOTAL_MINUTES))
    return `時間は1〜${MAX_TOTAL_MINUTES}分です`;
  if (totalMinutes(tasks) > MAX_TOTAL_MINUTES) return `合計は${MAX_TOTAL_MINUTES}分までです`;
  return null;
}

/** 終了を過ぎてからこの時間内なら鳴らす（復元時など、大きく遅れた分は鳴らさない） */
export const NOTIFY_GRACE_MS = 10_000;

/** 新たに終わったタスクがあれば { ended: 終了済みの数, play: 音を鳴らすか }、なければ null */
export function pendingNotification(
  timeline: Segment[],
  run: Run,
  now: number,
): { ended: number; play: boolean } | null {
  const idx = currentIndex(timeline, now);
  const ended = idx === -1 ? timeline.length : idx;
  if (ended <= run.notified) return null;
  return { ended, play: now - timeline[ended - 1].end <= NOTIFY_GRACE_MS };
}
