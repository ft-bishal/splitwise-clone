'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { X, ArrowRight, Loader2 } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { createSettlementSchema, type CreateSettlementInput } from '@/lib/validations'
import { UserAvatar } from '@/components/shared/UserAvatar'

type SettleUpModalProps = {
  groupId: string
  payeeId: string
  payeeName: string
  payeeAvatarUrl?: string | null
  suggestedAmount: number
  onClose: () => void
  onSettled: () => void
}

export function SettleUpModal({
  groupId,
  payeeId,
  payeeName,
  payeeAvatarUrl,
  suggestedAmount,
  onClose,
  onSettled,
}: SettleUpModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateSettlementInput>({
    resolver: zodResolver(createSettlementSchema),
    defaultValues: {
      payeeId,
      amount: suggestedAmount,
    },
  })

  const onSubmit = async (data: CreateSettlementInput) => {
    try {
      await axios.post(`/api/groups/${groupId}/settlements`, {
        ...data,
        payeeId,
      })
      toast.success(`Payment of ₹${data.amount.toFixed(2)} recorded!`)
      onSettled()
      onClose()
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.error || 'Failed to record payment')
      }
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-scale-in">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h2 className="font-semibold text-slate-900">Settle Up</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Visual */}
        <div className="flex items-center justify-center gap-4 py-6 px-5 bg-green-50">
          <div className="flex flex-col items-center gap-1">
            <UserAvatar name="Me" size="lg" />
            <span className="text-xs text-slate-600 font-medium">You</span>
          </div>
          <ArrowRight className="text-expense-positive" />
          <div className="flex flex-col items-center gap-1">
            <UserAvatar name={payeeName} avatarUrl={payeeAvatarUrl} size="lg" />
            <span className="text-xs text-slate-600 font-medium">{payeeName}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
          <input type="hidden" {...register('payeeId')} value={payeeId} />

          <div>
            <label htmlFor="settle-amount" className="label">Amount</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">₹</span>
              <input
                id="settle-amount"
                type="number"
                min="0.01"
                step="0.01"
                className="input-field pl-7"
                {...register('amount', { valueAsNumber: true })}
              />
            </div>
            {errors.amount && (
              <p className="mt-1 text-xs text-red-500">{errors.amount.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="settle-note" className="label">
              Note <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              id="settle-note"
              type="text"
              placeholder="e.g. Paid via UPI"
              className="input-field"
              {...register('note')}
            />
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1 py-2.5"
            >
              Cancel
            </button>
            <button
              id="settle-submit"
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex-1 py-2.5 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Recording...
                </>
              ) : (
                'Confirm Payment'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
