import { afterEach, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { Request, Response } from "express";
import { MessageDetails } from "../src/client/inbox/MessageDetails";
import {
  loadDecisions,
  saveDecisions,
} from "../src/client/services/reviewService";
import { analysisLimit, securityHeaders } from "../src/server/security";
import { review } from "../src/server/engine";
import sample from "../client-inbox.json";

afterEach(() => {
  vi.unstubAllGlobals();
});
it("renders markup in customer messages as literal text", () => {
  const row = review(sample).messages[0];
  const html = renderToStaticMarkup(
    <MessageDetails
      message={{
        ...row,
        subject: "<b>subject</b>",
        body: "<script>text</script>",
      }}
      onRelated={() => {}}
    />,
  );
  expect(html).toContain("&lt;script&gt;text&lt;/script&gt;");
  expect(html).toContain("&lt;b&gt;subject&lt;/b&gt;");
  expect(html).not.toContain("<script>");
});
it("discards malformed storage and ignores unexpected fields and invalid decisions", () => {
  const getItem = vi
    .fn()
    .mockReturnValueOnce("{")
    .mockReturnValueOnce(
      JSON.stringify({
        m01: { status: "Reviewed", note: "ok", reply: "", extra: 42 },
        m02: { status: "bogus", note: "", reply: "" },
        m03: { status: "", note: "x".repeat(4001), reply: "" },
      }),
    );
  vi.stubGlobal("localStorage", {
    getItem,
    setItem: () => {
      throw Error("Quota");
    },
  });
  expect(loadDecisions("day")).toEqual({});
  expect(loadDecisions("day")).toEqual({
    m01: { status: "Reviewed", note: "ok", reply: "" },
  });
  expect(saveDecisions("day", {})).toBe(false);
});
function context() {
  const req = {
    headers: { host: "127.0.0.1:4173", origin: "http://127.0.0.1:4173" },
    get: (name: string) => (name === "X-Kelvin" ? "review" : undefined),
  } as unknown as Request;
  const res = { set: vi.fn(), sendStatus: vi.fn() } as unknown as Response;
  return { req, res, next: vi.fn() };
}
it("rejects unexpected hosts and sends frame, script and caching policies", () => {
  const { req, res, next } = context();
  req.headers.host = "example.invalid";
  securityHeaders(req, res, next);
  expect(next).not.toHaveBeenCalled();
  expect(res.sendStatus).toHaveBeenCalledWith(403);
  expect(res.set).toHaveBeenCalledWith(
    expect.objectContaining({
      "Cache-Control": "no-store",
      "Content-Security-Policy": expect.stringContaining(
        "frame-ancestors 'none'",
      ),
    }),
  );
});
it("checks origin before counting requests and limits repeated analysis", () => {
  const { req, res, next } = context();
  const limit = analysisLimit(1);
  const original = req.headers.origin;
  req.headers.origin = "https://example.invalid";
  limit(req, res, next);
  expect(res.sendStatus).toHaveBeenCalledWith(403);
  req.headers.origin = original;
  limit(req, res, next);
  limit(req, res, next);
  expect(next).toHaveBeenCalledTimes(1);
  expect(res.sendStatus).toHaveBeenCalledWith(429);
});
