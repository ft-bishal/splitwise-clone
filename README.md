# SplitEase — Splitwise Clone

A full-stack expense-splitting application built with Next.js 14, PostgreSQL (Supabase), and real-time chat via Pusher.

## 🌐 Live App
> [https://splitwise-clone-ivory.vercel.app](https://splitwise-clone-ivory.vercel.app)

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router, TypeScript) |
| Styling | Tailwind CSS + custom design system |
| Auth | NextAuth.js v5 (Credentials + JWT) |
| ORM | Prisma |
| Database | PostgreSQL via Supabase |
| Real-time | Pusher (expense chat) |
| State | Zustand + React Query |
| Forms | React Hook Form + Zod |
| Deployment | Vercel + Supabase |
| AI Used | Claude (Anthropic) via Antigravity IDE |

## ✅ Features

- **Auth**: User registration + login with email/password, JWT sessions
- **Groups**: Create, manage, and delete expense groups with emoji
- **Members**: Add members by email, remove with unsettled-balance guard
- **Expenses**: Add expenses with 4 split modes (equal, unequal, percentage, share)
- **Balances**: Simplified debt minimization algorithm, group and overall views
- **Settle Up**: Record payments, view settlement history
- **Real-time Chat**: Per-expense chat powered by Pusher WebSockets
- **Profile**: Edit name, avatar URL, change password
- **Mobile**: Responsive layout with bottom nav bar

## 🚀 Local Setup

### Prerequisites
- Node.js 18+
- Supabase account (free tier)
- Pusher account (free tier)

### Steps

```bash
# 1. Clone
git clone <repo-url>
cd splitwise-clone

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env.local
# Fill in all values in .env.local

# 4. Push database schema
npx prisma db push

# 5. Start dev server
npm run dev

# 6. Open app
open http://localhost:3000
```

### Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | Supabase pooler connection string (port 6543) |
| `DIRECT_URL` | Supabase direct connection string (port 5432) |
| `NEXTAUTH_URL` | App URL (http://localhost:3000 for dev) |
| `NEXTAUTH_SECRET` | Random secret: `openssl rand -base64 32` |
| `PUSHER_APP_ID` | Pusher App ID |
| `PUSHER_SECRET` | Pusher Secret |
| `NEXT_PUBLIC_PUSHER_KEY` | Pusher Key (public) |
| `NEXT_PUBLIC_PUSHER_CLUSTER` | Pusher Cluster (e.g., ap2) |

## 🗄️ Deployment

### Supabase (Database)
1. Create project at [supabase.com](https://supabase.com)
2. Region: `ap-south-1` (Mumbai)
3. Copy `DATABASE_URL` and `DIRECT_URL` from Settings → Database
4. Run `npx prisma db push` to create tables

### Pusher (Real-time)
1. Create app at [pusher.com](https://pusher.com)
2. Cluster: `ap2`
3. Copy App ID, Key, Secret

### Vercel (Frontend + Backend)
1. Push to GitHub
2. Import at [vercel.com](https://vercel.com)
3. Add all environment variables
4. Change `NEXTAUTH_URL` to your Vercel URL
5. Deploy

## 📂 Project Structure

```
app/
  (auth)/         — login, register pages
  (dashboard)/    — protected dashboard pages
  api/            — Next.js API routes
components/
  layout/         — Sidebar, Header, MobileNav
  groups/         — GroupCard, GroupForm, MemberList, InviteMemberModal
  expenses/       — ExpenseCard, ExpenseForm, SplitForms, ExpenseChat
  balances/       — BalanceSummary, GroupBalanceTable, SettleUpModal
  shared/         — UserAvatar, CurrencyDisplay, EmptyState, LoadingSkeleton
hooks/            — useGroups, useExpenses, useBalances
lib/              — prisma, auth, pusher, balance algorithm, validations
types/            — shared TypeScript types
prisma/           — schema.prisma
```

## 📋 Manual Test Cases

| Feature | Steps | Expected |
|---|---|---|
| Register | Fill form, submit | Redirect to dashboard |
| Login | Email + password | JWT session, redirect |
| Create group | New group form | Appears in groups list |
| Add expense (equal) | Add ₹1200, 3 members | ₹400 each |
| Add expense (percentage) | 50/30/20 | Correct amounts |
| Real-time chat | Open expense, send message from two tabs | Both see instantly |
| Settle up | Click settle, confirm | Balance updates |
| Remove member | Admin removes member | Must have ₹0 balance |
| Delete group | Admin deletes | All data removed |

## 🔗 API Reference

### Auth
- `POST /api/auth/register` — { name, email, password }
- `POST /api/auth/[...nextauth]` — NextAuth handlers

### Groups
- `GET/POST /api/groups`
- `GET/PUT/DELETE /api/groups/[id]`
- `POST /api/groups/[id]/members`
- `DELETE /api/groups/[id]/members/[userId]`
- `GET/POST /api/groups/[id]/expenses`
- `GET /api/groups/[id]/balances`
- `GET/POST /api/groups/[id]/settlements`

### Expenses
- `GET/PUT/DELETE /api/expenses/[id]`
- `GET/POST /api/expenses/[id]/messages`

### Users
- `GET /api/users?search=` — search users
- `GET /api/users/balances` — overall balance
- `PATCH /api/users/profile` — update profile
- `PATCH /api/users/password` — change password
