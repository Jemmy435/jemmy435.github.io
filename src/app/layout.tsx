import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { display, hero, masthead, mono, newsprint, sans } from "./fonts";
import { ThemeScript } from "@/components/ThemeScript";
import { site } from "@/content/site";
import "./globals.css";

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
  openGraph: { title: site.title, description: site.description, type: "website" },
};

/* Browser chrome matches the top of the hero sky; setTheme updates it on a switch */
export const viewport: Viewport = { themeColor: "#060d29" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${sans.variable} ${mono.variable} ${display.variable} ${hero.variable} ${masthead.variable} ${newsprint.variable}`}
    >
      <head>
        <ThemeScript />
      </head>
      <body>{children}</body>
    </html>
  );
}
