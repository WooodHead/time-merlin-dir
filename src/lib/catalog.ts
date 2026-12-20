import rawCatalog from "../data/catalog.json";

export type BillingModel = "per-seat" | "seat-minimum" | "free-unlimited" | "self-hosted-oss";
export type BillingCycle = "annual" | "monthly";

export interface ToolPricing {
  billingModel: BillingModel;
  priceLabel: string;
  planName: string;
  pricingUrl: string;
  annualDiscountPct: number;
  hasPublishedMonthly: boolean;
  note: string;
  freeTierSummary: string;
  ossLicense?: string;
  githubStars?: number;
  /** Per-seat USD rate on annual billing */
  seatAnnual?: number;
  /** Per-seat USD rate on monthly billing (if published) */
  seatMonthly?: number;
  /** Minimum billable seats when on paid plan */
  minSeats?: number;
  /** Flat base monthly fee added to per-seat charges (e.g. Buddy Punch $19/mo) */
  baseFeeMonthly?: number;
  baseFeeAnnual?: number;
  /** Flat bundle price for up to maxFlatSeats (e.g. ActiveCollab 3 seats, ProofHub 100 seats, Basecamp) */
  flatTiers?: Array<{ maxSeats: number; annual: number; monthly?: number }>;
  /** Free up to N tracked seats (if staff <= freeMaxSeats, cost is $0) */
  freeMaxSeats?: number;
  /** Free client/guest viewer seats included; 0 means unlimited free viewers */
  freeViewers?: number;
  /** Monthly USD charged per extra client/guest viewer beyond freeViewers */
  viewerSeatAnnual?: number;
  /** Whether built-in client invoicing is included in quoted tier */
  includesInvoicing?: boolean;
}

export interface TimeTool {
  slug: string;
  name: string;
  category: string;
  categoryKey: string;
  website: string;
  pricingUrl: string;
  summary: string;
  billingModel: BillingModel;
  priced: boolean;
  priceLabel: string;
  planName: string;
  freeTierSummary: string;
  note: string;
  sourceChecked: string;
  logo: string;
  preview: string;
  pricing?: ToolPricing;
  ossLicense?: string;
  githubStars?: number;
}

export interface CostEstimate {
  monthlyUsd: number | null;
  annualUsd: number | null;
  billedSeats: number;
  tierLabel: string;
  overCap: boolean;
}

const DEFAULT_CHECKED = "2026-12-20";
const DEFAULT_PRICE_LABEL = "Quote / check vendor";
const CATEGORY_NAMES: Record<string, string> = {
  "agency-time-billing": "Agency time & billing",
  "team-timers": "Team time trackers",
  "pm-embedded": "PM-embedded trackers",
  "resource-psa": "Resource & PSA suites",
  "desktop-auto": "Auto & desktop capture",
  "workforce-clock": "Workforce & field clocks",
  "invoicing-portals": "Invoicing & client portals",
  "oss-self-hosted": "Open source & self-hosted",
  "dev-cli-timers": "Developer & IDE timers",
  "legal-practice": "Legal & accounting time",
};

export const items = (
  rawCatalog as Array<Partial<TimeTool> & Pick<TimeTool, "slug" | "name" | "categoryKey" | "website" | "summary">>
).map((raw): TimeTool => {
  const p = raw.pricing;
  return {
    ...raw,
    category: raw.category ?? CATEGORY_NAMES[raw.categoryKey] ?? "Team time trackers",
    billingModel: raw.billingModel ?? p?.billingModel ?? "per-seat",
    priced: Boolean(raw.priced ?? p),
    pricingUrl: raw.pricingUrl ?? p?.pricingUrl ?? raw.website,
    priceLabel: raw.priceLabel ?? p?.priceLabel ?? DEFAULT_PRICE_LABEL,
    planName: raw.planName ?? p?.planName ?? "",
    freeTierSummary: raw.freeTierSummary ?? p?.freeTierSummary ?? "",
    note: raw.note ?? p?.note ?? "",
    ossLicense: raw.ossLicense ?? p?.ossLicense,
    githubStars: raw.githubStars ?? p?.githubStars,
    sourceChecked: raw.sourceChecked ?? DEFAULT_CHECKED,
    logo: raw.logo ?? `/media/items/logos/${raw.slug}.png`,
    preview: raw.preview ?? `/media/items/previews/${raw.slug}.jpg`,
  };
});

export const pricedItems = items.filter((item) => item.priced && item.pricing);
export const itemBySlug = new Map(items.map((item) => [item.slug, item]));

export function getLogoPath(item: Pick<TimeTool, "logo" | "slug">): string {
  return item.logo || `/media/items/logos/${item.slug}.png`;
}

export function getPreviewPath(item: Pick<TimeTool, "preview" | "slug">): string {
  return item.preview || `/media/items/previews/${item.slug}.jpg`;
}

function cycleSeatRate(annual: number, monthly: number | undefined, discountPct: number, cycle: BillingCycle): number {
  if (cycle === "annual") return annual;
  if (monthly !== undefined) return monthly;
  if (discountPct > 0) return Math.round((annual / (1 - discountPct / 100)) * 100) / 100;
  return annual;
}

