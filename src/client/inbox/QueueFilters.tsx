import { queues, type Queue } from "./queues";
import { panel } from "../common/ui";
import type { InboxState } from "../hooks/useInbox";
export function QueueFilters({
  rows,
  filter,
  reset,
}: Pick<InboxState, "rows" | "filter" | "reset">) {
  return (
    <nav className="grid grid-cols-2 md:grid-cols-4 gap-3 my-5">
      {(Object.keys(queues) as Queue[]).map((q) => {
        const { icon: Icon, color, name } = queues[q];
        return (
          <button
            key={q}
            onClick={() => reset(q)}
            aria-pressed={q === filter}
            className={
              panel +
              " text-left p-4 flex gap-3 items-center " +
              (q === filter ? "ring-2 ring-teal-600" : "")
            }
          >
            <span className={"rounded-xl p-2.5 hidden sm:block " + color}>
              <Icon size={21} />
            </span>
            <div>
              <div className="font-semibold text-[13px] text-slate-600">
                {name}
              </div>
              <b className="text-2xl">
                {rows.filter((m) => q === "All" || m.route === q).length}
              </b>
            </div>
          </button>
        );
      })}
    </nav>
  );
}
