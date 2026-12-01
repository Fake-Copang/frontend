import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchWallet, checkIn, chargeWallet } from '../api/wallet';

export function useWallet() {
  return useQuery({
    queryKey: ['wallet'],
    queryFn: fetchWallet,
  });
}

export function useCheckIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: checkIn,
    // 서버가 돌려준 { balance, checkedInToday }로 바로 화면을 갱신 (다시 조회하지 않음)
    onSuccess: (wallet) =>
      queryClient.setQueryData(['wallet'], (old) => ({
        ...old,
        ...wallet,
        checkedInToday: wallet?.checkedInToday ?? true,
      })),
    // 409: 이미 오늘 받은 상태 → 버튼이 '오늘은 이미 받았어요'로 바뀌도록 반영
    onError: (err) => {
      if (err.response?.status === 409) {
        queryClient.setQueryData(['wallet'], (old) => (old ? { ...old, checkedInToday: true } : old));
      }
    },
  });
}

export function useChargeWallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (amount) => chargeWallet(amount),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wallet'] }),
  });
}