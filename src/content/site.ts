import type { SiteConfig } from "@/types/content";

export const site: SiteConfig = {
  title: "Jemmy, DevOps engineer",
  description:
    "DevOps engineer with a security background: AWS, CI/CD, Microsoft 365 automation and ISO 27001 controls.",
  showTodos: false,
  nav: [
    { id: "work", label: "Work" },
    { id: "security", label: "Security" },
    { id: "experience", label: "Experience" },
    { id: "certifications", label: "Certifications" },
    { id: "skills", label: "Skills" },
    { id: "contact", label: "Contact" },
  ],
  themes: {
    light: { name: "Pneuma", meaning: "Greek for breath, the day theme", mode: "light" },
    dark: { name: "Ousia", meaning: "Greek for substance, the night theme", mode: "dark" },
  },
  footerNote: "Built with Next.js and TypeScript, deployed to GitHub Pages.",
  fanNote:
    "The Hydro emblem in the site's mark is from Genshin Impact by HoYoverse; the hero artwork and the Ousia and Pneuma theme motif are fan-made, inspired by the game. This is a personal, non-commercial site and is not affiliated with or endorsed by HoYoverse.",
  sourceHref: "https://github.com/Jemmy435/jemmy435.github.io",
};
