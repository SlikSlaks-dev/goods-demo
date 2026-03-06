export interface Product {
  brand: string;
  id: number;
  price: number;
  rating: number;
  sku: string;
  title: string;
}

export interface ProductsListParams {
  order?: 'asc' | 'desc';
  page: number;
  sortBy?: string;
}

export interface ProductsResponse {
  limit: number;
  products: Product[];
  skip: number;
  total: number;
}

export interface ProductsSearchParams extends ProductsListParams {
  q: string;
}
