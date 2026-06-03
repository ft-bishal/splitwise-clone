import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sign In — SplitEase',
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-brand-100 flex items-center justify-center px-4 py-12">
      {children}
    </div>
  )
}
