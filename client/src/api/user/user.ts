import {
  useQuery
} from '@tanstack/react-query';
import type {
  DataTag,
  DefinedInitialDataOptions,
  DefinedUseQueryResult,
  QueryClient,
  QueryFunction,
  QueryKey,
  UndefinedInitialDataOptions,
  UseQueryOptions,
  UseQueryResult
} from '@tanstack/react-query';

import * as axios from 'axios';
import type {
  AxiosError,
  AxiosRequestConfig,
  AxiosResponse
} from 'axios';

import type {
  UserResponse
} from '../schemas';





const withQueryKey = <T extends object, K>(query: T, queryKey: K): T & { queryKey: K } => {
  const result = { queryKey } as T & { queryKey: K };
  for (const key of Object.keys(query)) {
    // The explicit queryKey always wins, matching the previous
    // `{ ...query, queryKey }` spread where it was set last.
    if (key === 'queryKey') continue;
    Object.defineProperty(result, key, {
      enumerable: true,
      configurable: true,
      get: () => (query as Record<string, unknown>)[key],
    });
  }
  return result;
};

/**
 * Returns the current logged-in user's information.
 *
 * Reads user info from the session or token.
 *
 * Returns:
 *     JSON object with user claims if authenticated.
 *
 * Raises:
 *     HTTPException 401 if user not authenticated.
 * @summary Get User
 */
export const getUser = (
     options?: AxiosRequestConfig
 ): Promise<AxiosResponse<UserResponse | null>> => {


    return axios.default.get(
      `/api/user`,options
    );
  }

export const getGetUserUrl = () => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/user`,
    baseURL: '',


  });
}




export const getGetUserQueryKey = () => {
    const queryKey = [
    `/api/user`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getUser>>, AxiosError<unknown>>;
    }


export const getGetUserQueryOptions = <TData = Awaited<ReturnType<typeof getUser>>, TError = AxiosError<unknown>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUser>>, TError, TData>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetUserQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getUser>>> = ({ signal }) => getUser({ signal, ...axiosOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getUser>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getUser>>, TError> }
}

export type GetUserQueryResult = NonNullable<Awaited<ReturnType<typeof getUser>>>
export type GetUserQueryError = AxiosError<unknown>


/**
 * Returns the current logged-in user's information.
 *
 * Reads user info from the session or token.
 *
 * Returns:
 *     JSON object with user claims if authenticated.
 *
 * Raises:
 *     HTTPException 401 if user not authenticated.
 * @summary Get User
 */
export function useGetUser<TData = Awaited<ReturnType<typeof getUser>>, TError = AxiosError<unknown>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUser>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUser>>,
          TError,
          Awaited<ReturnType<typeof getUser>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getUser>>, TError> }
/**
 * Returns the current logged-in user's information.
 *
 * Reads user info from the session or token.
 *
 * Returns:
 *     JSON object with user claims if authenticated.
 *
 * Raises:
 *     HTTPException 401 if user not authenticated.
 * @summary Get User
 */
export function useGetUser<TData = Awaited<ReturnType<typeof getUser>>, TError = AxiosError<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUser>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUser>>,
          TError,
          Awaited<ReturnType<typeof getUser>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getUser>>, TError> }
/**
 * Returns the current logged-in user's information.
 *
 * Reads user info from the session or token.
 *
 * Returns:
 *     JSON object with user claims if authenticated.
 *
 * Raises:
 *     HTTPException 401 if user not authenticated.
 * @summary Get User
 */
export function useGetUser<TData = Awaited<ReturnType<typeof getUser>>, TError = AxiosError<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUser>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getUser>>, TError> }
/**
 * Returns the current logged-in user's information.
 *
 * Reads user info from the session or token.
 *
 * Returns:
 *     JSON object with user claims if authenticated.
 *
 * Raises:
 *     HTTPException 401 if user not authenticated.
 * @summary Get User
 */
export function useGetUser<TData = Awaited<ReturnType<typeof getUser>>, TError = AxiosError<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUser>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getUser>>, TError> } {

  const queryOptions = getGetUserQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getUser>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}
