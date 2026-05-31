import "@/index.css";

import { ArrowRight, Clock3, GripVertical, TrendingUp } from "lucide-react";
import { useLayout, useToolInfo } from "skybridge/web";

type Estimate = { id?: string; task?: string; cluster?: string; guessedHours?: number; honestHours?: number; paceNote?: string };
type Output = { estimated?: Estimate[] };

const demo: Required<Output> = {
  estimated: [
    { task: "Memoir draft", cluster: "deep-creative", guessedHours: 1, honestHours: 3, paceNote: "deep creative work runs ~3x the guess" },
    { task: "Talk to 5 designers", cluster: "comms", guessedHours: 1, honestHours: 1.5, paceNote: "outreach drifts ~1.5x" },
    { task: "Buy necklace", cluster: "errand", guessedHours: 1, honestHours: 1, paceNote: "errands are accurate" },
  ],
};

function hours(n?: number) { return typeof n === "number" ? `${n}h` : "—"; }
function mult(e: Estimate) { return e.guessedHours && e.honestHours ? `${Number((e.honestHours / e.guessedHours).toFixed(1))}×` : "pace-tuned"; }
function DragHandle({ label = "Drag" }: { label?: string }) { return <span aria-label={label} className="inline-flex cursor-grab items-center justify-center rounded-md p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 active:cursor-grabbing dark:hover:bg-zinc-800 dark:hover:text-zinc-200"><GripVertical className="h-4 w-4" /></span>; }

export default function EstimateDurations() {
  const { theme } = useLayout();
  const toolInfo = useToolInfo<{ output: Output }>();
  const estimated = toolInfo.output?.estimated ?? demo.estimated;
  return (
    <main className={`${theme === "dark" ? "dark" : ""} mx-auto w-full max-w-4xl border border-zinc-200 bg-zinc-50 p-5 text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50`}>
      <header className="mb-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-amber-600 dark:text-amber-300">estimate-durations</p>
        <h1 className="text-3xl font-semibold tracking-tight">Honest duration estimates</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">Drag/reorder the estimates before they become calendar blocks.</p>
      </header>
      <ul className="space-y-2 rounded-2xl border border-dashed border-zinc-300 bg-zinc-100/70 p-3 dark:border-zinc-700 dark:bg-zinc-900/50">
        {estimated.map((e) => (
          <li key={e.id ?? e.task} draggable className="group flex cursor-grab items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3 transition hover:border-zinc-300 hover:bg-zinc-50 active:cursor-grabbing active:shadow-md dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900">
            <DragHandle label={`Reorder ${e.task}`} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-zinc-950 dark:text-zinc-50">{e.task}</p>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{e.paceNote}</p>
            </div>
            <div className="grid shrink-0 grid-cols-3 gap-2 text-center text-xs">
              <span className="rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"><Clock3 className="mx-auto mb-0.5 h-3.5 w-3.5" />Guess<br /><b>{hours(e.guessedHours)}</b></span>
              <span className="rounded-lg bg-amber-100 px-2 py-1.5 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-800"><TrendingUp className="mx-auto mb-0.5 h-3.5 w-3.5" />Pace<br /><b>{mult(e)}</b></span>
              <span className="rounded-lg bg-zinc-900 px-2 py-1.5 text-white dark:bg-zinc-100 dark:text-zinc-950">Honest<br /><b>{hours(e.honestHours)}</b></span>
            </div>
            <ArrowRight className="hidden h-4 w-4 text-zinc-300 sm:block" />
          </li>
        ))}
      </ul>
    </main>
  );
}
