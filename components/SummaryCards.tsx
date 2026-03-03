"use client";

import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Coins, TrendingUp, Wallet } from "lucide-react";

interface SummaryCardsProps {
  totalPrincipal: number;
  totalInterest: number;
  totalBalance: number;
}

function AnimatedNumber({ value, prefix = "" }: { value: number; prefix?: string }) {
  const [displayValue, setDisplayValue] = useState(0);
  const animationRef = useRef<number>();

  useEffect(() => {
    const duration = 1000;
    const startTime = Date.now();
    const startValue = displayValue;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const current = startValue + (value - startValue) * easeOutQuart;

      setDisplayValue(current);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [value]);

  return (
    <span>
      {prefix}
      {displayValue.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}
    </span>
  );
}

export function SummaryCards({ totalPrincipal, totalInterest, totalBalance }: SummaryCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card className="bg-white shadow-md hover:shadow-lg transition-shadow border-emerald-100">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">Total Principal</CardTitle>
          <Wallet className="h-4 w-4 text-emerald-700" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-gray-900">
            <AnimatedNumber value={totalPrincipal} prefix="฿" />
          </div>
          <p className="text-xs text-gray-500 mt-1">Total deposited amount</p>
        </CardContent>
      </Card>

      <Card className="bg-white shadow-md hover:shadow-lg transition-shadow border-emerald-100">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">Total Annual Interest</CardTitle>
          <TrendingUp className="h-4 w-4 text-emerald-700" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-emerald-700">
            <AnimatedNumber value={totalInterest} prefix="฿" />
          </div>
          <p className="text-xs text-gray-500 mt-1">Projected annual interest (1 year)</p>
        </CardContent>
      </Card>

      <Card className="bg-white shadow-md hover:shadow-lg transition-shadow border-emerald-100">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">Total (Principal + Annual Interest)</CardTitle>
          <Coins className="h-4 w-4 text-emerald-700" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-gray-900">
            <AnimatedNumber value={totalBalance} prefix="฿" />
          </div>
          <p className="text-xs text-gray-500 mt-1">Principal + projected annual interest</p>
        </CardContent>
      </Card>
    </div>
  );
}
