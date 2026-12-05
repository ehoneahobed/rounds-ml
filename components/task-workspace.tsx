"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BlockView } from "@/components/block-view";
import { CodeEditor } from "@/components/code-editor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Task } from "@/lib/content/types";
import { contentFor } from "@/lib/module-content";
import { useModule } from "@/lib/module-context";
import { moduleHref } from "@/lib/modules";
import { loadProgress, loadTaskCode, saveProgress, saveTaskCode, useClientReady, useStudyProgress } from "@/lib/progress";
import { PythonChecker, type GradeResult, type RuntimeStatus } from "@/lib/python-checker";

/**
 * Spec on the left, Python on the right.
 * Earlier saved drafts are prepended when checks run, so task 10 can call the tree you wrote.
 */
/** Remounts the editor, the checker, and the last run when the task changes. */
export function TaskWorkspace({ task }: { task: Task }) {
  return <TaskSession key={task.slug} task={task} />;
}

function TaskSession({ task }: { task: Task }) {
  const module = useModule();
  const content = contentFor(module);
  const ready = useClientReady();
  const progress = useStudyProgress();
  const [editorKey, setEditorKey] = useState(0);
  const [runtime, setRuntime] = useState<RuntimeStatus>("loading");
  const [runtimeDetail, setRuntimeDetail] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [view, setView] = useTaskView();
  const codeRef = useRef("");
  const editedRef = useRef(false);
  const checkerRef = useRef<PythonChecker | null>(null);
  const passed = progress.tasksPassed.includes(task.slug);
  const bootCode = ready ? (loadTaskCode(task.slug, module.taskCodePrefix) ?? task.starter) : null;
  const library = ready
    ? content.earlierTasks(task.slug).map((earlier) => ({
        title: earlier.title,
        file: earlier.file,
        saved: Boolean(loadTaskCode(earlier.slug, module.taskCodePrefix)?.trim()),
      }))
    : [];

  useEffect(() => {
    const checker = new PythonChecker((status, detail) => {
      setRuntime(status);
      setRuntimeDetail(detail ?? null);
    });
    checker.start(module.pyodidePackages);
    checkerRef.current = checker;
    return () => {
      checker.stop();
      checkerRef.current = null;
    };
  }, [task.slug, module.pyodidePackages]);

  function onChange(value: string) {
    editedRef.current = true;
    codeRef.current = value;
    saveTaskCode(task.slug, value, module.taskCodePrefix);
  }

  function currentCode(): string {
    if (editedRef.current) return codeRef.current;
    return loadTaskCode(task.slug, module.taskCodePrefix) ?? task.starter;
  }

  function reset() {
    if (!window.confirm("Replace this draft with the starter? Your current text for this task will be overwritten.")) return;
    editedRef.current = true;
    codeRef.current = task.starter;
    saveTaskCode(task.slug, task.starter, module.taskCodePrefix);
    setEditorKey((value) => value + 1);
  }

  async function run() {
    const checker = checkerRef.current;
    if (!checker || runtime !== "ready" || running) return;
    const studentCode = currentCode();
    if (studentCode.length > 80_000) {
      setRunError("That file is over 80,000 characters.");
      return;
    }
    setRunning(true);
    setRunError(null);
    setResult(null);
    try {
      const response = await fetch(`${module.graderTestsPath}/${task.testFile}`);
      if (!response.ok) throw new Error(`Could not load the checker for ${task.file}.`);
      const testCode = await response.text();
      const files = task.needsCohorts ? await loadCohorts(module.cohortFiles) : [];
      const prelude = content
        .earlierTasks(task.slug)
        .map((earlier) => loadTaskCode(earlier.slug, module.taskCodePrefix))
        .filter((draft): draft is string => Boolean(draft && draft.trim()))
        .join("\n\n");
      const graded = await checker.run(prelude ? `${prelude}\n\n${studentCode}` : studentCode, testCode, files, task.timeoutMs);
      setResult(graded);
      const cleared = graded.status === "ok" && graded.results.length > 0 && graded.results.every((item) => item.passed);
      const progressNow = loadProgress(module.storageKey);
      const already = progressNow.tasksPassed.includes(task.slug);
      if (cleared && !already) {
        saveProgress({ ...progressNow, tasksPassed: [...progressNow.tasksPassed, task.slug] }, module.storageKey);
      } else if (!cleared && already) {
        saveProgress({ ...progressNow, tasksPassed: progressNow.tasksPassed.filter((slug) => slug !== task.slug) }, module.storageKey);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "The checker failed.";
      if (message === "timeout") {
        setRunError(
          module.pyodidePackages.length > 0
            ? `Stopped after ${Math.round(task.timeoutMs / 1000)} seconds. An infinite loop, or a grid with far more combinations than the brief asks for, will do this. The Python runtime is reloading.`
            : `Stopped after ${Math.round(task.timeoutMs / 1000)} seconds. An infinite loop, or a scan that rebuilds label lists on every cut of the early-warning table, will do this. The Python runtime is reloading.`,
        );
        checker.start(module.pyodidePackages);
      } else if (message !== "The Python runtime was restarted.") {
        setRunError(message);
      }
    } finally {
      setRunning(false);
    }
  }

  const index = content.tasks.findIndex((item) => item.slug === task.slug);
  const previous = index > 0 ? content.tasks[index - 1] : undefined;
  const next = index >= 0 && index < content.tasks.length - 1 ? content.tasks[index + 1] : undefined;
  const passedCount = result?.results.filter((item) => item.passed).length ?? 0;

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
        Task {task.number} · {content.levelLabels[task.level]} · {task.points} pts · about {task.minutes} min
      </p>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <h1 className="font-serif text-4xl tracking-tight text-ink">{task.title}</h1>
        {passed ? <Badge variant="pass">Passed</Badge> : <Badge variant="outline">Not passed</Badge>}
      </div>
      <p className="mt-2 font-mono text-sm text-muted">{task.file}</p>
      {module.github ? (
        <p className="mt-2 text-sm text-muted">
          Drafts stay in this browser.{" "}
          <Link href={`${moduleHref(module, "/")}#github-repo`} className="font-semibold text-green hover:underline">
            Export or link a GitHub repo
          </Link>{" "}
          from the module home when you want a backup.
        </p>
      ) : null}
      <ViewSwitch view={view} onChange={setView} />
      <div
        className={`mt-6 grid min-w-0 grid-cols-1 gap-8 ${view === "both" ? "2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" : ""}`}
      >
        <section className={`min-w-0 ${view === "code" ? "hidden" : ""} ${view === "brief" ? "max-w-3xl" : ""}`} aria-label="Instructions">
          <BlockView blocks={task.blocks} />
          {task.needsCohorts ? <CohortPreview moduleId={module.id} /> : null}
          {library.length > 0 ? (
            <details className="mt-6 border border-line p-3 text-sm">
              <summary className="cursor-pointer font-semibold">Drafts prepended from earlier tasks</summary>
              <ul className="mt-3 space-y-1">
                {library.map((item) => (
                  <li key={item.file} className="flex justify-between gap-3 font-mono text-xs">
                    <span>{item.file}</span>
                    <span className={item.saved ? "text-green" : "text-muted"}>{item.saved ? "saved" : "no draft yet"}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-muted">This list is from when you opened the task. Checks read whatever is saved at the moment you run them.</p>
            </details>
          ) : null}
          {view === "brief" ? (
            <div className="mt-8">
              <Button type="button" onClick={() => setView("code")}>
                Open the code editor &rarr;
              </Button>
            </div>
          ) : null}
        </section>
        <section
          aria-label="Code"
          className={`min-w-0 ${view === "brief" ? "hidden" : ""} ${view === "both" ? "2xl:sticky 2xl:top-[8.5rem] 2xl:self-start" : ""}`}
        >
          <div className="min-w-0 max-w-full overflow-hidden border border-navy bg-navy">
            <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-3 py-2">
              <p className="mr-auto font-mono text-xs text-[#c8c1b4]">{runtimeLabel(runtime, runtimeDetail)}</p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="border-white/20 text-[#f3efe6] hover:bg-white/10"
                onClick={() => setView(view === "code" ? "both" : "code")}
                title={view === "code" ? "Show the instructions again" : "Give the editor the full width"}
              >
                {view === "code" ? "Show instructions" : "Expand editor"}
              </Button>
              <Button type="button" size="sm" variant="outline" className="border-white/20 text-[#f3efe6] hover:bg-white/10" onClick={reset}>
                Reset
              </Button>
              <Button type="button" size="sm" onClick={() => void run()} disabled={runtime !== "ready" || running}>
                {running ? "Running…" : "Run checks"}
              </Button>
            </div>
            {bootCode === null ? (
              <p className="p-4 font-mono text-sm text-[#c8c1b4]">Loading your draft…</p>
            ) : (
              <div className={editorHeight(view)}>
                <CodeEditor key={`${task.slug}-${editorKey}`} initialCode={bootCode} onChange={onChange} onRun={() => void run()} />
              </div>
            )}
          </div>
          <p className="mt-2 text-xs text-muted">
            Cmd or Ctrl + Enter runs the checks.{" "}
            {module.pyodidePackages.includes("scikit-learn")
              ? "The first load fetches Python with pandas and scikit-learn, about 45 MB, then stays cached in the browser."
              : "The first Python load is about 10 MB and then stays cached in the browser."}
          </p>
          <ResultPanel result={result} runError={runError} passedCount={passedCount} />
        </section>
      </div>
      <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">
        {previous ? (
          <Button variant="outline" asChild>
            <Link href={moduleHref(module, `/tasks/${previous.slug}`)}>Previous task</Link>
          </Button>
        ) : (
          <Button variant="outline" asChild>
            <Link href={moduleHref(module, "/")}>Back to the project</Link>
          </Button>
        )}
        {next ? (
          <Button asChild>
            <Link href={moduleHref(module, `/tasks/${next.slug}`)}>Next task</Link>
          </Button>
        ) : (
          <Button asChild>
            <Link href={moduleHref(module, "/note")}>Write the ward note</Link>
          </Button>
        )}
      </div>
    </div>
  );
}

type TaskView = "both" | "brief" | "code";

const VIEW_KEY = "rounds-task-view";
const VIEWS: { id: TaskView; label: string; hint: string }[] = [
  { id: "both", label: "Both", hint: "Instructions and code together: side by side on wide screens, stacked on smaller ones" },
  { id: "brief", label: "Instructions", hint: "Only the instructions, at full width" },
  { id: "code", label: "Code", hint: "Only the editor and the check results, at full width" },
];

/** The chosen layout, remembered in this browser for every task page. */
function useTaskView(): [TaskView, (view: TaskView) => void] {
  const [view, setViewState] = useState<TaskView>("both");
  useEffect(() => {
    const saved = window.localStorage.getItem(VIEW_KEY);
    // Reading a saved preference after hydration; the server always renders "both".
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved === "brief" || saved === "code") setViewState(saved);
  }, []);
  function setView(next: TaskView) {
    setViewState(next);
    window.localStorage.setItem(VIEW_KEY, next);
    window.scrollTo({ top: 0 });
  }
  return [view, setView];
}

function ViewSwitch({ view, onChange }: { view: TaskView; onChange: (view: TaskView) => void }) {
  return (
    <div className="no-print sticky top-[3.75rem] z-10 -mx-4 mt-6 flex flex-wrap items-center gap-3 border-b border-line bg-paper/95 px-4 py-2 backdrop-blur">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Show</span>
      <div role="group" aria-label="Choose what to show" className="inline-flex border border-line">
        {VIEWS.map((option) => (
          <button
            key={option.id}
            type="button"
            title={option.hint}
            aria-pressed={view === option.id}
            onClick={() => onChange(option.id)}
            className={`px-3 py-1.5 text-sm font-semibold ${
              view === option.id ? "bg-green text-white" : "bg-white/60 text-ink hover:bg-secondary/60"
            } border-l border-line first:border-l-0`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** The editor scrolls inside a fixed height, so long files never push the page around. */
function editorHeight(view: TaskView): string {
  if (view === "code") return "h-[calc(100dvh-13rem)] min-h-[28.75rem]";
  return "h-[28.75rem] 2xl:h-[calc(100dvh-16rem)] 2xl:min-h-[22rem]";
}

function runtimeLabel(status: RuntimeStatus, detail: string | null): string {
  if (status === "ready") return "Python ready";
  if (status === "error") return detail ?? "Python failed to start";
  return "Starting Python…";
}

function ResultPanel({
  result,
  runError,
  passedCount,
}: {
  result: GradeResult | null;
  runError: string | null;
  passedCount: number;
}) {
  if (!result && !runError) return null;
  return (
    <div className="mt-4 border border-line bg-[#241f1a] p-4 text-[#f3efe6]" aria-live="polite">
      {runError ? <p className="font-mono text-sm text-[#f0c2ba]">{runError}</p> : null}
      {result?.stdout ? <pre className="mb-3 overflow-x-auto font-mono text-xs text-[#d9d2c5]">{result.stdout}</pre> : null}
      {result?.error ? <pre className="mb-3 overflow-x-auto whitespace-pre-wrap font-mono text-xs text-[#f0c2ba]">{result.error}</pre> : null}
      {result && result.results.length > 0 ? (
        <>
          <p className="font-mono text-sm">
            {passedCount}/{result.results.length} checks passed
          </p>
          <ul className="mt-2 space-y-2">
            {result.results.map((item) => (
              <li key={item.name} className="font-mono text-xs leading-relaxed">
                <span className={item.passed ? "text-[#9ddec4]" : "text-[#f0c2ba]"}>{item.passed ? "PASS" : "FAIL"}</span> {item.name}
                {item.detail ? <span className="mt-0.5 block text-[#d9d2c5]">{item.detail}</span> : null}
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}

async function loadCohorts(files: { url: string; path: string }[]) {
  const loaded = await Promise.all(
    files.map(async (file) => {
      const response = await fetch(file.url);
      if (!response.ok) throw new Error(`Could not load ${file.url}`);
      return { path: file.path, contents: await response.text() };
    }),
  );
  return loaded;
}

function CohortPreview({ moduleId }: { moduleId: string }) {
  const [summary, setSummary] = useState<string>("Loading the cohort…");
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);
  const isLinreg = moduleId === "linear-regression";
  const isExport = moduleId === "scikit-learn";

  useEffect(() => {
    let cancelled = false;
    if (isExport) {
      fetch("/data/admissions.csv")
        .then((response) => {
          if (!response.ok) throw new Error("missing");
          return response.text();
        })
        .then((text) => {
          if (cancelled) return;
          const lines = text.trim().split("\n");
          const cols = lines[0]?.split(",") ?? [];
          const body = lines.slice(1);
          const labelIndex = cols.indexOf("deteriorated");
          const positive = body.filter((line) => line.split(",")[labelIndex] === "1").length;
          setSummary(
            `${body.length} admissions in export A, ${cols.length} columns, ${positive} deteriorated (${(positive / Math.max(body.length, 1)).toFixed(3)}). Export B is held out and checked with the same rules.`,
          );
          const shown = ["patient_id", "admission_time", "arrival_mode", "sex", "lactate", "wbc", "deteriorated"];
          setHeaders(shown);
          setRows(
            body.slice(0, 5).map((line) => {
              const cells = line.split(",");
              return shown.map((name) => {
                const cell = cells[cols.indexOf(name)] ?? "";
                return cell === "" ? "(blank)" : cell;
              });
            }),
          );
        })
        .catch(() => {
          if (!cancelled) setSummary("The export did not load. The checks still expect it at /data/admissions.csv.");
        });
    } else if (isLinreg) {
      fetch("/data/los_cohort_a.csv")
        .then((response) => {
          if (!response.ok) throw new Error("missing");
          return response.text();
        })
        .then((text) => {
          if (cancelled) return;
          const lines = text.trim().split("\n");
          const cols = lines[0]?.split(",") ?? [];
          const body = lines.slice(1);
          const losIndex = cols.indexOf("los_days");
          const mean =
            losIndex >= 0
              ? body.reduce((sum, line) => sum + Number(line.split(",")[losIndex]), 0) / Math.max(body.length, 1)
              : 0;
          setSummary(`${body.length} admissions in cohort A. Mean length of stay ${mean.toFixed(2)} days. Cohort B is held out and checked with the same rules.`);
          setHeaders(["patient", "site", "age", "lactate", "rr", "sbp", "los"]);
          setRows(
            body.slice(0, 5).map((line) => {
              const cells = line.split(",");
              const get = (name: string) => cells[cols.indexOf(name)] ?? "";
              return [get("patient_id"), get("hospital_id"), get("age"), get("lactate"), get("rr"), get("sbp"), get("los_days")];
            }),
          );
        })
        .catch(() => {
          if (!cancelled) setSummary("The cohort file did not load. The checks still expect it at /data/los_cohort_a.csv.");
        });
    } else {
      fetch("/data/cohort_a.json")
        .then((response) => {
          if (!response.ok) throw new Error("missing");
          return response.json() as Promise<Record<string, string | number>[]>;
        })
        .then((data) => {
          if (cancelled) return;
          const positive = data.filter((row) => row.deteriorated === 1).length;
          setSummary(`${data.length} admissions in cohort A. ${positive} deteriorated (${(positive / data.length).toFixed(3)}). Cohort B is held out and checked with the same rules.`);
          setHeaders(["patient", "site", "age", "lactate", "rr", "sbp", "y"]);
          setRows(
            data.slice(0, 5).map((row) => [
              String(row.patient_id),
              String(row.hospital_id),
              String(row.age),
              String(row.lactate),
              String(row.rr),
              String(row.sbp),
              String(row.deteriorated),
            ]),
          );
        })
        .catch(() => {
          if (!cancelled) setSummary("The cohort file did not load. The checks still expect it at /data/cohort_a.json.");
        });
    }
    return () => {
      cancelled = true;
    };
  }, [isLinreg, isExport]);

  return (
    <figure className="mt-6">
      <p className="text-sm text-muted">{summary}</p>
      {rows.length > 0 ? (
        <div className="mt-2 overflow-x-auto border border-line">
          <table className="w-full min-w-[30rem] text-left text-sm">
            <thead className="bg-secondary/70">
              <tr>
                {headers.map((header) => (
                  <th key={header} className="px-2 py-1.5 font-semibold">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[0]} className="border-t border-line font-mono text-xs">
                  {row.map((cell, cellIndex) => (
                    <td key={`${row[0]}-${cellIndex}`} className="px-2 py-1.5">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <figcaption className="mt-2 text-sm text-muted">
        {isExport
          ? "The first five rows exactly as the file has them. The end-of-stay columns (lactate_h30, icu_transfer, los_days, discharge_disposition, death_in_hospital) are in the file too, and stay out of X."
          : isLinreg
          ? "Five rows, not the whole file. Death, discharge disposition, and the hour-30 lactate are in the file and are not features."
          : "Five rows, not the whole file. Death, length of stay, and the hour-30 lactate are in the file and are not in this preview on purpose."}
      </figcaption>
    </figure>
  );
}
