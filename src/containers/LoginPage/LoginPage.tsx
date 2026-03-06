import type { FC } from 'react';

import { useSelector } from 'react-redux';
import { Navigate } from 'react-router';

import type { RootState } from '../../store/store';

import LoginForm from '../../components/LoginForm';
import styles from './styles.module.scss';

const LoginPage: FC = () => {
  const accessToken = useSelector((state: RootState) => state.auth.accessToken);

  if (accessToken) {
    return <Navigate replace to="/products" />;
  }

  return (
    <div className={styles.page}>
      <LoginForm />
    </div>
  );
};

export default LoginPage;
