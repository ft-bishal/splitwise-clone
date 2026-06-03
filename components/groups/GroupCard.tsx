'use client'

import Link from 'next/link'
import { Users, Receipt } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay'
import { UserAvatar } from '@/components/shared/UserAvatar'

type GroupCardProps = {
  id: string
  name: string
  emoji: string
  description?: string | null
  memberCount: number
  expenseCount?: number
  netBalance?: number
  members?: Array<{ user: { id: string; name: string; avatarUrl?: string | null } }>
}

export function GroupCard({
  id,
  name,
  emoji,
  description,
  memberCount,
  expenseCount = 0,
  netBalance = 0,
  members = [],
}: GroupCardProps) {
  return (
    <Link href={`/groups/${id}`} className="block">
      <div className="card-hover group">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-12 h-12 bg-brand-light rounded-xl flex items-center justify-center text-2xl flex-shrink-0 group-hover:scale-110 transition-transform duration-200">
            {emoji}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-slate-900 truncate">{name}</h3>
            {description && (
              <p className="text-xs text-slate-500 truncate mt-0.5">{description}</p>
            )}
          </div>
          <div className="text-right flex-shrink-0">
            {netBalance !== 0 ? (
              <div className="text-xs text-slate-500 mb-0.5">
                {netBalance > 0 ? 'you are owed' : 'you owe'}
              </div>
            ) : null}
            <CurrencyDisplay
              amount={Math.abs(netBalance)}
              variant={netBalance > 0 ? 'positive' : netBalance < 0 ? 'negative' : 'neutral'}
              className="text-sm"
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          {/* Stacked avatars */}
          <div className="flex -space-x-2">
            {members.slice(0, 4).map((m) => (
              <UserAvatar
                key={m.user.id}
                name={m.user.name}
                avatarUrl={m.user.avatarUrl}
                size="xs"
              />
            ))}
            {memberCount > 4 && (
              <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-medium text-slate-600 ring-2 ring-white">
                +{memberCount - 4}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <Users size={12} />
              {memberCount}
            </span>
            <span className="flex items-center gap-1">
              <Receipt size={12} />
              {expenseCount}
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
