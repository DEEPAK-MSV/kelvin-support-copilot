import { eligible, ollama, cloudModel } from "../ai";
import type { Row } from "../../shared/types";

export function createAnalysisService(
  rows: Row[],
  key?: string,
  analyze = ollama,
) {
  const records = new Map(rows.map((row) => [row.id, row]));
  const cache = new Map<string, ReturnType<typeof ollama>>();
  return {
    model: key ? "Ollama Cloud · " + cloudModel : null,
    async get(id: string) {
      const row = records.get(id);
      if (!row || !eligible(row)) return { status: 403 } as const;
      if (!key) return { status: 503 } as const;
      try {
        // Share in-flight requests and keep only successful results.
        const result = cache.get(id) ?? analyze(row, key);
        cache.set(id, result);
        return { status: 200, data: await result } as const;
      } catch {
        cache.delete(id);
        return { status: 502 } as const;
      }
    },
  };
}
