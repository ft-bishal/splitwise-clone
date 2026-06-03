import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import { Providers } from './providers'
import { Analytics } from "@vercel/analytics/react"

export const metadata: Metadata = {
  title: 'SplitEase — Split Expenses with Friends',
  description:
    'Track and split expenses with friends and groups. Know exactly who owes what and settle up easily.',
  keywords: 'expense splitting, splitwise, group expenses, bill splitting',
  authors: [{ name: 'SplitEase' }],
  openGraph: {
    title: 'SplitEase',
    description: 'Split expenses with friends easily',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                borderRadius: '10px',
                background: '#1e293b',
                color: '#f8fafc',
                fontSize: '14px',
                fontFamily: 'Inter, sans-serif',
              },
              success: {
                iconTheme: { primary: '#1CC29F', secondary: '#fff' },
              },
              error: {
                iconTheme: { primary: '#ff652f', secondary: '#fff' },
              },
            }}
          />
          <Analytics />
        </Providers>
      </body>
    </html>
  )
}
