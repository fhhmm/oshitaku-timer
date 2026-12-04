import { describe, expect, it } from 'vitest';
import { PALETTE, parseRun, parseTasks } from './storage';

const raw = (minutes: number) => ({ id: 'x', name: 'n', emoji: '🍚', minutes });

describe('parseTasks', () => {
  it('accepts valid data and assigns colors by order', () => {
    expect(parseTasks([raw(15), raw(5)])?.map((t) => t.color)).toEqual([PALETTE[0], PALETTE[1]]);
  });
  it('rejects broken or out-of-limit data', () => {
    expect(parseTasks('x')).toBeNull();
    expect(parseTasks([])).toBeNull();
    expect(parseTasks([{ id: 1 }])).toBeNull();
    expect(parseTasks([raw(40), raw(30)])).toBeNull(); // 合計60分超
    expect(parseTasks([raw(1), raw(1), raw(1), raw(1), raw(1), raw(1)])).toBeNull(); // 6個
  });
});

describe('parseRun', () => {
  it('accepts a valid run', () => {
    expect(parseRun({ startedAt: 1, skippedAt: { 0: 5 }, notified: 2 })).toEqual({ startedAt: 1, skippedAt: { 0: 5 }, notified: 2 });
    expect(parseRun({ startedAt: 1, skippedAt: {} })?.notified).toBe(0); // 古い保存データ
  });
  it('rejects broken data', () => {
    expect(parseRun(null)).toBeNull();
    expect(parseRun({ startedAt: 'a', skippedAt: {} })).toBeNull();
    expect(parseRun({ startedAt: 1, skippedAt: { x: 2 } })).toBeNull();
  });
});
