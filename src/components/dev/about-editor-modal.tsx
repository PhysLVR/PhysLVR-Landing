import { useRef, useState } from "react";
import { Plus, Save, Trash2, X } from "lucide-react";
import { Portal } from "@/components/portal";
import { useApp, type SiteContent } from "@/context/app-context";
import { saveSiteContent } from "@/lib/cms-client";

export function AboutEditorModal({ onClose }: { onClose: () => void }) {
  const { content, setContent, lang } = useApp();
  const [draft, setDraft] = useState<SiteContent>(() => JSON.parse(JSON.stringify(content)));
  const [editLang, setEditLang] = useState<"fa" | "en">(lang);
  const [saving, setSaving] = useState(false);
  const backdropMouseDown = useRef(false);

  const about = draft[editLang].aboutPage;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteContent(draft);
      setContent(draft);
      onClose();
    } finally {
      setSaving(false);
    }
  }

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
            ویرایش بخش درباره من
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
          <div className="field">
            <label>معرفی کوتاه صفحه ({editLang.toUpperCase()})</label>
            <input
              className="input"
              value={about.lead}
              onChange={(e) => {
                const next = structuredClone(draft);
                next[editLang].aboutPage.lead = e.target.value;
                setDraft(next);
              }}
            />
          </div>

          <div className="field">
            <label>پاراگراف‌های بیوگرافی (هر خط یک پاراگراف)</label>
            <textarea
              className="textarea"
              style={{ minHeight: 140 }}
              value={about.bioParagraphs.join("\n\n")}
              onChange={(e) => {
                const next = structuredClone(draft);
                next[editLang].aboutPage.bioParagraphs = e.target.value
                  .split(/\n{2,}/)
                  .map((s) => s.trim())
                  .filter(Boolean);
                setDraft(next);
              }}
            />
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-muted)" }}>
                تایم‌لاین ({editLang.toUpperCase()})
              </label>
              <button
                type="button"
                className="dev-btn"
                onClick={() => {
                  const next = structuredClone(draft);
                  next[editLang].aboutPage.timeline.unshift({
                    when: "NEW",
                    what: "عنوان جدید",
                    note: "توضیح کوتاه",
                    now: false,
                  });
                  setDraft(next);
                }}
              >
                <Plus size={13} /> افزودن
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {about.timeline.map((item, idx) => (
                <div key={idx} style={{ display: "grid", gridTemplateColumns: "100px 1fr 1.6fr 38px", gap: 8 }}>
                  <input
                    className="input"
                    value={item.when}
                    onChange={(e) => {
                      const next = structuredClone(draft);
                      next[editLang].aboutPage.timeline[idx].when = e.target.value;
                      setDraft(next);
                    }}
                  />
                  <input
                    className="input"
                    value={item.what}
                    onChange={(e) => {
                      const next = structuredClone(draft);
                      next[editLang].aboutPage.timeline[idx].what = e.target.value;
                      setDraft(next);
                    }}
                  />
                  <input
                    className="input"
                    value={item.note}
                    onChange={(e) => {
                      const next = structuredClone(draft);
                      next[editLang].aboutPage.timeline[idx].note = e.target.value;
                      setDraft(next);
                    }}
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => {
                      const next = structuredClone(draft);
                      next[editLang].aboutPage.timeline.splice(idx, 1);
                      setDraft(next);
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="btn" onClick={onClose}>
              انصراف
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={15} />
              {saving ? "در حال ذخیره..." : "ذخیره درباره من"}
            </button>
          </div>
        </form>
      </div>
    </div>
    </Portal>
  );
}
