'use client'

import { cn } from '@/lib/utils'

type CurrencyDisplayProps = {
  amount: number | string
  currency?: string
  className?: string
  showSign?: boolean
  variant?: 'positive' | 'negative' | 'neutral' | 'auto'
}

export function CurrencyDisplay({
  amount,
  currency = 'INR',
  className,
  showSign = false,
  variant = 'neutral',
}: CurrencyDisplayProps) {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  const formatted = Math.abs(num).toFixed(2)

  const symbol = currency === 'INR' ? '₹' : currency

  let colorClass = ''
  if (variant === 'positive') colorClass = 'text-expense-positive'
  else if (variant === 'negative') colorClass = 'text-expense-negative'
  else if (variant === 'auto') {
    colorClass = num > 0 ? 'text-expense-positive' : num < 0 ? 'text-expense-negative' : 'text-slate-600'
  }

  const sign = showSign && num > 0 ? '+' : num < 0 ? '-' : ''

  return (
    <span className={cn('font-semibold', colorClass, className)}>
      {sign}
      {symbol}
      {formatted}
    </span>
  )
}
