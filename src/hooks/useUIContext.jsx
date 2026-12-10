import { createContext, useCallback, useContext } from "react";

/*
 * Shared UI state for components that do not get it through props: the theme, and
 * toggleTheme(rect), which switches it with the "sunset" reveal growing out of rect
 * (the clicked button's box). Without a rect, or with reduced motion, it switches at once.
 */
const UIContext = createContext(null);

let switching = false;
function sunsetSwitch(rect, theme, onToggle) {
  if (switching) return;
  if (!rect || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !Element.prototype.animate) { onToggle(); return; }
  switching = true;
  const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
  const R = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) + 12;
  const disc = document.createElement("div");
  disc.className = "sunset";
  disc.dataset.theme = theme === "dark" ? "light" : "dark"; // the disc wears the theme we are switching to
  Object.assign(disc.style, { left: `${cx - R}px`, top: `${cy - R}px`, width: `${R * 2}px`, height: `${R * 2}px` });
  document.body.appendChild(disc);
  disc.animate([{ transform: "scale(0)" }, { transform: "scale(1)" }], { duration: 560, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" })
    .finished.then(() => {
      document.documentElement.classList.add("theme-instant");
      onToggle();
      return disc.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }).finished;
    })
    .finally(() => { disc.remove(); document.documentElement.classList.remove("theme-instant"); switching = false; });
}

export function UIProvider({ theme, onToggleTheme, children }) {
  const toggleTheme = useCallback((rect) => sunsetSwitch(rect, theme, onToggleTheme), [theme, onToggleTheme]);
  return <UIContext.Provider value={{ theme, toggleTheme }}>{children}</UIContext.Provider>;
}

export const useUIContext = () => useContext(UIContext);
