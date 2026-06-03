# BUILD_PLAN.md

## 1. Product Research

### Studied Workflows
- **Group creation**: name, emoji, invite members by email
- **Add expense**: choose payer, total, split mode, who's included
- **Balance tracking**: per-group and overall net balance per user
- **Settle up**: record payment, reduce outstanding debt
- **Expense chat**: discuss individual expenses in real-time

### Simplified
- No receipt scanning
- No email notifications / push alerts
- No currency conversion (INR default)
- No mobile app (PWA-capable web)
- No friend graph (group-based only)

---

## 2. Architecture

### Why Next.js 14 App Router?
- Full-stack in one repo (API routes + pages)
- Vercel deployment is trivial (zero-config)
- React Server Components for fast initial load
- TypeScript first-class support

### Why Supabase (PostgreSQL)?
- Assignment requires relational DB
- Free tier sufficient for demo
- Supabase provides managed Postgres + direct URL support
- Prisma integrates seamlessly via connection pooler

### Why Pusher (not Socket.io)?
- Vercel is serverless — persistent WebSocket servers don't work
- Pusher abstracts WebSocket hosting; triggers work from serverless functions
- Free tier: 200k messages/day, 100 concurrent connections (plenty for demo)

### Why Prisma?
- Type-safe queries with auto-generated types from schema
- Migrations and push for schema management
- Decimal type for monetary precision

### Why React Query?
- Better caching and invalidation than SWR
- Built-in mutation handling with optimistic updates
- DevTools for debugging during development

---

## 3. Balance Algorithm

### Problem
Naïve approach: track every A→B debt separately. 3 people = up to 6 debt records.

### Solution: Simplified Debt Minimization (Greedy)
1. Compute `net[userId]` = what they paid − what they owe
2. Separate into creditors (net > 0) and debtors (net < 0)
3. Sort both by magnitude (descending)
4. Match largest debtor to largest creditor
5. Reduce both by `min(debtor, creditor)`
6. Repeat

**Result**: Minimum transactions required to clear all debts.

**Example**: A owes B ₹200, B owes C ₹200, C owes A ₹200 → Net = 0 for all → 0 transactions needed.

---

## 4. Split Type Design

| Type | User Input | Backend Calculates |
|---|---|---|
| EQUAL | Select participants | amount / count per person |
| UNEQUAL | Amount per person | Validates sum = total |
| PERCENTAGE | % per person | Validates sum = 100%, calculates amounts |
| SHARE | Integer shares per person | Proportional amounts |

Validation happens both client-side (real-time) and server-side (API).

---

## 5. Auth Design

### Why Credentials (not OAuth)?
- OAuth requires app registration (Google/GitHub) — adds setup complexity for demo
- Credentials with bcrypt is simpler for an internship submission
- JWT strategy works with Vercel (stateless, no session DB needed)

### Session Extension
NextAuth v5 `session.user.id` is added via JWT callback:
```typescript
callbacks: {
  jwt({ token, user }) { if (user) token.id = user.id; return token },
  session({ session, token }) { session.user.id = token.id; return session }
}
```

---

## 6. Real-time Design

### Channel Naming
`expense-chat-{expenseId}` — scoped to individual expense

### Event
`new-message` — triggered server-side after DB insert

### Client Handling
```typescript
useEffect(() => {
  const channel = pusherClient.subscribe(`expense-chat-${expenseId}`)
  channel.bind('new-message', (msg) => {
    setMessages(prev => prev.some(m => m.id === msg.id) ? prev : [...prev, msg])
  })
  return () => pusherClient.unsubscribe(`expense-chat-${expenseId}`)
}, [expenseId])
```

Deduplication prevents echo when the sender also receives their own message via Pusher.

---

## 7. Trade-offs Made

| Trade-off | Decision | Reason |
|---|---|---|
| No pagination UI | Hardcoded 20/page | Time constraint |
| URL-based avatars | No image upload | No S3/CDN setup needed |
| No unit tests | Manual testing only | Time constraint |
| No optimistic updates | Full refetch on mutation | Simpler, safer |
| INR hardcoded | Default currency | Assignment context |
| No email verification | Trust email on register | Demo app simplification |

---

## 8. AI Collaboration

- **AI Tool**: Claude (Anthropic) via Antigravity IDE
- **Approach**: Pre-defined all requirements upfront to avoid back-and-forth
- **What AI built**: 100% of the code (schema, API, components, pages, docs)
- **Human oversight**: Architecture decisions, UX design, requirement scoping
- **AI_CONTEXT.md**: Maintained automatically to document all decisions

---

## 9. Files Generated (100% by AI)

```
prisma/schema.prisma
lib/prisma.ts, auth.ts, pusher.ts, pusher-client.ts, balance.ts, validations.ts, utils.ts
types/index.ts
middleware.ts
app/layout.tsx, page.tsx, providers.tsx, globals.css
app/(auth)/layout.tsx, login/page.tsx, register/page.tsx
app/(dashboard)/layout.tsx, dashboard/page.tsx, groups/page.tsx, groups/new/page.tsx
app/(dashboard)/groups/[groupId]/page.tsx
app/(dashboard)/expenses/[expenseId]/page.tsx
app/(dashboard)/profile/page.tsx
app/api/auth/register/route.ts, [...nextauth]/route.ts
app/api/users/route.ts, balances/route.ts, profile/route.ts, password/route.ts
app/api/groups/route.ts, [groupId]/route.ts
app/api/groups/[groupId]/members/route.ts, [userId]/route.ts
app/api/groups/[groupId]/expenses/route.ts, balances/route.ts, settlements/route.ts
app/api/expenses/[expenseId]/route.ts, messages/route.ts
components/layout/Sidebar.tsx, Header.tsx, MobileNav.tsx
components/groups/GroupCard.tsx, GroupForm.tsx, MemberList.tsx, InviteMemberModal.tsx
components/expenses/ExpenseCard.tsx, ExpenseForm.tsx
components/expenses/SplitEqualForm.tsx, SplitUnequalForm.tsx, SplitPercentageForm.tsx, SplitShareForm.tsx
components/expenses/ExpenseChat.tsx
components/balances/BalanceSummary.tsx, GroupBalanceTable.tsx, SettleUpModal.tsx
components/shared/UserAvatar.tsx, CurrencyDisplay.tsx, EmptyState.tsx, LoadingSkeleton.tsx
hooks/useGroups.ts, useExpenses.ts, useBalances.ts
tailwind.config.ts, .env.example, README.md, AI_CONTEXT.md, BUILD_PLAN.md
```
