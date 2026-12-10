import { useCallback, useEffect, useRef, useState } from "react";
import { Menu } from "lucide-react";
import { SECTIONS, WHATSAPP } from "../data.js";
import { useLang } from "../i18n.jsx";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

// Switches the whole page between English and Arabic; the button shows the language it switches to
function LangToggle() {
  const { lang, t, toggle } = useLang();
  return (
    <Button variant="ghost" size="icon-lg" className="size-11 rounded-[10px]" onClick={toggle}>
      {/* Name read out = the visible letters + the sr-only words, so the label is in the name (WCAG 2.5.3) */}
      <span lang={lang === "ar" ? "en" : "ar"} className={lang === "ar" ? "font-mono text-[0.8rem] font-medium" : "lang-ar-glyph text-[1.15rem] font-bold"}>{t.langButton}</span>
      <span lang={lang === "ar" ? "en" : "ar"} className="sr-only"> {t.langLabel}</span>
    </Button>
  );
}

// shadcn Navigation Menu with a sliding highlight that follows hover/focus, then returns to the active section
function Dock({ active }) {
  const { t } = useLang();
  const listRef = useRef(null);
  const links = useRef({});
  const [hl, setHl] = useState({ width: 0, x: 0, opacity: 0 });

  const moveTo = useCallback((id) => {
    const link = id && links.current[id];
    if (!link) { setHl((h) => ({ ...h, opacity: 0 })); return; }
    setHl({ width: link.offsetWidth, x: link.offsetLeft, opacity: 1 });
  }, []);

  useEffect(() => {
    if (!listRef.current?.matches(":hover")) moveTo(active);
  }, [active, moveTo]);

  // Fonts and resizes change link widths, so re-measure
  useEffect(() => {
    let timer;
    const remeasure = () => { clearTimeout(timer); timer = setTimeout(() => moveTo(active), 120); };
    window.addEventListener("resize", remeasure);
    document.fonts?.ready.then(() => moveTo(active));
    return () => { clearTimeout(timer); window.removeEventListener("resize", remeasure); };
  }, [active, moveTo]);

  // Labels change width when the language changes
  useEffect(() => { moveTo(active); }, [t, active, moveTo]);

  return (
    <NavigationMenu aria-label={t.sections} className="hidden sm:flex">
      <NavigationMenuList ref={listRef} className="relative" onPointerLeave={() => moveTo(active)}>
        <span
          className="dock-highlight"
          aria-hidden="true"
          style={{ width: hl.width, transform: `translate(${hl.x}px, -50%)`, opacity: hl.opacity }}
        />
        {SECTIONS.map(({ id }) => (
          <NavigationMenuItem key={id} className="static">
            <NavigationMenuLink
              href={`#${id}`}
              ref={(el) => { links.current[id] = el; }}
              active={active === id}
              onPointerEnter={() => moveTo(id)}
              onFocus={() => moveTo(id)}
              className={cn(
                "relative z-1 rounded-[10px] px-3 py-3 text-[0.92rem] font-medium text-muted-foreground",
                "hover:bg-transparent hover:text-foreground focus:bg-transparent",
                "data-active:bg-transparent data-active:text-foreground data-active:hover:bg-transparent data-active:focus:bg-transparent"
              )}
            >
              {t.nav[id]}
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
}

// Small screens: the sections move into a shadcn Sheet
function MobileMenu({ active }) {
  const { lang, t } = useLang();
  return (
    <Sheet>
      <SheetTrigger
        render={<Button variant="ghost" size="icon-lg" className="size-11 rounded-[10px] sm:hidden" aria-label={t.openMenu} />}
      >
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side={lang === "ar" ? "left" : "right"} className="bg-background">
        <SheetHeader className="pt-6">
          <SheetTitle dir="ltr" className="text-xl font-bold tracking-wide">NE<span className="text-brand">.</span></SheetTitle>
          <SheetDescription>{t.role} · <span className="whitespace-nowrap">{t.place}</span></SheetDescription>
        </SheetHeader>
        <nav aria-label={t.sections} className="flex flex-col gap-1 px-4">
          {SECTIONS.map(({ id }) => (
            <SheetClose
              key={id}
              nativeButton={false}
              render={<a href={`#${id}`} />}
              aria-current={active === id ? "location" : undefined}
              className={cn(
                "flex items-center justify-between rounded-lg px-3 py-3 text-lg hover:bg-muted",
                active === id ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {t.nav[id]}
              {active === id && <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />}
            </SheetClose>
          ))}
        </nav>
        <SheetFooter>
          <Button
            nativeButton={false}
            render={<a href={WHATSAPP} target="_blank" rel="noopener" />}
            className="h-11 rounded-full text-base"
          >
            {t.whatsappCta}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export default function Header({ active }) {
  const { t } = useLang();
  return (
    <header className="bar">
      <a dir="ltr" className="-mx-1.5 hidden min-h-11 items-center px-1.5 text-lg font-bold tracking-wider text-foreground min-[360px]:inline-flex" href="#index">
        NE<span className="text-brand">.</span><span className="sr-only"> {t.home}</span>
      </a>
      <span className="mx-1.5 hidden h-[22px] w-px bg-border min-[360px]:block" aria-hidden="true" />
      <Dock active={active} />
      <span className="mx-1.5 hidden h-[22px] w-px bg-border sm:block" aria-hidden="true" />
      <LangToggle />
      <ThemeToggle />
      <MobileMenu active={active} />
    </header>
  );
}
