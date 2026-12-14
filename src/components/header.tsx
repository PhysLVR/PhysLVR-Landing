"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/components/lang";
import { Monogram } from "@/components/icons";
import { site } from "@/data/site";

export function SiteHeader() {
  const { lang, setLang, t } = useLang();
  const pathname = usePathname() || "/";

  const links = [
    { href: "/", label: t.nav.home },
    { href: "/projects/", label: t.nav.projects },
    { href: "/about/", label: t.nav.about },
    { href: "/blog/", label: t.nav.blog },
    { href: "/sketchbook/", label: t.nav.sketch },
  ];

  const isOn = (href: string) =>
    href === "/" ? pathname === "/" || pathname === "" : pathname.startsWith(href.replace(/\/$/, ""));

  return (
    <header className="hdr">
      <div className="wrap hdr-in">
        <Link href="/" className="brand" aria-label={site.handle}>
          <Monogram size={27} />
          <span className="brand-name">{site.handle}</span>
        </Link>
        <nav className="nav" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={isOn(l.href) ? "on" : ""}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="lswitch" role="group" aria-label="Language">
          <button className={lang === "fa" ? "on" : ""} onClick={() => setLang("fa")} lang="fa">
            FA
          </button>
          <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>
            EN
          </button>
        </div>
      </div>
    </header>
  );
}
