import type { Metadata } from "next";
import { Instrument_Serif, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./admin.css";

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--admin-serif",
});

const sans = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--admin-sans",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--admin-mono",
});

export const metadata: Metadata = {
  title: "Control Room",
  description: "Local catalog and storefront administration.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${serif.variable} ${sans.variable} ${mono.variable} admin-root`}>
      {children}
    </div>
  );
}
