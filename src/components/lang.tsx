"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { dicts, type Dict, type Lang } from "@/lib/dict";

type Ctx = { lang: Lang; t: Dict; setLang: (l: Lang) => void };

const LangCtx = createContext<Ctx>({ lang: "en", t: dicts.en, setLang: () => {} });

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const cur = document.documentElement.getAttribute("data-lang") === "fa" ? "fa" : "en";
    setLangState(cur);
    if (document.documentElement.classList.contains("boot-fa")) {
      requestAnimationFrame(() => document.documentElement.classList.remove("boot-fa"));
    }
  }, []);

  const setLang = useCallback((l: Lang) => {
    try {
      localStorage.setItem("physlvr.lang", l);
    } catch {}
    document.documentElement.setAttribute("data-lang", l);
    document.documentElement.setAttribute("dir", l === "fa" ? "rtl" : "ltr");
    setLangState(l);
  }, []);

  return <LangCtx.Provider value={{ lang, t: dicts[lang], setLang }}>{children}</LangCtx.Provider>;
}

export function useLang() {
  return useContext(LangCtx);
}

/** Inline script: runs before first paint, sets lang/dir from storage or browser locale. */
export const LANG_BOOT = `(function(){try{
var k='physlvr.lang',v=null;
try{v=localStorage.getItem(k);}catch(e){}
if(v!=='fa'&&v!=='en'){
  var n=(navigator.language||'en').toLowerCase();
  v=n.indexOf('fa')===0?'fa':'en';
}
if(v==='fa'){document.documentElement.classList.add('boot-fa');}
document.documentElement.setAttribute('data-lang',v);
document.documentElement.setAttribute('dir',v==='fa'?'rtl':'ltr');
}catch(e){}})();`;
