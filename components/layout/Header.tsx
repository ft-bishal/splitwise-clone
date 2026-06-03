'use client'

import { useSession } from 'next-auth/react'
import { Bell } from 'lucide-react'
import { UserAvatar } from '@/components/shared/UserAvatar'
import Link from 'next/link'

type HeaderProps = {
  title?: string
}

export function Header({ title = 'SplitEase' }: HeaderProps) {
  const { data: session } = useSession()

  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 lg:px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {/* Mobile: show app name */}
        <h1 className="lg:hidden text-base font-bold text-slate-900">{title}</h1>
        <h2 className="hidden lg:block text-base font-semibold text-slate-800">{title}</h2>
      </div>

      <div className="flex items-center gap-3">
        <Link
          href="/profile"
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          {session?.user && (
            <>
              <UserAvatar
                name={session.user.name || 'User'}
                avatarUrl={session.user.image}
                size="sm"
              />
              <span className="hidden sm:block text-sm font-medium text-slate-700">
                {session.user.name?.split(' ')[0]}
              </span>
            </>
          )}
        </Link>
      </div>
    </header>
  )
}
