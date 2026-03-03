import { Tier } from "@/types/finance";

export function calculateFlatInterest(
  principal: number,
  rate: number,
  years: number
): number {
  return principal * (rate / 100) * years;
}

export function calculateCompoundInterest(
  principal: number,
  rate: number,
  years: number,
  frequency: "monthly" | "yearly"
): number {
  const n = frequency === "monthly" ? 12 : 1;
  const amount = principal * Math.pow(1 + rate / 100 / n, n * years);
  return amount - principal;
}

export function calculateTieredInterest(
  principal: number,
  tiers: Tier[]
): { totalInterest: number; breakdown: Array<{ tier: Tier; amountApplied: number; interestFromTier: number }> } {
  const sortedTiers = [...tiers].sort((a, b) => a.min - b.min);
  let remainingAmount = principal;
  let totalInterest = 0;
  const breakdown: Array<{ tier: Tier; amountApplied: number; interestFromTier: number }> = [];

  for (const tier of sortedTiers) {
    if (remainingAmount <= 0) break;

    const tierMin = tier.min;
    const tierMax = tier.max === null ? Infinity : tier.max;
    const tierRange = tierMax - tierMin + 1;

    let amountInTier = 0;

    if (principal >= tierMin) {
      if (tier.max === null) {
        amountInTier = Math.max(0, principal - tierMin + 1);
      } else {
        amountInTier = Math.min(principal - tierMin + 1, tierRange);
        amountInTier = Math.max(0, Math.min(amountInTier, tierMax - tierMin + 1));
      }
    }

    if (amountInTier > 0) {
      const interestFromTier = amountInTier * (tier.rate / 100);
      totalInterest += interestFromTier;
      breakdown.push({
        tier,
        amountApplied: amountInTier,
        interestFromTier,
      });
    }
  }

  return { totalInterest, breakdown };
}

export function calculateEffectiveRate(principal: number, interest: number): number {
  if (principal === 0) return 0;
  return (interest / principal) * 100;
}

export function getYearsSince(startDate: string): number {
  const start = new Date(startDate);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - start.getTime());
  const diffDays = diffTime / (1000 * 60 * 60 * 24);
  return diffDays / 365.25;
}

export type Allocation = {
  bankId: string;
  bankName: string;
  amount: number;
  expectedAnnualInterest: number;
  breakdown?: Array<{ tierIndex: number; tierMin: number; tierMax: number | null; rate: number; amount: number }>;
};

/**
 * Suggest an allocation of `amount` across provided banks to maximize annual interest
 * while respecting tier sequencing for tiered banks.
 *
 * Algorithm (greedy by marginal rate):
 * - For each bank keep a pointer to the next available tier (start at first tier).
 * - Repeatedly pick the bank whose next available tier has the highest rate.
 * - Allocate up to that tier's remaining capacity (or remaining amount to allocate).
 * - Advance that bank's pointer when its tier is filled.
 */
