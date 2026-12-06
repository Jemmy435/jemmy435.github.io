import localFont from "next/font/local";

/* All fonts are under the SIL Open Font License and ship with the site. */

/** Plus Jakarta Sans: headings and body. */
export const sans = localFont({
  src: "../fonts/PlusJakartaSans-Variable.woff2",
  variable: "--font-jakarta",
  weight: "200 800",
  display: "swap",
});

/** JetBrains Mono: metrics, status tags and the deploy log. */
export const mono = localFont({
  src: "../fonts/JetBrainsMono-Variable.woff2",
  variable: "--font-jetbrains",
  weight: "100 800",
  display: "swap",
});

/** Bodoni Moda: a Didone with an optical-size axis. Only for the name in the hero and the newspaper. */
export const display = localFont({
  src: "../fonts/BodoniModa-Variable.woff2",
  variable: "--font-display",
  weight: "400 900",
  display: "swap",
});

/** UnifrakturMaguntia: blackletter for the newspaper masthead only. */
export const masthead = localFont({
  src: "../fonts/UnifrakturMaguntia-Regular.woff2",
  variable: "--font-masthead",
  weight: "400",
  display: "swap",
  preload: false,
});

/** Old Standard TT: late-1800s book face for newspaper body text. */
export const newsprint = localFont({
  src: [
    { path: "../fonts/OldStandardTT-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/OldStandardTT-Italic.woff2", weight: "400", style: "italic" },
    { path: "../fonts/OldStandardTT-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-newsprint",
  display: "swap",
  preload: false,
});
