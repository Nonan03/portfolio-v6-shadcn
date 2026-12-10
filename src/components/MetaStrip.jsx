import { useEffect, useState } from "react";
import { useLang } from "../i18n.jsx";

const benghaziTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Tripoli",
  hour: "2-digit",
  minute: "2-digit",
});

// Only things a client can use: when it is for me right now, and how to reach me
export default function MetaStrip() {
  const { t } = useLang();
  const [time, setTime] = useState(() => benghaziTime.format(new Date()));

  useEffect(() => {
    const id = setInterval(() => setTime(benghaziTime.format(new Date())), 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <footer className="meta" aria-label={t.pageDetails}>
      <div><span className="meta-k">{t.timeIn}</span><span className="meta-v">{time}</span></div>
      <div><span className="meta-k">{t.languages}</span><span className="meta-v">{t.languagesValue}</span></div>
      <div><span className="meta-k">© 2026</span><span className="meta-v">{t.fullName}</span></div>
    </footer>
  );
}