export function suggestAllocation(
  amount: number,
  banks: import("@/types/finance").Bank[],
  existingAllocations?: Array<{ bankId: string; amount: number }>
): {
  allocations: Allocation[];
  totalExpectedAnnualInterest: number;
} {
  if (amount <= 0) return { allocations: [], totalExpectedAnnualInterest: 0 };

  // Prepare per-bank tier lists (for flat banks wrap into a single tier)
  const bankStates = banks.map((bank) => {
    const tiers = bank.rateType === "tiered" && bank.tiers
      ? [...bank.tiers].sort((a, b) => a.min - b.min)
      : [{ min: 1, max: null as number | null, rate: bank.flatRate ?? 0 }];

    const capacities = tiers.map((t) => (t.max === null ? Infinity : t.max - t.min + 1));

    return {
      bank,
      tiers,
      capacities,
      pointer: 0,
      allocationsPerTier: tiers.map(() => 0),
    } as {
      bank: import("@/types/finance").Bank;
      tiers: Array<{ min: number; max: number | null; rate: number }>;
      capacities: number[];
      pointer: number;
      allocationsPerTier: number[];
    };
  });

  let remaining = amount;

  // If user already has balances in some banks, pre-fill those into capacities
  if (existingAllocations && existingAllocations.length > 0) {
    for (const ex of existingAllocations) {
      const st = bankStates.find((b) => b.bank.id === ex.bankId);
      if (!st) continue;
      let remainingEx = ex.amount;
      // Fill existing amount into the bank's tiers sequentially
      for (let t = 0; t < st.tiers.length && remainingEx > 0; t++) {
        const cap = st.capacities[t];
        if (!isFinite(cap)) {
          // infinite tier: allocate all remainingEx here
          st.allocationsPerTier[t] += remainingEx;
          remainingEx = 0;
        } else {
          const take = Math.min(cap - st.allocationsPerTier[t], remainingEx);
          if (take > 0) {
            st.allocationsPerTier[t] += take;
            remainingEx -= take;
          }
        }
      }
    }
  }

  while (remaining > 0) {
    // build options: for each bank, the next available tier rate and remaining capacity
    let bestIndex = -1;
    let bestRate = -Infinity;
    for (let i = 0; i < bankStates.length; i++) {
      const st = bankStates[i];
      const ptr = st.pointer;
      if (ptr >= st.tiers.length) continue;
      const cap = st.capacities[ptr] - st.allocationsPerTier[ptr];
      if (cap <= 0) continue;
      const rate = st.tiers[ptr].rate;
      if (rate > bestRate) {
        bestRate = rate;
        bestIndex = i;
      }
    }

    if (bestIndex === -1) {
      // No bounded capacities left; try to allocate to any flat/infinite bucket
      // Find any bank with pointer < tiers.length and capacity === Infinity
      let infIndex = -1;
      for (let i = 0; i < bankStates.length; i++) {
        const st = bankStates[i];
        const ptr = st.pointer;
        if (ptr >= st.tiers.length) continue;
        if (!isFinite(st.capacities[ptr])) {
          if (infIndex === -1 || st.tiers[ptr].rate > bankStates[infIndex].tiers[bankStates[infIndex].pointer].rate) {
            infIndex = i;
          }
        }
      }
      if (infIndex === -1) break; // nothing else to allocate to
      bestIndex = infIndex;
      bestRate = bankStates[infIndex].tiers[bankStates[infIndex].pointer].rate;
    }

    const chosen = bankStates[bestIndex];
    const ptr = chosen.pointer;
    const avail = chosen.capacities[ptr] - chosen.allocationsPerTier[ptr];
    const take = Math.min(avail, remaining);
    chosen.allocationsPerTier[ptr] += take;
    remaining -= take;
    // if this tier is filled (or it's infinite and we allocated everything), advance pointer
    if (!isFinite(chosen.capacities[ptr]) || chosen.allocationsPerTier[ptr] >= chosen.capacities[ptr] - 1e-9) {
      chosen.pointer += 1;
    }
  }

  // Build result allocations aggregated per bank
  const allocations: Allocation[] = [];
  let totalExpectedAnnualInterest = 0;

  for (const st of bankStates) {
    const bankAllocated = st.allocationsPerTier.reduce((s, v) => s + v, 0);
    if (bankAllocated <= 0) continue;

    const breakdown = st.allocationsPerTier.map((amt, idx) => ({
      tierIndex: idx,
      tierMin: st.tiers[idx].min,
      tierMax: st.tiers[idx].max,
      rate: st.tiers[idx].rate,
      amount: amt,
    })).filter((b) => b.amount > 0);

    const expectedAnnualInterest = breakdown.reduce((s, b) => s + b.amount * (b.rate / 100), 0);
    totalExpectedAnnualInterest += expectedAnnualInterest;

    allocations.push({
      bankId: st.bank.id,
      bankName: st.bank.name,
      amount: bankAllocated,
      expectedAnnualInterest,
      breakdown,
    });
  }

  return { allocations, totalExpectedAnnualInterest };
}
