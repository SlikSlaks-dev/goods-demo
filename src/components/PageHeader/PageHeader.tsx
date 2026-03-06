import type { FC } from 'react';

import { CloseOutlined } from '@ant-design/icons';
import { Input } from 'antd';
import { useState } from 'react';

import SearchIcon from '../../atoms/SearchIcon';
import styles from './styles.module.scss';

interface PageHeaderProps {
  onSearch: (value: string) => void;
  searchValue: string;
}

const PageHeader: FC<PageHeaderProps> = ({ onSearch, searchValue }) => {
  const [inputValue, setInputValue] = useState(searchValue);

  return (
    <nav className={styles.navbar}>
      <h3 className={styles.title}>Товары</h3>
      <div className={styles.menu}>
        <Input
          allowClear={{ clearIcon: <CloseOutlined className={styles.clearButton} /> }}
          className={styles.search}
          onChange={(e) => {
            setInputValue(e.target.value);
            if (!e.target.value) {
              onSearch('');
            }
          }}
          onPressEnter={(e) => { onSearch(e.currentTarget.value); }}
          placeholder="Найти"
          prefix={<SearchIcon />}
          value={inputValue}
        />
      </div>
    </nav>
  );
};

export default PageHeader;
