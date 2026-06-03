'use client'

import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay'

type BalanceSummaryProps = {
  totalOwed: number
  totalOwe: number
  netBalance: number
  currency?: string
}

export function BalanceSummary({
  totalOwed,
  totalOwe,
  netBalance,
  currency = 'INR',
}: BalanceSummaryProps) {
  const isPositive = netBalance > 0
  const isZero = Math.abs(netBalance) < 0.01

  return (
    <div className="card overflow-hidden">
      {/* Main balance */}
      <div
        className={`px-6 py-5 text-center rounded-xl ${
          isZero
            ? 'bg-slate-50'
            : isPositive
            ? 'bg-gradient-to-br from-green-50 to-emerald-50'
            : 'bg-gradient-to-br from-orange-50 to-red-50'
        }`}
      >
        <div className="flex items-center justify-center gap-2 mb-1">
          {isZero ? (
            <Minus size={18} className="text-slate-400" />
          ) : isPositive ? (
            <TrendingUp size={18} className="text-expense-positive" />
          ) : (
            <TrendingDown size={18} className="text-expense-negative" />
          )}
          <span className="text-sm font-medium text-slate-600">
            {isZero ? 'All settled up!' : isPositive ? 'Overall, you are owed' : 'Overall, you owe'}
          </span>
        </div>
        <CurrencyDisplay
          amount={Math.abs(netBalance)}
          currency={currency}
          variant={isZero ? 'neutral' : isPositive ? 'positive' : 'negative'}
          className="text-3xl font-bold"
        />
      </div>

      {/* Breakdown */}
      <div className="grid grid-cols-2 gap-px bg-slate-100 mt-4 rounded-lg overflow-hidden">
        <div className="bg-white px-4 py-3 text-center">
          <p className="text-xs text-slate-500 mb-1">You are owed</p>
          <CurrencyDisplay
            amount={totalOwed}
            variant="positive"
            className="text-lg"
          />
        </div>
        <div className="bg-white px-4 py-3 text-center">
          <p className="text-xs text-slate-500 mb-1">You owe</p>
          <CurrencyDisplay
            amount={totalOwe}
            variant="negative"
            className="text-lg"
          />
        </div>
      </div>
    </div>
  )
}
