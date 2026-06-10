import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Documentary AI Studio",
  description: "Generate cinematic AI documentaries automatically",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className} style={{ background: "#020408" }}>
        <div className="scan-line" />
        {children}
      </body>
    </html>
  );
}
