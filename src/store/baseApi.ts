import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import type { RootState } from './store';

import { logout, setCredentials } from './authSlice';

const selectAuth = (getState: () => unknown) => (getState() as RootState).auth;

const isTokenData = (data: unknown): data is { accessToken: string; refreshToken: string } =>
  typeof data === 'object' && data !== null && 'accessToken' in data && 'refreshToken' in data;

const baseQuery = fetchBaseQuery({
  baseUrl: 'https://dummyjson.com',
  prepareHeaders: (headers, { getState }) => {
    const token = selectAuth(getState).accessToken;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithReauth: BaseQueryFn<FetchArgs | string, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  let result = await baseQuery(args, api, extraOptions);

  if (result.error?.status === 401) {
    const refreshToken = selectAuth(api.getState).refreshToken;

    if (refreshToken) {
      const refreshResult = await baseQuery(
        {
          body: { expiresInMins: 30, refreshToken },
          method: 'POST',
          url: '/auth/refresh',
        },
        api,
        extraOptions,
      );

      if (isTokenData(refreshResult.data)) {
        api.dispatch(
          setCredentials({
            accessToken: refreshResult.data.accessToken,
            refreshToken: refreshResult.data.refreshToken,
          }),
        );
        result = await baseQuery(args, api, extraOptions);
      } else {
        api.dispatch(logout());
      }
    } else {
      api.dispatch(logout());
    }
  }

  return result;
};

export const baseApi = createApi({
  baseQuery: baseQueryWithReauth,
  endpoints: () => ({}),
  reducerPath: 'api',
});
