"use client";

import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Bank } from "@/types/finance";
import { defaultBanks } from "@/lib/defaultBanks";
import { AllocationCalculator } from "@/components/AllocationCalculator";
import { Building2 } from "lucide-react";
import { useTranslation } from "@/components/LanguageProvider";

export default function AllocationPage() {
  const [banks] = useLocalStorage<Bank[]>("banks", defaultBanks);
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <header className="mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-700 p-3 rounded-2xl shadow-lg">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{t("allocation")}</h1>
              <p className="text-gray-600 mt-1">{t("selectBanksHelper")}</p>
            </div>
          </div>
        </header>

        <div className="grid gap-6 md:grid-cols-1">
          <div>
            <AllocationCalculator banks={banks} />
          </div>
            <div className="mt-4 text-sm text-gray-600">
            {t("manageBanks")} from the <a href="/banks" className="text-emerald-700 font-semibold">{t("manageBanks")}</a> page.
          </div>
        </div>
      </div>
    </div>
  );
}
