import { estimateTimeCost, items, pricedItems, type BillingCycle } from "./catalog";
import { buildXlsxBytes, type Cell, type Sheet } from "./xlsx";

export interface WorkbookOptions {
  sampleOnly: boolean;
  staffCount: number;
  viewerCount: number;
  billingCycle: BillingCycle;
}

const SAMPLE_SLUGS = [
  "harvest", "toggl-track", "clockify", "everhour", "hubstaff",
  "time-doctor", "productive", "paymo", "activecollab", "kimai",
];

const c = (v: string | number, s = 0): Cell => ({ v, s });
const f = (formula: string, s = 2): Cell => ({ f: formula, s });

export function buildTimeWorkbook(opts: WorkbookOptions): Uint8Array {
  const staff = Math.max(1, Math.min(200, Math.round(opts.staffCount || 10)));
  const viewers = Math.max(0, Math.min(100, Math.round(opts.viewerCount || 4)));
  const cycle: BillingCycle = opts.billingCycle === "monthly" ? "monthly" : "annual";

  const selected = opts.sampleOnly
    ? pricedItems.filter((i) => SAMPLE_SLUGS.includes(i.slug)).slice(0, 10)
    : pricedItems;

  const inputsSheet: Sheet = {
    name: "Inputs",
    widths: [36, 20, 44],
    rows: [
      [c("TimeMerlin Cost Model", 1), c("Value", 1), c("Notes", 1)],
      [c("Tracked team staff (billable users)"), c(staff), c("Adjust between 1 and 200 members")],
      [c("Client / guest viewers (read-only)"), c(viewers), c("Tests paid viewer seats vs free guests")],
      [c("Billing cycle (annual=1, monthly=0)"), c(cycle === "annual" ? 1 : 0), c("1 applies published annual rate")],
      [c("Total active accounts (staff + viewers)"), f("B2+B3", 2), c("Combined workspace headcount")],
      [c("Verified pricing checked date"), c("2026-12-20"), c("Public vendor pricing pages only")],
      [c("Included rows"), c(selected.length), c(opts.sampleOnly ? "Sample (10 tools)" : `Full workbook (${items.length} tools)`)],
      [c("Median commercial monthly (USD)"), f("MEDIAN('Rate Comparison'!E2:E" + (selected.length + 1) + ")", 3), c("Live formula over priced rows")],
      [c("Lowest annual spend (USD)"), f("MIN('Rate Comparison'!F2:F" + (selected.length + 1) + ")", 3), c("Includes $0 self-hosted licenses")],
      [c("Notice"), c("Budgeting only"), c("Not payroll tax, labor-law, or legal advice")],
    ],
  };

  const rateRows: Cell[][] = [
    [
      c("Vendor", 1),
      c("Billing Model", 1),
      c("Plan", 1),
      c("Free Tier", 1),
      c("Est. Monthly (USD)", 1),
      c("Est. Annual (USD)", 1),
      c("Eff. / Staff / Mo", 1),
      c("Published Rate", 1),
      c("Official Pricing URL", 1),
    ],
  ];

  selected.forEach((tool, idx) => {
    const r = idx + 2;
    const p = tool.pricing!;
    let expr = "0";
    if (p.billingModel === "self-hosted-oss" || (p.seatAnnual === 0 && !p.flatTiers)) {
      expr = "0";
    } else if (p.flatTiers && p.flatTiers.length > 0 && p.seatAnnual === undefined) {
      let inner = String(p.flatTiers[p.flatTiers.length - 1].annual);
      for (let i = p.flatTiers.length - 1; i >= 0; i--) {
        const t = p.flatTiers[i];
        const mo = t.monthly ?? (p.annualDiscountPct > 0 ? Math.round((t.annual / (1 - p.annualDiscountPct / 100)) * 100) / 100 : t.annual);
        inner = `IF(Inputs!$B$2<=${t.maxSeats},IF(Inputs!$B$4=1,${t.annual},${mo}),${inner})`;
      }
      expr = inner;
    } else {
      const ann = p.seatAnnual ?? 0;
      const mo = p.seatMonthly ?? (p.annualDiscountPct > 0 ? Math.round((ann / (1 - p.annualDiscountPct / 100)) * 100) / 100 : ann);
      const minS = p.minSeats ?? 1;
      const baseA = p.baseFeeAnnual ?? p.baseFeeMonthly ?? 0;
      const baseM = p.baseFeeMonthly ?? baseA;
      const viewerA = p.viewerSeatAnnual ?? 0;
      const viewerM = viewerA > 0 && p.annualDiscountPct > 0 ? Math.round((viewerA / (1 - p.annualDiscountPct / 100)) * 100) / 100 : viewerA;
      const freeV = p.freeViewers ?? 0;
      const core = `IF(Inputs!$B$4=1,${baseA}+MAX(${minS},Inputs!$B$2)*${ann}+MAX(0,Inputs!$B$3-${freeV})*${viewerA},${baseM}+MAX(${minS},Inputs!$B$2)*${mo}+MAX(0,Inputs!$B$3-${freeV})*${viewerM})`;
      if (p.freeMaxSeats !== undefined && p.freeMaxSeats > 0) {
        expr = `IF(AND(Inputs!$B$2<=${p.freeMaxSeats},Inputs!$B$3=0),0,ROUND(${core},2))`;
      } else if (p.flatTiers && p.flatTiers.length > 0) {
        const b = p.flatTiers[0];
        expr = `IF(Inputs!$B$2<=${b.maxSeats},IF(Inputs!$B$4=1,${b.annual},${b.monthly ?? b.annual}),ROUND(${core},2))`;
      } else {
        expr = `ROUND(${core},2)`;
      }
    }
    rateRows.push([
      c(tool.name), c(tool.billingModel), c(tool.planName), c(tool.freeTierSummary),
      f(expr, 2), f(`ROUND(E${r}*12,2)`, 2), f(`IF(Inputs!$B$2>0,ROUND(E${r}/Inputs!$B$2,2),0)`, 2),
      c(tool.priceLabel), c(tool.pricingUrl),
    ]);
  });

  const rateSheet: Sheet = { name: "Rate Comparison", widths: [18, 16, 22, 24, 18, 18, 16, 26, 36], rows: rateRows };

  const matrixScenarios = [
    [3, 0], [10, 4], [25, 10], [50, 20],
  ];
  const matrixRows: Cell[][] = [
    [c("Vendor", 1), c("Model", 1), ...matrixScenarios.map(([s, v]) => c(`${s}s + ${v}v`, 1)), c("50s vs 10s", 1)],
  ];
  selected.forEach((tool, idx) => {
    const r = idx + 2;
    const vals = matrixScenarios.map(([st, vw]) => {
      const est = estimateTimeCost(tool, st, vw, cycle);
      return est.monthlyUsd !== null ? c(est.monthlyUsd, 2) : c("Custom");
    });
    matrixRows.push([c(tool.name), c(tool.billingModel), ...vals, f(`IF(AND(ISNUMBER(D${r}),D${r}>0,ISNUMBER(F${r})),ROUND(F${r}/D${r},1),0)`, 2)]);
  });
  const matrixSheet: Sheet = { name: "Team & Viewer Matrix", widths: [18, 16, 14, 14, 14, 14, 16], rows: matrixRows };

  const dirItems = opts.sampleOnly ? selected : items;
  const dirRows: Cell[][] = [
    [c("Name", 1), c("Category", 1), c("Billing Model", 1), c("Price Summary", 1), c("Checked", 1), c("Website", 1)],
    ...dirItems.map((it) => [c(it.name), c(it.category), c(it.billingModel), c(it.priceLabel), c(it.sourceChecked), c(it.website)]),
  ];
  const dirSheet: Sheet = { name: "Full Directory", widths: [22, 22, 16, 24, 14, 38], rows: dirRows };

  const scoreRows: Cell[][] = [
    [c("Evaluation Criterion", 1), c("Weight", 1), c("Candidate A (0-5)", 1), c("Candidate B (0-5)", 1), c("Weighted A", 1), c("Weighted B", 1)],
    [c("Annualized cost including seat minimums"), c(0.25), c(0), c(0), f("B2*C2", 2), f("B2*D2", 2)],
    [c("Free client/guest viewer seats"), c(0.15), c(0), c(0), f("B3*C3", 2), f("B3*D3", 2)],
    [c("Built-in invoicing & retainer budgets"), c(0.15), c(0), c(0), f("B4*C4", 2), f("B4*D4", 2)],
    [c("PM/Jira/Linear/Asana embedded timers"), c(0.15), c(0), c(0), f("B5*C5", 2), f("B5*D5", 2)],
    [c("Timesheet approvals & export formats"), c(0.10), c(0), c(0), f("B6*C6", 2), f("B6*D6", 2)],
    [c("Data ownership / self-hosted option"), c(0.10), c(0), c(0), f("B7*C7", 2), f("B7*D7", 2)],
    [c("Mobile & desktop timer reliability"), c(0.10), c(0), c(0), f("B8*C8", 2), f("B8*D8", 2)],
    [c("Total weighted score", 4), f("SUM(B2:B8)", 4), c(""), c(""), f("SUM(E2:E8)", 3), f("SUM(F2:F8)", 3)],
  ];
  const scoreSheet: Sheet = { name: "Timesheet & Invoicing Scorecard", widths: [38, 12, 18, 18, 14, 14], rows: scoreRows };

  return buildXlsxBytes([inputsSheet, rateSheet, matrixSheet, dirSheet, scoreSheet]);
}
