import { useEffect, useState } from "react";
import { createRootRouteWithContext, HeadContent, Outlet, Scripts, useLocation } from "@tanstack/react-router";
import cssUrl from "../styles/site.css?url";
import {
  buildLocaleSwitchHref,
  buildMultilingualSeoHead,
  LOCALE_DESCRIPTORS,
  localizePath,
  stripLocalePrefix,
  SUPPORTED_LOCALES,
  type SiteLocale,
} from "../lib/i18n-prefix-seo";
import { getMessagesSync, loadMessages, registerMessages } from "../lib/i18n";
import type { Messages } from "../lib/i18n/en";
import { MissingPage } from "../components/missing";
import { initTelemetry } from "../lib/telemetry";
import type { RouterContext } from "../router";

const PROD_ORIGIN = "https://timemerlin.windseed.app";

export function buildCleanHead(input: { locale: SiteLocale; pathname: string; title: string; description: string }) {
  const head = buildMultilingualSeoHead({
    origin: PROD_ORIGIN,
    locale: input.locale,
    pathname: input.pathname,
    title: input.title,
    description: input.description,
  });
  return {
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      ...head.meta.filter((m) => m.property !== "og:image" && m.name !== "twitter:image"),
    ],
    links: [{ rel: "stylesheet", href: cssUrl }, ...head.links],
  };
}

export const Route = createRootRouteWithContext<RouterContext>()({
  loader: async ({ context }) => {
    const locale = context.getLocale();
    const messages = await loadMessages(locale);
    return { locale, messages };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? "en";
    const messages = loaderData?.messages ?? getMessagesSync(locale);
    return buildCleanHead({
      locale,
      pathname: "/",
      title: `${messages.heroTitle} | TimeMerlin`,
      description: messages.heroSub,
    });
  },
  component: RootLayout,
  notFoundComponent: () => <MissingPage />,
});

function RootLayout() {
  const { locale, messages } = Route.useLoaderData();
  registerMessages(locale, messages);
  const location = useLocation();
  const rawPath = stripLocalePrefix(location.pathname);
  const [t, setT] = useState<Messages>(messages);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => { setT(messages); }, [messages]);
  useEffect(() => { initTelemetry(); }, []);

  const navLinks = [
    { to: "/", label: t.navDirectory },
    { to: "/compare", label: t.navCompare },
    { to: "/budget", label: t.navBudget },
    { to: "/guides", label: t.navGuides },
    { to: "/export", label: t.navExport },
    { to: "/pricing", label: t.navPricing },
    { to: "/submit", label: t.navSubmit },
  ];

  function onSwitchLocale(next: SiteLocale) {
    window.location.href = buildLocaleSwitchHref(next, localizePath(rawPath, locale), location.searchStr || "");
  }

  return (
    <html lang={LOCALE_DESCRIPTORS[locale].htmlLang}>
      <head><HeadContent /></head>
      <body>
        <header className="tm-header-outer">
          <div className="tm-header">
            <a className="tm-brand" href={localizePath("/", locale)}>
              <span className="tm-mark" aria-hidden="true">TM</span>
              <span>TimeMerlin</span>
            </a>
            <nav className="tm-nav" aria-label="Main navigation">
              {navLinks.map((n) => (
                <a key={n.to} href={localizePath(n.to, locale)} data-active={rawPath === n.to || (n.to !== "/" && rawPath.startsWith(n.to))}>
                  {n.label}
                </a>
              ))}
            </nav>
            <div className="tm-header-actions">
              <select className="tm-lang-select" aria-label="Language" value={locale} onChange={(e) => onSwitchLocale(e.target.value as SiteLocale)}>
                {SUPPORTED_LOCALES.map((code) => <option key={code} value={code}>{LOCALE_DESCRIPTORS[code].nativeLabel}</option>)}
              </select>
              <a className="tm-btn tm-btn-primary tm-btn-sm" href={localizePath("/account", locale)}>{t.navAccount}</a>
              <button type="button" className="tm-menu-btn" aria-label={t.menuOpen} onClick={() => setMenuOpen(true)}>☰</button>
            </div>
          </div>
        </header>

        <div className="tm-mobile-drawer" data-open={menuOpen} onClick={(e) => { if (e.target === e.currentTarget) setMenuOpen(false); }}>
          <div className="tm-mobile-sheet" role="dialog" aria-label={t.menuOpen}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontFamily: "var(--tm-font-display)", fontWeight: 700, fontSize: 18 }}>TimeMerlin</span>
              <button type="button" className="tm-btn tm-btn-sm" onClick={() => setMenuOpen(false)}>{t.menuClose}</button>
            </div>
            {navLinks.map((n) => <a key={n.to} href={localizePath(n.to, locale)} onClick={() => setMenuOpen(false)}>{n.label}</a>)}
            <a href={localizePath("/account", locale)} onClick={() => setMenuOpen(false)}>{t.navAccount}</a>
          </div>
        </div>

        <Outlet />

        <footer className="tm-footer">
          <div className="tm-wrap tm-footer-grid">
            <div style={{ maxWidth: 460 }}>
              <p style={{ margin: "0 0 6px", fontWeight: 600, color: "var(--tm-ink)" }}>TimeMerlin</p>
              <p style={{ margin: "0 0 6px" }}>{t.footerNote}</p>
              <p style={{ margin: 0 }}>{t.disclaimerBanner}</p>
            </div>
            <div className="tm-footer-links">
              <a href={localizePath("/privacy", locale)}>{t.footerPrivacy}</a>
              <a href={localizePath("/terms", locale)}>{t.footerTerms}</a>
              <a href={localizePath("/refund", locale)}>{t.footerRefund}</a>
              <a href={localizePath("/media-credits", locale)}>{t.footerCredits}</a>
              <a href={localizePath("/feedback", locale)}>{t.footerFeedback}</a>
            </div>
          </div>
        </footer>
        <Scripts />
      </body>
    </html>
  );
}
