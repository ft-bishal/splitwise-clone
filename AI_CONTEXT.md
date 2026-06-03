# AI_CONTEXT.md — SplitEase (Splitwise Clone)

> This document is maintained automatically during the build to help any AI or developer fully understand and reproduce this codebase.

---

## Product Understanding

Splitwise is an expense-splitting app that helps groups of people track shared expenses and settle debts. Core workflows:

1. **Create group** → invite members
2. **Add expense** → choose who paid, how to split
3. **View balances** → simplified debt graph (A owes B ₹X)
4. **Settle up** → record payments, balance zeroed
5. **Chat** → comment on specific expenses in real-time

---

## Product Scope (MVP)

### ✅ In Scope
- User auth (register, login, JWT sessions)
- Group CRUD (create, read, update, delete)
- Member management (add by email, remove, role-based)
- Expense creation with 4 split types (equal, unequal, percentage, share)
- Expense detail + split breakdown
- Balance calculation using debt minimization algorithm
- Settle up (record payments, update balances)
- Real-time per-expense chat via Pusher
- Profile management (name, avatar, password)
- Mobile-responsive layout

### ❌ Out of Scope (Simplified)
- Email notifications
- Receipt scanning / photo upload
- Currency conversion (INR default only)
- Complex friend networks (group-based only)
- Mobile native app
- Export to CSV
- Public groups / invite links

---

## Implementation Decisions

| Decision | Rationale |
|---|---|
| Next.js 14 App Router | Single codebase for FE + BE, Vercel deployment |
| Credentials auth (no OAuth) | Simpler for internship scope; avoids OAuth setup friction |
| bcryptjs cost factor 12 | Industry standard; slightly slower = more secure |
| Prisma `Decimal` for money | Avoids floating-point errors in balance calculations |
| Greedy debt minimization | O(n log n), minimizes transaction count vs naive O(n²) |
| Pusher (not Socket.io) | Serverless compatible — works on Vercel (no persistent server) |
| React Query (not SWR) | Better devtools, prefetching, mutations |
| `Math.round(x*100)/100` everywhere | 2-decimal precision without Decimal.js dependency |
| INR as default currency | Assignment context (India-based internship) |

---

## Tech Stack

| Layer | Package | Version |
|---|---|---|
| Framework | next | 14.x |
| Language | TypeScript | 5.x |
| Auth | next-auth | beta (v5) |
| ORM | prisma | latest |
| Database | postgresql (Supabase) | - |
| Real-time | pusher / pusher-js | latest |
| State | @tanstack/react-query | latest |
| Forms | react-hook-form + zod | latest |
| Styling | tailwindcss | 3.x |
| Icons | lucide-react | latest |
| Toasts | react-hot-toast | latest |
| Dates | date-fns | latest |

---

## Database Schema

### User
- `id` — cuid(), primary key
- `name`, `email` (unique), `passwordHash`, `avatarUrl?`
- Relations: group memberships, expenses paid, expenses created, splits, messages, settlements

### Group
- `id`, `name`, `description?`, `emoji` (default 💰), `createdBy`
- Relations: creator (User), members (GroupMember[]), expenses, settlements

### GroupMember
- `groupId + userId` — unique composite
- `role: ADMIN | MEMBER`
- Cascade delete if group or user deleted

### Expense
- `amount: Decimal(10,2)`, `currency` (default INR)
- `splitType: EQUAL | UNEQUAL | PERCENTAGE | SHARE`
- `paidById`, `createdById`
- Relations: group, paidBy, createdBy, splits, messages

### ExpenseSplit
- Per-user split with `amount`, `percentage?`, `shares?`
- `@@unique([expenseId, userId])` — one split per user per expense

### Message
- Simple `content: String` tied to expense + user

### Settlement
- `payerId → payeeId`, `amount`, `note?`
- Grouped by `groupId`

---

## API Design

### Request/Response Pattern
All APIs return `{ data: T }` on success or `{ error: string }` on failure.

### Auth
```
POST /api/auth/register    { name, email, password } → { user }
POST /api/auth/[...nextauth]  NextAuth handlers
```

### Groups
```
GET    /api/groups          → Group[] with members + expense count
POST   /api/groups          → { name, description, emoji }
GET    /api/groups/:id      → Group with members + 20 recent expenses
PUT    /api/groups/:id      → partial update (admin only)
DELETE /api/groups/:id      → cascade delete (admin only)
POST   /api/groups/:id/members   → { email } (add by email)
DELETE /api/groups/:id/members/:userId → balance check + remove
GET    /api/groups/:id/expenses  → paginated (20/page)
POST   /api/groups/:id/expenses  → create with split calculation
GET    /api/groups/:id/balances  → simplified debt graph
GET    /api/groups/:id/settlements → list
POST   /api/groups/:id/settlements → { payeeId, amount, note }
```

