import { useState } from "react";
import type { Decision, Report, Row } from "../../shared/types";
import type { Queue } from "../inbox/queues";
import { loadDecisions, saveDecisions } from "../services/reviewService";
const score = (message: Row) =>
  message.category === "Product safety"
    ? 0
    : message.route === "Escalate"
      ? 1
      : message.restricted
        ? 2
        : message.category === "Dispatch"
          ? 3
          : 4;
export function useInbox(data: Report) {
  const [edits, setEdits] = useState<Record<string, Decision>>(() =>
    loadDecisions(data.snapshot),
  );
  const [saved, setSaved] = useState(true);
  const [filter, setFilter] = useState<Queue>("All");
  const [query, search] = useState("");
  const [selected, select] = useState("");
  const [pending, setPending] = useState(false);
  const rows = [...data.messages].sort((a, b) => score(a) - score(b));
  const done = (message: Row) => !!edits[message.id]?.status;
  const visible = rows.filter(
    (message) =>
      (filter === "All" || message.route === filter) &&
      (!pending || !done(message)) &&
      [
        message.id,
        message.subject,
        message.category,
        message.body,
        ...message.refs,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const message =
    visible.find((message) => message.id === selected) || visible[0];
  const current =
    message &&
    (edits[message.id] || { status: "", note: "", reply: message.draft || "" });
  function update(change: Partial<Decision>) {
    const next = {
      ...edits,
      [message.id]: { ...current, status: "", ...change },
    };
    setSaved(saveDecisions(data.snapshot, next));
    setEdits(next);
  }
  function reset(q: Queue, id = "") {
    setFilter(q);
    search("");
    select(id);
    setPending(false);
    document.querySelector("#messages")?.scrollTo(0, 0);
  }
  return {
    saved,
    rows,
    visible,
    done,
    message,
    current,
    update,
    reset,
    filter,
    query,
    search,
    select,
    pending,
    setPending,
    edits,
  };
}
export type InboxState = ReturnType<typeof useInbox>;
