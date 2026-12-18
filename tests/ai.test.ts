import { expect, it } from "vitest";

import { inputFor, ollama, validate } from "../src/server/ai";
import { review } from "../src/server/engine";
import sample from "../client-inbox.json";
const rows = review(sample).messages;
const answer = {
  intent: "Service status",
  language: "English",
  routine: true,
  summary: "The customer wants an update.",
  opening: "Hello, thanks for reaching out.",
};
it("blocks restricted and escalated data before requesting inference", () => {
  for (const i of [2, 7, 10, 19]) expect(() => inputFor(rows[i])).toThrow();
});
it("never promotes a hold or accepts a conflicting claim", () => {
  for (const row of rows.filter((r) => r.route === "Review" && !r.restricted))
    expect(validate(row, answer).draft).toBeNull();
  for (const opening of [
    "Confirmed for tomorrow.",
    "Call 123456",
    "Visit booked!",
  ])
    expect(validate(rows[4], { ...answer, opening }).draft).toBeNull();
  expect(validate(rows[4], { ...answer, routine: false }).draft).toBeNull();
  expect(() => validate(rows[4], {})).toThrow();
});
it("calls hosted Ollama with masked input and validates its draft", async () => {
  const data = await ollama(rows[4], "mock", async (url, init) => {
    expect(url).toBe("https://ollama.com/api/chat");
    expect(new Headers(init?.headers).get("authorization")).toBe("Bearer mock");
    expect(String(init?.body)).not.toContain("SR-40087");
    return Response.json({ message: { content: JSON.stringify(answer) } });
  });
  expect(data.model).toBe("gpt-oss:20b");
  expect(data.draft).toContain("SR-40087 on 12 December 2026, 14:00–17:00 IST");
});
it("rejects invalid Ollama replies and blocks restricted messages before network access", async () => {
  const invalid = async () =>
    Response.json({ message: { content: "not JSON" } });
  await expect(ollama(rows[4], "mock", invalid)).rejects.toThrow();
  await expect(ollama(rows[7], "mock", invalid)).rejects.toThrow("Blocked");
  await expect(
    ollama(rows[4], "mock", async () => new Response(null, { status: 401 })),
  ).rejects.toThrow();
});
