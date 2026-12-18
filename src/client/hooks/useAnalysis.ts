import { useState } from "react";
import type { Suggestion } from "../../shared/types";
import { inboxService } from "../services/inboxService";
export function useAnalysis() {
  const [insights, setInsights] = useState<Record<string, Suggestion>>({});
  const [busy, setBusy] = useState("");
  const [error, setError] = useState<{ id: string; message: string } | null>(
    null,
  );
  async function ask(id: string) {
    setBusy(id);
    setError(null);
    try {
      const answer = await inboxService.analyze(id);
      setInsights((prev) => ({ ...prev, [id]: answer }));
    } catch (cause) {
      setError({
        id,
        message: cause instanceof Error ? cause.message : "Analysis failed.",
      });
    } finally {
      setBusy("");
    }
  }
  return { insights, busy, error, ask };
}
export type Analysis = ReturnType<typeof useAnalysis>;
