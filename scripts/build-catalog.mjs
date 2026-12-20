import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const selected = JSON.parse(fs.readFileSync("/tmp/tm-data/selected.json", "utf8"));
const ossMeta = JSON.parse(fs.readFileSync("/tmp/tm-data/oss-meta.json", "utf8"));
const mediaManifest = JSON.parse(fs.readFileSync("/tmp/tm-data/media-manifest.json", "utf8"));

const logoDir = path.join(root, "public/media/items/logos");
const prevDir = path.join(root, "public/media/items/previews");
const hasLogo = (slug) => fs.existsSync(path.join(logoDir, `${slug}.png`));
const hasPreview = (slug) => fs.existsSync(path.join(prevDir, `${slug}.jpg`));

const CHECKED = "2026-12-20";

/** Live-verified USD pricing models checked 2026-12-20 */
const PRICING = {
  harvest: {
    billingModel: "per-seat",
    priceLabel: "$9/seat/mo annual",
    planName: "Teams",
    pricingUrl: "https://www.getharvest.com/pricing",
    annualDiscountPct: 20,
    hasPublishedMonthly: false,
    freeTierSummary: "1 seat free forever",
    note: "Includes time tracking, team reporting, and invoicing across unlimited seats.",
    seatAnnual: 9,
    freeMaxSeats: 1,
    includesInvoicing: true,
  },
  "toggl-track": {
    billingModel: "per-seat",
    priceLabel: "$9/user/mo annual",
    planName: "Starter",
    pricingUrl: "https://toggl.com/pricing",
    annualDiscountPct: 10,
    hasPublishedMonthly: false,
    freeTierSummary: "Free for up to 5 users",
    note: "Starter adds billable rates and project budgets; Premium is $16/user/mo annual.",
    seatAnnual: 9,
    freeMaxSeats: 5,
    includesInvoicing: false,
  },
  clockify: {
    billingModel: "free-unlimited",
    priceLabel: "Free unlimited ($5.49 paid)",
    planName: "Free / Standard",
    pricingUrl: "https://clockify.me/pricing",
    annualDiscountPct: 21,
    hasPublishedMonthly: true,
    freeTierSummary: "Unlimited users & tracking free",
    note: "Core tracking stays $0 for unlimited staff; Standard ($5.49 annual / $6.99 monthly) adds approvals and invoicing.",
    seatAnnual: 0,
    includesInvoicing: false,
  },
  everhour: {
    billingModel: "seat-minimum",
    priceLabel: "$8.50/seat/mo (min 5)",
    planName: "Team",
    pricingUrl: "https://everhour.com/pricing",
    annualDiscountPct: 15,
    hasPublishedMonthly: false,
    freeTierSummary: "Free up to 5 seats (limited)",
    note: "Paid Team plan embeds directly in Asana/Jira/Linear and enforces a 5-seat minimum.",
    seatAnnual: 8.5,
    minSeats: 5,
    includesInvoicing: true,
  },
  hubstaff: {
    billingModel: "seat-minimum",
    priceLabel: "$4.99/seat/mo (min 2)",
    planName: "Starter",
    pricingUrl: "https://hubstaff.com/pricing",
    annualDiscountPct: 17,
    hasPublishedMonthly: false,
    freeTierSummary: "14-day free trial",
    note: "Starter $4.99, Grow $7.50, Team $10/seat/mo annual — all enforce a 2-seat minimum.",
    seatAnnual: 4.99,
    minSeats: 2,
    includesInvoicing: false,
  },
  "time-doctor": {
    billingModel: "per-seat",
    priceLabel: "$12/user/mo annual",
    planName: "Standard",
    pricingUrl: "https://www.timedoctor.com/pricing",
    annualDiscountPct: 14,
    hasPublishedMonthly: true,
    freeTierSummary: "14-day trial (no free plan)",
    note: "Single plan at $12 annual ($14 monthly). Data & Security add-on adds $3/user with a 15-user minimum.",
    seatAnnual: 12,
    seatMonthly: 14,
    includesInvoicing: false,
  },
  timely: {
    billingModel: "per-seat",
    priceLabel: "$9/user/mo annual",
    planName: "Starter",
    pricingUrl: "https://timelyapp.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: false,
    freeTierSummary: "14-day free trial",
    note: "Starter $9 (up to 5 users), Premium $16, Unlimited $22/user/mo billed yearly only.",
    seatAnnual: 9,
    includesInvoicing: false,
  },
  trackingtime: {
    billingModel: "per-seat",
    priceLabel: "$4.50/user/mo annual",
    planName: "Freelancer",
    pricingUrl: "https://trackingtime.co/pricing",
    annualDiscountPct: 25,
    hasPublishedMonthly: true,
    freeTierSummary: "Free plan + unlimited viewers",
    note: "Freelancer $4.50 ($6 monthly), Pro $6.50 ($8.50 monthly), Business $10 ($13.50 monthly); external client viewers are free.",
    seatAnnual: 4.5,
    seatMonthly: 6,
    freeViewers: 999,
    includesInvoicing: false,
  },
  float: {
    billingModel: "per-seat",
    priceLabel: "$7/resource/mo annual",
    planName: "Starter",
    pricingUrl: "https://www.float.com/pricing",
    annualDiscountPct: 20,
    hasPublishedMonthly: false,
    freeTierSummary: "30-day free trial",
    note: "Priced per scheduled resource seat ($7 Starter, $12 Pro). Non-scheduled guest viewers are free.",
    seatAnnual: 7,
    freeViewers: 999,
    includesInvoicing: false,
  },
  productive: {
    billingModel: "seat-minimum",
    priceLabel: "$10/user/mo annual",
    planName: "Essential",
    pricingUrl: "https://productive.io/pricing/",
    annualDiscountPct: 17,
    hasPublishedMonthly: false,
    freeTierSummary: "14-day free trial",
    note: "Agency PSA published as $100/mo for 10 users annual; Professional is $25/user/mo.",
    seatAnnual: 10,
    minSeats: 1,
    includesInvoicing: true,
  },
  scoro: {
    billingModel: "seat-minimum",
    priceLabel: "$17/user/mo (min 5)",
    planName: "Core",
    pricingUrl: "https://www.scoro.com/pricing/",
    annualDiscountPct: 15,
    hasPublishedMonthly: false,
    freeTierSummary: "14-day free trial",
    note: "Core $17, Growth $29, Performance $57/user/mo annual; enforces a 5-user minimum.",
    seatAnnual: 17,
    minSeats: 5,
    includesInvoicing: true,
  },
  bonsai: {
    billingModel: "per-seat",
    priceLabel: "$9/user/mo annual",
    planName: "Basic",
    pricingUrl: "https://www.hellobonsai.com/pricing",
    annualDiscountPct: 25,
    hasPublishedMonthly: false,
    freeTierSummary: "Free trial available",
    note: "Basic $9, Essentials $19, Premium $29/user/mo annual with studio invoicing and proposals.",
    seatAnnual: 9,
    includesInvoicing: true,
  },
  myhours: {
    billingModel: "per-seat",
    priceLabel: "$4/user/mo annual",
    planName: "Starter",
    pricingUrl: "https://myhours.com/pricing",
    annualDiscountPct: 20,
    hasPublishedMonthly: false,
    freeTierSummary: "Free core plan",
    note: "Starter $4/user/mo and Pro $8/user/mo billed annually for project time and client billing.",
    seatAnnual: 4,
    includesInvoicing: true,
  },
  tick: {
    billingModel: "free-unlimited",
    priceLabel: "$49/mo flat (30 projects)",
    planName: "30 Projects",
    pricingUrl: "https://www.tickspot.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    freeTierSummary: "1 project free forever",
    note: "Priced by active project count rather than seats: $19 (10 proj), $49 (30), $79 (60), $149 unlimited.",
    flatTiers: [{ maxSeats: 200, annual: 49, monthly: 49 }],
    includesInvoicing: false,
  },
  timecamp: {
    billingModel: "per-seat",
    priceLabel: "$3.99/user/mo annual",
    planName: "Starter",
    pricingUrl: "https://www.timecamp.com/pricing/",
    annualDiscountPct: 27,
    hasPublishedMonthly: true,
    freeTierSummary: "Free unlimited basic tracking",
    note: "Starter $3.99 ($5.49 monthly), Premium $6.99 ($9.99 monthly), Ultimate $9.99/user/mo.",
    seatAnnual: 3.99,
    seatMonthly: 5.49,
    includesInvoicing: true,
  },
  tmetric: {
    billingModel: "per-seat",
    priceLabel: "$7/seat/mo annual",
    planName: "Professional",
    pricingUrl: "https://tmetric.com/pricing",
    annualDiscountPct: 15,
    hasPublishedMonthly: false,
    freeTierSummary: "Free up to 2 seats",
    note: "Professional $7/seat/mo and Business $9/seat/mo billed annually with billable rates and invoicing.",
    seatAnnual: 7,
    freeMaxSeats: 2,
    includesInvoicing: true,
  },
  desktime: {
    billingModel: "per-seat",
    priceLabel: "$6.42/user/mo annual",
    planName: "Pro",
    pricingUrl: "https://desktime.com/pricing",
    annualDiscountPct: 15,
    hasPublishedMonthly: false,
    freeTierSummary: "14-day free trial",
    note: "Pro $6.42/user/mo and Premium $9.17/user/mo billed annually excl. VAT.",
    seatAnnual: 6.42,
    includesInvoicing: true,
  },
  rize: {
    billingModel: "seat-minimum",
    priceLabel: "$39.99/seat/mo (min 2)",
    planName: "Team Seat",
    pricingUrl: "https://rize.io/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    freeTierSummary: "Solo plans $12.99–$28.99/mo",
    note: "Team tier billed monthly at $39.99/seat with a 2-seat minimum and 2,000 AI credits per seat.",
    seatAnnual: 39.99,
    seatMonthly: 39.99,
    minSeats: 2,
    includesInvoicing: false,
  },
  timing: {
    billingModel: "per-seat",
    priceLabel: "$11/user/mo annual",
    planName: "Professional",
    pricingUrl: "https://timingapp.com/pricing",
    annualDiscountPct: 15,
    hasPublishedMonthly: false,
    freeTierSummary: "30-day free trial",
    note: "macOS automatic time tracker: Professional $11, Expert $14, Connect $20/user/mo annual.",
    seatAnnual: 11,
    includesInvoicing: false,
  },
  clockodo: {
    billingModel: "per-seat",
    priceLabel: "$9.50/user/mo",
    planName: "Basic",
    pricingUrl: "https://www.clockodo.com/en/pricing/",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    freeTierSummary: "Free for solo self-employed",
    note: "Published at $9.50 / €9.50 per user/mo (Pro $11.40) for EU-hosted timesheets.",
    seatAnnual: 9.5,
    seatMonthly: 9.5,
    freeMaxSeats: 1,
    includesInvoicing: false,
  },
  timeneye: {
    billingModel: "per-seat",
    priceLabel: "$7/user/mo annual",
    planName: "Starter",
    pricingUrl: "https://www.timeneye.com/pricing",
    annualDiscountPct: 22,
    hasPublishedMonthly: false,
    freeTierSummary: "Free forever starter tier",
    note: "Starter $7/user/mo and Premium $13/user/mo annual with margin tracking and approvals.",
    seatAnnual: 7,
    includesInvoicing: false,
  },
  beebole: {
    billingModel: "per-seat",
    priceLabel: "$9/user/mo annual",
    planName: "Pro",
    pricingUrl: "https://beebole.com/pricing/",
    annualDiscountPct: 15,
    hasPublishedMonthly: false,
    freeTierSummary: "Free basic plan ($0)",
    note: "Pro $9/user/mo and Enterprise $18/user/mo billed annually for project timesheet approvals.",
    seatAnnual: 9,
    includesInvoicing: false,
  },
  avaza: {
    billingModel: "per-seat",
    priceLabel: "$9.96/user/mo annual",
    planName: "Startup",
    pricingUrl: "https://www.avaza.com/pricing/",
    annualDiscountPct: 17,
    hasPublishedMonthly: false,
    freeTierSummary: "Free forever (1 admin)",
    note: "Startup $9.96/mo and Business $19.96/mo billed yearly; includes client invoicing and expenses.",
    seatAnnual: 9.96,
    includesInvoicing: true,
  },
  activecollab: {
    billingModel: "seat-minimum",
    priceLabel: "$12.50/mo (3 seats) / $10",
    planName: "Pro",
    pricingUrl: "https://activecollab.com/pricing",
    annualDiscountPct: 15,
    hasPublishedMonthly: false,
    freeTierSummary: "Unlimited clients free",
    note: "Small-team bundle $12.50/mo for 3 seats; Pro $10/user/mo and Pro+Get Paid $15/user/mo. Clients are free.",
    seatAnnual: 10,
    flatTiers: [{ maxSeats: 3, annual: 12.5, monthly: 14.5 }],
    freeViewers: 999,
    includesInvoicing: true,
  },
  paymo: {
    billingModel: "per-seat",
    priceLabel: "$5.90/user/mo annual",
    planName: "Starter",
    pricingUrl: "https://www.paymoapp.com/pricing/",
    annualDiscountPct: 20,
    hasPublishedMonthly: false,
    freeTierSummary: "Free for 1 user",
    note: "Starter $5.90, Small Office $10.90, Business $16.90/user/mo annual with flat-rate projects and invoicing.",
    seatAnnual: 5.9,
    freeMaxSeats: 1,
    includesInvoicing: true,
  },
  runn: {
    billingModel: "per-seat",
    priceLabel: "$7/resource/mo annual",
    planName: "Standard",
    pricingUrl: "https://www.runn.io/pricing",
    annualDiscountPct: 15,
    hasPublishedMonthly: false,
    freeTierSummary: "30-day free trial",
    note: "Published as $350/mo for 50 resources ($7/resource); Pro $550/mo for 50 resources ($11).",
    seatAnnual: 7,
    freeViewers: 999,
    includesInvoicing: false,
  },
  proofhub: {
    billingModel: "free-unlimited",
    priceLabel: "$89/mo flat (100 users)",
    planName: "Ultimate Control",
    pricingUrl: "https://www.proofhub.com/pricing",
    annualDiscountPct: 10,
    hasPublishedMonthly: true,
    freeTierSummary: "Flat fee, no per-seat charge",
    note: "Essential $45/mo ($50 monthly); Ultimate Control $89/mo ($99 monthly) flat for up to 100 people.",
    flatTiers: [{ maxSeats: 100, annual: 89, monthly: 99 }],
    includesInvoicing: false,
  },
  basecamp: {
    billingModel: "free-unlimited",
    priceLabel: "$79/mo (10 users) / $329 unl.",
    planName: "Pro / Pro Unlimited",
    pricingUrl: "https://basecamp.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    freeTierSummary: "Free personal tier",
    note: "Pro $79/mo covers up to 10 people; Pro Unlimited is $329/mo total with unlimited users.",
    flatTiers: [
      { maxSeats: 10, annual: 79, monthly: 79 },
      { maxSeats: 200, annual: 329, monthly: 329 },
    ],
    includesInvoicing: false,
  },
  actitime: {
    billingModel: "per-seat",
    priceLabel: "$6/user/mo annual",
    planName: "Cloud Paid",
    pricingUrl: "https://www.actitime.com/pricing",
    annualDiscountPct: 14,
    hasPublishedMonthly: false,
    freeTierSummary: "Free small-team plan",
    note: "$6/user/mo ($720/yr per 10 users); drops to $5 at scale or $1,250/mo unlimited flat; self-hosted $120/user one-time.",
    seatAnnual: 6,
    includesInvoicing: true,
  },
  webwork: {
    billingModel: "per-seat",
    priceLabel: "$3.99/user/mo annual",
    planName: "Pro",
    pricingUrl: "https://www.webwork-tracker.com/pricing",
    annualDiscountPct: 20,
    hasPublishedMonthly: false,
    freeTierSummary: "14-day free trial",
    note: "Pro $3.99, Plus $6.39, Premium $7.19/user/mo billed annually with invoicing and time reports.",
    seatAnnual: 3.99,
    includesInvoicing: true,
  },
  apploye: {
    billingModel: "per-seat",
    priceLabel: "$4.50/user/mo annual",
    planName: "Standard",
    pricingUrl: "https://apploye.com/pricing",
    annualDiscountPct: 36,
    hasPublishedMonthly: true,
    freeTierSummary: "Free trial available",
    note: "Standard $4.50 ($7 monthly) and Elite $8 ($12 monthly) per user with billable rates and client invoicing.",
    seatAnnual: 4.5,
    seatMonthly: 7,
    includesInvoicing: true,
  },
  "buddy-punch": {
    billingModel: "seat-minimum",
    priceLabel: "$4.99/user + $19 base/mo",
    planName: "Standard",
    pricingUrl: "https://buddypunch.com/pricing/",
    annualDiscountPct: 18,
    hasPublishedMonthly: false,
    freeTierSummary: "Free admin users",
    note: "Adds a $19/mo account base fee on top of $4.99 Standard / $6.99 Pro / $12.99 Enterprise per employee.",
    seatAnnual: 4.99,
    baseFeeAnnual: 19,
    baseFeeMonthly: 23,
    freeViewers: 999,
    includesInvoicing: false,
  },
};

