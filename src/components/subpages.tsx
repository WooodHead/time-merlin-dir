import { useEffect, useState } from "react";
import {
  estimateTimeCost,
  getLogoPath,
  getPreviewPath,
  itemBySlug,
  items,
  pricedItems,
  type BillingCycle,
} from "../lib/catalog";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n/en";
import { formatMoney, getBillingModelLabel, getCategoryLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";
import type { BudgetScenario, ComparePair, GuideMeta } from "../data/collections";

interface GuideSection { heading: string; paragraphs: string[]; bullets?: string[] }
interface GuideDoc { slug: string; title: string; summary: string; updatedAt: string; sections: GuideSection[]; disclaimer?: string }

const guideLoaders = import.meta.glob<GuideDoc>("../data/guides/*.json", { import: "default" });

export function ToolDetailView({ slug, locale, t }: { slug: string; locale: SiteLocale; t: Messages }) {
  const tool = itemBySlug.get(slug);
  const [staff, setStaff] = useState(10);
  const [viewers, setViewers] = useState(4);
  const [cycle, setCycle] = useState<BillingCycle>("annual");
  const [pairs, setPairs] = useState<ComparePair[]>([]);

  useEffect(() => {
    trackEvent("tool_opened", slug);
    import("../data/collections").then((m) => setPairs(m.COMPARE_PAIRS.filter((p) => p.a === slug || p.b === slug).slice(0, 6))).catch(() => {});
  }, [slug]);

  if (!tool) {
    return (
      <main className="tm-wrap tm-page">
        <h1>{t.notFoundTitle}</h1>
        <a className="tm-btn tm-btn-primary" href={localizePath("/", locale)}>{t.backToDirectory}</a>
      </main>
    );
  }

  const est = estimateTimeCost(tool, staff, viewers, cycle);
  const isZh = locale === "zh" || locale === "zh-tw";

  return (
    <main className="tm-wrap tm-page">
      <a className="tm-btn tm-btn-sm" href={localizePath("/", locale)} style={{ marginBottom: 16 }}>← {t.back}</a>
      <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <img src={getLogoPath(tool)} alt={`${tool.name} logo`} width={52} height={52} style={{ borderRadius: 10, background: "var(--tm-rail)", padding: 6, objectFit: "contain" }} />
        <div>
          <h1>{tool.name}</h1>
          <p className="tm-lead" style={{ margin: 0 }}>{getCategoryLabel(tool.categoryKey, tool.category, locale)} · {getBillingModelLabel(tool.billingModel, t)}</p>
        </div>
      </div>

      <div className="tm-detail-grid">
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ borderRadius: 10, overflow: "hidden", border: "1px solid var(--tm-line)", background: "var(--tm-rail)" }}>
            <img src={getPreviewPath(tool)} alt={`${tool.name} preview`} style={{ width: "100%", display: "block", aspectRatio: "16/10", objectFit: "cover", objectPosition: "top" }} />
          </div>
          <section className="tm-panel">
            <h2>{tool.planName || tool.name}</h2>
            <p className="tm-lead" style={{ marginTop: 8 }}>{tool.summary}</p>
            {tool.note && <p style={{ fontSize: 14, color: "var(--tm-muted)", margin: "0 0 12px" }}>{tool.note}</p>}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <a className="tm-btn tm-btn-primary" href={tool.website} target="_blank" rel="noopener noreferrer">{t.visitSite}</a>
              <a className="tm-btn" href={tool.pricingUrl} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("price_opened", tool.slug)}>{t.sourceLabel}</a>
            </div>
          </section>
        </div>

        <aside className="tm-panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <h2>{t.railTitle}</h2>
          <div className="tm-field">
            <label className="tm-field-head" htmlFor="det-staff">{t.staffLabel}</label>
            <input id="det-staff" type="number" min={1} max={200} className="tm-input" value={staff} onChange={(e) => setStaff(Math.max(1, Math.min(200, Number(e.target.value) || 1)))} />
          </div>
          <div className="tm-field">
            <label className="tm-field-head" htmlFor="det-viewers">{t.viewersLabel}</label>
            <input id="det-viewers" type="number" min={0} max={100} className="tm-input" value={viewers} onChange={(e) => setViewers(Math.max(0, Math.min(100, Number(e.target.value) || 0)))} />
          </div>
          <div className="tm-cycle-toggle">
            <button type="button" className="tm-pill" data-active={cycle === "annual"} onClick={() => setCycle("annual")}>{t.cycleAnnual}</button>
            <button type="button" className="tm-pill" data-active={cycle === "monthly"} onClick={() => setCycle("monthly")}>{t.cycleMonthly}</button>
          </div>
          <div className="tm-rail-stats">
            <div className="tm-stat-line"><span>{t.estMonth}</span><strong>{est.monthlyUsd !== null ? formatMoney(est.monthlyUsd) : t.quoteLabel}</strong></div>
            <div className="tm-stat-line"><span>{t.estYear}</span><strong>{est.annualUsd !== null ? formatMoney(est.annualUsd) : "—"}</strong></div>
            <div className="tm-stat-line"><span>{t.billedSeatsLabel}</span><strong>{est.billedSeats}</strong></div>
            <div className="tm-stat-line"><span>{t.tierRuleLabel}</span><strong>{est.tierLabel}</strong></div>
            <div className="tm-stat-line"><span>{t.freeTierLabel}</span><strong>{tool.freeTierSummary || "—"}</strong></div>
            {tool.ossLicense && <div className="tm-stat-line"><span>License</span><strong>{tool.ossLicense}</strong></div>}
            {tool.githubStars !== undefined && <div className="tm-stat-line"><span>GitHub Stars</span><strong>{tool.githubStars.toLocaleString("en-US")}</strong></div>}
          </div>
          <a className="tm-btn tm-btn-primary" href={`/api/export/sample?staff=${staff}&viewers=${viewers}&cycle=${cycle}`}>{t.downloadSample}</a>
          <p className="tm-disclaimer" style={{ margin: 0 }}>{t.disclaimerBanner}</p>
        </aside>
      </div>

      {pairs.length > 0 && (
        <section className="tm-section" style={{ marginTop: 28 }}>
          <h2>{t.comparePairsTitle}</h2>
          <div className="tm-pair-grid">
            {pairs.map((p) => (
              <a key={p.slug} className="tm-pair-card" href={localizePath(`/compare/${p.slug}`, locale)}>
                <p className="tm-pair-title">{itemBySlug.get(p.a)?.name ?? p.a} vs {itemBySlug.get(p.b)?.name ?? p.b}</p>
                <p className="tm-pair-sub">{isZh ? p.angleZh : p.angle}</p>
              </a>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export function CompareView({ pairSlug, locale, t }: { pairSlug?: string; locale: SiteLocale; t: Messages }) {
  const [pairs, setPairs] = useState<ComparePair[]>([]);
  const [selected, setSelected] = useState<string[]>(["harvest", "toggl-track", "everhour"]);
  const [staff, setStaff] = useState(10);
  const [viewers, setViewers] = useState(4);
  const [cycle, setCycle] = useState<BillingCycle>("annual");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("tools");
    if (q && !pairSlug) {
      const parsed = q.split(",").filter((s) => itemBySlug.has(s)).slice(0, 3);
      if (parsed.length > 0) setSelected(parsed);
    }
    import("../data/collections").then((m) => {
      setPairs(m.COMPARE_PAIRS);
      if (pairSlug) {
        const hit = m.COMPARE_PAIRS.find((p) => p.slug === pairSlug);
        if (hit) setSelected([hit.a, hit.b]);
      }
    }).catch(() => {});
  }, [pairSlug]);

  const activeTools = selected.map((s) => itemBySlug.get(s)).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const isZh = locale === "zh" || locale === "zh-tw";

  return (
    <main className="tm-wrap tm-page">
      <h1>{t.compareTitle}</h1>
      <p className="tm-lead">{t.compareSub}</p>

      <div className="tm-panel" style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "flex-end" }}>
        <div className="tm-field" style={{ width: 150 }}>
          <label className="tm-field-head" htmlFor="cmp-staff" style={{ whiteSpace: "nowrap" }}>{t.staffLabel}</label>
          <input id="cmp-staff" type="number" min={1} max={200} className="tm-input" value={staff} onChange={(e) => setStaff(Math.max(1, Math.min(200, Number(e.target.value) || 1)))} />
        </div>
        <div className="tm-field" style={{ width: 196 }}>
          <label className="tm-field-head" htmlFor="cmp-viewers" style={{ whiteSpace: "nowrap" }}>{t.viewersLabel}</label>
          <input id="cmp-viewers" type="number" min={0} max={100} className="tm-input" value={viewers} onChange={(e) => setViewers(Math.max(0, Math.min(100, Number(e.target.value) || 0)))} />
        </div>
        <div className="tm-cycle-toggle" style={{ width: 180 }}>
          <button type="button" className="tm-pill" data-active={cycle === "annual"} onClick={() => setCycle("annual")}>{t.cycleAnnual}</button>
          <button type="button" className="tm-pill" data-active={cycle === "monthly"} onClick={() => setCycle("monthly")}>{t.cycleMonthly}</button>
        </div>
        {selected.length < 3 && (
          <div className="tm-field" style={{ minWidth: 200 }}>
            <label className="tm-field-head" htmlFor="cmp-add">{t.comparePicker}</label>
            <select id="cmp-add" className="tm-select" defaultValue="" onChange={(e) => { if (e.target.value && !selected.includes(e.target.value)) setSelected((p) => [...p, e.target.value].slice(0, 3)); e.target.value = ""; }}>
              <option value="">+ Select vendor...</option>
              {pricedItems.map((it) => <option key={it.slug} value={it.slug}>{it.name}</option>)}
            </select>
          </div>
        )}
      </div>

      <div className="tm-compare-grid">
        {activeTools.map((tool) => {
          const est = estimateTimeCost(tool, staff, viewers, cycle);
          return (
            <div key={tool.slug} className="tm-panel" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <img src={getLogoPath(tool)} alt="" width={32} height={32} style={{ borderRadius: 6, objectFit: "contain" }} />
                  <h2 style={{ fontSize: 19 }}>{tool.name}</h2>
                </div>
                {selected.length > 1 && (
                  <button type="button" className="tm-btn tm-btn-sm" onClick={() => setSelected((p) => p.filter((s) => s !== tool.slug))}>×</button>
                )}
              </div>
              <div className="tm-price-figure" style={{ fontSize: 30 }}>
                {tool.billingModel === "self-hosted-oss" ? t.ossLabel : est.monthlyUsd !== null ? `${formatMoney(est.monthlyUsd)}${t.estMonth}` : t.quoteLabel}
              </div>
              <div className="tm-rail-stats" style={{ paddingTop: 10 }}>
                <div className="tm-stat-line"><span>{t.estYear}</span><strong>{est.annualUsd !== null ? formatMoney(est.annualUsd) : "—"}</strong></div>
                <div className="tm-stat-line"><span>{t.tierRuleLabel}</span><strong>{est.tierLabel}</strong></div>
                <div className="tm-stat-line"><span>{t.modelFilterLabel}</span><strong>{getBillingModelLabel(tool.billingModel, t)}</strong></div>
                <div className="tm-stat-line"><span>{t.freeTierLabel}</span><strong>{tool.freeTierSummary || "—"}</strong></div>
                <div className="tm-stat-line"><span>{t.invoicingBadge}</span><strong>{tool.pricing?.includesInvoicing ? "Yes" : "No"}</strong></div>
                <div className="tm-stat-line"><span>{t.freeViewersBadge}</span><strong>{(tool.pricing?.freeViewers ?? 0) >= 50 ? "Yes" : "Paid seat"}</strong></div>
              </div>
              <a className="tm-btn tm-btn-sm" href={localizePath(`/tools/${tool.slug}`, locale)}>{t.viewDetails}</a>
            </div>
          );
        })}
      </div>

      <section className="tm-section" style={{ marginTop: 28 }}>
        <h2>{t.comparePairsTitle}</h2>
        <div className="tm-pair-grid">
          {pairs.map((p) => (
            <a key={p.slug} className="tm-pair-card" href={localizePath(`/compare/${p.slug}`, locale)}>
              <p className="tm-pair-title">{itemBySlug.get(p.a)?.name ?? p.a} vs {itemBySlug.get(p.b)?.name ?? p.b}</p>
              <p className="tm-pair-sub">{isZh ? p.angleZh : p.angle}</p>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}

export function BudgetView({ scenarioSlug, locale, t }: { scenarioSlug?: string; locale: SiteLocale; t: Messages }) {
  const [scenarios, setScenarios] = useState<BudgetScenario[]>([]);
  const isZh = locale === "zh" || locale === "zh-tw";

  useEffect(() => {
    import("../data/collections").then((m) => setScenarios(m.BUDGET_SCENARIOS)).catch(() => {});
  }, []);

  const current = scenarioSlug ? scenarios.find((s) => s.slug === scenarioSlug) : null;
  const toolA = current ? itemBySlug.get(current.a) : null;
  const toolB = current ? itemBySlug.get(current.b) : null;

  return (
    <main className="tm-wrap tm-page">
      <h1>{current ? (isZh ? current.titleZh : current.title) : t.budgetTitle}</h1>
      <p className="tm-lead">{t.budgetSub}</p>

      {current && toolA && toolB && (
        <section className="tm-compare-grid" style={{ marginBottom: 32 }}>
          {[toolA, toolB].map((tool) => {
            const est = estimateTimeCost(tool, current.staff, current.viewers, current.cycle);
            return (
              <div key={tool.slug} className="tm-panel">
                <h2>{tool.name}</h2>
                <div className="tm-price-figure" style={{ fontSize: 32 }}>
                  {tool.billingModel === "self-hosted-oss" ? t.ossLabel : est.monthlyUsd !== null ? `${formatMoney(est.monthlyUsd)}${t.estMonth}` : t.quoteLabel}
                </div>
                <p className="tm-stage-meta">{current.staff} {t.staffUnit} · {current.viewers} {t.viewersUnit} · {current.cycle} · {est.tierLabel}</p>
                <p style={{ fontSize: 14, color: "var(--tm-muted)", marginBottom: 14 }}>{tool.note || tool.summary}</p>
                <a className="tm-btn tm-btn-sm" href={localizePath(`/tools/${tool.slug}`, locale)}>{t.viewDetails}</a>
              </div>
            );
          })}
        </section>
      )}

      <div className="tm-pair-grid">
        {scenarios.map((s) => {
          const ta = itemBySlug.get(s.a);
          const tb = itemBySlug.get(s.b);
          const ea = ta ? estimateTimeCost(ta, s.staff, s.viewers, s.cycle) : null;
          const eb = tb ? estimateTimeCost(tb, s.staff, s.viewers, s.cycle) : null;
          return (
            <a key={s.slug} className="tm-pair-card" href={localizePath(`/budget/${s.slug}`, locale)}>
              <p className="tm-pair-title">{isZh ? s.titleZh : s.title}</p>
              <p className="tm-pair-sub">
                {ta?.name}: {ea?.monthlyUsd !== null ? formatMoney(ea?.monthlyUsd ?? null) : "—"} vs {tb?.name}: {eb?.monthlyUsd !== null ? formatMoney(eb?.monthlyUsd ?? null) : "—"} ({s.cycle})
              </p>
            </a>
          );
        })}
      </div>

      <p className="tm-disclaimer">{items.length} tools tracked · {t.disclaimerBanner}</p>
    </main>
  );
}

export function GuidesView({ guideSlug, locale, t }: { guideSlug?: string; locale: SiteLocale; t: Messages }) {
  const [guides, setGuides] = useState<GuideMeta[]>([]);
  const [doc, setDoc] = useState<GuideDoc | null>(null);
  const isZh = locale === "zh" || locale === "zh-tw";

  useEffect(() => {
    import("../data/collections").then((m) => setGuides(m.GUIDES)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!guideSlug) { setDoc(null); return; }
    const langKey = isZh ? "zh" : "en";
    const key = `../data/guides/${guideSlug}.${langKey}.json`;
    const fallback = `../data/guides/${guideSlug}.en.json`;
    const loader = guideLoaders[key] || guideLoaders[fallback];
    if (loader) loader().then((d) => setDoc(d)).catch(() => setDoc(null));
  }, [guideSlug, isZh]);

  if (guideSlug) {
    return (
      <main className="tm-wrap tm-page">
        <a className="tm-btn tm-btn-sm" href={localizePath("/guides", locale)} style={{ marginBottom: 16 }}>← {t.guidesTitle}</a>
        {doc ? (
          <article className="tm-prose">
            <h1>{doc.title}</h1>
            <p className="tm-lead">{doc.summary}</p>
            <p className="tm-stage-meta">{t.checkedPrefix} {doc.updatedAt}</p>
            {doc.sections.map((sec, idx) => (
              <section key={idx}>
                <h2>{sec.heading}</h2>
                {sec.paragraphs.map((p, pi) => <p key={pi}>{p}</p>)}
                {sec.bullets && <ul>{sec.bullets.map((b, bi) => <li key={bi}>{b}</li>)}</ul>}
              </section>
            ))}
            <p className="tm-disclaimer">{doc.disclaimer || t.disclaimerBanner}</p>
          </article>
        ) : <p className="tm-lead">Loading guide...</p>}
      </main>
    );
  }

  return (
    <main className="tm-wrap tm-page">
      <h1>{t.guidesTitle}</h1>
      <p className="tm-lead">{t.guidesSub}</p>
      <div className="tm-pair-grid">
        {guides.map((g) => (
          <a key={g.slug} className="tm-pair-card" href={localizePath(`/guides/${g.slug}`, locale)}>
            <p className="tm-pair-title">{isZh ? g.titleZh : g.title}</p>
            <p className="tm-pair-sub">{isZh ? g.summaryZh : g.summary}</p>
          </a>
        ))}
      </div>
    </main>
  );
}
