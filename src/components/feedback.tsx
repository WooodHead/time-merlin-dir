import { useState } from "react";
import type { SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n/en";

export function FeedbackForm({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState<"bug" | "feature_request" | "usability" | "other">("other");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (message.trim().length < 5) return;
    setStatus("sending");
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        submissionId: crypto.randomUUID(),
        message: message.trim(),
        email: email.trim(),
        locale,
        category,
        website: "",
      }),
    }).catch(() => null);
    if (res?.ok) {
      setStatus("done");
      setMessage("");
    } else {
      setStatus("error");
    }
  }

  return (
    <form className="tm-panel" onSubmit={onSubmit} style={{ maxWidth: 620, display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="tm-field">
        <label className="tm-field-head" htmlFor="fb-cat">{t.categoryLabel}</label>
        <select id="fb-cat" className="tm-select" value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>
          <option value="other">Rate update / general</option>
          <option value="bug">Calculation issue</option>
          <option value="feature_request">Missing vendor</option>
          <option value="usability">UI improvement</option>
        </select>
      </div>
      <div className="tm-field">
        <label className="tm-field-head" htmlFor="fb-email">Email (optional)</label>
        <input id="fb-email" type="email" className="tm-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@agency.com" />
      </div>
      <div className="tm-field">
        <label className="tm-field-head" htmlFor="fb-msg">Message</label>
        <textarea id="fb-msg" required minLength={5} className="tm-textarea" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Vendor name, updated price or seat minimum, and official URL..." />
      </div>
      <div>
        <button type="submit" className="tm-btn tm-btn-primary" disabled={status === "sending"}>
          {status === "sending" ? "Sending..." : "Submit feedback"}
        </button>
      </div>
      {status === "done" && <p style={{ color: "var(--tm-ok)", margin: 0 }}>Thanks — feedback recorded.</p>}
      {status === "error" && <p style={{ color: "var(--tm-accent)", margin: 0 }}>Could not send feedback right now. Please try again later.</p>}
    </form>
  );
}
