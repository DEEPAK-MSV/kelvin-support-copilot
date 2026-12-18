import { readFileSync, writeFileSync } from "node:fs";
import { review } from "./engine";
export const report = review(
  JSON.parse(readFileSync("client-inbox.json", "utf8")),
);
writeFileSync("results.json", JSON.stringify(report, null, 2) + "\n");
console.log(report.messages.length, "messages processed");
