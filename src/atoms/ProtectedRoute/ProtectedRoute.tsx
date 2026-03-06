import type { FC, PropsWithChildren } from 'react';

import { useSelector } from 'react-redux';
import { Navigate } from 'react-router';

import type { RootState } from '../../store/store';

const ProtectedRoute: FC<PropsWithChildren> = ({ children }) => {
  const accessToken = useSelector((state: RootState) => state.auth.accessToken);

  if (!accessToken) {
    return <Navigate replace to="/login" />;
  }

  return children;
};

export default ProtectedRoute;
