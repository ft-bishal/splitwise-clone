'use client'

import { UserAvatar } from '@/components/shared/UserAvatar'
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay'

type Member = { id: string; name: string; avatarUrl?: string | null }

type SplitEqualFormProps = {
  members: Member[]
  totalAmount: number
  selectedMemberIds: string[]
  onToggleMember: (id: string) => void
  currency?: string
}

export function SplitEqualForm({
  members,
  totalAmount,
  selectedMemberIds,
  onToggleMember,
  currency = 'INR',
}: SplitEqualFormProps) {
  const perPerson =
    selectedMemberIds.length > 0
      ? Math.round((totalAmount / selectedMemberIds.length) * 100) / 100
      : 0

  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-500 mb-3">
        Select who is splitting this expense equally.
      </p>
      {members.map((member) => {
        const isSelected = selectedMemberIds.includes(member.id)
        return (
          <label
            key={member.id}
            className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all duration-150 ${
              isSelected
                ? 'bg-brand-light ring-1 ring-brand-primary'
                : 'bg-slate-50 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggleMember(member.id)}
                className="w-4 h-4 accent-brand-primary rounded"
              />
              <UserAvatar name={member.name} avatarUrl={member.avatarUrl} size="sm" />
              <span className="text-sm font-medium text-slate-800">{member.name}</span>
            </div>
            {isSelected && (
              <CurrencyDisplay amount={perPerson} currency={currency} className="text-sm" />
            )}
          </label>
        )
      })}
      {selectedMemberIds.length > 0 && (
        <p className="text-xs text-slate-400 text-right pt-1">
          ₹{perPerson.toFixed(2)} each × {selectedMemberIds.length}
        </p>
      )}
    </div>
  )
}
