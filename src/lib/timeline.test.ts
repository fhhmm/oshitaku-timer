import { describe, expect, it } from 'vitest';
import { buildTimeline, currentIndex, pendingNotification, type Run, type Task } from './timeline';

const MIN = 60_000;
const task = (id: string, minutes: number): Task => ({ id, name: id, emoji: '', minutes, color: '' });
const tasks = [task('a', 15), task('b', 5)];

describe('timeline', () => {
  it('chains tasks from the start time', () => {
    const tl = buildTimeline(tasks, { startedAt: 0, skippedAt: {}, notified: 0 });
    expect(tl.map((s) => [s.start / MIN, s.end / MIN])).toEqual([[0, 15], [15, 20]]);
  });

  it('moves later tasks forward when a task is skipped', () => {
    const tl = buildTimeline(tasks, { startedAt: 0, skippedAt: { 0: 10 * MIN }, notified: 0 });
    expect([tl[1].start, tl[1].end]).toEqual([10 * MIN, 15 * MIN]);
    expect(currentIndex(tl, 12 * MIN)).toBe(1);
    expect(currentIndex(tl, 15 * MIN)).toBe(-1);
  });
});

describe('pendingNotification', () => {
  const run = (notified: number, skippedAt: Record<number, number> = {}): Run => ({ startedAt: 0, skippedAt, notified });
  const check = (r: Run, now: number) => pendingNotification(buildTimeline(tasks, r), r, now);

  it('is null before any task ends', () => {
    expect(check(run(0), 14 * MIN)).toBeNull();
  });
  it('plays once when a task has just ended', () => {
    expect(check(run(0), 15 * MIN + 500)).toEqual({ ended: 1, play: true });
    expect(check(run(1), 15 * MIN + 500)).toBeNull();
  });
  it('advances without playing when it is far too late (e.g. after a restore)', () => {
    expect(check(run(0), 18 * MIN)).toEqual({ ended: 1, play: false });
  });
  it('counts the last task as ended when all are done', () => {
    expect(check(run(1), 20 * MIN + 100)).toEqual({ ended: 2, play: true });
  });
  it('treats a skipped task as ended', () => {
    expect(check(run(0, { 0: 10 * MIN }), 10 * MIN + 100)).toEqual({ ended: 1, play: true });
  });
});
