import { ArrowUpLeft, ArrowUpRight } from "lucide-react";
import { useApp } from "@/context/app-context";

export function ChannelLinks() {
  const { content, lang } = useApp();
  const s = content.site;
  const Arrow = lang === "fa" ? ArrowUpLeft : ArrowUpRight;

  const items = [
    s.github ? { label: "GitHub", href: s.github } : null,
    s.telegram ? { label: "Telegram", href: `https://t.me/${s.telegram}` } : null,
    s.bale ? { label: "Bale", href: `https://ble.ir/${s.bale}` } : null,
    s.rubika ? { label: "Rubika", href: `https://rubika.ir/${s.rubika}` } : null,
    s.soroush ? { label: "Soroush+", href: `https://splus.ir/${s.soroush}` } : null,
    s.email ? { label: s.email, href: `mailto:${s.email}` } : null,
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <div className="channel-list">
      {items.map((item, idx) => (
        <a
          key={item.label}
          href={item.href}
          target={item.href.startsWith("mailto:") ? undefined : "_blank"}
          rel={item.href.startsWith("mailto:") ? undefined : "noreferrer"}
          className="channel-link"
        >
          <span className="ch-idx">{String(idx + 1).padStart(2, "0")}</span>
          <span>{item.label}</span>
          <Arrow size={12} strokeWidth={1.7} />
        </a>
      ))}
    </div>
  );
}
