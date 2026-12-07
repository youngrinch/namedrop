import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Young_Serif } from "next/font/google";
import "./globals.css";

const nameFont = Young_Serif({ weight: "400", subsets: ["latin"], variable: "--font-name" });
const uiFont = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-ui" });

export const metadata: Metadata = {
  title: "Namedrop",
  description: "Rate baby names together. The picks get closer to your taste with every reaction.",
  appleWebApp: { capable: true, title: "Namedrop", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#d9d4f4",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="girl" className={`${nameFont.variable} ${uiFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}
