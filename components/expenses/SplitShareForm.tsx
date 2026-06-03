'use client'

import { UserAvatar } from '@/components/shared/UserAvatar'

type Member = { id: string; name: string; avatarUrl?: string | null }

type SplitShareFormProps = {
  members: Member[]
  totalAmount: number
  shares: Record<string, number>
  onChange: (memberId: string, value: number) => void
  currency?: string
}

export function SplitShareForm({
  members,
  totalAmount,
  shares,
  onChange,
  currency = 'INR',
}: SplitShareFormProps) {
  const totalShares = Object.values(shares).reduce((a, b) => a + (b || 0), 0)

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-500">
        Assign shares to each person. Amount is proportional to shares.
      </p>

      {members.map((member) => {
        const memberShares = shares[member.id] || 0
        const amount =
          totalShares > 0
            ? Math.round((totalAmount * (memberShares / totalShares)) * 100) / 100
            : 0

        return (
          <div key={member.id} className="flex items-center gap-3">
            <UserAvatar name={member.name} avatarUrl={member.avatarUrl} size="sm" />
            <div className="flex-1 min-w-0">
              <span className="text-sm font-medium text-slate-800 block truncate">
                {member.name}
              </span>
              {memberShares > 0 && totalShares > 0 && (
                <span className="text-xs text-slate-400">
                  {memberShares} share{memberShares !== 1 ? 's' : ''} = ₹{amount.toFixed(2)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChange(member.id, Math.max(0, (shares[member.id] || 0) - 1))}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 font-bold transition-colors"
              >
                −
              </button>
              <span className="w-8 text-center font-semibold text-slate-800">
                {shares[member.id] || 0}
              </span>
              <button
                type="button"
                onClick={() => onChange(member.id, (shares[member.id] || 0) + 1)}
                className="w-8 h-8 rounded-lg bg-brand-light hover:bg-brand-primary/20 flex items-center justify-center text-brand-primary font-bold transition-colors"
              >
                +
              </button>
            </div>
          </div>
        )
      })}

      {totalShares > 0 && (
        <div className="flex items-center justify-between text-sm p-3 rounded-lg bg-blue-50 text-blue-600 mt-2">
          <span className="font-medium">Total: {totalShares} shares</span>
          <span>₹{totalAmount.toFixed(2)} ÷ {totalShares}</span>
        </div>
      )}
    </div>
  )
}
