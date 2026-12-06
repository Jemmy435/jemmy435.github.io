import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { display, masthead, mono, newsprint, sans } from "./fonts";
import { ThemeScript } from "@/components/ThemeScript";
import { site } from "@/content/site";
import "./globals.css";

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
  openGraph: { title: site.title, description: site.description, type: "website" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef3f5" },
    { media: "(prefers-color-scheme: dark)", color: "#090c1f" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${sans.variable} ${mono.variable} ${display.variable} ${masthead.variable} ${newsprint.variable}`}
    >
      <head>
        <ThemeScript />
      </head>
      <body>{children}</body>
    </html>
  );
}
