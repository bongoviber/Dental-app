/** Privacy-first, device-local usage metrics. Never records patient content or identifiers. */
export type MetricName = "page_view" | "article_open" | "clinic_search" | "booking_started" | "care_started";
type Metric = { name: MetricName; at: number };
const KEY = "tabasamu-local-metrics-v1";
const CONSENT = "tabasamu-analytics-consent-v1";
export function analyticsEnabled(): boolean { try { return localStorage.getItem(CONSENT) === "yes"; } catch { return false; } }
export function setAnalyticsConsent(enabled: boolean): void { try { localStorage.setItem(CONSENT, enabled ? "yes" : "no"); if (!enabled) localStorage.removeItem(KEY); } catch { /* storage may be unavailable */ } }
export function trackMetric(name: MetricName): void {
  if (!analyticsEnabled()) return;
  try { const old = JSON.parse(localStorage.getItem(KEY) || "[]") as Metric[]; const next = [...old.filter(x => Number.isFinite(x.at) && x.at > Date.now() - 90 * 86400000), { name, at: Date.now() }].slice(-500); localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* metrics are optional */ }
}
export function readMetrics(): Metric[] { try { return JSON.parse(localStorage.getItem(KEY) || "[]") as Metric[]; } catch { return []; } }
export function clearMetrics(): void { try { localStorage.removeItem(KEY); } catch { /* ignore */ } }
