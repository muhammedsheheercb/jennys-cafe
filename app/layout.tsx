import type { Metadata, Viewport } from "next";
import { Fraunces, Instrument_Sans } from "next/font/google";
import { ViewTransitions } from "next-view-transitions";
import type { ReactNode } from "react";
import { Dock } from "@/components/layout/dock";
import { Footer } from "@/components/layout/footer";
import { MotionProvider } from "@/components/layout/motion-provider";
import { Nav } from "@/components/layout/nav";
import { PageTransition } from "@/components/layout/page-transition";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { restaurant } from "@/lib/restaurant";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT", "WONK"],
  variable: "--font-fraunces",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

const description =
  "A restaurant, café and bar on Stanley Square in Sale: all-day breakfast and brunch, burgers, proper coffee, wine and Saturday dinners. See the menu or book.";

export const metadata: Metadata = {
  title: "Jenny's Café & Bar | Restaurant & café in Sale",
  description,
  applicationName: "Jenny's Café & Bar",
  authors: [{ name: "Jenny's Café & Bar" }],
  keywords: [
    "Jenny's Café & Bar",
    "Jenny's Café & Bar Sale",
    "restaurant in Sale",
    "Café in Sale",
    "British in Sale",
    "Breakfast in Sale",
    "Brunch in Sale",
    "Coffee in Sale",
    "Café",
    "British",
    "Breakfast",
    "Brunch",
    "Coffee",
    "Jenny's Café & Bar menu",
    "book a table",
  ],
  creator: "Jenny's Café & Bar",
  publisher: "Jenny's Café & Bar",
  category: "Food & Dining",
  formatDetection: { telephone: true },
  appleWebApp: {
    capable: true,
    title: "Jenny's Café & Bar",
    statusBarStyle: "default",
  },
  openGraph: {
    title: "Jenny's Café & Bar | Restaurant & café in Sale",
    description,
    siteName: "Jenny's Café & Bar",
    locale: "en_GB",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#04060f",
  colorScheme: "dark",
};

/** Without JS, show everything that would otherwise animate in. */
const noscriptCss =
  "[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important}[data-lights] .globe::before{opacity:1!important}.footer-halo{opacity:.4!important}.hero-room,.hero-pool{opacity:1!important}";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <ViewTransitions>
      <html
        lang="en-GB"
        className={`${fraunces.variable} ${instrumentSans.variable} antialiased`}
      >
        <head>
          <noscript>
            {/* biome-ignore lint/security/noDangerouslySetInnerHtml: static CSS string */}
            <style dangerouslySetInnerHTML={{ __html: noscriptCss }} />
          </noscript>
        </head>
        <body>
          <MotionProvider>
            <PageTransition>
              <SmoothScroll>
                <Nav restaurant={restaurant} />
                {children}
                <Footer restaurant={restaurant} />
                <Dock restaurant={restaurant} />
              </SmoothScroll>
            </PageTransition>
          </MotionProvider>
          <div className="grain" aria-hidden />
        </body>
      </html>
    </ViewTransitions>
  );
}
