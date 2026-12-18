import { Download } from "lucide-react";
import { Button } from "../common/ui";
import { time } from "../common/time";
export function ReviewToolbar({
  snapshot,
  reviewed,
  total,
  download,
}: {
  snapshot: string;
  reviewed: number;
  total: number;
  download: () => void;
}) {
  const date = new Date(snapshot).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="font-bold tracking-tight text-3xl">
          Support inbox review
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Synthetic demo · {date} · Ticket snapshot at {time(snapshot)} IST
        </p>
      </div>
      <div className="flex items-center gap-5">
        <span className="text-sm text-slate-600">
          {reviewed} of {total} reviewed
        </span>
        <Button onClick={download}>
          <Download size={16} />
          Export decisions
        </Button>
      </div>
    </div>
  );
}
