import type { Report, Suggestion } from "../../shared/types";
import { requestJson } from "./http";

declare const __PUBLIC_INBOX__: Report;
export const isPublicDemo = typeof __PUBLIC_INBOX__ !== "undefined";

export const inboxService = {
  load: () =>
    isPublicDemo
      ? Promise.resolve(__PUBLIC_INBOX__)
      : requestJson<Report>("inbox"),
  analyze: (id: string) =>
    requestJson<Suggestion>("analysis/" + encodeURIComponent(id), "POST"),
};
