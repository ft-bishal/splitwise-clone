'use client'

import  from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import {
  ArrowLeft,
  Calendar,
  Trash2,
  Users,
  Split,
  Receipt,
  Loader2,
  MessageSquare,
} from 'lucide-react'
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay'
import { UserAvatar } from '@/components/shared/UserAvatar'
import { ExpenseChat } from '@/components/expenses/ExpenseChat'
import { PageSkeleton } from '@/components/shared/LoadingSkeleton'
import { useState } from 'react'

const SPLIT_TYPE_LABELS: Record<string, string> = {
  EQUAL: 'Equal Split',
  UNEQUAL: 'Unequal Split',
  PERCENTAGE: 'Percentage Split',
  SHARE: 'Share-based Split',
}

const SPLIT_COLORS: Record<string, string> = {
  EQUAL: 'bg-blue-100 text-blue-700',
  UNEQUAL: 'bg-purple-100 text-purple-700',
  PERCENTAGE: 'bg-orange-100 text-orange-700',
  SHARE: 'bg-green-100 text-green-700',
}

export default function ExpenseDetailPage({
  params,
}: {
  params: { expenseId: string }
}) {
  const { expenseId } = params
  const { data: session } = useSession()
  const router = useRouter()
  const queryClient = useQueryClient()
  const [isDeleting, setIsDeleting] = useState(false)

  const { data: expense, isLoading } = useQuery({
    queryKey: ['expense', expenseId],
    queryFn: () => axios.get(`/api/expenses/${expenseId}`).then((r) => r.data.data),
  })

  if (isLoading) return <PageSkeleton />
  if (!expense) return <div className="text-center py-12 text-slate-500">Expense not found</div>

  const canDelete =
    expense.createdById === session?.user?.id

  const handleDelete = async () => {
    if (!confirm(`Delete "${expense.description}"? This cannot be undone.`)) return
    setIsDeleting(true)
    try {
      await axios.delete(`/api/expenses/${expenseId}`)
      toast.success('Expense deleted')
      queryClient.invalidateQueries({ queryKey: ['group', expense.groupId] })
      router.push(`/groups/${expense.groupId}`)
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.error || 'Failed to delete')
      }
      setIsDeleting(false)
    }
  }

  const totalShares = expense.splits.reduce(
    (acc: number, s: { shares?: number | null }) => acc + (s.shares || 0),
    0
  )

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Link
          href={`/groups/${expense.groupId}`}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors mt-0.5"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-slate-900">{expense.description}</h1>
          <div className="flex items-center gap-3 mt-1">
            <span
              className={`text-xs px-2.5 py-1 rounded-full font-medium ${SPLIT_COLORS[expense.splitType]}`}
            >
              {SPLIT_TYPE_LABELS[expense.splitType]}
            </span>
            <span className="flex items-center gap-1 text-xs text-slate-400">
              <Calendar size={12} />
              {format(new Date(expense.createdAt), 'MMM d, yyyy')}
            </span>
          </div>
        </div>
        {canDelete && (
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
          >
            {isDeleting ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
          </button>
        )}
      </div>

      {/* Main card */}
      <div className="card space-y-5">
        {/* Total amount */}
        <div className="text-center py-4 bg-brand-light rounded-xl">
          <p className="text-xs text-slate-500 mb-1">Total Amount</p>
          <CurrencyDisplay
            amount={expense.amount}
            currency={expense.currency}
            className="text-3xl font-bold"
          />
        </div>

        {/* Paid by */}
        <div className="flex items-center gap-3 p-3 bg-surface-secondary rounded-xl">
          <UserAvatar
            name={expense.paidBy.name}
            avatarUrl={expense.paidBy.avatarUrl}
            size="md"
          />
          <div>
            <p className="text-xs text-slate-500">Paid by</p>
            <p className="font-semibold text-slate-900 text-sm">
              {expense.paidBy.id === session?.user?.id ? 'You' : expense.paidBy.name}
            </p>
          </div>
        </div>

        {/* Splits breakdown */}
        <div>
          <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <Users size={16} className="text-brand-primary" />
            Split Breakdown
          </h3>
          <div className="space-y-2">
            {expense.splits.map((split: {
              id: string
              userId: string
              amount: string
              percentage?: string | null
              shares?: number | null
              isSettled: boolean
              user: { id: string; name: string; avatarUrl?: string | null }
            }) => {
              const isMe = split.userId === session?.user?.id
              const isPayer = split.userId === expense.paidById

              return (
                <div
                  key={split.id}
                  className={`flex items-center gap-3 p-3 rounded-xl ${
                    isMe ? 'bg-brand-light ring-1 ring-brand-primary/20' : 'bg-surface-secondary'
                  }`}
                >
                  <UserAvatar
                    name={split.user.name}
                    avatarUrl={split.user.avatarUrl}
                    size="sm"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">
                      {isMe ? 'You' : split.user.name}
                      {isPayer && (
                        <span className="text-xs text-brand-primary ml-1">(paid)</span>
                      )}
                    </p>
                    {split.percentage && (
                      <p className="text-xs text-slate-400">{split.percentage}%</p>
                    )}
                    {split.shares && totalShares > 0 && (
                      <p className="text-xs text-slate-400">
                        {split.shares} share{split.shares !== 1 ? 's' : ''} of {totalShares}
                      </p>
                    )}
                  </div>
                  <CurrencyDisplay
                    amount={split.amount}
                    currency={expense.currency}
                    variant={isMe && !isPayer ? 'negative' : 'neutral'}
                    className="text-sm"
                  />
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Chat */}
      <div className="card">
        <ExpenseChat
          expenseId={expenseId}
          initialMessages={expense.messages || []}
        />
      </div>
    </div>
  )
}