const FREE_VIEWER_SLUGS = new Set([
  "trackingtime", "float", "activecollab", "paymo", "runn", "avaza",
  "bonsai", "toggl-track", "proofhub", "basecamp", "clockify", "tick",
]);
const PAID_VIEWER_SLUGS = new Set([
  "harvest", "everhour", "hubstaff", "time-doctor", "timely", "productive",
  "scoro", "myhours", "timecamp", "tmetric", "desktime", "rize",
  "timing", "clockodo", "timeneye", "beebole", "actitime", "webwork", "apploye",
]);
for (const [slug, cfg] of Object.entries(PRICING)) {
  if (FREE_VIEWER_SLUGS.has(slug)) {
    cfg.freeViewers = 999;
    cfg.viewerSeatAnnual = 0;
  } else if (PAID_VIEWER_SLUGS.has(slug)) {
    cfg.freeViewers = 0;
    cfg.viewerSeatAnnual = cfg.seatAnnual ?? 0;
  }
}

const OSS_LICENSES_EXACT = {
  invoiceninja: "Elastic-2.0",
  odoo: "LGPL-3.0",
  redmine: "GPL-2.0",
  akaunting: "BSL-1.1",
};

const CATEGORY_MAP = (cat, model, slug) => {
  if (model === "self-hosted-oss") return "oss-self-hosted";
  if (/invoice|portal|freelance|client/i.test(cat) || ["avaza","bonsai","freshbooks","paymo","elorus","plutio","moxie","indy","dubsado","honeybook","spp-co","assembly","manyrequests","bloom-io","freeagent","wave","xero","quickbooks-online","zoho-invoice","zoho-books","sage-accounting","invoice2go","fiverr-workspace"].includes(slug)) return "invoicing-portals";
  if (/legal|accounting|cpa|law|firm/i.test(cat) || ["clio","bill4time","timesolv","smokeball","tabs3","cosmolex","practice-panther","mycase","leanlaw","karbon","financial-cents","canopy","ignition"].includes(slug)) return "legal-practice";
  if (/psa|resource|forecast|erp/i.test(cat) || ["productive","scoro","float","forecast","runn","bigtime","bqe-core","deltek-ajera","kantata","replicon","workamajig","timewax","simplicate","teamleader","gripp","ruddr","parallax","projectworks","hubplanner","teamdeck","saviom","resource-guru","celoxis","liquidplanner","function-point","deltek-workroom"].includes(slug)) return "resource-psa";
  if (/field|shift|clock|hr|attendance|roster/i.test(cat) || ["buddy-punch","clockshark","busybusy","exaktime","timesheets-com","quickbooks-time","gusto-time","connecteam","deputy","homebase","when-i-work","tanda","timekeeper","timastic","calamari","factorial","ontheclock","zoomshift","sling","clockit","timeclock-wizard","clockon","timesheet-mobile","clockineasy","papershift","absence-io"].includes(slug)) return "workforce-clock";
  if (/ide|cli|coding|jira|dev/i.test(cat) || ["wakatime","code-time","hackatime","clockwork-jira","time-in-status","youtrack","tempo-timesheets","tempo-folio","worklogs","clockwork-free","easytime"].includes(slug)) return "dev-cli-timers";
  if (/auto|desktop|passive|mac|focus|calendar|pomodoro/i.test(cat) || ["timely","desktime","rescuetime","rize","timing","timemator","tyme","memtime","chrometa","clockk","hourstack","sunsama","motion","reclaim","akiflow","clockwise","session","focused-space","timeflip","fanurio","office-time","billings-pro","insightful","activtrak","monitask","screenshot-monitor","stafftimer"].includes(slug)) return "desktop-auto";
  if (/pm|work os|project|tasks/i.test(cat) || ["everhour","clickup","monday","asana","teamwork","wrike","activecollab","basecamp","nifty","proofhub","hive","smartsheet","ganttpro","teamgantt","proworkflow","workzone","plaky","awork","zoho-projects"].includes(slug)) return "pm-embedded";
  if (["harvest","freshbooks","trackingtime","moco","streamtime","workflowmax","zistemo","bill4time","time-analytics","webwork","apploye","traqq","workstatus","flowace","minutedock"].includes(slug)) return "agency-time-billing";
  return "team-timers";
};

