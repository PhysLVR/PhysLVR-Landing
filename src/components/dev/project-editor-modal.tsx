import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Plus,
  Save,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useApp } from "@/context/app-context";
import { useScrollLock } from "@/lib/hooks";
import { EASE_EXPO, EASE_SMOOTH } from "@/components/motion-primitives";
import { Portal } from "@/components/portal";
import { withBase } from "@/lib/assets";
import { saveProjectsData, uploadImageFile } from "@/lib/cms-client";
import {
  ORIGIN_OPTIONS_BY_CATEGORY,
  STATUS_OPTIONS_BY_CATEGORY,
  TAG_SUGGESTIONS_BY_CATEGORY,
  supportsVersion,
  supportsVisibility,
} from "@/lib/project-meta";
import type { Category, Lang, Origin, Project, Status, Visibility } from "@/lib/types";

const COPY: Record<
  Lang,
  {
    addTitle: string;
    editTitle: (name: string) => string;
    featured: string;
    close: string;
    stepsLabel: string;
    steps: [string, string, string, string];
    nameLabel: string;
    namePh: string;
    slugLabel: string;
    categoryLabel: string;
    cats: Record<Category, string>;
    originLabel: string;
    visibilityLabel: string;
    pub: string;
    priv: string;
    statusLabel: string;
    yearLabel: string;
    versionLabel: string;
    roleFaLabel: string;
    roleEnLabel: string;
    descFaLabel: string;
    descFaPh: string;
    descEnLabel: string;
    descEnPh: string;
    detailFaLabel: string;
    detailFaPh: string;
    detailEnLabel: string;
    detailEnPh: string;
    highlightsFaLabel: string;
    highlightsEnLabel: string;
    tagsLabel: (count: number) => string;
    customTagPh: string;
    demoCode: string;
    demoDesign: string;
    demoContent: string;
    repoLabel: string;
    repoPrivHint: string;
    uploadBtn: string;
    uploadingBtn: string;
    shotUrlPh: string;
    addBtn: string;
    coverBadge: string;
    moveBack: string;
    moveForward: string;
    setCover: string;
    removeShot: string;
    stepHint: (cur: number, total: number) => string;
    prev: string;
    next: string;
    cancel: string;
    save: string;
    saving: string;
    errRequiredIdentity: string;
    errSlugExists: (s: string) => string;
    errRequiredDesc: string;
    errUpload: string;
    errSave: string;
  }
