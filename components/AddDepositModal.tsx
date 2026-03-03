"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { Bank, Deposit } from "@/types/finance";
import { format } from "date-fns";

interface AddDepositModalProps {
  banks: Bank[];
  onAddDeposit: (deposit: Omit<Deposit, "id">) => void;
}

export function AddDepositModal({ banks, onAddDeposit }: AddDepositModalProps) {
  const [open, setOpen] = useState(false);
  const [bankId, setBankId] = useState("");
  const [principal, setPrincipal] = useState("");
  const [startDate, setStartDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [interestType, setInterestType] = useState<"simple" | "compound">("simple");
  const [compoundFrequency, setCompoundFrequency] = useState<"monthly" | "yearly">("yearly");

  const selectedBank = banks.find((b) => b.id === bankId);
  const isTieredBank = selectedBank?.rateType === "tiered";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!bankId || !principal || !startDate) {
      return;
    }

    const deposit: Omit<Deposit, "id"> = {
      bankId,
      principal: parseFloat(principal),
      startDate,
      interestType: isTieredBank ? "simple" : interestType,
      compoundFrequency: interestType === "compound" && !isTieredBank ? compoundFrequency : undefined,
    };

    onAddDeposit(deposit);

    setBankId("");
    setPrincipal("");
    setStartDate(format(new Date(), "yyyy-MM-dd"));
    setInterestType("simple");
    setCompoundFrequency("yearly");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-emerald-700 hover:bg-emerald-800 text-white shadow-lg">
          <Plus className="mr-2 h-4 w-4" />
          Add New Deposit
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900">Add New Deposit</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div className="space-y-2">
            <Label htmlFor="bank">Bank</Label>
            <Select value={bankId} onValueChange={setBankId}>
              <SelectTrigger id="bank">
                <SelectValue placeholder="Select a bank" />
              </SelectTrigger>
              <SelectContent>
                {banks.map((bank) => (
                  <SelectItem key={bank.id} value={bank.id}>
                    {bank.name} ({bank.rateType === "tiered" ? "Tiered" : `${bank.flatRate}%`})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="principal">Principal Amount (฿)</Label>
            <Input
              id="principal"
              type="number"
              min="0"
              step="0.01"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              placeholder="10000"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="startDate">Start Date</Label>
            <Input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </div>

          {!isTieredBank && (
            <>
              <div className="space-y-2">
                <Label htmlFor="interestType">Interest Type</Label>
                <Select value={interestType} onValueChange={(v) => setInterestType(v as "simple" | "compound")}>
                  <SelectTrigger id="interestType">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="simple">Simple Interest</SelectItem>
                    <SelectItem value="compound">Compound Interest</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {interestType === "compound" && (
                <div className="space-y-2">
                  <Label htmlFor="compoundFrequency">Compound Frequency</Label>
                  <Select value={compoundFrequency} onValueChange={(v) => setCompoundFrequency(v as "monthly" | "yearly")}>
                    <SelectTrigger id="compoundFrequency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="yearly">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </>
          )}

          {isTieredBank && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
              Note: Tiered rate banks use simple interest calculation based on tier structure.
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" className="flex-1 bg-emerald-700 hover:bg-emerald-800">
              Add Deposit
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
