import type { ColumnsType, TableProps } from 'antd/es/table';
import type { FC } from 'react';

import { PlusCircleOutlined, PlusOutlined, SyncOutlined } from '@ant-design/icons';
import { Button, message, Modal, Popover, Space, Table } from 'antd';
import React, { useMemo, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import type { AppDispatch, RootState } from '../../store/store';
import type { Product, ProductsListParams } from '../../types/product';

import ActionsIcon from '../../atoms/ActionsIcon';
import { useGetProductsQuery, useSearchProductsQuery } from '../../store/productsApi';
import { deleteProduct } from '../../store/productsSlice';
import { getContainerFromRef } from '../../utils/getContainerFromRef';
import styles from './styles.module.scss';

const getCheckboxProps = (node: React.ReactNode) => {
  if (!React.isValidElement(node)) return { checked: false, indeterminate: false };
  const props = node.props as Record<string, unknown>;
  return { checked: Boolean(props.checked), indeterminate: Boolean(props.indeterminate) };
};

interface ProductsTableProps {
  onAdd: () => void;
  onEdit: (product: Product) => void;
  onTableChange: (params: ProductsListParams) => void;
  queryParams: ProductsListParams;
  searchQuery?: string;
}

const ProductsTable: FC<ProductsTableProps> = ({ onAdd, onEdit, onTableChange, queryParams, searchQuery }) => {
  const [messageApi, contextHolder] = message.useMessage();
  const dispatch = useDispatch<AppDispatch>();
  const modalContainerRef = useRef<HTMLDivElement>(null);
  const { deletedIds, localProducts } = useSelector((state: RootState) => state.products);

  const isSearching = Boolean(searchQuery);
  const listResult = useGetProductsQuery(queryParams, { skip: isSearching });
  const searchResult = useSearchProductsQuery(
    { ...queryParams, q: searchQuery ?? '' },
    { skip: !isSearching },
  );
  const { data, isFetching } = isSearching ? searchResult : listResult;

  const mergedProducts = useMemo(() => {
    if (!data) return [];
    const apiProducts = data.products.filter((p) => !deletedIds.includes(p.id));
    const editedIds = new Set(localProducts.map((p) => p.id));
    const withEdits = apiProducts.map((p) => {
      const edited = localProducts.find((lp) => lp.id === p.id);
      return edited ?? p;
    });
    const newProducts = localProducts.filter((p) => !editedIds.has(p.id) || p.id > 1e12);
    return [...newProducts.filter((p) => p.id > 1e12), ...withEdits];
  }, [data, deletedIds, localProducts]);

  const adjustedTotal = (data?.total ?? 0)
    - deletedIds.length
    + localProducts.filter((p) => p.id > 1e12).length;

  const handleTableChange: TableProps<Product>['onChange'] = (pagination, _filters, sorter) => {
    if (Array.isArray(sorter)) return;
    onTableChange({
      order: sorter.order === 'descend' ? 'desc' : sorter.order === 'ascend' ? 'asc' : undefined,
      page: pagination.current ?? 1,
      sortBy: sorter.order ? (typeof sorter.field === 'string' ? sorter.field : undefined) : undefined,
    });
  };

  const handleRefresh = () => {
    onTableChange({ page: 1 });
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- результат refetch не нужен, перезапрос данных происходит как побочный эффект
    (isSearching ? searchResult : listResult).refetch();
  };

  const columns: ColumnsType<Product> = [
    {
      align: 'start',
      dataIndex: 'title',
      key: 'title',
      title: 'Наименование'
    },
    {
      align: 'center',
      dataIndex: 'brand',
      key: 'brand',
      title: 'Вендор'
    },
    {
      align: 'center',
      dataIndex: 'sku',
      key: 'sku',
      title: 'Артикул'
    },
    {
      align: 'center',
      dataIndex: 'rating',
      key: 'rating',
      render: (value: number) => (
        <span className={value < 3 ? styles.ratingLow : undefined}>{value.toFixed(1)}/5</span>
      ),
      sorter: true,
      title: 'Оценка'

    },
    {
      align: 'center',
      dataIndex: 'price',
      key: 'price',
      render: (value: number) => {
        const formatted = new Intl.NumberFormat('ru-RU', {
          maximumFractionDigits: 2,
          minimumFractionDigits: 2,
        }).format(value);
        const sepIndex = formatted.indexOf(',');
        return (
          <>
            {formatted.slice(0, sepIndex)}
            <span className={styles.priceFraction}>{formatted.slice(sepIndex)}</span>
          </>
        );
      },
      sorter: true,
      title: 'Цена, ₽'

    },
    {
      key: 'actions',
      render: (_: unknown, record: Product) => (
        <Space align={'center'} size={32}>
          <button
            className={styles.addActionBtn}
            // eslint-disable-next-line @typescript-eslint/no-misused-promises
            onClick={() => messageApi.warning('Действие недоступно')}
            type="button"
          >
            <PlusOutlined />
          </button>
          <Popover
          content={
            <Space orientation="vertical" size="small">
              <Button
                block
                onClick={() => {
                  onEdit(record);
                }}
                type="link"
              >
                Редактировать
              </Button>
              <Button
                block
                danger
                onClick={() => {
                  Modal.confirm({
                    cancelText: 'Нет',
                    getContainer: getContainerFromRef(modalContainerRef),
                    okText: 'Да',
                    onOk: () => dispatch(deleteProduct(record.id)),
                    title: 'Удалить товар?',
                  });
                }}
                type="link"
              >
                Удалить
              </Button>
            </Space>
          }
          placement="bottomRight"
          trigger="click"
        >
          <Button className={styles.actionsBtn} icon={<ActionsIcon />} size="small" type="text" />
        </Popover>
        </Space>
      ),
      title: '',
      width: 133,
    },
  ];

  return (
    <div className={styles.tableWrapper}>
      {contextHolder}
      <div className={styles.modalContainer} ref={modalContainerRef} />
      <div className={styles.tableHeader}>
        <span className={styles.tableTitle}>Все позиции</span>
        <div className={styles.actions}>
          <button className={styles.refreshBtn} onClick={handleRefresh} type="button">
            <SyncOutlined />
          </button>
          <button className={styles.addBtn} onClick={onAdd} type="button">
            <PlusCircleOutlined className={styles.plusIcon} />
            Добавить
          </button>
        </div>
      </div>
      <Table<Product>
        className={styles.table}
        columns={columns}
        dataSource={mergedProducts}
        loading={isFetching}
        onChange={handleTableChange}
        pagination={{
          current: queryParams.page,
          pageSize: 20,
          showSizeChanger: false,
          showTotal: (total, range) => (
            <span className={styles.paginationTotal}>
              Показано <b>{range[0]}-{range[1]}</b> из <b>{total}</b>
            </span>
          ),
          total: adjustedTotal,
        }}
        rowKey="id"
        rowSelection={{
          columnTitle: (node) => {
            const { checked, indeterminate } = getCheckboxProps(node);
            const cls = [styles.checkboxBox];
            if (checked) cls.push(styles.checkboxChecked);
            else if (indeterminate) cls.push(styles.checkboxIndeterminate);
            return (
              <label className={styles.checkbox}>
                {node}
                <span className={cls.join(' ')} />
              </label>
            );
          },
          renderCell: (_value, _record, _index, node) => {
            const { checked } = getCheckboxProps(node);
            return (
              <label className={styles.checkbox}>
                {node}
                <span className={checked ? `${styles.checkboxBox} ${styles.checkboxChecked}` : styles.checkboxBox} />
              </label>
            );
          },
          type: 'checkbox',
        }}
      />
    </div>
  );
};

export default ProductsTable;
