import "@/index.css";

import { CalendarDays, GripVertical } from "lucide-react";
import { useLayout, useToolInfo } from "skybridge/web";

type Block = { id?: string; title?: string; task?: string; day?: string; start?: string; end?: string };
type Output = { scheduled?: Block[]; existingEvents?: Block[]; workWindow?: string };

const demo: Required<Output> = {
  scheduled: [
    { title: "Memoir draft", day: "Mon", start: "18:00", end: "21:00" },
    { title: "Talk to 5 designers", day: "Tue", start: "07:00", end: "08:30" },
    { title: "Buy necklace", day: "Wed", start: "17:30", end: "18:30" },
  ],
  existingEvents: [
    { title: "Daily standup", day: "Mon", start: "09:30", end: "10:00" },
    { title: "1:1", day: "Tue", start: "14:00", end: "14:30" },
    { title: "Gym", day: "Wed", start: "18:00", end: "19:30" },
  ],
  workWindow: "Mon–Thu, 09:00–17:00; long weekend kept free",
};

const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
function DragHandle({ label = "Drag" }: { label?: string }) { return <span aria-label={label} className="inline-flex cursor-grab items-center justify-center rounded-md p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 active:cursor-grabbing dark:hover:bg-zinc-800 dark:hover:text-zinc-200"><GripVertical className="h-4 w-4" /></span>; }

function Pill({ block, type }: { block: Block; type: "work" | "existing" | "duckly" }) {
  const cls = {
    duckly: "group flex cursor-grab items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2 py-2 text-amber-950 transition hover:border-amber-300 hover:bg-amber-100 active:cursor-grabbing active:shadow-md dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100",
    work: "rounded-lg border border-zinc-200 bg-zinc-100 px-2 py-2 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400",
    existing: "rounded-lg border border-zinc-200 bg-white px-2 py-2 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300",
  }[type];
  return (
    <div draggable={type === "duckly"} className={cls}>
      {type === "duckly" && <DragHandle label={`Move ${block.title ?? block.task}`} />}
      <div>
        <span className="block text-[11px] font-semibold opacity-70">{block.start}–{block.end}</span>
        <span className="text-xs font-semibold">{block.title ?? block.task}</span>
      </div>
    </div>
  );
}

export default function ScheduleWeek() {
  const { theme } = useLayout();
  const toolInfo = useToolInfo<{ output: Output }>();
  const output = toolInfo.output ?? demo;
  const scheduled = output.scheduled ?? [];
  const existing = output.existingEvents ?? [];
  const work = days.slice(0, 4).map((day) => ({ title: "9–5 Work block", day, start: "09:00", end: "17:00" }));

  return (
    <main className={`${theme === "dark" ? "dark" : ""} mx-auto w-full max-w-5xl border border-zinc-200 bg-zinc-50 p-5 text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50`}>
      <header className="mb-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-amber-600 dark:text-amber-300">schedule-week</p>
        <h1 className="flex items-center gap-2 text-3xl font-semibold tracking-tight"><CalendarDays className="h-7 w-7" /> Schedule the honest week</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">{output.workWindow}</p>
      </header>
      <section className="grid gap-3 md:grid-cols-5">
        {days.map((day) => (
          <div key={day} className="min-h-72 rounded-2xl border border-zinc-200 bg-zinc-100/70 p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-zinc-600 dark:text-zinc-400">{day}</h2>
              <span className="rounded-full bg-white px-2 py-0.5 text-xs text-zinc-500 ring-1 ring-zinc-200 dark:bg-zinc-950 dark:ring-zinc-800">drop</span>
            </div>
            <div className="space-y-2 rounded-xl border border-dashed border-zinc-300 p-2 dark:border-zinc-700">
              {work.filter((b) => b.day === day).map((b) => <Pill key={`${day}-work`} block={b} type="work" />)}
              {existing.filter((b) => b.day === day).map((b) => <Pill key={`${b.title}-${b.start}`} block={b} type="existing" />)}
              {scheduled.filter((b) => b.day === day).map((b) => <Pill key={`${b.title}-${b.start}`} block={b} type="duckly" />)}
              {day === "Fri" && <div className="rounded-lg border border-dashed border-zinc-300 bg-white p-3 text-sm font-semibold text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950">Protected / long weekend</div>}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
