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
export function loadDecisions(snapshot: string): Record<string, Decision> {
  return JSON.parse(localStorage.getItem(storageKey(snapshot)) || "{}");
}
export function saveDecisions(
  snapshot: string,
  edits: Record<string, Decision>,
) {
  localStorage.setItem(storageKey(snapshot), JSON.stringify(edits));
}
