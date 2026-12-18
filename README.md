# Kelvin Support Copilot

A local review queue for Kelvin's three support agents. Built with Codex using React, TypeScript, Tailwind, Express and Zod. Optional hosted Ollama Cloud analysis. No key needed for the baseline. No mailbox connection or outbound replies.

[Open the live demo](https://deepak-msv.github.io/kelvin-support-copilot/) · [Client note](CLIENT.md) · [All 24 results](results.json) · [Screen recording](walkthrough.mp4)

The public demo uses the synthetic replay and saves review decisions in your browser. Try the Drafts ready filter and export your edits. Ollama analysis requires the server version below. To rebuild the static site, run `npm run build` after installation and serve the contents of `dist/`.

## Run

Use Node.js 22.12+ with npm. From this folder, run one command on first use.

```sh
npm run demo
```

This installs locked dependencies, replays the sample, builds the UI and starts [the dashboard](http://127.0.0.1:4173). Subsequent starts use `npm start`. Stop with Ctrl+C. The baseline works offline after installation.

- `npm test` runs the Vitest suite.
- `npm run check` checks TypeScript.
- `npm run replay` regenerates results.json without starting a server.

## Hosted AI (optional)

No device needs an Ollama installation or model download. Set OLLAMA_API_KEY in the backend .env file and restart with npm start. Copy .env.example only if .env does not exist.

- Ollama Cloud — set OLLAMA_API_KEY from [Ollama settings](https://ollama.com/settings/keys). This calls gpt-oss:20b at ollama.com/api/chat. The app checks JSON replies against a strict schema. Cloud usage limits may apply.
Each independent backend needs credentials. This demo binds to loopback. For shared browser access, deploy one authenticated backend behind HTTPS and configure its allowed origin first.

Open http://127.0.0.1:4173, select m05 and click Analyze with the configured provider. Use AI draft copies the suggestion into the editor and resets approval. Review wording before accepting. Never commit .env or put the key in client code.

Each click on a new eligible message can incur API charges. Results are cached until server restart. Only the masked subject and body plus an eligibility flag go to the provider. This is sample-specific masking, not a complete privacy filter. Restricted messages and escalations are blocked server-side. Use only the synthetic fixture.

The model classifies intent and language, summarizes the request and can write an acknowledgement. Code inserts ticket facts. AI cannot promote held messages or send replies. Generated text can still be wrong. Invalid responses or network errors leave the baseline intact. Export decisions includes AI results generated in the current page session. The checked-in results and walkthrough show the baseline. Tests simulate the provider without a paid request.

## Try a review

1. Start with m11. Add a handoff note and flag the safety escalation. A person must actually contact the lead.
2. Open Drafts ready and select m05. Check the slot, edit the wording and approve. Approval records a decision only.
3. Under All messages, search for SR-40112. Follow the related IDs. One reference does not establish a shared sender.
4. To correct a route, enter the correct owner or action in the note and choose Record correction. Use Pending only to work through the queue. Editing a reviewed item reopens it.
5. Export decisions downloads the entire batch with original recommendations, edited replies and notes. Reviews stay in local storage for this browser, origin and snapshot. Clear site data to reset. Use synthetic data only.

## Project layout

| Directory | Responsibility |
| --- | --- |
| [src/client/common](src/client/common) | Reusable buttons, text fields, header and time formatting |
| [src/client/inbox](src/client/inbox) | Queue filters, message list, details, assistant, review form |
| [src/client/hooks](src/client/hooks) | Selection, filters, saved decisions and AI request state |
| [src/client/services](src/client/services) | Shared HTTP handling, inbox API, saved decisions and export |
| [src/server/services](src/server/services) | Analysis eligibility, request deduplication, caching and retry handling |
| [src/shared](src/shared) | TypeScript contracts shared across the dashboard and API |
| [src/server](src/server) | HTTP routes, inbox replay, triage rules and Ollama client |
| [tests](tests) | Vitest coverage of triage and AI safeguards |

## How it works

[replay.ts](src/server/replay.ts) loads the [supplied fixture](client-inbox.json). [engine.ts](src/server/engine.ts) validates the input, checks for risk and non-service requests, and joins normalized references to unique records. Only explicit status enquiries with a supported ticket state qualify for a template. A second pass suppresses drafts on shared references. [server.ts](src/server/server.ts) serves the processed report and compiled UI on loopback. [App.tsx](src/client/App.tsx) handles review and export.

| Decision | Count | Examples |
|---|---:|---|
| Escalate | 3 | Microwave hazard, recurring leak, alleged cash demand |
| Review | 14 | Same-day dispatch, refund, incomplete ID, sensitive document |
| Draft | 7 | Future appointment, awaiting a part, unassigned technician |

The brief says Thursday. The timestamps say Friday 11 December 2026, so replay uses those timestamps and assumes IST for appointment slots. Two records are closed despite the export name. Historical drafts use message time, never today's date. The 24-hour snapshot cutoff is a demo assumption. Even a recent export cannot verify arrival or ownership.

## What I would change

Rules make decisions reproducible on this small fixture. They can miss mixed requests, unfamiliar languages and sensitive details. The masking covers examples in this sample only. I would first compare against a separate week labelled by agents. Track missed escalations, wrong appointment details, corrections and handling time. Treat any dangerous miss as a reason to pause expansion. Compare the optional model against that baseline before expanding its use.

## At 1,800 messages a week

Use a durable queue keyed by mailbox message ID, a live ticket lookup, sender verification and restricted storage. Send urgent cases to an acknowledged on-call queue. Retry transient failures and surface unresolved items to people. Replace browser storage with authenticated shared review history. Keep a manual fallback and a switch to disable sending.

At an assumed minute per review, 1,800 messages take 30 staff hours per week, or 10 per agent before follow-up. At an illustrative ₹300/hour that is ₹9,000 per week. The rules incur ₹0 in model fees. Optional Ollama Cloud usage is extra and depends on selected messages and token counts. Budgeting ₹2,000/month for a small internal service and backups gives roughly ₹41,000/month including review time (52 weeks per year). This is a planning assumption, excluding integration, support and resolution work. One sample cannot predict savings.

## Security and public demo

This is a synthetic demonstration. Never publish real inboxes, keys or review exports. The public build embeds the fixture and disables network connections from scripts. It pins its script with a SHA-384 content security policy and verifies the JS and CSS assets using subresource integrity. React renders untrusted content as text. The public page includes a canonical URL, social preview and sitemap. Search snippets exclude the message workspace where supported.

The optional Express server binds to loopback, checks the host and analysis request origin, limits analysis to 30 calls per minute and sends anti-framing, no-store and noindex headers. GitHub Pages cannot apply those custom response headers. Browser storage is shared by origin, including other Pages projects under the same domain. Use only sample data and export edits before clearing site data.

These controls follow [OWASP XSS guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html) and [OWASP CSP guidance](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html). They do not constitute a security audit. A real deployment needs authenticated users, authorization, separate origins and an appropriate retention policy.
