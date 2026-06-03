'use client'

import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { PlusCircle, Users, TrendingUp, TrendingDown } from 'lucide-react'
import Link from 'next/link'
import axios from 'axios'
import { BalanceSummary } from '@/components/balances/BalanceSummary'
import { ExpenseCard } from '@/components/expenses/ExpenseCard'
import { PageSkeleton } from '@/components/shared/LoadingSkeleton'
import { EmptyState } from '@/components/shared/EmptyState'
import { useSession } from 'next-auth/react'

export default function DashboardPage() {
  const { data: session } = useSession()

  const { data: balanceData, isLoading: balanceLoading } = useQuery({
    queryKey: ['user-balances'],
    queryFn: () => axios.get('/api/users/balances').then((r) => r.data.data),
  })

  const { data: groupsData, isLoading: groupsLoading } = useQuery({
    queryKey: ['groups'],
    queryFn: () => axios.get('/api/groups').then((r) => r.data.data),
  })

  const isLoading = balanceLoading || groupsLoading

  // Collect recent expenses across all groups
  const recentExpenses = (groupsData || [])
    .flatMap((g: { expenses?: unknown[] }) => g.expenses || [])
    .sort((a: { createdAt: string }, b: { createdAt: string }) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 10)

  if (isLoading) return <PageSkeleton />

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Hello, {session?.user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-slate-500 text-sm mt-0.5">Here's your expense overview</p>
      </div>

      {/* Balance Summary */}
      {balanceData && (
        <BalanceSummary
          totalOwed={balanceData.totalOwed}
          totalOwe={balanceData.totalOwe}
          netBalance={balanceData.netBalance}
        />
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/groups/new"
          className="card-hover flex items-center gap-3 justify-center py-4"
        >
          <PlusCircle className="text-brand-primary" size={20} />
          <span className="font-medium text-slate-700 text-sm">New Group</span>
        </Link>
        <Link
          href="/groups"
          className="card-hover flex items-center gap-3 justify-center py-4"
        >
          <Users className="text-brand-primary" size={20} />
          <span className="font-medium text-slate-700 text-sm">My Groups</span>
        </Link>
      </div>

      {/* Group Balance breakdown */}
      {balanceData?.byGroup && balanceData.byGroup.length > 0 && (
        <div>
          <h2 className="section-header mb-3">By Group</h2>
          <div className="space-y-2">
            {balanceData.byGroup
              .filter((g: { netBalance: number }) => Math.abs(g.netBalance) > 0.01)
              .map((g: { groupId: string; groupEmoji: string; groupName: string; netBalance: number }) => (
                <Link key={g.groupId} href={`/groups/${g.groupId}`}>
                  <div className="card-hover flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{g.groupEmoji}</span>
                      <span className="font-medium text-slate-800 text-sm">{g.groupName}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {g.netBalance > 0 ? (
                        <TrendingUp size={14} className="text-expense-positive" />
                      ) : (
                        <TrendingDown size={14} className="text-expense-negative" />
                      )}
                      <span
                        className={`text-sm font-semibold ${
                          g.netBalance > 0 ? 'text-expense-positive' : 'text-expense-negative'
                        }`}
                      >
                        ₹{Math.abs(g.netBalance).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="section-header">Recent Activity</h2>
        </div>
        {recentExpenses.length === 0 ? (
          <EmptyState
            icon={PlusCircle}
            title="No expenses yet"
            description="Create a group and add your first expense"
            action={
              <Link href="/groups/new" className="btn-primary px-4 py-2 text-sm">
                Create Group
              </Link>
            }
          />
        ) : (
          <div className="space-y-2">
            {recentExpenses.map((expense: {
              id: string
              description: string
              amount: string
              currency: string
              splitType: string
              createdAt: string
              paidBy: { id: string; name: string; avatarUrl?: string | null }
              splits: Array<{ userId: string; amount: string; user: { name: string; avatarUrl?: string | null } }>
              _count?: { messages: number }
            }) => (
              <ExpenseCard
                key={expense.id}
                {...expense}
                messageCount={expense._count?.messages}
                currentUserId={session?.user?.id || ''}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
