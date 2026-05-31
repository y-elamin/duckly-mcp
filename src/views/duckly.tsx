import "@/index.css";

import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Goal,
  GripVertical,
  ParkingCircle,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useLayout, useToolInfo } from "skybridge/web";

type GoalValue = string | { id?: string; label?: string; title?: string; name?: string };

type CalendarBlock = {
  title?: string;
  day?: string;
  start?: string;
  end?: string;
};

type PlanItem = {
  id?: string;
  task?: string;
  title?: string;
  label?: string;
  project?: string;
  quarterly?: GoalValue | GoalValue[];
  quarterlyGoal?: GoalValue | GoalValue[];
  quarterlyGoals?: GoalValue[];
  longTerm?: GoalValue | GoalValue[];
  longTermGoal?: GoalValue | GoalValue[];
  longTermGoals?: GoalValue[];
  goals?: GoalValue[];
  rationale?: string;
  reason?: string;
  guessedHours?: number;
  guessHours?: number;
  honestHours?: number;
  durationHours?: number;
  paceNote?: string;
  block?: CalendarBlock;
  proposedBlock?: CalendarBlock;
  calendarBlock?: CalendarBlock;
  day?: string;
  start?: string;
  end?: string;
};

type DucklyOutput = {
  summary?: string | { text?: string; namedCount?: number; keptCount?: number; duckedCount?: number };
  kept?: PlanItem[];
  ducked?: PlanItem[];
  existingEvents?: CalendarBlock[];
};

type ToolShape = {
  input: { brainDump?: string } & Record<string, unknown>;
  output: DucklyOutput;
  responseMetadata: Record<string, unknown>;
};

const demoBrainDump =
  "ok this week I've got the memoir draft, gotta see designers about the plugin, Sevde's necklace, wrap work before the long weekend, the tree thing, the Reliq photo parsing…";

const demoOutput: Required<DucklyOutput> = {
  summary: "🦆 quack — you named 8 things. Three fit a real week.",
  kept: [
    {
      task: "Write memoir first draft",
      project: "Memoir-to-unemployment first draft",
      quarterlyGoals: ["Rebuild portfolio to feel wow again", "Document design POV on Instagram"],
      longTermGoals: ["Teach / educate", "Be creatively active"],
      rationale: "Deep creative work is the highest-signal portfolio story this week.",
      guessedHours: 1,
      honestHours: 3,
      paceNote: "Deep creative work runs ~3× your first guess.",
      proposedBlock: { title: "Memoir draft", day: "Mon", start: "18:00", end: "21:00" },
    },
    {
      task: "Talk to 5 designers about the plugin",
      project: "Plugin: get feedback from 5 designers",
      quarterlyGoals: ["Rebuild portfolio to feel wow again", "3 freelance/contract gigs + side-income seeds"],
      longTermGoals: ["Be creatively active", "Facilitate passive income sources"],
      rationale: "Fast market feedback protects you from polishing in private.",
      guessedHours: 2,
      honestHours: 3,
      paceNote: "Outreach drifts ~1.5× once follow-ups are included.",
      proposedBlock: { title: "Designer outreach", day: "Tue", start: "07:00", end: "08:30" },
    },
    {
      task: "Buy necklace for Sevde",
      project: "Intentional partner week",
      quarterlyGoals: ["1 intentional date/week with Sevde"],
      longTermGoals: ["Be a great partner"],
      rationale: "Small, warm, concrete — and it actually fits.",
      guessedHours: 1,
      honestHours: 1,
      paceNote: "Errands are usually accurate for you.",
      proposedBlock: { title: "Necklace errand", day: "Thu", start: "17:30", end: "18:30" },
    },
  ],
  ducked: [
    { task: "Build the tree thing + auth", project: "Family-tree app", reason: "Feature work would crowd out the deadline work." },
    { task: "Improve Reliq photo parsing", project: "Reliq photo parsing", reason: "Useful, but not the sharpest goal ladder this week." },
    { task: "Add Prayed streak system", project: "Prayed reminders", reason: "Needs a proper feature block, not a squeezed evening." },
    { task: "Meet 1-2 people", project: "Social circle", reason: "Nice-to-have after the big three land." },
    { task: "Wrap extra work tasks", project: "Work maintenance", reason: "Keep only the truly urgent work before long weekend." },
  ],
  existingEvents: [
    { title: "Daily standup", day: "Mon", start: "09:30", end: "10:00" },
    { title: "Daily standup", day: "Tue", start: "09:30", end: "10:00" },
    { title: "1:1 with manager", day: "Tue", start: "14:00", end: "14:30" },
    { title: "Team sync", day: "Wed", start: "11:00", end: "12:00" },
    { title: "Gym", day: "Wed", start: "18:00", end: "19:30" },
  ],
};

