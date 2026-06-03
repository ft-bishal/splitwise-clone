'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import toast from 'react-hot-toast'
import type { CreateSettlementInput } from '@/lib/validations'

export function useOverallBalance() {
  return useQuery({
    queryKey: ['user-balances'],
    queryFn: () => axios.get('/api/users/balances').then((r) => r.data.data),
  })
}

export function useGroupBalances(groupId: string) {
  return useQuery({
    queryKey: ['group-balances', groupId],
    queryFn: () =>
      axios.get(`/api/groups/${groupId}/balances`).then((r) => r.data.data),
    enabled: !!groupId,
  })
}

export function useGroupSettlements(groupId: string) {
  return useQuery({
    queryKey: ['group-settlements', groupId],
    queryFn: () =>
      axios.get(`/api/groups/${groupId}/settlements`).then((r) => r.data.data),
    enabled: !!groupId,
  })
}

export function useCreateSettlement(groupId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateSettlementInput) =>
      axios
        .post(`/api/groups/${groupId}/settlements`, data)
        .then((r) => r.data.data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['group-balances', groupId] })
      queryClient.invalidateQueries({ queryKey: ['group-settlements', groupId] })
      queryClient.invalidateQueries({ queryKey: ['user-balances'] })
      toast.success(`Payment of ₹${variables.amount.toFixed(2)} recorded!`)
    },
    onError: (err) => {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.error || 'Failed to record payment')
      }
    },
  })
}
