import type { NextAuthConfig } from 'next-auth'

export const authConfig = {
  providers: [], // Providers added in auth.ts to avoid Edge Runtime issues
  session: { strategy: 'jwt' },
  callbacks: {
    jwt({ token, user }) {
      if (user && user.id) token.id = user.id
      return token
    },
    session({ session, token }) {
      if (session.user) session.user.id = token.id as string
      return session
    },
  },
  pages: { signIn: '/login' },
} satisfies NextAuthConfig
