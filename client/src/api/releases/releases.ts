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
  ReleasesResponse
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
 * Hook to get release data from GitHub and serve it to the frontend.
 *
 * Returns:
 *     ReleasesResponse: Reponse of release information in a list of ReleaseMetadata
 * @summary Get Releases Data
 */
export const getReleases = (
     options?: AxiosRequestConfig
 ): Promise<AxiosResponse<ReleasesResponse>> => {


    return axios.default.get(
      `/api/v1/releases/`,options
    );
  }

export const getGetReleasesUrl = () => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/releases/`,
    baseURL: '',


  });
}




export const getGetReleasesQueryKey = () => {
    const queryKey = [
    `/api/v1/releases/`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getReleases>>, AxiosError<unknown>>;
    }


export const getGetReleasesQueryOptions = <TData = Awaited<ReturnType<typeof getReleases>>, TError = AxiosError<unknown>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getReleases>>, TError, TData>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetReleasesQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getReleases>>> = ({ signal }) => getReleases({ signal, ...axiosOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getReleases>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getReleases>>, TError> }
}

export type GetReleasesQueryResult = NonNullable<Awaited<ReturnType<typeof getReleases>>>
export type GetReleasesQueryError = AxiosError<unknown>


/**
 * Hook to get release data from GitHub and serve it to the frontend.
 *
 * Returns:
 *     ReleasesResponse: Reponse of release information in a list of ReleaseMetadata
 * @summary Get Releases Data
 */
export function useGetReleases<TData = Awaited<ReturnType<typeof getReleases>>, TError = AxiosError<unknown>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getReleases>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getReleases>>,
          TError,
          Awaited<ReturnType<typeof getReleases>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getReleases>>, TError> }
/**
 * Hook to get release data from GitHub and serve it to the frontend.
 *
 * Returns:
 *     ReleasesResponse: Reponse of release information in a list of ReleaseMetadata
 * @summary Get Releases Data
 */
export function useGetReleases<TData = Awaited<ReturnType<typeof getReleases>>, TError = AxiosError<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getReleases>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getReleases>>,
          TError,
          Awaited<ReturnType<typeof getReleases>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getReleases>>, TError> }
/**
 * Hook to get release data from GitHub and serve it to the frontend.
 *
 * Returns:
 *     ReleasesResponse: Reponse of release information in a list of ReleaseMetadata
 * @summary Get Releases Data
 */
export function useGetReleases<TData = Awaited<ReturnType<typeof getReleases>>, TError = AxiosError<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getReleases>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getReleases>>, TError> }
/**
 * Hook to get release data from GitHub and serve it to the frontend.
 *
 * Returns:
 *     ReleasesResponse: Reponse of release information in a list of ReleaseMetadata
 * @summary Get Releases Data
 */
export function useGetReleases<TData = Awaited<ReturnType<typeof getReleases>>, TError = AxiosError<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getReleases>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getReleases>>, TError> } {

  const queryOptions = getGetReleasesQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getReleases>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}
