export type Tier = {
  min: number;
  max: number | null;
  rate: number;
};

export type Bank = {
  id: string;
  name: string;
  rateType: "flat" | "tiered";
  flatRate?: number;
  tiers?: Tier[];
};

export type Deposit = {
  id: string;
  bankId: string;
  principal: number;
  startDate: string;
  interestType: "simple" | "compound";
  compoundFrequency?: "monthly" | "yearly";
};

export type TierBreakdown = {
  tier: Tier;
  amountApplied: number;
  interestFromTier: number;
};
