import "@/index.css";

import { AlertTriangle, CheckCircle2, GripVertical, HelpCircle, Sparkles } from "lucide-react";
import { useLayout, useToolInfo } from "skybridge/web";

type ReviewTask = { id?: string; task?: string; priority?: string; goalPaths?: string[]; status?: string };
type ReviewOutput = { diagnosis?: string; completedLowerPriorityTasks?: ReviewTask[]; missedHighLeverageTasks?: ReviewTask[]; redGoalPaths?: string[]; coachingQuestion?: string };

const demo: Required<ReviewOutput> = {
  diagnosis: "Last week was work-heavy / low clarity. You completed 3/8, but the missed work carried the highest goal leverage.",
  completedLowerPriorityTasks: [
    { task: "Wrap up important work tasks", priority: "medium", status: "completed", goalPaths: ["q-job", "lt-savings"] },
    { task: "Meet 1-2 people", priority: "low", status: "completed", goalPaths: ["lt-social"] },
  ],
  missedHighLeverageTasks: [
    { task: "Memoir draft", priority: "high", status: "missed", goalPaths: ["q-portfolio", "lt-creative"] },
    { task: "Talk to 5 designers", priority: "high", status: "missed", goalPaths: ["q-freelance", "lt-passive"] },
  ],
  redGoalPaths: ["q-portfolio", "lt-creative", "q-freelance", "lt-passive"],
  coachingQuestion: "Which one high-leverage commitment are you willing to protect even if work gets heavy again?",
};

function DragHandle({ label = "Drag" }: { label?: string }) {
  return <span aria-label={label} className="inline-flex cursor-grab items-center justify-center rounded-md p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 active:cursor-grabbing dark:hover:bg-zinc-800 dark:hover:text-zinc-200"><GripVertical className="h-4 w-4" /></span>;
}

function TaskCard({ task, tone }: { task: ReviewTask; tone: "done" | "missed" }) {
  return (
    <li draggable className="group flex cursor-grab items-start gap-2 rounded-xl border border-zinc-200 bg-white p-3 text-sm transition hover:border-zinc-300 hover:bg-zinc-50 active:cursor-grabbing active:shadow-md dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900">
      <DragHandle label={`Move ${task.task}`} />
      <span className={tone === "done" ? "mt-0.5 text-emerald-600" : "mt-0.5 text-red-500"}>{tone === "done" ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}</span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-zinc-950 dark:text-zinc-50">{task.task}</p>
        <p className={tone === "done" ? "mt-1 text-xs text-zinc-500" : "mt-1 text-xs text-red-600 dark:text-red-300"}>{task.goalPaths?.join(" → ")}</p>
      </div>
    </li>
  );
}

export default function ReviewWeek() {
  const { theme } = useLayout();
  const toolInfo = useToolInfo<{ output: ReviewOutput }>();
  const output = toolInfo.output ?? demo;
  const completed = output.completedLowerPriorityTasks ?? [];
  const missed = output.missedHighLeverageTasks ?? [];
  const redPaths = output.redGoalPaths ?? [];

  return (
    <main className={`${theme === "dark" ? "dark" : ""} mx-auto w-full max-w-4xl overflow-hidden border border-zinc-200 bg-zinc-50 p-5 text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50`}>
      <header className="mb-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-amber-600 dark:text-amber-300">review-week</p>
        <h1 className="text-3xl font-semibold tracking-tight">What actually happened last week?</h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">{output.diagnosis}</p>
      </header>

      <section className="mb-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-zinc-100/70 p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
          <h2 className="mb-3 px-1 text-sm font-semibold uppercase tracking-[0.12em] text-zinc-600 dark:text-zinc-400">Completed <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-xs ring-1 ring-zinc-200 dark:bg-zinc-950 dark:ring-zinc-800">{completed.length}</span></h2>
          <ul className="space-y-2">{completed.map((task) => <TaskCard key={task.id ?? task.task} task={task} tone="done" />)}</ul>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-zinc-100/70 p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
          <h2 className="mb-3 px-1 text-sm font-semibold uppercase tracking-[0.12em] text-zinc-600 dark:text-zinc-400">Missed high-leverage <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-xs ring-1 ring-zinc-200 dark:bg-zinc-950 dark:ring-zinc-800">{missed.length}</span></h2>
          <ul className="space-y-2">{missed.map((task) => <TaskCard key={task.id ?? task.task} task={task} tone="missed" />)}</ul>
        </div>
      </section>

      <section className="mb-4 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mb-3 flex items-center gap-2 text-red-600 dark:text-red-300"><Sparkles className="h-4 w-4" /><h2 className="text-sm font-semibold uppercase tracking-[0.12em]">Draggable red goal paths</h2></div>
        <div className="flex flex-wrap gap-2 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-3 dark:border-zinc-700 dark:bg-zinc-900/60">
          {redPaths.map((path) => <span draggable key={path} className="inline-flex cursor-grab items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 active:cursor-grabbing active:shadow-md dark:border-red-400/25 dark:bg-zinc-950 dark:text-red-300 dark:hover:bg-red-950/20"><DragHandle label={`Move ${path}`} />{path}</span>)}
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mb-2 flex items-center gap-2 text-amber-600"><HelpCircle className="h-4 w-4" /><p className="text-xs font-semibold uppercase tracking-[0.14em]">Coach question</p></div>
        <p className="text-lg font-semibold leading-snug">{output.coachingQuestion}</p>
      </section>
    </main>
  );
}
