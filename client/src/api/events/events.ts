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
  CustomCodeUploadEventResponse,
  EventsResponse,
  GetEventsExportApiV1EventsExportGetParams,
  GetEventsParams,
  HTTPValidationError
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
 * Returns a list of all events for a jurisdiction, ordered from newest to oldest.
 *
 * Args:
 *     user (DbUser): The user making the request.
 *     db (AsyncDatabaseConnection): Database connection.
 *     logger (Logger): Standard logger.
 *     page (int): page of events to return to the client.
 *     canonical_url (str | None): An optional filter on the condition.
 *
 * Returns:
 *     EventResponse: A bundle with
 *         - Total page count
 *         - The list of AuditEvents relevant for the (optional) filter
 *         - The list of condition information with potentially filter-able data
 * @summary Get Events
 */
export const getEvents = (
    params?: GetEventsParams, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<EventsResponse>> => {


    return axios.default.get(
      `/api/v1/events/`,{
    ...options,
        params: {...params, ...options?.params},}
    );
  }

export const getGetEventsUrl = (params?: GetEventsParams,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/events/`,
    baseURL: '',
    params,

  });
}




export const getGetEventsQueryKey = (params?: GetEventsParams,) => {
    const queryKey = [
    `/api/v1/events/`, ...(params ? [params] : [])
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getEvents>>, AxiosError<HTTPValidationError>>;
    }


export const getGetEventsQueryOptions = <TData = Awaited<ReturnType<typeof getEvents>>, TError = AxiosError<HTTPValidationError>>(params?: GetEventsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEvents>>, TError, TData>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetEventsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getEvents>>> = ({ signal }) => getEvents(params, { signal, ...axiosOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getEvents>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getEvents>>, TError> }
}

export type GetEventsQueryResult = NonNullable<Awaited<ReturnType<typeof getEvents>>>
export type GetEventsQueryError = AxiosError<HTTPValidationError>


/**
 * Returns a list of all events for a jurisdiction, ordered from newest to oldest.
 *
 * Args:
 *     user (DbUser): The user making the request.
 *     db (AsyncDatabaseConnection): Database connection.
 *     logger (Logger): Standard logger.
 *     page (int): page of events to return to the client.
 *     canonical_url (str | None): An optional filter on the condition.
 *
 * Returns:
 *     EventResponse: A bundle with
 *         - Total page count
 *         - The list of AuditEvents relevant for the (optional) filter
 *         - The list of condition information with potentially filter-able data
 * @summary Get Events
 */
export function useGetEvents<TData = Awaited<ReturnType<typeof getEvents>>, TError = AxiosError<HTTPValidationError>>(
 params: undefined |  GetEventsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEvents>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getEvents>>,
          TError,
          Awaited<ReturnType<typeof getEvents>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getEvents>>, TError> }
/**
 * Returns a list of all events for a jurisdiction, ordered from newest to oldest.
 *
 * Args:
 *     user (DbUser): The user making the request.
 *     db (AsyncDatabaseConnection): Database connection.
 *     logger (Logger): Standard logger.
 *     page (int): page of events to return to the client.
 *     canonical_url (str | None): An optional filter on the condition.
 *
 * Returns:
 *     EventResponse: A bundle with
 *         - Total page count
 *         - The list of AuditEvents relevant for the (optional) filter
 *         - The list of condition information with potentially filter-able data
 * @summary Get Events
 */
export function useGetEvents<TData = Awaited<ReturnType<typeof getEvents>>, TError = AxiosError<HTTPValidationError>>(
 params?: GetEventsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEvents>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getEvents>>,
          TError,
          Awaited<ReturnType<typeof getEvents>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getEvents>>, TError> }
/**
 * Returns a list of all events for a jurisdiction, ordered from newest to oldest.
 *
 * Args:
 *     user (DbUser): The user making the request.
 *     db (AsyncDatabaseConnection): Database connection.
 *     logger (Logger): Standard logger.
 *     page (int): page of events to return to the client.
 *     canonical_url (str | None): An optional filter on the condition.
 *
 * Returns:
 *     EventResponse: A bundle with
 *         - Total page count
 *         - The list of AuditEvents relevant for the (optional) filter
 *         - The list of condition information with potentially filter-able data
 * @summary Get Events
 */
export function useGetEvents<TData = Awaited<ReturnType<typeof getEvents>>, TError = AxiosError<HTTPValidationError>>(
 params?: GetEventsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEvents>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getEvents>>, TError> }
/**
 * Returns a list of all events for a jurisdiction, ordered from newest to oldest.
 *
 * Args:
 *     user (DbUser): The user making the request.
 *     db (AsyncDatabaseConnection): Database connection.
 *     logger (Logger): Standard logger.
 *     page (int): page of events to return to the client.
 *     canonical_url (str | None): An optional filter on the condition.
 *
 * Returns:
 *     EventResponse: A bundle with
 *         - Total page count
 *         - The list of AuditEvents relevant for the (optional) filter
 *         - The list of condition information with potentially filter-able data
 * @summary Get Events
 */
export function useGetEvents<TData = Awaited<ReturnType<typeof getEvents>>, TError = AxiosError<HTTPValidationError>>(
 params?: GetEventsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEvents>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getEvents>>, TError> } {

  const queryOptions = getGetEventsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getEvents>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






/**
 * Returns a list of all custom code upload events associated with a parent event ID.
 *
 * Args:
 *     event_id (UUID): The parent event
 *     user (DbUser): The logged in user
 *     db (AsyncDatabaseConnection): The database connection
 *
 * Raises:
 *     HTTPException: 404 if event with requested ID is not found or does not belong to user's jurisdiction
 * @summary Get Custom Code Upload Events
 */
export const getCustomCodeUploadEvents = (
    eventId: string, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<CustomCodeUploadEventResponse[]>> => {


    return axios.default.get(
      `/api/v1/events/${eventId}/custom-code-uploads`,options
    );
  }

export const getGetCustomCodeUploadEventsUrl = (eventId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/events/${eventId}/custom-code-uploads`,
    baseURL: '',


  });
}




