import "@/index.css";
import { useLayout, useToolInfo } from "skybridge/web";

type Block = { task: string; day: string; start: string; end: string; honestHours: number; type: "duckly" | "existing" | "work" };
type Output = { blocks: Block[]; totalHours: number; availableHours: number; note?: string };

const demo: Output = {
  blocks: [
    { task: "Demo script", day: "Sun", start: "21:00", end: "21:45", honestHours: 0.75, type: "duckly" },
    { task: "Finish the UI", day: "Sun", start: "21:45", end: "23:30", honestHours: 1.75, type: "duckly" },
    { task: "Test full flow", day: "Sun", start: "23:30", end: "00:00", honestHours: 0.5, type: "duckly" },
  ],
  totalHours: 3,
  availableHours: 3,
};

function toMinutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function fmtHour(totalMin: number) {
  const h = Math.floor(totalMin / 60) % 24;
  const suffix = h >= 12 ? "pm" : "am";
  return `${h % 12 === 0 ? 12 : h % 12}${suffix}`;
}

function generateICS(blocks: Block[]): string {
  const today = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const date = `${today.getFullYear()}${pad(today.getMonth() + 1)}${pad(today.getDate())}`;
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Duckly//EN",
    "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
  ];
  for (const b of blocks) {
    if (b.type !== "duckly") continue;
    lines.push(
      "BEGIN:VEVENT",
      `SUMMARY:${b.task}`,
      `DTSTART:${date}T${b.start.replace(":", "")}00`,
      `DTEND:${date}T${b.end.replace(":", "")}00`,
      `UID:duckly-${date}-${b.task.replace(/\s+/g, "-").toLowerCase()}@duckly`,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

function downloadICS(blocks: Block[]) {
  const content = generateICS(blocks);
  const a = document.createElement("a");
  a.href = `data:text/calendar;charset=utf-8,${encodeURIComponent(content)}`;
  a.download = "duckly-tonight.ics";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

const PX_PER_MIN = 1.1;

export default function BuildWeek() {
  const { theme } = useLayout();
  const toolInfo = useToolInfo<{ output: Output }>();
  const output = toolInfo.output ?? demo;

  const ducklyBlocks = output.blocks.filter((b) => b.type === "duckly");

  const allMins = output.blocks.flatMap((b) => [toMinutes(b.start), toMinutes(b.end)]);
  const tlStart = Math.floor(Math.min(...allMins) / 60) * 60;
  const tlEnd = Math.ceil(Math.max(...allMins) / 60) * 60;

  const hours: number[] = [];
  for (let m = tlStart; m <= tlEnd; m += 60) hours.push(m);

  const totalHeight = (tlEnd - tlStart) * PX_PER_MIN;
  const LEFT = 44;

  return (
    <main className={`${theme === "dark" ? "dark" : ""} mx-auto w-full max-w-xl bg-white text-zinc-900 p-5`}>

      <p className="duckly-item text-[10px] font-bold uppercase tracking-widest text-zinc-700 mb-4" style={{ animationDelay: "0.05s" }}>
        {tlStart >= 17 * 60 ? "Tonight 🌙" : tlStart >= 12 * 60 ? "This afternoon ☀️" : "Today 📅"}
      </p>

      <div className="duckly-item relative" style={{ animationDelay: "0.1s" }}>
        {/* Timeline container */}
        <div className="relative rounded-xl overflow-hidden bg-zinc-50 border border-zinc-100" style={{ height: totalHeight + 24 }}>

          {/* Hour lines + labels */}
          {hours.map((m) => {
            const top = (m - tlStart) * PX_PER_MIN;
            return (
              <div key={m} className="absolute left-0 right-0 flex items-start" style={{ top }}>
                <span className="text-[10px] text-zinc-400 leading-none pt-0.5 shrink-0" style={{ width: LEFT, textAlign: "right", paddingRight: 8 }}>
                  {fmtHour(m)}
                </span>
                <div className="flex-1 h-px bg-zinc-200" />
              </div>
            );
          })}

          {/* Blocks */}
          <div className="absolute top-0 bottom-0" style={{ left: LEFT, right: 0 }}>
            {output.blocks.map((block, i) => {
              const startMin = toMinutes(block.start);
              const endMin = toMinutes(block.end);
              const top = (startMin - tlStart) * PX_PER_MIN;
              const height = Math.max(32, (endMin - startMin) * PX_PER_MIN);
              const delay = 0.15 + i * 0.1;

              if (block.type === "duckly") {
                return (
                  <div
                    key={i}
                    className="duckly-item absolute right-2"
                    style={{ top, height, left: 4, animationDelay: `${delay}s` }}
                  >
                    <div className="bd-blue h-full flex flex-col justify-start px-3 py-2 bg-white shadow-sm">
                      <p className="font-semibold text-zinc-900 text-[13px] leading-snug">{block.task}</p>
                      <p className="text-[10px] text-zinc-400 mt-0.5">{block.start}–{block.end}</p>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={i}
                  className="duckly-item absolute right-2 rounded-lg border border-zinc-200 bg-zinc-100 flex flex-col justify-start px-3 py-2"
                  style={{ top, height, left: 4, animationDelay: `${delay}s` }}
                >
                  <p className="text-[12px] text-zinc-500 leading-snug">{block.task}</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">{block.start}–{block.end}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {ducklyBlocks.length > 0 && (
        <div className="duckly-item mt-4" style={{ animationDelay: `${0.2 + output.blocks.length * 0.1}s` }}>
          <button
            onClick={() => downloadICS(output.blocks)}
            className="w-full rounded-xl bg-zinc-900 text-white font-semibold text-sm py-3 px-4 hover:bg-zinc-700 transition-colors duration-150"
          >
            Add to my calendar
          </button>
        </div>
      )}

    </main>
  );
}
