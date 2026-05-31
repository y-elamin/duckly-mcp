import "@/index.css";

import { CheckCircle2, GripVertical, RotateCcw, Trash2 } from "lucide-react";
import { useLayout, useToolInfo } from "skybridge/web";

type Item = { id?: string; task?: string; reason?: string };
type Output = { kept?: Item[]; ducked?: Item[]; reasons?: string[] };

const demo: Required<Output> = {
  kept: [
    { task: "Memoir draft", reason: "highest leverage" },
    { task: "Talk to 5 designers", reason: "deadline and feedback" },
    { task: "Buy necklace for Sevde", reason: "partner goal" },
  ],
  ducked: [
    { task: "Tree auth", reason: "later deadline" },
    { task: "Reliq photo parsing", reason: "next week" },
  ],
  reasons: ["Protect high-leverage goal paths first.", "Keep the week to three commitments."],
};

function DragHandle({ label = "Drag" }: { label?: string }) {
  return <span aria-label={label} className="inline-flex cursor-grab items-center justify-center rounded-md p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 active:cursor-grabbing dark:hover:bg-zinc-800 dark:hover:text-zinc-200"><GripVertical className="h-4 w-4" /></span>;
}

function Card({ item, type }: { item: Item; type: "kept" | "ducked" }) {
  return (
    <li draggable className="group flex cursor-grab items-start gap-2 rounded-xl border border-zinc-200 bg-white p-3 transition hover:border-zinc-300 hover:bg-zinc-50 active:cursor-grabbing active:shadow-md dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900">
      <DragHandle label={`Move ${item.task}`} />
      <span className={type === "kept" ? "mt-1 text-emerald-600" : "mt-1 text-zinc-500"}>{type === "kept" ? <CheckCircle2 className="h-4 w-4" /> : <Trash2 className="h-4 w-4" />}</span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-zinc-950 dark:text-zinc-50">{item.task}</p>
        <div className="mt-2 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-2 text-sm text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"><span className="font-semibold text-zinc-900 dark:text-zinc-100">Reason:</span> {item.reason}</div>
        <button className={type === "kept" ? "mt-3 inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50 active:shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200" : "mt-3 inline-flex items-center gap-2 rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200 transition hover:bg-amber-50 active:shadow-sm dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-800"}>
          {type === "kept" ? <><Trash2 className="h-4 w-4" /> Duck this</> : <><RotateCcw className="h-4 w-4" /> Bring back</>}
        </button>
      </div>
    </li>
  );
}

function Column({ title, items, type }: { title: string; items: Item[]; type: "kept" | "ducked" }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-zinc-100/70 p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
      <h2 className="mb-1 px-1 text-sm font-semibold uppercase tracking-[0.12em] text-zinc-600 dark:text-zinc-400">{title}<span className="ml-2 rounded-full bg-white px-2 py-0.5 text-xs text-zinc-500 ring-1 ring-zinc-200 dark:bg-zinc-950 dark:ring-zinc-800">{items.length}</span></h2>
      <div className="mb-3 rounded-xl border border-dashed border-zinc-300 p-2 text-xs text-zinc-500 dark:border-zinc-700">Drop cards here</div>
      <ul className="space-y-2">{items.map((item) => <Card key={item.id ?? item.task} item={item} type={type} />)}</ul>
    </div>
  );
}

export default function NegotiateWeek() {
  const { theme } = useLayout();
  const toolInfo = useToolInfo<{ output: Output }>();
  const output = toolInfo.output ?? demo;
  const kept = output.kept ?? [];
  const ducked = output.ducked ?? [];

  return (
    <main className={`${theme === "dark" ? "dark" : ""} mx-auto w-full max-w-5xl border border-zinc-200 bg-zinc-50 p-5 text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50`}>
      <header className="mb-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-amber-600 dark:text-amber-300">negotiate-week</p>
        <h1 className="text-3xl font-semibold tracking-tight">Keep vs Duck</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">Asana-style board: every move needs a reason.</p>
      </header>
      <section className="mb-4 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-[0.12em] text-zinc-600 dark:text-zinc-400">Decision rules</h2>
        <div className="flex flex-wrap gap-2">{(output.reasons ?? []).map((r) => <span draggable key={r} className="inline-flex cursor-grab items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-100 active:cursor-grabbing active:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"><DragHandle />{r}</span>)}</div>
      </section>
      <section className="grid gap-4 md:grid-cols-2">
        <Column title="Kept" items={kept} type="kept" />
        <Column title="Ducked for now" items={ducked} type="ducked" />
      </section>
    </main>
  );
}
