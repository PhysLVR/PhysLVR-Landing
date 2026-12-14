import { useRef, useState } from "react";
import { ImagePlus, Save, Trash2, X } from "lucide-react";
import { useApp } from "@/context/app-context";
import { Portal } from "@/components/portal";
import { saveProjectsData, uploadImageFile } from "@/lib/cms-client";
import {
  ORIGIN_OPTIONS_BY_CATEGORY,
  STATUS_OPTIONS_BY_CATEGORY,
  TAG_SUGGESTIONS_BY_CATEGORY,
  supportsVersion,
  supportsVisibility,
} from "@/lib/project-meta";
import type { Category, Origin, Project, Status, Visibility } from "@/lib/types";

export function ProjectEditorModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const { projectsData, setProjectsData } = useApp();
  const isEdit = Boolean(project);

  const initialCat: Category = project?.category || "code";
  const [name, setName] = useState(project?.name || "");
  const [slug, setSlug] = useState(project?.slug || "");
  const [category, setCategory] = useState<Category>(initialCat);
  const [origin, setOrigin] = useState<"" | Origin>(
    project ? project.origin || "" : initialCat === "code" ? "vibe" : "hand"
  );
  const [visibility, setVisibility] = useState<"" | Visibility>(
    project?.visibility || (initialCat === "code" ? "public" : "")
  );
  const [status, setStatus] = useState<"" | Status>(
    project?.status || (initialCat === "code" ? "stable" : "")
  );
  const [version, setVersion] = useState(
    supportsVersion(initialCat) ? project?.version || (project ? "" : "1.0.0") : ""
  );
  const [repoUrl, setRepoUrl] = useState(project?.repoUrl || "");
  const [demoUrl, setDemoUrl] = useState(project?.demoUrl || "");
  const [tags, setTags] = useState(project?.tags.join(", ") || "");
  const [screenshots, setScreenshots] = useState<string[]>(project?.screenshots || []);
  const [shotUrlInput, setShotUrlInput] = useState("");
  const [uploadingShot, setUploadingShot] = useState(false);
  const [descFa, setDescFa] = useState(project?.desc.fa || "");
  const [descEn, setDescEn] = useState(project?.desc.en || "");
  const [detailFa, setDetailFa] = useState(project?.detail.fa || "");
  const [detailEn, setDetailEn] = useState(project?.detail.en || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const shotFileRef = useRef<HTMLInputElement | null>(null);
  const backdropMouseDown = useRef(false);

  const showVersion = supportsVersion(category);
  const showVisibility = supportsVisibility(category);
  const originOptions = ORIGIN_OPTIONS_BY_CATEGORY[category];
  const statusOptions = STATUS_OPTIONS_BY_CATEGORY[category];
  const tagSuggestions = TAG_SUGGESTIONS_BY_CATEGORY[category];

  const currentTagList = tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  function handleCategoryChange(nextCat: Category) {
    setCategory(nextCat);

    const validOrigins = new Set(ORIGIN_OPTIONS_BY_CATEGORY[nextCat].map((o) => o.value));
    if (!validOrigins.has(origin)) {
      setOrigin(nextCat === "code" ? "vibe" : "");
    }

    const validStatuses = new Set(STATUS_OPTIONS_BY_CATEGORY[nextCat].map((s) => s.value));
    if (!validStatuses.has(status)) {
      setStatus(nextCat === "code" ? "stable" : "");
    }

    if (!supportsVersion(nextCat)) {
      setVersion("");
    } else if (!version) {
      setVersion("1.0.0");
    }

    if (!supportsVisibility(nextCat)) {
      setVisibility("");
    } else if (!visibility) {
      setVisibility("public");
    }
  }

  function toggleSuggestedTag(tag: string) {
    const exists = currentTagList.some((t) => t.toLowerCase() === tag.toLowerCase());
    const next = exists
      ? currentTagList.filter((t) => t.toLowerCase() !== tag.toLowerCase())
      : [...currentTagList, tag];
    setTags(next.join(", "));
  }

  async function handleUploadShots(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadingShot(true);
    setError("");
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadImageFile(file);
        uploaded.push(url);
      }
      setScreenshots((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در آپلود اسکرین‌شات");
    } finally {
      setUploadingShot(false);
      if (shotFileRef.current) shotFileRef.current.value = "";
    }
  }

  function addShotUrl() {
    const trimmed = shotUrlInput.trim();
    if (!trimmed) return;
    setScreenshots((prev) => [...prev, trimmed]);
    setShotUrlInput("");
  }

  function removeShot(idx: number) {
    setScreenshots((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const cleanSlug = slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!cleanSlug || !name.trim()) {
      setError("نام پروژه و Slug انگلیسی الزامی است.");
      return;
    }

    const item: Project = {
      slug: cleanSlug,
      name: name.trim(),
      category,
      origin: origin || undefined,
      visibility: showVisibility && visibility ? visibility : undefined,
      status: status || undefined,
      version: showVersion && version.trim() ? version.trim() : undefined,
      repoUrl: showVisibility && repoUrl.trim() ? repoUrl.trim() : undefined,
      demoUrl: demoUrl.trim() || undefined,
      tags: currentTagList,
      screenshots: screenshots.length > 0 ? screenshots : undefined,
      desc: { fa: descFa.trim(), en: descEn.trim() },
      detail: { fa: detailFa.trim(), en: detailEn.trim() },
    };

    const nextProjects = isEdit
      ? projectsData.projects.map((p) => (p.slug === project!.slug ? item : p))
      : [item, ...projectsData.projects];

    const nextData = { ...projectsData, projects: nextProjects };

    setSaving(true);
    setError("");
    try {
      await saveProjectsData(nextData);
      setProjectsData(nextData);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ذخیره");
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
      <div className="dev-modal dev-modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="dev-modal-head">
          <h2 className="h2" style={{ fontSize: "1.2rem" }}>
            {isEdit ? `ویرایش ${project?.name}` : "افزودن پروژه / نمونه‌کار جدید"}
          </h2>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="form-grid">
            <div className="field">
              <label>نام پروژه</label>
              <input
                className="input"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!isEdit && !slug) {
                    setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""));
                  }
                }}
                required
              />
            </div>

            <div className="field">
              <label>Slug</label>
              <input className="input" dir="ltr" value={slug} onChange={(e) => setSlug(e.target.value)} required />
            </div>

            <div className="field">
              <label>
                {category === "code"
                  ? "دسته / نحوه ساخت / دسترسی / وضعیت"
                  : "دسته / روش اجرا / وضعیت"}
              </label>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: showVisibility ? "repeat(4, 1fr)" : "repeat(3, 1fr)",
                  gap: 6,
                }}
              >
                <select
                  className="select"
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value as Category)}
                >
                  <option value="code">کد (Code)</option>
                  <option value="design">طراحی (Design)</option>
                  <option value="content">محتوا (Content)</option>
                </select>

                <select className="select" value={origin} onChange={(e) => setOrigin(e.target.value as "" | Origin)}>
                  {originOptions.map((opt) => (
                    <option key={opt.value || "none"} value={opt.value}>
                      {opt.fa}
                    </option>
                  ))}
                </select>

                {showVisibility && (
                  <select
                    className="select"
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value as "" | Visibility)}
                  >
                    <option value="public">عمومی (Public)</option>
                    <option value="private">خصوصی (Private)</option>
                  </select>
                )}

                <select className="select" value={status} onChange={(e) => setStatus(e.target.value as "" | Status)}>
                  {statusOptions.map((opt) => (
                    <option key={opt.value || "none"} value={opt.value}>
                      {opt.fa}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label>{showVersion ? "نسخه و تگ‌ها (با کاما)" : "تگ‌ها و ابزارها (با کاما)"}</label>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: showVersion ? "90px 1fr" : "1fr",
                  gap: 8,
                }}
              >
                {showVersion && (
                  <input
                    className="input"
                    dir="ltr"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    placeholder="1.0.0"
                  />
                )}
                <input
                  className="input"
                  dir="ltr"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder={tagSuggestions.slice(0, 3).join(", ")}
                />
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                {tagSuggestions.map((tag) => {
                  const active = currentTagList.some((t) => t.toLowerCase() === tag.toLowerCase());
                  return (
                    <button
                      key={tag}
                      type="button"
                      className={`filter-btn ${active ? "active" : ""}`}
                      style={{ fontSize: 11.5, padding: "4px 10px" }}
                      onClick={() => toggleSuggestedTag(tag)}
                    >
                      {active ? `✓ ${tag}` : `+ ${tag}`}
                    </button>
                  );
                })}
              </div>
            </div>

            {showVisibility && (
              <div className="field">
                <label>لینک مخزن (GitHub)</label>
                <input
                  className="input"
                  dir="ltr"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/..."
                />
              </div>
            )}

            <div className="field">
              <label>
                {category === "code"
                  ? "لینک دمو (اختیاری)"
                  : category === "design"
                  ? "لینک مشاهده / Behance / Figma (اختیاری)"
                  : "لینک مشاهده / منبع (اختیاری)"}
              </label>
              <input
                className="input"
                dir="ltr"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>

            <div className="field field-full">
              <label>{category === "code" ? "اسکرین‌شات‌ها (Screenshots)" : "تصاویر نمونه کار"}</label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <input
                  ref={shotFileRef}
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  onChange={(e) => handleUploadShots(e.target.files)}
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={uploadingShot}
                  onClick={() => shotFileRef.current?.click()}
                >
                  <ImagePlus size={14} />
                  <span>{uploadingShot ? "در حال آپلود..." : "آپلود تصویر"}</span>
                </button>
                <input
                  className="input"
                  dir="ltr"
                  style={{ flex: 1, minWidth: 200 }}
                  value={shotUrlInput}
                  onChange={(e) => setShotUrlInput(e.target.value)}
                  placeholder="/uploads/screenshot.png یا آدرس تصویر"
                />
                <button type="button" className="btn btn-sm" onClick={addShotUrl}>
                  افزودن آدرس
                </button>
              </div>

              {screenshots.length > 0 && (
                <div className="dev-shots-grid">
                  {screenshots.map((src, idx) => (
                    <div key={`${src}-${idx}`} className="dev-shot-item">
                      <img src={src} alt={`shot-${idx}`} />
                      <button
                        type="button"
                        className="dev-shot-remove"
                        onClick={() => removeShot(idx)}
                        aria-label="Remove screenshot"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="field">
              <label>توضیح کوتاه (فارسی)</label>
              <input className="input" value={descFa} onChange={(e) => setDescFa(e.target.value)} required />
            </div>

            <div className="field">
              <label>Short description (EN)</label>
              <input className="input" dir="ltr" value={descEn} onChange={(e) => setDescEn(e.target.value)} required />
            </div>

            <div className="field">
              <label>جزئیات (فارسی)</label>
              <textarea className="textarea" value={detailFa} onChange={(e) => setDetailFa(e.target.value)} />
            </div>

            <div className="field">
              <label>Details (EN)</label>
              <textarea className="textarea" dir="ltr" value={detailEn} onChange={(e) => setDetailEn(e.target.value)} />
            </div>
          </div>

          {error && <p style={{ color: "var(--danger)", margin: 0 }}>{error}</p>}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="btn" onClick={onClose}>
              انصراف
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={15} />
              {saving ? "در حال ذخیره..." : "ذخیره پروژه"}
            </button>
          </div>
        </form>
      </div>
    </div>
    </Portal>
  );
}
