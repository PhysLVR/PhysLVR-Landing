"use client";

import Link from "next/link";
import { useLang } from "@/components/lang";
import { Monogram, IconGitHub, IconTelegram } from "@/components/icons";
import { site } from "@/data/site";
import { tpl } from "@/lib/dict";

export function SiteFooter() {
  const { lang, t } = useLang();

  const links = [
    { href: "/", label: t.nav.home },
    { href: "/projects/", label: t.nav.projects },
    { href: "/about/", label: t.nav.about },
    { href: "/blog/", label: t.nav.blog },
    { href: "/sketchbook/", label: t.nav.sketch },
  ];

  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-grid">
          <div>
            <div className="ftr-brand">
              <Monogram size={26} />
              <span>{site.handle}</span>
            </div>
            <p className="ftr-tag">{t.footer.tag}</p>
          </div>
          <div>
            <div className="ftr-col-t">{t.footer.navT}</div>
            <div className="ftr-links">
              {links.map((l) => (
                <Link key={l.href} href={l.href}>
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <div className="ftr-col-t">{t.footer.linksT}</div>
            <div className="ftr-social">
              <a className="soc" href={site.github} target="_blank" rel="noreferrer" aria-label={`GitHub — ${site.handle}`}>
                <IconGitHub />
              </a>
              {site.telegram ? (
                <a
                  className="soc"
                  href={`https://t.me/${site.telegram}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Telegram — ${site.telegram}`}
                >
                  <IconTelegram />
                </a>
              ) : null}
            </div>
          </div>
        </div>
        <div className="ftr-bottom">
          <span>{tpl(t.footer.rights, { y: site.year })}</span>
          <span className="ftr-made">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <rect x="1" y="2" width="12" height="2" rx="1" fill="currentColor" opacity="0.9" />
              <rect x="1" y="6" width="8" height="2" rx="1" fill="#5eead4" />
              <rect x="1" y="10" width="5" height="2" rx="1" fill="currentColor" opacity="0.4" />
            </svg>
            {t.footer.made}
          </span>
        </div>
      </div>
    </footer>
  );
}
