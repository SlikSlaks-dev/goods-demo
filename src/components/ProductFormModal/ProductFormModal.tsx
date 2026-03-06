import type { FC, RefObject } from 'react';

import { Form, Input, InputNumber, message, Modal } from 'antd';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';

import type { AppDispatch } from '../../store/store';
import type { Product } from '../../types/product';

import { addProduct, editProduct } from '../../store/productsSlice';
import { getContainerFromRef } from '../../utils/getContainerFromRef';
import styles from './styles.module.scss';

interface ProductFormModalProps {
  containerRef?: RefObject<HTMLDivElement | null>;
  onClose: () => void;
  open: boolean;
  product: null | Product;
}

interface ProductFormValues {
  brand: string;
  price: number;
  sku: string;
  title: string;
}

const ProductFormModal: FC<ProductFormModalProps> = ({ containerRef, onClose, open, product }) => {
  const [form] = Form.useForm<ProductFormValues>();
  const dispatch = useDispatch<AppDispatch>();
  const [messageApi, contextHolder] = message.useMessage();
  const isEditing = product !== null;

  useEffect(() => {
    if (open) {
      if (product) {
        form.setFieldsValue({
          brand: product.brand,
          price: product.price,
          sku: product.sku,
          title: product.title,
        });
      } else {
        form.resetFields();
      }
    }
  }, [open, product, form]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      if (isEditing) {
        dispatch(editProduct({ ...values, id: product.id, rating: product.rating }));
        messageApi.success('Товар обновлён');
      } else {
        dispatch(addProduct({ ...values, rating: 0 }));
        messageApi.success('Товар добавлен');
      }
      onClose();
    } catch {
      // validation failed
    }
  };

  return (
    <>
      {contextHolder}
      <Modal
        className={styles.modal}
        destroyOnHidden
        getContainer={getContainerFromRef(containerRef ?? { current: null })}
        okText="Сохранить"
        onCancel={onClose}
        // eslint-disable-next-line @typescript-eslint/no-misused-promises -- handleOk асинхронный, но Ant Design Modal.onOk поддерживает Promise и закроет модалку после resolve
        onOk={ async () => handleOk()}
        open={open}
        title={isEditing ? 'Редактировать товар' : 'Добавить товар'}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="Наименование"
            name="title"
            rules={[{ message: 'Введите наименование', required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="Вендор"
            name="brand"
            rules={[{ message: 'Введите вендора', required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="Артикул"
            name="sku"
            rules={[{ message: 'Введите артикул', required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="Цена"
            name="price"
            rules={[{ message: 'Введите цену', required: true }]}
          >
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default ProductFormModal;
