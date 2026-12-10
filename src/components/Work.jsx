import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import DotText from "./DotText.jsx";
import { WORK } from "../data.js";
import { useLang } from "../i18n.jsx";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const FILTERS = ["all", "site", "app"];

function WorkCard({ title, desc, date, href, tag, stack, onShow, onHide }) {
  const { t } = useLang();
  return (
    <Card
      onPointerEnter={onShow}
      onPointerLeave={onHide}
      onFocus={onShow}
      onBlur={onHide}
      className="group/work h-full bg-card transition-[box-shadow,transform] duration-300 [--card-spacing:--spacing(5)] hover:-translate-y-0.5 hover:ring-brand/40"
    >
      <CardHeader>
        <CardDescription className="font-mono text-[0.75rem] tabular-nums">{date}</CardDescription>
        <CardTitle className="text-[1.35rem]">{title}</CardTitle>
        <CardAction>
          <Badge variant={href ? "default" : "outline"} className="rounded-md font-mono text-[0.75rem] tracking-wider uppercase">
            {href ? t.live : tag}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        <p className="text-[0.95rem] text-muted-foreground">{desc}</p>
        <ul className="mt-auto flex flex-wrap gap-1.5" aria-label={t.builtWith}>
          {stack.map((s) => (
            <li key={s}>
              <Badge dir="ltr" variant="secondary" className="rounded-md font-mono font-normal">{s}</Badge>
            </li>
          ))}
        </ul>
      </CardContent>
      {href && (
        <CardFooter className="bg-transparent">
          <Button
            variant="ghost"
            nativeButton={false}
            render={<a href={href} target="_blank" rel="noopener" />}
            className="-ms-2 text-muted-foreground hover:text-brand max-sm:h-11"
          >
            {t.visit} {new URL(href).hostname.replace(/^www\./, "")}
            <ArrowUpRight className="transition-transform duration-300 group-hover/work:translate-x-0.5 group-hover/work:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover/work:-translate-x-0.5" />
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}

export default function Work() {
  const { lang, t } = useLang();
  const [hovered, setHovered] = useState(null); // the card whose word the board spells, or null for the heading
  const board = hovered ? (lang === "ar" && hovered.ar?.board) || hovered.board : t.boards.work;
  return (
    <section className="section section-block" id="work" aria-labelledby="work-title">
      <h2 className="label" id="work-title" data-reveal><span className="sr-only">{t.nav.work}</span><DotText word={board} /></h2>
      <Tabs defaultValue="all" className="gap-6">
        <TabsList data-reveal className="h-10! max-w-full rounded-xl border bg-card p-1 backdrop-blur-md max-sm:h-auto!">
          {FILTERS.map((f) => (
            <TabsTrigger key={f} value={f} className="rounded-lg px-4 data-active:text-foreground data-active:[&>span]:text-brand max-sm:min-h-11 max-sm:px-2">
              {t.filters[f]}
              <span className="font-mono text-[0.75rem] text-muted-foreground">
                {f === "all" ? WORK.length : WORK.filter((w) => w.kind === f).length}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
        {FILTERS.map((f) => (
          <TabsContent key={f} value={f} className="rounded-xl focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-brand">
            <ul className="grid gap-4 md:grid-cols-2">
              {WORK.filter((w) => f === "all" || w.kind === f).map((w) => (
                <li key={w.title} data-reveal={f === "all" ? "" : undefined} className="animate-in fade-in-0 slide-in-from-bottom-2 duration-300">
                  <WorkCard {...w} {...(lang === "ar" ? w.ar : null)} onShow={() => setHovered(w)} onHide={() => setHovered(null)} />
                </li>
              ))}
            </ul>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}
