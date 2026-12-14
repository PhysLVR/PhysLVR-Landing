import { Eye, EyeOff } from "lucide-react";
import { useApp } from "@/context/app-context";

export function DevFloatingBar() {
  const { devToolsActive, setDevToolsActive, lang } = useApp();

  return (
    <div className="dev-floating-bar" role="region" aria-label="Dev CMS Controls">
      <span className="dev-dot" />
      <span>DEV</span>
      <button
        type="button"
        className="icon-btn"
        style={{ height: 28, paddingInline: 10, fontSize: 12 }}
        onClick={() => setDevToolsActive((v) => !v)}
      >
        {devToolsActive ? <EyeOff size={13} /> : <Eye size={13} />}
        <span>
          {devToolsActive
            ? lang === "fa"
              ? "مخفی‌کردن ابزارها"
              : "Hide tools"
            : lang === "fa"
            ? "نمایش ابزارها"
            : "Show tools"}
        </span>
      </button>
    </div>
  );
}
