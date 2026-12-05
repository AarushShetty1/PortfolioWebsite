import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Archivo, Inter, JetBrains_Mono } from "next/font/google";

import { site } from "@/content/site";
import { getSiteUrl, shareImage } from "@/lib/site-url";

import "./globals.css";

/** Archivo with its width axis: display type is set extended (wdth 125). */
const display = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: site.seo.title,
    template: `%s — ${site.name}`,
  },
  description: site.seo.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: getSiteUrl() }],
  creator: site.name,
  keywords: site.seo.keywords,
  openGraph: {
    type: "profile",
    firstName: site.firstName,
    lastName: site.lastName,
    siteName: site.name,
    title: site.seo.title,
    description: site.seo.shareDescription,
    url: "/",
    locale: "en_US",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: site.seo.title,
    description: site.seo.shareDescription,
    images: [shareImage],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#f1f0ea",
};

/**
 * Runs before first paint. Marks the page as JS-enabled (entrance animations
 * only hide content when this class is present) and picks the ocean's time of
 * day from the visitor's clock, so night visitors never see a flash of the day
 * palette. `?tod=dawn|day|dusk|night` previews a time of day. If the home page
 * runtime never starts, the `js` class comes off again so nothing stays hidden.
 */
const prePaint = `(function(){try{var d=document.documentElement,q=new URLSearchParams(location.search).get('tod'),h=new Date().getHours(),t=['dawn','day','dusk','night'].indexOf(q)>-1?q:h<5||h>=21?'night':h<8?'dawn':h<17?'day':'dusk';d.classList.add('js');d.setAttribute('data-tod',t);d.setAttribute('data-theme',t==='night'?'night':'day');if(location.pathname==='/')setTimeout(function(){if(!d.hasAttribute('data-run'))d.classList.remove('js')},8000)}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: prePaint }} />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
