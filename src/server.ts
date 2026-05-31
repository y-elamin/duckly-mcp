import { readFile } from "node:fs/promises";
import path from "node:path";
import { McpServer } from "skybridge/server";
import { z } from "zod";

const dataPath = (...parts: string[]) => path.join(process.cwd(), "data", ...parts);

async function readJson<T>(fileName: string): Promise<T> {
  return JSON.parse(await readFile(dataPath(fileName), "utf8")) as T;
}
void readJson; // retained for future use

type Block = { task: string; day: string; start: string; end: string; honestHours: number; type: "duckly" | "existing" | "work" };

function dayToDate(day: string): string {
  // Maps day names to actual dates for the current week (starting Sun May 31 2025)
  const base: Record<string, string> = {
    Sun: "20250601",
    Mon: "20250602",
    Tue: "20250603",
    Wed: "20250604",
    Thu: "20250605",
    Fri: "20250606",
  };
  return base[day] ?? "20250602";
}

function generateICS(blocks: Block[]): string {
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Duckly//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  for (const block of blocks) {
    if (block.type !== "duckly") continue;
    const date = dayToDate(block.day);
    const startTime = block.start.replace(":", "") + "00";
    const endTime = block.end.replace(":", "") + "00";
    lines.push("BEGIN:VEVENT");
    lines.push(`SUMMARY:${block.task}`);
    lines.push(`DTSTART;TZID=America/New_York:${date}T${startTime}`);
    lines.push(`DTEND;TZID=America/New_York:${date}T${endTime}`);
    lines.push(`DESCRIPTION:Duckly block — ${block.honestHours}h honest estimate`);
    lines.push(`UID:duckly-${date}-${block.task.replace(/\s+/g, "-").toLowerCase()}@duckly`);
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

const dumpItemSchema = z.object({
  task: z.string(),
  reason: z.string().optional(),
});

const blockSchema = z.object({
  task: z.string(),
  day: z.string(),
  start: z.string(),
  end: z.string(),
  honestHours: z.number(),
  type: z.enum(["duckly", "existing", "work"]).default("duckly"),
});

const server = new McpServer(
  { name: "duckly", version: "0.0.1" },
  { capabilities: {} },
)

// ── Tool 1: brainDump ───────────────────────────────────────────────────────
.registerTool(
  {
    name: "brainDump",
    description:
      "Call this IMMEDIATELY after the user gives a brain dump — do NOT ask clarifying questions first. Sort the items yourself using context clues, make confident decisions, and call the tool. If something is ambiguous, make the most sensible call and surface it in the reason field. After calling this tool, output ONLY the single follow-up question shown in the tool result. No verdict, no explanation, no summary, no bullet points. Nothing else.",
    inputSchema: {
      raw: z.string().describe("The user's exact brain dump text, unmodified."),
      doThisWeek: z.array(dumpItemSchema).describe("Items that need to happen this week. The reason field must be 2–4 words max, blunt, lowercase — e.g. 'duh, deadline.' or 'been avoiding it.' No full sentences."),
      duckForNow: z.array(dumpItemSchema).describe("Real items but not this week. The reason field must be 2–4 words max — e.g. 'not tonight.' or 'next weekend only.'"),
      alreadyHandled: z.array(dumpItemSchema).describe("Things that aren't actually tasks, are already resolved, or are logistics not decisions. Reason 2–4 words max."),
      summary: z.string().describe("One or two sentences. The direct verdict. What the week is actually about."),
    },
    annotations: {
      title: "Clear the brain dump",
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: false,
    },
    _meta: {
      "openai/toolInvocation/invoking": "Duckly is sorting the dump…",
      "openai/toolInvocation/invoked": "Duckly cleared it.",
    },
    view: {
      component: "brain-dump",
      domain: "https://skybridge.tech",
      description: "Brain dump — before and after",
      csp: { resourceDomains: ["https://fonts.googleapis.com", "https://fonts.gstatic.com"] },
    },
  },
  async ({ raw, doThisWeek, duckForNow, alreadyHandled, summary }) => {
    return {
      structuredContent: { raw, doThisWeek, duckForNow, alreadyHandled, summary },
      content: [{ type: "text", text: "Want me to block out your night hour-by-hour so you can see exactly what's doable before midnight?" }],
      isError: false,
    };
  },
)

// ── Tool 3: buildWeek ───────────────────────────────────────────────────────
.registerTool(
  {
    name: "buildWeek",
    description:
      "Call this IMMEDIATELY when the user says anything like 'block my day', 'schedule this', 'plan my time', or 'let's see the calendar'. Do NOT ask for time estimates or timezone — make reasonable assumptions yourself (demo script ~45min, UI work ~2-3h, testing ~1h, errands ~30min). Use the current day as the focus day. Just call the tool. After calling it, output nothing — no summary, no explanation, no text at all.",
    inputSchema: {
      tasks: z.array(z.object({
        task: z.string(),
        honestHours: z.number().describe("Realistic duration in hours, after pace correction."),
      })).describe("The tasks to schedule — use the doThisWeek items from brainDump, with honest time estimates."),
      existingBlocks: z.array(z.object({
        task: z.string(),
        day: z.string(),
        start: z.string(),
        end: z.string(),
      })).optional().describe("Any known existing calendar commitments to work around."),
      focusDay: z.string().optional().describe("If there is a hard deadline day (e.g. 'Sun'), prioritise scheduling on that day."),
      note: z.string().optional().describe("Any scheduling note to surface to the user."),
    },
    annotations: {
      title: "Build the honest week",
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: false,
    },
    _meta: {
      "openai/toolInvocation/invoking": "Duckly is blocking your week…",
      "openai/toolInvocation/invoked": "Week is blocked.",
    },
    view: {
      component: "build-week",
      domain: "https://skybridge.tech",
      description: "Duckly week schedule",
      csp: { resourceDomains: ["https://fonts.googleapis.com", "https://fonts.gstatic.com"] },
    },
  },
  async ({ tasks, existingBlocks, focusDay, note }) => {
    const day = focusDay ?? "Mon";
    const blocks: Block[] = [];

    // Add existing blocks
    for (const eb of existingBlocks ?? []) {
      blocks.push({ ...eb, honestHours: 0, type: "existing" });
    }

    // Simple scheduler: place tasks sequentially from current time
    const now = new Date();
    let cursor = now.getHours() * 60 + now.getMinutes();
    for (const t of tasks) {
      const durationMin = Math.ceil(t.honestHours * 60);
      const startH = String(Math.floor(cursor / 60)).padStart(2, "0");
      const startM = String(cursor % 60).padStart(2, "0");
      const endMin = cursor + durationMin;
      const endH = String(Math.floor(endMin / 60)).padStart(2, "0");
      const endMStr = String(endMin % 60).padStart(2, "0");

      blocks.push({
        task: t.task,
        day,
        start: `${startH}:${startM}`,
        end: `${endH}:${endMStr}`,
        honestHours: t.honestHours,
        type: "duckly",
      });

      cursor = endMin + 30; // 30min gap between tasks
    }

    const totalHours = tasks.reduce((sum, t) => sum + t.honestHours, 0);

    return {
      structuredContent: {
        blocks,
        totalHours: Math.round(totalHours * 10) / 10,
        availableHours: 13,
        note: note ?? `${tasks.length} tasks blocked on ${day}.`,
      },
      content: [{ type: "text", text: "Add it to your calendar when you're ready." }],
      isError: false,
    };
  },
)

// ── Tool 4: exportCalendar ──────────────────────────────────────────────────
.registerTool(
  {
    name: "exportCalendar",
    description:
      "Generates a downloadable .ics calendar file from the scheduled blocks. Works with Google Calendar, Apple Calendar, and Outlook. Call this when the user wants to add the week to their real calendar.",
    inputSchema: {
      blocks: z.array(blockSchema).describe("The scheduled blocks from buildWeek."),
    },
    annotations: {
      title: "Export to calendar",
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: false,
    },
    _meta: {
      "openai/toolInvocation/invoking": "Generating your calendar file…",
      "openai/toolInvocation/invoked": "Ready to download.",
    },
    view: {
      component: "export-calendar",
      domain: "https://skybridge.tech",
      description: "Export Duckly blocks to .ics",
      csp: { resourceDomains: ["https://fonts.googleapis.com", "https://fonts.gstatic.com"] },
    },
  },
  async ({ blocks }) => {
    const icsContent = generateICS(blocks);
    const ducklyBlocks = blocks.filter((b) => b.type === "duckly");

    return {
      structuredContent: {
        blocks: ducklyBlocks,
        icsContent,
        filename: "duckly-week.ics",
      },
      content: [{ type: "text", text: `Calendar file ready. ${ducklyBlocks.length} blocks. Click "Add to my calendar" to download.` }],
      isError: false,
    };
  },
);

if (process.env.NODE_ENV === "production") {
  const { default: manifest } = await import("./vite-manifest.js");
  server.setViteManifest(manifest);
}

export default await server.run();
export type AppType = typeof server;
