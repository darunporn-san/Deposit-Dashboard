"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/components/LanguageProvider";

export default function Header() {
  const pathname = usePathname();
  const { t, locale, setLocale } = useTranslation();

  const linkClass = (path: string) =>
    pathname === path
      ? "text-sm font-semibold text-gray-900"
      : "text-sm text-gray-700 hover:text-emerald-700";

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-lg font-semibold text-gray-900">{t("depositDashboard")}</Link>
        <nav className="flex items-center gap-4">
          <Link href="/" className={linkClass("/")}>{t("home")}</Link>
          <Link href="/allocation" className={linkClass("/allocation")}>{t("allocation")}</Link>
          <Link href="/banks" className={linkClass("/banks")}>{t("manageBanks")}</Link>
          <div className="ml-4 flex items-center gap-2">
            <button
              className={`text-sm ${locale === "th" ? "font-semibold" : "text-gray-700"}`}
              onClick={() => setLocale("th")}
            >
              TH
            </button>
            <button
              className={`text-sm ${locale === "en" ? "font-semibold" : "text-gray-700"}`}
              onClick={() => setLocale("en")}
            >
              EN
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
