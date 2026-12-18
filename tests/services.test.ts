import { afterEach, expect, it, vi } from "vitest";
import { inboxService } from "../src/client/services/inboxService";
import { createAnalysisService } from "../src/server/services/analysisService";
import { review } from "../src/server/engine";
import sample from "../client-inbox.json";
const rows = review(sample).messages;
afterEach(() => {
  vi.unstubAllGlobals();
});

it("uses shared headers and encodes message identifiers", async () => {
  const send = vi.fn(async () => Response.json({}));
  vi.stubGlobal("fetch", send);
  await inboxService.analyze("a/b");
  expect(send).toHaveBeenCalledWith(
    "/api/analysis/a%2Fb",
    expect.objectContaining({
      method: "POST",
      headers: expect.objectContaining({ "X-Kelvin": "review" }),
    }),
  );
});
it("rejects HTTP failures, invalid JSON and network errors", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(new Response("bad"))
      .mockRejectedValueOnce(new TypeError()),
  );
  await expect(inboxService.analyze("m05")).rejects.toThrow(
    "AI is unavailable",
  );
  await expect(inboxService.load()).rejects.toThrow("invalid JSON");
  await expect(inboxService.load()).rejects.toThrow("reach the local server");
});
it("blocks restricted messages and missing keys before inference", async () => {
  const infer = vi.fn();
  const service = createAnalysisService(rows, undefined, infer);
  expect((await service.get("m08")).status).toBe(403);
  expect((await service.get("m05")).status).toBe(503);
  expect(infer).not.toHaveBeenCalled();
});
it("allows retries after failure and shares concurrent and cached responses", async () => {
  const infer = vi
    .fn()
    .mockRejectedValueOnce(new Error())
    .mockResolvedValue({ summary: "test" });
  const service = createAnalysisService(rows, "mock", infer);
  expect((await service.get("m05")).status).toBe(502);
  const results = await Promise.all([service.get("m05"), service.get("m05")]);
  expect(results.map((r) => r.status)).toEqual([200, 200]);
  expect(await service.get("m05")).toEqual(results[0]);
  expect(infer).toHaveBeenCalledTimes(2);
});
