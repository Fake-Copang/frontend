
import {
  useQuery,
  useMutation,
  useQueryClient
} from '@tanstack/react-query';

import { fetchOrders } from '../api/orders';
import { apiClient } from '../api/http';

// 기존 주문 목록 조회
export function useOrders() {
  return useQuery({
    queryKey: ['orders'],
    queryFn: fetchOrders,
    refetchInterval: 60 * 1000,
  });
}

// 개발자 전용 즉시 배송
export function useDevDeliver() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderId) => {
      await apiClient.patch(
        `/orders/${orderId}/dev-deliver`
      );
    },
    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: ['orders'],
      });
    },
  });
}
