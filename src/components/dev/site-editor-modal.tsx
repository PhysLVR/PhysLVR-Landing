import { useRef, useState } from "react";
import { Save, X } from "lucide-react";
import { Portal } from "@/components/portal";
import { useApp, type SiteContent } from "@/context/app-context";
import { saveSiteContent } from "@/lib/cms-client";

export function SiteEditorModal({ onClose }: { onClose: () => void }) {
  const { content, setContent, lang } = useApp();
  const [draft, setDraft] = useState<SiteContent>(() => JSON.parse(JSON.stringify(content)));
  const [editLang, setEditLang] = useState<"fa" | "en">(lang);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const backdropMouseDown = useRef(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await saveSiteContent(draft);
      setContent(draft);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ذخیره");
    } finally {
      setSaving(false);
    }
  }

  const branch = draft[editLang];

  return (
    <Portal>
      <div
        className="dev-modal-backdrop"
        onMouseDown={(e) => {
          backdropMouseDown.current = e.target === e.currentTarget;
        }}
        onClick={(e) => {
          if (backdropMouseDown.current && e.target === e.currentTarget) onClose();
          backdropMouseDown.current = false;
        }}
      >
      <div className="dev-modal" onClick={(e) => e.stopPropagation()}>
        <div className="dev-modal-head">
          <h2 className="h2" style={{ fontSize: "1.2rem" }}>
            ویرایش صفحه اصلی و لینک‌ها
          </h2>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className={`filter-btn ${editLang === "fa" ? "active" : ""}`}
              onClick={() => setEditLang("fa")}
            >
              فارسی
            </button>
            <button
              type="button"
              className={`filter-btn ${editLang === "en" ? "active" : ""}`}
              onClick={() => setEditLang("en")}
            >
              English
            </button>
            <button type="button" className="icon-btn" onClick={onClose}>
              <X size={16} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="form-grid">
            <div className="field">
              <label>عنوان اصلی ({editLang.toUpperCase()})</label>
              <input
                className="input"
                value={branch.hero.headline}
                onChange={(e) => {
                  const next = structuredClone(draft);
                  next[editLang].hero.headline = e.target.value;
                  setDraft(next);
                }}
              />
            </div>

            <div className="field">
              <label>آیدی مشترک پیام‌رسان‌ها</label>
              <input
                className="input"
                dir="ltr"
                value={draft.site.handle}
                onChange={(e) => setDraft({ ...draft, site: { ...draft.site, handle: e.target.value } })}
              />
            </div>

            <div className="field field-full">
              <label>معرفی کوتاه (Tagline)</label>
              <input
                className="input"
                value={branch.hero.tagline}
                onChange={(e) => {
                  const next = structuredClone(draft);
                  next[editLang].hero.tagline = e.target.value;
                  setDraft(next);
                }}
              />
            </div>

            <div className="field field-full">
              <label>توضیح زیر تیتر</label>
              <textarea
                className="textarea"
                value={branch.hero.sub}
                onChange={(e) => {
                  const next = structuredClone(draft);
                  next[editLang].hero.sub = e.target.value;
                  setDraft(next);
                }}
              />
            </div>

            <div className="field">
              <label>GitHub URL</label>
              <input
                className="input"
                dir="ltr"
                value={draft.site.github}
                onChange={(e) => setDraft({ ...draft, site: { ...draft.site, github: e.target.value } })}
              />
            </div>

            <div className="field">
              <label>Telegram ID</label>
              <input
                className="input"
                dir="ltr"
                value={draft.site.telegram}
                onChange={(e) => setDraft({ ...draft, site: { ...draft.site, telegram: e.target.value } })}
              />
            </div>

            <div className="field">
              <label>Bale ID (ble.ir/...)</label>
              <input
                className="input"
                dir="ltr"
                value={draft.site.bale}
                onChange={(e) => setDraft({ ...draft, site: { ...draft.site, bale: e.target.value } })}
              />
            </div>

            <div className="field">
              <label>Rubika ID (rubika.ir/...)</label>
              <input
                className="input"
                dir="ltr"
                value={draft.site.rubika}
                onChange={(e) => setDraft({ ...draft, site: { ...draft.site, rubika: e.target.value } })}
              />
            </div>

            <div className="field">
              <label>Soroush+ ID (splus.ir/...)</label>
              <input
                className="input"
                dir="ltr"
                value={draft.site.soroush}
                onChange={(e) => setDraft({ ...draft, site: { ...draft.site, soroush: e.target.value } })}
              />
            </div>

            <div className="field">
              <label>Email (اختیاری)</label>
              <input
                className="input"
                dir="ltr"
                value={draft.site.email}
                onChange={(e) => setDraft({ ...draft, site: { ...draft.site, email: e.target.value } })}
                placeholder="you@example.com"
              />
            </div>

            <div className="field field-full">
              <label>دامنهٔ نهایی سایت در کلادفلر (برای Sitemap و Canonical SEO)</label>
              <input
                className="input"
                dir="ltr"
                value={draft.site.siteUrl}
                onChange={(e) => setDraft({ ...draft, site: { ...draft.site, siteUrl: e.target.value } })}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-muted)" }}>
              کارت‌های سه‌گانهٔ صفحه اصلی ({editLang.toUpperCase()})
            </label>
            <div className="grid-3" style={{ marginTop: 10 }}>
              {branch.focus.items.map((item, idx) => (
                <div key={idx} className="card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
                  <input
                    className="input"
                    value={item.t}
                    onChange={(e) => {
                      const next = structuredClone(draft);
                      next[editLang].focus.items[idx].t = e.target.value;
                      setDraft(next);
                    }}
                  />
                  <textarea
                    className="textarea"
                    style={{ minHeight: 80 }}
                    value={item.d}
                    onChange={(e) => {
                      const next = structuredClone(draft);
                      next[editLang].focus.items[idx].d = e.target.value;
                      setDraft(next);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-muted)" }}>
                اعلان‌های سایت (Notifications)
              </label>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  const next = structuredClone(draft) as SiteContent & {
                    notifications?: Array<{
                      id: string;
                      date: string;
                      title: { fa: string; en: string };
                      body: { fa: string; en: string };
                      link?: string;
                    }>;
                  };
                  if (!Array.isArray(next.notifications)) next.notifications = [];
                  next.notifications.unshift({
                    id: `notif-${Date.now()}`,
                    date: new Date().toISOString().slice(0, 10),
                    title: { fa: "اعلان جدید", en: "New update" },
                    body: { fa: "", en: "" },
                    link: "",
                  });
                  setDraft(next);
                }}
              >
                + افزودن اعلان
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {((draft as { notifications?: Array<{ id: string; date: string; title: { fa: string; en: string }; body: { fa: string; en: string }; link?: string }> }).notifications || []).map((n, idx) => (
                <div key={n.id} style={{ padding: 12, border: "1px solid var(--border)", borderRadius: "var(--r-sm)", display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ display: "grid", gridTemplateColumns: "130px 1fr 1fr auto", gap: 8 }}>
                    <input
                      className="input"
                      dir="ltr"
                      type="date"
                      value={n.date}
                      onChange={(e) => {
                        const next = structuredClone(draft) as typeof draft & { notifications: typeof n[] };
                        next.notifications[idx].date = e.target.value;
                        setDraft(next);
                      }}
                    />
                    <input
                      className="input"
                      value={n.title.fa}
                      placeholder="عنوان فارسی"
                      onChange={(e) => {
                        const next = structuredClone(draft) as typeof draft & { notifications: typeof n[] };
                        next.notifications[idx].title.fa = e.target.value;
                        setDraft(next);
                      }}
                    />
                    <input
                      className="input"
                      dir="ltr"
                      value={n.title.en}
                      placeholder="English title"
                      onChange={(e) => {
                        const next = structuredClone(draft) as typeof draft & { notifications: typeof n[] };
                        next.notifications[idx].title.en = e.target.value;
                        setDraft(next);
                      }}
                    />
                    <button
                      type="button"
                      className="dev-btn"
                      style={{ color: "var(--danger)", borderColor: "var(--danger)" }}
                      onClick={() => {
                        const next = structuredClone(draft) as typeof draft & { notifications: typeof n[] };
                        next.notifications = next.notifications.filter((_, i) => i !== idx);
                        setDraft(next);
                      }}
                    >
                      حذف
                    </button>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 160px", gap: 8 }}>
                    <input
                      className="input"
                      value={n.body.fa}
                      placeholder="متن فارسی اعلان"
                      onChange={(e) => {
                        const next = structuredClone(draft) as typeof draft & { notifications: typeof n[] };
                        next.notifications[idx].body.fa = e.target.value;
                        setDraft(next);
                      }}
                    />
                    <input
                      className="input"
                      dir="ltr"
                      value={n.body.en}
                      placeholder="English body"
                      onChange={(e) => {
                        const next = structuredClone(draft) as typeof draft & { notifications: typeof n[] };
                        next.notifications[idx].body.en = e.target.value;
                        setDraft(next);
                      }}
                    />
                    <input
                      className="input"
                      dir="ltr"
                      value={n.link || ""}
                      placeholder="/projects"
                      onChange={(e) => {
                        const next = structuredClone(draft) as typeof draft & { notifications: typeof n[] };
                        next.notifications[idx].link = e.target.value;
                        setDraft(next);
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {error && <p style={{ color: "var(--danger)", margin: 0 }}>{error}</p>}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="btn" onClick={onClose}>
              انصراف
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={15} />
              {saving ? "در حال ذخیره..." : "ذخیره تغییرات"}
            </button>
          </div>
        </form>
      </div>
    </div>
    </Portal>
  );
}
