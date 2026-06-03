'use client'

import { UserAvatar } from '@/components/shared/UserAvatar'
import { cn } from '@/lib/utils'

type Member = { id: string; name: string; avatarUrl?: string | null }

type SplitPercentageFormProps = {
  members: Member[]
  totalAmount: number
  percentages: Record<string, number>
  onChange: (memberId: string, value: number) => void
  currency?: string
}

export function SplitPercentageForm({
  members,
  totalAmount,
  percentages,
  onChange,
  currency = 'INR',
}: SplitPercentageFormProps) {
  const sum = Object.values(percentages).reduce((a, b) => a + (b || 0), 0)
  const remaining = Math.round((100 - sum) * 100) / 100
  const isValid = Math.abs(remaining) < 0.01

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-500">Enter percentage for each person (must total 100%).</p>

      {members.map((member) => {
        const pct = percentages[member.id] || 0
        const amount = Math.round((totalAmount * (pct / 100)) * 100) / 100

        return (
          <div key={member.id} className="flex items-center gap-3">
            <UserAvatar name={member.name} avatarUrl={member.avatarUrl} size="sm" />
            <div className="flex-1 min-w-0">
              <span className="text-sm font-medium text-slate-800 block truncate">
                {member.name}
              </span>
              {pct > 0 && (
                <span className="text-xs text-slate-400">≈ ₹{amount.toFixed(2)}</span>
              )}
            </div>
            <div className="relative w-28">
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                placeholder="0"
                value={percentages[member.id] || ''}
                onChange={(e) => onChange(member.id, parseFloat(e.target.value) || 0)}
                className="input-field pr-7 text-right"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">%</span>
            </div>
          </div>
        )
      })}

      <div
        className={cn(
          'flex items-center justify-between text-sm p-3 rounded-lg',
          isValid ? 'bg-green-50 text-expense-positive' : 'bg-orange-50 text-expense-negative'
        )}
      >
        <span className="font-medium">
          {isValid ? '✓ 100% allocated' : remaining > 0 ? `${remaining.toFixed(2)}% remaining` : `${Math.abs(remaining).toFixed(2)}% over`}
        </span>
        <span>{sum.toFixed(2)}% / 100%</span>
      </div>
    </div>
  )
}
