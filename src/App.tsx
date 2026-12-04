import { useEffect, useState } from 'react';
import { Clock } from './components/Clock';
import { buildTimeline, currentIndex, type Run, type Task } from './lib/timeline';

// 仮のタスク（色は色覚多様性に配慮した配色）
const TASKS: Task[] = [
  { id: 'meal', name: 'ごはん', emoji: '🍚', minutes: 15, color: '#E69F00' },
  { id: 'dress', name: 'きがえ', emoji: '👕', minutes: 5, color: '#56B4E9' },
  { id: 'teeth', name: 'はみがき', emoji: '🪥', minutes: 5, color: '#009E73' },
];

function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    let id = 0;
    const tick = () => {
      setNow(Date.now());
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);
  return now;
}

export default function App() {
  const now = useNow();
  const [run, setRun] = useState<Run | null>(null);

  const segments = run ? buildTimeline(TASKS, run) : [];
  const idx = run ? currentIndex(segments, now) : -1;
  const current = idx >= 0 ? segments[idx].task : null;

  const start = () => setRun({ startedAt: Date.now(), skippedAt: {} });
  const next = () => setRun((r) => (r ? { ...r, skippedAt: { ...r.skippedAt, [idx]: Date.now() } } : r));

  return (
    <main className="app">
      <section className="clock">
        <Clock now={now} segments={segments} />
      </section>
      <section className="panel">
        <div className="digital">{new Date(now).toLocaleTimeString('ja-JP', { hour12: false })}</div>
        <div className="current">
          {current && (
            <>
              <span className="emoji">{current.emoji}</span>
              <span className="name">{current.name}</span>
            </>
          )}
        </div>
        <div className="buttons">
          {current ? (
            <>
              <button onClick={next}>つぎへ</button>
              <button className="ghost" onClick={() => setRun(null)}>ちゅうし</button>
            </>
          ) : (
            <button onClick={start}>スタート</button>
          )}
        </div>
      </section>
    </main>
  );
}
