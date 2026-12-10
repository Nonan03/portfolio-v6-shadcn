import i18next from "./i18next.js";
import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from "react";

/*
 * English / Arabic. Arabic flips the page right to left (dir="rtl") and switches to an Arabic font.
 * The choice is saved; the inline script in index.html applies it before the first paint, so nothing flashes.
 * Arabic copy avoids gendered adjectives about the owner on purpose; first-person verbs are neutral.
 */

export const STRINGS = {
  en: {
    title: "Nour Elfitouri — Freelance Software Engineer",
    description: "Nour Elfitouri — freelance software engineer based in Benghazi, Libya. Web, back-end and desktop applications.",
    // What the dot-matrix section headings spell
    boards: { about: "About", work: "Work", contact: "Contact" },
    pageDetails: "Page details",
    skip: "Skip to content",
    loading: "Loading",
    nav: { index: "Index", about: "About", work: "Work", contact: "Contact" },
    sections: "Sections",
    home: "Nour Elfitouri, back to top",
    openMenu: "Open menu",
    langButton: "ع",
    langLabel: "التبديل إلى العربية",
    role: "Software Engineer",
    place: "Benghazi, Libya",
    first: "Nour",
    last: "Elfitouri",
    fullName: "Nour Elfitouri",
    pitchA: "I build ",
    pitchStrong: "websites and business software",
    pitchB: " for companies.",
    intro: "I made the websites for IECO and Treco here in Benghazi. I also write the back-office side: ASP.NET Core and SQL Server for the web, C# for the desktop.",
    emailCta: "Contact me via email",
    emailSubject: "A project for my company",
    aboutLead: "I studied Software Engineering at the University of Benghazi. Now I work freelance, building company websites and the software those companies run on.",
    facts: [
      { label: "Education", title: "B.Sc. Software Engineering", detail: "University of Benghazi, 2022–2026, GPA 3.5" },
      { label: "English", title: "Intermediate level", detail: "Cambridge Institute certificate" },
    ],
    stackTitle: "What I work with",
    filters: { all: "All", site: "Websites", app: "Applications" },
    live: "Live",
    builtWith: "Built with",
    visit: "Visit",
    contactLead: "Tell me what your company needs, and I’ll tell you how I would build it.",
    whatsappCta: "Message me on WhatsApp",
    whatsappText: "Hi Nour, I'd like to talk about a project.",
    timeIn: "Time in Benghazi",
    languages: "Languages",
    languagesValue: "Arabic, English",
  },
  ar: {
    title: "نور الفيتوري — مواقع وبرامج للشركات",
    description: "نور الفيتوري، مهندس برمجيات مستقل في بنغازي، ليبيا. مواقع إلكترونية وأنظمة خلفية وتطبيقات سطح مكتب.",
    boards: { about: "نبذة", work: "أعمالي", contact: "تواصل" },
    pageDetails: "تفاصيل الصفحة",
    skip: "تخطَّ إلى المحتوى",
    loading: "جارٍ التحميل",
    nav: { index: "الرئيسية", about: "نبذة", work: "أعمالي", contact: "تواصل" },
    sections: "الأقسام",
    home: "نور الفيتوري، العودة إلى الأعلى",
    openMenu: "فتح القائمة",
    langButton: "EN",
    langLabel: "Switch to English",
    role: "هندسة البرمجيات",
    place: "بنغازي، ليبيا",
    // The hero shows the name with tatweel (ـ), built from these pieces in this exact order.
    // Each piece keeps its tatweel so the letters stay joined while GSAP moves them one by one.
    first: "نــور",
    last: "الــفــيــتــوري",
    firstParts: ["نـ", "ـو", "ر"],
    lastParts: ["ا", "لـ", "ـفـ", "ـيـ", "ـتـ", "ـو", "ر", "ي"],
    fullName: "نور الفيتوري",
    pitchA: "أبني ",
    pitchStrong: "مواقع إلكترونية وبرامج أعمال",
    pitchB: " للشركات.",
    intro: "أنجزت موقعَي شركتي الدولية وتريكو هنا في بنغازي. وأكتب أيضاً الجانب الخلفي للأنظمة: ASP.NET Core وSQL Server للويب، وC#‎ لتطبيقات سطح المكتب.",
    emailCta: "راسلني عبر البريد الإلكتروني",
    emailSubject: "مشروع لشركتي",
    aboutLead: "درست هندسة البرمجيات في جامعة بنغازي، وأعمل الآن بشكل مستقل: أبني مواقع الشركات والبرامج التي تدير بها أعمالها.",
    facts: [
      { label: "التعليم", title: "بكالوريوس هندسة البرمجيات", detail: "جامعة بنغازي، 2022–2026، المعدل 3.5" },
      { label: "الإنجليزية", title: "مستوى متوسط", detail: "شهادة من معهد كامبريدج" },
    ],
    stackTitle: "الأدوات التي أعمل بها",
    filters: { all: "الكل", site: "مواقع", app: "تطبيقات" },
    live: "منشور",
    builtWith: "التقنيات المستخدمة",
    visit: "زيارة",
    contactLead: "أخبرني بما تحتاجه شركتك، وسأخبرك كيف سأبنيه.",
    whatsappCta: "راسلني على واتساب",
    whatsappText: "مرحباً نور، أود التحدث عن مشروع.",
    timeIn: "الوقت في بنغازي",
    languages: "اللغات",
    languagesValue: "العربية، الإنجليزية",
  },
};

function savedLang() {
  const q = new URLSearchParams(location.search).get("lang");
  if (q === "ar" || q === "en") return q;
  try { const l = localStorage.getItem("lang"); return l === "ar" || l === "en" ? l : null; } catch (e) { return null; }
}

const LangContext = createContext(null);

// Parts of the page can play an exit before the language changes (the hero name flips away).
// Each hook returns a promise, or nothing to skip; the switch waits for all of them.
const exitHooks = new Set();
export function onBeforeLangChange(fn) {
  exitHooks.add(fn);
  return () => exitHooks.delete(fn);
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => savedLang() || (document.documentElement.lang === "ar" ? "ar" : "en"));

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = STRINGS[lang].title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", STRINGS[lang].description);
    i18next.changeLanguage(lang); // keeps react-i18next components (ThemeToggle.tsx) in step
  }, [lang]);

  const switching = useRef(false);
  const toggle = useCallback(() => {
    if (switching.current) return;
    switching.current = true;
    const change = () => {
      setLang((l) => {
        const next = l === "ar" ? "en" : "ar";
        try { localStorage.setItem("lang", next); } catch (e) {}
        return next;
      });
      switching.current = false;
    };
    // Never let an exit animation block the switch for long
    const exits = Promise.all([...exitHooks].map((fn) => fn()));
    Promise.race([exits, new Promise((r) => setTimeout(r, 1500))]).finally(change);
  }, []);

  const value = useMemo(() => ({ lang, t: STRINGS[lang], toggle }), [lang, toggle]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
