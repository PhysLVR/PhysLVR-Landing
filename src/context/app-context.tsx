import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import rawContent from "@/data/site-content.json";
import rawProjects from "@/data/projects.json";
import type { Lang, MotionPref, NotificationItem, ProjectsData, Theme } from "@/lib/types";

export type SiteContent = typeof rawContent;

interface AppContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  motionPref: MotionPref;
  setMotionPref: (m: MotionPref) => void;
  content: SiteContent;
  setContent: React.Dispatch<React.SetStateAction<SiteContent>>;
  t: SiteContent["fa"];
  projectsData: ProjectsData;
  setProjectsData: React.Dispatch<React.SetStateAction<ProjectsData>>;
  notifications: NotificationItem[];
  readNotifs: string[];
  unreadCount: number;
  markNotifRead: (id: string) => void;
  markAllNotifsRead: () => void;
  devToolsActive: boolean;
  setDevToolsActive: React.Dispatch<React.SetStateAction<boolean>>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem("physlvr-lang");
      return saved === "en" ? "en" : "fa";
    } catch {
      return "fa";
    }
  });

  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem("physlvr-theme");
      if (saved === "light" || saved === "dark") return saved;
      if (window.matchMedia?.("(prefers-color-scheme: light)").matches) return "light";
    } catch {
      // ignore
    }
    return "dark";
  });

  const [motionPref, setMotionPrefState] = useState<MotionPref>(() => {
    try {
      const saved = localStorage.getItem("physlvr-motion");
      return saved === "reduced" ? "reduced" : "auto";
    } catch {
      return "auto";
    }
  });

  const [readNotifs, setReadNotifs] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("physlvr-read-notifs");
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [content, setContent] = useState<SiteContent>(rawContent);
  const [projectsData, setProjectsData] = useState<ProjectsData>(rawProjects as ProjectsData);
  const [devToolsActive, setDevToolsActive] = useState<boolean>(import.meta.env.DEV);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
    try {
      localStorage.setItem("physlvr-lang", lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "dark" ? "#0c0d10" : "#edeff2");
    }
    try {
      localStorage.setItem("physlvr-theme", theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem("physlvr-motion", motionPref);
    } catch {
      // ignore
    }
  }, [motionPref]);

  useEffect(() => {
    try {
      localStorage.setItem("physlvr-read-notifs", JSON.stringify(readNotifs));
    } catch {
      // ignore
    }
  }, [readNotifs]);

  const notifications: NotificationItem[] = useMemo(() => {
    const raw = (content as { notifications?: NotificationItem[] }).notifications;
    return Array.isArray(raw) ? raw : [];
  }, [content]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !readNotifs.includes(n.id)).length,
    [notifications, readNotifs]
  );

  const markNotifRead = (id: string) => {
    setReadNotifs((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const markAllNotifsRead = () => {
    setReadNotifs(notifications.map((n) => n.id));
  };

  const value: AppContextValue = {
    lang,
    setLang: setLangState,
    toggleLang: () => setLangState((prev) => (prev === "fa" ? "en" : "fa")),
    theme,
    setTheme: setThemeState,
    toggleTheme: () => setThemeState((prev) => (prev === "dark" ? "light" : "dark")),
    motionPref,
    setMotionPref: setMotionPrefState,
    content,
    setContent,
    t: content[lang],
    projectsData,
    setProjectsData,
    notifications,
    readNotifs,
    unreadCount,
    markNotifRead,
    markAllNotifsRead,
    devToolsActive: import.meta.env.DEV ? devToolsActive : false,
    setDevToolsActive,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
