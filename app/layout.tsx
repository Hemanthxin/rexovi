import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./previews.css";

/* Fonts are self-hosted (SIL OFL, see app/fonts/OFL.txt). next/font/google kept
   failing Vercel's Turbopack build, and this way no build depends on a fetch. */
const display = localFont({
  src: "./fonts/bricolage-grotesque.woff2",
  variable: "--font-display",
  weight: "200 800",
  display: "swap",
});

const sans = localFont({
  src: "./fonts/inter.woff2",
  variable: "--font-sans",
  weight: "100 900",
  display: "swap",
});

/* Extended Latin and currency signs (₹); only downloaded where one is used. */
const sansExt = localFont({
  src: "./fonts/inter-ext.woff2",
  variable: "--font-sans-ext",
  weight: "100 900",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-0130, U+0132-0151, U+0154-024F, U+20A0-20AB, U+20AD-20BF" }],
});

const mono = localFont({
  src: "./fonts/jetbrains-mono.woff2",
  variable: "--font-mono",
  weight: "100 800",
  display: "swap",
});

const instrumentSerif = localFont({
  src: "./fonts/instrument-serif-italic.woff2",
  variable: "--font-serif",
  weight: "400",
  style: "italic",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const SITE = "https://rexovi.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Rexovi Technologies — We build digital products people remember",
    template: "%s · Rexovi Technologies",
  },
  description:
    "Rexovi Technologies creates websites, mobile applications and digital products that turn ambitious ideas into powerful experiences. Makers of Saafera and premium website templates.",
  keywords: [
    "Rexovi Technologies",
    "digital product company",
    "website development",
    "web application development",
    "mobile app development",
    "UI UX design",
    "website templates",
    "Saafera",
  ],
  authors: [{ name: "Rexovi Technologies" }],
  creator: "Rexovi Technologies",
  applicationName: "Rexovi Technologies",
  openGraph: {
    type: "website",
    siteName: "Rexovi Technologies",
    url: SITE,
    title: "Rexovi Technologies — We build digital products people remember",
    description:
      "Websites, web applications, mobile apps, UI/UX and digital products. Makers of Saafera and premium website templates.",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rexovi Technologies",
    description:
      "We build websites, applications and digital products. Makers of Saafera and premium website templates.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  alternates: { canonical: "/" },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F5F0" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0C0E" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${sans.variable} ${sansExt.variable} ${mono.variable} ${instrumentSerif.variable}`}>
      <body>
        {/* Runs before first paint: scroll-reveal styles are scoped to `.js`, so
            without JavaScript every section renders fully visible. Also flags
            whether the document is inside an iframe. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "var d=document.documentElement;d.classList.add('js');" +
              "try{if(localStorage.getItem('rx-theme')==='dark')d.dataset.theme='dark'}catch(e){}" +
              // Card thumbnails embed template previews; the demo bar is chrome
              // a thumbnail should not show.
              "try{if(window.self!==window.top)d.classList.add('framed')}catch(e){d.classList.add('framed')}",
          }}
        />
        {children}
      </body>
    </html>
  );
}
