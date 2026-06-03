'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { X, UserPlus, Loader2, Search } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { addMemberSchema, type AddMemberInput } from '@/lib/validations'
import { UserAvatar } from '@/components/shared/UserAvatar'

type InviteMemberModalProps = {
  groupId: string
  onClose: () => void
  onMemberAdded: (member: { id: string; userId: string; role: 'ADMIN' | 'MEMBER'; joinedAt: string; user: { id: string; name: string; email: string; avatarUrl: string | null } }) => void
}

export function InviteMemberModal({
  groupId,
  onClose,
  onMemberAdded,
}: InviteMemberModalProps) {
  const [searchResults, setSearchResults] = useState<
    Array<{ id: string; name: string; email: string; avatarUrl: string | null }>
  >([])
  const [isSearching, setIsSearching] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AddMemberInput>({
    resolver: zodResolver(addMemberSchema),
  })

  const emailValue = watch('email')

  const handleSearch = async () => {
    if (!emailValue || emailValue.length < 2) return
    setIsSearching(true)
    try {
      const res = await axios.get(`/api/users?search=${emailValue}`)
      setSearchResults(res.data.data || [])
    } finally {
      setIsSearching(false)
    }
  }

  const onSubmit = async (data: AddMemberInput) => {
    try {
      const res = await axios.post(`/api/groups/${groupId}/members`, data)
      onMemberAdded(res.data.data)
      toast.success(`${res.data.data.user.name} added to group!`)
      onClose()
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.error || 'Failed to add member')
      }
    }
  }

  const handleSelectUser = (email: string) => {
    // Set email via react-hook-form
    const emailInput = document.getElementById('invite-email') as HTMLInputElement
    if (emailInput) {
      emailInput.value = email
      emailInput.dispatchEvent(new Event('input', { bubbles: true }))
    }
    setSearchResults([])
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-scale-in">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-brand-primary" />
            <h2 className="font-semibold text-slate-900">Invite Member</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
          <div>
            <label htmlFor="invite-email" className="label">
              Email address
            </label>
            <div className="flex gap-2">
              <input
                id="invite-email"
                type="email"
                placeholder="friend@example.com"
                className="input-field flex-1"
                {...register('email')}
              />
              <button
                type="button"
                onClick={handleSearch}
                disabled={isSearching}
                className="px-3 py-2 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors text-slate-600"
              >
                {isSearching ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Search size={16} />
                )}
              </button>
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
            )}
          </div>

          {/* Search results */}
          {searchResults.length > 0 && (
            <div className="border border-slate-100 rounded-xl overflow-hidden">
              {searchResults.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => handleSelectUser(user.email)}
                  className="flex items-center gap-3 p-3 w-full hover:bg-slate-50 transition-colors text-left"
                >
                  <UserAvatar name={user.name} avatarUrl={user.avatarUrl} size="sm" />
                  <div>
                    <p className="text-sm font-medium text-slate-900">{user.name}</p>
                    <p className="text-xs text-slate-400">{user.email}</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1 py-2.5"
            >
              Cancel
            </button>
            <button
              id="invite-submit"
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex-1 py-2.5 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Adding...
                </>
              ) : (
                'Add Member'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
