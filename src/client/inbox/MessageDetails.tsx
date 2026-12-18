import { Ticket, Clock3 } from "lucide-react";
import type { Row } from "../../shared/types";
import { time } from "../common/time";
import { queues } from "./queues";
export function MessageDetails({
  message,
  onRelated,
}: {
  message: Row;
  onRelated: (id: string) => void;
}) {
  const ticket = message.ticket;
  const Icon = queues[message.route].icon;
  return (
    <>
      <div>
        <div className="flex gap-2 items-center text-xs text-slate-500">
          <Clock3 size={14} />
          {message.id} · {time(message.received)} IST{" "}
          {message.restricted && " · Restricted"}
          <span
            className={
              "ml-auto px-2 py-1 rounded-md font-semibold " +
              queues[message.route].color
            }
          >
            {message.category}
          </span>
        </div>
        <h2 className="font-bold text-xl mt-2">{message.subject}</h2>
        <p className="mt-2 leading-relaxed text-slate-700">{message.body}</p>
      </div>
      {!!message.refs.length && (
        <div className="text-sm border-y border-slate-200 py-3 space-y-2">
          <div className="flex items-center flex-wrap gap-2">
            <Ticket size={17} />
            <b>{message.refs.join(", ")}</b>
            {ticket ? (
              <>
                {ticket.product} · {ticket.status.replaceAll("_", " ")}{" "}
                {ticket.visit_date &&
                  " · " + ticket.visit_date + " " + ticket.slot + " IST"}
              </>
            ) : (
              "No unique match"
            )}
          </div>
          {!!message.related.length && (
            <div>
              Same reference{" "}
              {message.related.map((id) => (
                <button
                  key={id}
                  className="mx-1 font-semibold text-teal-700 underline"
                  onClick={() => onRelated(id)}
                >
                  {id}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <div
        className={
          "p-4 rounded-xl text-sm leading-relaxed " +
          queues[message.route].color
        }
      >
        <b className="flex gap-2 items-center">
          <Icon size={17} />
          {message.route === "Escalate"
            ? "Escalate to a lead"
            : message.route === "Draft"
              ? "Draft for approval"
              : "Manual review"}
        </b>
        <p className="mt-1">
          {message.reason} {message.next}
        </p>
      </div>
    </>
  );
}
