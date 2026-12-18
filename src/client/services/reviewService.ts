import type { Report, Decision, Suggestion } from "../../shared/types";
export function exportDecisions(
  data: Report,
  edits: Record<string, Decision>,
  insights: Record<string, Suggestion>,
) {
  const a = document.createElement("a");
  const messages = data.messages.map((m) => ({
    ...m,
    ai: insights[m.id] || null,
    review: edits[m.id] || null,
  }));
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ ...data, messages }, null, 2)], {
      type: "application/json",
    }),
  );
  a.download = "kelvin-decisions.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const storageKey = (snapshot: string) => "kelvin-demo-v1-" + snapshot;
const statuses = new Set([
  "",
  "Draft approved",
  "Reviewed",
  "Escalation flagged",
  "Correction recorded",
]);
export function loadDecisions(snapshot: string): Record<string, Decision> {
  try {
    const raw = localStorage.getItem(storageKey(snapshot));
    if (!raw || raw.length > 500000) return {};
    const parsed = JSON.parse(raw);
    const valid: Record<string, Decision> = {};
    for (const [id, item] of Object.entries(parsed)) {
      if (!/^m[0-9]+$/.test(id) || !item || typeof item !== "object") continue;
      const { status, note, reply } = item as Partial<Decision>;
      if (
        typeof status === "string" &&
        statuses.has(status) &&
        typeof note === "string" &&
        note.length <= 4000 &&
        typeof reply === "string" &&
        reply.length <= 4000
      )
        valid[id] = { status, note, reply };
    }
    return valid;
  } catch {
    return {};
  }
}
export function saveDecisions(
  snapshot: string,
  edits: Record<string, Decision>,
) {
  try {
    localStorage.setItem(storageKey(snapshot), JSON.stringify(edits));
    return true;
  } catch {
    return false;
  }
}
