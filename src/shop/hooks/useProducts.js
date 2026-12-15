import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createDevProduct,
  fetchFurnitureProducts,
  fetchProductById,
  searchFurnitureProducts,
} from '../api/products';

export function useFurnitureProducts() {
  return useQuery({
    queryKey: ['products', 'furniture'],
    queryFn: fetchFurnitureProducts,
    staleTime: 5 * 60 * 1000,
  });
}

export function useProductSearch(query) {
  return useQuery({
    queryKey: ['products', 'search', query],
    queryFn: () => searchFurnitureProducts(query),
    enabled: query.trim().length > 0,
  });
}

export function useProductDetail(id) {
  return useQuery({
    queryKey: ['products', id],
    queryFn: () => fetchProductById(id),
    enabled: Boolean(id),
  });
}

export function useCreateDevProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createDevProduct,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  });
}