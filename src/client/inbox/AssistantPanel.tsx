import { isPublicDemo } from "../services/inboxService";
import type { Row, Update } from "../../shared/types";
import type { Analysis } from "../hooks/useAnalysis";
import { Button } from "../common/ui";
export function AssistantPanel({
  message,
  model,
  analysis,
  update,
}: {
  message: Row;
  model: string | null;
  analysis: Analysis;
  update: Update;
}) {
  const { busy, error, insights, ask } = analysis;
  const ai = insights[message.id];
  return (
    <div className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-950 space-y-2">
      <b>AI assistant</b>
      {message.restricted || message.route === "Escalate" ? (
        <p>Excluded from AI analysis for privacy or escalation handling.</p>
      ) : ai ? (
        <>
          <p>
            {ai.intent} · {ai.language}
          </p>
          <p>{ai.summary}</p>
          {ai.draft ? (
            <>
              <p className="bg-white p-3 rounded-lg">{ai.draft}</p>
              <Button onClick={() => update({ reply: ai.draft! })}>
                Use AI draft
              </Button>
            </>
          ) : (
            <p>Manual review only. AI did not suggest wording.</p>
          )}
        </>
      ) : model ? (
        <>
          <p>
            Send this masked message to {model} for a summary
            {message.draft ? " and suggested reply" : ""}.
          </p>
          <Button disabled={!!busy} onClick={() => ask(message.id)}>
            {busy === message.id ? "Analyzing…" : "Analyze with " + model}
          </Button>
          {error?.id === message.id && (
            <p role="alert">
              {error.message} Your original review is unchanged.
            </p>
          )}
        </>
      ) : (
        <p>
          {isPublicDemo
            ? "This demo uses rules and templates. Optional Ollama analysis is available in the server version."
            : "Set OLLAMA_API_KEY in the server’s .env file and restart."}
        </p>
      )}
    </div>
  );
}
