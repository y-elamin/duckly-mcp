import { Button } from "@alpic-ai/ui/components/button";
import { MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useCallTool } from "@/helpers.js";
import Doc from "@/views/components/doc.js";
import DocLink from "@/views/components/doc-link.js";

export default function ToolCall() {
  // useCallTool: invoke a server tool from within the view.
  const { callTool, isPending, data } = useCallTool("brainDump");
  const [prediction, setPrediction] = useState<string | null>(null);

  useEffect(() => {
    if (data) {
      setPrediction(String(data.structuredContent.openingLine));
    }
  }, [data]);

  return (
    <>
      <div className="flex flex-1 flex-col justify-center gap-3">
        <p className="">
          <strong>Tools</strong> can also be triggered from the view:
        </p>
        <div className="flex">
          <Button
            variant="cta"
            loading={isPending}
            icon={<MessageCircle />}
            onClick={() => callTool({
                raw: "hackathon deadline tonight, UI not done, demo script not written, need to test the flow",
                doThisWeek: [
                  { task: "Write demo script", reason: "Do this first — it shapes what you need to build." },
                  { task: "Finish the UI", reason: "Build to the demo, not to perfect." },
                  { task: "Test full flow", reason: "Last 90 minutes before midnight." },
                ],
                duckForNow: [],
                alreadyHandled: [],
                summary: "3 things before midnight. Script → UI → test. In that order.",
              })}
          >
            Brain-dump demo week
          </Button>
        </div>
        <p
          className={`font-mozilla italic text-primary mt-2 ${
            prediction ? "" : "invisible"
          }`}
          aria-hidden={!prediction}
        >
          {prediction || "none"}
        </p>
      </div>
      <Doc>
        Use{" "}
        <DocLink href="https://docs.skybridge.tech/api-reference/use-call-tool">
          useCallTool
        </DocLink>{" "}
        to request tools from within the view.
      </Doc>
    </>
  );
}