function cleanSummary(rawTitle, rawDesc, name, category) {
  let s = (rawDesc || "").replace(/\s+/g, " ").trim();
  if (s.length > 125) s = s.slice(0, 122).replace(/\s+\S*$/, "") + "...";
  if (s.length < 24) {
    s = `${name} provides ${category.toLowerCase()} workflows, timesheet logging, and project hour reporting.`;
  }
  return s;
}

const out = [];
const credits = [];

for (const raw of selected) {
  const slug = raw.slug;
  if (!hasLogo(slug) || !hasPreview(slug)) continue;

  const p = PRICING[slug];
  const oss = ossMeta[slug];
  const isVerifiedOss = Boolean(oss && !oss.error && !oss.archived);
  let billingModel = p?.billingModel ?? (isVerifiedOss ? "self-hosted-oss" : raw.billingModel ?? "per-seat");
  if (!p && billingModel === "self-hosted-oss" && !isVerifiedOss) billingModel = "per-seat";

  const categoryKey = CATEGORY_MAP(raw.category || "", billingModel, slug);
  const summary = cleanSummary(raw.title, raw.description, raw.name, raw.category || "Time tracking");

  const entry = {
    slug,
    name: raw.name,
    categoryKey,
    website: raw.websiteUrl,
    summary,
  };
  if (billingModel !== "per-seat") entry.billingModel = billingModel;

  if (p) {
    entry.pricing = p;
    delete entry.billingModel;
  } else if (isVerifiedOss) {
    const exactLic = OSS_LICENSES_EXACT[slug] || oss.license || "Open source";
    delete entry.billingModel;
    entry.pricing = {
      billingModel: "self-hosted-oss",
      priceLabel: `Self-hosted ($0 ${exactLic})`,
      planName: exactLic,
      pricingUrl: `https://github.com/${oss.repo}`,
      annualDiscountPct: 0,
      hasPublishedMonthly: false,
      note: `Open-source repository ${oss.repo} (${oss.stars.toLocaleString("en-US")} GitHub stars, updated ${oss.updatedAt}). Infrastructure costs not included.`,
      freeTierSummary: "Self-hosted license free",
      ossLicense: exactLic,
      githubStars: oss.stars,
      freeViewers: 999,
      viewerSeatAnnual: 0,
    };
  }

  out.push(entry);

  const m = mediaManifest.items?.find((x) => x.slug === slug);
  credits.push({
    slug,
    name: raw.name,
    sourceUrl: raw.websiteUrl,
    logoSource: m?.logoSource || "site-icon",
    previewSource: m?.previewSource || "live-screenshot",
    capturedAt: CHECKED,
  });
}

// Keep priced items first, then alpha
out.sort((a, b) => Number(Boolean(b.pricing)) - Number(Boolean(a.pricing)) || a.name.localeCompare(b.name));

fs.writeFileSync(path.join(root, "src/data/catalog.json"), JSON.stringify(out));
fs.writeFileSync(path.join(root, "src/data/media-credits.json"), JSON.stringify(credits, null, 2));

const pricedCount = out.filter((x) => Boolean(x.pricing)).length;
const commPriced = out.filter((x) => x.pricing && x.pricing.billingModel !== "self-hosted-oss").length;
const ossCount = out.filter((x) => x.pricing?.billingModel === "self-hosted-oss").length;
console.log(`Built catalog.json: total=${out.length} priced=${pricedCount} commercial=${commPriced} oss=${ossCount} bytes=${fs.statSync(path.join(root, "src/data/catalog.json")).size}`);
