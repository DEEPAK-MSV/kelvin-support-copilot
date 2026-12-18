import type { Report } from "../shared/types";
import { useAnalysis } from "./hooks/useAnalysis";
import { useInbox } from "./hooks/useInbox";
import { panel } from "./common/ui";
import { Header } from "./common/Header";
import { exportDecisions } from "./services/reviewService";
import { ReviewToolbar } from "./inbox/ReviewToolbar";
import { QueueFilters } from "./inbox/QueueFilters";
import { MessageList } from "./inbox/MessageList";
import { MessageDetails } from "./inbox/MessageDetails";
import { AssistantPanel } from "./inbox/AssistantPanel";
import { ReviewForm } from "./inbox/ReviewForm";
export function App({ data }: { data: Report }) {
  const analysis = useAnalysis();
  const state = useInbox(data);
  const { message, current, update, rows, done, reset, filter } = state;
  return (
    <>
      <Header model={data.model} />
      <main className="max-w-7xl mx-auto p-5 md:px-9 md:py-7">
        <ReviewToolbar
          snapshot={data.snapshot}
          reviewed={rows.filter(done).length}
          total={rows.length}
          download={() => exportDecisions(data, state.edits, analysis.insights)}
        />
        <QueueFilters rows={rows} reset={reset} filter={filter} />
        <div
          data-nosnippet=""
          className="grid md:grid-cols-[35%_1fr] gap-5 items-start"
        >
          <MessageList state={state} />
          {!message ? (
            <div className={panel + " p-8"}>
              No matching messages.{" "}
              <button className="underline" onClick={() => reset("All")}>
                Show all
              </button>
            </div>
          ) : (
            <section
              className={panel + " p-5 md:p-6 space-y-5"}
              key={message.id}
            >
              <MessageDetails
                message={message}
                onRelated={(id) => reset("All", id)}
              />
              <AssistantPanel
                message={message}
                model={data.model}
                analysis={analysis}
                update={update}
              />
              <ReviewForm
                saved={state.saved}
                message={message}
                current={current}
                update={update}
              />
            </section>
          )}
        </div>
      </main>
    </>
  );
}
