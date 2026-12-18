import type { RequestHandler } from "express";
import { createHash } from "node:crypto";
import type { Plugin } from "vite";

const commonPolicy =
  "default-src 'none'; base-uri 'none'; object-src 'none'; form-action 'none'; img-src 'self'; style-src 'self'; frame-src 'none'; worker-src 'none'; script-src-attr 'none'";
const serverPolicy =
  commonPolicy +
  "; connect-src 'self'; script-src 'self'; frame-ancestors 'none'";

// Pages shares its origin with other repositories. Authorize only this build's bundle.
export function secureDemo(): Plugin {
  return {
    name: "secure-demo",
    transformIndexHtml: {
      order: "post",
      handler(html, { bundle }) {
        if (!bundle) throw new Error("Expected a production bundle");
        const hashes: string[] = [];
        const secured = html.replace(
          /<(script|link)\b[^>]*?(?:src|href)="\.\/(assets\/[^"]+\.(?:js|css))"[^>]*>/g,
          (tag, element, path) => {
            const asset = bundle[path];
            if (!asset) throw new Error("Missing asset " + path);
            const hash =
              "sha384-" +
              createHash("sha384")
                .update(asset.type === "chunk" ? asset.code : asset.source)
                .digest("base64");
            if (element === "script") hashes.push("'" + hash + "'");
            return tag.replace(
              "<" + element,
              "<" + element + ' integrity="' + hash + '"',
            );
          },
        );
        if (hashes.length !== 1)
          throw new Error("Expected one application entry");
        const policy =
          commonPolicy + "; connect-src 'none'; script-src " + hashes[0];
        return secured.replace(
          "<head>",
          '<head>\n    <meta http-equiv="Content-Security-Policy" content="' +
            policy +
            '">',
        );
      },
    },
  };
}

export const securityHeaders: RequestHandler = (req, res, next) => {
  res.set({
    "Content-Security-Policy": serverPolicy,
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
  });
  if (
    req.headers.host !== "127.0.0.1:4173" ||
    req.get("Sec-Fetch-Site") === "cross-site"
  )
    return res.sendStatus(403);
  next();
};

// This is a single-user loopback server. Bound total calls, including failed retries.
export function analysisLimit(max = 30, windowMs = 60000): RequestHandler {
  let reset = 0,
    count = 0;
  return (req, res, next) => {
    if (
      req.headers.origin !== "http://127.0.0.1:4173" ||
      req.get("X-Kelvin") !== "review"
    )
      return res.sendStatus(403);
    const now = Date.now();
    if (now >= reset) {
      reset = now + windowMs;
      count = 0;
    }
    if (++count > max) {
      res.set("Retry-After", String(Math.ceil((reset - now) / 1000)));
      return res.sendStatus(429);
    }
    next();
  };
}