### Expenses
```
GET    /api/expenses/:id           → full detail + splits + messages
PUT    /api/expenses/:id           → update (creator or admin)
DELETE /api/expenses/:id           → delete (creator or admin)
GET    /api/expenses/:id/messages  → message list
POST   /api/expenses/:id/messages  → send + Pusher trigger
```

### Users
```
GET    /api/users?search=   → search by name/email (≥2 chars)
GET    /api/users/balances  → overall + per-group balance
PATCH  /api/users/profile   → name, avatarUrl
PATCH  /api/users/password  → currentPassword, newPassword
```

---

## Frontend Structure

### Routing
```
/ → redirects to /dashboard
/login → LoginPage
/register → RegisterPage
/dashboard → DashboardPage (overall balance + recent expenses)
/groups → GroupsPage (searchable grid)
/groups/new → NewGroupPage
/groups/[id] → GroupDetailPage (4 tabs)
/expenses/[id] → ExpenseDetailPage + chat
/profile → ProfilePage (profile + password tabs)
```

### State Management
- **React Query**: all server state (groups, expenses, balances)
- **Local state**: modals, form visibility, tab selection
- **NextAuth session**: user identity

### Component Architecture
```
Layout: Sidebar (desktop) + MobileNav (mobile) + Header
Groups: GroupCard → link to detail; GroupForm; InviteMemberModal
Expenses: ExpenseCard → link to detail; ExpenseForm (master) → 4 split sub-forms; ExpenseChat
Balances: BalanceSummary; GroupBalanceTable; SettleUpModal
Shared: UserAvatar (initials fallback + hash color); CurrencyDisplay; EmptyState; LoadingSkeleton
```

---

## Balance Algorithm

File: `lib/balance.ts`

```
1. Build net[userId] = sum(paid) - sum(owed via splits)
2. Apply settlements: payer += amount, payee -= amount
3. creditors = users where net > 0.01
4. debtors = users where net < -0.01
5. Greedy: largest debtor pays largest creditor
6. Repeat until all settled
```

This minimizes the number of transactions needed (e.g., 3 people → at most 2 payments instead of 6).

---

## Real-time Chat

- Channel: `expense-chat-{expenseId}`
- Event: `new-message` (triggered on POST /api/expenses/:id/messages)
- Payload: full message object with user info
- Client deduplicates by message ID to avoid echo

---

## Deployment Plan

### 1. Database (Supabase)
1. Create project, region ap-south-1
2. Get `DATABASE_URL` (port 6543 pooler) and `DIRECT_URL` (port 5432)
3. `npx prisma db push`

### 2. Real-time (Pusher)
1. Create app, cluster ap2
2. Get App ID, Key, Secret

### 3. App (Vercel)
1. GitHub repo → Vercel import
2. Set env vars (all from .env.local)
3. Change NEXTAUTH_URL to Vercel domain
4. Auto-deploy on push

---

## Trade-offs

| Area | Decision | Alternative |
|---|---|---|
| No email OTP | Simpler credentials auth | Magic links (more UX) |
| Pagination 20/page | Simpler, good enough | Infinite scroll |
| INR default | Assignment context | Multi-currency with conversion |
| No image upload | URL-based avatars | S3/Cloudinary upload |
| No unit tests | Time constraints | Jest + Testing Library |
| Greedy balance | O(n log n) | ILP optimization (overkill) |

---

## Known Limitations

1. **No pagination UI** — only first 20 expenses shown in group detail
2. **No real-time balance updates** — requires page refresh after settle
3. **Email search minimum 2 chars** — debounce not implemented
4. **Percentage rounding** — may accumulate ₹0.01 discrepancy
5. **No soft delete** — deleting group is permanent

---

## Build Log

| Timestamp | Phase | Action |
|---|---|---|
| 2026-06-03 00:46 | Phase 1 | Scaffolded Next.js 14 app |
| 2026-06-03 00:47 | Phase 2 | Wrote Prisma schema, foundation libs, middleware |
| 2026-06-03 00:48 | Phase 3 | All API routes (auth, users, groups, expenses, messages) |
| 2026-06-03 00:49 | Phase 4 | All UI components (layout, groups, expenses, balances, shared) |
| 2026-06-03 00:50 | Phase 5 | All pages (auth, dashboard, groups, expense detail, profile) |
| 2026-06-03 00:51 | Phase 6 | Custom hooks (useGroups, useExpenses, useBalances) |
| 2026-06-03 00:52 | Phase 7 | README.md, AI_CONTEXT.md, BUILD_PLAN.md |
