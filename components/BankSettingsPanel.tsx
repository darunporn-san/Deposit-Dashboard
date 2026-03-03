"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings, Plus, Trash2, CreditCard as Edit } from "lucide-react";
import { Bank, Tier } from "@/types/finance";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/components/LanguageProvider";

interface BankSettingsPanelProps {
  banks: Bank[];
  onAddBank: (bank: Omit<Bank, "id">) => void;
  onUpdateBank: (id: string, bank: Omit<Bank, "id">) => void;
  onDeleteBank: (id: string) => void;
}

export function BankSettingsPanel({ banks, onAddBank, onUpdateBank, onDeleteBank }: BankSettingsPanelProps) {
  const { t } = useTranslation();
  const [editingBank, setEditingBank] = useState<Bank | null>(null);
  const [name, setName] = useState("");
  const [rateType, setRateType] = useState<"flat" | "tiered">("flat");
  const [flatRate, setFlatRate] = useState("");
  const [tiers, setTiers] = useState<Tier[]>([{ min: 1, max: 10000, rate: 1.0 }]);

  const resetForm = () => {
    setName("");
    setRateType("flat");
    setFlatRate("");
    setTiers([{ min: 1, max: 10000, rate: 1.0 }]);
    setEditingBank(null);
  };

  const handleEdit = (bank: Bank) => {
    setEditingBank(bank);
    setName(bank.name);
    setRateType(bank.rateType);
    setFlatRate(bank.flatRate?.toString() || "");
    setTiers(bank.tiers || [{ min: 1, max: 10000, rate: 1.0 }]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name) return;

    const bankData: Omit<Bank, "id"> = {
      name,
      rateType,
      flatRate: rateType === "flat" ? parseFloat(flatRate) : undefined,
      tiers: rateType === "tiered" ? tiers : undefined,
    };

    if (editingBank) {
      onUpdateBank(editingBank.id, bankData);
    } else {
      onAddBank(bankData);
    }

    resetForm();
  };

  const addTier = () => {
    const lastTier = tiers[tiers.length - 1];
    const newMin = lastTier.max !== null ? lastTier.max + 1 : 1;
    setTiers([...tiers, { min: newMin, max: newMin + 10000, rate: 1.0 }]);
  };

  const updateTier = (index: number, field: keyof Tier, value: any) => {
    const newTiers = [...tiers];
    if (field === "max" && value === "") {
      newTiers[index][field] = null;
    } else if (field === "max" || field === "min") {
      newTiers[index][field] = value === "" ? 0 : parseInt(value);
    } else {
      newTiers[index][field] = parseFloat(value);
    }
    setTiers(newTiers);
  };

  const removeTier = (index: number) => {
    setTiers(tiers.filter((_, i) => i !== index));
  };

  return (
    <Card className="border-gray-200">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Manage Banks</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
          {/* Left: list of banks */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">{t("existingBanks")}</h3>
            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
              {banks.map((bank) => (
                <div key={bank.id} className="bg-white border rounded-lg p-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-gray-900">{bank.name}</h4>
                        <Badge variant="outline" className="text-xs">
                          {bank.rateType === "flat" ? `${bank.flatRate}%` : "Tiered"}
                        </Badge>
                      </div>
                      {bank.rateType === "tiered" && bank.tiers && (
                        <div className="text-xs text-gray-500 mt-1">
                          {bank.tiers.map((t, i) => (
                            <div key={i}>
                              {t.min.toLocaleString()} - {t.max === null ? "∞" : t.max.toLocaleString()} @ {t.rate}%
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    {/* <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(bank)}
                        className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onDeleteBank(bank.id)}
                        className="text-red-600 hover:text-red-800 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div> */}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: add / edit form */}
          {/* <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">{editingBank ? t("updateBank") : t("addNewBank")}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="bankName">{t("bankName")}</Label>
                <Input
                  id="bankName"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("enterBankName")}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="rateType">{t("rateType")}</Label>
                <Select value={rateType} onValueChange={(v) => setRateType(v as "flat" | "tiered")}>
                  <SelectTrigger id="rateType">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="flat">{t("flatRate")}</SelectItem>
                    <SelectItem value="tiered">{t("tieredRate")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {rateType === "flat" ? (
                <div className="space-y-2">
                  <Label htmlFor="flatRate">Interest Rate (%)</Label>
                  <Input
                    id="flatRate"
                    type="number"
                    step="0.01"
                    min="0"
                    value={flatRate}
                    onChange={(e) => setFlatRate(e.target.value)}
                    placeholder="1.5"
                    required
                  />
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>{t("addTier")}</Label>
                    <Button type="button" size="sm" onClick={addTier} variant="outline">
                      <Plus className="h-3 w-3 mr-1" />
                      {t("addTier")}
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {tiers.map((tier, index) => (
                      <div key={index} className="flex gap-2 items-end bg-gray-50 p-3 rounded-lg">
                        <div className="flex-1 space-y-1">
                          <Label className="text-xs">Min (฿)</Label>
                          <Input
                            type="number"
                            value={tier.min}
                            onChange={(e) => updateTier(index, "min", e.target.value)}
                            required
                          />
                        </div>
                        <div className="flex-1 space-y-1">
                          <Label className="text-xs">Max (฿)</Label>
                          <Input
                            type="number"
                            value={tier.max === null ? "" : tier.max}
                            onChange={(e) => updateTier(index, "max", e.target.value)}
                            placeholder="Leave empty for ∞"
                          />
                        </div>
                        <div className="flex-1 space-y-1">
                          <Label className="text-xs">Rate (%)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={tier.rate}
                            onChange={(e) => updateTier(index, "rate", e.target.value)}
                            required
                          />
                        </div>
                        {tiers.length > 1 && (
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            onClick={() => removeTier(index)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    resetForm();
                    if (editingBank) setEditingBank(null);
                  }}
                  className="flex-1"
                >
                  {editingBank ? t("cancelEdit") : t("clear")}
                </Button>
                <Button type="submit" className="flex-1 bg-emerald-700 hover:bg-emerald-800">
                  {editingBank ? t("updateBank") : t("addBank")}
                </Button>
              </div>
            </form>
          </div> */}
        </div>
      </CardContent>
    </Card>
  );
}
