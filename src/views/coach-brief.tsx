import "@/index.css";
import { useLayout, useToolInfo } from "skybridge/web";

type Observation = { item: string; count: number; resolved: number; note: string };
type Output = {
  openingLine: string;
  sessionCount: number;
  observations: Observation[];
  lastSession?: { date: string; dumpCount: number; keptCount: number; duckedCount: number };
};

const demo: Output = {
  openingLine: "Session 4. I've been paying attention.",
  sessionCount: 4,
  observations: [
    { item: "hackathon prototype", count: 4, resolved: 0, note: "Every session this month. Still open." },
    { item: "memoir draft", count: 3, resolved: 0, note: "3 sessions. Never started." },
    { item: "production bug", count: 2, resolved: 2, note: "Appeared twice, resolved both times in under 10 minutes. Probably not real urgency — just anxiety." },
  ],
  lastSession: { date: "May 25", dumpCount: 7, keptCount: 3, duckedCount: 4 },
};

export default function CoachBrief() {
  const { theme } = useLayout();
  const toolInfo = useToolInfo<{ output: Output }>();
  const output = toolInfo.output ?? demo;

  return (
    <main className={`${theme === "dark" ? "dark" : ""} mx-auto w-full max-w-2xl bg-zinc-950 text-zinc-50 min-h-screen p-6`}>
      <div className="flex items-center gap-3 mb-6">
        <span className="text-4xl">🦆</span>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">Duckly · Session {output.sessionCount}</p>
          <h1 className="text-xl font-bold text-zinc-50">{output.openingLine}</h1>
        </div>
      </div>

      <div className="space-y-3 mb-6">
        {output.observations.map((obs) => (
          <div key={obs.item} className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold text-zinc-100">"{obs.item}"</p>
                <p className="text-sm text-zinc-400 mt-1">{obs.note}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${obs.resolved === obs.count ? "bg-emerald-900 text-emerald-300" : obs.resolved === 0 ? "bg-red-900/60 text-red-300" : "bg-amber-900/60 text-amber-300"}`}>
                {obs.count}× mentioned
              </span>
            </div>
          </div>
        ))}
      </div>

      {output.lastSession && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-sm text-zinc-400">
          Last session ({output.lastSession.date}): {output.lastSession.dumpCount} things dumped · {output.lastSession.keptCount} kept · {output.lastSession.duckedCount} ducked
        </div>
      )}

      <p className="mt-6 text-sm text-amber-400 font-medium">Go ahead — tell me what's on your mind.</p>
    </main>
  );
}
