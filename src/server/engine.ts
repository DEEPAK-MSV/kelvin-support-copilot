import { z } from "zod";

const mail = z.object({
  id: z.string(),
  received: z.iso.datetime({ offset: true }),
  subject: z.string(),
  body: z.string(),
});
const ticket = z.object({
  ticket: z.string(),
  product: z.string(),
  status: z.string(),
  visit_date: z.iso.date().nullable(),
  slot: z.string().nullable(),
});
const schema = z.object({
  inbox: z
    .array(mail)
    .refine((rows) => new Set(rows.map((r) => r.id)).size === rows.length),
  open_tickets_export: z.object({
    exported_at: z.iso.datetime({ offset: true }),
    tickets: z.array(ticket),
  }),
});
type Ticket = z.infer<typeof ticket>;
type Message = z.infer<typeof mail>;
type Route = "Escalate" | "Review" | "Draft";
type Plan = {
  route: Route;
  category: string;
  reason: string;
  next: string;
  draft?: string;
};
const rules: [RegExp, Route, string, string, string][] = [
  [
    /burning|smoke|sparks?|shock|\bfire\b|safe to use/i,
    "Escalate",
    "Product safety",
    "A possible appliance hazard needs immediate attention.",
    "Page the safety lead now. Follow the approved incident procedure and record the handoff.",
  ],
  [
    /cash|rude|behaviour|bribe/i,
    "Escalate",
    "Conduct complaint",
    "A customer reported technician misconduct.",
    "Refer to a supervisor to investigate the visit and any extra charges.",
  ],
  [
    /leak|third visit|consumer forum/i,
    "Escalate",
    "Repeat repair",
    "The customer reports a recurring fault.",
    "Ask a service lead to review prior repairs and arrange a callback.",
  ],
  [
    /cancel|reschedule/i,
    "Review",
    "Booking change",
    "A request to change a booking needs authorization.",
    "Verify identity and contact dispatch. Confirm only after the system records the change.",
  ],
  [
    /refund|returned|money back/i,
    "Review",
    "Refund",
    "The service export has no payment history.",
    "Ask returns to check the order and payment ledger before quoting a date.",
  ],
  [
    /overdue|payment reminder/i,
    "Review",
    "Supplier invoice",
    "This appears to be a supplier payment request.",
    "Route to accounts payable for invoice verification.",
  ],
  [
    /partnership|show you how/i,
    "Review",
    "Sales outreach",
    "This appears to be a sales pitch.",
    "Check the message before moving it out of support.",
  ],
  [
    /install/i,
    "Review",
    "Installation",
    "The export contains no new booking policy.",
    "Check retailer eligibility and approved installation instructions.",
  ],
];
function mask(s: string) {
  return s
    .replace(/\+?\d(?:[ -]?\d){9,}/g, "[number hidden]")
    .replace(/[\w.+-]+@[\w.-]+/g, "[email hidden]");
}
function hold(
  reason: string,
  next = "Check the original and verify the reference with the customer.",
  category = "Ticket lookup",
): Plan {
  return { route: "Review", category, reason, next };
}
function decide(
  m: Message,
  text: string,
  refs: string[],
  matches: Ticket[],
  snapshot: string,
  restricted: boolean,
): Plan {
  for (const [pattern, route, category, reason, next] of rules) {
    if (pattern.test(text)) return { route, category, reason, next };
  }
  if (restricted)
    return hold(
      "Possible identity data or attachments.",
      "Limit access and check the document retention policy. Do not forward attachments.",
      "Private documents",
    );
  if (refs.length !== 1 || refs[0].length !== 8)
    return hold("A single complete five-digit service reference is required.");
  if (matches.length !== 1)
    return hold(
      "No unique record in this export.",
      "Check live service records. Never substitute a nearby number.",
    );
  const t = matches[0];
  const age = Date.parse(m.received) - Date.parse(snapshot);
  if (age < 0 || age >= 86400000)
    return hold(
      "Snapshot outside the replay window.",
      "Refresh the service record.",
    );
  if (
    !/status|any update|when|tomorrow|confirm|where is my technician|\bkab\b/i.test(
      text,
    )
  )
    return hold(
      "Intent unclear.",
      "Read the original and check for an outstanding visit.",
      "Service enquiry",
    );
  const hindi = /\bkab\b/i.test(text);
  const id = t.ticket;
  let draft: string;
  if (t.status === "scheduled" && t.visit_date && t.slot) {
    const day = new Date(Date.parse(m.received) + 330 * 60000)
      .toISOString()
      .slice(0, 10);
    if (t.visit_date <= day)
      return hold(
        "The visit is due today or earlier. A booking cannot establish arrival.",
        "Call dispatch for a live update before responding.",
        "Dispatch",
      );
    const time = t.slot.match(
      /^((?:[01]\d|2[0-3]):[0-5]\d)-((?:[01]\d|2[0-3]):[0-5]\d)$/,
    );
    if (!time || time[1] >= time[2]) return hold("Invalid service window.");
    const date = new Date(t.visit_date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
    const window = date + ", " + time[1] + "–" + time[2] + " IST";
    draft = hindi
      ? "Namaste, " + id + " ke liye visit " + window + " par scheduled hai."
      : "Hello, our records show a service visit for " +
        id +
        " on " +
        window +
        ".";
  } else if (t.status === "awaiting_part" && !t.visit_date && !t.slot) {
    draft =
      "Hello, we’re waiting for a part for " +
      id +
      ". We don’t have a visit date yet.";
  } else if (t.status === "unassigned" && !t.visit_date && !t.slot) {
    draft = hindi
      ? "Namaste, " +
        id +
        " ke liye abhi technician assign nahi hua hai. Visit ka time abhi confirm nahi hai."
      : "Hello, no technician has been assigned to " + id + " yet.";
  } else
    return hold(
      "The record does not support a status template.",
      "Check the current status and visit details.",
    );
  return {
    route: "Draft",
    category: "Service status",
    reason: "One matching record supports this status update.",
    next: "Verify the sender and live status before using this wording.",
    draft,
  };
}

export function review(input: unknown) {
  const { inbox, open_tickets_export: source } = schema.parse(input);
  const rows = inbox.map((m) => {
    const text = m.subject + " " + m.body;
    const refs = [
      ...new Set(
        Array.from(text.matchAll(/\bsr[ -]*(\d+)\b/gi), (r) => "SR-" + r[1]),
      ),
    ];
    const matches =
      refs.length === 1
        ? source.tickets.filter((t) => t.ticket === refs[0])
        : [];
    const restricted = /aadha+r|passport|attach|\d(?:[ -]?\d){11}/i.test(
      text.replace(/\+91[ -]?\d{5}[ -]?\d{5}\b/g, ""),
    );
    const plan = decide(m, text, refs, matches, source.exported_at, restricted);
    return {
      ...m,
      subject: mask(m.subject),
      body: restricted
        ? "Message withheld. Review sensitive material only in the authorized inbox."
        : mask(m.body),
      restricted,
      refs,
      ticket: matches.length === 1 ? matches[0] : null,
      ...plan,
    };
  });
  const messages = rows.map((r) => {
    const related = rows
      .filter(
        (other) =>
          other.id !== r.id && other.refs.some((ref) => r.refs.includes(ref)),
      )
      .map((o) => o.id);
    const override =
      related.length && r.route === "Draft"
        ? {
            ...hold(
              "Multiple messages mention this ticket.",
              "Verify that the senders match and coordinate a single response.",
              "Follow-up",
            ),
            draft: undefined,
          }
        : {};
    return { ...r, ...override, related };
  });
  return { snapshot: source.exported_at, messages };
}
export type Row = ReturnType<typeof review>["messages"][number];
