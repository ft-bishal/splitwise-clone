'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import toast from 'react-hot-toast'
import {
  ArrowLeft,
  PlusCircle,
  Receipt,
  DollarSign,
  Users,
  History,
  Trash2,
  Settings,
  UserPlus,
  Loader2,
} from 'lucide-react'

import { ExpenseCard } from '@/components/expenses/ExpenseCard'
import { ExpenseForm } from '@/components/expenses/ExpenseForm'
import { MemberList } from '@/components/groups/MemberList'
import { GroupBalanceTable } from '@/components/balances/GroupBalanceTable'
import { SettleUpModal } from '@/components/balances/SettleUpModal'
import { InviteMemberModal } from '@/components/groups/InviteMemberModal'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageSkeleton } from '@/components/shared/LoadingSkeleton'
import type { CreateExpenseInput } from '@/lib/validations'

type Tab = 'expenses' | 'balances' | 'members' | 'settlements'

export default function GroupDetailPage({
  params,
}: {
  params: { groupId: string }
}) {
  const { groupId } = params
  const { data: session } = useSession()
  const router = useRouter()
  const queryClient = useQueryClient()

  const [activeTab, setActiveTab] = useState<Tab>('expenses')
  const [showExpenseForm, setShowExpenseForm] = useState(false)
  const [showInvite, setShowInvite] = useState(false)
  const [settleTarget, setSettleTarget] = useState<{
    payeeId: string
    payeeName: string
    payeeAvatar?: string | null
    amount: number
  } | null>(null)
  const [isSubmittingExpense, setIsSubmittingExpense] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const { data: group, isLoading: groupLoading } = useQuery({
    queryKey: ['group', groupId],
    queryFn: () => axios.get(`/api/groups/${groupId}`).then((r) => r.data.data),
  })

  const { data: balancesData, isLoading: balancesLoading, refetch: refetchBalances } = useQuery({
    queryKey: ['group-balances', groupId],
    queryFn: () => axios.get(`/api/groups/${groupId}/balances`).then((r) => r.data.data),
    enabled: activeTab === 'balances',
  })

  const { data: settlementsData, refetch: refetchSettlements } = useQuery({
    queryKey: ['group-settlements', groupId],
    queryFn: () => axios.get(`/api/groups/${groupId}/settlements`).then((r) => r.data.data),
    enabled: activeTab === 'settlements',
  })

  if (groupLoading) return <PageSkeleton />
  if (!group) return <div className="text-center py-12 text-slate-500">Group not found</div>

  const currentMember = group.members?.find(
    (m: { userId: string }) => m.userId === session?.user?.id
  )
  const isAdmin = currentMember?.role === 'ADMIN'
  const members = group.members?.map((m: { user: { id: string; name: string; email: string; avatarUrl: string | null } }) => m.user) || []

  const handleCreateExpense = async (data: CreateExpenseInput) => {
    setIsSubmittingExpense(true)
    try {
      await axios.post(`/api/groups/${groupId}/expenses`, data)
      toast.success('Expense added!')
      setShowExpenseForm(false)
      queryClient.invalidateQueries({ queryKey: ['group', groupId] })
      queryClient.invalidateQueries({ queryKey: ['user-balances'] })
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.error || 'Failed to add expense')
      }
    } finally {
      setIsSubmittingExpense(false)
    }
  }

  const handleDeleteGroup = async () => {
    if (!confirm(`Delete "${group.name}"? This will delete all expenses. This cannot be undone.`))
      return
    setIsDeleting(true)
    try {
      await axios.delete(`/api/groups/${groupId}`)
      toast.success('Group deleted')
      router.push('/groups')
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.error || 'Failed to delete group')
      }
      setIsDeleting(false)
    }
  }

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'expenses', label: 'Expenses', icon: <Receipt size={14} /> },
    { key: 'balances', label: 'Balances', icon: <DollarSign size={14} /> },
    { key: 'members', label: 'Members', icon: <Users size={14} /> },
    { key: 'settlements', label: 'Payments', icon: <History size={14} /> },
  ]

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Link
          href="/groups"
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors mt-0.5"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-2xl">{group.emoji}</span>
            <h1 className="text-xl font-bold text-slate-900 truncate">{group.name}</h1>
          </div>
          {group.description && (
            <p className="text-sm text-slate-500">{group.description}</p>
          )}
          <p className="text-xs text-slate-400 mt-1">
            {group.members?.length} member{group.members?.length !== 1 ? 's' : ''} ·{' '}
            {group._count?.expenses || group.expenses?.length || 0} expenses
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={handleDeleteGroup}
            disabled={isDeleting}
            className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
            title="Delete group"
          >
            {isDeleting ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl overflow-x-auto">
        {tabs.map(({ key, label, icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all flex-shrink-0 ${
              activeTab === key
                ? 'bg-white text-brand-primary shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {icon}
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}

      {/* Expenses Tab */}
      {activeTab === 'expenses' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              onClick={() => setShowExpenseForm(!showExpenseForm)}
              className="btn-primary flex items-center gap-1.5 px-4 py-2 text-sm"
            >
              <PlusCircle size={15} />
              Add Expense
            </button>
          </div>

          {showExpenseForm && (
            <div className="card animate-slide-in">
              <h3 className="font-semibold text-slate-900 mb-4">New Expense</h3>
              <ExpenseForm
                groupId={groupId}
                members={members}
                currentUserId={session?.user?.id || ''}
                onSubmit={handleCreateExpense}
                isSubmitting={isSubmittingExpense}
              />
            </div>
          )}

          {!group.expenses || group.expenses.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No expenses yet"
              description="Add the first expense for this group"
            />
          ) : (
            <div className="space-y-2">
              {group.expenses.map((expense: {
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
      )}

      {/* Balances Tab */}
      {activeTab === 'balances' && (
        <div>
          {balancesLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="animate-spin text-brand-primary" size={24} />
            </div>
          ) : (
            <GroupBalanceTable
              transactions={balancesData?.transactions || []}
              totalSpent={balancesData?.totalSpent || 0}
              currentUserId={session?.user?.id || ''}
              onSettleUp={(payeeId, amount, payeeName) => {
                const payeeUser = group.members?.find(
                  (m: { userId: string }) => m.userId === payeeId
                )?.user
                setSettleTarget({
                  payeeId,
                  payeeName,
                  payeeAvatar: payeeUser?.avatarUrl,
                  amount,
                })
              }}
            />
          )}
        </div>
      )}

      {/* Members Tab */}
      {activeTab === 'members' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-slate-500">
              {group.members?.length} member{group.members?.length !== 1 ? 's' : ''}
            </p>
            <button
              onClick={() => setShowInvite(true)}
              className="btn-primary flex items-center gap-1.5 px-3 py-2 text-sm"
            >
              <UserPlus size={14} />
              Add Member
            </button>
          </div>
          <MemberList
            members={group.members || []}
            groupId={groupId}
            currentUserRole={currentMember?.role || 'MEMBER'}
            onMemberRemoved={(userId) => {
              queryClient.setQueryData(['group', groupId], (old: typeof group) => ({
                ...old,
                members: old.members?.filter((m: { userId: string }) => m.userId !== userId),
              }))
            }}
          />
        </div>
      )}

      {/* Settlements Tab */}
      {activeTab === 'settlements' && (
        <div className="space-y-3">
          {!settlementsData || settlementsData.length === 0 ? (
            <EmptyState
              icon={History}
              title="No payments recorded"
              description="Settle up debts to see payment history here"
            />
          ) : (
            settlementsData.map((s: {
              id: string
              amount: string
              note?: string | null
              createdAt: string
              payer: { id: string; name: string; avatarUrl?: string | null }
              payee: { id: string; name: string; avatarUrl?: string | null }
            }) => (
              <div key={s.id} className="card flex items-center gap-3">
                <span className="text-2xl">💸</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900">
                    <span className="text-brand-primary">
                      {s.payer.id === session?.user?.id ? 'You' : s.payer.name}
                    </span>{' '}
                    paid{' '}
                    <span className="text-brand-primary">
                      {s.payee.id === session?.user?.id ? 'You' : s.payee.name}
                    </span>
                  </p>
                  {s.note && <p className="text-xs text-slate-400">{s.note}</p>}
                </div>
                <div className="text-right">
                  <p className="font-semibold text-expense-positive">₹{parseFloat(s.amount).toFixed(2)}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(s.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modals */}
      {settleTarget && (
        <SettleUpModal
          groupId={groupId}
          payeeId={settleTarget.payeeId}
          payeeName={settleTarget.payeeName}
          payeeAvatarUrl={settleTarget.payeeAvatar}
          suggestedAmount={settleTarget.amount}
          onClose={() => setSettleTarget(null)}
          onSettled={() => {
            refetchBalances()
            refetchSettlements()
            queryClient.invalidateQueries({ queryKey: ['user-balances'] })
          }}
        />
      )}

      {showInvite && (
        <InviteMemberModal
          groupId={groupId}
          onClose={() => setShowInvite(false)}
          onMemberAdded={(member) => {
            queryClient.setQueryData(['group', groupId], (old: typeof group) => ({
              ...old,
              members: [...(old.members || []), member],
            }))
            setShowInvite(false)
          }}
        />
      )}
    </div>
  )
}
