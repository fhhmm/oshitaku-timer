import { EMOJIS, PALETTE } from '../lib/storage';
import { MAX_TASKS, MAX_TOTAL_MINUTES, totalMinutes, validateTasks, type Task } from '../lib/timeline';

type Props = { tasks: Task[]; onChange: (tasks: Task[]) => void; onStart: () => void };

const recolor = (tasks: Task[]) => tasks.map((t, i) => ({ ...t, color: PALETTE[i % PALETTE.length] }));
const newId = () => `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// 「−/＋」ボタン方式なので、制限を超える入力はそもそもできない
export function Settings({ tasks, onChange, onStart }: Props) {
  const total = totalMinutes(tasks);
  const canAdd = tasks.length < MAX_TASKS && total + 5 <= MAX_TOTAL_MINUTES;

  const update = (i: number, patch: Partial<Task>) =>
    onChange(recolor(tasks.map((t, j) => (j === i ? { ...t, ...patch } : t))));
  const move = (i: number, d: number) => {
    const a = [...tasks];
    [a[i], a[i + d]] = [a[i + d], a[i]];
    onChange(recolor(a));
  };
  const remove = (i: number) => onChange(recolor(tasks.filter((_, j) => j !== i)));
  const add = () =>
    onChange(recolor([...tasks, { id: newId(), name: 'あたらしい', emoji: EMOJIS[tasks.length % EMOJIS.length], minutes: 5, color: '' }]));

  return (
    <div className="settings">
      <div className="total">合計 {total} / {MAX_TOTAL_MINUTES} 分</div>
      <ul className="rows">
        {tasks.map((t, i) => (
          <li className="row" key={t.id} style={{ borderLeftColor: t.color }}>
            <select aria-label="アイコン" value={t.emoji} onChange={(e) => update(i, { emoji: e.target.value })}>
              {[...new Set([t.emoji, ...EMOJIS])].map((e) => <option key={e}>{e}</option>)}
            </select>
            <input aria-label="名前" value={t.name} maxLength={8} onChange={(e) => update(i, { name: e.target.value })} />
            <button aria-label="1分減らす" disabled={t.minutes <= 1} onClick={() => update(i, { minutes: t.minutes - 1 })}>−</button>
            <span className="min">{t.minutes}分</span>
            <button aria-label="1分増やす" disabled={total >= MAX_TOTAL_MINUTES} onClick={() => update(i, { minutes: t.minutes + 1 })}>＋</button>
            <button aria-label="上へ" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
            <button aria-label="下へ" disabled={i === tasks.length - 1} onClick={() => move(i, 1)}>↓</button>
            <button aria-label="削除" disabled={tasks.length <= 1} onClick={() => remove(i)}>×</button>
          </li>
        ))}
      </ul>
      <button className="add" disabled={!canAdd} onClick={add}>＋ ついか</button>
      <button className="big" disabled={validateTasks(tasks) !== null} onClick={onStart}>スタート</button>
    </div>
  );
}
