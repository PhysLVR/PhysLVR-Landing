"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/components/lang";
import { Reveal } from "@/components/reveal";

type Status = "checking" | "locked" | "ready" | "saving" | "ok" | "err";

export function StudioView() {
  const { t } = useLang();
  const [status, setStatus] = useState<Status>("checking");

  // post form
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [langP, setLangP] = useState<"fa" | "en">("fa");
  const [tags, setTags] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [format, setFormat] = useState<"md" | "html">("md");
  const [body, setBody] = useState("");
  const [postMsg, setPostMsg] = useState<string>("");

  // art form
  const [file, setFile] = useState<File | null>(null);
  const [ratio, setRatio] = useState<"square" | "a5" | "a4">("a4");
  const [artTitle, setArtTitle] = useState("");
  const [artMedium, setArtMedium] = useState("");
  const [artMsg, setArtMsg] = useState<string>("");

  useEffect(() => {
    fetch("/api/studio/")
      .then((r) => setStatus(r.ok ? "ready" : "locked"))
      .catch(() => setStatus("locked"));
  }, []);

  const slugOk = /^[a-z0-9-]+$/.test(slug);

  async function savePost() {
    if (!slugOk) {
      setPostMsg(t.studio.onlyAscii);
      return;
    }
    setStatus("saving");
    setPostMsg("");
    const res = await fetch("/api/studio/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        action: "post",
        payload: { slug, lang: langP, title, tags, excerpt, format, body },
      }),
    });
    setStatus(res.ok ? "ok" : "err");
    setPostMsg(res.ok ? `${t.studio.ok} → content/blog/${slug}.${langP}.${format}` : t.studio.err);
  }

  async function uploadArt() {
    if (!file) return;
    setStatus("saving");
    setArtMsg("");
    const reader = new FileReader();
    const dataUrl = await new Promise<string>((resolve) => {
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(file);
    });
    const res = await fetch("/api/studio/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        action: "art",
        payload: { name: file.name, dataUrl, ratio, title: artTitle, medium: artMedium },
      }),
    });
    setStatus(res.ok ? "ok" : "err");
    setArtMsg(res.ok ? t.studio.ok : t.studio.err);
    if (res.ok) {
      setFile(null);
      setArtTitle("");
      setArtMedium("");
    }
  }

  const busy = status === "saving";

  if (status === "checking") {
    return (
      <div className="wrap page-head" style={{ paddingBottom: 80 }}>
        <p className="studio-note">…</p>
      </div>
    );
  }

  if (status === "locked") {
    return (
      <div className="wrap page-head" style={{ paddingBottom: 80 }}>
        <span className="eyebrow">STUDIO</span>
        <h1 className="h1">{t.studio.title}</h1>
        <p className="lead">{t.studio.locked}</p>
      </div>
    );
  }

  return (
    <div className="wrap page-head" style={{ paddingBottom: 80 }}>
      <Reveal>
        <span className="eyebrow">STUDIO — LOCAL</span>
        <h1 className="h1" style={{ fontSize: "clamp(26px,4vw,36px)" }}>
          {t.studio.title}
        </h1>
        <p className="lead" style={{ fontSize: 14 }}>{t.studio.note}</p>
      </Reveal>

      <div className="studio-cols" style={{ marginTop: 34 }}>
        {/* ─── new post ─── */}
        <Reveal>
          <div className="card">
            <div className="sk-gt" style={{ marginBottom: 6 }}>{t.studio.postT}</div>
            <p className="studio-note" style={{ marginBottom: 18 }}>{t.studio.postNote}</p>
            <div className="fgrid">
              <label className="field">
                {t.studio.slug}
                <input dir="ltr" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} placeholder="my-first-layer" />
              </label>
              <label className="field">
                {t.studio.titleF}
                <input value={title} onChange={(e) => setTitle(e.target.value)} />
              </label>
              <label className="field">
                {t.studio.langF}
                <select value={langP} onChange={(e) => setLangP(e.target.value as "fa" | "en")}>
                  <option value="fa">FA — فارسی</option>
                  <option value="en">EN — English</option>
                </select>
              </label>
              <label className="field">
                {t.studio.formatF}
                <select value={format} onChange={(e) => setFormat(e.target.value as "md" | "html")}>
                  <option value="md">Markdown (.md)</option>
                  <option value="html">HTML (.html)</option>
                </select>
              </label>
              <label className="field">
                {t.studio.tagsF}
                <input dir="auto" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="…, …, …" />
              </label>
              <label className="field">
                {t.studio.excerptF}
                <input value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
              </label>
            </div>
            <label className="field" style={{ marginTop: 14 }}>
              {t.studio.bodyF}
              <textarea dir="auto" value={body} onChange={(e) => setBody(e.target.value)} />
            </label>
            <div style={{ marginTop: 16, display: "flex", gap: 14, alignItems: "center" }}>
              <button className="btn btn-primary" onClick={savePost} disabled={busy || !slugOk}>
                {t.studio.save}
              </button>
              {postMsg ? <span className={status === "err" ? "" : "studio-ok"}>{postMsg}</span> : null}
            </div>
          </div>
        </Reveal>

        {/* ─── art upload ─── */}
        <Reveal delay={100}>
          <div className="card">
            <div className="sk-gt" style={{ marginBottom: 6 }}>{t.studio.artT}</div>
            <p className="studio-note" style={{ marginBottom: 18 }}>{t.studio.artNote}</p>
            <div className="field" style={{ gap: 14 }}>
              <label className="field">
                {t.studio.fileF}
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setFile(e.target.files?.[0] || null)} />
              </label>
              <label className="field">
                {t.studio.ratioF}
                <select value={ratio} onChange={(e) => setRatio(e.target.value as "square" | "a5" | "a4")}>
                  <option value="square">1:1</option>
                  <option value="a5">A5 — 148×210</option>
                  <option value="a4">A4 — 210×297</option>
                </select>
              </label>
              <label className="field">
                {t.studio.artTitleF}
                <input value={artTitle} onChange={(e) => setArtTitle(e.target.value)} />
              </label>
              <label className="field">
                {t.studio.artMediumF}
                <input value={artMedium} onChange={(e) => setArtMedium(e.target.value)} />
              </label>
            </div>
            <div style={{ marginTop: 16, display: "flex", gap: 14, alignItems: "center" }}>
              <button className="btn btn-primary" onClick={uploadArt} disabled={busy || !file}>
                {t.studio.upload}
              </button>
              {artMsg ? <span className={status === "err" ? "" : "studio-ok"}>{artMsg}</span> : null}
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
