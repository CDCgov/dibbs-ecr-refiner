import {
  useMutation,
  useQuery
} from '@tanstack/react-query';
import type {
  DataTag,
  DefinedInitialDataOptions,
  DefinedUseQueryResult,
  MutationFunction,
  QueryClient,
  QueryFunction,
  QueryKey,
  UndefinedInitialDataOptions,
  UseMutationOptions,
  UseMutationResult,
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
  ApplyTesUpdatesToDraftsRequest,
  ApplyTesUpdatesToDraftsResponse,
  CreateDraftsFromActiveConfigsRequest,
  CreateDraftsFromActiveConfigsResponse,
  ExportConditionDiffParams,
  GetTesDiffDetailsParams,
  HTTPValidationError,
  TesConfigsToUpdateResponse,
  TesDiffConditionDetailsResponse,
  TesResponse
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
 * Returns a list of all TES updates, ordered from newest to oldest.
 *
 * Args:
 *     db (AsyncDatabaseConnection): Database connection.
 *
 * Returns:
 *     TesResponse: A bundle with a list of TesUpdates, including
 *         - The version
 *         - The when it was created
 * @summary Get Tes Updates
 */
export const getTesUpdates = (
     options?: AxiosRequestConfig
 ): Promise<AxiosResponse<TesResponse>> => {


    return axios.default.get(
      `/api/v1/tes/diff-details`,options
    );
  }

export const getGetTesUpdatesUrl = () => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/tes/diff-details`,
    baseURL: '',


  });
}




export const getGetTesUpdatesQueryKey = () => {
    const queryKey = [
    `/api/v1/tes/diff-details`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getTesUpdates>>, AxiosError<unknown>>;
    }


export const getGetTesUpdatesQueryOptions = <TData = Awaited<ReturnType<typeof getTesUpdates>>, TError = AxiosError<unknown>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTesUpdates>>, TError, TData>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetTesUpdatesQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getTesUpdates>>> = ({ signal }) => getTesUpdates({ signal, ...axiosOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getTesUpdates>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getTesUpdates>>, TError> }
}

export type GetTesUpdatesQueryResult = NonNullable<Awaited<ReturnType<typeof getTesUpdates>>>
export type GetTesUpdatesQueryError = AxiosError<unknown>


/**
 * Returns a list of all TES updates, ordered from newest to oldest.
 *
 * Args:
 *     db (AsyncDatabaseConnection): Database connection.
 *
 * Returns:
 *     TesResponse: A bundle with a list of TesUpdates, including
 *         - The version
 *         - The when it was created
 * @summary Get Tes Updates
 */
export function useGetTesUpdates<TData = Awaited<ReturnType<typeof getTesUpdates>>, TError = AxiosError<unknown>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTesUpdates>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getTesUpdates>>,
          TError,
          Awaited<ReturnType<typeof getTesUpdates>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getTesUpdates>>, TError> }
/**
 * Returns a list of all TES updates, ordered from newest to oldest.
 *
 * Args:
 *     db (AsyncDatabaseConnection): Database connection.
 *
 * Returns:
 *     TesResponse: A bundle with a list of TesUpdates, including
 *         - The version
 *         - The when it was created
 * @summary Get Tes Updates
 */
export function useGetTesUpdates<TData = Awaited<ReturnType<typeof getTesUpdates>>, TError = AxiosError<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTesUpdates>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getTesUpdates>>,
          TError,
          Awaited<ReturnType<typeof getTesUpdates>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getTesUpdates>>, TError> }
/**
 * Returns a list of all TES updates, ordered from newest to oldest.
 *
 * Args:
 *     db (AsyncDatabaseConnection): Database connection.
 *
 * Returns:
 *     TesResponse: A bundle with a list of TesUpdates, including
 *         - The version
 *         - The when it was created
 * @summary Get Tes Updates
 */
export function useGetTesUpdates<TData = Awaited<ReturnType<typeof getTesUpdates>>, TError = AxiosError<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTesUpdates>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getTesUpdates>>, TError> }
/**
 * Returns a list of all TES updates, ordered from newest to oldest.
 *
 * Args:
 *     db (AsyncDatabaseConnection): Database connection.
 *
 * Returns:
 *     TesResponse: A bundle with a list of TesUpdates, including
 *         - The version
 *         - The when it was created
 * @summary Get Tes Updates
 */
export function useGetTesUpdates<TData = Awaited<ReturnType<typeof getTesUpdates>>, TError = AxiosError<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTesUpdates>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getTesUpdates>>, TError> } {

  const queryOptions = getGetTesUpdatesQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getTesUpdates>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






/**
 * Returns a list of all TES updates, ordered from newest to oldest.
 *
 * Args:
 *     cur_version: Version to compare on.
 *     prev_version: Version to compare against. Potentially an empty string if we're in the "baseline" TES version
 *     db (AsyncDatabaseConnection): Database connection.
 *
 * Returns:
 *     list[TesDiffResponse]: A bundle with a list of TesDiffResponse, including
 *         - The condition metadata across the versions
 *         - The number of added and removed codes
 * @summary Get Tes Diff Details
 */
export const getTesDiffDetails = (
    params: GetTesDiffDetailsParams, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<TesDiffConditionDetailsResponse[]>> => {


    return axios.default.get(
      `/api/v1/tes/`,{
    ...options,
        params: {...params, ...options?.params},}
    );
  }

export const getGetTesDiffDetailsUrl = (params: GetTesDiffDetailsParams,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/tes/`,
    baseURL: '',
    params,

  });
}




