// 時計盤の角度計算（12時方向を0度、時計回り）

const parts = (ms: number) => {
  const d = new Date(ms);
  return { h: d.getHours() % 12, m: d.getMinutes(), s: d.getSeconds() + d.getMilliseconds() / 1000 };
};

export const secondAngle = (ms: number) => parts(ms).s * 6;
export const minuteAngle = (ms: number) => {
  const { m, s } = parts(ms);
  return (m + s / 60) * 6;
};
export const hourAngle = (ms: number) => {
  const { h, m, s } = parts(ms);
  return (h + (m + s / 60) / 60) * 30;
};

export const polar = (cx: number, cy: number, r: number, deg: number) => {
  const t = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(t), cy + r * Math.sin(t)] as const;
};

/** 中心から伸びる扇形。spanDeg は 360 未満にクランプする。 */
export function sectorPath(cx: number, cy: number, r: number, startDeg: number, spanDeg: number) {
  const span = Math.min(spanDeg, 359.9);
  const [x0, y0] = polar(cx, cy, r, startDeg);
  const [x1, y1] = polar(cx, cy, r, startDeg + span);
  return `M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${span > 180 ? 1 : 0} 1 ${x1},${y1} Z`;
}
