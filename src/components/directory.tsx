import { useEffect, useMemo, useState } from "react";
import {
  estimateTimeCost,
  getBenchmarkStats,
  getLogoPath,
  getPreviewPath,
  items,
  pricedItems,
  type BillingCycle,
  type BillingModel,
  type TimeTool,
} from "../lib/catalog";
import type { SiteLocale } from "../lib/i18n-prefix-seo";
import { localizePath } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n/en";
import { formatMoney, formatTemplate, getBillingModelLabel, getCategoryLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";

interface DiscoveredItem {
  slug: string;
  name: string;
  website: string;
  topic: string;
  stars: number;
  sourceUpdatedAt: string;
}

const STAFF_PRESETS = [3, 5, 10, 20, 35, 50];
const VIEWER_PRESETS = [0, 2, 4, 8, 15];

export function DirectoryHome({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const [staff, setStaff] = useState(10);
  const [viewers, setViewers] = useState(4);
  const [cycle, setCycle] = useState<BillingCycle>("annual");
  const [model, setModel] = useState<"all" | BillingModel>("all");
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [pricedOnly, setPricedOnly] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [discovered, setDiscovered] = useState<DiscoveredItem[]>([]);

  useEffect(() => {
    trackEvent("directory_visit", "");
    fetch("/api/discovery/items")
      .then((r) => r.json())
      .then((d) => {
        const list = (d as { items?: DiscoveredItem[] })?.items;
        if (Array.isArray(list)) setDiscovered(list.slice(0, 6));
      })
      .catch(() => {});
  }, []);

  const categories = useMemo(() => {
    const keys = Array.from(new Set(items.map((i) => i.categoryKey)));
    return keys.sort();
  }, []);

  const modelCounts = useMemo(() => {
    const c = { all: items.length, "per-seat": 0, "seat-minimum": 0, "free-unlimited": 0, "self-hosted-oss": 0 };
    for (const it of items) c[it.billingModel]++;
    return c;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((it) => {
      if (model !== "all" && it.billingModel !== model) return false;
      if (category !== "all" && it.categoryKey !== category) return false;
      if (pricedOnly && !it.priced) return false;
      if (q) {
        const hay = `${it.name} ${it.summary} ${it.category} ${it.planName} ${it.priceLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [model, category, pricedOnly, search]);

  const bench = useMemo(() => getBenchmarkStats(staff, viewers, cycle), [staff, viewers, cycle]);

  function toggleCompare(slug: string) {
    setSelected((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 3) return [...prev.slice(1), slug];
      trackEvent("compare_added", slug);
      return [...prev, slug];
    });
  }

  function resetFilters() {
    setModel("all");
    setCategory("all");
    setSearch("");
    setPricedOnly(false);
  }

  function openCompare() {
    if (selected.length === 0) return;
    trackEvent("compare_opened", selected.join(","));
    window.location.href = localizePath(`/compare?tools=${encodeURIComponent(selected.join(","))}`, locale);
  }

  return (
    <main className="tm-wrap">
      <section className="tm-hero">
        <p className="tm-eyebrow">{t.heroEyebrow}</p>
        <div className="tm-hero-row">
          <div>
            <h1>{t.heroTitle}</h1>
            <p className="tm-hero-sub">{formatTemplate(t.heroSub, { count: items.length, priced: pricedItems.length })}</p>
          </div>
          <div className="tm-hero-actions">
            <a className="tm-btn tm-btn-primary" href={`/api/export/sample?staff=${staff}&viewers=${viewers}&cycle=${cycle}`} onClick={() => trackEvent("sample_download", "hero")}>
              {t.downloadSample}
            </a>
            <a className="tm-btn" href={localizePath("/pricing", locale)}>
              {t.unlockPro}
            </a>
          </div>
        </div>
      </section>

      <div className="tm-workspace">
        <aside className="tm-rail" aria-label={t.railTitle}>
          <h2 className="tm-rail-title">{t.railTitle}</h2>

          <div className="tm-field">
            <div className="tm-field-head">
              <label htmlFor="tm-staff">{t.staffLabel}</label>
              <span className="tm-field-val">{staff} {t.staffUnit}</span>
            </div>
            <input
              id="tm-staff"
              type="number"
              min={1}
              max={200}
              className="tm-input"
              value={staff}
              onChange={(e) => {
                setStaff(Math.max(1, Math.min(200, Number(e.target.value) || 1)));
                trackEvent("budget_changed", "staff");
              }}
            />
            <div className="tm-pill-strip">
              {STAFF_PRESETS.map((n) => (
                <button key={n} type="button" className="tm-pill" data-active={staff === n} onClick={() => setStaff(n)}>{n}</button>
              ))}
            </div>
          </div>

          <div className="tm-field">
            <div className="tm-field-head">
              <label htmlFor="tm-viewers">{t.viewersLabel}</label>
              <span className="tm-field-val">{viewers} {t.viewersUnit}</span>
            </div>
            <input
              id="tm-viewers"
              type="number"
              min={0}
              max={100}
              className="tm-input"
              value={viewers}
              onChange={(e) => {
                setViewers(Math.max(0, Math.min(100, Number(e.target.value) || 0)));
                trackEvent("budget_changed", "viewers");
              }}
            />
            <div className="tm-pill-strip">
              {VIEWER_PRESETS.map((n) => (
                <button key={n} type="button" className="tm-pill" data-active={viewers === n} onClick={() => setViewers(n)}>{n}</button>
              ))}
            </div>
          </div>

          <div className="tm-field">
            <span className="tm-field-head">{t.cycleLabel}</span>
            <div className="tm-cycle-toggle">
              <button type="button" className="tm-pill" data-active={cycle === "annual"} onClick={() => setCycle("annual")}>{t.cycleAnnual}</button>
              <button type="button" className="tm-pill" data-active={cycle === "monthly"} onClick={() => setCycle("monthly")}>{t.cycleMonthly}</button>
            </div>
          </div>

          <div className="tm-field">
            <label className="tm-field-head" htmlFor="tm-search">{t.searchLabel}</label>
            <input
              id="tm-search"
              type="search"
              className="tm-input"
              placeholder={t.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="tm-field">
            <label className="tm-field-head" htmlFor="tm-cat">{t.categoryLabel}</label>
            <select id="tm-cat" className="tm-select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="all">{t.allCategories}</option>
              {categories.map((key) => (
                <option key={key} value={key}>{getCategoryLabel(key, key, locale)}</option>
              ))}
            </select>
          </div>

          <div className="tm-field">
            <span className="tm-field-head">{t.modelFilterLabel}</span>
            <div className="tm-model-list">
              {(["all", "per-seat", "seat-minimum", "free-unlimited", "self-hosted-oss"] as const).map((m) => (
                <button key={m} type="button" className="tm-model-btn" data-active={model === m} onClick={() => setModel(m)}>
                  <span>{getBillingModelLabel(m, t)}</span>
                  <span className="tm-model-count">{modelCounts[m]}</span>
                </button>
              ))}
            </div>
          </div>

          <label className="tm-check-row">
            <input type="checkbox" checked={pricedOnly} onChange={(e) => setPricedOnly(e.target.checked)} />
            <span>{t.pricedOnly}</span>
          </label>

          <div className="tm-rail-stats">
            <div className="tm-stat-line">
              <span>{t.benchmarkMedian}</span>
              <strong>{bench.medianCost !== null ? `${formatMoney(bench.medianCost)}${t.estMonth}` : "—"}</strong>
            </div>
            <div className="tm-stat-line">
              <span>{t.benchmarkLowest}</span>
              <strong>{bench.lowestTool ? `${bench.lowestTool.name} ${formatMoney(bench.lowestCost)}` : "—"}</strong>
            </div>
          </div>

          <button type="button" className="tm-btn tm-btn-sm" onClick={resetFilters}>{t.clearFilters}</button>
        </aside>

        <section className="tm-stage" aria-label={t.navDirectory}>
          <div className="tm-stage-bar">
            <span className="tm-stage-meta">{formatTemplate(t.benchmarkShowing, { shown: filtered.length, total: items.length })}</span>
            <span className="tm-stage-meta">{staff} {t.staffUnit} · {viewers} {t.viewersUnit} · {cycle === "annual" ? t.cycleAnnual : t.cycleMonthly}</span>
          </div>

          {filtered.length === 0 ? (
            <div className="tm-empty">
              <h2>{t.noResultsTitle}</h2>
              <p className="tm-lead" style={{ margin: "8px auto 16px" }}>{t.noResultsBody}</p>
              <button type="button" className="tm-btn tm-btn-primary" onClick={resetFilters}>{t.clearFilters}</button>
            </div>
          ) : (
            <div className="tm-grid">
              {filtered.map((tool) => (
                <ToolCard
                  key={tool.slug}
                  tool={tool}
                  locale={locale}
                  t={t}
                  staff={staff}
                  viewers={viewers}
                  cycle={cycle}
                  isSelected={selected.includes(tool.slug)}
                  onToggleCompare={() => toggleCompare(tool.slug)}
                />
              ))}
            </div>
          )}

          <p className="tm-disclaimer">{t.disclaimerBanner}</p>
        </section>
      </div>

      {discovered.length > 0 && (
        <section className="tm-section">
          <h2>{t.ossDiscoveredTitle}</h2>
          <p className="tm-lead">{t.ossDiscoveredSub}</p>
          <div className="tm-discovery-grid">
            {discovered.map((d) => (
              <div key={d.slug} className="tm-disc-item">
                <a href={d.website} target="_blank" rel="noopener noreferrer">{d.name}</a>
                <p>{d.topic || "Open-source time tracking repository"}</p>
                <span className="tm-stage-meta">★ {d.stars.toLocaleString("en-US")} · {d.sourceUpdatedAt}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {selected.length > 0 && (
        <div className="tm-float-bar" role="status" aria-live="polite">
          <span>{formatTemplate(t.compareBarText, { n: selected.length })}</span>
          <button type="button" className="tm-btn tm-btn-primary tm-btn-sm" onClick={openCompare}>
            {t.compare} ({selected.length})
          </button>
          <button type="button" className="tm-btn tm-btn-sm" style={{ background: "transparent", color: "var(--tm-bg)", borderColor: "rgba(250,246,240,0.35)" }} onClick={() => setSelected([])}>
            {t.clearShortlist}
          </button>
        </div>
      )}
    </main>
  );
}

function ToolCard({
  tool,
  locale,
  t,
  staff,
  viewers,
  cycle,
  isSelected,
  onToggleCompare,
}: {
  tool: TimeTool;
  locale: SiteLocale;
  t: Messages;
  staff: number;
  viewers: number;
  cycle: BillingCycle;
  isSelected: boolean;
  onToggleCompare: () => void;
}) {
  const est = estimateTimeCost(tool, staff, viewers, cycle);
  const freeGuests = (tool.pricing?.freeViewers ?? 0) >= 50;
  const paidViewers = (tool.pricing?.viewerSeatAnnual ?? 0) > 0;

  return (
    <article className="tm-row" data-slug={tool.slug}>
      <div className="tm-row-head">
        <div className="tm-row-ident">
          <img className="tm-row-logo" src={getLogoPath(tool)} alt={`${tool.name} logo`} width={38} height={38} loading="lazy" />
          <div className="tm-row-title-wrap">
            <h3 className="tm-row-title">
              <a href={localizePath(`/tools/${tool.slug}`, locale)} onClick={() => trackEvent("tool_opened", tool.slug)}>{tool.name}</a>
            </h3>
            <p className="tm-row-cat">{getCategoryLabel(tool.categoryKey, tool.category, locale)}</p>
          </div>
        </div>
        <div className="tm-price-box">
          <div className="tm-price-main">
            {tool.billingModel === "self-hosted-oss"
              ? t.ossLabel
              : est.monthlyUsd !== null
                ? est.monthlyUsd === 0
                  ? t.freeLabel
                  : `${formatMoney(est.monthlyUsd)}${t.estMonth}`
                : t.quoteLabel}
          </div>
          <div className="tm-price-sub">
            {est.annualUsd !== null && est.annualUsd > 0
              ? `${formatMoney(est.annualUsd)}${t.estYear}`
              : est.tierLabel}
          </div>
        </div>
      </div>

      <a className="tm-row-preview" href={localizePath(`/tools/${tool.slug}`, locale)} aria-label={tool.name}>
        <img src={getPreviewPath(tool)} alt={`${tool.name} website preview`} width={400} height={250} loading="lazy" />
      </a>

      <p className="tm-row-summary">{tool.summary}</p>

      <div className="tm-tags">
        <span className={`tm-tag ${tool.billingModel === "seat-minimum" ? "tm-tag-accent" : tool.billingModel === "self-hosted-oss" ? "tm-tag-ok" : ""}`}>
          {getBillingModelLabel(tool.billingModel, t)}
        </span>
        {tool.pricing?.minSeats && tool.pricing.minSeats > 1 && (
          <span className="tm-tag tm-tag-brass">Min {tool.pricing.minSeats} seats</span>
        )}
        {tool.pricing?.includesInvoicing && <span className="tm-tag">{t.invoicingBadge}</span>}
        {tool.priced && freeGuests && <span className="tm-tag tm-tag-ok">{t.freeViewersBadge}</span>}
        {tool.priced && paidViewers && <span className="tm-tag tm-tag-accent">{t.paidViewersBadge}</span>}
      </div>

      <div className="tm-row-actions">
        <span className="tm-stage-meta">{tool.priced ? tool.priceLabel : `${t.checkedPrefix} ${tool.sourceChecked}`}</span>
        <div className="tm-row-btns">
          <button type="button" className={`tm-btn tm-btn-sm ${isSelected ? "tm-btn-primary" : ""}`} onClick={onToggleCompare}>
            {isSelected ? t.added : t.compare}
          </button>
          <a className="tm-btn tm-btn-sm" href={localizePath(`/tools/${tool.slug}`, locale)}>{t.viewDetails}</a>
        </div>
      </div>
    </article>
  );
}
