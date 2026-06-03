'use client'

import Link from 'next/link'
import { format } from 'date-fns'
import { MessageSquare, Receipt, Split } from 'lucide-react'
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay'
import { UserAvatar } from '@/components/shared/UserAvatar'
import { cn } from '@/lib/utils'

const SPLIT_TYPE_LABELS: Record<string, string> = {
  EQUAL: 'Equal',
  UNEQUAL: 'Unequal',
  PERCENTAGE: '%',
  SHARE: 'Shares',
}

const SPLIT_COLORS: Record<string, string> = {
  EQUAL: 'bg-blue-50 text-blue-600',
  UNEQUAL: 'bg-purple-50 text-purple-600',
  PERCENTAGE: 'bg-orange-50 text-orange-600',
  SHARE: 'bg-green-50 text-green-600',
}

type ExpenseCardProps = {
  id: string
  description: string
  amount: string | number
  currency?: string
  splitType: string
  createdAt: string | Date
  paidBy: { id: string; name: string; avatarUrl?: string | null }
  splits: Array<{ userId: string; amount: string | number; user: { name: string; avatarUrl?: string | null } }>
  messageCount?: number
  currentUserId: string
}

export function ExpenseCard({
  id,
  description,
  amount,
  currency = 'INR',
  splitType,
  createdAt,
  paidBy,
  splits,
  messageCount = 0,
  currentUserId,
}: ExpenseCardProps) {
  const mySplit = splits.find((s) => s.userId === currentUserId)
  const iPaid = paidBy.id === currentUserId

  return (
    <Link href={`/expenses/${id}`} className="block">
      <div className="card-hover group">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-brand-light rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-brand-primary/20 transition-colors">
            <Receipt className="w-5 h-5 text-brand-primary" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-medium text-slate-900 text-sm">{description}</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  <span className="font-medium text-slate-500">{paidBy.name}</span> paid ·{' '}
                  {format(new Date(createdAt), 'MMM d, yyyy')}
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <CurrencyDisplay amount={amount} currency={currency} className="text-sm" />
              </div>
            </div>

            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'text-[10px] px-1.5 py-0.5 rounded font-medium',
                    SPLIT_COLORS[splitType]
                  )}
                >
                  {SPLIT_TYPE_LABELS[splitType]}
                </span>

                {mySplit && (
                  <div className="text-xs text-slate-500">
                    {iPaid ? (
                      <span className="text-expense-positive font-medium">You paid</span>
                    ) : (
                      <>
                        Your share:{' '}
                        <CurrencyDisplay
                          amount={mySplit.amount}
                          currency={currency}
                          variant="negative"
                          className="text-xs"
                        />
                      </>
                    )}
                  </div>
                )}
              </div>

              {messageCount > 0 && (
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <MessageSquare size={11} />
                  {messageCount}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
