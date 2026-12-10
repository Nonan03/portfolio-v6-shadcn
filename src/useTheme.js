import { useCallback, useEffect, useLayoutEffect, useState } from "react";

function savedTheme() {
  try { return localStorage.getItem("theme"); } catch (e) { return null; }
}

// The inline script in index.html has already set data-theme before first paint
export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "dark");

  // Layout effect so the attribute is set before DotField re-reads the CSS colors
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Follow the device setting live, unless the visitor picked a theme themselves
  useEffect(() => {
    const systemLight = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = (e) => { if (!savedTheme()) setTheme(e.matches ? "light" : "dark"); };
    systemLight.addEventListener("change", onChange);
    return () => systemLight.removeEventListener("change", onChange);
  }, []);

  const toggle = useCallback(() => {
    setTheme((t) => {
      const next = t === "dark" ? "light" : "dark";
      try { localStorage.setItem("theme", next); } catch (e) {}
      return next;
    });
  }, []);

  return [theme, toggle];
}
