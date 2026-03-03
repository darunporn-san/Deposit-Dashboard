import { Bank } from "@/types/finance";

export const defaultBanks: Bank[] = [
  {
    id: "kkp-dime-save",
    name: "KKP Dime! Save",
    rateType: "tiered",
    tiers: [
      { min: 1, max: 10000, rate: 3.0 },
      { min: 10001, max: 500000, rate: 1.2 },
      { min: 500001, max: null, rate: 0.5 },
    ],
  },
  {
    id: "make-by-kbank",
    name: "Make By KBank",
    rateType: "tiered",
    tiers: [
      { min: 1, max: 500000, rate: 1.35 },
      { min: 500001, max: null, rate: 0.35 },
    ],
  },
  {
    id: "k-e-saving",
    name: "K-eSaving",
    rateType: "tiered",
    tiers: [
      { min: 1, max: 500000, rate: 1.35 },
      { min: 500001, max: null, rate: 0.35 },
    ],
  },
  {
    id: "lhb-you-max-saving",
    name: "LHB You Max Saving",
    rateType: "tiered",
    tiers: [
      { min: 1, max: 10000, rate: 3.0 },
      { min: 10001, max: 1000000, rate: 0.25 },
      { min: 1000001, max: null, rate: 0.0 },
    ],
  },
  {
    id: "kbank-saving-fixed",
    name: "KBank Savings (Fixed)",
    rateType: "flat",
    flatRate: 0.25,
  },
  {
    id: "islamic-bank-saving",
    name: "ธนาคารอิสลาม",
    rateType: "tiered",
    tiers: [
      { min: 1, max: 20000, rate: 2.2 },
      { min: 20001, max: 400000, rate: 1.55 },
      { min: 400001, max: null, rate: 0.5 },
    ],
  },
  {
    id: "ttb-me-save",
    name: "ttb me save",
    rateType: "tiered",
    tiers: [
      { min: 1, max: 100000, rate: 1.8 },
      { min: 100001, max: 1000000, rate: 1.2 },
      { min: 1000001, max: null, rate: 1.0 },
    ],
  },
  {
    id: "kkp-savvy",
    name: "KKP Savvy",
    rateType: "tiered",
    tiers: [
      { min: 1, max: 10000, rate: 0.5 },
      { min: 10001, max: 200000, rate: 1.3 },
      { min: 200001, max: 2000000, rate: 1.4 },
      { min: 2000001, max: 5000000, rate: 1.45 },
      { min: 5000001, max: null, rate: 0.5 },
    ],
  },
  {
    id: "krungthai-next-savings",
    name: "Krungthai NEXT Savings",
    rateType: "tiered",
    tiers: [
      { min: 1, max: 500000, rate: 1.25 },
      { min: 500001, max: 1000000, rate: 0.8 },
      { min: 1000001, max: null, rate: 0.35 },
    ],
  },
  {
    id: "cimb-chill-d",
    name: "CIMB Chill D",
    rateType: "tiered",
    tiers: [
      { min: 1, max: 10000, rate: 0.5 },
      { min: 10001, max: 50000, rate: 1.0 },
      { min: 50001, max: 100000, rate: 1.5 },
      { min: 100001, max: null, rate: 0.2 },
    ],
  },
  {
    id: "cimb-speed-d-plus",
    name: "CIMB Speed D+",
    rateType: "tiered",
    tiers: [
      { min: 1, max: 100000, rate: 0.25 },
      { min: 100001, max: 3000000, rate: 1.15 },
      { min: 3000001, max: 20000000, rate: 1.2 },
      { min: 20000001, max: null, rate: 0.5 },
    ],
  },
];
