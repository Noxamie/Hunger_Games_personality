import questions from "../../QUESTION_BANK.json";
import cast from "./cast.json";
import traits from "./traits.json";
export { questions, cast, traits };
export const rated = cast.filter((c) => c.confidence),
  modes = [24, 60, 100],
  groups = [0, 7, 13, 21, 28, 32];
export type Vector = (number | null)[];
export type Answers = Record<number, number[]>;
export const list = (n: number) =>
  questions.filter(
    (q) => q.id % 20 < (n === 24 ? (q.id >= 80 ? 4 : 5) : n / 5),
  );
export function compute(n: number, a: Answers, omit = -1) {
  let count = 0;
  const bins = traits.map(() => [] as number[]),
    max = traits.map(() => 0);
  for (const q of list(n)) {
    const answer = a[q.id];
    if (answer && q.id !== omit) count++;
    q.axes.forEach((axis, j) => {
      const i = Math.abs(axis) - 1;
      max[i]++;
      if (answer && q.id !== omit)
        bins[i].push(
          50 +
            Math.sign(axis) *
              (answer.length === 3 ? 1 - answer.indexOf(j) : answer[0] / 2) *
              50,
        );
    });
  }
  const v = bins.map((b) => (b.length ? mean(b) : null));
  const w = bins.map((b, i) =>
    b.length
      ? Math.sqrt(b.length / max[i]) * Math.min(1, Math.sqrt(b.length / 3))
      : 0,
  );
  return { bins, v, w, count, n };
}
export const mean = (b: number[]) => b.reduce((x, y) => x + y, 0) / b.length;
export type Profile = ReturnType<typeof compute>;
export function rank({ v, w }: Pick<Profile, "v" | "w">, power = 3) {
  return rated
    .map((c) => {
      let total = 0,
        sum = 0,
        dot = 0,
        left = 0,
        right = 0;
      c.v.forEach((x, i) => {
        if (x === null || v[i] === null) return;
        const d = Math.abs(x - 50),
          weight =
            (w[i] *
              (1 + d / 100) *
              Math.round(c.confidence * (0.65 + d / 120) * 100)) /
            100;
        dot += weight * (x - 50) * (v[i]! - 50);
        left += weight * (x - 50) ** 2;
        right += weight * (v[i]! - 50) ** 2;
        total += weight;
        sum += weight * Math.abs(x - v[i]!) ** Math.min(power, 2);
      });
      const dist = (sum / total) ** (1 / Math.min(power, 2));
      const angle =
        50 *
        (1 -
          (left && right
            ? Math.max(-1, Math.min(1, dot / Math.sqrt(left * right)))
            : 0));
      return {
        ...c,
        score: total
          ? 100 - (power === 3 ? 0.6 * dist + 0.4 * angle : dist)
          : 0,
      };
    })
    .sort((a, b) => b.score - a.score);
}
export function steady(n: number, a: Answers) {
  const id = rank(compute(n, a))[0].id,
    keys = Object.keys(a);
  return keys.length > 1
    ? (100 * keys.filter((k) => rank(compute(n, a, +k))[0].id === id).length) /
        keys.length
    : 0;
}
export function matches(v: Vector, c: Vector) {
  return v
    .map((x, i) => ({
      i,
      d: x === null || c[i] === null ? Infinity : Math.abs(x - c[i]!),
    }))
    .filter((x) => isFinite(x.d))
    .sort((a, b) => a.d - b.d);
}
export const archetypes = [
  "Стратег|Strategist",
  "Защитник|Protector",
  "Бунтарь|Rebel",
  "Дипломат|Diplomat",
  "Идеалист|Idealist",
  "Выживший|Survivor",
  "Наблюдатель|Observer",
  "Архитектор перемен|Architect of change",
  "Хранитель|Guardian",
  "Свободный дух|Free spirit",
  "Прагматик|Pragmatist",
  "Творец|Creator",
  "Лидер|Leader",
  "Искатель истины|Truth seeker",
];
const keys = [
  [1, 2, 7],
  [14, 18, 20],
  [10, 29, 32],
  [14, 23, 27],
  [15, 16, 18],
  [17, 30, 31],
  [1, 5, 23],
  [4, 7, 32],
  [25, 26, 31],
  [3, 6, 10],
  [17, 19, 21],
  [3, 4, 5],
  [8, 9, 11],
  [1, 15, 10],
];
export function arche(v: Vector) {
  return keys
    .map((k, i) => ({
      name: archetypes[i].split("|"),
      score: mean(k.map((j) => v[j - 1]).filter((x) => x !== null)),
    }))
    .filter((a) => isFinite(a.score))
    .sort((a, b) => b.score - a.score);
}
