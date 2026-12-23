import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { GlobalProviders } from "../providers/global";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
});
const bricolage = localFont({
  src: "./fonts/Bricolage.woff2",
  weight: "200 800",
  variable: "--font-bricolage",
});
const caveat = localFont({
  src: "./fonts/Caveat.woff2",
  weight: "400 700",
  variable: "--font-caveat",
});

export const metadata: Metadata = {
  title: "ChaiForms · Form builder and response analytics",
  description:
    "Build a form, share a link, and track responses in one place. Collect feedback, registrations, and more with ChaiForms.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} ${caveat.variable}`}
      >
        <GlobalProviders>{children}</GlobalProviders>
      </body>
    </html>
  );
}
