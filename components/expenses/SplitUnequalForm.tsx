'use client'

import { UserAvatar } from '@/components/shared/UserAvatar'
import { cn } from '@/lib/utils'

type Member = { id: string; name: string; avatarUrl?: string | null }

type SplitUnequalFormProps = {
  members: Member[]
  totalAmount: number
  splits: Record<string, number>
  onChange: (memberId: string, value: number) => void
  currency?: string
}

export function SplitUnequalForm({
  members,
  totalAmount,
  splits,
  onChange,
  currency = 'INR',
}: SplitUnequalFormProps) {
  const sum = Object.values(splits).reduce((a, b) => a + (b || 0), 0)
  const remaining = Math.round((totalAmount - sum) * 100) / 100
  const isValid = Math.abs(remaining) < 0.01

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-500">
        Enter each person&apos;s exact amount.
      </p>

      {members.map((member) => (
        <div key={member.id} className="flex items-center gap-3">
          <UserAvatar name={member.name} avatarUrl={member.avatarUrl} size="sm" />
          <span className="text-sm font-medium text-slate-800 flex-1 min-w-0 truncate">
            {member.name}
          </span>
          <div className="relative w-32">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={splits[member.id] || ''}
              onChange={(e) => onChange(member.id, parseFloat(e.target.value) || 0)}
              className="input-field pl-7 text-right"
            />
          </div>
        </div>
      ))}

      {/* Sum indicator */}
      <div
        className={cn(
          'flex items-center justify-between text-sm p-3 rounded-lg mt-2',
          isValid ? 'bg-green-50 text-expense-positive' : 'bg-orange-50 text-expense-negative'
        )}
      >
        <span className="font-medium">
          {isValid ? '✓ Amounts balance' : remaining > 0 ? `₹${remaining.toFixed(2)} remaining` : `₹${Math.abs(remaining).toFixed(2)} over`}
        </span>
        <span>
          ₹{sum.toFixed(2)} / ₹{totalAmount.toFixed(2)}
        </span>
      </div>
    </div>
  )
}
