import { useEffect, useState } from "react";
import { items } from "../lib/catalog";
import { createWindseedAccountHook } from "../lib/shared-kit/directory-account-client";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n/en";
import { formatTemplate } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";
import { FeedbackForm } from "./feedback";

const useAccount = createWindseedAccountHook("time-merlin-dir", "https://timemerlin.windseed.app");

export function PricingView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const { account, startGoogleSignIn, startCheckout } = useAccount();
  const [msg, setMsg] = useState("");

  useEffect(() => { trackEvent("pricing_view", "pricing"); }, []);

  async function buy(plan: "pro" | "featured") {
    trackEvent("checkout_started", plan);
    const res = await startCheckout(plan);
    if (!res.ok && res.error) setMsg(res.error);
  }

  const zh = locale === "zh" || locale === "zh-tw";

  return (
    <main className="tm-wrap tm-page">
      <h1>{t.pricingTitle}</h1>
      <p className="tm-lead">{t.pricingSub}</p>

      {/* 未登录用户保留次级 Google 登录入口，便于已购用户恢复权限 */}
      {!account.loggedIn && (
        <div className="tm-signin-bar">
          <span>{zh ? "已有 Pro？使用 Google 登录恢复权限。" : "Already own Pro? Sign in with Google to restore access."}</span>
          <button type="button" className="tm-btn" onClick={() => startGoogleSignIn()}>{t.signInGoogle}</button>
        </div>
      )}

      <div className="tm-pricing-grid">
        <div className="tm-panel" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h2>{t.proTitle}</h2>
          <div className="tm-price-figure">{t.proPrice} <span style={{ fontSize: 15, color: "var(--tm-muted)", fontWeight: 500 }}>{t.proUnit}</span></div>
          <p className="tm-lead" style={{ margin: 0 }}>{formatTemplate(t.proDesc, { count: items.length })}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: "auto", paddingTop: 12 }}>
            {account.active ? (
              <a className="tm-btn tm-btn-primary" href="/api/export/workbook?staff=10&viewers=4&cycle=annual">{t.exportTitle}</a>
            ) : (
              <button type="button" className="tm-btn tm-btn-primary" onClick={() => buy("pro")}>{t.unlockPro}</button>
            )}
            <a className="tm-btn" href="/api/export/sample?staff=10&viewers=4&cycle=annual">{t.downloadSample}</a>
          </div>
        </div>

        <div className="tm-panel" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h2>{t.featuredTitle}</h2>
          <div className="tm-price-figure">{t.featuredPrice} <span style={{ fontSize: 15, color: "var(--tm-muted)", fontWeight: 500 }}>{t.featuredUnit}</span></div>
          <p className="tm-lead" style={{ margin: 0 }}>{t.featuredDesc}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: "auto", paddingTop: 12 }}>
            <button type="button" className="tm-btn" onClick={() => buy("featured")}>{t.featuredTitle}</button>
            <a className="tm-btn" href={localizePath("/submit", locale)}>{t.navSubmit}</a>
          </div>
        </div>
      </div>

      {msg && <p style={{ color: "var(--tm-accent)", marginTop: 14 }}>{msg}</p>}
      <p className="tm-disclaimer">{t.disclaimerBanner}</p>
    </main>
  );
}