export function estimateTimeCost(
  tool: TimeTool,
  staffRaw: number,
  viewersRaw: number,
  cycle: BillingCycle = "annual",
): CostEstimate {
  const staff = Math.max(1, Math.min(200, Math.round(staffRaw || 10)));
  const viewers = Math.max(0, Math.min(100, Math.round(viewersRaw || 0)));
  const p = tool.pricing;

  if (!p) {
    return { monthlyUsd: null, annualUsd: null, billedSeats: staff, tierLabel: "Quote required", overCap: false };
  }
  if (p.billingModel === "self-hosted-oss") {
    return { monthlyUsd: 0, annualUsd: 0, billedSeats: staff, tierLabel: p.ossLicense || "Self-hosted", overCap: false };
  }

  // Pure free-forever unlimited staff option (only when seatAnnual is 0 and no flatTiers)
  if (p.seatAnnual === 0 && !p.flatTiers) {
    return { monthlyUsd: 0, annualUsd: 0, billedSeats: staff, tierLabel: "Free unlimited", overCap: false };
  }

  // Free plan cutoff check (when no viewers trigger paid features)
  if (p.freeMaxSeats !== undefined && staff <= p.freeMaxSeats && viewers === 0) {
    return { monthlyUsd: 0, annualUsd: 0, billedSeats: staff, tierLabel: `Free ≤${p.freeMaxSeats} seats`, overCap: false };
  }

  // Flat-fee bundle plans (e.g., ProofHub, Basecamp, Tick)
  if (p.flatTiers && p.flatTiers.length > 0 && p.seatAnnual === undefined) {
    const hit = p.flatTiers.find((t) => staff <= t.maxSeats);
    if (!hit) {
      const cap = p.flatTiers[p.flatTiers.length - 1].maxSeats;
      return { monthlyUsd: null, annualUsd: null, billedSeats: staff, tierLabel: `>${cap} seats (custom)`, overCap: true };
    }
    const mo = cycle === "annual" ? hit.annual : (hit.monthly ?? Math.round((hit.annual / Math.max(0.5, 1 - p.annualDiscountPct / 100)) * 100) / 100);
    return {
      monthlyUsd: Math.round(mo * 100) / 100,
      annualUsd: Math.round(mo * 12 * 100) / 100,
      billedSeats: staff,
      tierLabel: `Flat ≤${hit.maxSeats} seats`,
      overCap: false,
    };
  }

  const rate = cycleSeatRate(p.seatAnnual ?? 0, p.seatMonthly, p.annualDiscountPct, cycle);
  const viewerRate = p.viewerSeatAnnual !== undefined
    ? cycleSeatRate(p.viewerSeatAnnual, undefined, p.annualDiscountPct, cycle)
    : 0;
  const minSeats = p.minSeats ?? 1;
  const extraViewers = p.freeViewers === undefined ? 0 : Math.max(0, viewers - p.freeViewers);
  const billableStaff = Math.max(minSeats, staff);
  const billedSeats = billableStaff + (viewerRate > 0 ? extraViewers : 0);

  let baseFee = 0;
  if (cycle === "annual" && p.baseFeeAnnual !== undefined) baseFee = p.baseFeeAnnual;
  else if (p.baseFeeMonthly !== undefined) baseFee = p.baseFeeMonthly;

  let monthly = baseFee + billableStaff * rate + (viewerRate > 0 ? extraViewers * viewerRate : 0);

  // Special included bundle base (e.g., ActiveCollab 3 seats included for flat $12.50/mo)
  if (p.flatTiers && p.flatTiers.length > 0 && p.seatAnnual !== undefined) {
    const bundle = p.flatTiers[0];
    if (staff <= bundle.maxSeats) {
      monthly = cycle === "annual" ? bundle.annual : (bundle.monthly ?? bundle.annual);
    }
  }

  monthly = Math.round(monthly * 100) / 100;
  const tierLabel = minSeats > staff
    ? `Min ${minSeats} seats`
    : viewerRate > 0 && extraViewers > 0
      ? `${billableStaff} staff + ${extraViewers} viewers`
      : baseFee > 0
        ? `Base $${baseFee} + ${billableStaff} seats`
        : `${billableStaff} seats`;

  return {
    monthlyUsd: monthly,
    annualUsd: Math.round(monthly * 12 * 100) / 100,
    billedSeats,
    tierLabel,
    overCap: false,
  };
}

export function getBenchmarkStats(staff: number, viewers: number, cycle: BillingCycle) {
  const paid = pricedItems
    .filter((i) => i.billingModel !== "self-hosted-oss")
    .map((i) => ({ item: i, est: estimateTimeCost(i, staff, viewers, cycle) }))
    .filter((x) => x.est.monthlyUsd !== null && x.est.monthlyUsd > 0)
    .sort((a, b) => (a.est.monthlyUsd ?? 0) - (b.est.monthlyUsd ?? 0));
  const lowest = paid[0] ?? null;
  const median = paid.length > 0 ? paid[Math.floor(paid.length / 2)].est.monthlyUsd : null;
  return { lowestTool: lowest?.item ?? null, lowestCost: lowest?.est.monthlyUsd ?? null, medianCost: median };
}
