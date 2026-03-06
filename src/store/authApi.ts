import { baseApi } from './baseApi';

interface LoginRequest {
  expiresInMins?: number;
  password: string;
  username: string;
}

interface LoginResponse {
  accessToken: string;
  email: string;
  firstName: string;
  id: number;
  lastName: string;
  refreshToken: string;
  username: string;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        body: credentials,
        method: 'POST',
        url: '/auth/login',
      }),
    }),
  }),
});

export const { useLoginMutation } = authApi;
