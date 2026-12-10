import { STACK } from "../data.js";
import { Badge } from "@/components/ui/badge";
import DotText from "./DotText.jsx";
import { useLang } from "../i18n.jsx";

export default function About() {
  const { lang, t } = useLang();
  return (
    <section className="section section-block" id="about" aria-labelledby="about-title">
      <h2 className="label" id="about-title" data-reveal><span className="sr-only">{t.nav.about}</span><DotText word={t.boards.about} /></h2>
      <div className="grid items-start gap-[clamp(32px,6vw,96px)] lg:grid-cols-[1.1fr_1fr]">
        <p className="lead" data-reveal>{t.aboutLead}</p>

        <div>
          <dl className="divide-y border-y">
            {t.facts.map((f, i) => (
              <div key={i} data-reveal className="grid gap-1 py-5 sm:grid-cols-[120px_1fr] sm:gap-4">
                <dt className="pt-0.5 text-sm text-muted-foreground">{f.label}</dt>
                <dd>
                  <span className="block text-[1.05rem] font-medium">{f.title}</span>
                  <span className="mt-1 block text-[0.92rem] text-muted-foreground">{f.detail}</span>
                </dd>
              </div>
            ))}
          </dl>

          <h3 data-reveal className="mt-8 mb-3 text-sm text-muted-foreground">{t.stackTitle}</h3>
          <ul className="flex flex-wrap gap-2">
            {STACK.map((s) => (
              <li key={s} data-reveal>
                <Badge dir="ltr" variant="outline" className="h-7 rounded-md px-2.5 text-[0.85rem] font-normal">{s}</Badge>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