export const getGetTesDiffDetailsQueryKey = (params?: GetTesDiffDetailsParams,) => {
    const queryKey = [
    `/api/v1/tes/`, ...(params ? [params] : [])
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getTesDiffDetails>>, AxiosError<HTTPValidationError>>;
    }


export const getGetTesDiffDetailsQueryOptions = <TData = Awaited<ReturnType<typeof getTesDiffDetails>>, TError = AxiosError<HTTPValidationError>>(params: GetTesDiffDetailsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTesDiffDetails>>, TError, TData>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetTesDiffDetailsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getTesDiffDetails>>> = ({ signal }) => getTesDiffDetails(params, { signal, ...axiosOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getTesDiffDetails>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getTesDiffDetails>>, TError> }
}

export type GetTesDiffDetailsQueryResult = NonNullable<Awaited<ReturnType<typeof getTesDiffDetails>>>
export type GetTesDiffDetailsQueryError = AxiosError<HTTPValidationError>


/**
 * Returns a list of all TES updates, ordered from newest to oldest.
 *
 * Args:
 *     cur_version: Version to compare on.
 *     prev_version: Version to compare against. Potentially an empty string if we're in the "baseline" TES version
 *     db (AsyncDatabaseConnection): Database connection.
 *
 * Returns:
 *     list[TesDiffResponse]: A bundle with a list of TesDiffResponse, including
 *         - The condition metadata across the versions
 *         - The number of added and removed codes
 * @summary Get Tes Diff Details
 */
export function useGetTesDiffDetails<TData = Awaited<ReturnType<typeof getTesDiffDetails>>, TError = AxiosError<HTTPValidationError>>(
 params: GetTesDiffDetailsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTesDiffDetails>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getTesDiffDetails>>,
          TError,
          Awaited<ReturnType<typeof getTesDiffDetails>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getTesDiffDetails>>, TError> }
/**
 * Returns a list of all TES updates, ordered from newest to oldest.
 *
 * Args:
 *     cur_version: Version to compare on.
 *     prev_version: Version to compare against. Potentially an empty string if we're in the "baseline" TES version
 *     db (AsyncDatabaseConnection): Database connection.
 *
 * Returns:
 *     list[TesDiffResponse]: A bundle with a list of TesDiffResponse, including
 *         - The condition metadata across the versions
 *         - The number of added and removed codes
 * @summary Get Tes Diff Details
 */
export function useGetTesDiffDetails<TData = Awaited<ReturnType<typeof getTesDiffDetails>>, TError = AxiosError<HTTPValidationError>>(
 params: GetTesDiffDetailsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTesDiffDetails>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getTesDiffDetails>>,
          TError,
          Awaited<ReturnType<typeof getTesDiffDetails>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getTesDiffDetails>>, TError> }
/**
 * Returns a list of all TES updates, ordered from newest to oldest.
 *
 * Args:
 *     cur_version: Version to compare on.
 *     prev_version: Version to compare against. Potentially an empty string if we're in the "baseline" TES version
 *     db (AsyncDatabaseConnection): Database connection.
 *
 * Returns:
 *     list[TesDiffResponse]: A bundle with a list of TesDiffResponse, including
 *         - The condition metadata across the versions
 *         - The number of added and removed codes
 * @summary Get Tes Diff Details
 */
export function useGetTesDiffDetails<TData = Awaited<ReturnType<typeof getTesDiffDetails>>, TError = AxiosError<HTTPValidationError>>(
 params: GetTesDiffDetailsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTesDiffDetails>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getTesDiffDetails>>, TError> }
/**
 * Returns a list of all TES updates, ordered from newest to oldest.
 *
 * Args:
 *     cur_version: Version to compare on.
 *     prev_version: Version to compare against. Potentially an empty string if we're in the "baseline" TES version
 *     db (AsyncDatabaseConnection): Database connection.
 *
 * Returns:
 *     list[TesDiffResponse]: A bundle with a list of TesDiffResponse, including
 *         - The condition metadata across the versions
 *         - The number of added and removed codes
 * @summary Get Tes Diff Details
 */
export function useGetTesDiffDetails<TData = Awaited<ReturnType<typeof getTesDiffDetails>>, TError = AxiosError<HTTPValidationError>>(
 params: GetTesDiffDetailsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTesDiffDetails>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getTesDiffDetails>>, TError> } {

  const queryOptions = getGetTesDiffDetailsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getTesDiffDetails>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






/**
 * Generates and exports a CSV of condition diffs between specified TES versions.
 *
 * Args:
 *     cur_version(str) : The ceiling TES version to compare against
 *     prev_version(str) : The floor TES version to compare against
 *     canonical_url(str) : The condition diff being requested
 *     db (AsyncDatabaseConnection) : The db connection.
 *
 * Returns:
 *         Response: an HTTP response that gives the browser a CSV file to download
 * @summary Export Tes Condition Diff
 */
export const exportConditionDiff = (
    params: ExportConditionDiffParams, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<unknown>> => {


    return axios.default.get(
      `/api/v1/tes/export`,{
    ...options,
        params: {...params, ...options?.params},}
    );
  }

export const getExportConditionDiffUrl = (params: ExportConditionDiffParams,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/tes/export`,
    baseURL: '',
    params,

  });
}




export const getExportConditionDiffQueryKey = (params?: ExportConditionDiffParams,) => {
    const queryKey = [
    `/api/v1/tes/export`, ...(params ? [params] : [])
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof exportConditionDiff>>, AxiosError<HTTPValidationError>>;
    }


export const getExportConditionDiffQueryOptions = <TData = Awaited<ReturnType<typeof exportConditionDiff>>, TError = AxiosError<HTTPValidationError>>(params: ExportConditionDiffParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportConditionDiff>>, TError, TData>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getExportConditionDiffQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof exportConditionDiff>>> = ({ signal }) => exportConditionDiff(params, { signal, ...axiosOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof exportConditionDiff>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof exportConditionDiff>>, TError> }
}

export type ExportConditionDiffQueryResult = NonNullable<Awaited<ReturnType<typeof exportConditionDiff>>>
export type ExportConditionDiffQueryError = AxiosError<HTTPValidationError>


/**
 * Generates and exports a CSV of condition diffs between specified TES versions.
 *
 * Args:
 *     cur_version(str) : The ceiling TES version to compare against
 *     prev_version(str) : The floor TES version to compare against
 *     canonical_url(str) : The condition diff being requested
 *     db (AsyncDatabaseConnection) : The db connection.
 *
 * Returns:
 *         Response: an HTTP response that gives the browser a CSV file to download
 * @summary Export Tes Condition Diff
 */
export function useExportConditionDiff<TData = Awaited<ReturnType<typeof exportConditionDiff>>, TError = AxiosError<HTTPValidationError>>(
 params: ExportConditionDiffParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportConditionDiff>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof exportConditionDiff>>,
          TError,
          Awaited<ReturnType<typeof exportConditionDiff>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof exportConditionDiff>>, TError> }
/**
 * Generates and exports a CSV of condition diffs between specified TES versions.
 *
 * Args:
 *     cur_version(str) : The ceiling TES version to compare against
 *     prev_version(str) : The floor TES version to compare against
 *     canonical_url(str) : The condition diff being requested
 *     db (AsyncDatabaseConnection) : The db connection.
 *
 * Returns:
 *         Response: an HTTP response that gives the browser a CSV file to download
 * @summary Export Tes Condition Diff
 */
export function useExportConditionDiff<TData = Awaited<ReturnType<typeof exportConditionDiff>>, TError = AxiosError<HTTPValidationError>>(
 params: ExportConditionDiffParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportConditionDiff>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof exportConditionDiff>>,
          TError,
          Awaited<ReturnType<typeof exportConditionDiff>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof exportConditionDiff>>, TError> }
/**
 * Generates and exports a CSV of condition diffs between specified TES versions.
 *
 * Args:
 *     cur_version(str) : The ceiling TES version to compare against
 *     prev_version(str) : The floor TES version to compare against
 *     canonical_url(str) : The condition diff being requested
 *     db (AsyncDatabaseConnection) : The db connection.
 *
 * Returns:
 *         Response: an HTTP response that gives the browser a CSV file to download
 * @summary Export Tes Condition Diff
 */
export function useExportConditionDiff<TData = Awaited<ReturnType<typeof exportConditionDiff>>, TError = AxiosError<HTTPValidationError>>(
 params: ExportConditionDiffParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportConditionDiff>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof exportConditionDiff>>, TError> }
/**
 * Generates and exports a CSV of condition diffs between specified TES versions.
 *
 * Args:
 *     cur_version(str) : The ceiling TES version to compare against
 *     prev_version(str) : The floor TES version to compare against
 *     canonical_url(str) : The condition diff being requested
 *     db (AsyncDatabaseConnection) : The db connection.
 *
 * Returns:
 *         Response: an HTTP response that gives the browser a CSV file to download
 * @summary Export Tes Condition Diff
 */
export function useExportConditionDiff<TData = Awaited<ReturnType<typeof exportConditionDiff>>, TError = AxiosError<HTTPValidationError>>(
 params: ExportConditionDiffParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportConditionDiff>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof exportConditionDiff>>, TError> } {

  const queryOptions = getExportConditionDiffQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof exportConditionDiff>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






/**
 * Return outdated drafts and active configurations for the current jurisdiction.
 * @summary Get Configurations To Update
 */
export const getConfigurationsToUpdate = (
     options?: AxiosRequestConfig
 ): Promise<AxiosResponse<TesConfigsToUpdateResponse>> => {


    return axios.default.get(
      `/api/v1/tes/configurations-to-update`,options
    );
  }

export const getGetConfigurationsToUpdateUrl = () => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/tes/configurations-to-update`,
    baseURL: '',


  });
}




export const getGetConfigurationsToUpdateQueryKey = () => {
    const queryKey = [
    `/api/v1/tes/configurations-to-update`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getConfigurationsToUpdate>>, AxiosError<unknown>>;
    }


export const getGetConfigurationsToUpdateQueryOptions = <TData = Awaited<ReturnType<typeof getConfigurationsToUpdate>>, TError = AxiosError<unknown>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfigurationsToUpdate>>, TError, TData>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetConfigurationsToUpdateQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getConfigurationsToUpdate>>> = ({ signal }) => getConfigurationsToUpdate({ signal, ...axiosOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getConfigurationsToUpdate>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfigurationsToUpdate>>, TError> }
}

export type GetConfigurationsToUpdateQueryResult = NonNullable<Awaited<ReturnType<typeof getConfigurationsToUpdate>>>
export type GetConfigurationsToUpdateQueryError = AxiosError<unknown>


/**
 * Return outdated drafts and active configurations for the current jurisdiction.
 * @summary Get Configurations To Update
 */
export function useGetConfigurationsToUpdate<TData = Awaited<ReturnType<typeof getConfigurationsToUpdate>>, TError = AxiosError<unknown>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfigurationsToUpdate>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getConfigurationsToUpdate>>,
          TError,
          Awaited<ReturnType<typeof getConfigurationsToUpdate>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfigurationsToUpdate>>, TError> }
/**
 * Return outdated drafts and active configurations for the current jurisdiction.
 * @summary Get Configurations To Update
 */
export function useGetConfigurationsToUpdate<TData = Awaited<ReturnType<typeof getConfigurationsToUpdate>>, TError = AxiosError<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfigurationsToUpdate>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getConfigurationsToUpdate>>,
          TError,
          Awaited<ReturnType<typeof getConfigurationsToUpdate>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfigurationsToUpdate>>, TError> }
/**
 * Return outdated drafts and active configurations for the current jurisdiction.
 * @summary Get Configurations To Update
 */
export function useGetConfigurationsToUpdate<TData = Awaited<ReturnType<typeof getConfigurationsToUpdate>>, TError = AxiosError<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfigurationsToUpdate>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfigurationsToUpdate>>, TError> }
/**
 * Return outdated drafts and active configurations for the current jurisdiction.
 * @summary Get Configurations To Update
 */
