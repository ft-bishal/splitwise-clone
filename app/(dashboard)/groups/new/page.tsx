'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import toast from 'react-hot-toast'
import { ArrowLeft } from 'lucide-react'
import { GroupForm } from '@/components/groups/GroupForm'
import type { CreateGroupInput } from '@/lib/validations'

export default function NewGroupPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (data: CreateGroupInput) => {
    setIsSubmitting(true)
    try {
      const res = await axios.post('/api/groups', data)
      toast.success(`Group "${data.name}" created!`)
      router.push(`/groups/${res.data.data.id}`)
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.error || 'Failed to create group')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Link
          href="/groups"
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <h1 className="text-xl font-bold text-slate-900">Create New Group</h1>
      </div>

      <div className="card">
        <GroupForm onSubmit={handleSubmit} isSubmitting={isSubmitting} submitLabel="Create Group" />
      </div>
    </div>
  )
}
