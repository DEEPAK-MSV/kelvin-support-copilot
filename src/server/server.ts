import express from "express";
import { createAnalysisService } from "./services/analysisService";
import { build } from "vite";
import tailwind from "@tailwindcss/vite";
import { report } from "./replay";

const analysis = createAnalysisService(
  report.messages,
  process.env.OLLAMA_API_KEY?.trim(),
);
await build({ plugins: [tailwind()], publicDir: false });
const app = express();
app.get("/api/inbox", (_, res) =>
  res.json({
    ...report,
    model: analysis.model,
  }),
);
app.post("/api/analysis/:id", async (req, res) => {
  if (
    req.headers.origin !== "http://127.0.0.1:4173" ||
    req.get("X-Kelvin") !== "review"
  )
    return res.sendStatus(403);
  const result = await analysis.get(req.params.id);
  if (result.status === 200) res.json(result.data);
  else res.sendStatus(result.status);
});
app.use(express.static("dist"));
app.listen(4173, "127.0.0.1", () => console.log("Open http://127.0.0.1:4173"));
