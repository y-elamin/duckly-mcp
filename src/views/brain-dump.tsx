import "@/index.css";
import { useState, useRef } from "react";
import { useLayout, useToolInfo } from "skybridge/web";

type DumpItem = { task: string; reason?: string };
type Output = {
  raw: string;
  doThisWeek: DumpItem[];
  duckForNow: DumpItem[];
  alreadyHandled: DumpItem[];
  summary?: string;
};

const demo: Output = {
  raw: "",
  doThisWeek: [
    { task: "Write demo script", reason: "been avoiding it." },
    { task: "Finish the UI", reason: "demo first." },
    { task: "Test the full flow", reason: "no skipping." },
    { task: "Eat something", reason: "yes, this counts." },
  ],
  duckForNow: [
    { task: "Family reunion planning", reason: "not tonight." },
    { task: "Investigate potential prod bug", reason: "it can wait." },
  ],
  alreadyHandled: [],
  summary: "",
};

type DragRef = { section: "do" | "duck"; index: number };

interface CardProps {
  num: number;
  task: string;
  reason?: string;
  variant: "blue" | "red";
  showNum: boolean;
  delay: number;
  isDragging: boolean;
  isOver: boolean;
  onDragStart: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: () => void;
}

function Card({ num, task, reason, variant, showNum, delay, isDragging, isOver, onDragStart, onDragOver, onDragLeave, onDrop }: CardProps) {
  const numGradient =
    variant === "blue"
      ? "linear-gradient(180deg, #368cfb 0%, #5caffe 60%, #ffe07b 100%)"
      : "linear-gradient(180deg, #fb3636 0%, #fe5c5c 60%, #ffbe85 100%)";

  return (
    <div className="duckly-item" style={{ animationDelay: `${delay}s` }}>
      <div
        draggable
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`
          ${variant === "blue" ? "bd-blue" : "bd-red"}
          w-[168px] min-h-[110px] p-3.5 flex flex-col shadow-md cursor-grab active:cursor-grabbing
          transition-all duration-150
          ${isDragging ? "opacity-30 scale-95" : "opacity-100"}
          ${isOver && !isDragging ? "scale-105 shadow-lg" : ""}
        `}
      >
        {showNum && (
          <div
            className="text-xs font-black mb-2 leading-none"
            style={{
              backgroundImage: numGradient,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {num}
          </div>
        )}
        <p className="font-semibold text-zinc-900 text-[14px] leading-snug w-full flex-1">{task}</p>
        {reason && <p className="text-[11px] text-zinc-400 leading-snug mt-1.5">{reason}</p>}
      </div>
    </div>
  );
}

function ArrowRight() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" className="shrink-0 text-zinc-300">
      <path d="M4 10h12M12 6l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function BrainDump() {
  const { theme } = useLayout();
  const toolInfo = useToolInfo<{ output: Output }>();
  const output = toolInfo.output ?? demo;

  const [doItems, setDoItems] = useState<DumpItem[]>(output.doThisWeek);
  const [duckItems, setDuckItems] = useState<DumpItem[]>(output.duckForNow);
  const dragRef = useRef<DragRef | null>(null);
  const [dragState, setDragState] = useState<DragRef | null>(null);
  const [overState, setOverState] = useState<DragRef | null>(null);

  function handleDragStart(section: "do" | "duck", index: number) {
    dragRef.current = { section, index };
    setDragState({ section, index });
  }

  function handleCardDrop(targetSection: "do" | "duck", targetIndex: number) {
    const from = dragRef.current;
    setOverState(null);
    if (!from) { setDragState(null); return; }

    if (from.section === targetSection) {
      if (from.index === targetIndex) { setDragState(null); return; }
      const items = [...(from.section === "do" ? doItems : duckItems)];
      const [item] = items.splice(from.index, 1);
      const insertAt = from.index < targetIndex ? targetIndex - 1 : targetIndex;
      items.splice(insertAt, 0, item);
      if (from.section === "do") setDoItems(items);
      else setDuckItems(items);
    } else {
      const fromItems = [...(from.section === "do" ? doItems : duckItems)];
      const [item] = fromItems.splice(from.index, 1);
      const toItems = [...(targetSection === "do" ? doItems : duckItems)];
      toItems.splice(targetIndex, 0, item);
      if (from.section === "do") { setDoItems(fromItems); setDuckItems(toItems); }
      else { setDuckItems(fromItems); setDoItems(toItems); }
    }

    dragRef.current = null;
    setDragState(null);
  }

  function handleSectionDrop(targetSection: "do" | "duck") {
    const from = dragRef.current;
    setOverState(null);
    if (!from || from.section === targetSection) { setDragState(null); return; }

    const fromItems = [...(from.section === "do" ? doItems : duckItems)];
    const [item] = fromItems.splice(from.index, 1);
    if (from.section === "do") { setDoItems(fromItems); setDuckItems(prev => [...prev, item]); }
    else { setDuckItems(fromItems); setDoItems(prev => [...prev, item]); }

    dragRef.current = null;
    setDragState(null);
  }

  const [sectionOver, setSectionOver] = useState<"do" | "duck" | null>(null);

  function renderSection(
    label: string,
    items: DumpItem[],
    variant: "blue" | "red",
    sectionKey: "do" | "duck",
    showNum: boolean,
    showArrows: boolean,
    baseDelay: number,
  ) {
    const isDraggingFromOther = dragState !== null && dragState.section !== sectionKey;

    return (
      <section className="mb-6">
        <p
          className="duckly-item text-[10px] font-bold uppercase tracking-widest text-zinc-700 mb-3"
          style={{ animationDelay: `${baseDelay}s` }}
        >
          {label}
        </p>
        <div
          className={`flex items-center gap-2 overflow-x-auto pb-2 min-h-[120px] rounded-xl transition-colors px-1 ${sectionOver === sectionKey && isDraggingFromOther ? "bg-zinc-50 outline-dashed outline-2 outline-zinc-200" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setSectionOver(sectionKey); }}
          onDragLeave={() => setSectionOver(null)}
          onDrop={() => { setSectionOver(null); handleSectionDrop(sectionKey); }}
        >
          {items.map((item, i) => (
            <div key={`${item.task}-${i}`} className="flex items-center gap-2">
              <Card
                num={i + 1}
                task={item.task}
                reason={item.reason}
                variant={variant}
                showNum={showNum}
                delay={baseDelay + 0.05 + i * 0.1}
                isDragging={dragState?.section === sectionKey && dragState?.index === i}
                isOver={overState?.section === sectionKey && overState?.index === i}
                onDragStart={() => handleDragStart(sectionKey, i)}
                onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setOverState({ section: sectionKey, index: i }); }}
                onDragLeave={() => setOverState(null)}
                onDrop={() => handleCardDrop(sectionKey, i)}
              />
              {showArrows && i < items.length - 1 && (
                <div className="duckly-item" style={{ animationDelay: `${baseDelay + 0.08 + i * 0.1}s` }}>
                  <ArrowRight />
                </div>
              )}
            </div>
          ))}
          {items.length === 0 && (
            <p className="text-xs text-zinc-300 px-2">drop here</p>
          )}
        </div>
      </section>
    );
  }

  return (
    <main className={`${theme === "dark" ? "dark" : ""} mx-auto w-full max-w-3xl bg-white text-zinc-900 p-5`}>
      {renderSection("DO in this order 🟡", doItems, "blue", "do", true, true, 0.05)}
      {renderSection("Duck for now 🔫", duckItems, "red", "duck", false, false, 0.5)}
    </main>
  );
}
