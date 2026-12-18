import { Search, CheckCircle2 } from "lucide-react";
import { panel } from "../common/ui";
import { time } from "../common/time";
import { queues } from "./queues";
import type { InboxState } from "../hooks/useInbox";
export function MessageList({ state }: { state: InboxState }) {
  const { visible, message, query, search, select, pending, setPending, done } =
    state;
  return (
    <aside className={panel + " overflow-hidden"}>
      <div className="p-4">
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 text-slate-500">
          <Search size={17} />
          <input
            className="py-2 w-full text-sm"
            placeholder="Search messages or ticket ID"
            value={query}
            onChange={(e) => {
              search(e.target.value);
              select("");
            }}
          />
        </div>
        <div className="flex justify-between items-center mt-3 text-xs text-slate-600">
          <b>{visible.length} messages</b>
          <label className="flex gap-2">
            <input
              className="accent-teal-700"
              type="checkbox"
              checked={pending}
              onChange={(e) => setPending(e.target.checked)}
            />
            Pending only
          </label>
        </div>
      </div>
      <div id="messages" className="max-h-56 md:max-h-[62vh] overflow-y-auto">
        {visible.map((item) => (
          <button
            key={item.id}
            onClick={() => select(item.id)}
            className={
              "text-left block w-full px-4 py-3 border-t border-slate-100 " +
              (message.id === item.id
                ? "bg-teal-50 shadow-[inset_3px_0_0_#0f9488]"
                : "bg-white")
            }
          >
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span
                className={
                  "text-[11px] font-semibold rounded-md px-2 py-1 " +
                  queues[item.route].color
                }
              >
                {item.category}
              </span>
              {done(item) && (
                <CheckCircle2 size={16} className="text-teal-700" />
              )}
              <span className="ml-auto">
                {item.id} · {time(item.received)}
              </span>
            </div>
            <div className="font-semibold text-[15px] truncate mt-1">
              {item.subject}
            </div>
            <div className="text-sm text-slate-500 truncate">{item.body}</div>
          </button>
        ))}
      </div>
    </aside>
  );
}
