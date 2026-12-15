import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  CheckCheck,
  ChevronDown,
  Menu,
  Moon,
  SlidersHorizontal,
  Sun,
  X,
} from "lucide-react";
import { useApp } from "@/context/app-context";
import { useScrollLock, useDismissOnScroll } from "@/lib/hooks";
import { EASE_EXPO, EASE_SMOOTH } from "@/components/motion-primitives";
import { BrandMark } from "@/components/brand-mark";

export function Header() {
  const {
    lang,
    setLang,
    theme,
    setTheme,
    motionPref,
    setMotionPref,
    t,
    content,
    notifications,
    readNotifs,
    unreadCount,
    markNotifRead,
    markAllNotifsRead,
  } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [ddOpen, setDdOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const ddRef = useRef<HTMLDivElement | null>(null);
  const notifRef = useRef<HTMLDivElement | null>(null);
  const settingsRef = useRef<HTMLDivElement | null>(null);

  const links = [
    { to: "/", label: t.nav.home },
    { to: "/projects", label: t.nav.projects },
    { to: "/about", label: t.nav.about },
    { to: "/blog", label: t.nav.blog },
    { to: "/sketchbook", label: t.nav.gallery },
  ];

  const isActive = (to: string) => {
    if (to === "/") return pathname === "/";
    return pathname.startsWith(to);
  };

  useScrollLock(menuOpen);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const closeAllPopovers = useCallback(() => {
    setDdOpen(false);
    setNotifOpen(false);
    setSettingsOpen(false);
  }, []);

  const anyPopover = ddOpen || notifOpen || settingsOpen;
  useDismissOnScroll(closeAllPopovers, anyPopover, true);

  useEffect(() => {
    if (!anyPopover) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (ddRef.current && !ddRef.current.contains(target)) setDdOpen(false);
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (settingsRef.current && !settingsRef.current.contains(target)) setSettingsOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [anyPopover]);

  const channels = [
    content.site.github ? { label: "GitHub", href: content.site.github } : null,
    content.site.telegram ? { label: "Telegram", href: `https://t.me/${content.site.telegram}` } : null,
    content.site.bale ? { label: "Bale", href: `https://ble.ir/${content.site.bale}` } : null,
    content.site.rubika ? { label: "Rubika", href: `https://rubika.ir/${content.site.rubika}` } : null,
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <>

      <header className="site-header">
        <div className="wrap header-inner">
          <div className="header-zone">
            <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
              <span className="brand-mark">
                <BrandMark size={24} />
              </span>
              <span>{lang === "fa" ? content.site.nameFa : content.site.nameEn}</span>
              <span className="brand-sub">@{content.site.handle}</span>
            </Link>
          </div>

          <nav className="nav-links header-zone" aria-label="Main navigation">
            {links.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`nav-link ${active ? "active" : ""}`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-ind"
                      className="nav-ind"
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    />
                  )}
                  {item.label}
                </Link>
              );
            })}

            <div className="nav-dd-wrap" ref={ddRef}>
              <button
                type="button"
                className={`nav-link nav-dropdown-btn ${ddOpen ? "active" : ""}`}
                aria-expanded={ddOpen}
                onClick={() => {
                  setNotifOpen(false);
                  setSettingsOpen(false);
                  setDdOpen((v) => !v);
                }}
              >
                {lang === "fa" ? "شبکه‌ها" : "Channels"}
                <span className="nav-caret">
                  <ChevronDown size={12} />
                </span>
              </button>

              <AnimatePresence>
                {ddOpen && (
                  <motion.div
                    className="nav-dd"
                    initial={{ opacity: 0, y: -6, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.99, transition: { duration: 0.15 } }}
                    transition={{ duration: 0.22, ease: EASE_EXPO }}
                  >
                    {channels.map((c) => (
                      <a
                        key={c.label}
                        href={c.href}
                        target="_blank"
                        rel="noreferrer"
                        className="nav-dd-item"
                        onClick={() => setDdOpen(false)}
                      >
                        <span className="ch-idx" style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)" }}>
                          ↗
                        </span>
                        {c.label}
                      </a>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          <div className="header-zone header-actions">
            {/* Compact Notifications */}
            <div className="nav-dd-wrap" ref={notifRef}>
              <button
                type="button"
                className={`icon-btn ${notifOpen ? "active" : ""}`}
                onClick={() => {
                  setDdOpen(false);
                  setSettingsOpen(false);
                  setNotifOpen((v) => !v);
                }}
                aria-label={lang === "fa" ? "اعلان‌ها" : "Notifications"}
                aria-expanded={notifOpen}
                title={lang === "fa" ? "اعلان‌ها" : "Notifications"}
                style={{ position: "relative" }}
              >
                <Bell size={14} />
                {unreadCount > 0 && <span className="notif-badge-dot" />}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    className="nav-dd header-popover notif-popover"
                    initial={{ opacity: 0, y: -6, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.99, transition: { duration: 0.14 } }}
                    transition={{ duration: 0.22, ease: EASE_EXPO }}
                  >
                    <div className="popover-head">
                      <span className="mono-label" style={{ fontSize: 10.5 }}>
                        {lang === "fa" ? "اعلان‌ها" : "NOTIFICATIONS"}
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          className="popover-action-btn"
                          onClick={markAllNotifsRead}
                        >
                          <CheckCheck size={12} />
                          <span>{lang === "fa" ? "خوانده شد" : "Mark read"}</span>
                        </button>
                      )}
                    </div>

                    {notifications.length === 0 ? (
                      <div className="popover-empty">
                        {lang === "fa" ? "اعلان جدیدی نیست." : "No notifications yet."}
                      </div>
                    ) : (
                      <div className="notif-list">
                        {notifications.map((n) => {
                          const isRead = readNotifs.includes(n.id);
                          return (
                            <button
                              key={n.id}
                              type="button"
                              className={`notif-item ${isRead ? "is-read" : "is-unread"}`}
                              onClick={() => {
                                markNotifRead(n.id);
                                if (n.link) {
                                  setNotifOpen(false);
                                  if (n.link.startsWith("http")) {
                                    window.open(n.link, "_blank", "noreferrer");
                                  } else {
                                    navigate(n.link);
                                  }
                                }
                              }}
                            >
                              <div className="notif-item-top">
                                <span className="notif-item-title">
                                  {!isRead && <span className="notif-dot-inline" />}
                                  {n.title[lang]}
                                </span>
                                <span className="notif-item-date">{n.date}</span>
                              </div>
                              <p className="notif-item-body">{n.body[lang]}</p>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Compact Settings */}
            <div className="nav-dd-wrap" ref={settingsRef}>
              <button
                type="button"
                className={`icon-btn ${settingsOpen ? "active" : ""}`}
                onClick={() => {
                  setDdOpen(false);
                  setNotifOpen(false);
                  setSettingsOpen((v) => !v);
                }}
                aria-label={lang === "fa" ? "تنظیمات" : "Settings"}
                aria-expanded={settingsOpen}
                title={lang === "fa" ? "تنظیمات" : "Settings"}
              >
                <SlidersHorizontal size={14} />
              </button>

              <AnimatePresence>
                {settingsOpen && (
                  <motion.div
                    className="nav-dd header-popover settings-popover"
                    initial={{ opacity: 0, y: -6, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.99, transition: { duration: 0.14 } }}
                    transition={{ duration: 0.22, ease: EASE_EXPO }}
                  >
                    <div className="popover-head">
                      <span className="mono-label" style={{ fontSize: 10.5 }}>
                        {lang === "fa" ? "تنظیمات" : "PREFERENCES"}
                      </span>
                    </div>

                    <div className="settings-rows">
                      <div className="settings-row">
                        <span className="settings-label">{lang === "fa" ? "پوسته" : "Theme"}</span>
                        <div className="settings-seg">
                          <button
                            type="button"
                            className={`seg-btn ${theme === "dark" ? "active" : ""}`}
                            onClick={() => setTheme("dark")}
                          >
                            <Moon size={11} />
                            <span>{lang === "fa" ? "تیره" : "Dark"}</span>
                          </button>
                          <button
                            type="button"
                            className={`seg-btn ${theme === "light" ? "active" : ""}`}
                            onClick={() => setTheme("light")}
                          >
                            <Sun size={11} />
                            <span>{lang === "fa" ? "روشن" : "Light"}</span>
                          </button>
                        </div>
                      </div>

                      <div className="settings-row">
                        <span className="settings-label">{lang === "fa" ? "زبان" : "Language"}</span>
                        <div className="settings-seg">
                          <button
                            type="button"
                            className={`seg-btn ${lang === "fa" ? "active" : ""}`}
                            onClick={() => setLang("fa")}
                          >
                            فارسی
                          </button>
                          <button
                            type="button"
                            className={`seg-btn ${lang === "en" ? "active" : ""}`}
                            onClick={() => setLang("en")}
                          >
                            EN
                          </button>
                        </div>
                      </div>

                      <div className="settings-row">
                        <span className="settings-label">{lang === "fa" ? "حرکت" : "Motion"}</span>
                        <div className="settings-seg">
                          <button
                            type="button"
                            className={`seg-btn ${motionPref === "auto" ? "active" : ""}`}
                            onClick={() => setMotionPref("auto")}
                          >
                            {lang === "fa" ? "نرم" : "Smooth"}
                          </button>
                          <button
                            type="button"
                            className={`seg-btn ${motionPref === "reduced" ? "active" : ""}`}
                            onClick={() => setMotionPref("reduced")}
                          >
                            {lang === "fa" ? "ساده" : "Reduced"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen overlay menu (mobile / narrow) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="menu-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.22, ease: "easeIn" } }}
            transition={{ duration: 0.3, ease: EASE_SMOOTH }}
          >
            <nav className="menu-list" aria-label="Mobile navigation">
              {links.map((item, idx) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ duration: 0.36, delay: 0.04 + idx * 0.04, ease: EASE_EXPO }}
                >
                  <Link
                    to={item.to}
                    className={`menu-item ${isActive(item.to) ? "active" : ""}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className="menu-idx">{String(idx + 1).padStart(2, "0")}</span>
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>

            <motion.div
              className="menu-foot"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.4, delay: 0.3 }}
            >
              <span className="mono-label">
                <span className="sq-dot" />
                @{content.site.handle}
              </span>
              <span className="mono-label">{t.hero.eyebrow}</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
