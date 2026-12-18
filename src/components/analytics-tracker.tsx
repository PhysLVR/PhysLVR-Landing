import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

interface GoatCounterCountOptions {
  path?: string;
  title?: string;
  referrer?: string;
  event?: boolean;
}

interface GoatCounterGlobal {
  no_onload?: boolean;
  count?: (vars: GoatCounterCountOptions) => void;
}

declare global {
  interface Window {
    goatcounter?: GoatCounterGlobal;
  }
}

const SCRIPT_ID = "goatcounter-script";
const MAX_RETRY_ATTEMPTS = 20;
const RETRY_INTERVAL_MS = 250;

const DEFAULT_ENDPOINT = "https://physlvr.goatcounter.com/count";
const DEFAULT_SCRIPT_SRC = "https://gc.zgo.at/count.js";

function getConfig() {
  const endpoint = (import.meta.env.VITE_GOATCOUNTER_ENDPOINT ?? DEFAULT_ENDPOINT).trim();
  const scriptSrc = (import.meta.env.VITE_GOATCOUNTER_SCRIPT ?? DEFAULT_SCRIPT_SRC).trim();
  return { endpoint, scriptSrc };
}

function ensureGoatCounterScript(endpoint: string, scriptSrc: string): void {
  if (document.getElementById(SCRIPT_ID)) return;

  window.goatcounter = {
    ...window.goatcounter,
    no_onload: true,
  };

  const script = document.createElement("script");
  script.id = SCRIPT_ID;
  script.async = true;
  script.src = scriptSrc;
  script.setAttribute("data-goatcounter", endpoint);
  document.head.appendChild(script);
}

/**
 * Tracks SPA pageviews using GoatCounter when `VITE_GOATCOUNTER_ENDPOINT`
 * and `VITE_GOATCOUNTER_SCRIPT` are configured.
 * Runs only in production builds so local development is never counted.
 */
export function AnalyticsTracker() {
  const { pathname, search } = useLocation();
  const lastTrackedPath = useRef<string>("");

  useEffect(() => {
    if (!import.meta.env.PROD) return;

    const { endpoint, scriptSrc } = getConfig();
    if (!endpoint || !scriptSrc) return;

    ensureGoatCounterScript(endpoint, scriptSrc);

    const path = `${pathname}${search}`;
    if (lastTrackedPath.current === path) return;
    lastTrackedPath.current = path;

    let attempts = 0;
    let timerId: number | undefined;

    const sendPageview = (): boolean => {
      if (typeof window.goatcounter?.count === "function") {
        window.goatcounter.count({
          path,
          title: document.title,
        });
        return true;
      }
      return false;
    };

    const rafId = window.requestAnimationFrame(() => {
      if (sendPageview()) return;

      timerId = window.setInterval(() => {
        attempts += 1;
        if (sendPageview() || attempts >= MAX_RETRY_ATTEMPTS) {
          if (timerId !== undefined) {
            window.clearInterval(timerId);
          }
        }
      }, RETRY_INTERVAL_MS);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      if (timerId !== undefined) {
        window.clearInterval(timerId);
      }
    };
  }, [pathname, search]);

  return null;
}
