import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Phone, Mail, MapPin } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { pathFor, CATEGORY_LANDINGS } from "@/lib/routes";

export default function Footer() {
  const { lang, t } = useLang();

  const shopLinks = CATEGORY_LANDINGS;
  const infoLinks = [
    { label: t("nav.delivery"), key: "delivery" },
    { label: t("nav.guides"), key: "guides" },
    { label: t("nav.about"), key: "about" },
    { label: t("nav.faq"), key: "faq" },
    { label: t("nav.contact"), key: "contact" },
    { label: t("nav.quoteCta"), key: "quote" },
  ];
  const copyrightLinks = [
    { label: lang === "de" ? "Impressum" : "Dane prawne", key: "imprint" },
    { label: lang === "de" ? "AGB" : "Regulamin", key: "terms" },
    { label: lang === "de" ? "Rückgabe und Rückerstattung" : "Zwroty i zwroty płatności", key: "returns" },
    { label: lang === "de" ? "Datenschutz" : "Prywatność", key: "privacy" },
    { label: lang === "de" ? "Cookie-Richtlinie" : "Polityka cookies", key: "cookies" },
  ];

  const landingLabel = (c) => {
    const labels = {
      size10: lang === "de" ? "10 Fuß Container" : "Kontenery 10 stóp",
      size20: lang === "de" ? "20 Fuß Container" : "Kontenery 20 stóp",
      size40: lang === "de" ? "40 Fuß Container" : "Kontenery 40 stóp",
      highCube: lang === "de" ? "High Cube Container" : "Kontenery High Cube",
      standard: lang === "de" ? "Standard-Container" : "Kontenery Standard",
      openSide: lang === "de" ? "Open Side Container" : "Kontenery Open Side",
      used: lang === "de" ? "Gebrauchte Container" : "Kontenery używane",
      new: lang === "de" ? "Neue Container" : "Nowe kontenery",
    };
    return labels[c.key] || c.key;
  };

  return (
    <footer className="bg-[#1A1C1E] text-white mt-20">
      <div className="h-px bg-[#F5A623]" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-16">
          <div>
            <div className="mb-4">
              <div className="relative h-16 w-56 max-w-full">
                <Image
                  src="/images/olborg-logo-footer.png"
                  alt="Olborg Logistics"
                  fill
                  sizes="224px"
                  className="object-contain object-left"
                />
              </div>
            </div>
            <address className="not-italic text-sm text-white/70 space-y-2.5">
              <p className="font-semibold tracking-[0.08em] text-white">OLBORG LOGISTICS</p>
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#F5A623]" />
                <span>{lang === "de" ? "Kontaktadresse" : "Adres kontaktowy"}:<br />
                  Jana III Sobieskiego 9/23<br />
                  99-200 Poddębice, {lang === "de" ? "Polen" : "Polska"}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0 text-[#F5A623]" />
                <a href="tel:+48505611446" className="hover:text-white">+48 505 611 446</a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0 text-[#F5A623]" />
                <a href="mailto:info@olborglogistics.com" className="hover:text-white">info@olborglogistics.com</a>
              </p>
            </address>
          </div>

          <div>
            <h3 className="font-mono text-xs tracking-[0.2em] text-white/50 uppercase mb-4">{t("footer.shopTitle")}</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href={pathFor("shop", lang)} className="text-white/80 hover:text-[#F5A623]">{t("nav.allContainers")}</Link>
              </li>
              {shopLinks.map((c) => (
                <li key={c.key}>
                  <Link href={c[lang]} className="text-white/80 hover:text-[#F5A623]">{landingLabel(c)}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs tracking-[0.2em] text-white/50 uppercase mb-4">{t("footer.infoTitle")}</h3>
            <ul className="space-y-2.5 text-sm">
              {infoLinks.map((l) => (
                <li key={l.key}>
                  <Link href={pathFor(l.key, lang)} className="text-white/80 hover:text-[#F5A623]">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-white/50">
          <span>© {new Date().getFullYear()} Olborg Logistics. {t("footer.rights")}</span>
          <nav className="flex flex-wrap gap-x-4 gap-y-2" aria-label={lang === "de" ? "Rechtliche Hinweise" : "Informacje prawne"}>
            {copyrightLinks.map((link) => (
              <Link key={link.key} href={pathFor(link.key, lang)} className="hover:text-[#F5A623] transition-colors">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
