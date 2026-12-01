import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchCart,
  addToCart,
  updateCartItemQuantity,
  removeCartItem,
  checkout,
} from '../api/cart';

export function useCart() {
  return useQuery({
    queryKey: ['cart'],
    queryFn: fetchCart,
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (product) => addToCart(product),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  });
}

export function useUpdateCartItemQuantity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ cartItemId, quantity }) => updateCartItemQuantity(cartItemId, quantity),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (cartItemId) => removeCartItem(cartItemId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  });
}

export function useCheckout({ onSuccess, onInsufficientBalance, onOtherError } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (cartItemIds) => checkout(cartItemIds),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      onSuccess?.(order);
    },
    onError: (err) => {
      // 400이라고 모두 잔액 부족은 아님 (중복 상품, 잘못된 주문 등도 400) → 서버가 준 code로만 판단
      if (err.response?.data?.code === 'INSUFFICIENT_BALANCE') onInsufficientBalance?.();
      else onOtherError?.(err);
    },
  });
}