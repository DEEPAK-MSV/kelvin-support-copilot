import { securityHeaders, analysisLimit } from "./security";
import express from "express";
import { createAnalysisService } from "./services/analysisService";
import { build } from "vite";
import tailwind from "@tailwindcss/vite";
import { report } from "./replay";

const analysis = createAnalysisService(
  report.messages,
  process.env.OLLAMA_API_KEY?.trim(),
);
await build({ plugins: [tailwind()], publicDir: "public" });
const app = express();
app.disable("x-powered-by");
app.use(securityHeaders);
app.get("/api/inbox", (_, res) =>
  res.json({
    ...report,
    model: analysis.model,
  }),
);
app.post("/api/analysis/:id", analysisLimit(), async (req, res) => {
  if (typeof req.params.id !== "string") return res.sendStatus(400);
  const result = await analysis.get(req.params.id);
  if (result.status === 200) res.json(result.data);
  else res.sendStatus(result.status);
});
app.use(express.static("dist"));
app.use((_req, res) => res.sendStatus(404));
app.use(((_err, _req, res, _next) => {
  res.sendStatus(500);
}) as import("express").ErrorRequestHandler);
app.listen(4173, "127.0.0.1", () => console.log("Open http://127.0.0.1:4173"));
