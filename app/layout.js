import "./globals.css";
import "leaflet/dist/leaflet.css";
import Providers from "@/components/Providers";
import Header, { TabBar } from "@/components/Header";
import SWRegister from "@/components/SWRegister";
import Footer from "@/components/Footer";
import Feedback from "@/components/Feedback";
import { cookies, headers } from "next/headers";
import { pickLang, htmlLang } from "@/lib/i18n";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Surfloop · Material de surf em segunda mão", template: "%s · Surfloop" },
  description: "Compra e vende pranchas, fatos, quilhas e material de surf, bodyboard, SUP, foil, kite e windsurf perto de ti. Sem comissões, direto ao dono.",
  applicationName: "Surfloop",
  appleWebApp: { capable: true, title: "Surfloop", statusBarStyle: "black-translucent" },
  openGraph: { siteName: "Surfloop", locale: "pt_PT", type: "website" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" }
};
export const viewport = { themeColor: "#04111B", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function RootLayout({ children }){
  // Sem escolha guardada: a língua do browser (PT, EN, ES ou FR); para as outras, inglês.
  const lang = pickLang((await cookies()).get("lang")?.value, (await headers()).get("accept-language"));
  return (
    <html lang={htmlLang(lang)}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Providers initialLang={lang}>
          <Header />
          {children}
          <Footer />
          <TabBar />
          <Feedback />
        </Providers>
        <SWRegister />
      </body>
    </html>
  );
}
