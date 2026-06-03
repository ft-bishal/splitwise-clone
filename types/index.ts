import { GroupMemberRole, SplitType } from '@prisma/client'

// ── Re-export Prisma enums for convenience ────────────────────────────────────
export { GroupMemberRole, SplitType }

// ── Base types ────────────────────────────────────────────────────────────────

export type UserBasic = {
  id: string
  name: string
  email: string
  avatarUrl: string | null
}

export type GroupWithDetails = {
  id: string
  name: string
  description: string | null
  emoji: string
  createdBy: string
  createdAt: Date
  updatedAt: Date
  members: GroupMemberWithUser[]
  _count?: { expenses: number }
}

export type GroupMemberWithUser = {
  id: string
  groupId: string
  userId: string
  role: GroupMemberRole
  joinedAt: Date
  user: UserBasic
}

export type ExpenseWithDetails = {
  id: string
  groupId: string
  description: string
  amount: string // Decimal serialized as string from JSON
  currency: string
  paidById: string
  splitType: SplitType
  createdById: string
  createdAt: Date
  updatedAt: Date
  isSettled: boolean
  paidBy: UserBasic
  createdBy: UserBasic
  splits: ExpenseSplitWithUser[]
  _count?: { messages: number }
}

export type ExpenseSplitWithUser = {
  id: string
  expenseId: string
  userId: string
  amount: string
  percentage: string | null
  shares: number | null
  isSettled: boolean
  user: UserBasic
}

export type MessageWithUser = {
  id: string
  expenseId: string
  userId: string
  content: string
  createdAt: Date
  user: UserBasic
}

export type SettlementWithUsers = {
  id: string
  groupId: string
  payerId: string
  payeeId: string
  amount: string
  note: string | null
  createdAt: Date
  payer: UserBasic
  payee: UserBasic
}

// ── Balance types ─────────────────────────────────────────────────────────────

export type BalanceTransaction = {
  from: string
  to: string
  fromUser: UserBasic
  toUser: UserBasic
  amount: number
}

export type OverallBalance = {
  totalOwed: number      // others owe me
  totalOwe: number       // I owe others
  netBalance: number     // positive = I'm owed, negative = I owe
  byGroup: GroupBalance[]
}

export type GroupBalance = {
  groupId: string
  groupName: string
  groupEmoji: string
  netBalance: number     // my net balance in this group
}

// ── API Response types ────────────────────────────────────────────────────────

export type ApiResponse<T> = {
  data?: T
  error?: string
  message?: string
}

export type PaginatedResponse<T> = {
  data: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}
