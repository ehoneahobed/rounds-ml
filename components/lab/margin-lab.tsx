"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { LabBack } from "@/components/lab/lab-back";
import {
  contourSegments,
  decision,
  fitSvm,
  hingeLoss,
  isSupportVector,
  type Kernel,
  type SvmFit,
  type SvmPoint,
} from "@/lib/lab/svm";

/** Ten teaching patients on two made-up, already-scaled measurements. +1 deteriorated, −1 stayed stable. */
const START_POINTS: SvmPoint[] = [
  { x1: 7, x2: 7.5, y: 1 },
  { x1: 8, x2: 6, y: 1 },
  { x1: 6.2, x2: 8.6, y: 1 },
  { x1: 8.6, x2: 8.4, y: 1 },
  { x1: 5.6, x2: 6.2, y: 1 },
  { x1: 2.5, x2: 3, y: -1 },
  { x1: 3.8, x2: 2, y: -1 },
  { x1: 2, x2: 5, y: -1 },
  { x1: 4, x2: 4.2, y: -1 },
  { x1: 6.4, x2: 4, y: -1 },
];

const DOMAIN = 10;
const MIN = 0.3;
const MAX = DOMAIN - 0.3;
const SIZE = 520;
const PAD = 40;
const INNER = SIZE - 2 * PAD;
const POS = "#e07a5f";
const NEG = "#6fb3d9";
const POS_RGB: [number, number, number] = [224, 122, 95];
const NEG_RGB: [number, number, number] = [111, 179, 217];
const GRID = 60;
const SHADE = 90;

const sx = (x: number) => PAD + (x / DOMAIN) * INNER;
const sy = (y: number) => SIZE - PAD - (y / DOMAIN) * INNER;
const clamp = (v: number) => Math.min(MAX, Math.max(MIN, v));
const round1 = (v: number) => Math.round(v * 10) / 10;
const fmt = (v: number, digits = 2) => (Math.abs(v) < 0.005 ? 0 : v).toFixed(digits);
const signed = (v: number, digits = 2) => (v < 0 ? `− ${fmt(-v, digits)}` : `+ ${fmt(v, digits)}`);

/**
 * Interactive soft-margin SVM: drag teaching points, move C, switch to an RBF kernel,
 * and read the score and hinge loss for any point.
 */
