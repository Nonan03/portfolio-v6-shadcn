import { ArrowRight } from "lucide-react";
import { WHATSAPP } from "../data.js";
import { Button } from "@/components/ui/button";
import DotText from "./DotText.jsx";
import { useLang } from "../i18n.jsx";

export default function Contact() {
  const { lang, t } = useLang();
  const message = encodeURIComponent(t.whatsappText);
  return (
    <section className="section section-block pb-24!" id="contact" aria-labelledby="contact-title">
      <h2 className="label" id="contact-title" data-reveal><span className="sr-only">{t.nav.contact}</span><DotText word={t.boards.contact} /></h2>
      <p className="lead" data-reveal>{t.contactLead}</p>

      <Button
        data-reveal
        nativeButton={false}
        render={<a href={`${WHATSAPP}?text=${message}`} target="_blank" rel="noopener" />}
        className="mt-10 h-auto max-w-full whitespace-normal text-center max-sm:px-5 gap-3 rounded-full px-7 py-4 text-[1.05rem] hover:bg-primary/85 [&_svg]:transition-transform hover:[&_svg]:translate-x-1 rtl:hover:[&_svg]:-translate-x-1"
      >
        {t.whatsappCta}
        <ArrowRight className="size-[18px] rtl:-scale-x-100" />
      </Button>
    </section>
  );
}