const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const founderSlots = [
  { day: "Mon", start: "18:00", end: "21:00" },
  { day: "Tue", start: "07:00", end: "08:30" },
  { day: "Thu", start: "17:30", end: "18:30" },
  { day: "Wed", start: "07:00", end: "09:00" },
  { day: "Thu", start: "19:00", end: "21:00" },
];

function asArray<T>(value: T | T[] | undefined): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function goalLabel(goal: GoalValue): string {
  return typeof goal === "string" ? goal : goal.label ?? goal.title ?? goal.name ?? goal.id ?? "Goal";
}

function itemTitle(item: PlanItem): string {
  return item.task ?? item.title ?? item.label ?? "Untitled task";
}

function itemKey(item: PlanItem): string {
  return item.id ?? itemTitle(item);
}

function itemQuarterly(item: PlanItem): string[] {
  return asArray(item.quarterlyGoals ?? item.quarterlyGoal ?? item.quarterly).map(goalLabel);
}

function itemLongTerm(item: PlanItem): string[] {
  return asArray(item.longTermGoals ?? item.longTermGoal ?? item.longTerm ?? item.goals).map(goalLabel);
}

function hours(value: number | undefined): string {
  if (value == null) return "—";
  return `${value % 1 === 0 ? value.toFixed(0) : value.toFixed(1)}h`;
}

function multiplier(item: PlanItem): string {
  const guessed = item.guessedHours ?? item.guessHours;
  const honest = item.honestHours ?? item.durationHours;
  if (!guessed || !honest) return "pace-tuned";
  const value = honest / guessed;
  return `${value % 1 === 0 ? value.toFixed(0) : value.toFixed(1)}×`;
}

function proposedBlock(item: PlanItem, index: number): CalendarBlock | undefined {
  const block = item.proposedBlock ?? item.calendarBlock ?? item.block;
  const slot = founderSlots[index % founderSlots.length];
  const title = block?.title ?? itemTitle(item);
  return { title, ...slot };
}

function summaryText(output: DucklyOutput): string {
  if (typeof output.summary === "string") return output.summary;
  if (output.summary?.text) return output.summary.text;
  const named = output.summary?.namedCount ?? (output.kept?.length ?? 0) + (output.ducked?.length ?? 0);
  const kept = output.summary?.keptCount ?? output.kept?.length ?? 0;
  return `🦆 quack — you named ${named} things. ${kept === 3 ? "Three" : kept} fit a real week.`;
}

function DragHandle({ label = "Drag" }: { label?: string }) {
  return (
    <span
      aria-label={label}
      className="inline-flex cursor-grab touch-none items-center justify-center rounded-md p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 active:cursor-grabbing active:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
    >
      <GripVertical className="h-4 w-4" />
    </span>
  );
}

