# Application Development Prompts

This file documents the key prompts used with Antigravity IDE (Claude) to build and debug the Splitwise Clone application.

## 1. Initial Mega Prompt (App Generation)
Used to scaffold the entire application, database, and logic.

```
Build a modern Splitwise clone using Next.js 14, Tailwind CSS, Prisma, and PostgreSQL (via Supabase). The application must include full user authentication (NextAuth.js v5), group creation, adding members via email, and adding expenses with different split modes (equally, unequally, by percentages, or by shares). It should also include a real-time chat feature per expense using Pusher WebSockets. Include a debt-simplification algorithm to minimize the number of transactions needed to settle up between group members. Provide a beautiful, responsive UI resembling modern fintech apps, complete with empty states, loading skeletons, and toast notifications.
```

## 2. Debugging Next.js 14 Dynamic Route Params
Used to fix a runtime error when accessing dynamic routes.

```
In app/(dashboard)/groups/[groupId]/page.tsx, the params type is wrong for Next.js 14.

Change line 38-40 from:
  params: Promise<{ groupId: string }>
  }) {
  const { groupId } = use(params)

To:
  params: { groupId: string }
  }) {
  const { groupId } = params

Also search the entire codebase for any other page that uses:
  params: Promise<{
  const { ... } = use(params)

And apply the same fix to ALL of them — this same bug will exist in every dynamic route page such as:
- app/(dashboard)/groups/[groupId]/page.tsx
- app/(dashboard)/expenses/[expenseId]/page.tsx
- Any other [paramName] route pages

Replace all occurrences. In Next.js 14, params is a plain object, not a Promise.
```

## 3. Debugging Silent Form Submission Failures
Used to fix the "Add Expense" button silently failing to submit.

```
The "Add Expense" button is not making any API request at all.
The Network tab shows no POST request is being fired when the button is clicked.
This means the form submit handler is crashing silently on the frontend.

Please check and fix all of the following:

1. Open the ExpenseForm component — find the onSubmit handler function.
   Check if there is a try/catch block swallowing errors silently.
   Add console.error logging inside the catch block.

2. Check if React Hook Form's handleSubmit is properly connected 
   to the form's onSubmit. If the form has validation errors, 
   handleSubmit silently blocks submission. Log formState.errors 
   to console to see if validation is blocking it.

3. The splits array being sent to the API — check if it's being 
   constructed correctly before submission. If it's empty or 
   malformed, Zod validation may be rejecting it silently.

4. Add a console.log("Submit clicked", data) as the very first 
   line inside the onSubmit handler so we can confirm if 
   handleSubmit is even firing.
```

## 4. Debugging Vercel Build Failure (React Import)
Used to fix a hard build failure on Vercel caused by a malformed import.

```
The Vercel production build is failing with this error:

File: app/(dashboard)/expenses/[expenseId]/page.tsx
Error: Expected ',', got 'string literal (react, 'react')'
Line 3: import  from 'react'

The import statement on line 3 is broken — it is missing the 
named imports between "import" and "from 'react'".

Please:
1. Open app/(dashboard)/expenses/[expenseId]/page.tsx
2. Fix line 3 — restore the correct named imports from react 
   that this file needs (check what hooks/functions are used 
   in the file: useState, useEffect, use, etc.)
3. Also scan ALL other files for any other broken import 
   statements that have "import  from" with nothing between them
4. Once fixed, run: npm run build
   Make sure it passes with zero errors locally before redeploying
```
