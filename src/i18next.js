import i18next from "i18next";
import { initReactI18next } from "react-i18next";

/*
 * react-i18next, for components written against it (ThemeToggle.tsx).
 * The site's own text lives in i18n.jsx; LangProvider keeps this instance on the same language.
 */
i18next.use(initReactI18next).init({
  lng: document.documentElement.lang === "ar" ? "ar" : "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
  resources: {
    en: { translation: { theme: { switchToLight: "Switch to light mode", switchToDark: "Switch to dark mode" } } },
    ar: { translation: { theme: { switchToLight: "التبديل إلى الوضع الفاتح", switchToDark: "التبديل إلى الوضع الداكن" } } },
  },
});

export default i18next;
