import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { useApp } from "@/context/app-context";

const DEFAULT_ENDPOINT = "https://physlvr.goatcounter.com/count";

interface VisitCounts {
  today: number | null;
  total: number | null;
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
    if (!res.ok) return null;
    const data = (await res.json()) as { count?: unknown };
    return parseGoatCount(data.count);
  } catch {
    return null;
  }
}

export function VisitStats() {
  const { lang } = useApp();
  const [counts, setCounts] = useState<VisitCounts>({ today: null, total: null });

  useEffect(() => {
    const baseUrl = getCounterBaseUrl();
    if (!baseUrl) return;

    const controller = new AbortController();
    const todayIso = new Date().toISOString().slice(0, 10);

    Promise.all([
      fetchCounter(`${baseUrl}/counter/TOTAL.json?start=${todayIso}&end=${todayIso}`, controller.signal),
      fetchCounter(`${baseUrl}/counter/TOTAL.json`, controller.signal),
    ]).then(([today, total]) => {
      if (controller.signal.aborted) return;
      setCounts({ today, total });
    });

    return () => {
      controller.abort();
    };
  }, []);

  if (counts.today === null && counts.total === null) {
    return null;
  }

  const locale = lang === "fa" ? "fa-IR" : "en-US";
  const fmt = (n: number) => n.toLocaleString(locale);

  const parts: string[] = [];
  if (counts.today !== null) {
    parts.push(lang === "fa" ? `امروز: ${fmt(counts.today)}` : `Today: ${fmt(counts.today)}`);
  }
  if (counts.total !== null) {
    parts.push(lang === "fa" ? `کل بازدید: ${fmt(counts.total)}` : `Total: ${fmt(counts.total)}`);
  }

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
      <span>{parts.join(" · ")}</span>
    </span>
  );
}
