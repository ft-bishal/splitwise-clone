'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Users, PlusCircle, User } from 'lucide-react'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/groups', label: 'Groups', icon: Users },
  { href: '/groups/new', label: 'Add', icon: PlusCircle, isAction: true },
  { href: '/profile', label: 'Profile', icon: User },
]

export function MobileNav() {
  const pathname = usePathname()

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-100 safe-area-pb">
      <div className="flex items-center justify-around px-2 py-1">
        {tabs.map(({ href, label, icon: Icon, isAction }) => {
          const isActive = pathname === href || (href !== '/groups/new' && pathname.startsWith(href + '/'))

          if (isAction) {
            return (
              <Link
                key={href}
                href={href}
                className="flex flex-col items-center gap-0.5 p-2 -mt-5"
              >
                <div className="w-12 h-12 bg-brand-primary rounded-full flex items-center justify-center shadow-lg shadow-brand-primary/30">
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </Link>
            )
          }

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex flex-col items-center gap-0.5 p-2 rounded-lg transition-colors min-w-0',
                isActive ? 'text-brand-primary' : 'text-slate-400'
              )}
            >
              <Icon
                className={cn('w-5 h-5', isActive ? 'text-brand-primary' : 'text-slate-400')}
              />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
