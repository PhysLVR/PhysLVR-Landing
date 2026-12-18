import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { useApp } from "@/context/app-context";

const DEFAULT_ENDPOINT = "https://physlvr.goatcounter.com/count";

interface VisitCounts {
  today: number | null;
  total: number | null;
  loaded: boolean;
}

function getCounterBaseUrl(): string | null {
  const endpoint = (import.meta.env.VITE_GOATCOUNTER_ENDPOINT ?? DEFAULT_ENDPOINT).trim();
  if (!endpoint) return null;
  return endpoint.replace(/\/count\/?$/, "");
}

function parseGoatCount(raw: unknown): number | null {
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  if (typeof raw === "string") {
    const cleaned = raw.replace(/[^\d]/g, "");
    if (!cleaned) return null;
    const num = Number.parseInt(cleaned, 10);
    return Number.isFinite(num) ? num : null;
  }
  return null;
}

async function fetchCounter(url: string, signal: AbortSignal): Promise<number | null> {
  try {
    const res = await fetch(url, { signal, credentials: "omit" });
    if (res.status === 404) return 0;
    if (!res.ok) return null;
    const data = (await res.json()) as { count?: unknown };
    const parsed = parseGoatCount(data.count);
    return parsed === null ? 0 : parsed;
  } catch {
    return null;
  }
}

export function VisitStats() {
  const { lang } = useApp();
  const [counts, setCounts] = useState<VisitCounts>({
    today: null,
    total: null,
    loaded: false,
  });

  useEffect(() => {
    const baseUrl = getCounterBaseUrl();
    if (!baseUrl) {
      setCounts({ today: null, total: null, loaded: true });
      return;
    }

    const controller = new AbortController();
    const todayIso = new Date().toISOString().slice(0, 10);

    Promise.all([
      fetchCounter(`${baseUrl}/counter/TOTAL.json?start=${todayIso}&end=${todayIso}`, controller.signal),
      fetchCounter(`${baseUrl}/counter/TOTAL.json`, controller.signal),
    ]).then(([today, total]) => {
      if (controller.signal.aborted) return;
      setCounts({ today, total, loaded: true });
    });

    return () => {
      controller.abort();
    };
  }, []);

  const locale = lang === "fa" ? "fa-IR" : "en-US";
  const fmt = (n: number | null) => (n === null ? "—" : n.toLocaleString(locale));

  const todayText = counts.loaded ? fmt(counts.today) : "…";
  const totalText = counts.loaded ? fmt(counts.total) : "…";

  const label =
    lang === "fa"
      ? `امروز: ${todayText} · کل بازدید: ${totalText}`
      : `Today: ${todayText} · Total: ${totalText}`;

  return (
    <span
      className="footer-visit-stats"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        fontSize: "0.88em",
        opacity: 0.78,
        whiteSpace: "nowrap",
      }}
      title={lang === "fa" ? "آمار بازدید سایت" : "Site visit statistics"}
    >
      <Eye size={14} strokeWidth={1.8} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
