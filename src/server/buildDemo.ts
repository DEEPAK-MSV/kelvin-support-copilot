import { build } from "vite";
import tailwind from "@tailwindcss/vite";
import { report } from "./replay";

// Bundle the synthetic replay only. The hosted demo has no server or secrets.
await build({
  base: "./",
  publicDir: false,
  plugins: [tailwind()],
  define: { __PUBLIC_INBOX__: JSON.stringify({ ...report, model: null }) },
});
