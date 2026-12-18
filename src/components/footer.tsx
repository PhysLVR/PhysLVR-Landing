import { Link } from "react-router-dom";
import { useApp } from "@/context/app-context";
import { BrandMark } from "@/components/brand-mark";
import { VisitStats } from "@/components/visit-stats";

export function Footer() {
  const { lang, t, content } = useApp();
  const year = new Date().getFullYear();
  const s = content.site;

  const pages = [
    { to: "/", label: t.nav.home },
    { to: "/projects", label: t.nav.projects },
    { to: "/about", label: t.nav.about },
    { to: "/blog", label: t.nav.blog },
    { to: "/sketchbook", label: t.nav.gallery },
  ];

  const channels = [
    s.github ? { label: "GitHub", href: s.github } : null,
    s.telegram ? { label: "Telegram", href: `https://t.me/${s.telegram}` } : null,
    s.bale ? { label: "Bale", href: `https://ble.ir/${s.bale}` } : null,
    s.rubika ? { label: "Rubika", href: `https://rubika.ir/${s.rubika}` } : null,
    s.soroush ? { label: "Soroush+", href: `https://splus.ir/${s.soroush}` } : null,
    s.email ? { label: s.email, href: `mailto:${s.email}` } : null,
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <div className="footer-brandline">
              <BrandMark size={24} />
              <span>{lang === "fa" ? s.nameFa : s.nameEn}</span>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.68em",
                  color: "rgba(232,236,245,0.62)",
                  direction: "ltr",
                  unicodeBidi: "isolate",
                }}
              >
                @{s.handle}
              </span>
            </div>
            <p className="footer-tagline">{t.footer.tag}</p>
          </div>

          <div className="footer-col">
            <div className="footer-col-title">{t.footer.navT}</div>
            <div className="footer-links">
              {pages.map((p) => (
                <Link key={p.to} to={p.to}>
                  {p.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="footer-col">
            <div className="footer-col-title">{t.footer.linksT}</div>
            <div className="footer-links">
              {channels.map((c) => (
                <a key={c.label} href={c.href} target="_blank" rel="noreferrer">
                  {c.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{t.footer.rights.replace("{y}", String(year))}</span>
          <VisitStats />
          <span>{lang === "fa" ? "فیزیک · کد · تصویر" : "Physics · Code · Visuals"}</span>
        </div>
      </div>
    </footer>
  );
}
