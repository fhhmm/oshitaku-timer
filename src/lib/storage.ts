import { validateTasks, type Run, type Task } from './timeline';

const SETTINGS_KEY = 'oshitaku:settings:v1';
const RUN_KEY = 'oshitaku:run:v1';

// 色覚多様性に配慮した5色（タスクの並び順で割り当てる）
export const PALETTE = ['#E69F00', '#56B4E9', '#009E73', '#CC79A7', '#F0E442'];
export const EMOJIS = ['🍚', '👕', '🪥', '🎒', '🚽', '🧦', '🥛', '👟', '🧴', '🍎', '📖', '🧸'];

export const DEFAULT_TASKS: Task[] = [
  { id: 'meal', name: 'ごはん', emoji: '🍚', minutes: 15, color: PALETTE[0] },
  { id: 'dress', name: 'きがえ', emoji: '👕', minutes: 5, color: PALETTE[1] },
  { id: 'teeth', name: 'はみがき', emoji: '🪥', minutes: 5, color: PALETTE[2] },
];

/** 保存データの検証。壊れていれば null（色は並び順から振り直す）。 */
export function parseTasks(v: unknown): Task[] | null {
  if (!Array.isArray(v)) return null;
  const tasks: Task[] = [];
  for (const [i, x] of v.entries()) {
    const o = x as Record<string, unknown> | null;
    if (!o || typeof o.id !== 'string' || typeof o.name !== 'string' || typeof o.emoji !== 'string' || typeof o.minutes !== 'number') return null;
    tasks.push({ id: o.id, name: o.name, emoji: o.emoji, minutes: o.minutes, color: PALETTE[i % PALETTE.length] });
  }
  return validateTasks(tasks) === null ? tasks : null;
}

export function parseRun(v: unknown): Run | null {
  const o = v as Record<string, unknown> | null;
  if (!o || typeof o.startedAt !== 'number' || !Number.isFinite(o.startedAt)) return null;
  if (!o.skippedAt || typeof o.skippedAt !== 'object') return null;
  const skippedAt: Record<number, number> = {};
  for (const [k, val] of Object.entries(o.skippedAt)) {
    if (!Number.isInteger(Number(k)) || typeof val !== 'number') return null;
    skippedAt[Number(k)] = val;
  }
  const notified = typeof o.notified === 'number' && o.notified >= 0 ? Math.floor(o.notified) : 0;
  return { startedAt: o.startedAt, skippedAt, notified };
}

// localStorage が使えない・壊れている場合も落とさない
const read = (key: string): unknown => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const loadTasks = (): Task[] => parseTasks((read(SETTINGS_KEY) as { tasks?: unknown } | null)?.tasks) ?? DEFAULT_TASKS;
export const loadRun = (): Run | null => parseRun(read(RUN_KEY));

export function saveTasks(tasks: Task[]) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ tasks }));
  } catch {
    /* 保存できなくても動作は続ける */
  }
}

export function saveRun(run: Run | null) {
  try {
    if (run) localStorage.setItem(RUN_KEY, JSON.stringify(run));
    else localStorage.removeItem(RUN_KEY);
  } catch {
    /* 同上 */
  }
}
