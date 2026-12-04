import { hourAngle, minuteAngle, polar, secondAngle, sectorPath } from '../lib/geometry';
import type { Segment } from '../lib/timeline';

const C = 200;
const R = 190;

type Props = { now: number; segments: Segment[] };

export function Clock({ now, segments }: Props) {
  return (
    <svg viewBox="0 0 400 400" role="img" aria-label="とけい">
      <circle cx={C} cy={C} r={R} className="face" />

      {segments.map((s) => {
        // 過ぎた部分は消え、これからの部分だけが残る（分針の盤面で表現）
        const from = Math.max(now, s.start);
        if (s.end <= from) return null;

        const startDeg = minuteAngle(from);
        let endDeg = minuteAngle(s.end);
        if (endDeg < startDeg) endDeg += 360;
        const span = endDeg - startDeg;
        if (span <= 0) return null;

        return <path key={s.task.id} d={sectorPath(C, C, R - 4, startDeg, span)} fill={s.task.color} />;
      })}

      {Array.from({ length: 60 }, (_, i) => {
        const long = i % 5 === 0;
        const [x0, y0] = polar(C, C, R - (long ? 22 : 12), i * 6);
        const [x1, y1] = polar(C, C, R - 4, i * 6);
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} className="tick" strokeWidth={long ? 4 : 1.5} />;
      })}

      {Array.from({ length: 12 }, (_, i) => {
        const [x, y] = polar(C, C, R - 48, (i + 1) * 30);
        return (
          <text key={i} x={x} y={y} className="numeral" textAnchor="middle" dominantBaseline="central">
            {i + 1}
          </text>
        );
      })}

      <g className="hand" transform={`rotate(${hourAngle(now)} ${C} ${C})`}>
        <line x1={C} y1={C + 14} x2={C} y2={C - 92} strokeWidth={12} />
      </g>
      <g className="hand" transform={`rotate(${minuteAngle(now)} ${C} ${C})`}>
        <line x1={C} y1={C + 18} x2={C} y2={C - 142} strokeWidth={8} />
      </g>
      <g className="hand" transform={`rotate(${secondAngle(now)} ${C} ${C})`}>
        <line x1={C} y1={C + 24} x2={C} y2={C - 160} strokeWidth={3} />
      </g>
      <circle cx={C} cy={C} r={9} className="hub" />
    </svg>
  );
}