export function useGetConfigurationsToUpdate<TData = Awaited<ReturnType<typeof getConfigurationsToUpdate>>, TError = AxiosError<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfigurationsToUpdate>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfigurationsToUpdate>>, TError> } {

  const queryOptions = getGetConfigurationsToUpdateQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfigurationsToUpdate>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






/**
 * Apply the latest TES release to selected existing drafts.
 *
 * Active configurations are not handled by this endpoint. The separate
 * create-draft workflow handles those configurations.
 * @summary Apply Tes Updates To Existing Drafts
 */
export const applyTesUpdatesToExistingDrafts = (
    applyTesUpdatesToDraftsRequest: ApplyTesUpdatesToDraftsRequest, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<ApplyTesUpdatesToDraftsResponse>> => {


    return axios.default.patch(
      `/api/v1/tes/configurations/drafts`,
      applyTesUpdatesToDraftsRequest,options
    );
  }

export const getApplyTesUpdatesToExistingDraftsUrl = () => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/tes/configurations/drafts`,
    baseURL: '',


  });
}




export const getApplyTesUpdatesToExistingDraftsMutationKey = () => ['applyTesUpdatesToExistingDrafts'] as const;

export const getApplyTesUpdatesToExistingDraftsMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof applyTesUpdatesToExistingDrafts>>, TError,ApplyTesUpdatesToExistingDraftsMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof applyTesUpdatesToExistingDrafts>>, TError,ApplyTesUpdatesToExistingDraftsMutationVariables, TContext> => {

const mutationKey = getApplyTesUpdatesToExistingDraftsMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof applyTesUpdatesToExistingDrafts>>, ApplyTesUpdatesToExistingDraftsMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  applyTesUpdatesToExistingDrafts(data,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ApplyTesUpdatesToExistingDraftsMutationResult = NonNullable<Awaited<ReturnType<typeof applyTesUpdatesToExistingDrafts>>>
    export type ApplyTesUpdatesToExistingDraftsMutationBody = ApplyTesUpdatesToDraftsRequest
    export type ApplyTesUpdatesToExistingDraftsMutationError = AxiosError<HTTPValidationError>
    export type ApplyTesUpdatesToExistingDraftsMutationVariables = {data: ApplyTesUpdatesToDraftsRequest}

    /**
 * Apply the latest TES release to selected existing drafts.
 *
 * Active configurations are not handled by this endpoint. The separate
 * create-draft workflow handles those configurations.
 * @summary Apply Tes Updates To Existing Drafts
 */
export const useApplyTesUpdatesToExistingDrafts = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof applyTesUpdatesToExistingDrafts>>, TError,ApplyTesUpdatesToExistingDraftsMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof applyTesUpdatesToExistingDrafts>>,
        TError,
        ApplyTesUpdatesToExistingDraftsMutationVariables,
        TContext
      > => {
      return useMutation(getApplyTesUpdatesToExistingDraftsMutationOptions(options), queryClient);
    }
    /**
 * Create new draft configurations from selected active configurations.
 *
 * Each new draft uses the latest TES release and inherits all settings
 * (custom codes, section processing, code exclusions) from the active config.
 * Active configurations remain unchanged until new drafts are activated.
 * @summary Create Drafts From Active Configurations
 */
export const createDraftsFromActiveConfigurations = (
    createDraftsFromActiveConfigsRequest: CreateDraftsFromActiveConfigsRequest, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<CreateDraftsFromActiveConfigsResponse>> => {


    return axios.default.post(
      `/api/v1/tes/configurations/drafts-from-active`,
      createDraftsFromActiveConfigsRequest,options
    );
  }

export const getCreateDraftsFromActiveConfigurationsUrl = () => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/tes/configurations/drafts-from-active`,
    baseURL: '',


  });
}




