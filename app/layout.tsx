import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cold Calling Workbench",
  description: "A lightweight CSV-first cold calling app."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
