import type { FC } from 'react';

import { ConfigProvider } from 'antd';
import ruRU from 'antd/locale/ru_RU';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';

import ProtectedRoute from './atoms/ProtectedRoute';
import LoginPage from './containers/LoginPage';
import ProductsPage from './containers/ProductsPage';

const App: FC = () => (
    <ConfigProvider
      locale={ruRU}
      theme={{
        cssVar: {},
        token: {
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        },
      }}
    >
      <BrowserRouter>
        <Routes>
          <Route element={<LoginPage />} path="/login" />
          <Route
            element={
              <ProtectedRoute>
                <ProductsPage />
              </ProtectedRoute>
            }
            path="/products"
          />
          <Route element={<Navigate replace to="/products" />} path="*" />
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
);

export default App;
