import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const mode = process.argv[2] || "verify";
const runner = fileURLToPath(new URL("../../directory-sites-docs/shared/site-verify-runner.mjs", import.meta.url));
const pw = fileURLToPath(new URL("../node_modules/playwright-core", import.meta.url));
const origin = process.env.SITE_ORIGIN || "https://timemerlin.windseed.app";

const opts =
  mode === "integration"
    ? ["--search-term", "Harvest", "--card-selector", "article.tm-row", "--compare-btn", "Compare", "--compare-bar", "Compare (2)", "--extra-route", "/tools/harvest", "--notfound-link", "Return to directory", "--playwright-path", pw]
    : ["--product-id", "time-merlin-dir", "--brand", "TimeMerlin", "--routes", "/,/zh,/ja,/de,/compare,/compare/harvest-vs-toggl-track,/budget,/budget/10-staff-4-viewers-harvest-vs-everhour,/guides,/guides/time-tracking-pricing-models-2026,/pricing,/export,/submit,/account,/privacy,/terms,/refund,/media-credits,/tools/harvest,/tools/toggl-track,/tools/everhour,/tools/kimai"];

const result = spawnSync(process.execPath, [runner, mode, "--origin", origin, ...opts, ...process.argv.slice(3)], { stdio: "inherit" });
process.exit(result.status ?? 1);
