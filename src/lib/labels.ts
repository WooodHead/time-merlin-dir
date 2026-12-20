import type { SiteLocale } from "./i18n-prefix-seo";
import type { Messages } from "./i18n/en";

export const CATEGORY_LABELS: Record<string, { en: string; zh: string }> = {
  "agency-time-billing": { en: "Agency time & billing", zh: "代理工时与开票" },
  "team-timers": { en: "Team time trackers", zh: "团队工时追踪" },
  "pm-embedded": { en: "PM-embedded trackers", zh: "项目管理内嵌" },
  "resource-psa": { en: "Resource & PSA suites", zh: "资源与服务管理" },
  "desktop-auto": { en: "Auto & desktop capture", zh: "自动与桌面采集" },
  "workforce-clock": { en: "Workforce & field clocks", zh: "外勤与班次打卡" },
  "invoicing-portals": { en: "Invoicing & client portals", zh: "开票与客户门户" },
  "oss-self-hosted": { en: "Open source & self-hosted", zh: "开源与自建方案" },
  "dev-cli-timers": { en: "Developer & IDE timers", zh: "开发与命令行计时" },
  "legal-practice": { en: "Legal & accounting time", zh: "律所与会计工时" },
};

export function getCategoryLabel(key: string, fallback: string, locale: SiteLocale): string {
  const row = CATEGORY_LABELS[key];
  if (!row) return fallback;
  return locale === "zh" || locale === "zh-tw" ? row.zh : row.en;
}

export function getBillingModelLabel(model: string, t: Messages): string {
  if (model === "per-seat") return t.modelSeat;
  if (model === "seat-minimum") return t.modelMinimum;
  if (model === "free-unlimited") return t.modelFree;
  if (model === "self-hosted-oss") return t.modelOss;
  return t.modelAll;
}

export function formatMoney(amount: number | null): string {
  if (amount === null || !Number.isFinite(amount)) return "—";
  if (amount === 0) return "$0";
  if (amount >= 1000) return `$${Math.round(amount).toLocaleString("en-US")}`;
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2).replace(/\.00$/, "")}`;
}

export function formatTemplate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}
