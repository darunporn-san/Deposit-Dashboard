"use client";

import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Bank } from "@/types/finance";
import { defaultBanks } from "@/lib/defaultBanks";
import { BankSettingsPanel } from "@/components/BankSettingsPanel";
import { useTranslation } from "@/components/LanguageProvider";
import { Building2 } from "lucide-react";

export default function BanksPage() {
  const [banks, setBanks] = useLocalStorage<Bank[]>("banks", defaultBanks);
  const { t } = useTranslation();

  const handleAddBank = (bank: Omit<Bank, "id">) => {
    const newBank: Bank = {
      ...bank,
      id: `bank-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    setBanks([...banks, newBank]);
  };

  const handleUpdateBank = (id: string, bankData: Omit<Bank, "id">) => {
    setBanks(banks.map((b) => (b.id === id ? { ...bankData, id } : b)));
  };

  const handleDeleteBank = (id: string) => {
    setBanks(banks.filter((b) => b.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <header className="mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-700 p-3 rounded-2xl shadow-lg">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{t("manageBanks")}</h1>
              <p className="text-gray-600 mt-1">{t("addNewBank")}</p>
            </div>
          </div>
        </header>

        <div className="grid gap-6 md:grid-cols-1">
          <div>
            <BankSettingsPanel banks={banks} onAddBank={handleAddBank} onUpdateBank={handleUpdateBank} onDeleteBank={handleDeleteBank} />
          </div>
        </div>
      </div>
    </div>
  );
}
