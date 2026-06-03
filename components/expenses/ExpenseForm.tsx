'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Loader2, ChevronRight } from 'lucide-react'
import { createExpenseSchema, type CreateExpenseInput } from '@/lib/validations'
import { SplitEqualForm } from './SplitEqualForm'
import { SplitUnequalForm } from './SplitUnequalForm'
import { SplitPercentageForm } from './SplitPercentageForm'
import { SplitShareForm } from './SplitShareForm'
import { cn } from '@/lib/utils'

type Member = { id: string; name: string; email: string; avatarUrl?: string | null }

type ExpenseFormProps = {
  groupId: string
  members: Member[]
  currentUserId: string
  onSubmit: (data: CreateExpenseInput) => Promise<void>
  isSubmitting?: boolean
  submitLabel?: string
}

const SPLIT_TYPES = [
  { key: 'EQUAL', label: 'Equal', desc: '÷' },
  { key: 'UNEQUAL', label: 'Unequal', desc: '₹' },
  { key: 'PERCENTAGE', label: '%', desc: '%' },
  { key: 'SHARE', label: 'Shares', desc: '⊞' },
] as const

type SplitType = 'EQUAL' | 'UNEQUAL' | 'PERCENTAGE' | 'SHARE'

export function ExpenseForm({
  groupId,
  members,
  currentUserId,
  onSubmit,
  isSubmitting,
  submitLabel = 'Add Expense',
}: ExpenseFormProps) {
  const [splitType, setSplitType] = useState<SplitType>('EQUAL')

  // EQUAL: track selected member IDs
  const [equalSelected, setEqualSelected] = useState<string[]>(members.map((m) => m.id))

  // UNEQUAL: member id → amount
  const [unequalSplits, setUnequalSplits] = useState<Record<string, number>>({})

  // PERCENTAGE: member id → pct
  const [percentages, setPercentages] = useState<Record<string, number>>({})

  // SHARE: member id → shares
  const [shareValues, setShareValues] = useState<Record<string, number>>(
    Object.fromEntries(members.map((m) => [m.id, 1]))
  )

  const formSchema = createExpenseSchema.omit({ splits: true })
  type FormInput = z.infer<typeof formSchema>

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormInput>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      currency: 'INR',
      paidById: currentUserId,
      splitType: 'EQUAL',
    },
  })

  // Log validation errors if any
  if (Object.keys(errors).length > 0) {
    console.log('Form Validation Errors:', errors)
  }

  const totalAmount = parseFloat(watch('amount') as unknown as string) || 0

  const buildSplits = () => {
    if (splitType === 'EQUAL') {
      return equalSelected.map((userId) => ({ userId }))
    }
    if (splitType === 'UNEQUAL') {
      return Object.entries(unequalSplits)
        .filter(([, amount]) => amount > 0)
        .map(([userId, amount]) => ({ userId, amount }))
    }
    if (splitType === 'PERCENTAGE') {
      return Object.entries(percentages)
        .filter(([, pct]) => pct > 0)
        .map(([userId, percentage]) => ({ userId, percentage }))
    }
    if (splitType === 'SHARE') {
      return Object.entries(shareValues)
        .filter(([, shares]) => shares > 0)
        .map(([userId, shares]) => ({ userId, shares }))
    }
    return []
  }

  const handleFormSubmit = async (data: FormInput) => {
    console.log('Submit clicked', data)
    
    try {
      const splits = buildSplits()
      if (splits.length === 0) {
        console.error('Validation Error: At least one participant is required in the split')
        return
      }

      await onSubmit({ ...data, splitType, splits } as CreateExpenseInput)
    } catch (error) {
      console.error('Error submitting form:', error)
    }
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit, (errs) => console.log('Submit blocked by validation:', errs))} className="space-y-5">
      {/* Description */}
      <div>
        <label htmlFor="expense-description" className="label">
          Description <span className="text-red-400">*</span>
        </label>
        <input
          id="expense-description"
          type="text"
          placeholder="e.g. Dinner at Barbeque Nation"
          className="input-field"
          {...register('description')}
        />
        {errors.description && (
          <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>
        )}
      </div>

      {/* Amount + Currency */}
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2">
          <label htmlFor="expense-amount" className="label">
            Amount <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₹</span>
            <input
              id="expense-amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              className="input-field pl-7"
              {...register('amount', { valueAsNumber: true })}
            />
          </div>
          {errors.amount && (
            <p className="mt-1 text-xs text-red-500">{errors.amount.message}</p>
          )}
        </div>
        <div>
          <label htmlFor="expense-currency" className="label">Currency</label>
          <select id="expense-currency" className="input-field" {...register('currency')}>
            <option value="INR">INR ₹</option>
            <option value="USD">USD $</option>
            <option value="EUR">EUR €</option>
          </select>
        </div>
      </div>

      {/* Paid By */}
      <div>
        <label htmlFor="expense-paidby" className="label">
          Paid by <span className="text-red-400">*</span>
        </label>
        <select id="expense-paidby" className="input-field" {...register('paidById')}>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} {m.id === currentUserId ? '(you)' : ''}
            </option>
          ))}
        </select>
        {errors.paidById && (
          <p className="mt-1 text-xs text-red-500">{errors.paidById.message}</p>
        )}
      </div>

      {/* Split Type Tabs */}
      <div>
        <label className="label">Split Type</label>
        <div className="grid grid-cols-4 gap-1.5 bg-slate-100 p-1 rounded-xl">
          {SPLIT_TYPES.map(({ key, label, desc }) => (
            <button
              key={key}
              type="button"
              onClick={() => setSplitType(key)}
              className={cn(
                'py-2 rounded-lg text-sm font-medium transition-all duration-150 flex flex-col items-center gap-0.5',
                splitType === key
                  ? 'bg-white text-brand-primary shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              )}
            >
              <span className="text-base leading-none">{desc}</span>
              <span className="text-[10px]">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Split Config */}
      <div className="bg-slate-50 rounded-xl p-4">
        {splitType === 'EQUAL' && (
          <SplitEqualForm
            members={members}
            totalAmount={totalAmount}
            selectedMemberIds={equalSelected}
            onToggleMember={(id) =>
              setEqualSelected((prev) =>
                prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
              )
            }
          />
        )}
        {splitType === 'UNEQUAL' && (
          <SplitUnequalForm
            members={members}
            totalAmount={totalAmount}
            splits={unequalSplits}
            onChange={(id, val) => setUnequalSplits((prev) => ({ ...prev, [id]: val }))}
          />
        )}
        {splitType === 'PERCENTAGE' && (
          <SplitPercentageForm
            members={members}
            totalAmount={totalAmount}
            percentages={percentages}
            onChange={(id, val) => setPercentages((prev) => ({ ...prev, [id]: val }))}
          />
        )}
        {splitType === 'SHARE' && (
          <SplitShareForm
            members={members}
            totalAmount={totalAmount}
            shares={shareValues}
            onChange={(id, val) => setShareValues((prev) => ({ ...prev, [id]: val }))}
          />
        )}
      </div>

      <button
        id="expense-submit"
        type="submit"
        disabled={isSubmitting}
        className="btn-primary w-full flex items-center justify-center gap-2 py-3"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            {submitLabel}
            <ChevronRight size={16} />
          </>
        )}
      </button>
    </form>
  )
}
