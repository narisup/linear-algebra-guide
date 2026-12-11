export type Mat3 = [
  [number, number, number],
  [number, number, number],
  [number, number, number],
];

export function det3(m: Mat3): number {
  const [[a, b, c], [d, e, f], [g, h, i]] = m;
  return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
}
