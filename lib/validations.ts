import { z } from 'zod'

// ── Auth ────────────────────────────────────────────────────────────────────

export const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(50),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

// ── Group ───────────────────────────────────────────────────────────────────

export const createGroupSchema = z.object({
  name: z.string().min(1, 'Group name is required').max(100),
  description: z.string().max(500).optional(),
  emoji: z.string().default('💰'),
})

export const updateGroupSchema = createGroupSchema.partial()

export const addMemberSchema = z.object({
  email: z.string().email('Invalid email address'),
})

// ── Expense ─────────────────────────────────────────────────────────────────

export const splitItemSchema = z.object({
  userId: z.string(),
  amount: z.number().optional(),
  percentage: z.number().min(0).max(100).optional(),
  shares: z.number().int().min(1).optional(),
})

export const createExpenseSchema = z.object({
  description: z.string().min(1, 'Description is required').max(200),
  amount: z.number().positive('Amount must be greater than 0'),
  currency: z.string().default('INR'),
  paidById: z.string().min(1, 'Payer is required'),
  splitType: z.enum(['EQUAL', 'UNEQUAL', 'PERCENTAGE', 'SHARE']),
  splits: z.array(splitItemSchema).min(1, 'At least one participant is required'),
})

export const updateExpenseSchema = createExpenseSchema.partial()

// ── Settlement ───────────────────────────────────────────────────────────────

export const createSettlementSchema = z.object({
  payeeId: z.string().min(1, 'Payee is required'),
  amount: z.number().positive('Amount must be greater than 0'),
  note: z.string().max(200).optional(),
})

// ── Message ───────────────────────────────────────────────────────────────────

export const createMessageSchema = z.object({
  content: z.string().min(1, 'Message cannot be empty').max(1000),
})

// ── Profile ──────────────────────────────────────────────────────────────────

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(50).optional(),
  avatarUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
})

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters'),
    confirmNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: 'Passwords do not match',
    path: ['confirmNewPassword'],
  })

// ── Type exports ──────────────────────────────────────────────────────────────

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type CreateGroupInput = z.infer<typeof createGroupSchema>
export type UpdateGroupInput = z.infer<typeof updateGroupSchema>
export type AddMemberInput = z.infer<typeof addMemberSchema>
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>
export type CreateSettlementInput = z.infer<typeof createSettlementSchema>
export type CreateMessageInput = z.infer<typeof createMessageSchema>
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>