export const getGetCustomCodeUploadEventsQueryKey = (eventId: string,) => {
    const queryKey = [
    `/api/v1/events/${eventId}/custom-code-uploads`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getCustomCodeUploadEvents>>, AxiosError<HTTPValidationError>>;
    }


export const getGetCustomCodeUploadEventsQueryOptions = <TData = Awaited<ReturnType<typeof getCustomCodeUploadEvents>>, TError = AxiosError<HTTPValidationError>>(eventId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCustomCodeUploadEvents>>, TError, TData>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetCustomCodeUploadEventsQueryKey(eventId);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getCustomCodeUploadEvents>>> = ({ signal }) => getCustomCodeUploadEvents(eventId, { signal, ...axiosOptions });





   return  { queryKey, queryFn, enabled: eventId !== null && eventId !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getCustomCodeUploadEvents>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCustomCodeUploadEvents>>, TError> }
}

export type GetCustomCodeUploadEventsQueryResult = NonNullable<Awaited<ReturnType<typeof getCustomCodeUploadEvents>>>
export type GetCustomCodeUploadEventsQueryError = AxiosError<HTTPValidationError>


/**
 * Returns a list of all custom code upload events associated with a parent event ID.
 *
 * Args:
 *     event_id (UUID): The parent event
 *     user (DbUser): The logged in user
 *     db (AsyncDatabaseConnection): The database connection
 *
 * Raises:
 *     HTTPException: 404 if event with requested ID is not found or does not belong to user's jurisdiction
 * @summary Get Custom Code Upload Events
 */
export function useGetCustomCodeUploadEvents<TData = Awaited<ReturnType<typeof getCustomCodeUploadEvents>>, TError = AxiosError<HTTPValidationError>>(
 eventId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCustomCodeUploadEvents>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getCustomCodeUploadEvents>>,
          TError,
          Awaited<ReturnType<typeof getCustomCodeUploadEvents>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCustomCodeUploadEvents>>, TError> }
/**
 * Returns a list of all custom code upload events associated with a parent event ID.
 *
 * Args:
 *     event_id (UUID): The parent event
 *     user (DbUser): The logged in user
 *     db (AsyncDatabaseConnection): The database connection
 *
 * Raises:
 *     HTTPException: 404 if event with requested ID is not found or does not belong to user's jurisdiction
 * @summary Get Custom Code Upload Events
 */
export function useGetCustomCodeUploadEvents<TData = Awaited<ReturnType<typeof getCustomCodeUploadEvents>>, TError = AxiosError<HTTPValidationError>>(
 eventId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCustomCodeUploadEvents>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getCustomCodeUploadEvents>>,
          TError,
          Awaited<ReturnType<typeof getCustomCodeUploadEvents>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCustomCodeUploadEvents>>, TError> }
/**
 * Returns a list of all custom code upload events associated with a parent event ID.
 *
 * Args:
 *     event_id (UUID): The parent event
 *     user (DbUser): The logged in user
 *     db (AsyncDatabaseConnection): The database connection
 *
 * Raises:
 *     HTTPException: 404 if event with requested ID is not found or does not belong to user's jurisdiction
 * @summary Get Custom Code Upload Events
 */
export function useGetCustomCodeUploadEvents<TData = Awaited<ReturnType<typeof getCustomCodeUploadEvents>>, TError = AxiosError<HTTPValidationError>>(
 eventId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCustomCodeUploadEvents>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCustomCodeUploadEvents>>, TError> }
/**
 * Returns a list of all custom code upload events associated with a parent event ID.
 *
 * Args:
 *     event_id (UUID): The parent event
 *     user (DbUser): The logged in user
 *     db (AsyncDatabaseConnection): The database connection
 *
 * Raises:
 *     HTTPException: 404 if event with requested ID is not found or does not belong to user's jurisdiction
 * @summary Get Custom Code Upload Events
 */
export function useGetCustomCodeUploadEvents<TData = Awaited<ReturnType<typeof getCustomCodeUploadEvents>>, TError = AxiosError<HTTPValidationError>>(
 eventId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCustomCodeUploadEvents>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCustomCodeUploadEvents>>, TError> } {

  const queryOptions = getGetCustomCodeUploadEventsQueryOptions(eventId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCustomCodeUploadEvents>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






/**
 * Generate a CSV export of all events within a jurisdiction.
 *
 * Args:
 *     timezone (str): The user's IANA timezone
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): The database connection
 *     canonical_url (str | None): An optional canonical URL to filter the export by condition
 *
 * Returns:
 *     Response: The generated CSV file
 * @summary Get Events Export
 */
export const getEventsExportApiV1EventsExportGet = (
    params?: GetEventsExportApiV1EventsExportGetParams, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<void>> => {


    return axios.default.get(
      `/api/v1/events/export`,{
    ...options,
        params: {...params, ...options?.params},}
    );
  }

export const getGetEventsExportApiV1EventsExportGetUrl = (params?: GetEventsExportApiV1EventsExportGetParams,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/events/export`,
    baseURL: '',
    params,

  });
}




export const getGetEventsExportApiV1EventsExportGetQueryKey = (params?: GetEventsExportApiV1EventsExportGetParams,) => {
    const queryKey = [
    `/api/v1/events/export`, ...(params ? [params] : [])
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>, AxiosError<HTTPValidationError>>;
    }


export const getGetEventsExportApiV1EventsExportGetQueryOptions = <TData = Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>, TError = AxiosError<HTTPValidationError>>(params?: GetEventsExportApiV1EventsExportGetParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>, TError, TData>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetEventsExportApiV1EventsExportGetQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>> = ({ signal }) => getEventsExportApiV1EventsExportGet(params, { signal, ...axiosOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>, TError> }
}

export type GetEventsExportApiV1EventsExportGetQueryResult = NonNullable<Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>>
export type GetEventsExportApiV1EventsExportGetQueryError = AxiosError<HTTPValidationError>


/**
 * Generate a CSV export of all events within a jurisdiction.
 *
 * Args:
 *     timezone (str): The user's IANA timezone
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): The database connection
 *     canonical_url (str | None): An optional canonical URL to filter the export by condition
 *
 * Returns:
 *     Response: The generated CSV file
 * @summary Get Events Export
 */
export function useGetEventsExportApiV1EventsExportGet<TData = Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>, TError = AxiosError<HTTPValidationError>>(
 params: undefined |  GetEventsExportApiV1EventsExportGetParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>,
          TError,
          Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>, TError> }
/**
 * Generate a CSV export of all events within a jurisdiction.
 *
 * Args:
 *     timezone (str): The user's IANA timezone
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): The database connection
 *     canonical_url (str | None): An optional canonical URL to filter the export by condition
 *
 * Returns:
 *     Response: The generated CSV file
 * @summary Get Events Export
 */
export function useGetEventsExportApiV1EventsExportGet<TData = Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>, TError = AxiosError<HTTPValidationError>>(
 params?: GetEventsExportApiV1EventsExportGetParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>,
          TError,
          Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>, TError> }
/**
 * Generate a CSV export of all events within a jurisdiction.
 *
 * Args:
 *     timezone (str): The user's IANA timezone
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): The database connection
 *     canonical_url (str | None): An optional canonical URL to filter the export by condition
 *
 * Returns:
 *     Response: The generated CSV file
 * @summary Get Events Export
 */
export function useGetEventsExportApiV1EventsExportGet<TData = Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>, TError = AxiosError<HTTPValidationError>>(
 params?: GetEventsExportApiV1EventsExportGetParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>, TError> }
/**
 * Generate a CSV export of all events within a jurisdiction.
 *
 * Args:
 *     timezone (str): The user's IANA timezone
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): The database connection
 *     canonical_url (str | None): An optional canonical URL to filter the export by condition
 *
 * Returns:
 *     Response: The generated CSV file
 * @summary Get Events Export
 */
export function useGetEventsExportApiV1EventsExportGet<TData = Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>, TError = AxiosError<HTTPValidationError>>(
 params?: GetEventsExportApiV1EventsExportGetParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>, TError> } {

  const queryOptions = getGetEventsExportApiV1EventsExportGetQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getEventsExportApiV1EventsExportGet>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






/**
 * Exports the historical condition codes associated with a code-set event.
 * @summary Get Event Codes Export
 */
export const getEventCodesExportApiV1EventsEventIdCodesExportGet = (
    eventId: string, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<void>> => {


    return axios.default.get(
      `/api/v1/events/${eventId}/codes/export`,options
    );
  }

export const getGetEventCodesExportApiV1EventsEventIdCodesExportGetUrl = (eventId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/events/${eventId}/codes/export`,
    baseURL: '',


  });
}




export const getGetEventCodesExportApiV1EventsEventIdCodesExportGetQueryKey = (eventId: string,) => {
    const queryKey = [
    `/api/v1/events/${eventId}/codes/export`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>, AxiosError<HTTPValidationError>>;
    }


export const getGetEventCodesExportApiV1EventsEventIdCodesExportGetQueryOptions = <TData = Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>, TError = AxiosError<HTTPValidationError>>(eventId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>, TError, TData>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetEventCodesExportApiV1EventsEventIdCodesExportGetQueryKey(eventId);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>> = ({ signal }) => getEventCodesExportApiV1EventsEventIdCodesExportGet(eventId, { signal, ...axiosOptions });





   return  { queryKey, queryFn, enabled: eventId !== null && eventId !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>, TError> }
}

export type GetEventCodesExportApiV1EventsEventIdCodesExportGetQueryResult = NonNullable<Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>>
export type GetEventCodesExportApiV1EventsEventIdCodesExportGetQueryError = AxiosError<HTTPValidationError>


/**
 * Exports the historical condition codes associated with a code-set event.
 * @summary Get Event Codes Export
 */
export function useGetEventCodesExportApiV1EventsEventIdCodesExportGet<TData = Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>, TError = AxiosError<HTTPValidationError>>(
 eventId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>,
          TError,
          Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>, TError> }
/**
 * Exports the historical condition codes associated with a code-set event.
 * @summary Get Event Codes Export
 */
export function useGetEventCodesExportApiV1EventsEventIdCodesExportGet<TData = Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>, TError = AxiosError<HTTPValidationError>>(
 eventId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>,
          TError,
          Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>, TError> }
/**
 * Exports the historical condition codes associated with a code-set event.
 * @summary Get Event Codes Export
 */
export function useGetEventCodesExportApiV1EventsEventIdCodesExportGet<TData = Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>, TError = AxiosError<HTTPValidationError>>(
 eventId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>, TError> }
/**
 * Exports the historical condition codes associated with a code-set event.
 * @summary Get Event Codes Export
 */
export function useGetEventCodesExportApiV1EventsEventIdCodesExportGet<TData = Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>, TError = AxiosError<HTTPValidationError>>(
 eventId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>, TError> } {

  const queryOptions = getGetEventCodesExportApiV1EventsEventIdCodesExportGetQueryOptions(eventId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getEventCodesExportApiV1EventsEventIdCodesExportGet>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}
