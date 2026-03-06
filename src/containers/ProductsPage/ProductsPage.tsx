import type { FC } from 'react';

import { useCallback, useRef, useState } from 'react';

import type { Product } from '../../types/product';

import PageHeader from '../../components/PageHeader';
import ProductFormModal from '../../components/ProductFormModal';
import ProductsTable from '../../components/ProductsTable';
import { useProductsParams } from '../../hooks/useProductsParams';
import styles from './styles.module.scss';

const ProductsPage: FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<null | Product>(null);
  const modalContainerRef = useRef<HTMLDivElement>(null);

  const { queryParams, searchQuery, setQueryParams, setSearchQuery } = useProductsParams();

  const handleEdit = useCallback((product: Product) => {
    setEditingProduct(product);
    setModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    setEditingProduct(null);
  }, []);

  const handleAdd = useCallback(() => {
    setModalOpen(true);
  }, []);

  return (
    <div className={styles.page}>
      <div ref={modalContainerRef} />
      <PageHeader onSearch={setSearchQuery} searchValue={searchQuery} />
      <ProductsTable
        onAdd={handleAdd}
        onEdit={handleEdit}
        onTableChange={setQueryParams}
        queryParams={queryParams}
        searchQuery={searchQuery}
      />
      <ProductFormModal containerRef={modalContainerRef} onClose={handleCloseModal} open={modalOpen} product={editingProduct} />
    </div>
  );
};

export default ProductsPage;
