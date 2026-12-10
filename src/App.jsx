import { useEffect, useState } from "react";
import { useTheme } from "./useTheme.js";
import { useScrollReveal } from "./useScrollReveal.js";
import { useLang } from "./i18n.jsx";
import DotField from "./components/DotField.jsx";
import Preloader from "./components/Preloader.jsx";
import Header from "./components/Header.jsx";
import { UIProvider } from "./hooks/useUIContext.jsx";
import Hero from "./components/Hero.jsx";
import About from "./components/About.jsx";
import Work from "./components/Work.jsx";
import Contact from "./components/Contact.jsx";
import MetaStrip from "./components/MetaStrip.jsx";

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const [active, setActive] = useState("index");
  useScrollReveal();
  const { t } = useLang();

  // Tab moves focus with an instant scroll, so the focused item is never off screen or under the bar
  // while a smooth scroll travels (WCAG 2.4.11). Pointer use brings the smooth glide back.
  useEffect(() => {
    const root = document.documentElement;
    const onKey = (e) => { if (e.key === "Tab") root.classList.add("keyboard-nav"); };
    const onPointer = () => root.classList.remove("keyboard-nav");
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onPointer, true);
    return () => { document.removeEventListener("keydown", onKey, true); document.removeEventListener("pointerdown", onPointer, true); };
  }, []);

  // A section counts as active when it crosses the middle of the screen
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    document.querySelectorAll("main > section").forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Preloader />
      <a className="skip" href="#main">{t.skip}</a>
      <DotField theme={theme} />
      <UIProvider theme={theme} onToggleTheme={toggleTheme}>
        <Header active={active} />
      </UIProvider>
      <main id="main" className="relative z-1 flex-1">
        <Hero />
        <About />
        <Work />
        <Contact />
      </main>
      <MetaStrip />
    </>
  );
}
