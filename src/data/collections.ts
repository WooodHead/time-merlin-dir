import { items } from "../lib/catalog";

export interface ComparePair {
  slug: string;
  a: string;
  b: string;
  angle: string;
  angleZh: string;
}

export interface BudgetScenario {
  slug: string;
  staff: number;
  viewers: number;
  cycle: "annual" | "monthly";
  a: string;
  b: string;
  title: string;
  titleZh: string;
}

export interface GuideMeta {
  slug: string;
  title: string;
  titleZh: string;
  summary: string;
  summaryZh: string;
  updatedAt: string;
  readingMinutes: number;
}

export const COMPARE_PAIRS: ComparePair[] = [
  { slug: "harvest-vs-toggl-track", a: "harvest", b: "toggl-track", angle: "Built-in invoicing vs free 5-user tier", angleZh: "内置开票对比 5 人免费档" },
  { slug: "harvest-vs-everhour", a: "harvest", b: "everhour", angle: "Unlimited seats vs 5-seat minimum PM embed", angleZh: "无最低席位对比 5 席位起购内嵌" },
  { slug: "harvest-vs-clockify", a: "harvest", b: "clockify", angle: "Teams invoicing vs free unlimited tracking", angleZh: "团队开票对比免费不限成员" },
  { slug: "toggl-track-vs-clockify", a: "toggl-track", b: "clockify", angle: "5-user free cap vs unlimited free users", angleZh: "5 人免费上限对比不限人数" },
  { slug: "everhour-vs-toggl-track", a: "everhour", b: "toggl-track", angle: "PM-embedded 5-seat min vs standalone timer", angleZh: "项目管理内嵌对比独立计时器" },
  { slug: "hubstaff-vs-time-doctor", a: "hubstaff", b: "time-doctor", angle: "$4.99 min-2 seats vs $12 single tier", angleZh: "两席起低价档对比单档全含" },
  { slug: "hubstaff-vs-desktime", a: "hubstaff", b: "desktime", angle: "2-seat minimum vs automatic desktop capture", angleZh: "两席起购对比桌面自动记录" },
  { slug: "timely-vs-timing", a: "timely", b: "timing", angle: "Cloud automatic log vs macOS native tracker", angleZh: "云端自动记录对比 macOS 原生" },
  { slug: "productive-vs-scoro", a: "productive", b: "scoro", angle: "$10/user agency PSA vs $17 min-5 suite", angleZh: "10 美元代理管理对比 5 席起购" },
  { slug: "productive-vs-float", a: "productive", b: "float", angle: "Full agency PSA vs pure resource planning", angleZh: "全流程管理对比排期资源规划" },
  { slug: "float-vs-runn", a: "float", b: "runn", angle: "Both $7/resource with free guest viewers", angleZh: "同为 7 美元资源席位与免费访客" },
  { slug: "bonsai-vs-harvest", a: "bonsai", b: "harvest", angle: "Contracts + client portal vs focused invoicing", angleZh: "合同门户对比专注工时开票" },
  { slug: "bonsai-vs-paymo", a: "bonsai", b: "paymo", angle: "$9 studio suite vs $5.90 entry billing", angleZh: "9 美元工作室套装对比低价开票" },
  { slug: "paymo-vs-activecollab", a: "paymo", b: "activecollab", angle: "$5.90/seat vs $12.50 3-seat bundle & free clients", angleZh: "低单价按席位对比 3 席套装免费客户" },
  { slug: "trackingtime-vs-clockify", a: "trackingtime", b: "clockify", angle: "Free client viewers vs free unlimited staff", angleZh: "免费外部查看对比免费不限成员" },
  { slug: "myhours-vs-tmetric", a: "myhours", b: "tmetric", angle: "$4 Starter vs $7 Pro with invoicing", angleZh: "4 美元入门档对比含开票专业档" },
  { slug: "timecamp-vs-tmetric", a: "timecamp", b: "tmetric", angle: "$3.99 automatic capture vs $7 invoicing", angleZh: "3.99 美元自动记录对比开票档" },
  { slug: "timecamp-vs-webwork", a: "timecamp", b: "webwork", angle: "Matching $3.99 entry rates & monthly gaps", angleZh: "同为 3.99 美元入门费率对比" },
  { slug: "proofhub-vs-basecamp", a: "proofhub", b: "basecamp", angle: "$89 flat (100 users) vs $79 (10) / $329 unl.", angleZh: "89 美元封顶百人对比 79/329 档" },
  { slug: "proofhub-vs-harvest", a: "proofhub", b: "harvest", angle: "Flat team fee vs scaling per-seat cost", angleZh: "团队固定封顶对比按席位增长" },
  { slug: "tick-vs-harvest", a: "tick", b: "harvest", angle: "Project-capped flat fee vs per-seat billing", angleZh: "按项目数封顶对比按席位收费" },
  { slug: "avaza-vs-activecollab", a: "avaza", b: "activecollab", angle: "Free guest chat vs unlimited free clients", angleZh: "外部协作免费对比客户完全免费" },
  { slug: "actitime-vs-beebole", a: "actitime", b: "beebole", angle: "$6/user (+on-prem option) vs $9 approvals", angleZh: "6 美元含本地部署选项对比审批档" },
  { slug: "apploye-vs-hubstaff", a: "apploye", b: "hubstaff", angle: "$4.50/user invoicing vs $4.99 min-2 seats", angleZh: "含开票 4.5 美元对比两席起购" },
  { slug: "kimai-vs-solidtime", a: "kimai", b: "solidtime", angle: "Mature AGPL PHP vs modern AGPL Laravel", angleZh: "成熟开源方案对比新一代开源界面" },
  { slug: "kimai-vs-harvest", a: "kimai", b: "harvest", angle: "$0 AGPL self-hosted vs $9/seat SaaS", angleZh: "开源自建零授权费对比云端按席位" },
  { slug: "solidtime-vs-toggl-track", a: "solidtime", b: "toggl-track", angle: "Self-hosted AGPL tracker vs $9 cloud SaaS", angleZh: "自建开源对比 9 美元云端计时" },
  { slug: "invoiceninja-vs-harvest", a: "invoiceninja", b: "harvest", angle: "Elastic-2.0 invoicing vs $9/seat SaaS", angleZh: "开源开票自建对比云端工时套装" },
];

