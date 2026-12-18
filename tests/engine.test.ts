import { it, expect } from "vitest";
import { review } from "../src/server/engine";
import sample from "../client-inbox.json";

const result = review(sample);
const find = (id: string) => result.messages.find((row) => row.id === id)!;
it("accounts for every email exactly once and limits drafting", () => {
  expect(result.messages.map((m) => m.id)).toEqual(
    sample.inbox.map((m) => m.id),
  );
  expect(result.messages.filter((m) => m.draft).map((m) => m.id)).toEqual([
    "m04",
    "m05",
    "m09",
    "m10",
    "m17",
    "m19",
    "m24",
  ]);
  expect(
    result.messages.filter((m) => m.route === "Escalate").map((m) => m.id),
  ).toEqual(["m03", "m11", "m20"]);
});
it("masks the phone and withholds warranty documents", () => {
  const serialized = JSON.stringify(result);
  expect(serialized).not.toMatch(/4521 8890|90000 11223/);
  expect(find("m08").restricted).toBe(true);
});
it("does not approximate ticket numbers", () => {
  for (const id of ["m14", "m21"]) expect(find(id).ticket).toBeNull();
});
it("links repeats without generating multiple replies", () => {
  expect(find("m01").related).toEqual(["m07", "m15"]);
  expect(find("m22").related).toEqual(["m12"]);
  expect(find("m12").draft).toBeUndefined();
});
it("uses exact appointment details even with a spaced reference", () => {
  expect(find("m24").draft).toContain(
    "SR-40133 ke liye visit 14 December 2026, 14:00–17:00 IST",
  );
  expect(find("m10").draft).toContain("waiting for a part");
});
it.each(["smoke", "cancel", "Aadhaar", "SR-40118", "refund"])(
  "blocks a valid status request containing %s",
  (extra) => {
    const data = structuredClone(sample);
    data.inbox[4].body += " " + extra;
    const message = review(data).messages[4];
    expect(message.draft).toBeUndefined();
    if (extra === "smoke") expect(message.route).toBe("Escalate");
  },
);
it("rejects duplicated ticket records and stale snapshots", () => {
  const data = structuredClone(sample);
  data.open_tickets_export.tickets.push(data.open_tickets_export.tickets[0]);
  expect(review(data).messages[4].draft).toBeUndefined();
  data.open_tickets_export.exported_at = "2026-12-10T07:00:00+05:30";
  expect(review(data).messages.some((r) => r.draft)).toBe(false);
});