export function ExportView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const { account, startGoogleSignIn, startCheckout } = useAccount();
  const [staff, setStaff] = useState(10);
  const [viewers, setViewers] = useState(4);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");
  const [msg, setMsg] = useState("");

  // 导出页免前置登录直接发起结账
  async function handleUnlock() {
    setMsg("");
    trackEvent("checkout_started", "pro");
    const res = await startCheckout("pro");
    if (!res.ok && res.error) setMsg(res.error);
  }

  return (
    <main className="tm-wrap tm-page">
      <h1>{t.exportTitle}</h1>
      <p className="tm-lead">{t.exportSub}</p>

      <div className="tm-panel" style={{ maxWidth: 660, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div className="tm-field">
            <label className="tm-field-head" htmlFor="exp-staff">{t.staffLabel}</label>
            <input id="exp-staff" type="number" min={1} max={200} className="tm-input" value={staff} onChange={(e) => setStaff(Math.max(1, Math.min(200, Number(e.target.value) || 1)))} />
          </div>
          <div className="tm-field">
            <label className="tm-field-head" htmlFor="exp-viewers">{t.viewersLabel}</label>
            <input id="exp-viewers" type="number" min={0} max={100} className="tm-input" value={viewers} onChange={(e) => setViewers(Math.max(0, Math.min(100, Number(e.target.value) || 0)))} />
          </div>
        </div>
        <div className="tm-cycle-toggle" style={{ maxWidth: 220 }}>
          <button type="button" className="tm-pill" data-active={cycle === "annual"} onClick={() => setCycle("annual")}>{t.cycleAnnual}</button>
          <button type="button" className="tm-pill" data-active={cycle === "monthly"} onClick={() => setCycle("monthly")}>{t.cycleMonthly}</button>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <a className="tm-btn" href={`/api/export/sample?staff=${staff}&viewers=${viewers}&cycle=${cycle}`} onClick={() => trackEvent("sample_download", "export")}>{t.downloadSample}</a>
          {account.active ? (
            <a className="tm-btn tm-btn-primary" href={`/api/export/workbook?staff=${staff}&viewers=${viewers}&cycle=${cycle}`} onClick={() => trackEvent("export_download", "full")}>{t.exportTitle} (.xlsx)</a>
          ) : (
            <>
              <button type="button" className="tm-btn tm-btn-primary" onClick={handleUnlock}>{t.unlockPro}</button>
              {!account.loggedIn && (
                <button type="button" className="tm-btn" onClick={() => startGoogleSignIn()}>{t.signInGoogle}</button>
              )}
            </>
          )}
        </div>
        {msg && <p style={{ color: "var(--tm-accent)", margin: 0 }}>{msg}</p>}
        <p className="tm-stage-meta" style={{ margin: 0 }}>5 sheets: Inputs, Rate Comparison, Team &amp; Viewer Matrix, Full Directory, Timesheet &amp; Invoicing Scorecard.</p>
      </div>
      <div style={{ marginTop: 18 }}>
        <a className="tm-btn tm-btn-sm" href={localizePath("/pricing", locale)}>{t.navPricing}</a>
      </div>
    </main>
  );
}

export function SubmitView({ t }: { locale: SiteLocale; t: Messages }) {
  const { account, startGoogleSignIn, startCheckout } = useAccount();
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [topic, setTopic] = useState("Agency time & billing");
  const [summary, setSummary] = useState("");
  const [offer, setOffer] = useState("");
  const [tier, setTier] = useState<"standard" | "featured">("standard");
  const [status, setStatus] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!account.loggedIn) { startGoogleSignIn(); return; }
    setStatus("Submitting...");
    const res = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name, website, topic, summary, offer, tier }),
    });
    const d = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string; error?: string };
    if (!res.ok || !d.ok) { setStatus(d.error || "Submission failed"); return; }
    trackEvent("vendor_submitted", tier);
    if (tier === "featured" && d.id) {
      await startCheckout("featured", d.id);
      return;
    }
    setStatus(`Submitted (${d.id}) — pending editorial check.`);
    setName(""); setWebsite(""); setSummary(""); setOffer("");
  }

  return (
    <main className="tm-wrap tm-page">
      <h1>{t.submitTitle}</h1>
      <p className="tm-lead">{t.submitSub}</p>
      {!account.loggedIn && (
        <div className="tm-signin-bar" style={{ marginBottom: 20 }}>
          <span>{t.pricingSignInNote}</span>
          <button type="button" className="tm-btn tm-btn-primary" onClick={() => startGoogleSignIn()}>{t.signInGoogle}</button>
        </div>
      )}
      <form className="tm-panel" onSubmit={onSubmit} style={{ maxWidth: 640, display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="tm-field"><label className="tm-field-head" htmlFor="sub-name">Product name</label><input id="sub-name" required className="tm-input" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="tm-field"><label className="tm-field-head" htmlFor="sub-url">Official HTTPS URL</label><input id="sub-url" required type="url" className="tm-input" placeholder="https://" value={website} onChange={(e) => setWebsite(e.target.value)} /></div>
        <div className="tm-field"><label className="tm-field-head" htmlFor="sub-topic">Category</label><input id="sub-topic" required className="tm-input" value={topic} onChange={(e) => setTopic(e.target.value)} /></div>
        <div className="tm-field"><label className="tm-field-head" htmlFor="sub-sum">Pricing & viewer-seat summary</label><textarea id="sub-sum" required minLength={10} className="tm-textarea" value={summary} onChange={(e) => setSummary(e.target.value)} /></div>
        <div className="tm-field"><label className="tm-field-head" htmlFor="sub-offer">Optional note or trial</label><input id="sub-offer" className="tm-input" value={offer} onChange={(e) => setOffer(e.target.value)} /></div>
        <div className="tm-field">
          <label className="tm-field-head" htmlFor="sub-tier">Review tier</label>
          <select id="sub-tier" className="tm-select" value={tier} onChange={(e) => setTier(e.target.value as typeof tier)}>
            <option value="standard">Standard review ($0)</option>
            <option value="featured">Priority featured review ($34 one-time)</option>
          </select>
        </div>
        <div><button type="submit" className="tm-btn tm-btn-primary">{tier === "featured" ? "Submit & continue to $34 review" : "Submit for review"}</button></div>
        {status && <p style={{ margin: 0, fontSize: 14 }}>{status}</p>}
      </form>
    </main>
  );
}

export function AccountView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const { account, startGoogleSignIn, signOut, startCheckout } = useAccount();
  const [presets, setPresets] = useState<Array<{ id: string; label: string; staff_count: number; viewer_count: number; billing_cycle: string }>>([]);

  useEffect(() => {
    if (!account.loggedIn) return;
    fetch("/api/presets", { credentials: "include" }).then((r) => r.json()).then((d) => {
      const list = (d as { items?: typeof presets })?.items;
      if (Array.isArray(list)) setPresets(list);
    }).catch(() => {});
  }, [account.loggedIn]);

  return (
    <main className="tm-wrap tm-page">
      <h1>{t.accountTitle}</h1>
      <p className="tm-lead">{t.accountSub}</p>
      <div className="tm-panel" style={{ maxWidth: 640, display: "flex", flexDirection: "column", gap: 14 }}>
        {account.loading ? <p>Checking session...</p> : !account.loggedIn ? (
          <>
            <p style={{ margin: 0 }}>{t.pricingSignInNote}</p>
            <div><button type="button" className="tm-btn tm-btn-primary" onClick={() => startGoogleSignIn()}>{t.signInGoogle}</button></div>
          </>
        ) : (
          <>
            <div className="tm-stat-line"><span>Signed in</span><strong>{account.email}</strong></div>
            <div className="tm-stat-line"><span>Plan</span><strong>{account.active ? "Pro Workbook" : "Free"}</strong></div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {account.active ? (
                <a className="tm-btn tm-btn-primary" href={localizePath("/export", locale)}>{t.navExport}</a>
              ) : (
                <button type="button" className="tm-btn tm-btn-primary" onClick={() => startCheckout("pro")}>{t.unlockPro}</button>
              )}
              <button type="button" className="tm-btn" onClick={signOut}>{t.signOut}</button>
            </div>
            {presets.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <h2 style={{ fontSize: 18, marginBottom: 8 }}>Saved presets</h2>
                {presets.map((p) => (
                  <div key={p.id} className="tm-stat-line"><span>{p.label}</span><strong>{p.staff_count}s / {p.viewer_count}v ({p.billing_cycle})</strong></div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export function MediaCreditsView({ t }: { t: Messages }) {
  const [rows, setRows] = useState<Array<{ slug: string; name: string; sourceUrl: string; logoSource: string; previewSource: string; capturedAt: string }>>([]);
  useEffect(() => {
    import("../data/media-credits.json").then((m) => setRows(m.default as typeof rows)).catch(() => {});
  }, []);
  return (
    <main className="tm-wrap tm-page">
      <h1>{t.creditsTitle}</h1>
      <p className="tm-lead">{t.creditsSub}</p>
      <div className="tm-table-wrap">
        <table className="tm-table">
          <thead><tr><th>Vendor</th><th>Logo source</th><th>Preview source</th><th>Captured</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug}>
                <td><a href={r.sourceUrl} target="_blank" rel="noopener noreferrer">{r.name}</a></td>
                <td>{r.logoSource}</td>
                <td>{r.previewSource}</td>
                <td>{r.capturedAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

export function LegalView({ kind, t }: { kind: "privacy" | "terms" | "refund"; locale: SiteLocale; t: Messages }) {
  const title = kind === "privacy" ? t.privacyTitle : kind === "terms" ? t.termsTitle : t.refundTitle;
  return (
    <main className="tm-wrap tm-page tm-prose">
      <h1>{title}</h1>
      {kind === "privacy" && (
        <>
          <p>TimeMerlin uses Google sign-in via Windseed only when you choose to save presets, download Pro workbooks, or submit a vendor listing. Anonymous browsing stores no personal data beyond local calculator preferences.</p>
          <p>We record aggregate page views and calculator interactions solely to maintain pricing accuracy and improve directory utility.</p>
        </>
      )}
      {kind === "terms" && (
        <>
          <p>TimeMerlin provides independent software pricing comparisons checked from public vendor pages. Estimates are for agency and studio budgeting reference only and do not constitute payroll tax, labor-law, accounting, or legal advice.</p>
          <p>Always confirm current seat minimums, viewer fees, and contract terms directly on the vendor website before purchasing.</p>
        </>
      )}
      {kind === "refund" && (
        <>
          <p>If the $19 Excel workbook fails to open or calculate formulas as described, contact us via the Feedback page within 14 days for a prompt review and refund via Dodo Payments.</p>
          <p>Featured listing payments ($34) cover priority editorial verification and 90-day placement for eligible time tracking products; ineligible submissions are refunded.</p>
        </>
      )}
    </main>
  );
}

export function FeedbackView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  return (
    <main className="tm-wrap tm-page">
      <h1>{t.feedbackTitle}</h1>
      <p className="tm-lead">{t.feedbackSub}</p>
      <FeedbackForm locale={locale} t={t} />
    </main>
  );
}
