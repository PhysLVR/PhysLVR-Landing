import { useRef, useState } from "react";
import { Save, Upload, X } from "lucide-react";
import { Portal } from "@/components/portal";
import { saveArtItem } from "@/lib/cms-client";
import type { ArtItem } from "@/lib/types";

export function ArtEditorModal({
  item,
  onClose,
  onSaved,
}: {
  item: ArtItem | null;
  onClose: () => void;
  onSaved: (items: ArtItem[]) => void;
}) {
  const [title, setTitle] = useState(item?.title || "");
  const [medium, setMedium] = useState(item?.medium || "");
  const [ratio, setRatio] = useState<ArtItem["ratio"]>(item?.ratio || "auto");
  const [kind, setKind] = useState<ArtItem["kind"]>(item?.kind || "sketch");
  const [date, setDate] = useState(item?.date || new Date().toISOString().slice(0, 10));
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>(item?.src || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const backdropMouseDown = useRef(false);

  function handleFileChange(f: File | null) {
    if (!f) return;
    setFile(f);
    const reader = new FileReader();
    reader.onload = () => setPreview(String(reader.result));
    reader.readAsDataURL(f);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!item && !file) {
      setError("یک تصویر انتخاب کنید.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      let dataUrl: string | undefined;
      if (file) {
        dataUrl = await new Promise<string>((resolve) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result));
          r.readAsDataURL(file);
        });
      }
      const res = await saveArtItem({
        id: item?.id,
        name: file?.name,
        dataUrl,
        src: item?.src,
        ratio,
        kind,
        title,
        medium,
        date,
      });
      onSaved(res.items);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در آپلود");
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
      <div className="dev-modal" style={{ maxWidth: 620 }} onClick={(e) => e.stopPropagation()}>
        <div className="dev-modal-head">
          <h2 className="h2" style={{ fontSize: "1.2rem" }}>
            {item ? "ویرایش اثر" : "افزودن نقاشی یا عکس"}
          </h2>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <label
            style={{
              border: "1.5px dashed var(--border-strong)",
              borderRadius: "var(--radius-md)",
              padding: 20,
              textAlign: "center",
              cursor: "var(--cursor-pointer)",
              background: "var(--bg-subtle)",
            }}
          >
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
            />
            {preview ? (
              <img
                src={preview}
                alt="Preview"
                style={{ maxHeight: 220, marginInline: "auto", borderRadius: 8 }}
              />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, color: "var(--text-muted)" }}>
                <Upload size={22} />
                <span>برای انتخاب تصویر کلیک کنید</span>
              </div>
            )}
          </label>

          <div className="form-grid">
            <div className="field">
              <label>نوع اثر</label>
              <select className="select" value={kind} onChange={(e) => setKind(e.target.value as ArtItem["kind"])}>
                <option value="sketch">نقاشی / اسکچ</option>
                <option value="photo">عکاسی</option>
              </select>
            </div>

            <div className="field">
              <label>نسبت تصویر (Frame Ratio)</label>
              <select className="select" value={ratio} onChange={(e) => setRatio(e.target.value as ArtItem["ratio"])}>
                <option value="auto">خودکار (نسبت واقعی تصویر)</option>
                <option value="square">1:1 (مربع)</option>
                <option value="a5">A5</option>
                <option value="a4">A4</option>
                <option value="3-2">3:2 (عکاسی)</option>
                <option value="16-9">16:9 (واید)</option>
              </select>
            </div>

            <div className="field">
              <label>عنوان (اختیاری)</label>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>

            <div className="field">
              <label>تکنیک / دوربین (اختیاری)</label>
              <input
                className="input"
                value={medium}
                onChange={(e) => setMedium(e.target.value)}
                placeholder="مداد B2 / خودکار / 50mm"
              />
            </div>

            <div className="field field-full">
              <label>تاریخ</label>
              <input className="input" type="date" dir="ltr" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>

          {error && <p style={{ color: "var(--danger)", margin: 0 }}>{error}</p>}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="btn" onClick={onClose}>
              انصراف
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={15} />
              {saving ? "در حال ذخیره..." : "ذخیره در گالری"}
            </button>
          </div>
        </form>
      </div>
    </div>
    </Portal>
  );
}