function LastWeekReview() {
  return (
    <section className="mb-5 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-amber-600 dark:text-amber-300">review-week</p>
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">What actually happened last week?</h2>
        <div className="mt-4 space-y-2 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-3 dark:border-zinc-700 dark:bg-zinc-900/70">
          {["Memoir draft slipped", "Plugin outreach not started", "Necklace still open"].map((task, index) => (
            <div key={task} draggable className="group flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-800 transition hover:border-zinc-300 hover:bg-zinc-50 active:shadow-md dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900">
              <DragHandle label={`Move last-week card ${index + 1}`} />
              <span>{task}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mb-3 flex items-center gap-2 text-red-600 dark:text-red-300">
          <AlertTriangle className="h-5 w-5" />
          <h3 className="text-xl font-semibold tracking-tight">Duckly diagnosis</h3>
        </div>
        <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          Last week had the same pattern: eight intentions, three finishes. The risky part is not laziness — it is planning founder work inside a 9–5-shaped week.
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <MetricPill label="Planned" value="8" tone="red" />
          <MetricPill label="Finished" value="3" tone="amber" />
          <MetricPill label="At risk" value="5" tone="red" />
        </div>
      </div>
    </section>
  );
}

function MetricPill({ label, value, tone }: { label: string; value: string; tone: "red" | "amber" }) {
  return (
    <div className={tone === "red" ? "rounded-2xl bg-red-100 p-3 text-red-900 dark:bg-red-900/30 dark:text-red-100" : "rounded-2xl bg-amber-100 p-3 text-amber-900 dark:bg-amber-900/30 dark:text-amber-100"}>
      <div className="text-2xl font-black">{value}</div>
      <div className="text-[11px] font-bold uppercase tracking-[0.14em]">{label}</div>
    </div>
  );
}

function RedLinePath({ item }: { item: PlanItem }) {
  const quarterly = itemQuarterly(item)[0] ?? "Quarterly goal slipping";
  const longTerm = itemLongTerm(item)[0] ?? "Long-term goal at risk";
  const nodes = [itemTitle(item), item.project ?? "Active project", quarterly, longTerm];

  return (
    <section className="mb-5 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-red-600 dark:text-red-300">red-line path</p>
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">Movable chips show where goals fall behind.</h2>
        </div>
        <AlertTriangle className="hidden h-8 w-8 text-red-500 sm:block" />
      </div>
      <div className="grid gap-2 md:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] md:items-center">
        {nodes.map((node, index) => (
          <div key={`${node}-${index}`} className="contents">
            <div draggable className="group flex cursor-grab items-start gap-2 rounded-xl border border-red-200 bg-white p-3 ring-1 ring-red-500/10 transition hover:border-red-300 hover:bg-red-50/60 hover:ring-red-500/20 active:cursor-grabbing active:shadow-md dark:border-red-400/25 dark:bg-zinc-950 dark:hover:bg-red-950/20">
              <DragHandle label={`Move path chip ${index + 1}`} />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-red-600 dark:text-red-300">{["Missed task", "Project", "Quarterly", "Long-term"][index]}</p>
                <p className="mt-1 text-sm font-semibold leading-tight text-zinc-950 dark:text-zinc-50">{node}</p>
              </div>
            </div>
            {index < nodes.length - 1 && <ArrowRight className="mx-auto hidden h-5 w-5 text-red-500 md:block" />}
          </div>
        ))}
      </div>
    </section>
  );
}

function CascadeCard({ item, index }: { item: PlanItem; index: number }) {
  const quarterly = itemQuarterly(item);
  const longTerm = itemLongTerm(item);

  return (
    <article draggable className="group cursor-grab rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-300 hover:bg-zinc-50 active:cursor-grabbing active:shadow-md dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"><DragHandle label={`Move ladder card ${index + 1}`} /> Keep {index + 1}</span>
        <span className="text-xs font-medium text-amber-700 dark:text-amber-300">task → goal → north star</span>
      </div>
      <div className="grid gap-3 md:grid-cols-[1.15fr_0.9fr_0.9fr] md:items-stretch">
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
            <CheckCircle2 className="h-4 w-4" /> This week
          </div>
          <h3 className="text-lg font-black leading-tight">{itemTitle(item)}</h3>
          {item.rationale && <p className="mt-2 text-sm leading-snug text-amber-900/80">{item.rationale}</p>}
        </div>
        <ConnectorColumn label="Quarterly goal" values={quarterly} tone="quarter" />
        <ConnectorColumn label="Long-term goal" values={longTerm} tone="north" />
      </div>
    </article>
  );
}

function ConnectorColumn({ label, values, tone }: { label: string; values: string[]; tone: "quarter" | "north" }) {
  return (
    <div className="relative rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="absolute -left-4 top-1/2 hidden h-0.5 w-4 bg-amber-300 md:block" />
      <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-300">
        {tone === "north" ? <Sparkles className="h-4 w-4" /> : <Goal className="h-4 w-4" />}
        {label}
      </div>
      <div className="flex flex-wrap gap-2">
        {(values.length ? values : ["Goal ladder pending"]).map((value) => (
          <span
            key={value}
            className={
              tone === "north"
                ? "rounded-full bg-zinc-900 px-3 py-2 text-sm font-semibold leading-tight text-white dark:bg-zinc-100 dark:text-zinc-950"
                : "rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-semibold leading-tight text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            }
          >
            {value}
          </span>
        ))}
      </div>
    </div>
  );
}

function NegotiationCard({ item, type, onMove }: { item: PlanItem; type: "kept" | "ducked"; onMove: () => void }) {
  const guessed = item.guessedHours ?? item.guessHours;
  const honest = item.honestHours ?? item.durationHours;
  const reason = item.rationale ?? item.reason ?? (type === "kept" ? "Kept because it ladders to a live goal and fits after pace correction." : "Parked for now — strategic deferral, not failure.");

  return (
    <li draggable className="group rounded-xl border border-zinc-200 bg-white p-3 transition hover:border-zinc-300 hover:bg-zinc-50 active:shadow-md dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900">
      <div className="flex items-start gap-3">
        <DragHandle label={`Move ${type} task`} />
        <span className={`mt-0.5 rounded-full p-1 ${type === "kept" ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800"}`}>
          {type === "kept" ? <CheckCircle2 className="h-4 w-4" /> : <ParkingCircle className="h-4 w-4" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-bold leading-snug text-zinc-950 dark:text-zinc-50">{itemTitle(item)}</p>
          <div className="mt-2 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-2 text-sm text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
            <span className="font-black text-amber-800 dark:text-amber-200">Reason required: </span>
            {reason}
          </div>
          {type === "kept" && (
            <div className="mt-3 rounded-xl border border-zinc-200 bg-white p-3 text-sm dark:border-zinc-800 dark:bg-zinc-950">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-800">Duckly learned your pace</span>
                <span className="rounded-full bg-amber-950 px-2.5 py-1 text-xs font-black text-amber-50 dark:bg-amber-300 dark:text-amber-950">{multiplier(item)}</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-[0.8fr_0.8fr_1.4fr]">
                <Metric label="You guessed" value={hours(guessed)} />
                <Metric label="Honest block" value={hours(honest)} strong />
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-300">Pace insight</span>
                  <span className="text-zinc-700 dark:text-zinc-200">{item.paceNote ?? "Adjusted to your actual pace."}</span>
                </div>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={onMove}
            className={type === "kept" ? "mt-3 inline-flex items-center gap-2 rounded-full bg-zinc-900 px-3 py-1.5 text-sm font-black text-white dark:bg-zinc-100 dark:text-zinc-950" : "mt-3 inline-flex items-center gap-2 rounded-full bg-amber-300 px-3 py-1.5 text-sm font-black text-amber-950"}
          >
            {type === "kept" ? <><Trash2 className="h-4 w-4" /> Duck this</> : <><RotateCcw className="h-4 w-4" /> Bring back</>}
          </button>
        </div>
      </div>
    </li>
  );
}

function Metric({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div>
      <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-300">{label}</span>
      <span className={strong ? "text-lg font-black text-amber-900 dark:text-amber-100" : "font-semibold text-zinc-700 dark:text-zinc-200"}>{value}</span>
    </div>
  );
}

function DurationEstimates({ items }: { items: PlanItem[] }) {
  return (
    <section className="mb-5 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-600 dark:text-amber-300">estimate-durations</p>
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">Reorder the honest estimates before scheduling.</h2>
        </div>
      </div>
      <div className="space-y-2 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-2 dark:border-zinc-700 dark:bg-zinc-900/60">
        {items.map((item) => (
          <div key={itemKey(item)} draggable className="group flex cursor-grab items-center gap-3 rounded-lg border border-zinc-200 bg-white p-3 transition hover:border-zinc-300 hover:bg-zinc-50 active:cursor-grabbing active:shadow-md dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900">
            <DragHandle label={`Reorder duration for ${itemTitle(item)}`} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">{itemTitle(item)}</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{item.paceNote ?? "Pace-adjusted estimate"}</p>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="rounded-md border border-zinc-200 px-2 py-1 text-zinc-500 dark:border-zinc-800">{hours(item.guessedHours ?? item.guessHours)}</span>
              <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
              <span className="rounded-md bg-zinc-900 px-2 py-1 font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950">{hours(item.honestHours ?? item.durationHours)}</span>
              <span className="rounded-md bg-amber-100 px-2 py-1 font-semibold text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-800">{multiplier(item)}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function CalendarPreview({ existingEvents, kept }: { existingEvents: CalendarBlock[]; kept: PlanItem[] }) {
  const proposed = kept.map(proposedBlock).filter(Boolean) as CalendarBlock[];
  const workBlocks = days.map((day) => ({ title: "9–5 Work block", day, start: "09:00", end: "17:00" }));

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-black text-zinc-950 dark:text-zinc-50">
            <CalendarDays className="h-5 w-5 text-amber-600" /> Calendar preview
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">9–5 is protected for work. Founder/personal blocks land in 7–9am or 5–9pm windows.</p>
        </div>
        <div className="hidden items-center gap-3 text-xs font-semibold text-zinc-500 sm:flex">
          <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-zinc-300" /> Work</span>
          <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Duckly</span>
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-5">
        {days.map((day) => {
          const work = workBlocks.filter((event) => event.day === day);
          const events = existingEvents.filter((event) => event.day === day);
          const blocks = proposed.filter((event) => event.day === day);
          const isProtected = day === "Fri";
          return (
            <div key={day} className={`min-h-40 rounded-xl border p-2 ${isProtected ? "border-dashed border-zinc-300 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900/50" : "border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50"}`}>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-black text-zinc-900 dark:text-zinc-50">{day}</span>
                {isProtected && <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-900">protected</span>}
              </div>
              <div className="space-y-1.5">
                {work.map((event, index) => <EventPill key={`work-${day}-${index}`} event={event} type="work" />)}
                {events.map((event, index) => <EventPill key={`event-${day}-${index}`} event={event} type="existing" />)}
                {blocks.map((event, index) => <EventPill key={`block-${day}-${index}`} event={event} type="duckly" />)}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function EventPill({ event, type }: { event: CalendarBlock; type: "existing" | "duckly" | "work" }) {
  const styles = {
    duckly: "group flex cursor-grab items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2 py-2 text-amber-950 transition hover:border-amber-300 hover:bg-amber-100 active:cursor-grabbing active:shadow-md dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100",
    existing: "rounded-lg border border-zinc-200 bg-white px-2 py-2 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300",
    work: "rounded-lg border border-zinc-200 bg-zinc-100 px-2 py-2 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400",
  }[type];

  return (
    <div draggable={type === "duckly"} className={styles}>
      {type === "duckly" && <DragHandle label={`Move calendar block ${event.title ?? "Duckly"}`} />}
      <div>
        <p className="text-[11px] font-semibold leading-tight">{event.start && event.end ? `${event.start}–${event.end}` : "Time TBD"}</p>
        <p className="text-xs leading-tight">{event.title ?? "Calendar block"}</p>
      </div>
    </div>
  );
}

export default function Duckly() {
  const { theme } = useLayout();
  const toolInfo = useToolInfo<ToolShape>();
  const output = toolInfo.output ?? demoOutput;
  const kept = output.kept ?? [];
  const ducked = output.ducked ?? [];
  const allItems = useMemo(() => [...kept, ...ducked], [kept, ducked]);
  const [placements, setPlacements] = useState<Record<string, "kept" | "ducked">>({});
  const originalPlacement = (item: PlanItem) =>
    kept.some((keptItem) => itemKey(keptItem) === itemKey(item)) ? "kept" : "ducked";
  const currentPlacement = (item: PlanItem) => placements[itemKey(item)] ?? originalPlacement(item);
  const displayKept = allItems.filter((item) => currentPlacement(item) === "kept");
  const displayDucked = allItems.filter((item) => currentPlacement(item) === "ducked");
  const existingEvents = output.existingEvents ?? [];
  const brainDump = toolInfo.input?.brainDump || demoBrainDump;
  const missedItem = ducked.find((item) => itemTitle(item).includes("Reliq")) ?? ducked[0] ?? kept[0];

  return (
    <main className={`${theme === "dark" ? "dark" : ""} mx-auto w-full max-w-5xl overflow-hidden border border-zinc-200 bg-zinc-50 text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50`}>
      <div className="p-4 sm:p-6">
        <header className="mb-5 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 inline-flex rounded-full bg-amber-300 px-3 py-1 text-xs font-black uppercase tracking-[0.18em] text-amber-950">Rubber-duck your week.</p>
              <h1 className="text-4xl font-black tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-5xl">Duckly</h1>
              <p className="mt-1 text-lg font-semibold text-amber-800 dark:text-amber-200">Duck the noise or get duck-ed.</p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50" data-llm={summaryText(output)}>
              <p className="max-w-sm text-lg font-black leading-tight">{summaryText(output)}</p>
            </div>
          </div>
        </header>

        <LastWeekReview />
        {missedItem && <RedLinePath item={missedItem} />}

        <section className="mb-5 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950" data-llm={`Brain dump used for demo: ${brainDump}`}>
          <p className="mb-2 text-xs font-black uppercase tracking-[0.18em] text-amber-700 dark:text-amber-300">Brain dump in</p>
          <p className="text-sm font-semibold leading-relaxed text-zinc-800 dark:text-zinc-100">“{brainDump}”</p>
          <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">Default demo dump is intentionally messy: Duckly turns the ramble into a negotiated week.</p>
        </section>

        <section className="mb-5 grid gap-4 lg:grid-cols-2" data-llm={`Negotiation: keep ${displayKept.length}, duck for now ${displayDucked.length}`}>
          <div className="rounded-2xl border border-zinc-200 bg-zinc-100/70 p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
            <h2 className="mb-1 px-1 text-sm font-semibold uppercase tracking-[0.12em] text-zinc-600 dark:text-zinc-400">Keep
            <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-xs text-zinc-500 ring-1 ring-zinc-200 dark:bg-zinc-950 dark:ring-zinc-800">{displayKept.length}</span></h2>
            <p className="mb-3 px-1 text-sm text-zinc-500 dark:text-zinc-400">Every kept item needs a reason and an honest block.</p>
            <ul className="space-y-2">
              {displayKept.map((item) => (
                <NegotiationCard key={itemKey(item)} item={item} type="kept" onMove={() => setPlacements((current) => ({ ...current, [itemKey(item)]: "ducked" }))} />
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-zinc-100/70 p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
            <h2 className="mb-1 px-1 text-sm font-semibold uppercase tracking-[0.12em] text-zinc-600 dark:text-zinc-400">Duck <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-xs text-zinc-500 ring-1 ring-zinc-200 dark:bg-zinc-950 dark:ring-zinc-800">{displayDucked.length}</span></h2>
            <p className="mb-3 px-1 text-sm text-zinc-500 dark:text-zinc-400">Strategic deferral. Bring back only if you can say what it displaces.</p>
            <ul className="space-y-2">
              {displayDucked.map((item) => (
                <NegotiationCard key={itemKey(item)} item={item} type="ducked" onMove={() => setPlacements((current) => ({ ...current, [itemKey(item)]: "kept" }))} />
              ))}
            </ul>
          </div>
        </section>

        <DurationEstimates items={displayKept} />

        <section className="mb-5" data-llm={`Goal ladder after negotiation: ${displayKept.map((item) => `${itemTitle(item)} ladders to ${itemLongTerm(item).join(", ")}`).join("; ")}`}>
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-amber-700 dark:text-amber-300">Goal ladder after negotiation</p>
              <h2 className="text-2xl font-black text-zinc-950 dark:text-zinc-50">The week only keeps what still ladders up.</h2>
            </div>
            <Clock3 className="hidden h-8 w-8 text-amber-600 sm:block" />
          </div>
          <div className="space-y-3">
            {displayKept.map((item, index) => <CascadeCard key={itemKey(item)} item={item} index={index} />)}
          </div>
        </section>

        <CalendarPreview existingEvents={existingEvents} kept={displayKept} />
      </div>
    </main>
  );
}
