import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  Gauge,
  HardDrive,
  ShieldCheck,
  Trash2,
  Zap,
} from "lucide-react";

import {
  analyticsEnabled,
  clearMetrics,
  readMetrics,
  setAnalyticsConsent,
} from "./usageMetrics";

type Lang = "sw" | "en";

export default function PerformanceCenter({ lang }: { lang: Lang }) {
  const sw = lang === "sw";

  const [enabled, setEnabled] = useState(analyticsEnabled());
  const [metrics, setMetrics] = useState(readMetrics());
  const [timing, setTiming] = useState<number | null>(null);
  const [storage, setStorage] = useState<string>("—");

  useEffect(() => {
    try {
      const navigationEntries =
        performance.getEntriesByType("navigation");

      const navigation = navigationEntries[0] as
        | PerformanceNavigationTiming
        | undefined;

      if (navigation) {
        const loadTime =
          navigation.loadEventEnd - navigation.startTime;

        if (Number.isFinite(loadTime) && loadTime > 0) {
          setTiming(Math.round(loadTime));
        }
      }
    } catch {
      setTiming(null);
    }

    try {
      const storageManager = (
        navigator as Navigator & {
          storage?: {
            estimate: () => Promise<{
              usage?: number;
            }>;
          };
        }
      ).storage;

      if (storageManager?.estimate) {
        storageManager
          .estimate()
          .then((result) => {
            const usage = result.usage;

            if (typeof usage === "number" && Number.isFinite(usage)) {
              setStorage(
                usage > 0
                  ? `${(usage / 1024 / 1024).toFixed(1)} MB`
                  : "< 0.1 MB"
              );
            }
          })
          .catch(() => {
            setStorage("—");
          });
      }
    } catch {
      setStorage("—");
    }
  }, []);

  const counts = useMemo(
    () =>
      metrics.reduce<Record<string, number>>((accumulator, metric) => {
        accumulator[metric.name] =
          (accumulator[metric.name] || 0) + 1;

        return accumulator;
      }, {}),
    [metrics]
  );

  const consent = (value: boolean) => {
    setAnalyticsConsent(value);
    setEnabled(value);
    setMetrics(readMetrics());
  };

  const clear = () => {
    clearMetrics();
    setMetrics([]);
  };

  return (
    <section className="section page-section performance-page">
      <div className="page-heading">
        <span className="heading-icon">
          <Gauge />
        </span>

        <div>
          <h1>
            {sw ? "Utendaji na Takwimu" : "Performance & Insights"}
          </h1>

          <p>
            {sw
              ? "Angalia vipimo vya kifaa hiki na kusaidia kuboresha kasi ya Tabasamu."
              : "Review this device's basic performance and help improve Tabasamu."}
          </p>
        </div>
      </div>

      <div className="performance-privacy">
        <ShieldCheck />

        <div>
          <b>{sw ? "Faragha kwanza" : "Privacy first"}</b>

          <p>
            {sw
              ? "Takwimu hizi hubaki kwenye kifaa hiki tu. Hakuna taarifa za mgonjwa, majina, simu, ujumbe au miadi zinazorekodiwa. Hakuna data inayotumwa Firebase au seva."
              : "These metrics stay on this device only. No patient details, names, phone numbers, messages or appointments are recorded. Nothing is sent to Firebase or a server."}
          </p>
        </div>
      </div>

      <div className="performance-grid">
        <article className="performance-card">
          <span><Zap /></span>

          <small>
            {sw ? "Muda wa kufungua ukurasa huu" : "This page load"}
          </small>

          <strong>
            {timing === null
              ? sw
                ? "Haipatikani"
                : "Unavailable"
              : `${timing} ms`}
          </strong>

          <p>
            {sw
              ? "Kipimo cha kivinjari hiki pekee."
              : "A browser timing estimate for this page only."}
          </p>
        </article>

        <article className="performance-card">
          <span><HardDrive /></span>

          <small>
            {sw ? "Hifadhi ya tovuti kwenye kifaa" : "Site storage on device"}
          </small>

          <strong>{storage}</strong>

          <p>
            {sw
              ? "Makadirio ya kivinjari; yanaweza yasipatikane."
              : "Browser estimate; may not be available."}
          </p>
        </article>

        <article className="performance-card">
          <span><Activity /></span>

          <small>
            {sw ? "Matukio yaliyohifadhiwa" : "Stored events"}
          </small>

          <strong>{metrics.length}</strong>

          <p>
            {sw
              ? "Hadi matukio 500, ndani ya siku 90."
              : "Up to 500 events, retained for 90 days."}
          </p>
        </article>
      </div>

      <div className="performance-panel">
        <div className="performance-panel-head">
          <div>
            <BarChart3 />
            <h2>
              {sw ? "Muhtasari wa matumizi" : "Usage summary"}
            </h2>
          </div>

          <span className="performance-local">
            {sw ? "Kifaa hiki tu" : "This device only"}
          </span>
        </div>

        {!enabled ? (
          <div className="performance-empty">
            {sw
              ? "Takwimu za matumizi zimezimwa kwa chaguo-msingi."
              : "Usage analytics are off by default."}
          </div>
        ) : (
          <div className="performance-counts">
            {[
              {
                key: "page_view",
                label: sw ? "Kurasa zilizotembelewa" : "Pages viewed",
              },
              {
                key: "article_open",
                label: sw ? "Makala zilizofunguliwa" : "Articles opened",
              },
              {
                key: "clinic_search",
                label: sw ? "Utafutaji wa kliniki" : "Clinic searches",
              },
              {
                key: "booking_started",
                label: sw ? "Majaribio ya kuanza miadi" : "Booking starts",
              },
              {
                key: "care_started",
                label: sw
                  ? "Majaribio ya kuomba msaada"
                  : "Care requests started",
              },
            ].map((item) => (
              <div key={item.key}>
                <span>{item.label}</span>
                <b>{counts[item.key] || 0}</b>
              </div>
            ))}
          </div>
        )}

        <div className="performance-controls">
          <label className="checkline">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(event) => consent(event.target.checked)}
            />

            <span>
              {sw
                ? "Niruhusu takwimu hizi za msingi zihifadhiwe kwenye kifaa hiki."
                : "Allow these basic metrics to be stored on this device."}
            </span>
          </label>

          <button
            className="secondary compact"
            type="button"
            onClick={clear}
          >
            <Trash2 size={15} />
            {sw ? "Futa takwimu" : "Clear metrics"}
          </button>
        </div>
      </div>

      <div className="performance-footnote">
        {sw
          ? "Takwimu za jumla za watumiaji wote hazipatikani katika sehemu hii. Ripoti za seva zitahitaji usanidi, ruhusa na mapitio ya faragha baadaye."
          : "Global, all-user analytics are not available here. Server-side reporting would require later configuration, permissions and privacy review."}
      </div>
    </section>
  );
}