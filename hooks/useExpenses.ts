'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import toast from 'react-hot-toast'
import type { CreateExpenseInput } from '@/lib/validations'

export function useGroupExpenses(groupId: string, page = 1) {
  return useQuery({
    queryKey: ['expenses', groupId, page],
    queryFn: () =>
      axios.get(`/api/groups/${groupId}/expenses?page=${page}`).then((r) => r.data),
    enabled: !!groupId,
  })
}

export function useExpense(expenseId: string) {
  return useQuery({
    queryKey: ['expense', expenseId],
    queryFn: () => axios.get(`/api/expenses/${expenseId}`).then((r) => r.data.data),
    enabled: !!expenseId,
  })
}

export function useCreateExpense(groupId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateExpenseInput) =>
      axios.post(`/api/groups/${groupId}/expenses`, data).then((r) => r.data.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['group', groupId] })
      queryClient.invalidateQueries({ queryKey: ['expenses', groupId] })
      queryClient.invalidateQueries({ queryKey: ['user-balances'] })
      toast.success('Expense added!')
    },
    onError: (err) => {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.error || 'Failed to add expense')
      }
    },
  })
}

export function useDeleteExpense() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (expenseId: string) => axios.delete(`/api/expenses/${expenseId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-balances'] })
      toast.success('Expense deleted')
    },
    onError: (err) => {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.error || 'Failed to delete expense')
      }
    },
  })
}
