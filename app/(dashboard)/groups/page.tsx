'use client'

import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import Link from 'next/link'
import { useState } from 'react'
import { PlusCircle, Search, Users } from 'lucide-react'
import { GroupCard } from '@/components/groups/GroupCard'
import { PageSkeleton } from '@/components/shared/LoadingSkeleton'
import { EmptyState } from '@/components/shared/EmptyState'
import { useSession } from 'next-auth/react'

export default function GroupsPage() {
  const { data: session } = useSession()
  const [search, setSearch] = useState('')

  const { data: groups, isLoading } = useQuery({
    queryKey: ['groups'],
    queryFn: () => axios.get('/api/groups').then((r) => r.data.data),
  })

  const { data: balanceData } = useQuery({
    queryKey: ['user-balances'],
    queryFn: () => axios.get('/api/users/balances').then((r) => r.data.data),
  })

  const filteredGroups = (groups || []).filter((g: { name: string; description?: string }) =>
    g.name.toLowerCase().includes(search.toLowerCase()) ||
    g.description?.toLowerCase().includes(search.toLowerCase())
  )

  const getGroupBalance = (groupId: string) => {
    const byGroup = balanceData?.byGroup || []
    const found = byGroup.find((g: { groupId: string }) => g.groupId === groupId)
    return found?.netBalance || 0
  }

  if (isLoading) return <PageSkeleton />

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Groups</h1>
        <Link href="/groups/new" className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5">
          <PlusCircle size={15} />
          New Group
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          id="groups-search"
          type="text"
          placeholder="Search groups..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field pl-9"
        />
      </div>

      {filteredGroups.length === 0 ? (
        search ? (
          <EmptyState icon={Search} title="No results" description={`No groups match "${search}"`} />
        ) : (
          <EmptyState
            icon={Users}
            title="No groups yet"
            description="Create your first group to start splitting expenses"
            action={
              <Link href="/groups/new" className="btn-primary px-4 py-2 text-sm">
                Create Group
              </Link>
            }
          />
        )
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredGroups.map((group: {
            id: string
            name: string
            emoji: string
            description?: string | null
            members: Array<{ userId: string; user: { id: string; name: string; avatarUrl?: string | null } }>
            _count?: { expenses: number }
          }) => (
            <GroupCard
              key={group.id}
              id={group.id}
              name={group.name}
              emoji={group.emoji}
              description={group.description}
              memberCount={group.members.length}
              expenseCount={group._count?.expenses}
              netBalance={getGroupBalance(group.id)}
              members={group.members}
            />
          ))}
        </div>
      )}
    </div>
  )
}