export const BUDGET_SCENARIOS: BudgetScenario[] = [
  { slug: "3-staff-0-viewers-everhour-vs-harvest", staff: 3, viewers: 0, cycle: "annual", a: "everhour", b: "harvest", title: "3 staff, 0 viewers: Everhour min-5 vs Harvest", titleZh: "3 人零访客：Everhour 五席起购对比 Harvest" },
  { slug: "3-staff-0-viewers-scoro-vs-productive", staff: 3, viewers: 0, cycle: "annual", a: "scoro", b: "productive", title: "3 staff, 0 viewers: Scoro min-5 vs Productive", titleZh: "3 人零访客：Scoro 五席起购对比 Productive" },
  { slug: "3-staff-0-viewers-activecollab-vs-paymo", staff: 3, viewers: 0, cycle: "annual", a: "activecollab", b: "paymo", title: "3 staff, 0 viewers: ActiveCollab bundle vs Paymo", titleZh: "3 人零访客：ActiveCollab 套装对比 Paymo" },
  { slug: "5-staff-2-viewers-harvest-vs-trackingtime", staff: 5, viewers: 2, cycle: "annual", a: "harvest", b: "trackingtime", title: "5 staff + 2 client viewers: Harvest vs TrackingTime", titleZh: "5 人配 2 客户：Harvest 对比 TrackingTime" },
  { slug: "5-staff-3-viewers-toggl-track-vs-clockify", staff: 5, viewers: 3, cycle: "annual", a: "toggl-track", b: "clockify", title: "5 staff + 3 viewers: Toggl Track vs Clockify", titleZh: "5 人配 3 查看：Toggl Track 对比 Clockify" },
  { slug: "5-staff-4-viewers-hubstaff-vs-float", staff: 5, viewers: 4, cycle: "annual", a: "hubstaff", b: "float", title: "5 staff + 4 guests: Hubstaff vs Float", titleZh: "5 人配 4 访客：Hubstaff 对比 Float" },
  { slug: "8-staff-4-viewers-productive-vs-activecollab", staff: 8, viewers: 4, cycle: "annual", a: "productive", b: "activecollab", title: "8 staff + 4 clients: Productive vs ActiveCollab", titleZh: "8 人配 4 客户：Productive 对比 ActiveCollab" },
  { slug: "10-staff-4-viewers-harvest-vs-everhour", staff: 10, viewers: 4, cycle: "annual", a: "harvest", b: "everhour", title: "10 staff + 4 viewers: Harvest vs Everhour", titleZh: "10 人配 4 查看：Harvest 对比 Everhour" },
  { slug: "10-staff-5-viewers-harvest-vs-proofhub", staff: 10, viewers: 5, cycle: "annual", a: "harvest", b: "proofhub", title: "10 staff + 5 viewers: Harvest vs ProofHub flat", titleZh: "10 人配 5 查看：Harvest 对比 ProofHub 封顶" },
  { slug: "10-staff-0-viewers-basecamp-vs-proofhub", staff: 10, viewers: 0, cycle: "monthly", a: "basecamp", b: "proofhub", title: "10 staff monthly: Basecamp Pro vs ProofHub", titleZh: "10 人按月付：Basecamp 对比 ProofHub" },
  { slug: "10-staff-6-viewers-time-doctor-vs-trackingtime", staff: 10, viewers: 6, cycle: "annual", a: "time-doctor", b: "trackingtime", title: "10 staff + 6 clients: Time Doctor vs TrackingTime", titleZh: "10 人配 6 客户：Time Doctor 对比 TrackingTime" },
  { slug: "12-staff-5-viewers-toggl-track-vs-kimai", staff: 12, viewers: 5, cycle: "annual", a: "toggl-track", b: "kimai", title: "12 staff + 5 viewers: Toggl Track vs Kimai OSS", titleZh: "12 人配 5 查看：Toggl 对比 Kimai 开源" },
  { slug: "15-staff-0-viewers-timecamp-vs-myhours", staff: 15, viewers: 0, cycle: "monthly", a: "timecamp", b: "myhours", title: "15 staff monthly: TimeCamp vs My Hours", titleZh: "15 人按月付：TimeCamp 对比 My Hours" },
  { slug: "15-staff-6-viewers-scoro-vs-runn", staff: 15, viewers: 6, cycle: "annual", a: "scoro", b: "runn", title: "15 staff + 6 guests: Scoro vs Runn", titleZh: "15 人配 6 访客：Scoro 对比 Runn" },
  { slug: "15-staff-5-viewers-tick-vs-harvest", staff: 15, viewers: 5, cycle: "annual", a: "tick", b: "harvest", title: "15 staff + 5 viewers: Tick flat vs Harvest", titleZh: "15 人配 5 查看：Tick 封顶对比 Harvest" },
  { slug: "20-staff-10-viewers-harvest-vs-proofhub", staff: 20, viewers: 10, cycle: "annual", a: "harvest", b: "proofhub", title: "20 staff + 10 clients: Harvest vs ProofHub flat", titleZh: "20 人配 10 客户：Harvest 对比 ProofHub 封顶" },
  { slug: "20-staff-8-viewers-paymo-vs-timely", staff: 20, viewers: 8, cycle: "annual", a: "paymo", b: "timely", title: "20 staff + 8 guests: Paymo vs Timely", titleZh: "20 人配 8 访客：Paymo 对比 Timely" },
  { slug: "25-staff-10-viewers-activecollab-vs-scoro", staff: 25, viewers: 10, cycle: "annual", a: "activecollab", b: "scoro", title: "25 staff + 10 clients: ActiveCollab vs Scoro", titleZh: "25 人配 10 客户：ActiveCollab 对比 Scoro" },
  { slug: "25-staff-0-viewers-actitime-vs-clockify", staff: 25, viewers: 0, cycle: "annual", a: "actitime", b: "clockify", title: "25 staff, 0 viewers: actiTIME vs Clockify free", titleZh: "25 人零访客：actiTIME 对比 Clockify 免费" },
  { slug: "30-staff-12-viewers-float-vs-productive", staff: 30, viewers: 12, cycle: "annual", a: "float", b: "productive", title: "30 staff + 12 guests: Float vs Productive", titleZh: "30 人配 12 访客：Float 对比 Productive" },
  { slug: "35-staff-10-viewers-basecamp-vs-proofhub", staff: 35, viewers: 10, cycle: "annual", a: "basecamp", b: "proofhub", title: "35 staff + 10 guests: Basecamp Unlimited vs ProofHub", titleZh: "35 人配 10 访客：Basecamp 不限对比 ProofHub" },
  { slug: "40-staff-15-viewers-webwork-vs-harvest", staff: 40, viewers: 15, cycle: "annual", a: "webwork", b: "harvest", title: "40 staff + 15 viewers: WebWork vs Harvest", titleZh: "40 人配 15 查看：WebWork 对比 Harvest" },
  { slug: "50-staff-20-viewers-proofhub-vs-harvest", staff: 50, viewers: 20, cycle: "annual", a: "proofhub", b: "harvest", title: "50 staff + 20 viewers: ProofHub flat vs Harvest", titleZh: "50 人配 20 查看：ProofHub 封顶对比 Harvest" },
  { slug: "50-staff-20-viewers-solidtime-vs-time-doctor", staff: 50, viewers: 20, cycle: "annual", a: "solidtime", b: "time-doctor", title: "50 staff + 20 viewers: solidtime OSS vs Time Doctor", titleZh: "50 人配 20 查看：solidtime 开源对比 Time Doctor" },
];

