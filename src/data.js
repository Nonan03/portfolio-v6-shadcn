export const SECTIONS = [
  { id: "index", label: "Index" },
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "contact", label: "Contact" },
];

export const WHATSAPP = "https://wa.me/218928242311";
export const EMAIL = "nouranas852@gmail.com";

export const STACK = [
  "C#", "Java", "JavaScript", "HTML & CSS",
  "ASP.NET Core MVC", "SQL Server", "MySQL", "Windows Forms",
];

// kind: "site" = live company website, "app" = software project
// board: what the Work dot-matrix board spells while the card is hovered (Latin letters A-E, I, K, N-P, R-U, W; any Arabic)
export const WORK = [
  { kind: "site", date: "10.2026", title: "IECO", board: "IECO", desc: "Company website presenting their services and past projects", href: "https://ieco.com.ly", stack: ["HTML", "CSS", "JavaScript"],
    ar: { title: "الدولية", board: "الدولية", desc: "موقع للشركة يعرض خدماتها ومشاريعها السابقة" } },
  { kind: "site", date: "07.2026", title: "Treco", board: "TRECO", desc: "Company website, hand-built in HTML, CSS and JavaScript", href: "https://www.treco-libya.com", stack: ["HTML", "CSS", "JavaScript"],
    ar: { title: "تريكو", board: "تريكو", desc: "موقع للشركة، مبني يدوياً بـ HTML وCSS وJavaScript" } },
  { kind: "app", date: "—", title: "Web application", board: "WEB APP", desc: "Web app with an ASP.NET Core MVC back-end on SQL Server", tag: "Project", stack: ["ASP.NET Core MVC", "SQL Server"],
    ar: { title: "تطبيق ويب", desc: "تطبيق ويب بواجهة خلفية ASP.NET Core MVC على SQL Server", tag: "مشروع", board: "تطبيق ويب" } },
  { kind: "app", date: "—", title: "Desktop application", board: "DESKTOP", desc: "Windows Forms app in C#, storing its data in MySQL", tag: "Capstone", stack: ["C#", "Windows Forms", "MySQL"],
    ar: { title: "تطبيق سطح مكتب", desc: "تطبيق Windows Forms بلغة C#‎، يحفظ بياناته في MySQL", tag: "مشروع التخرج", board: "سطح المكتب" } },
];
