import { useEffect, useState } from 'react';
import { Clock } from './components/Clock';
import { Settings } from './components/Settings';
import { playChime, unlockAudio } from './lib/sound';
import { loadRun, loadTasks, saveRun, saveTasks } from './lib/storage';
import { buildTimeline, currentIndex, pendingNotification, validateTasks, type Run, type Task } from './lib/timeline';
import { keepScreenOn } from './lib/wakelock';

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
  const clockSegments = (() => {
    let doneFirst = false;
    let prevEnd: number | null = null;

    return segments.map((s) => {
      const start = prevEnd !== null ? Math.max(s.start, prevEnd) : s.start;
      const from = Math.max(now, start);

      // すでに過ぎたセグメントはそのまま通す
      if (s.end <= from) {
        prevEnd = s.end;
        return { ...s, start };
      }

      // 最初の有効セグメントは終点を分単位で切り上げ
      if (!doneFirst) {
        doneFirst = true;
        const ceilEnd = Math.ceil(s.end / 60_000) * 60_000;
        prevEnd = ceilEnd;
        return { ...s, start, end: ceilEnd };
      }

      // 2つ目以降は直前の終点（分ぴったり）からタスクの分数ぶんそのまま伸ばす
      const alignedEnd = start + s.task.minutes * 60_000;
      prevEnd = alignedEnd;
      return { ...s, start, end: alignedEnd };
    });
  })();
  const idx = run ? currentIndex(segments, now) : -1;
  const current = idx >= 0 ? segments[idx].task : null;

  const start = () => {
    if (validateTasks(tasks) !== null) return;
    unlockAudio();
    changeRun({ startedAt: Date.now(), skippedAt: {}, notified: 0 });
  };
  const next = () => {
    if (run) changeRun({ ...run, skippedAt: { ...run.skippedAt, [idx]: Date.now() } });
  };

  // 画面は常時点灯させる
  useEffect(() => keepScreenOn(), []);

  // リロード後などでも、最初のタップで音を有効にする
  useEffect(() => {
    const events = ['pointerdown', 'pointerup'] as const;
    events.forEach((e) => window.addEventListener(e, unlockAudio));
    return () => events.forEach((e) => window.removeEventListener(e, unlockAudio));
  }, []);

  // タスクが終わったら1回だけ鳴らし、処理済みの数を保存する（再鳴動の防止）
  useEffect(() => {
    if (!run) return;
    const p = pendingNotification(segments, run, now);
    if (!p) return;
    changeRun({ ...run, notified: p.ended });
    if (p.play) playChime();
  });

  return (
    <main className="app">
      <section className="clock">
        <Clock now={now} segments={clockSegments} />
      </section>
      <section className="panel">
        <div className="digital">{new Date(now).toLocaleTimeString('ja-JP', { hour12: false })}</div>
        {run ? (
          <>
            <div className="current">
              {current && (
                <>
                  <span className="emoji">{current.emoji}</span>
                  <span
                    className="name"
                    style={{
                      background: `linear-gradient(transparent 75%, ${current.color} 30%, ${current.color} 92%, transparent 92%)`,
                      padding: '0 4px',
                      borderRadius: '2px',
                    }}
                  >
                    {current.name}
                  </span>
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
