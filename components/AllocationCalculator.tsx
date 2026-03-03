"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Bank, Deposit } from "@/types/finance";
import { useTranslation } from "@/components/LanguageProvider";
import { suggestAllocation } from "@/lib/finance";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { format } from "date-fns";

interface AllocationCalculatorProps {
  banks: Bank[];
}

export function AllocationCalculator({ banks }: AllocationCalculatorProps) {
  const [amount, setAmount] = useState<string>("");
  const [result, setResult] = useState<any | null>(null);
  const [rebalance, setRebalance] = useState<boolean>(false);
  // Pre-select common accounts (user example): KKP, Make By KBank, LHB
  const initialSelected = {

  } as Record<string, string>;

  const [existing, setExisting] = useState<Record<string, string>>(initialSelected);

  const toggleExisting = (bankId: string) => {
    setExisting((prev) => {
      const copy = { ...prev };
      if (copy[bankId] !== undefined) {
        // if already set, unset
        delete copy[bankId];
      } else {
        // initialize with 0 so checkbox shows checked and input enabled
        copy[bankId] = "0";
      }
      return copy;
    });
  };

  const { t } = useTranslation();
  const [deposits, setDeposits] = useLocalStorage<Deposit[]>("deposits", []);

  // Prefill existing accounts from deposits on first load (if user hasn't already selected)
  useEffect(() => {
    if (deposits.length > 0 && Object.keys(existing).length === 0) {
      const map: Record<string, string> = {};
      deposits.forEach((d) => {
        map[d.bankId] = String(d.principal);
      });
      setExisting(map);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deposits]);

  const handleCalculate = () => {
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) return;
    // If rebalance is enabled, allocate the total (existing principals + new amount)
    if (rebalance) {
      const totalExisting = Object.values(existing).reduce((s, v) => s + (parseFloat(v || "0") || 0), 0);
      const total = totalExisting + num;
      const res = suggestAllocation(total, banks, undefined);
      setResult(res);
      return;
    }

    // Determine which banks the user says they have
    const selectedBankIds = Object.keys(existing);

    // If user didn't select any existing accounts, default to using all banks
    const selectedBanks = selectedBankIds.length === 0 ? banks : banks.filter((b) => selectedBankIds.includes(b.id));

    const existingAlloc = Object.entries(existing)
      .map(([bankId, amt]) => ({ bankId, amount: parseFloat(amt || "0") }))
      .filter((e) => !isNaN(e.amount) && e.amount > 0 && (selectedBankIds.length === 0 || selectedBankIds.includes(e.bankId)));

    const res = suggestAllocation(num, selectedBanks, existingAlloc);
    setResult(res);
  };

  return (
    <Card className="bg-white shadow-lg rounded-2xl">
      <CardHeader>
        <CardTitle className="text-xl font-bold">Allocation Calculator</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row gap-4 items-start">
          <div className="flex-1">
            <Label htmlFor="amount" className="text-sm text-gray-700">{t("totalAmount")}</Label>
            <div className="flex gap-3 mt-2">
              <Input
                id="amount"
                type="number"
                min={0}
                step={0.01}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="100000"
                className="flex-1"
              />
              <div className="flex items-center gap-2">
                <Button className="px-6 py-2 bg-emerald-700 hover:bg-emerald-800 text-white" onClick={handleCalculate}>
                  Calculate
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="px-4 py-2 text-emerald-700 hover:bg-emerald-50 border-emerald-200"
                  onClick={() => {
                    // clear calculator
                    setAmount("");
                    setResult(null);
                    setExisting({});
                  }}
                >
                  Clear
                </Button>
              </div>
            </div>
              <div className="mt-2 flex items-center gap-3">
                <input
                  id="rebalance"
                  type="checkbox"
                  checked={rebalance}
                  onChange={(e) => setRebalance(e.target.checked)}
                  className="h-4 w-4"
                />
                <label htmlFor="rebalance" className="text-sm text-gray-600">
                  {t("rebalanceLabel")}
                </label>
              </div>

            {result && (
              <div className="mt-6">
                <div className="inline-flex items-baseline gap-3 bg-emerald-50 border border-emerald-100 rounded-md px-4 py-2">
                  <div className="text-sm text-gray-600">{t("expectedAnnualInterest")}</div>
                  <div className="text-xl font-semibold text-emerald-700">฿{result.totalExpectedAnnualInterest.toLocaleString(undefined,{minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                </div>
                <div className="text-xs text-gray-500 mt-2">{t("noWithholdingTaxNote")}</div>

                <div className="mt-4 space-y-3">
                  {result.allocations.map((a: any) => (
                    <div key={a.bankId} className="flex items-center justify-between bg-white border border-gray-100 rounded-lg p-4 shadow-sm">
                      <div>
                        <div className="font-medium text-gray-800">{a.bankName}</div>
                        <div className="text-xs text-gray-500 mt-1">{t("annualInterest")} ฿{a.expectedAnnualInterest.toLocaleString(undefined,{minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                        {a.breakdown && a.breakdown.length > 0 && (
                          <div className="text-xs text-gray-400 mt-2">{t("tierLabel")} {a.breakdown.map((b: any) => `${b.tierMin.toLocaleString()}-${b.tierMax===null? '∞' : b.tierMax.toLocaleString()} @ ${b.rate}%`).join(' • ')}</div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold text-emerald-700">฿{a.amount.toLocaleString(undefined,{minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                        <div className="text-xs text-gray-400">Total / bank</div>
                      </div>
                    </div>
                  ))}
                  </div>
                  <div className="mt-4 flex justify-end">
                    <Button
                      className="bg-emerald-700 text-white px-4 py-2"
                      onClick={() => {
                        if (!result || !result.allocations) return;

                        const today = format(new Date(), "yyyy-MM-dd");

                        if (rebalance) {
                          // Replace deposits entirely with allocation result (update existing, create new, remove others)
                          let created = 0;
                          let updated = 0;
                          const allocBankIds = result.allocations.map((a: any) => a.bankId);

                          setDeposits((prev) => {
                            const prevMap = new Map(prev.map((d) => [d.bankId, d]));
                            const nextDeposits: Deposit[] = result.allocations.map((a: any) => {
                              const amt = Math.round((a.amount + Number.EPSILON) * 100) / 100;
                              const existing = prevMap.get(a.bankId);
                              if (existing) {
                                updated++;
                                return { ...existing, principal: amt };
                              }
                              created++;
                              const bank = banks.find((b) => b.id === a.bankId);
                              return {
                                id: `deposit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                                bankId: a.bankId,
                                principal: amt,
                                startDate: today,
                                interestType: bank?.rateType === "tiered" ? "simple" : "simple",
                              };
                            });

                            return nextDeposits;
                          });

                          // compute removed based on previous deposits
                          const removed = deposits.filter((d) => !allocBankIds.includes(d.bankId)).length;

                          const msg = `${t("appliedAllocationsMessage").replace("{count}", `${result.allocations.length}`)} (${updated} updated, ${created} created, ${removed} removed)`;
                          alert(msg);
                        } else {
                          // Incremental mode: update existing deposits and create new ones, but do not remove other deposits
                          let created = 0;
                          let updated = 0;
                          setDeposits((prev) => {
                            const next = [...prev];
                            for (const a of result.allocations) {
                              const amt = Math.round((a.amount + Number.EPSILON) * 100) / 100;
                              const idx = next.findIndex((d) => d.bankId === a.bankId);
                              if (idx >= 0) {
                                next[idx] = { ...next[idx], principal: amt };
                                updated++;
                              } else {
                                const bank = banks.find((b) => b.id === a.bankId);
                                next.push({
                                  id: `deposit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                                  bankId: a.bankId,
                                  principal: amt,
                                  startDate: today,
                                  interestType: bank?.rateType === "tiered" ? "simple" : "simple",
                                });
                                created++;
                              }
                            }
                            return next;
                          });

                          const msg = `${t("appliedAllocationsMessage").replace("{count}", `${result.allocations.length}`)} (${updated} updated, ${created} created)`;
                          alert(msg);
                        }
                      }}
                    >
                      {t("applyAllocation")}
                    </Button>
                  </div>
              </div>
            )}
            </div>
            {/* Right column: existing accounts */}
            <div className="w-full md:w-80">
              <div className="bg-white border border-gray-100 rounded-lg p-4 shadow-sm">
                <div className="font-semibold text-gray-800 mb-2">{t("yourExistingAccounts")}</div>
                <div className="text-xs text-gray-500 mb-3">{t("selectBanksHelper")}</div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {banks.map((b) => (
                    <div key={b.id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={Boolean(existing[b.id])}
                        onChange={() => toggleExisting(b.id)}
                        className="h-4 w-4"
                      />
                      <div className="flex-1">
                        <div className="text-sm font-medium">{b.name}</div>
                        <div className="text-xs text-gray-400">{b.rateType === "flat" ? `${b.flatRate}%` : "Tiered"}</div>
                      </div>
                      <div className="w-28">
                        <Input
                          type="number"
                          placeholder="0"
                          value={existing[b.id] ?? ""}
                          onChange={(e) => setExisting((p) => ({ ...p, [b.id]: e.target.value }))}
                          disabled={!existing[b.id]}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
