import { useEffect, useState } from 'react';
import { Clock } from './components/Clock';
import { Settings } from './components/Settings';
import { loadRun, loadTasks, saveRun, saveTasks } from './lib/storage';
import { buildTimeline, currentIndex, validateTasks, type Run, type Task } from './lib/timeline';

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
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  // 実行中だった状態はリロード後も復元する（終了済みなら設定画面から）
  const [run, setRun] = useState<Run | null>(() => {
    const r = loadRun();
    return r && currentIndex(buildTimeline(loadTasks(), r), Date.now()) >= 0 ? r : null;
  });

  const changeTasks = (t: Task[]) => {
    setTasks(t);
    saveTasks(t);
  };
  const changeRun = (r: Run | null) => {
    setRun(r);
    saveRun(r);
  };

  const segments = run ? buildTimeline(tasks, run) : [];
  const idx = run ? currentIndex(segments, now) : -1;
  const current = idx >= 0 ? segments[idx].task : null;

  const start = () => {
    if (validateTasks(tasks) === null) changeRun({ startedAt: Date.now(), skippedAt: {} });
  };
  const next = () => {
    if (run) changeRun({ ...run, skippedAt: { ...run.skippedAt, [idx]: Date.now() } });
  };

  return (
    <main className="app">
      <section className="clock">
        <Clock now={now} segments={segments} />
      </section>
      <section className="panel">
        <div className="digital">{new Date(now).toLocaleTimeString('ja-JP', { hour12: false })}</div>
        {run ? (
          <>
            <div className="current">
              {current && (
                <>
                  <span className="emoji">{current.emoji}</span>
                  <span className="name">{current.name}</span>
                </>
              )}
            </div>
            {current && (
              <div className="buttons">
                <button className="big" onClick={next}>つぎへ</button>
                <button className="big ghost" onClick={() => changeRun(null)}>ちゅうし</button>
              </div>
            )}
            <button className="gear" aria-label="設定" onClick={() => changeRun(null)}>⚙</button>
          </>
        ) : (
          <Settings tasks={tasks} onChange={changeTasks} onStart={start} />
        )}
      </section>
    </main>
  );
}
