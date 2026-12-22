import { traits, type Vector } from "./model";
import rules from "./rules.json";
export function insights(v: Vector, l: number) {
  return (rules as [number[], string[]][])
    .filter(([axes]) =>
      axes.every((k) => {
        const x = v[Math.abs(k) - 1];
        return x !== null && (x - 50) * Math.sign(k) >= 12;
      }),
    )
    .map(([axes, copy]) => ({
      title: axes.map((k) => traits[Math.abs(k) - 1][l]).join(" + "),
      body: copy[l],
    }));
}
export function readAxis(v: Vector, i: number, l: number) {
  const a = traits[i],
    x = v[i];
  if (x === null)
    return l ? "No observations yet." : "Для вывода пока нет наблюдений.";
  if (x < 38 || x > 62) return a[(x < 38 ? 2 : 4) + l];
  return l
    ? "Context may decide which response fits. " +
        a[3] +
        " Another possibility: " +
        a[5]
    : "Выбор может зависеть от обстоятельств. " +
        a[2] +
        " Возможен и другой отклик. " +
        a[4];
}
