'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { createGroupSchema, type CreateGroupInput } from '@/lib/validations'

const EMOJI_OPTIONS = ['💰', '🍕', '🏠', '✈️', '🎮', '🏋️', '🛒', '🎂', '🚗', '🏖️', '🎵', '📚']

type GroupFormProps = {
  defaultValues?: Partial<CreateGroupInput>
  onSubmit: (data: CreateGroupInput) => Promise<void>
  isSubmitting?: boolean
  submitLabel?: string
}

export function GroupForm({
  defaultValues = { emoji: '💰' },
  onSubmit,
  isSubmitting,
  submitLabel = 'Create Group',
}: GroupFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateGroupInput>({
    resolver: zodResolver(createGroupSchema),
    defaultValues,
  })

  const selectedEmoji = watch('emoji')

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Emoji picker */}
      <div>
        <label className="label">Group Icon</label>
        <div className="flex flex-wrap gap-2">
          {EMOJI_OPTIONS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => setValue('emoji', emoji)}
              className={`w-10 h-10 rounded-lg text-xl flex items-center justify-center transition-all duration-150 ${selectedEmoji === emoji
                  ? 'bg-brand-primary/10 ring-2 ring-brand-primary scale-110'
                  : 'bg-slate-50 hover:bg-brand-light hover:scale-105'
                }`}
            >
              {emoji}
            </button>
          ))}
        </div>
        <input type="hidden" {...register('emoji')} />
      </div>

      <div>
        <label htmlFor="group-name" className="label">
          Group Name <span className="text-red-400">*</span>
        </label>
        <input
          id="group-name"
          type="text"
          placeholder="e.g. Goa Trip 2024"
          className="input-field"
          {...register('name')}
        />
        {errors.name && (
          <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="group-description" className="label">
          Description <span className="text-slate-400 font-normal">(optional)</span>
        </label>
        <textarea
          id="group-description"
          placeholder="What is this group for?"
          className="input-field resize-none"
          rows={3}
          {...register('description')}
        />
        {errors.description && (
          <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>
        )}
      </div>

      <button
        id="group-submit"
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
          submitLabel
        )}
      </button>
    </form>
  )
}
