'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { Trash2, Crown, UserMinus } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { UserAvatar } from '@/components/shared/UserAvatar'

type Member = {
  id: string
  userId: string
  role: 'ADMIN' | 'MEMBER'
  joinedAt: string
  user: { id: string; name: string; email: string; avatarUrl: string | null }
}

type MemberListProps = {
  members: Member[]
  groupId: string
  currentUserRole: 'ADMIN' | 'MEMBER'
  onMemberRemoved: (userId: string) => void
}

export function MemberList({
  members,
  groupId,
  currentUserRole,
  onMemberRemoved,
}: MemberListProps) {
  const { data: session } = useSession()
  const [removing, setRemoving] = useState<string | null>(null)

  const handleRemove = async (userId: string, userName: string) => {
    const isSelf = userId === session?.user?.id
    const label = isSelf ? 'leave this group' : `remove ${userName}`

    if (!confirm(`Are you sure you want to ${label}?`)) return

    setRemoving(userId)
    try {
      await axios.delete(`/api/groups/${groupId}/members/${userId}`)
      toast.success(isSelf ? 'You left the group' : `${userName} removed`)
      onMemberRemoved(userId)
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.error || 'Failed to remove member')
      }
    } finally {
      setRemoving(null)
    }
  }

  return (
    <div className="space-y-2">
      {members.map((member) => {
        const isSelf = member.userId === session?.user?.id
        const canRemove = currentUserRole === 'ADMIN' || isSelf

        return (
          <div
            key={member.id}
            className="flex items-center gap-3 p-3 rounded-xl bg-surface-secondary hover:bg-slate-50 transition-colors"
          >
            <UserAvatar
              name={member.user.name}
              avatarUrl={member.user.avatarUrl}
              size="md"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-medium text-slate-900 text-sm">
                  {member.user.name}
                  {isSelf && (
                    <span className="text-slate-400 font-normal ml-1">(you)</span>
                  )}
                </span>
                {member.role === 'ADMIN' && (
                  <Crown size={12} className="text-amber-500 flex-shrink-0" />
                )}
              </div>
              <p className="text-xs text-slate-400">{member.user.email}</p>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  member.role === 'ADMIN'
                    ? 'bg-amber-50 text-amber-600'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {member.role}
              </span>

              {canRemove && (
                <button
                  onClick={() => handleRemove(member.userId, member.user.name)}
                  disabled={removing === member.userId}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                  title={isSelf ? 'Leave group' : 'Remove member'}
                >
                  {isSelf ? <UserMinus size={14} /> : <Trash2 size={14} />}
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
