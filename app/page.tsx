"use client";

import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Bank, Deposit } from "@/types/finance";
import { defaultBanks } from "@/lib/defaultBanks";
import { SummaryCards } from "@/components/SummaryCards";
import { DepositCard } from "@/components/DepositCard";
import { AddDepositModal } from "@/components/AddDepositModal";
import { BankSettingsPanel } from "@/components/BankSettingsPanel";
import {
  calculateFlatInterest,
  calculateCompoundInterest,
  calculateTieredInterest,
  getYearsSince,
} from "@/lib/finance";
import { Building2, PiggyBank } from "lucide-react";
import { useTranslation } from "@/components/LanguageProvider";

export default function Home() {
  const [banks, setBanks] = useLocalStorage<Bank[]>("banks", defaultBanks);
  const [deposits, setDeposits] = useLocalStorage<Deposit[]>("deposits", []);

  const handleAddDeposit = (deposit: Omit<Deposit, "id">) => {
    const newDeposit: Deposit = {
      ...deposit,
      id: `deposit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    setDeposits([...deposits, newDeposit]);
  };

  const handleDeleteDeposit = (id: string) => {
    setDeposits(deposits.filter((d) => d.id !== id));
  };

  const handleUpdateDeposit = (updated: Deposit) => {
    setDeposits(deposits.map((d) => (d.id === updated.id ? updated : d)));
  };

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
    setDeposits(deposits.filter((d) => d.bankId !== id));
  };

  const calculateTotals = () => {
    let totalPrincipal = 0;
    let totalInterest = 0;

    deposits.forEach((deposit) => {
      const bank = banks.find((b) => b.id === deposit.bankId);
      if (!bank) return;

      totalPrincipal += deposit.principal;

      // Use annualized interest (1-year projection) instead of earned-to-date
      if (bank.rateType === "tiered" && bank.tiers) {
        const result = calculateTieredInterest(deposit.principal, bank.tiers);
        totalInterest += result.totalInterest;
      } else if (bank.rateType === "flat" && bank.flatRate !== undefined) {
        if (deposit.interestType === "simple") {
          totalInterest += calculateFlatInterest(deposit.principal, bank.flatRate, 1);
        } else if (deposit.interestType === "compound" && deposit.compoundFrequency) {
          totalInterest += calculateCompoundInterest(
            deposit.principal,
            bank.flatRate,
            1,
            deposit.compoundFrequency
          );
        }
      }
    });

    return {
      totalPrincipal,
      totalInterest,
      totalBalance: totalPrincipal + totalInterest,
    };
  };

  const { totalPrincipal, totalInterest, totalBalance } = calculateTotals();
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <header className="mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-700 p-3 rounded-2xl shadow-lg">
                <PiggyBank className="h-8 w-8 text-white" />
              </div>
                <div>
                <h1 className="text-4xl font-bold text-gray-900">{t("depositDashboard")}</h1>
                <p className="text-gray-600 mt-1">{t("dashboardDescription")}</p>
              </div>
            </div>
  
          </div>
        </header>

        <div className="space-y-8">
          <SummaryCards
            totalPrincipal={totalPrincipal}
            totalInterest={totalInterest}
            totalBalance={totalBalance}
          />

          {/* Allocation Calculator moved to a separate Allocation page */}

          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Building2 className="h-6 w-6 text-emerald-700" />
              Your Deposits
            </h2>
            {deposits.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-md p-12 text-center border-2 border-dashed border-gray-200">
                <PiggyBank className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No deposits yet</h3>
                  <p className="text-gray-500 mb-6">
                    Start tracking your savings by adding your first deposit
                  </p>
                <AddDepositModal banks={banks} onAddDeposit={handleAddDeposit} />
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
                {deposits.map((deposit) => {
                  const bank = banks.find((b) => b.id === deposit.bankId);
                  if (!bank) return null;
                  return (
                    <DepositCard
                      key={deposit.id}
                      deposit={deposit}
                      bank={bank}
                      onDelete={() => handleDeleteDeposit(deposit.id)}
                      onUpdate={(u) => handleUpdateDeposit(u)}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <footer className="mt-12 pt-8 border-t border-gray-200 text-center text-sm text-gray-500">
          <p>Summary cards show projected annual interest (1 year). Deposit cards still show earned-to-date.</p>
          <p className="mt-1">Tiered rates apply simple interest. Flat rates support both simple and compound interest.</p>
        </footer>
      </div>
    </div>
  );
}
