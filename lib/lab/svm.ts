/**
 * A tiny, deterministic soft-margin SVM for the margin lab.
 *
 * It solves the usual dual problem with SMO (sequential minimal optimisation):
 * each step picks the pair of points that most violates the optimality rules
 * (the "maximal violating pair" used by LIBSVM) and solves for those two
 * multipliers exactly. No randomness, so the same points always give the same line.
 */

export type Label = 1 | -1;

export type SvmPoint = { x1: number; x2: number; y: Label };

export type Kernel = { kind: "linear" } | { kind: "rbf"; gamma: number };

export type SvmFit = {
  /** One multiplier per point. Non-zero means the point is a support vector. */
  alpha: number[];
  b: number;
  /** Weight vector, only for the linear kernel. */
  w: [number, number] | null;
  kernel: Kernel;
  points: SvmPoint[];
  C: number;
};

const ALPHA_EPS = 1e-6;

export function kernelValue(kernel: Kernel, a: [number, number], c: [number, number]): number {
  if (kernel.kind === "linear") return a[0] * c[0] + a[1] * c[1];
  const d0 = a[0] - c[0];
  const d1 = a[1] - c[1];
  return Math.exp(-kernel.gamma * (d0 * d0 + d1 * d1));
}

/** Fit a soft-margin SVM with penalty C. */
export function fitSvm(points: SvmPoint[], C: number, kernel: Kernel, maxIter = 5000, tol = 1e-5): SvmFit {
  const n = points.length;
  const xs = points.map((p) => [p.x1, p.x2] as [number, number]);
  const y = points.map((p) => p.y);
  const K: number[][] = xs.map((a) => xs.map((c) => kernelValue(kernel, a, c)));
  const alpha = new Array<number>(n).fill(0);
  // u[t] = Σ α_s y_s K(s,t) − y_t, i.e. the error before adding b.
  const u = y.map((yt) => -yt);

  const inUp = (t: number) => (y[t] === 1 && alpha[t] < C - ALPHA_EPS) || (y[t] === -1 && alpha[t] > ALPHA_EPS);
  const inLow = (t: number) => (y[t] === 1 && alpha[t] > ALPHA_EPS) || (y[t] === -1 && alpha[t] < C - ALPHA_EPS);

  for (let iter = 0; iter < maxIter; iter += 1) {
    let i = -1;
    let j = -1;
    for (let t = 0; t < n; t += 1) {
      if (inUp(t) && (i === -1 || u[t] < u[i])) i = t;
      if (inLow(t) && (j === -1 || u[t] > u[j])) j = t;
    }
    if (i === -1 || j === -1 || u[j] - u[i] < tol) break;

    const eta = Math.max(K[i][i] + K[j][j] - 2 * K[i][j], 1e-12);
    const ai = alpha[i];
    const aj = alpha[j];
    let lo: number;
    let hi: number;
    if (y[i] !== y[j]) {
      lo = Math.max(0, aj - ai);
      hi = Math.min(C, C + aj - ai);
    } else {
      lo = Math.max(0, ai + aj - C);
      hi = Math.min(C, ai + aj);
    }
    let ajNew = aj + (y[j] * (u[i] - u[j])) / eta;
    ajNew = Math.min(hi, Math.max(lo, ajNew));
    const aiNew = ai + y[i] * y[j] * (aj - ajNew);
    const di = aiNew - ai;
    const dj = ajNew - aj;
    if (Math.abs(di) < 1e-14 && Math.abs(dj) < 1e-14) break;
    alpha[i] = aiNew;
    alpha[j] = ajNew;
    for (let t = 0; t < n; t += 1) u[t] += di * y[i] * K[i][t] + dj * y[j] * K[j][t];
  }

  // b from the points sitting exactly on the margin (0 < α < C); otherwise the middle of the feasible range.
  let sum = 0;
  let count = 0;
  for (let t = 0; t < n; t += 1) {
    if (alpha[t] > ALPHA_EPS && alpha[t] < C - ALPHA_EPS) {
      sum += -u[t];
      count += 1;
    }
  }
  let b: number;
  if (count > 0) {
    b = sum / count;
  } else {
    let upMin = Infinity;
    let lowMax = -Infinity;
    for (let t = 0; t < n; t += 1) {
      if (inUp(t)) upMin = Math.min(upMin, u[t]);
      if (inLow(t)) lowMax = Math.max(lowMax, u[t]);
    }
    b = Number.isFinite(upMin) && Number.isFinite(lowMax) ? -(upMin + lowMax) / 2 : 0;
  }

  let w: [number, number] | null = null;
  if (kernel.kind === "linear") {
    w = [0, 0];
    for (let t = 0; t < n; t += 1) {
      w[0] += alpha[t] * y[t] * xs[t][0];
      w[1] += alpha[t] * y[t] * xs[t][1];
    }
  }

  return { alpha, b, w, kernel, points, C };
}

/** The score f(x). Positive means class +1, negative means class −1; |f| = 1 is the margin. */
export function decision(fit: SvmFit, x1: number, x2: number): number {
  if (fit.w) return fit.w[0] * x1 + fit.w[1] * x2 + fit.b;
  let s = fit.b;
  for (let t = 0; t < fit.points.length; t += 1) {
    const a = fit.alpha[t];
    if (a <= ALPHA_EPS) continue;
    const p = fit.points[t];
    s += a * p.y * kernelValue(fit.kernel, [p.x1, p.x2], [x1, x2]);
  }
  return s;
}

export function isSupportVector(fit: SvmFit, index: number): boolean {
  return fit.alpha[index] > Math.max(ALPHA_EPS, 1e-4 * fit.C);
}

/** Hinge loss max(0, 1 − y·f(x)). Zero when the point is on its side and outside the margin. */
export function hingeLoss(fit: SvmFit, index: number): number {
  const p = fit.points[index];
  return Math.max(0, 1 - p.y * decision(fit, p.x1, p.x2));
}

/**
 * Marching squares over a grid of values: line segments where the grid crosses `level`.
 * values[r][c] is sampled at (x0 + c·dx, y0 + r·dy).
 */
export function contourSegments(
  values: number[][],
  level: number,
  x0: number,
  y0: number,
  dx: number,
  dy: number,
): [number, number, number, number][] {
  const segments: [number, number, number, number][] = [];
  const rows = values.length - 1;
  const cols = values[0].length - 1;
  const lerp = (a: number, b: number) => (level - a) / (b - a);
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const v00 = values[r][c];
      const v01 = values[r][c + 1];
      const v10 = values[r + 1][c];
      const v11 = values[r + 1][c + 1];
      const hits: [number, number][] = [];
      const xa = x0 + c * dx;
      const ya = y0 + r * dy;
      // Walk the cell edges in order: bottom, right, top, left.
      if (v00 < level !== v01 < level) hits.push([xa + lerp(v00, v01) * dx, ya]);
      if (v01 < level !== v11 < level) hits.push([xa + dx, ya + lerp(v01, v11) * dy]);
      if (v10 < level !== v11 < level) hits.push([xa + lerp(v10, v11) * dx, ya + dy]);
      if (v00 < level !== v10 < level) hits.push([xa, ya + lerp(v00, v10) * dy]);
      if (hits.length >= 2) segments.push([hits[0][0], hits[0][1], hits[1][0], hits[1][1]]);
      if (hits.length === 4) segments.push([hits[2][0], hits[2][1], hits[3][0], hits[3][1]]);
    }
  }
  return segments;
}
