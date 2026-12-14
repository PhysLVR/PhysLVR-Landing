import { useEffect, useRef, useState, lazy, Suspense } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { useApp } from "@/context/app-context";
import { usePageSeo } from "@/lib/seo";
import { withBase } from "@/lib/assets";
import { deleteArtItem, saveArtItem } from "@/lib/cms-client";
import { Reveal, PageShell } from "@/components/motion-primitives";
import { Portal } from "@/components/portal";
import type { ArtItem } from "@/lib/types";

const ArtEditorModal = import.meta.env.DEV
  ? lazy(() => import("@/components/dev/art-editor-modal").then((m) => ({ default: m.ArtEditorModal })))
  : null;

export function GalleryPage() {
  const { lang, t, content, devToolsActive } = useApp();
  const [items, setItems] = useState<ArtItem[]>([]);
  const [filter, setFilter] = useState<"all" | "sketch" | "photo">("all");
  const [lightbox, setLightbox] = useState<ArtItem | null>(null);
  const [editing, setEditing] = useState<ArtItem | null | undefined>(undefined);
  const [dragOver, setDragOver] = useState(false);
  const [droppingCount, setDroppingCount] = useState(0);
  const quickInputRef = useRef<HTMLInputElement | null>(null);

  usePageSeo(
    `${t.galleryPage.title} — ${lang === "fa" ? content.site.nameFa : content.site.nameEn}`,
    t.galleryPage.lead,
    "/sketchbook",
    content.site.siteUrl
  );

  useEffect(() => {
    fetch(withBase("/art/data.json"))
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setItems(data);
      })
      .catch(() => setItems([]));
  }, []);

  const visible =
    filter === "all" ? items : items.filter((item) => (item.kind || "sketch") === filter);

  async function handleDelete(id: string) {
    if (!confirm(lang === "fa" ? "این تصویر حذف شود؟" : "Delete this item?")) return;
    const res = await deleteArtItem(id);
    setItems(res.items);
  }

  async function handleBatchUpload(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const imageFiles = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (imageFiles.length === 0) return;

    setDroppingCount(imageFiles.length);
    try {
      const defaultKind: ArtItem["kind"] = filter === "sketch" ? "sketch" : "photo";
      const today = new Date().toISOString().slice(0, 10);
      let latestItems = items;

      for (const file of imageFiles) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        const cleanTitle = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
        const res = await saveArtItem({
          name: file.name,
          dataUrl,
          ratio: "auto",
          kind: defaultKind,
          title: cleanTitle,
          date: today,
        });
        latestItems = res.items;
      }
      setItems(latestItems);
    } finally {
      setDroppingCount(0);
      if (quickInputRef.current) quickInputRef.current.value = "";
    }
  }

  return (
    <PageShell>
      <section
        className="section"
        onDragOver={(e) => {
          if (!import.meta.env.DEV || !devToolsActive) return;
          if (e.dataTransfer.types.includes("Files")) {
            e.preventDefault();
            setDragOver(true);
          }
        }}
        onDragLeave={(e) => {
          if (!import.meta.env.DEV || !devToolsActive) return;
          if (e.currentTarget === e.target) setDragOver(false);
        }}
        onDrop={(e) => {
          if (!import.meta.env.DEV || !devToolsActive) return;
          e.preventDefault();
          setDragOver(false);
          void handleBatchUpload(e.dataTransfer.files);
        }}
      >
        <div className="wrap">
          {import.meta.env.DEV && devToolsActive && (
            <>
              <div className="dev-page-bar">
                <button type="button" className="dev-btn" onClick={() => setEditing(null)}>
                  <Plus size={14} />
                  {lang === "fa" ? "افزودن با جزئیات" : "Add with details"}
                </button>
              </div>

              <div className={`gallery-dropzone ${dragOver ? "is-dragover" : ""}`}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Upload size={16} />
                  <span>
                    {droppingCount > 0
                      ? lang === "fa"
                        ? `در حال افزودن ${droppingCount} تصویر به کلاژ...`
                        : `Adding ${droppingCount} image(s) to collage...`
                      : lang === "fa"
                      ? "عکس‌ها یا نقاشی‌ها را با هر نسبت تصویری اینجا بکشید و رها کنید تا خودکار کلاژ شوند"
                      : "Drag & drop photos or sketches in any aspect ratio here to auto-collage"}
                  </span>
                </div>
                <input
                  ref={quickInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  onChange={(e) => void handleBatchUpload(e.target.files)}
                />
                <button
                  type="button"
                  className="dev-btn"
                  disabled={droppingCount > 0}
                  onClick={() => quickInputRef.current?.click()}
                >
                  <ImagePlus size={14} />
                  <span>{lang === "fa" ? "انتخاب چند تصویر" : "Select images"}</span>
                </button>
              </div>
            </>
          )}

          <Reveal>
            <div className="section-head" style={{ marginBottom: 0 }}>
              <div>
                <span className="mono-label">{t.galleryPage.eyebrow}</span>
                <h1 className="h1" style={{ marginTop: 12 }}>
                  {t.galleryPage.title}
                </h1>
                <p className="lead">{t.galleryPage.lead}</p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="filter-row" style={{ marginTop: "clamp(30px, 4vw, 48px)" }}>
              {(["all", "sketch", "photo"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  className={`filter-btn ${filter === k ? "active" : ""}`}
                  onClick={() => setFilter(k)}
                >
                  {t.galleryPage[k]}
                </button>
              ))}
            </div>
          </Reveal>

          {visible.length === 0 ? (
            <Reveal>
              <div style={{ padding: "clamp(36px, 6vw, 64px) 0", borderTop: "1px solid var(--border)" }}>
                <p className="col-desc">{t.galleryPage.empty}</p>
              </div>
            </Reveal>
          ) : (
            <div className="gallery-masonry">
              {visible.map((item, idx) => (
                <Reveal
                  key={item.id || item.src}
                  delay={Math.min(idx * 0.04, 0.2)}
                  y={16}
                  blur={6}
                  className="gallery-tile"
                >
                  <div>
                    <div
                      className={`art-frame ratio-${item.ratio || "auto"}`}
                      onClick={() => setLightbox(item)}
                    >
                      <img src={withBase(item.src)} alt={item.title || "Gallery item"} loading="lazy" />
                    </div>

                    {(item.title || item.medium || (import.meta.env.DEV && devToolsActive)) && (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          justifyContent: "space-between",
                          gap: 8,
                          marginTop: 10,
                        }}
                      >
                        <div>
                          {item.title && <div style={{ fontWeight: 600, fontSize: 13.5 }}>{item.title}</div>}
                          {item.medium && (
                            <div className="mono-label" style={{ marginTop: 3 }}>
                              {item.medium}
                            </div>
                          )}
                        </div>

                        {import.meta.env.DEV && devToolsActive && (
                          <div className="dev-action-strip">
                            <button type="button" className="dev-btn" onClick={() => setEditing(item)}>
                              <Pencil size={12} />
                            </button>
                            <button
                              type="button"
                              className="dev-btn"
                              style={{ color: "var(--danger)", borderColor: "var(--danger)" }}
                              onClick={() => handleDelete(item.id)}
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <Portal>
        <AnimatePresence>
          {lightbox && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="dev-modal-backdrop"
              onClick={() => setLightbox(null)}
            >
              <motion.div
                initial={{ scale: 0.96, filter: "blur(6px)" }}
                animate={{ scale: 1, filter: "blur(0px)" }}
                exit={{ scale: 0.97, opacity: 0, transition: { duration: 0.18 } }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                style={{ position: "relative", maxWidth: "90vw", maxHeight: "90vh" }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  className="icon-btn"
                  style={{
                    position: "absolute",
                    top: -44,
                    insetInlineEnd: 0,
                    background: "rgba(10,12,18,0.6)",
                    color: "#fff",
                    border: "1px solid rgba(255,255,255,0.2)",
                  }}
                  onClick={() => setLightbox(null)}
                >
                  <X size={16} />
                </button>
                <img
                  src={withBase(lightbox.src)}
                  alt={lightbox.title || "Preview"}
                  style={{
                    maxHeight: "82vh",
                    borderRadius: "var(--r-xs)",
                    border: "1px solid var(--border-strong)",
                  }}
                />
                {(lightbox.title || lightbox.medium) && (
                  <div style={{ marginTop: 10, textAlign: "center", color: "#fff", fontSize: 14 }}>
                    {lightbox.title} {lightbox.medium ? `— ${lightbox.medium}` : ""}
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </Portal>

      {import.meta.env.DEV && editing !== undefined && ArtEditorModal && (
        <Suspense fallback={null}>
          <ArtEditorModal
            item={editing}
            onClose={() => setEditing(undefined)}
            onSaved={(nextItems) => setItems(nextItems)}
          />
        </Suspense>
      )}
    </PageShell>
  );
}