export const GUIDES: GuideMeta[] = [
  {
    slug: "time-tracking-pricing-models-2026",
    title: "Time Tracking Pricing Models Explained (2026 Agency Guide)",
    titleZh: "2026 工时追踪软件计费方式与真实成本拆解",
    summary: "Compare per-seat, seat-minimum, flat-cap, and open-source self-hosted time trackers using live-verified 2026 USD vendor rates.",
    summaryZh: "结合 2026 年实测公开费率，对比按席位、最低席位、固定封顶与开源自建四类计费方式的真实账单。",
    updatedAt: "2026-12-20",
    readingMinutes: 8,
  },
  {
    slug: "seat-minimums-and-viewer-seat-costs",
    title: "Seat Minimums & Client Viewer Fees: Avoiding Budget Surprises",
    titleZh: "最低付费席位与客户只读权限：代理机构如何避开超支",
    summary: "Why Everhour (min 5), Scoro (min 5), Hubstaff (min 2), and paid approver seats multiply annual costs compared to free-guest plans.",
    summaryZh: "解析 Everhour、Scoro、Hubstaff 等最低席位条款及只读查看收费如何拉开与免费访客方案的年度差额。",
    updatedAt: "2026-12-20",
    readingMinutes: 7,
  },
  {
    slug: "self-hosted-time-trackers-kimai-solidtime-tco",
    title: "Self-Hosted Time Trackers: Kimai, solidtime & Invoice Ninja TCO",
    titleZh: "开源自建工时追踪：Kimai、solidtime 与 Invoice Ninja 综合成本",
    summary: "Review GitHub stars, exact licenses (AGPL-3.0, Elastic-2.0, MPL-2.0, MIT), VPS overhead, and break-even headcount vs SaaS.",
    summaryZh: "汇总开源项目星标、许可证条款、服务器运维开支以及与按席位云端方案的盈亏平衡人数。",
    updatedAt: "2026-12-20",
    readingMinutes: 9,
  },
  {
    slug: "agency-timesheet-migration-rfp-checklist",
    title: "Agency Timesheet Migration & RFP Evaluation Checklist",
    titleZh: "代理机构工时工具迁移与采购核对清单",
    summary: "A practical vendor-scoring framework covering retainer budgets, invoicing sync, exports, approvals, and non-tax scoping boundaries.",
    summaryZh: "提供覆盖预算预警、客户开票联动、历史导出、审批流程与合规边界的实用采购打分清单。",
    updatedAt: "2026-12-20",
    readingMinutes: 6,
  },
];

export const publicPaths: string[] = [
  "/",
  "/compare",
  "/budget",
  "/guides",
  "/pricing",
  "/export",
  "/submit",
  "/privacy",
  "/terms",
  "/refund",
  "/media-credits",
  "/feedback",
  ...COMPARE_PAIRS.map((p) => `/compare/${p.slug}`),
  ...BUDGET_SCENARIOS.map((s) => `/budget/${s.slug}`),
  ...GUIDES.map((g) => `/guides/${g.slug}`),
  ...items.map((it) => `/tools/${it.slug}`),
];
