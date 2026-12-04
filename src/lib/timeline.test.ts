import { describe, expect, it } from 'vitest';
import { buildTimeline, currentIndex, type Task } from './timeline';

const MIN = 60_000;
const task = (id: string, minutes: number): Task => ({ id, name: id, emoji: '', minutes, color: '' });
const tasks = [task('a', 15), task('b', 5)];

describe('timeline', () => {
  it('chains tasks from the start time', () => {
    const tl = buildTimeline(tasks, { startedAt: 0, skippedAt: {} });
    expect(tl.map((s) => [s.start / MIN, s.end / MIN])).toEqual([[0, 15], [15, 20]]);
  });

  it('moves later tasks forward when a task is skipped', () => {
    const tl = buildTimeline(tasks, { startedAt: 0, skippedAt: { 0: 10 * MIN } });
    expect([tl[1].start, tl[1].end]).toEqual([10 * MIN, 15 * MIN]);
    expect(currentIndex(tl, 12 * MIN)).toBe(1);
    expect(currentIndex(tl, 15 * MIN)).toBe(-1);
  });
});
