import type { Metadata } from "next";
import { Geist, Geist_Mono, Nunito, Baloo_2 } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/lib/session";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin", "latin-ext"],
});

const baloo = Baloo_2({
  variable: "--font-baloo",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "RoboPathFinder",
  description: "Interaktivna igra za učenje osnova programiranja upravljanjem virtualnim robotom",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="hr"
      className={`${geistSans.variable} ${geistMono.variable} ${nunito.variable} ${baloo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* Bez prijave igrač je gost i ništa mu se ne sprema. */}
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
