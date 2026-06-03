'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import {
  LayoutDashboard,
  Users,
  PlusCircle,
  User,
  LogOut,
  Receipt,
  Wallet,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { UserAvatar } from '@/components/shared/UserAvatar'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/groups', label: 'Groups', icon: Users },
]

export function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-100 h-screen sticky top-0 z-30">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-100">
        <div className="w-9 h-9 bg-brand-primary rounded-xl flex items-center justify-center shadow-sm">
          <Wallet className="w-5 h-5 text-white" />
        </div>
        <div>
          <span className="text-lg font-bold text-slate-900">SplitEase</span>
          <p className="text-xs text-slate-400 -mt-0.5">Expense Splitter</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                isActive ? 'sidebar-link-active' : 'sidebar-link'
              )}
            >
              <Icon className="w-4.5 h-4.5 flex-shrink-0" size={18} />
              {label}
            </Link>
          )
        })}

        <div className="pt-3 border-t border-slate-100 mt-3">
          <Link
            href="/groups/new"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-brand-primary text-white hover:bg-brand-dark font-medium text-sm transition-all duration-150 group"
          >
            <PlusCircle className="w-4.5 h-4.5 flex-shrink-0" size={18} />
            New Group
          </Link>
        </div>
      </nav>

      {/* User section */}
      <div className="px-3 py-4 border-t border-slate-100 space-y-1">
        <Link
          href="/profile"
          className={cn(pathname === '/profile' ? 'sidebar-link-active' : 'sidebar-link')}
        >
          <User size={18} />
          Profile
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="sidebar-link w-full text-left text-red-500 hover:bg-red-50 hover:text-red-600"
        >
          <LogOut size={18} />
          Sign Out
        </button>

        {session?.user && (
          <div className="flex items-center gap-3 px-3 py-2 mt-2 bg-slate-50 rounded-lg">
            <UserAvatar
              name={session.user.name || 'User'}
              avatarUrl={session.user.image}
              size="sm"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-900 truncate">
                {session.user.name}
              </p>
              <p className="text-xs text-slate-400 truncate">{session.user.email}</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
