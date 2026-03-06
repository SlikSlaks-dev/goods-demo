import type { FC } from 'react';

import {CloseOutlined, LockOutlined, UserOutlined} from '@ant-design/icons';
import { Button, Checkbox, Form, Input, message } from 'antd';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router';

import type { AppDispatch } from '../../store/store';

import Logo from '../../atoms/Logo';
import { useLoginMutation } from '../../store/authApi';

const getErrorMessage = (err: unknown): string => {
  if (typeof err === 'object' && err !== null && 'data' in err) {
    const data = (err as Record<string, unknown>).data;
    if (typeof data === 'object' && data !== null && 'message' in data) {
      return String((data as Record<string, unknown>).message);
    }
  }
  return 'Ошибка авторизации';
};
import { setCredentials, setRememberMe } from '../../store/authSlice';
import styles from './styles.module.scss';

interface LoginFormValues {
  password: string;
  remember: boolean;
  username: string;
}

const LoginForm: FC = () => {
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();

  const onFinish = async (values: LoginFormValues) => {
    dispatch(setRememberMe(values.remember));
    try {
      const result = await login({
        expiresInMins: 30,
        password: values.password,
        username: values.username,
      }).unwrap();
      dispatch(
        setCredentials({
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        }),
      );
      await navigate('/products');
    } catch (err: unknown) {
      messageApi.error(getErrorMessage(err));
    }
  };

  return (
    <>
      {contextHolder}
      <div className={styles.card}>
        <div className={styles.inner}>
          <div className={styles.logoCircle}>
            <Logo className={styles.logoIcon} />
          </div>

          <div className={styles.textBlock}>
            <h1 className={styles.title}>Добро пожаловать!</h1>
            <p className={styles.subtitle}>Пожалуйста, авторизируйтесь</p>
          </div>

          <Form<LoginFormValues>
            className={styles.form}
            initialValues={{ remember: false }}
            layout="vertical"
            // eslint-disable-next-line @typescript-eslint/no-misused-promises -- onFinish асинхронный, но AntD Form ожидает синхронный колбэк
            onFinish={onFinish}
          >
            <Form.Item
              label="Логин"
              name="username"
              rules={[{ message: 'Введите логин', required: true }]}
            >
              <Input allowClear={{ clearIcon: <CloseOutlined className={styles.clearButton} /> }} placeholder="Введите логин" prefix={<UserOutlined />} />
            </Form.Item>
            <Form.Item
              label="Пароль"
              name="password"
              rules={[{ message: 'Введите пароль', required: true }]}
            >
              <Input.Password placeholder="Введите пароль" prefix={<LockOutlined />} />
            </Form.Item>
            <Form.Item name="remember" valuePropName="checked">
              <Checkbox>Запомнить данные</Checkbox>
            </Form.Item>
            <Form.Item>
              <Button className={styles.submitBtn} htmlType="submit" loading={isLoading}>
                Войти
              </Button>
            </Form.Item>

            <div className={styles.divider}>
              <hr className={styles.dividerLine} />
              <span className={styles.dividerText}>или</span>
              <hr className={styles.dividerLine} />
            </div>
          </Form>

          <span className={styles.footerText}>
            Нет аккаунта?{' '}
            <span
              className={styles.footerLink}
              onClick={() => {
                messageApi.warning('Создание аккаунта временно недоступно');
              }}
            >
              Создать
            </span>
          </span>
        </div>
      </div>
    </>
  );
};

export default LoginForm;
