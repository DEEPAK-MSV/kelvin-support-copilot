import { RotateCcw, ArrowUpRight, CheckCircle2 } from "lucide-react";
import type { Row, Decision, Update } from "../../shared/types";
import { TextField, Button } from "../common/ui";
export function ReviewForm({
  message,
  saved,
  current,
  update,
}: {
  message: Row;
  saved: boolean;
  current: Decision;
  update: Update;
}) {
  return (
    <>
      {message.draft && (
        <TextField
          maxLength={4000}
          title="Suggested reply"
          rows={3}
          value={current.reply}
          onChange={(e) => update({ reply: e.target.value })}
        />
      )}
      <TextField
        maxLength={4000}
        title="Reviewer note"
        rows={2}
        placeholder="Add a correction, owner or handoff details…"
        value={current.note}
        onChange={(e) => update({ note: e.target.value })}
      />
      <div className="flex flex-wrap gap-2">
        {current.status ? (
          <>
            <b className="self-center text-sm text-teal-700">
              {current.status}
            </b>
            <Button onClick={() => update({ status: "" })}>
              <RotateCcw size={15} />
              Reopen
            </Button>
          </>
        ) : (
          <>
            <Button
              primary
              disabled={!!message.draft && !current.reply.trim()}
              onClick={() =>
                update({
                  status: message.draft
                    ? "Draft approved"
                    : message.route === "Escalate"
                      ? "Escalation flagged"
                      : "Reviewed",
                })
              }
            >
              {message.route === "Escalate" ? (
                <ArrowUpRight size={16} />
              ) : (
                <CheckCircle2 size={16} />
              )}
              {message.draft
                ? "Approve draft"
                : message.route === "Escalate"
                  ? "Flag escalation"
                  : "Mark reviewed"}
            </Button>
            {message.route !== "Escalate" && (
              <Button onClick={() => update({ status: "Escalation flagged" })}>
                Flag escalation
              </Button>
            )}
            <Button
              disabled={!current.note.trim()}
              title="Add a correction in the note first"
              className="disabled:opacity-45"
              onClick={() => update({ status: "Correction recorded" })}
            >
              Record correction
            </Button>
          </>
        )}
      </div>
      <p className="text-xs text-slate-500">
        {saved
          ? "Edits stay in this browser."
          : "Storage unavailable. Export edits before refreshing."}{" "}
        Nothing is sent.
      </p>
    </>
  );
}
