"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2, TrendingUp } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Deposit, Bank } from "@/types/finance";
import {
  calculateFlatInterest,
  calculateCompoundInterest,
  calculateTieredInterest,
  calculateEffectiveRate,
  getYearsSince,
} from "@/lib/finance";
import { format } from "date-fns";

interface DepositCardProps {
  deposit: Deposit;
  bank: Bank;
  onDelete: () => void;
  onUpdate: (updated: Deposit) => void;
}

export function DepositCard({ deposit, bank, onDelete, onUpdate }: DepositCardProps) {
  const years = getYearsSince(deposit.startDate);

  const [editOpen, setEditOpen] = useState(false);
  const [editPrincipal, setEditPrincipal] = useState<string>(deposit.principal.toString());
  const [editStartDate, setEditStartDate] = useState<string>(deposit.startDate);

  let interest = 0;
  let breakdown: Array<{ tier: any; amountApplied: number; interestFromTier: number }> = [];
  let expectedAnnualInterest = 0;

  if (bank.rateType === "tiered" && bank.tiers) {
    const result = calculateTieredInterest(deposit.principal, bank.tiers);
    interest = result.totalInterest * years;
    breakdown = result.breakdown;
    expectedAnnualInterest = result.totalInterest;
  } else if (bank.rateType === "flat" && bank.flatRate !== undefined) {
    if (deposit.interestType === "simple") {
      interest = calculateFlatInterest(deposit.principal, bank.flatRate, years);
      expectedAnnualInterest = calculateFlatInterest(deposit.principal, bank.flatRate, 1);
    } else if (deposit.interestType === "compound" && deposit.compoundFrequency) {
      interest = calculateCompoundInterest(
        deposit.principal,
        bank.flatRate,
        years,
        deposit.compoundFrequency
      );
      expectedAnnualInterest = calculateCompoundInterest(
        deposit.principal,
        bank.flatRate,
        1,
        deposit.compoundFrequency
      );
    }
  }

  const totalBalance = deposit.principal + interest;
  const effectiveRate = calculateEffectiveRate(deposit.principal, interest / years);

  return (
    <Card className="bg-white shadow-md hover:shadow-xl transition-all border-gray-200 rounded-2xl">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-xl font-bold text-gray-900">{bank.name}</CardTitle>
            <div className="flex gap-2 flex-wrap">
              <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                {bank.rateType === "tiered" ? "Tiered Rate" : "Fixed Rate"}
              </Badge>
              {deposit.interestType === "compound" && (
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                  Compound ({deposit.compoundFrequency})
                </Badge>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="text-emerald-700 hover:bg-emerald-50">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 21v-3l11-11 3 3L6 21H3z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold text-gray-900">Edit Deposit</DialogTitle>
                </DialogHeader>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const updated: Deposit = {
                      ...deposit,
                      principal: parseFloat(editPrincipal || "0"),
                      startDate: editStartDate,
                    };
                    onUpdate(updated);
                    setEditOpen(false);
                  }}
                  className="space-y-4 pt-2"
                >
                  <div className="space-y-2">
                    <Label htmlFor={`edit-principal-${deposit.id}`}>Principal Amount (฿)</Label>
                    <Input
                      id={`edit-principal-${deposit.id}`}
                      type="number"
                      min="0"
                      step="0.01"
                      value={editPrincipal}
                      onChange={(e) => setEditPrincipal(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`edit-start-${deposit.id}`}>Start Date</Label>
                    <Input id={`edit-start-${deposit.id}`} type="date" value={editStartDate} onChange={(e) => setEditStartDate(e.target.value)} />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button type="button" variant="outline" onClick={() => setEditOpen(false)} className="flex-1">
                      Cancel
                    </Button>
                    <Button type="submit" className="flex-1 bg-emerald-700 hover:bg-emerald-800">
                      Save
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>

            {/* <Button
              variant="ghost"
              size="icon"
              onClick={onDelete}
              className="text-red-500 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </Button> */}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Principal</p>
            <p className="text-2xl font-bold text-gray-900">
              ฿{deposit.principal.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Interest Earned</p>
            <p className="text-2xl font-bold text-emerald-700">
              ฿{interest.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Expected Annual Interest</p>
            <p className="text-lg font-semibold text-emerald-700">฿{expectedAnnualInterest.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>
          <div />
        </div>

        <div className="pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">Current Total Balance</span>
            <span className="text-xl font-bold text-gray-900">
              ฿{totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Effective Annual Rate</span>
            <div className="flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-emerald-700" />
              <span className="text-sm font-semibold text-emerald-700">
                {effectiveRate.toFixed(2)}%
              </span>
            </div>
          </div>
        </div>

        <div className="text-xs text-gray-400">
          Started: {format(new Date(deposit.startDate), "MMM dd, yyyy")} ({years.toFixed(2)} years)
        </div>

        {bank.rateType === "tiered" && breakdown.length > 0 && (
          <div className="pt-4 border-t border-gray-100">
            <p className="text-sm font-semibold text-gray-700 mb-3">Tier Breakdown</p>
            <div className="space-y-2">
              {breakdown.map((item, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-3 text-sm">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium text-gray-700">
                      ฿{item.tier.min.toLocaleString()} - {item.tier.max === null ? "∞" : `฿${item.tier.max.toLocaleString()}`}
                    </span>
                    <Badge className="bg-emerald-100 text-emerald-800 text-xs">
                      {item.tier.rate}%
                    </Badge>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Amount: ฿{item.amountApplied.toLocaleString()}</span>
                    <span>Interest: ฿{(item.interestFromTier * years).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
