import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CursorGlow from "@/components/CursorGlow";

export const metadata: Metadata = {
  title: { default: "Vanguard Esports — More Than A Team", template: "%s | Vanguard Esports" },
  description: "Vanguard Esports — competitive Counter-Strike organization. More Than A Team.",
  metadataBase: new URL("https://vanguard-esports.ru")
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body><CursorGlow /><Header /><main>{children}</main><Footer /></body></html>;
}
