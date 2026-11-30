import "./globals.css";
import { Poppins } from "next/font/google";
import { headers } from "next/headers";
import Providers from "./providers";
import { publicIndexingEnabled, siteOrigin } from "@/lib/siteUrl";

const poppins = Poppins({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-poppins",
});

export const metadata = {
  metadataBase: new URL(siteOrigin || "http://localhost:3001"),
  verification: {
    google: "9o4tIzR9a7JfLJj4-ALjWaXCVINi8FVPY-hBR96-Weo",
  },
  robots: publicIndexingEnabled ? { index: true, follow: true } : { index: false, follow: false },
  title: {
    default: "Olborg Logistics — kontenery morskie",
    template: "%s | Olborg Logistics",
  },
  description:
    "Nowe i używane kontenery morskie z dostawą w Polsce i Niemczech.",
};

export default async function RootLayout({ children }) {
  const lang = (await headers()).get("x-olborg-locale") === "de-DE" ? "de-DE" : "pl-PL";
  return (
    <html
      lang={lang}
      className={poppins.variable}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
