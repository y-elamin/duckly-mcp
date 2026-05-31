import "@/index.css";
import { useLayout, useToolInfo } from "skybridge/web";

type Block = { task: string; day: string; start: string; end: string };
type Output = { blocks: Block[]; icsContent: string; filename: string };

const demo: Output = {
  blocks: [
    { task: "Demo script", day: "Sun", start: "11:00", end: "11:45" },
    { task: "Finish the UI", day: "Sun", start: "12:30", end: "15:30" },
    { task: "Test full flow", day: "Sun", start: "21:30", end: "23:00" },
  ],
  icsContent: `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Duckly//EN\r\nBEGIN:VEVENT\r\nSUMMARY:Demo script\r\nDTSTART:20250601T110000\r\nDTEND:20250601T114500\r\nDESCRIPTION:Duckly block\r\nEND:VEVENT\r\nEND:VCALENDAR`,
  filename: "duckly-week.ics",
};

export default function ExportCalendar() {
  const { theme } = useLayout();
  const toolInfo = useToolInfo<{ output: Output }>();
  const output = toolInfo.output ?? demo;

  function download() {
    const blob = new Blob([output.icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = output.filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className={`${theme === "dark" ? "dark" : ""} mx-auto w-full max-w-2xl bg-zinc-950 text-zinc-50 min-h-screen p-6`}>

      <div className="flex items-center gap-2 mb-6">
        <span className="text-2xl">🦆</span>
        <div>
          <h1 className="text-lg font-bold text-zinc-100">Ready for your calendar</h1>
          <p className="text-sm text-zinc-400">{output.blocks.length} blocks · works with Google, Apple, Outlook</p>
        </div>
      </div>

      {/* Block list */}
      <div className="space-y-2 mb-6">
        {output.blocks.map((block, i) => (
          <div key={i} className="flex items-center justify-between rounded-xl border border-amber-900/40 bg-amber-950/20 px-4 py-3">
            <p className="font-semibold text-zinc-100">{block.task}</p>
            <p className="text-sm text-zinc-400">{block.day} · {block.start}–{block.end}</p>
          </div>
        ))}
      </div>

      {/* Download button */}
      <button
        onClick={download}
        className="w-full rounded-xl bg-amber-400 px-6 py-4 text-base font-black text-zinc-950 hover:bg-amber-300 transition-colors"
      >
        Add to my calendar →
      </button>

      <p className="mt-3 text-center text-xs text-zinc-600">
        Downloads a .ics file · your calendar app will open and import automatically
      </p>
    </main>
  );
}