> = {
  fa: {
    addTitle: "افزودن پروژه جدید",
    editTitle: (name) => `ویرایش ${name}`,
    featured: "ویژه",
    close: "بستن",
    stepsLabel: "مراحل درج پروژه",
    steps: ["شناسنامه", "توضیحات", "نکات و تگ‌ها", "لینک و تصویر"],
    nameLabel: "نام پروژه *",
    namePh: "مثلاً: Chalkboard Studio | تخته‌گچ",
    slugLabel: "Slug (آدرس انگلیسی) *",
    categoryLabel: "دسته",
    cats: { code: "کد (Code)", design: "طراحی (Design)", content: "محتوا (Content)" },
    originLabel: "نحوه ساخت / اجرا",
    visibilityLabel: "دسترسی",
    pub: "عمومی",
    priv: "خصوصی",
    statusLabel: "وضعیت",
    yearLabel: "سال ساخت",
    versionLabel: "نسخه",
    roleFaLabel: "نقش من (فارسی، اختیاری)",
    roleEnLabel: "My role (EN, optional)",
    descFaLabel: "توضیح کوتاه (فارسی) *",
    descFaPh: "یک خط گویا از کاری که پروژه می‌کند",
    descEnLabel: "Short description (EN) *",
    descEnPh: "One crisp line describing the project",
    detailFaLabel: "جزئیات کامل (فارسی)",
    detailFaPh: "توضیح معماری، قابلیت‌های کلیدی و تجربه کاربری...",
    detailEnLabel: "Full details (EN)",
    detailEnPh: "Architecture notes, key features, and design decisions...",
    highlightsFaLabel: "نکات کلیدی معماری (فارسی، هر خط یک مورد)",
    highlightsEnLabel: "Key highlights (EN, one per line)",
    tagsLabel: (count) => `تگ‌ها و ابزارها (${count})`,
    customTagPh: "تگ جدید + Enter",
    demoCode: "لینک دمو آنلاین (اختیاری)",
    demoDesign: "لینک Behance / Figma (اختیاری)",
    demoContent: "لینک مشاهده / منبع (اختیاری)",
    repoLabel: "لینک مخزن (GitHub)",
    repoPrivHint: " — مخفی در حالت خصوصی",
    uploadBtn: "آپلود یا Drag & Drop",
    uploadingBtn: "در حال آپلود...",
    shotUrlPh: "/uploads/... یا آدرس تصویر",
    addBtn: "افزودن",
    coverBadge: "اصلی",
    moveBack: "عقب",
    moveForward: "جلو",
    setCover: "انتخاب به‌عنوان تصویر اصلی",
    removeShot: "حذف",
    stepHint: (cur, total) => `مرحله ${cur} از ${total}`,
    prev: "قبلی",
    next: "بعدی",
    cancel: "انصراف",
    save: "ذخیره پروژه",
    saving: "در حال ذخیره...",
    errRequiredIdentity: "نام پروژه و Slug انگلیسی الزامی است.",
    errSlugExists: (s) => `اسلاگ «${s}» قبلاً ثبت شده است.`,
    errRequiredDesc: "توضیح کوتاه فارسی و انگلیسی الزامی است.",
    errUpload: "خطا در آپلود اسکرین‌شات",
    errSave: "خطا در ذخیره",
  },
  en: {
    addTitle: "Add new project",
    editTitle: (name) => `Edit ${name}`,
    featured: "Featured",
    close: "Close",
    stepsLabel: "Project editor steps",
    steps: ["Identity", "Descriptions", "Highlights & Tags", "Links & Media"],
    nameLabel: "Project name *",
    namePh: "e.g. Chalkboard Studio",
    slugLabel: "Slug (URL key) *",
    categoryLabel: "Category",
    cats: { code: "Code", design: "Design", content: "Content" },
    originLabel: "Build mode",
    visibilityLabel: "Visibility",
    pub: "Public",
    priv: "Private",
    statusLabel: "Status",
    yearLabel: "Year",
    versionLabel: "Version",
    roleFaLabel: "نقش من (FA, optional)",
    roleEnLabel: "My role (EN, optional)",
    descFaLabel: "توضیح کوتاه (FA) *",
    descFaPh: "یک خط گویا از کاری که پروژه می‌کند",
    descEnLabel: "Short description (EN) *",
    descEnPh: "One crisp line describing the project",
    detailFaLabel: "جزئیات کامل (FA)",
    detailFaPh: "توضیح معماری، قابلیت‌های کلیدی و تجربه کاربری...",
    detailEnLabel: "Full details (EN)",
    detailEnPh: "Architecture notes, key features, and design decisions...",
    highlightsFaLabel: "نکات کلیدی معماری (FA, one per line)",
    highlightsEnLabel: "Key highlights (EN, one per line)",
    tagsLabel: (count) => `Stack & tags (${count})`,
    customTagPh: "New tag + Enter",
    demoCode: "Live demo URL (optional)",
    demoDesign: "Behance / Figma URL (optional)",
    demoContent: "View / source URL (optional)",
    repoLabel: "Repository URL (GitHub)",
    repoPrivHint: " — hidden while private",
    uploadBtn: "Upload or Drag & Drop",
    uploadingBtn: "Uploading...",
    shotUrlPh: "/uploads/... or image URL",
    addBtn: "Add",
    coverBadge: "Cover",
    moveBack: "Move back",
    moveForward: "Move forward",
    setCover: "Set as cover image",
    removeShot: "Remove",
    stepHint: (cur, total) => `Step ${cur} of ${total}`,
    prev: "Previous",
    next: "Next",
    cancel: "Cancel",
    save: "Save project",
    saving: "Saving...",
    errRequiredIdentity: "Project name and English slug are required.",
    errSlugExists: (s) => `Slug "${s}" is already used by another project.`,
    errRequiredDesc: "Both Persian and English short descriptions are required.",
    errUpload: "Failed to upload screenshot",
    errSave: "Failed to save project",
  },
};

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProjectEditorModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const { lang, projectsData, setProjectsData } = useApp();
  const c = COPY[lang];
  const isRtl = lang === "fa";
  const isEdit = Boolean(project);

  const initialCat: Category = project?.category || "code";
  const [step, setStep] = useState(0);
  const [stepDir, setStepDir] = useState(1);
  const [name, setName] = useState(project?.name || "");
  const [slug, setSlug] = useState(project?.slug || "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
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
  const [year, setYear] = useState(project?.year || String(new Date().getFullYear()));
  const [featured, setFeatured] = useState(Boolean(project?.featured));
  const [roleFa, setRoleFa] = useState(project?.role?.fa || "");
  const [roleEn, setRoleEn] = useState(project?.role?.en || "");
  const [repoUrl, setRepoUrl] = useState(project?.repoUrl || "");
  const [demoUrl, setDemoUrl] = useState(project?.demoUrl || "");
  const [tags, setTags] = useState(project?.tags.join(", ") || "");
  const [customTagInput, setCustomTagInput] = useState("");
  const [screenshots, setScreenshots] = useState<string[]>(project?.screenshots || []);
  const [shotUrlInput, setShotUrlInput] = useState("");
  const [uploadingShot, setUploadingShot] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [descFa, setDescFa] = useState(project?.desc.fa || "");
  const [descEn, setDescEn] = useState(project?.desc.en || "");
  const [detailFa, setDetailFa] = useState(project?.detail.fa || "");
  const [detailEn, setDetailEn] = useState(project?.detail.en || "");
  const [highlightsFa, setHighlightsFa] = useState(project?.highlights?.fa.join("\n") || "");
  const [highlightsEn, setHighlightsEn] = useState(project?.highlights?.en.join("\n") || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const shotFileRef = useRef<HTMLInputElement | null>(null);
  const backdropMouseDown = useRef(false);

  useScrollLock(true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, saving]);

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

  function addCustomTag() {
    const trimmed = customTagInput.trim();
    if (!trimmed) return;
    if (!currentTagList.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      setTags([...currentTagList, trimmed].join(", "));
    }
    setCustomTagInput("");
  }

  async function handleUploadShots(files: FileList | null) {
    if (!files || files.length === 0) return;
    const imageFiles = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (imageFiles.length === 0) return;
    setUploadingShot(true);
    setError("");
    try {
      const uploaded: string[] = [];
      for (const file of imageFiles) {
        const url = await uploadImageFile(file);
        uploaded.push(url);
      }
      setScreenshots((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : c.errUpload);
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

  function moveShot(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= screenshots.length) return;
    setScreenshots((prev) => {
      const next = [...prev];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return next;
    });
  }

  function setAsCover(idx: number) {
    if (idx === 0) return;
    setScreenshots((prev) => {
      const next = [...prev];
      const [chosen] = next.splice(idx, 1);
      return [chosen, ...next];
    });
  }

  function goToStep(nextStep: number) {
    const clamped = Math.max(0, Math.min(c.steps.length - 1, nextStep));
    if (clamped === step) return;
    setStepDir(clamped > step ? 1 : -1);
    setError("");
    setStep(clamped);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const cleanSlug = slugify(slug);
    if (!name.trim() || !cleanSlug) {
      setStepDir(0 > step ? 1 : -1);
      setStep(0);
      setError(c.errRequiredIdentity);
      return;
    }

    const collision = projectsData.projects.some(
      (p) => p.slug === cleanSlug && (!isEdit || p.slug !== project!.slug)
    );
    if (collision) {
      setStepDir(0 > step ? 1 : -1);
      setStep(0);
      setError(c.errSlugExists(cleanSlug));
      return;
    }

    if (!descFa.trim() || !descEn.trim()) {
      setStepDir(1 > step ? 1 : -1);
      setStep(1);
      setError(c.errRequiredDesc);
      return;
    }

    const cleanHighlightsFa = highlightsFa
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const cleanHighlightsEn = highlightsEn
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const hasRole = Boolean(roleFa.trim() || roleEn.trim());
    const hasHighlights = cleanHighlightsFa.length > 0 || cleanHighlightsEn.length > 0;

    const item: Project = {
      slug: cleanSlug,
      name: name.trim(),
      category,
      origin: origin || undefined,
      visibility: showVisibility && visibility ? visibility : undefined,
      status: status || undefined,
      version: showVersion && version.trim() ? version.trim() : undefined,
      year: year.trim() || undefined,
      featured: featured || undefined,
      role: hasRole ? { fa: roleFa.trim(), en: roleEn.trim() } : undefined,
      highlights: hasHighlights
        ? { fa: cleanHighlightsFa, en: cleanHighlightsEn }
        : undefined,
      repoUrl: repoUrl.trim() || undefined,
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
      setError(err instanceof Error ? err.message : c.errSave);
    } finally {
      setSaving(false);
    }
  }

  const slideOffset = isRtl ? -18 : 18;
  const stepVariants = {
    enter: (dir: number) => ({
      opacity: 0,
      x: dir * slideOffset,
      filter: "blur(4px)",
    }),
    center: {
      opacity: 1,
      x: 0,
      filter: "blur(0px)",
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: dir * -slideOffset,
      filter: "blur(3px)",
    }),
  };

  return (
    <Portal>
      <motion.div
        className="dev-modal-backdrop project-editor-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2, ease: EASE_SMOOTH }}
        onMouseDown={(e) => {
          backdropMouseDown.current = e.target === e.currentTarget;
        }}
        onClick={(e) => {
          if (backdropMouseDown.current && e.target === e.currentTarget && !saving) onClose();
          backdropMouseDown.current = false;
        }}
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? c.editTitle(project?.name || "") : c.addTitle}
      >
        <motion.div
          className="dev-modal project-editor-modal"
          initial={{ opacity: 0, y: 18, scale: 0.975, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.32, ease: EASE_EXPO }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="dev-modal-head project-editor-head">
            <div className="project-editor-head-row">
              <h2 className="h2" style={{ fontSize: "1.12rem", margin: 0 }}>
                {isEdit ? c.editTitle(project?.name || "") : c.addTitle}
              </h2>
              <label className={`editor-featured-toggle ${featured ? "active" : ""}`}>
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                />
                <Star size={12} />
                <span>{c.featured}</span>
              </label>
            </div>
            <button type="button" className="icon-btn" onClick={onClose} aria-label={c.close}>
              <X size={15} />
            </button>
          </div>

          <div className="editor-stepper" role="tablist" aria-label={c.stepsLabel}>
            {c.steps.map((label, id) => {
              const active = step === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`editor-step-tab ${active ? "active" : ""}`}
                  onClick={() => goToStep(id)}
                >
                  {active && (
                    <motion.span
                      layoutId="editor-step-active-bg"
                      className="editor-step-active-bg"
                      transition={{ type: "spring", stiffness: 460, damping: 34 }}
                    />
                  )}
                  <span className="editor-step-tab-content">
                    <span className="editor-step-num">{id + 1}</span>
                    <span>{label}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSave} className="project-editor-form" noValidate>
            <div className="project-editor-body">
              <AnimatePresence mode="wait" custom={stepDir} initial={false}>
                <motion.div
                  key={step}
                  custom={stepDir}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.22, ease: EASE_EXPO }}
                  className="editor-step-pane"
                >
                  {step === 0 && (
                    <>
                      <div className="editor-row-2">
                        <div className="field">
                          <label>{c.nameLabel}</label>
                          <input
                            className="input"
                            value={name}
                            onChange={(e) => {
                              const val = e.target.value;
                              setName(val);
                              if (!isEdit && !slugTouched) {
                                setSlug(slugify(val.split("|")[0] || val));
                              }
                            }}
                            placeholder={c.namePh}
                          />
                        </div>

                        <div className="field">
                          <label>{c.slugLabel}</label>
                          <input
                            className="input"
                            dir="ltr"
                            value={slug}
                            onChange={(e) => {
                              setSlugTouched(true);
                              setSlug(e.target.value);
                            }}
                            onBlur={() => setSlug((s) => slugify(s))}
                            placeholder="chalkboard-studio"
                          />
                        </div>
                      </div>

                      <div className={`editor-row-selects ${showVisibility ? "cols-4" : "cols-3"}`}>
                        <div className="field">
                          <label>{c.categoryLabel}</label>
                          <select
                            className="select"
                            value={category}
                            onChange={(e) => handleCategoryChange(e.target.value as Category)}
                          >
                            <option value="code">{c.cats.code}</option>
                            <option value="design">{c.cats.design}</option>
                            <option value="content">{c.cats.content}</option>
                          </select>
                        </div>

                        <div className="field">
                          <label>{c.originLabel}</label>
                          <select
                            className="select"
                            value={origin}
                            onChange={(e) => setOrigin(e.target.value as "" | Origin)}
                          >
                            {originOptions.map((opt) => (
                              <option key={opt.value || "none"} value={opt.value}>
                                {opt[lang]}
                              </option>
                            ))}
                          </select>
                        </div>

                        {showVisibility && (
                          <div className="field">
                            <label>{c.visibilityLabel}</label>
                            <select
                              className="select"
                              value={visibility}
                              onChange={(e) => setVisibility(e.target.value as "" | Visibility)}
                            >
                              <option value="public">{c.pub}</option>
                              <option value="private">{c.priv}</option>
                            </select>
                          </div>
                        )}

                        <div className="field">
                          <label>{c.statusLabel}</label>
                          <select
                            className="select"
                            value={status}
                            onChange={(e) => setStatus(e.target.value as "" | Status)}
                          >
                            {statusOptions.map((opt) => (
                              <option key={opt.value || "none"} value={opt.value}>
                                {opt[lang]}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="editor-row-2">
                        <div className="field">
                          <label>{c.yearLabel}</label>
                          <input
                            className="input"
                            dir="ltr"
                            value={year}
                            onChange={(e) => setYear(e.target.value)}
                            placeholder="2026"
                          />
                        </div>
                        {showVersion && (
                          <div className="field">
                            <label>{c.versionLabel}</label>
                            <input
                              className="input"
                              dir="ltr"
                              value={version}
                              onChange={(e) => setVersion(e.target.value)}
                              placeholder="1.0.0"
                            />
                          </div>
                        )}
                      </div>

                      <div className="editor-row-2">
                        <div className="field">
                          <label>{c.roleFaLabel}</label>
                          <input
                            className="input"
                            dir="rtl"
                            value={roleFa}
                            onChange={(e) => setRoleFa(e.target.value)}
                            placeholder="معماری سیستم و کارگردانی بصری"
                          />
                        </div>
                        <div className="field">
                          <label>{c.roleEnLabel}</label>
                          <input
                            className="input"
                            dir="ltr"
                            value={roleEn}
                            onChange={(e) => setRoleEn(e.target.value)}
                            placeholder="Architecture & Visual Direction"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {step === 1 && (
                    <>
                      <div className="editor-row-2">
                        <div className="field">
                          <label>{c.descFaLabel}</label>
                          <input
                            className="input"
                            dir="rtl"
                            value={descFa}
                            onChange={(e) => setDescFa(e.target.value)}
                            placeholder={c.descFaPh}
                          />
                        </div>
                        <div className="field">
                          <label>{c.descEnLabel}</label>
                          <input
                            className="input"
                            dir="ltr"
                            value={descEn}
                            onChange={(e) => setDescEn(e.target.value)}
                            placeholder={c.descEnPh}
                          />
                        </div>
                      </div>

                      <div className="editor-row-2">
                        <div className="field">
                          <label>{c.detailFaLabel}</label>
                          <textarea
                            className="textarea editor-textarea"
                            dir="rtl"
                            rows={5}
                            value={detailFa}
                            onChange={(e) => setDetailFa(e.target.value)}
                            placeholder={c.detailFaPh}
                          />
                        </div>
                        <div className="field">
                          <label>{c.detailEnLabel}</label>
                          <textarea
                            className="textarea editor-textarea"
                            dir="ltr"
                            rows={5}
                            value={detailEn}
                            onChange={(e) => setDetailEn(e.target.value)}
                            placeholder={c.detailEnPh}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {step === 2 && (
                    <>
                      <div className="editor-row-2">
                        <div className="field">
                          <label>{c.highlightsFaLabel}</label>
                          <textarea
                            className="textarea editor-textarea-sm"
                            dir="rtl"
                            rows={4}
                            value={highlightsFa}
                            onChange={(e) => setHighlightsFa(e.target.value)}
                            placeholder={"کاملاً آفلاین و بدون سرور\nتشخیص هوشمند اشکال روی Canvas"}
                          />
                        </div>
                        <div className="field">
                          <label>{c.highlightsEnLabel}</label>
                          <textarea
                            className="textarea editor-textarea-sm"
                            dir="ltr"
                            rows={4}
                            value={highlightsEn}
                            onChange={(e) => setHighlightsEn(e.target.value)}
                            placeholder={"Fully offline & local-first\nSmart Canvas shape recognition"}
                          />
                        </div>
                      </div>

                      <div className="field">
                        <label>{c.tagsLabel(currentTagList.length)}</label>
                        <div className="editor-row-2">
                          <input
                            className="input"
                            dir="ltr"
                            value={tags}
                            onChange={(e) => setTags(e.target.value)}
                            placeholder={tagSuggestions.slice(0, 4).join(", ")}
                          />
                          <div className="editor-url-add">
                            <input
                              className="input"
                              dir="ltr"
                              value={customTagInput}
                              onChange={(e) => setCustomTagInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  addCustomTag();
                                }
                              }}
                              placeholder={c.customTagPh}
                            />
                            <button type="button" className="btn btn-sm" onClick={addCustomTag} aria-label={c.addBtn}>
                              <Plus size={13} />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="editor-tag-suggestions">
                        {tagSuggestions.map((tag) => {
                          const active = currentTagList.some(
                            (t) => t.toLowerCase() === tag.toLowerCase()
                          );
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
                    </>
                  )}

                  {step === 3 && (
                    <>
                      <div className="editor-row-2">
                        <div className="field">
                          <label>
                            {category === "code"
                              ? c.demoCode
                              : category === "design"
                              ? c.demoDesign
                              : c.demoContent}
                          </label>
                          <input
                            className="input"
                            dir="ltr"
                            value={demoUrl}
                            onChange={(e) => setDemoUrl(e.target.value)}
                            placeholder="https://..."
                          />
                        </div>

                        {showVisibility && (
                          <div className="field">
                            <label>
                              {c.repoLabel}
                              {visibility === "private" ? c.repoPrivHint : ""}
                            </label>
                            <input
                              className="input"
                              dir="ltr"
                              value={repoUrl}
                              onChange={(e) => setRepoUrl(e.target.value)}
                              placeholder="https://github.com/..."
                            />
                          </div>
                        )}
                      </div>

                      <div
                        className={`editor-dropzone ${dragActive ? "active" : ""}`}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragActive(true);
                        }}
                        onDragLeave={() => setDragActive(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setDragActive(false);
                          void handleUploadShots(e.dataTransfer.files);
                        }}
                      >
                        <input
                          ref={shotFileRef}
                          type="file"
                          accept="image/*"
                          multiple
                          hidden
                          onChange={(e) => void handleUploadShots(e.target.files)}
                        />
                        <div className="editor-url-add">
                          <button
                            type="button"
                            className="btn btn-sm"
                            disabled={uploadingShot}
                            onClick={() => shotFileRef.current?.click()}
                          >
                            <ImagePlus size={14} />
                            <span>{uploadingShot ? c.uploadingBtn : c.uploadBtn}</span>
                          </button>
                          <input
                            className="input"
                            dir="ltr"
                            value={shotUrlInput}
                            onChange={(e) => setShotUrlInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addShotUrl();
                              }
                            }}
                            placeholder={c.shotUrlPh}
                          />
                          <button type="button" className="btn btn-sm" onClick={addShotUrl}>
                            {c.addBtn}
                          </button>
                        </div>
                      </div>

                      {screenshots.length > 0 && (
                        <div className="editor-shots-strip">
                          <AnimatePresence initial={false}>
                            {screenshots.map((src, idx) => (
                              <motion.div
                                key={`${src}-${idx}`}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.88 }}
                                transition={{ duration: 0.2, ease: EASE_EXPO }}
                                className={`dev-shot-item editor-shot-card ${idx === 0 ? "is-cover" : ""}`}
                              >
                                <img src={withBase(src)} alt={`shot-${idx + 1}`} />
                                {idx === 0 && (
                                  <span className="editor-shot-cover-badge">{c.coverBadge}</span>
                                )}
                                <div className="editor-shot-controls">
                                  <button
                                    type="button"
                                    className="editor-shot-btn"
                                    disabled={idx === 0}
                                    onClick={() => moveShot(idx, -1)}
                                    title={c.moveBack}
                                    aria-label={c.moveBack}
                                  >
                                    {isRtl ? <ArrowRight size={11} /> : <ArrowLeft size={11} />}
                                  </button>
                                  <button
                                    type="button"
                                    className="editor-shot-btn"
                                    disabled={idx === screenshots.length - 1}
                                    onClick={() => moveShot(idx, 1)}
                                    title={c.moveForward}
                                    aria-label={c.moveForward}
                                  >
                                    {isRtl ? <ArrowLeft size={11} /> : <ArrowRight size={11} />}
                                  </button>
                                  {idx > 0 && (
                                    <button
                                      type="button"
                                      className="editor-shot-btn"
                                      onClick={() => setAsCover(idx)}
                                      title={c.setCover}
                                      aria-label={c.setCover}
                                    >
                                      <Star size={11} />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    className="editor-shot-btn danger"
                                    onClick={() => removeShot(idx)}
                                    title={c.removeShot}
                                    aria-label={c.removeShot}
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                </div>
                              </motion.div>
                            ))}
                          </AnimatePresence>
                        </div>
                      )}
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="project-editor-foot">
              <div className="project-editor-error">
                <AnimatePresence mode="wait" initial={false}>
                  {error ? (
                    <motion.span
                      key={`err-${error}`}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      style={{ color: "var(--danger)", display: "inline-block" }}
                    >
                      {error}
                    </motion.span>
                  ) : (
                    <motion.span
                      key={`hint-${step}`}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="editor-step-hint"
                      style={{ display: "inline-block" }}
                    >
                      {c.stepHint(step + 1, c.steps.length)}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <div className="project-editor-foot-btns">
                {step > 0 ? (
                  <button type="button" className="btn btn-sm" onClick={() => goToStep(step - 1)}>
                    {isRtl ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                    <span>{c.prev}</span>
                  </button>
                ) : (
                  <button type="button" className="btn btn-sm" onClick={onClose} disabled={saving}>
                    {c.cancel}
                  </button>
                )}

                {step < c.steps.length - 1 && (
                  <button type="button" className="btn btn-sm" onClick={() => goToStep(step + 1)}>
                    <span>{c.next}</span>
                    {isRtl ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
                  </button>
                )}

                <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                  <Save size={14} />
                  <span>{saving ? c.saving : c.save}</span>
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </Portal>
  );
}
