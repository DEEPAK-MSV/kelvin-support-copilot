import { Inbox, ClipboardList, TriangleAlert, FilePenLine } from "lucide-react";
export const queues = {
  All: {
    name: "All messages",
    icon: Inbox,
    color: "bg-slate-100 text-slate-700",
  },
  Escalate: {
    name: "Escalations",
    icon: TriangleAlert,
    color: "bg-rose-50 text-rose-700",
  },
  Review: {
    name: "Needs review",
    icon: ClipboardList,
    color: "bg-amber-50 text-amber-800",
  },
  Draft: {
    name: "Drafts ready",
    icon: FilePenLine,
    color: "bg-teal-50 text-teal-800",
  },
};
export type Queue = keyof typeof queues;
