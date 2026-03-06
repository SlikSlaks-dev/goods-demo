import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';

import type { ProductsListParams } from '../types/product';

interface ProductsParamsResult {
  queryParams: ProductsListParams;
  searchQuery: string;
  setQueryParams: (params: ProductsListParams) => void;
  setSearchQuery: (q: string) => void;
}

export function useProductsParams(): ProductsParamsResult {
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get('q') ?? '';

  const queryParams = useMemo<ProductsListParams>(() => {
    const rawOrder = searchParams.get('order');
    return {
      order: rawOrder === 'asc' || rawOrder === 'desc' ? rawOrder : undefined,
      page: Number(searchParams.get('page')) || 1,
      sortBy: searchParams.get('sortBy') || undefined,
    };
  }, [searchParams]);

  const setSearchQuery = useCallback((q: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (q) {
        next.set('q', q);
      } else {
        next.delete('q');
      }
      next.set('page', '1');
      return next;
    });
  }, [setSearchParams]);

  const setQueryParams = useCallback((params: ProductsListParams) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', String(params.page));
      if (params.sortBy) {
        next.set('sortBy', params.sortBy);
        next.set('order', params.order ?? 'asc');
      } else {
        next.delete('sortBy');
        next.delete('order');
      }
      return next;
    });
  }, [setSearchParams]);

  return { queryParams, searchQuery, setQueryParams, setSearchQuery };
}