export function MarginLab() {
  const [points, setPoints] = useState<SvmPoint[]>(START_POINTS);
  const [logC, setLogC] = useState(0);
  const [kernelKind, setKernelKind] = useState<"linear" | "rbf">("linear");
  const [gamma, setGamma] = useState(0.3);
  const [selected, setSelected] = useState(4);

  const C = 10 ** logC;
  const kernel = useMemo<Kernel>(
    () => (kernelKind === "linear" ? { kind: "linear" } : { kind: "rbf", gamma }),
    [kernelKind, gamma],
  );
  const fit = useMemo(() => fitSvm(points, C, kernel), [points, C, kernel]);

  const supportCount = points.filter((_, i) => isSupportVector(fit, i)).length;
  const losses = points.map((_, i) => hingeLoss(fit, i));
  const totalLoss = losses.reduce((sum, v) => sum + v, 0);
  const payingCount = losses.filter((v) => v > 0.005).length;
  const width = fit.w ? 2 / Math.hypot(fit.w[0], fit.w[1]) : null;

  const movePoint = (index: number, x1: number, x2: number) => {
    setPoints((prev) => prev.map((p, i) => (i === index ? { ...p, x1: clamp(x1), x2: clamp(x2) } : p)));
  };

  return (
    <div className="ml-[calc(50%-50vw)] w-screen px-3 sm:px-4">
      <div className="mx-auto grid min-h-[calc(100vh-9.5rem)] max-w-[88rem] overflow-hidden border border-[#243140] bg-[#101820] lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex flex-col items-center justify-center gap-3 bg-[#101820] p-3 sm:p-4">
          <MarginPlot fit={fit} selected={selected} onSelect={setSelected} onMove={movePoint} losses={losses} />
          <Legend />
        </div>
        <aside className="flex max-h-[calc(100vh-9.5rem)] flex-col overflow-y-auto border-t border-[#243140] bg-[#f4f0e8] text-ink lg:border-t-0 lg:border-l">
          <div className="border-b border-line px-4 py-4">
            <LabBack />
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-gold">Margin lab</p>
            <h1 className="mt-1 font-serif text-2xl tracking-tight">The widest street</h1>
            <p className="mt-2 text-sm leading-relaxed">
              An SVM draws the line that leaves the widest empty street between the two groups. The dashed lines are the
              edges of the street. The ringed points are the <strong>support vectors</strong>: the only points that decide
              where the line goes. Drag any point (or focus it and use the arrow keys) and the model refits instantly.
            </p>
          </div>

          <div className="space-y-6 px-4 py-4">
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Kernel</h2>
              <div className="mt-2 grid grid-cols-2 border border-line" role="group" aria-label="Kernel">
                {(["linear", "rbf"] as const).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    aria-pressed={kernelKind === kind}
                    onClick={() => setKernelKind(kind)}
                    className={`px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-gold ${
                      kernelKind === kind ? "bg-navy text-[#f3efe6]" : "bg-transparent hover:bg-secondary/60"
                    }`}
                  >
                    {kind === "linear" ? "Linear" : "RBF (curved)"}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-sm leading-relaxed">
                {kernelKind === "linear"
                  ? "A straight boundary. The score is w·x + b, so you can read the weights directly."
                  : "The RBF kernel measures closeness to each support vector, so the boundary can bend. Gamma sets how far each point's influence reaches."}
              </p>
            </section>

            <section>
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Controls</h2>
              <Slider
                label="C (price of each mistake)"
                display={C < 1 ? C.toFixed(2) : C.toFixed(C < 10 ? 1 : 0)}
                min={-2}
                max={2}
                step={0.05}
                value={logC}
                onChange={setLogC}
              />
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Small C: mistakes are cheap, the street gets wide and more points sit inside it. Large C: mistakes are
                expensive, the street narrows to fit the points.
              </p>
              {kernelKind === "rbf" ? (
                <>
                  <Slider label="Gamma γ (reach)" display={gamma.toFixed(2)} min={0.02} max={3} step={0.02} value={gamma} onChange={setGamma} />
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Small gamma: each point reaches far, the boundary is smooth. Large gamma: each point only affects its
                    close neighbours, the boundary gets wiggly and can wrap single points (overfitting).
                  </p>
                </>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setPoints(START_POINTS);
                  setLogC(0);
                  setGamma(0.3);
                }}
                className="mt-3 border border-line px-3 py-1.5 text-sm hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-gold"
              >
                Reset points and sliders
              </button>
            </section>

            <section aria-live="polite">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Model</h2>
              {width !== null && fit.w ? (
                <>
                  <p className="mt-2 font-mono text-sm">
                    w = ({fmt(fit.w[0])}, {fmt(fit.w[1])}) · b = {fmt(fit.b)}
                  </p>
                  <p className="mt-1 font-mono text-sm">street width = 2 / ‖w‖ = {fmt(width)}</p>
                </>
              ) : (
                <p className="mt-2 font-mono text-sm">b = {fmt(fit.b)}</p>
              )}
              <p className="mt-1 font-mono text-sm">support vectors = {supportCount} of {points.length}</p>
              <p className="mt-1 font-mono text-sm">
                points paying hinge loss = {payingCount} · total = {fmt(totalLoss)}
              </p>
            </section>

            <PointReadout fit={fit} selected={selected} onSelect={setSelected} />

            <section>
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Try this</h2>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed">
                <li>Slide C all the way left, then all the way right. Watch the street width and the rings.</li>
                <li>Drag a point that is not ringed. The line does not move: only support vectors matter.</li>
                <li>Drag a blue square deep into the orange side. With large C the line bends over backwards; with small C it shrugs and pays the loss.</li>
                <li>Switch to RBF, then raise gamma until the boundary wraps around single points.</li>
              </ol>
            </section>
          </div>
        </aside>
      </div>
    </div>
  );
}

function PointReadout({ fit, selected, onSelect }: { fit: SvmFit; selected: number; onSelect: (index: number) => void }) {
  const p = fit.points[selected];
  const score = decision(fit, p.x1, p.x2);
  const marginScore = p.y * score;
  const loss = Math.max(0, 1 - marginScore);
  const support = isSupportVector(fit, selected);

  let status: string;
  if (marginScore >= 1 - 1e-3) {
    status = support
      ? "On the edge of the street, on its own side. It is a support vector holding the line in place, but pays no loss."
      : "Safely on its own side, outside the street. No loss, and moving it a little changes nothing.";
  } else if (marginScore > 0) {
    status = "Correct side, but inside the street. It pays some hinge loss.";
  } else {
    status = "On the wrong side of the line: misclassified. It pays more than 1 in hinge loss.";
  }

  return (
    <section aria-live="polite">
      <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Score for one point</h2>
      <label className="mt-2 block text-sm">
        <span>Chosen point</span>
        <select
          className="mt-1 block w-full border border-line bg-transparent px-2 py-1.5 text-sm"
          value={selected}
          onChange={(event) => onSelect(Number(event.target.value))}
        >
          {fit.points.map((pt, i) => (
            <option key={i} value={i}>
              Point {i + 1} · class {pt.y === 1 ? "+1 (orange)" : "−1 (blue)"}
            </option>
          ))}
        </select>
      </label>
      <p className="mt-3 font-mono text-sm">
        x = ({fmt(p.x1, 1)}, {fmt(p.x2, 1)}) · y = {p.y === 1 ? "+1" : "−1"}
      </p>
      {fit.w ? (
        <p className="mt-1 font-mono text-sm break-words">
          w·x + b = {fmt(fit.w[0])}×{fmt(p.x1, 1)} {signed(fit.w[1])}×{fmt(p.x2, 1)} {signed(fit.b)} = {fmt(score)}
        </p>
      ) : (
        <p className="mt-1 font-mono text-sm break-words">f(x) = Σ αᵢ yᵢ K(xᵢ, x) + b = {fmt(score)}</p>
      )}
      <p className="mt-1 font-mono text-sm">y · f(x) = {fmt(marginScore)}</p>
      <p className="mt-1 font-mono text-sm">hinge loss = max(0, 1 − y·f(x)) = {fmt(loss)}</p>
      <p className="mt-1 font-mono text-sm">α = {fmt(fit.alpha[selected], 3)} {support ? "(support vector)" : ""}</p>
      <p className="mt-2 text-sm leading-relaxed">{status}</p>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        The sign of the score is the prediction. The street edges are where the score is exactly +1 or −1.
      </p>
    </section>
  );
}

function MarginPlot({
  fit,
  selected,
  onSelect,
  onMove,
  losses,
}: {
  fit: SvmFit;
  selected: number;
  onSelect: (index: number) => void;
  onMove: (index: number, x1: number, x2: number) => void;
  losses: number[];
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dragging, setDragging] = useState<number | null>(null);

  const contours = useMemo(() => {
    const step = DOMAIN / GRID;
    const values: number[][] = [];
    for (let r = 0; r <= GRID; r += 1) {
      const row: number[] = [];
      for (let c = 0; c <= GRID; c += 1) row.push(decision(fit, c * step, r * step));
      values.push(row);
    }
    const toPath = (level: number) =>
      contourSegments(values, level, 0, 0, step, step)
        .map(([a, b, c, d]) => `M${sx(a).toFixed(1)} ${sy(b).toFixed(1)}L${sx(c).toFixed(1)} ${sy(d).toFixed(1)}`)
        .join("");
    return { boundary: toPath(0), plus: toPath(1), minus: toPath(-1) };
  }, [fit]);

  // In RBF mode, shade the decision region on a small canvas under the SVG: orange where f > 0,
  // blue where f < 0. The straight-line view stays unshaded so the margin lines carry the picture.
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (fit.kernel.kind !== "rbf") {
      ctx.clearRect(0, 0, SHADE, SHADE);
      return;
    }
    const image = ctx.createImageData(SHADE, SHADE);
    for (let r = 0; r < SHADE; r += 1) {
      for (let c = 0; c < SHADE; c += 1) {
        const x1 = ((c + 0.5) / SHADE) * DOMAIN;
        const x2 = (1 - (r + 0.5) / SHADE) * DOMAIN;
        const f = decision(fit, x1, x2);
        const rgb = f >= 0 ? POS_RGB : NEG_RGB;
        const strength = Math.min(Math.abs(f), 1.5) / 1.5;
        const k = (r * SHADE + c) * 4;
        image.data[k] = rgb[0];
        image.data[k + 1] = rgb[1];
        image.data[k + 2] = rgb[2];
        image.data[k + 3] = Math.round(255 * (0.1 + 0.28 * strength));
      }
    }
    ctx.putImageData(image, 0, 0);
  }, [fit]);

  const toData = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return null;
    const pt = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    return { x1: ((pt.x - PAD) / INNER) * DOMAIN, x2: ((SIZE - PAD - pt.y) / INNER) * DOMAIN };
  };

  const onPointerDown = (index: number) => (event: PointerEvent<SVGGElement>) => {
    event.preventDefault();
    svgRef.current?.setPointerCapture(event.pointerId);
    setDragging(index);
    onSelect(index);
  };

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (dragging === null) return;
    const data = toData(event.clientX, event.clientY);
    if (data) onMove(dragging, round1(data.x1), round1(data.x2));
  };

  const endDrag = (event: PointerEvent<SVGSVGElement>) => {
    if (dragging === null) return;
    svgRef.current?.releasePointerCapture(event.pointerId);
    setDragging(null);
  };

  const onKeyDown = (index: number) => (event: KeyboardEvent<SVGGElement>) => {
    const step = event.shiftKey ? 1 : 0.2;
    const p = fit.points[index];
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    onMove(index, round1(p.x1 + move[0]), round1(p.x2 + move[1]));
  };

  const ticks = [0, 2, 4, 6, 8, 10];
  const pct = (v: number) => `${(v / SIZE) * 100}%`;

  return (
    <div className="relative aspect-square w-full max-w-[min(100%,calc(100vh-13rem))] min-w-0">
      <canvas
        ref={canvasRef}
        width={SHADE}
        height={SHADE}
        aria-hidden="true"
        className="absolute"
        style={{ left: pct(PAD), top: pct(PAD), width: pct(INNER), height: pct(INNER) }}
      />
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="absolute inset-0 h-full w-full select-none"
        role="group"
        aria-label="Scatter plot of ten teaching points with the SVM boundary and margin"
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <defs>
          <clipPath id="margin-lab-clip">
            <rect x={PAD} y={PAD} width={INNER} height={INNER} />
          </clipPath>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={sx(t)} y1={PAD} x2={sx(t)} y2={SIZE - PAD} stroke="#243140" />
            <line x1={PAD} y1={sy(t)} x2={SIZE - PAD} y2={sy(t)} stroke="#243140" />
            <text x={sx(t)} y={SIZE - PAD + 16} fill="#8d97a3" fontSize={11} textAnchor="middle" fontFamily="ui-monospace, monospace">
              {t}
            </text>
            <text x={PAD - 8} y={sy(t) + 4} fill="#8d97a3" fontSize={11} textAnchor="end" fontFamily="ui-monospace, monospace">
              {t}
            </text>
          </g>
        ))}
        <text x={SIZE / 2} y={SIZE - 6} fill="#c8c1b4" fontSize={12} textAnchor="middle" fontFamily="ui-monospace, monospace">
          x₁
        </text>
        <text x={12} y={SIZE / 2} fill="#c8c1b4" fontSize={12} textAnchor="middle" fontFamily="ui-monospace, monospace">
          x₂
        </text>

        <g clipPath="url(#margin-lab-clip)" fill="none">
          <path d={contours.plus} stroke={POS} strokeWidth={1.75} strokeDasharray="7 6" />
          <path d={contours.minus} stroke={NEG} strokeWidth={1.75} strokeDasharray="7 6" />
          <path d={contours.boundary} stroke="#f3efe6" strokeWidth={2.75} strokeLinecap="round" />
        </g>

        {fit.points.map((p, i) => {
          const cx = sx(p.x1);
          const cy = sy(p.x2);
          const support = isSupportVector(fit, i);
          const loss = losses[i];
          const isSelected = i === selected;
          return (
            <g
              key={i}
              tabIndex={0}
              role="button"
              aria-label={`Point ${i + 1}, class ${p.y === 1 ? "plus 1" : "minus 1"}, at ${p.x1.toFixed(1)}, ${p.x2.toFixed(1)}${
                support ? ", support vector" : ""
              }${loss > 0.005 ? `, hinge loss ${loss.toFixed(2)}` : ""}. Arrow keys move it.`}
              onPointerDown={onPointerDown(i)}
              onFocus={() => onSelect(i)}
              onKeyDown={onKeyDown(i)}
              className="cursor-grab outline-none"
              style={{ touchAction: "none" }}
            >
              {/* A larger invisible target so the points are easy to grab on a phone. */}
              <circle cx={cx} cy={cy} r={20} fill="transparent" />
              {support ? <circle cx={cx} cy={cy} r={14} fill="none" stroke="#f3efe6" strokeWidth={2} /> : null}
              {isSelected ? (
                <circle cx={cx} cy={cy} r={19} fill="none" stroke="#e2b340" strokeWidth={2} strokeDasharray="4 3" />
              ) : null}
              {p.y === 1 ? (
                <circle cx={cx} cy={cy} r={7.5} fill={POS} stroke="#101820" strokeWidth={1.5} />
              ) : (
                <rect x={cx - 7} y={cy - 7} width={14} height={14} fill={NEG} stroke="#101820" strokeWidth={1.5} />
              )}
              {loss > 0.005 ? (
                <text
                  x={cx + 16}
                  y={cy - 12}
                  fill="#e2b340"
                  fontSize={11}
                  fontFamily="ui-monospace, monospace"
                  pointerEvents="none"
                >
                  loss {loss.toFixed(2)}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function Legend() {
  return (
    <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 font-mono text-[0.6875rem] text-[#c8c1b4]">
      <li className="flex items-center gap-1.5">
        <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: POS }} /> +1 deteriorated
      </li>
      <li className="flex items-center gap-1.5">
        <span className="inline-block h-2.5 w-2.5" style={{ background: NEG }} /> −1 stable
      </li>
      <li>━ boundary (score 0)</li>
      <li>┅ street edges (score ±1)</li>
      <li>◯ support vector</li>
      <li className="text-[#e2b340]">loss = hinge loss</li>
    </ul>
  );
}

function Slider({
  label,
  display,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  display: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="mt-3 block text-sm">
      <span className="flex justify-between gap-3">
        <span>{label}</span>
        <span className="font-mono text-xs">{display}</span>
      </span>
      <input
        className="mt-1 w-full"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={display}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}
