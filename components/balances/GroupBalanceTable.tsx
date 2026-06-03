'use client'

import { ArrowRight, DollarSign } from 'lucide-react'
import { UserAvatar } from '@/components/shared/UserAvatar'
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay'
import { EmptyState } from '@/components/shared/EmptyState'

type Transaction = {
  from: string
  to: string
  amount: number
  fromUser?: { id: string; name: string; avatarUrl?: string | null } | null
  toUser?: { id: string; name: string; avatarUrl?: string | null } | null
}

type GroupBalanceTableProps = {
  transactions: Transaction[]
  totalSpent: number
  currentUserId: string
  onSettleUp?: (toUserId: string, amount: number, toUserName: string) => void
  currency?: string
}

export function GroupBalanceTable({
  transactions,
  totalSpent,
  currentUserId,
  onSettleUp,
  currency = 'INR',
}: GroupBalanceTableProps) {
  if (transactions.length === 0) {
    return (
      <EmptyState
        icon={DollarSign}
        title="All settled up!"
        description="No outstanding balances in this group."
      />
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Total group spending:{' '}
          <CurrencyDisplay amount={totalSpent} variant="neutral" currency={currency} />
        </p>
        <span className="text-xs text-slate-400">{transactions.length} transaction{transactions.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="space-y-3">
        {transactions.map((tx, i) => {
          const isMyDebt = tx.from === currentUserId
          const isMyClaim = tx.to === currentUserId

          return (
            <div
              key={i}
              className={`flex items-center gap-3 p-4 rounded-xl border ${
                isMyDebt
                  ? 'bg-orange-50 border-orange-100'
                  : isMyClaim
                  ? 'bg-green-50 border-green-100'
                  : 'bg-white border-slate-100'
              }`}
            >
              {/* From user */}
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <UserAvatar
                  name={tx.fromUser?.name || 'Unknown'}
                  avatarUrl={tx.fromUser?.avatarUrl}
                  size="sm"
                />
                <span className="text-sm font-medium text-slate-900 truncate">
                  {isMyDebt ? 'You' : tx.fromUser?.name}
                </span>
              </div>

              <div className="flex flex-col items-center gap-0.5 flex-shrink-0">
                <ArrowRight
                  size={14}
                  className={isMyDebt ? 'text-expense-negative' : isMyClaim ? 'text-expense-positive' : 'text-slate-400'}
                />
                <CurrencyDisplay
                  amount={tx.amount}
                  variant={isMyDebt ? 'negative' : isMyClaim ? 'positive' : 'neutral'}
                  className="text-xs"
                />
              </div>

              {/* To user */}
              <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
                <span className="text-sm font-medium text-slate-900 truncate">
                  {isMyClaim ? 'You' : tx.toUser?.name}
                </span>
                <UserAvatar
                  name={tx.toUser?.name || 'Unknown'}
                  avatarUrl={tx.toUser?.avatarUrl}
                  size="sm"
                />
              </div>

              {/* Settle up button */}
              {isMyDebt && onSettleUp && tx.toUser && (
                <button
                  onClick={() => onSettleUp(tx.to, tx.amount, tx.toUser!.name)}
                  className="btn-primary text-xs px-3 py-1.5 flex-shrink-0"
                >
                  Settle
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
