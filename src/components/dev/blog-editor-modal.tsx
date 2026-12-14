import { useMemo, useRef, useState } from "react";
import { Portal } from "@/components/portal";
import { renderMarkdownWithMath } from "@/lib/markdown";
import {
  Bold,
  CheckSquare,
  Code,
  Columns,
  FileCode,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Save,
  Sigma,
  Strikethrough,
  Table,
  X,
} from "lucide-react";
import { saveBlogPost, uploadImageFile } from "@/lib/cms-client";
import type { BlogKind, BlogPost, Lang } from "@/lib/types";

interface Props {
  post?: BlogPost | null;
  defaultLang: Lang;
  onClose: () => void;
  onSaved: () => void;
}

export function BlogEditorModal({ post, defaultLang, onClose, onSaved }: Props) {
  const isEdit = Boolean(post);
  const [title, setTitle] = useState(post?.title || "");
  const [slug, setSlug] = useState(post?.slug || "");
  const [lang, setLang] = useState<Lang>(post?.lang || defaultLang);
  const [format, setFormat] = useState<"md" | "html">(post?.format || "md");
  const [kind, setKind] = useState<BlogKind>(post?.kind || "article");
  const [date, setDate] = useState(post?.date || new Date().toISOString().slice(0, 10));
  const [tags, setTags] = useState(post?.tags.join(", ") || "");
  const [excerpt, setExcerpt] = useState(post?.excerpt || "");
  const [cover, setCover] = useState(post?.cover || "");
  const [body, setBody] = useState(post?.rawBody || "");
  const [splitPreview, setSplitPreview] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const imgInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const backdropMouseDown = useRef(false);

  const previewHtml = useMemo(() => {
    if (format === "html") return body;
    return renderMarkdownWithMath(body || "");
  }, [body, format]);

  function insertAtCursor(before: string, after = "", placeholder = "") {
    const el = textareaRef.current;
    if (!el) {
      setBody((prev) => prev + before + placeholder + after);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = body.slice(start, end) || placeholder;
    const next = body.slice(0, start) + before + selected + after + body.slice(end);
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursorPos = start + before.length + selected.length + after.length;
      el.setSelectionRange(cursorPos, cursorPos);
    });
  }

  function insertLinePrefix(prefix: string) {
    const el = textareaRef.current;
    if (!el) {
      setBody((prev) => `${prev}\n${prefix}`);
      return;
    }
    const start = el.selectionStart;
    const lineStart = body.lastIndexOf("\n", start - 1) + 1;
    const next = body.slice(0, lineStart) + prefix + body.slice(lineStart);
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length);
    });
  }

  function insertListPrefix(prefix: string) {
    const el = textareaRef.current;
    if (!el) {
      setBody((prev) => (prev.trimEnd() ? `${prev.trimEnd()}\n\n${prefix}` : prefix));
      return;
    }
    const start = el.selectionStart;
    const lineStart = body.lastIndexOf("\n", start - 1) + 1;
    const beforeLine = body.slice(0, lineStart);
    const prevLineMatch = beforeLine.match(/([^\n]+)\n$/);
    const prevLine = prevLineMatch ? prevLineMatch[1].trim() : "";
    const isPrevListItem = /^(-\s|\*\s|\d+\.\s|- \[[ x]\]\s)/.test(prevLine);
    const needsBlankLine = prevLine.length > 0 && !isPrevListItem;
    const pad = needsBlankLine ? "\n" : "";
    const next = beforeLine + pad + prefix + body.slice(lineStart);
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + pad.length + prefix.length;
      el.setSelectionRange(pos, pos);
    });
  }

  async function handleImageUpload(file: File, target: "body" | "cover") {
    setUploading(true);
    setError("");
    try {
      const url = await uploadImageFile(file);
      if (target === "cover") {
        setCover(url);
      } else {
        const alt = file.name.replace(/\.[^.]+$/, "");
        if (format === "html") {
          insertAtCursor(`<img src="${url}" alt="${alt}" />\n`);
        } else {
          insertAtCursor(`\n![${alt}](${url})\n`);
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handlePaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    const items = Array.from(e.clipboardData.items);
    const imgItem = items.find((i) => i.type.startsWith("image/"));
    if (imgItem) {
      e.preventDefault();
      const file = imgItem.getAsFile();
      if (file) await handleImageUpload(file, "body");
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const cleanSlug = slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!cleanSlug) {
      setError("Slug انگلیسی معتبر وارد کنید (مثلاً: physics-notes-1)");
      return;
    }
    if (!title.trim()) {
      setError("عنوان نوشته را وارد کنید.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await saveBlogPost({
        slug: cleanSlug,
        prevSlug: post?.slug,
        lang,
        prevLang: post?.lang,
        format,
        prevFormat: post?.format,
        kind,
        title: title.trim(),
        date,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        excerpt: excerpt.trim(),
        cover: cover.trim() || undefined,
        content: body,
      });
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ذخیره فایل");
    } finally {
      setSaving(false);
    }
  }

  const toolbarButtons = [
    { icon: <Heading1 size={14} />, title: "تیتر ۱", action: () => insertLinePrefix("# ") },
    { icon: <Heading2 size={14} />, title: "تیتر ۲", action: () => insertLinePrefix("## ") },
    { icon: <Heading3 size={14} />, title: "تیتر ۳", action: () => insertLinePrefix("### ") },
    "sep",
    { icon: <Bold size={14} />, title: "ضخیم", action: () => insertAtCursor("**", "**", "متن") },
    { icon: <Italic size={14} />, title: "کج", action: () => insertAtCursor("*", "*", "متن") },
    { icon: <Strikethrough size={14} />, title: "خط‌خورده", action: () => insertAtCursor("~~", "~~", "متن") },
    { icon: <Code size={14} />, title: "کد خطی", action: () => insertAtCursor("`", "`", "code") },
    "sep",
    { icon: <List size={14} />, title: "لیست", action: () => insertListPrefix("- ") },
    { icon: <ListOrdered size={14} />, title: "لیست شماره‌دار", action: () => insertListPrefix("1. ") },
    { icon: <CheckSquare size={14} />, title: "چک‌لیست", action: () => insertListPrefix("- [ ] ") },
    { icon: <Quote size={14} />, title: "نقل‌قول", action: () => insertLinePrefix("> ") },
    "sep",
    {
      icon: <Link2 size={14} />,
      title: "لینک",
      action: () => insertAtCursor("[", "](https://)", "عنوان لینک"),
    },
    {
      icon: <ImagePlus size={14} />,
      title: "آپلود و درج تصویر",
      action: () => imgInputRef.current?.click(),
    },
    {
      icon: <FileCode size={14} />,
      title: "بلاک کد",
      action: () => insertAtCursor("\n```ts\n", "\n```\n", "// code here"),
    },
    {
      icon: <Table size={14} />,
      title: "جدول",
      action: () =>
        insertAtCursor(
          "\n| ستون ۱ | ستون ۲ | ستون ۳ |\n| --- | --- | --- |\n| مقدار | مقدار | مقدار |\n"
        ),
    },
    {
      icon: <Sigma size={14} />,
      title: "فرمول",
      action: () => insertAtCursor("\n$$\n", "\n$$\n", "E = mc^2"),
    },
    { icon: <Minus size={14} />, title: "خط جداکننده", action: () => insertAtCursor("\n---\n") },
  ] as const;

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
      <div className="dev-modal dev-modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="dev-modal-head">
          <h2 className="h2" style={{ fontSize: "1.25rem" }}>
            {isEdit ? "ویرایش نوشته" : "نوشتهٔ جدید"}
          </h2>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setSplitPreview((v) => !v)}
            >
              <Columns size={14} />
              {splitPreview ? "فقط ادیتور" : "پیش‌نمایش زنده"}
            </button>
            <button type="button" className="icon-btn" onClick={onClose}>
              <X size={16} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="form-grid">
            <div className="field">
              <label>عنوان (Title)</label>
              <input
                className="input"
                value={title}
                onChange={(e) => {
                  const val = e.target.value;
                  setTitle(val);
                  if (!isEdit && !slug) {
                    const auto = val
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/^-+|-+$/g, "");
                    if (auto) setSlug(auto);
                  }
                }}
                placeholder="عنوان مقاله یا یادداشت"
                required
              />
            </div>

            <div className="field">
              <label>نامک انگلیسی / URL (Slug)</label>
              <input
                className="input"
                dir="ltr"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="my-post-slug"
                required
              />
            </div>

            <div className="field">
              <label>نوع / زبان / فرمت / تاریخ</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 0.9fr 0.9fr 1.2fr", gap: 8 }}>
                <select className="select" value={kind} onChange={(e) => setKind(e.target.value as BlogKind)}>
                  <option value="article">مقاله / یادداشت</option>
                  <option value="note">دل‌نوشته</option>
                  <option value="poem">شعر</option>
                </select>
                <select className="select" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
                  <option value="fa">فارسی (FA)</option>
                  <option value="en">English (EN)</option>
                </select>
                <select
                  className="select"
                  value={format}
                  onChange={(e) => setFormat(e.target.value as "md" | "html")}
                >
                  <option value="md">Markdown</option>
                  <option value="html">HTML</option>
                </select>
                <input
                  className="input"
                  type="date"
                  dir="ltr"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label>تگ‌ها (با کاما جدا کنید)</label>
              <input
                className="input"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="physics, optics, notes"
              />
            </div>

            <div className="field">
              <label>تصویر کاور (اختیاری)</label>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  className="input"
                  dir="ltr"
                  value={cover}
                  onChange={(e) => setCover(e.target.value)}
                  placeholder="/uploads/cover.jpg"
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => coverInputRef.current?.click()}
                  disabled={uploading}
                >
                  <ImagePlus size={14} />
                  آپلود
                </button>
              </div>
            </div>

            <div className="field">
              <label>خلاصه کوتاه (Excerpt — مهم برای SEO)</label>
              <input
                className="input"
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="توضیح ۱-۲ خطی برای کارت بلاگ و گوگل"
              />
            </div>
          </div>

          <div>
            <div className="editor-toolbar">
              {toolbarButtons.map((btn, i) =>
                btn === "sep" ? (
                  <span key={`sep-${i}`} className="tool-sep" />
                ) : (
                  <button
                    key={btn.title}
                    type="button"
                    className="tool-btn"
                    title={btn.title}
                    onClick={btn.action}
                  >
                    {btn.icon}
                  </button>
                )
              )}
              {uploading && (
                <span style={{ fontSize: 12, color: "var(--accent)", marginInlineStart: "auto" }}>
                  در حال آپلود تصویر...
                </span>
              )}
            </div>

            <div className={`editor-split ${splitPreview ? "" : "single"}`}>
              <textarea
                ref={textareaRef}
                className="editor-textarea"
                dir={lang === "fa" ? "rtl" : "ltr"}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                onPaste={handlePaste}
                placeholder="متن خود را بنویسید، از نوار ابزار بالا کمک بگیرید، یا تصویر را مستقیم اینجا Paste کنید..."
              />
              {splitPreview && (
                <div
                  className="editor-preview prose"
                  dir={lang === "fa" ? "rtl" : "ltr"}
                  dangerouslySetInnerHTML={{ __html: previewHtml }}
                />
              )}
            </div>
          </div>

          <input
            ref={imgInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) await handleImageUpload(f, "body");
              e.target.value = "";
            }}
          />
          <input
            ref={coverInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) await handleImageUpload(f, "cover");
              e.target.value = "";
            }}
          />

          {error && <p style={{ color: "var(--danger)", margin: 0, fontSize: 13.5 }}>{error}</p>}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="btn" onClick={onClose}>
              انصراف
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={15} />
              {saving ? "در حال ذخیره..." : "ذخیره در content/blog"}
            </button>
          </div>
        </form>
      </div>
    </div>
    </Portal>
  );
}