export const getCreateDraftsFromActiveConfigurationsMutationKey = () => ['createDraftsFromActiveConfigurations'] as const;

export const getCreateDraftsFromActiveConfigurationsMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createDraftsFromActiveConfigurations>>, TError,CreateDraftsFromActiveConfigurationsMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof createDraftsFromActiveConfigurations>>, TError,CreateDraftsFromActiveConfigurationsMutationVariables, TContext> => {

const mutationKey = getCreateDraftsFromActiveConfigurationsMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createDraftsFromActiveConfigurations>>, CreateDraftsFromActiveConfigurationsMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  createDraftsFromActiveConfigurations(data,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type CreateDraftsFromActiveConfigurationsMutationResult = NonNullable<Awaited<ReturnType<typeof createDraftsFromActiveConfigurations>>>
    export type CreateDraftsFromActiveConfigurationsMutationBody = CreateDraftsFromActiveConfigsRequest
    export type CreateDraftsFromActiveConfigurationsMutationError = AxiosError<HTTPValidationError>
    export type CreateDraftsFromActiveConfigurationsMutationVariables = {data: CreateDraftsFromActiveConfigsRequest}

    /**
 * Create new draft configurations from selected active configurations.
 *
 * Each new draft uses the latest TES release and inherits all settings
 * (custom codes, section processing, code exclusions) from the active config.
 * Active configurations remain unchanged until new drafts are activated.
 * @summary Create Drafts From Active Configurations
 */
export const useCreateDraftsFromActiveConfigurations = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createDraftsFromActiveConfigurations>>, TError,CreateDraftsFromActiveConfigurationsMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createDraftsFromActiveConfigurations>>,
        TError,
        CreateDraftsFromActiveConfigurationsMutationVariables,
        TContext
      > => {
      return useMutation(getCreateDraftsFromActiveConfigurationsMutationOptions(options), queryClient);
    }
