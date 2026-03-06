import type { ProductsListParams, ProductsResponse, ProductsSearchParams } from '../types/product';

import { baseApi } from './baseApi';

const ITEMS_PER_PAGE = 20;

function buildParams({ order, page, sortBy }: ProductsListParams): Record<string, string> {
  const params: Record<string, string> = {
    limit: String(ITEMS_PER_PAGE),
    select: 'id,title,brand,sku,rating,price',
    skip: String((page - 1) * ITEMS_PER_PAGE),
  };
  if (sortBy) {
    params.sortBy = sortBy;
    params.order = order ?? 'asc';
  }
  return params;
}

export const productsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<ProductsResponse, ProductsListParams>({
      query: (args) => ({
        params: buildParams(args),
        url: '/products',
      }),
    }),
    searchProducts: builder.query<ProductsResponse, ProductsSearchParams>({
      query: ({ q, ...rest }) => ({
        params: { ...buildParams(rest), q },
        url: '/products/search',
      }),
    }),
  }),
});

export const { useGetProductsQuery, useSearchProductsQuery } = productsApi;
