import { Expense, ExpenseSplit, Settlement } from '@prisma/client'

export type ExpenseWithSplits = Expense & {
  splits: ExpenseSplit[]
}

export type BalanceTransaction = {
  from: string
  to: string
  amount: number
}

/**
 * Simplified Debt Minimization Algorithm
 *
 * 1. Calculate net balance for each user:
 *    netBalance[user] = what they PAID - what they OWE
 *    Positive = they are owed money (creditor)
 *    Negative = they owe money (debtor)
 *
 * 2. Factor in settlements already made.
 *
 * 3. Greedy matching: largest debtor pays largest creditor first.
 *    This minimizes the number of transactions needed.
 */
export function calculateGroupBalances(
  expenses: ExpenseWithSplits[],
  settlements: Settlement[]
): BalanceTransaction[] {
  const net: Record<string, number> = {}

  // Add up what each person paid
  for (const expense of expenses) {
    net[expense.paidById] = (net[expense.paidById] || 0) + Number(expense.amount)
  }

  // Subtract what each person owes (from splits)
  for (const expense of expenses) {
    for (const split of expense.splits) {
      net[split.userId] = (net[split.userId] || 0) - Number(split.amount)
    }
  }

  // Factor in existing settlements
  for (const s of settlements) {
    net[s.payerId] = (net[s.payerId] || 0) + Number(s.amount)
    net[s.payeeId] = (net[s.payeeId] || 0) - Number(s.amount)
  }

  // Separate creditors (net > 0, owed money) and debtors (net < 0, owe money)
  const creditors: Array<[string, number]> = Object.entries(net)
    .filter(([, v]) => v > 0.01)
    .sort((a, b) => b[1] - a[1])

  const debtors: Array<[string, number]> = Object.entries(net)
    .filter(([, v]) => v < -0.01)
    .map(([k, v]) => [k, Math.abs(v)] as [string, number])
    .sort((a, b) => b[1] - a[1])

  const transactions: BalanceTransaction[] = []

  let ci = 0
  let di = 0

  while (ci < creditors.length && di < debtors.length) {
    const [creditorId, creditAmount] = creditors[ci]
    const [debtorId, debtAmount] = debtors[di]

    const settleAmount = Math.min(creditAmount, debtAmount)

    if (settleAmount > 0.01) {
      transactions.push({
        from: debtorId,
        to: creditorId,
        amount: Math.round(settleAmount * 100) / 100,
      })
    }

    creditors[ci][1] -= settleAmount
    debtors[di][1] -= settleAmount

    if (creditors[ci][1] < 0.01) ci++
    if (debtors[di][1] < 0.01) di++
  }

  return transactions
}

/**
 * Calculate overall balance across ALL groups for a single user.
 * Returns { totalOwed: number, totalOwe: number, netBalance: number }
 */
export function calculateUserOverallBalance(
  allGroupExpenses: ExpenseWithSplits[],
  allSettlements: Settlement[],
  userId: string
): { totalOwed: number; totalOwe: number; netBalance: number } {
  let totalOwed = 0 // others owe this user
  let totalOwe = 0  // this user owes others

  // What this user paid vs what they owe
  for (const expense of allGroupExpenses) {
    if (expense.paidById === userId) {
      // They paid — others owe them for the non-self splits
      for (const split of expense.splits) {
        if (split.userId !== userId) {
          totalOwed += Number(split.amount)
        }
      }
    } else {
      // Someone else paid — check if this user has a split
      const mySplit = expense.splits.find((s) => s.userId === userId)
      if (mySplit) {
        totalOwe += Number(mySplit.amount)
      }
    }
  }

  // Adjust for settlements
  for (const s of allSettlements) {
    if (s.payerId === userId) {
      // User paid someone → reduces what they owe
      totalOwe -= Number(s.amount)
    } else if (s.payeeId === userId) {
      // User received payment → reduces what they are owed
      totalOwed -= Number(s.amount)
    }
  }

  totalOwed = Math.max(0, totalOwed)
  totalOwe = Math.max(0, totalOwe)

  return {
    totalOwed: Math.round(totalOwed * 100) / 100,
    totalOwe: Math.round(totalOwe * 100) / 100,
    netBalance: Math.round((totalOwed - totalOwe) * 100) / 100,
  }
}
