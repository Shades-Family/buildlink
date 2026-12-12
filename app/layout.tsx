import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BuildLink Solutions Limited | Connecting Ideas to Execution",
  description:
    "Engineering, business consultancy and contracting services in Jamaica. BuildLink helps turn plans into measurable outcomes.",
  openGraph: {
    title: "BuildLink Solutions Limited",
    description: "Engineering, consultancy and contracting in Jamaica.",
    type: "website",
    locale: "en_JM",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}