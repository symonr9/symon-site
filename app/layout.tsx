import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";

const display = localFont({
  src: "../node_modules/@fontsource-variable/eb-garamond/files/eb-garamond-latin-wght-normal.woff2",
  variable: "--type-display",
  display: "swap",
  weight: "400 800",
});

const interfaceFont = localFont({
  src: "../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  variable: "--type-interface",
  display: "swap",
  weight: "100 1000",
});

export const metadata: Metadata = {
  title: { default: "Symon Ramos", template: "%s · Symon Ramos" },
  description: "Selected work, writing, and software engineering experience from Symon Ramos.",
  // The loopback Lighthouse build exercises release indexing; normal previews stay private.
  robots: {
    index: process.env.PORTFOLIO_TEST_BUILD === "1" && process.env.PORTFOLIO_LIGHTHOUSE === "1",
    follow: true,
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${interfaceFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}
