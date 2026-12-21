import {
  useInfiniteQuery,
  useMutation,
  useQuery
} from '@tanstack/react-query';
import type {
  DataTag,
  DefinedInitialDataOptions,
  DefinedUseInfiniteQueryResult,
  DefinedUseQueryResult,
  InfiniteData,
  MutationFunction,
  QueryClient,
  QueryFunction,
  QueryKey,
  UndefinedInitialDataOptions,
  UseInfiniteQueryOptions,
  UseInfiniteQueryResult,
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
  AddCustomCodeInput,
  AddSectionInput,
  AssociateCodesetInput,
  AssociateCodesetResponse,
  BodyRunInlineConfigurationTest,
  BodySetCodesStatus,
  BulkDeleteCustomCodesInput,
  CodeCountsResponse,
  CodeFilterOptionsResponse,
  CodesResponse,
  ConfigurationStatusUpdateResponse,
  ConfigurationTestResponse,
  ConfirmUploadCustomCodesInput,
  CreateConfigInput,
  CreateConfigurationResponse,
  CustomCodeResponse,
  DeleteSectionInput,
  GetCodesParams,
  GetConfigurationResponse,
  GetConfigurationsResponse,
  HTTPValidationError,
  SectionUpdateInput,
  SerializedFilesResponse,
  SetCodesStatusParams,
  UpdateCustomCodeInput,
  UpdateSectionProcessingResponse,
  UploadCustomCodesCsvInput,
  UploadCustomCodesPreviewResponse,
  ValidateCustomCodeInput,
  ValidateCustomCodeResponse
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
 * Returns a list of configurations based on the logged-in user.
 *
 * Returns:
 *     List of configuration objects.
 * @summary Get Configurations
 */
export const getConfigurations = (
     options?: AxiosRequestConfig
 ): Promise<AxiosResponse<GetConfigurationsResponse[]>> => {


    return axios.default.get(
      `/api/v1/configurations/`,options
    );
  }

export const getGetConfigurationsUrl = () => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/`,
    baseURL: '',


  });
}




export const getGetConfigurationsQueryKey = () => {
    const queryKey = [
    `/api/v1/configurations/`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getConfigurations>>, AxiosError<unknown>>;
    }


export const getGetConfigurationsQueryOptions = <TData = Awaited<ReturnType<typeof getConfigurations>>, TError = AxiosError<unknown>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfigurations>>, TError, TData>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetConfigurationsQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getConfigurations>>> = ({ signal }) => getConfigurations({ signal, ...axiosOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getConfigurations>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfigurations>>, TError> }
}

export type GetConfigurationsQueryResult = NonNullable<Awaited<ReturnType<typeof getConfigurations>>>
export type GetConfigurationsQueryError = AxiosError<unknown>


/**
 * Returns a list of configurations based on the logged-in user.
 *
 * Returns:
 *     List of configuration objects.
 * @summary Get Configurations
 */
export function useGetConfigurations<TData = Awaited<ReturnType<typeof getConfigurations>>, TError = AxiosError<unknown>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfigurations>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getConfigurations>>,
          TError,
          Awaited<ReturnType<typeof getConfigurations>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfigurations>>, TError> }
/**
 * Returns a list of configurations based on the logged-in user.
 *
 * Returns:
 *     List of configuration objects.
 * @summary Get Configurations
 */
export function useGetConfigurations<TData = Awaited<ReturnType<typeof getConfigurations>>, TError = AxiosError<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfigurations>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getConfigurations>>,
          TError,
          Awaited<ReturnType<typeof getConfigurations>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfigurations>>, TError> }
/**
 * Returns a list of configurations based on the logged-in user.
 *
 * Returns:
 *     List of configuration objects.
 * @summary Get Configurations
 */
export function useGetConfigurations<TData = Awaited<ReturnType<typeof getConfigurations>>, TError = AxiosError<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfigurations>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfigurations>>, TError> }
/**
 * Returns a list of configurations based on the logged-in user.
 *
 * Returns:
 *     List of configuration objects.
 * @summary Get Configurations
 */
export function useGetConfigurations<TData = Awaited<ReturnType<typeof getConfigurations>>, TError = AxiosError<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfigurations>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfigurations>>, TError> } {

  const queryOptions = getGetConfigurationsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfigurations>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






/**
 * Create a new configuration for a jurisdiction.
 * @summary Create Configuration
 */
export const createConfiguration = (
    createConfigInput: CreateConfigInput, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<CreateConfigurationResponse>> => {


    return axios.default.post(
      `/api/v1/configurations/`,
      createConfigInput,options
    );
  }

export const getCreateConfigurationUrl = () => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/`,
    baseURL: '',


  });
}




export const getCreateConfigurationMutationKey = () => ['createConfiguration'] as const;

export const getCreateConfigurationMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createConfiguration>>, TError,CreateConfigurationMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof createConfiguration>>, TError,CreateConfigurationMutationVariables, TContext> => {

const mutationKey = getCreateConfigurationMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createConfiguration>>, CreateConfigurationMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  createConfiguration(data,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type CreateConfigurationMutationResult = NonNullable<Awaited<ReturnType<typeof createConfiguration>>>
    export type CreateConfigurationMutationBody = CreateConfigInput
    export type CreateConfigurationMutationError = AxiosError<HTTPValidationError>
    export type CreateConfigurationMutationVariables = {data: CreateConfigInput}

    /**
 * Create a new configuration for a jurisdiction.
 * @summary Create Configuration
 */
export const useCreateConfiguration = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createConfiguration>>, TError,CreateConfigurationMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createConfiguration>>,
        TError,
        CreateConfigurationMutationVariables,
        TContext
      > => {
      return useMutation(getCreateConfigurationMutationOptions(options), queryClient);
    }
    /**
 * Given an active configuration ID, fetches and returns the serialized configuration file content from S3.
 *
 * Args:
 *     configuration_id (UUID): The active configuration ID
 *     user (DbUser): The logged-in user
 *     app_config (AppConfig): The required application environment variables
 *     db (AsyncDatabaseConnection): The database connection
 *     logger (Logger): The standard app logger
 *
 * Raises:
 *     HTTPException: 403 if not running locally
 *     HTTPException: 404 if configuration cannot be found in the user's jurisdiction
 *     HTTPException: 400 if the configuration's status is not `active`
 *     HTTPException: 404 if the configuration's primary condition is not found
 *
 * Returns:
 *     Response: The serialized configuration file content
 * @summary Get Serialized Configuration
 */
export const getSerializedConfiguration = (
    configurationId: string, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<SerializedFilesResponse>> => {


    return axios.default.get(
      `/api/v1/configurations/${configurationId}/serialized`,options
    );
  }

export const getGetSerializedConfigurationUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/serialized`,
    baseURL: '',


  });
}




export const getGetSerializedConfigurationQueryKey = (configurationId: string,) => {
    const queryKey = [
    `/api/v1/configurations/${configurationId}/serialized`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getSerializedConfiguration>>, AxiosError<HTTPValidationError>>;
    }


export const getGetSerializedConfigurationQueryOptions = <TData = Awaited<ReturnType<typeof getSerializedConfiguration>>, TError = AxiosError<HTTPValidationError>>(configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSerializedConfiguration>>, TError, TData>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetSerializedConfigurationQueryKey(configurationId);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getSerializedConfiguration>>> = ({ signal }) => getSerializedConfiguration(configurationId, { signal, ...axiosOptions });





   return  { queryKey, queryFn, enabled: configurationId !== null && configurationId !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getSerializedConfiguration>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getSerializedConfiguration>>, TError> }
}

export type GetSerializedConfigurationQueryResult = NonNullable<Awaited<ReturnType<typeof getSerializedConfiguration>>>
export type GetSerializedConfigurationQueryError = AxiosError<HTTPValidationError>


/**
 * Given an active configuration ID, fetches and returns the serialized configuration file content from S3.
 *
 * Args:
 *     configuration_id (UUID): The active configuration ID
 *     user (DbUser): The logged-in user
 *     app_config (AppConfig): The required application environment variables
 *     db (AsyncDatabaseConnection): The database connection
 *     logger (Logger): The standard app logger
 *
 * Raises:
 *     HTTPException: 403 if not running locally
 *     HTTPException: 404 if configuration cannot be found in the user's jurisdiction
 *     HTTPException: 400 if the configuration's status is not `active`
 *     HTTPException: 404 if the configuration's primary condition is not found
 *
 * Returns:
 *     Response: The serialized configuration file content
 * @summary Get Serialized Configuration
 */
export function useGetSerializedConfiguration<TData = Awaited<ReturnType<typeof getSerializedConfiguration>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSerializedConfiguration>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getSerializedConfiguration>>,
          TError,
          Awaited<ReturnType<typeof getSerializedConfiguration>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getSerializedConfiguration>>, TError> }
/**
 * Given an active configuration ID, fetches and returns the serialized configuration file content from S3.
 *
 * Args:
 *     configuration_id (UUID): The active configuration ID
 *     user (DbUser): The logged-in user
 *     app_config (AppConfig): The required application environment variables
 *     db (AsyncDatabaseConnection): The database connection
 *     logger (Logger): The standard app logger
 *
 * Raises:
 *     HTTPException: 403 if not running locally
 *     HTTPException: 404 if configuration cannot be found in the user's jurisdiction
 *     HTTPException: 400 if the configuration's status is not `active`
 *     HTTPException: 404 if the configuration's primary condition is not found
 *
 * Returns:
 *     Response: The serialized configuration file content
 * @summary Get Serialized Configuration
 */
export function useGetSerializedConfiguration<TData = Awaited<ReturnType<typeof getSerializedConfiguration>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSerializedConfiguration>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getSerializedConfiguration>>,
          TError,
          Awaited<ReturnType<typeof getSerializedConfiguration>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getSerializedConfiguration>>, TError> }
/**
 * Given an active configuration ID, fetches and returns the serialized configuration file content from S3.
 *
 * Args:
 *     configuration_id (UUID): The active configuration ID
 *     user (DbUser): The logged-in user
 *     app_config (AppConfig): The required application environment variables
 *     db (AsyncDatabaseConnection): The database connection
 *     logger (Logger): The standard app logger
 *
 * Raises:
 *     HTTPException: 403 if not running locally
 *     HTTPException: 404 if configuration cannot be found in the user's jurisdiction
 *     HTTPException: 400 if the configuration's status is not `active`
 *     HTTPException: 404 if the configuration's primary condition is not found
 *
 * Returns:
 *     Response: The serialized configuration file content
 * @summary Get Serialized Configuration
 */
export function useGetSerializedConfiguration<TData = Awaited<ReturnType<typeof getSerializedConfiguration>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSerializedConfiguration>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getSerializedConfiguration>>, TError> }
/**
 * Given an active configuration ID, fetches and returns the serialized configuration file content from S3.
 *
 * Args:
 *     configuration_id (UUID): The active configuration ID
 *     user (DbUser): The logged-in user
 *     app_config (AppConfig): The required application environment variables
 *     db (AsyncDatabaseConnection): The database connection
 *     logger (Logger): The standard app logger
 *
 * Raises:
 *     HTTPException: 403 if not running locally
 *     HTTPException: 404 if configuration cannot be found in the user's jurisdiction
 *     HTTPException: 400 if the configuration's status is not `active`
 *     HTTPException: 404 if the configuration's primary condition is not found
 *
 * Returns:
 *     Response: The serialized configuration file content
 * @summary Get Serialized Configuration
 */
export function useGetSerializedConfiguration<TData = Awaited<ReturnType<typeof getSerializedConfiguration>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSerializedConfiguration>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getSerializedConfiguration>>, TError> } {

  const queryOptions = getGetSerializedConfigurationQueryOptions(configurationId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getSerializedConfiguration>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






/**
 * Get a single configuration by its ID including all associated conditions.
 * @summary Get Configuration
 */
export const getConfiguration = (
    configurationId: string, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<GetConfigurationResponse>> => {


    return axios.default.get(
      `/api/v1/configurations/${configurationId}`,options
    );
  }

export const getGetConfigurationUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}`,
    baseURL: '',


  });
}




export const getGetConfigurationQueryKey = (configurationId: string,) => {
    const queryKey = [
    `/api/v1/configurations/${configurationId}`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getConfiguration>>, AxiosError<HTTPValidationError>>;
    }


export const getGetConfigurationQueryOptions = <TData = Awaited<ReturnType<typeof getConfiguration>>, TError = AxiosError<HTTPValidationError>>(configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfiguration>>, TError, TData>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetConfigurationQueryKey(configurationId);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getConfiguration>>> = ({ signal }) => getConfiguration(configurationId, { signal, ...axiosOptions });





   return  { queryKey, queryFn, enabled: configurationId !== null && configurationId !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getConfiguration>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfiguration>>, TError> }
}

export type GetConfigurationQueryResult = NonNullable<Awaited<ReturnType<typeof getConfiguration>>>
export type GetConfigurationQueryError = AxiosError<HTTPValidationError>


/**
 * Get a single configuration by its ID including all associated conditions.
 * @summary Get Configuration
 */
export function useGetConfiguration<TData = Awaited<ReturnType<typeof getConfiguration>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfiguration>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getConfiguration>>,
          TError,
          Awaited<ReturnType<typeof getConfiguration>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfiguration>>, TError> }
/**
 * Get a single configuration by its ID including all associated conditions.
 * @summary Get Configuration
 */
export function useGetConfiguration<TData = Awaited<ReturnType<typeof getConfiguration>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfiguration>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getConfiguration>>,
          TError,
          Awaited<ReturnType<typeof getConfiguration>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfiguration>>, TError> }
/**
 * Get a single configuration by its ID including all associated conditions.
 * @summary Get Configuration
 */
export function useGetConfiguration<TData = Awaited<ReturnType<typeof getConfiguration>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfiguration>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfiguration>>, TError> }
/**
 * Get a single configuration by its ID including all associated conditions.
 * @summary Get Configuration
 */
export function useGetConfiguration<TData = Awaited<ReturnType<typeof getConfiguration>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfiguration>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfiguration>>, TError> } {

  const queryOptions = getGetConfigurationQueryOptions(configurationId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfiguration>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






/**
 * Associate a specified code set with the given configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration
 *     body (AssociateCodesetInput): payload containing a condition_id
 *     user (dict[str, Any], optional): User making the request
 *     db (AsyncDatabaseConnection, optional): Database connection
 *
 * Raises:
 *     HTTPException: 404 if configuration is not found in JD
 *     HTTPException: 404 if configuration is not found
 *     HTTPException: 409 if configuration is not a draft and therefore not editable
 *     HTTPException: 500 if configuration cannot be updated
 *
 * Returns:
 *     AssociateCodesetResponse: ID of updated configuration, the full list of included conditions,
 *           and the condition_name
 * @summary Associate Condition Codeset With Configuration
 */
export const associateConditionWithConfiguration = (
    configurationId: string,
    associateCodesetInput: AssociateCodesetInput, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<AssociateCodesetResponse>> => {


    return axios.default.put(
      `/api/v1/configurations/${configurationId}/code-sets`,
      associateCodesetInput,options
    );
  }

export const getAssociateConditionWithConfigurationUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/code-sets`,
    baseURL: '',


  });
}




export const getAssociateConditionWithConfigurationMutationKey = () => ['associateConditionWithConfiguration'] as const;

export const getAssociateConditionWithConfigurationMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof associateConditionWithConfiguration>>, TError,AssociateConditionWithConfigurationMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof associateConditionWithConfiguration>>, TError,AssociateConditionWithConfigurationMutationVariables, TContext> => {

const mutationKey = getAssociateConditionWithConfigurationMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof associateConditionWithConfiguration>>, AssociateConditionWithConfigurationMutationVariables> = (props) => {
          const {configurationId,data} = props ?? {};

          return  associateConditionWithConfiguration(configurationId,data,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AssociateConditionWithConfigurationMutationResult = NonNullable<Awaited<ReturnType<typeof associateConditionWithConfiguration>>>
    export type AssociateConditionWithConfigurationMutationBody = AssociateCodesetInput
    export type AssociateConditionWithConfigurationMutationError = AxiosError<HTTPValidationError>
    export type AssociateConditionWithConfigurationMutationVariables = {configurationId: string;data: AssociateCodesetInput}

    /**
 * Associate a specified code set with the given configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration
 *     body (AssociateCodesetInput): payload containing a condition_id
 *     user (dict[str, Any], optional): User making the request
 *     db (AsyncDatabaseConnection, optional): Database connection
 *
 * Raises:
 *     HTTPException: 404 if configuration is not found in JD
 *     HTTPException: 404 if configuration is not found
 *     HTTPException: 409 if configuration is not a draft and therefore not editable
 *     HTTPException: 500 if configuration cannot be updated
 *
 * Returns:
 *     AssociateCodesetResponse: ID of updated configuration, the full list of included conditions,
 *           and the condition_name
 * @summary Associate Condition Codeset With Configuration
 */
export const useAssociateConditionWithConfiguration = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof associateConditionWithConfiguration>>, TError,AssociateConditionWithConfigurationMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof associateConditionWithConfiguration>>,
        TError,
        AssociateConditionWithConfigurationMutationVariables,
        TContext
      > => {
      return useMutation(getAssociateConditionWithConfigurationMutationOptions(options), queryClient);
    }
    /**
 * Remove a specified code set from the given configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration
 *     condition_id (UUID): ID of the condition to remove
 *     user (DbUser): User making the request
 *     db (AsyncDatabaseConnection): Database connection
 *
 * Raises:
 *     HTTPException: 404 if configuration is not found in JD
 *     HTTPException: 404 if condition is not found
 *     HTTPException: 409 if trying to remove the main condition
 *     HTTPException: 409 if configuration is not a draft and therefore not editable
 *     HTTPException: 500 if configuration is cannot be updated
 *
 * Returns:
 *     AssociateCodesetResponse: ID of updated configuration and the full list
 *     of included conditions plus condition_name
 * @summary Remove Condition Codeset From Configuration
 */
export const disassociateConditionWithConfiguration = (
    configurationId: string,
    conditionId: string, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<AssociateCodesetResponse>> => {


    return axios.default.delete(
      `/api/v1/configurations/${configurationId}/code-sets/${conditionId}`,options
    );
  }

export const getDisassociateConditionWithConfigurationUrl = (configurationId: string,
    conditionId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/code-sets/${conditionId}`,
    baseURL: '',


  });
}




export const getDisassociateConditionWithConfigurationMutationKey = () => ['disassociateConditionWithConfiguration'] as const;

export const getDisassociateConditionWithConfigurationMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof disassociateConditionWithConfiguration>>, TError,DisassociateConditionWithConfigurationMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof disassociateConditionWithConfiguration>>, TError,DisassociateConditionWithConfigurationMutationVariables, TContext> => {

const mutationKey = getDisassociateConditionWithConfigurationMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof disassociateConditionWithConfiguration>>, DisassociateConditionWithConfigurationMutationVariables> = (props) => {
          const {configurationId,conditionId} = props ?? {};

          return  disassociateConditionWithConfiguration(configurationId,conditionId,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type DisassociateConditionWithConfigurationMutationResult = NonNullable<Awaited<ReturnType<typeof disassociateConditionWithConfiguration>>>

    export type DisassociateConditionWithConfigurationMutationError = AxiosError<HTTPValidationError>
    export type DisassociateConditionWithConfigurationMutationVariables = {configurationId: string;conditionId: string}

    /**
 * Remove a specified code set from the given configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration
 *     condition_id (UUID): ID of the condition to remove
 *     user (DbUser): User making the request
 *     db (AsyncDatabaseConnection): Database connection
 *
 * Raises:
 *     HTTPException: 404 if configuration is not found in JD
 *     HTTPException: 404 if condition is not found
 *     HTTPException: 409 if trying to remove the main condition
 *     HTTPException: 409 if configuration is not a draft and therefore not editable
 *     HTTPException: 500 if configuration is cannot be updated
 *
 * Returns:
 *     AssociateCodesetResponse: ID of updated configuration and the full list
 *     of included conditions plus condition_name
 * @summary Remove Condition Codeset From Configuration
 */
export const useDisassociateConditionWithConfiguration = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof disassociateConditionWithConfiguration>>, TError,DisassociateConditionWithConfigurationMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof disassociateConditionWithConfiguration>>,
        TError,
        DisassociateConditionWithConfigurationMutationVariables,
        TContext
      > => {
      return useMutation(getDisassociateConditionWithConfigurationMutationOptions(options), queryClient);
    }
    /**
 * Fetch a custom code by its ID.
 *
 * Args:
 *     configuration_id (UUID): The associated configuration ID
 *     id (UUID): The custom code ID
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): The database connection
 *
 * Raises:
 *     HTTPException: 404 if configuration can't be found
 *
 * Returns:
 *     CustomCodeResponse: The custom code response object
 * @summary Get Custom Code
 */
export const getCustomCode = (
    configurationId: string,
    id: string, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<CustomCodeResponse>> => {


    return axios.default.get(
      `/api/v1/configurations/${configurationId}/custom-codes/${id}`,options
    );
  }

export const getGetCustomCodeUrl = (configurationId: string,
    id: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/custom-codes/${id}`,
    baseURL: '',


  });
}




export const getGetCustomCodeQueryKey = (configurationId: string,
    id: string,) => {
    const queryKey = [
    `/api/v1/configurations/${configurationId}/custom-codes/${id}`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getCustomCode>>, AxiosError<HTTPValidationError>>;
    }


export const getGetCustomCodeQueryOptions = <TData = Awaited<ReturnType<typeof getCustomCode>>, TError = AxiosError<HTTPValidationError>>(configurationId: string,
    id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCustomCode>>, TError, TData>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetCustomCodeQueryKey(configurationId,id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getCustomCode>>> = ({ signal }) => getCustomCode(configurationId,id, { signal, ...axiosOptions });





   return  { queryKey, queryFn, enabled: configurationId !== null && configurationId !== undefined && id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getCustomCode>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCustomCode>>, TError> }
}

export type GetCustomCodeQueryResult = NonNullable<Awaited<ReturnType<typeof getCustomCode>>>
export type GetCustomCodeQueryError = AxiosError<HTTPValidationError>


/**
 * Fetch a custom code by its ID.
 *
 * Args:
 *     configuration_id (UUID): The associated configuration ID
 *     id (UUID): The custom code ID
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): The database connection
 *
 * Raises:
 *     HTTPException: 404 if configuration can't be found
 *
 * Returns:
 *     CustomCodeResponse: The custom code response object
 * @summary Get Custom Code
 */
export function useGetCustomCode<TData = Awaited<ReturnType<typeof getCustomCode>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string,
    id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCustomCode>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getCustomCode>>,
          TError,
          Awaited<ReturnType<typeof getCustomCode>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCustomCode>>, TError> }
/**
 * Fetch a custom code by its ID.
 *
 * Args:
 *     configuration_id (UUID): The associated configuration ID
 *     id (UUID): The custom code ID
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): The database connection
 *
 * Raises:
 *     HTTPException: 404 if configuration can't be found
 *
 * Returns:
 *     CustomCodeResponse: The custom code response object
 * @summary Get Custom Code
 */
export function useGetCustomCode<TData = Awaited<ReturnType<typeof getCustomCode>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string,
    id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCustomCode>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getCustomCode>>,
          TError,
          Awaited<ReturnType<typeof getCustomCode>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCustomCode>>, TError> }
/**
 * Fetch a custom code by its ID.
 *
 * Args:
 *     configuration_id (UUID): The associated configuration ID
 *     id (UUID): The custom code ID
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): The database connection
 *
 * Raises:
 *     HTTPException: 404 if configuration can't be found
 *
 * Returns:
 *     CustomCodeResponse: The custom code response object
 * @summary Get Custom Code
 */
export function useGetCustomCode<TData = Awaited<ReturnType<typeof getCustomCode>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string,
    id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCustomCode>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCustomCode>>, TError> }
/**
 * Fetch a custom code by its ID.
 *
 * Args:
 *     configuration_id (UUID): The associated configuration ID
 *     id (UUID): The custom code ID
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): The database connection
 *
 * Raises:
 *     HTTPException: 404 if configuration can't be found
 *
 * Returns:
 *     CustomCodeResponse: The custom code response object
 * @summary Get Custom Code
 */
export function useGetCustomCode<TData = Awaited<ReturnType<typeof getCustomCode>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string,
    id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCustomCode>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCustomCode>>, TError> } {

  const queryOptions = getGetCustomCodeQueryOptions(configurationId,id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCustomCode>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






/**
 * Delete a custom code from a configuration.
 *
 * Args:
 *     configuration_id (UUID): The ID of the configuration to modify.
 *     id (str): The ID of the custom code.
 *     user (dict[str, Any]): The logged-in user.
 *     db (AsyncDatabaseConnection): The database connection.
 *
 * Raises:
 *     HTTPException: 400 if id is not provided
 *     HTTPException: 404 if configuration can't be found
 *     HTTPException: 409 if configuration is not a draft and therefore not editable
 *     HTTPException: 500 if configuration can't be updated
 *
 * Returns:
 *     ConfigurationCustomCodeResponse: The updated configuration
 * @summary Delete Custom Code
 */
export const deleteCustomCodeFromConfiguration = (
    configurationId: string,
    id: string, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<CustomCodeResponse>> => {


    return axios.default.delete(
      `/api/v1/configurations/${configurationId}/custom-codes/${id}`,options
    );
  }

export const getDeleteCustomCodeFromConfigurationUrl = (configurationId: string,
    id: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/custom-codes/${id}`,
    baseURL: '',


  });
}




export const getDeleteCustomCodeFromConfigurationMutationKey = () => ['deleteCustomCodeFromConfiguration'] as const;

export const getDeleteCustomCodeFromConfigurationMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteCustomCodeFromConfiguration>>, TError,DeleteCustomCodeFromConfigurationMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof deleteCustomCodeFromConfiguration>>, TError,DeleteCustomCodeFromConfigurationMutationVariables, TContext> => {

const mutationKey = getDeleteCustomCodeFromConfigurationMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteCustomCodeFromConfiguration>>, DeleteCustomCodeFromConfigurationMutationVariables> = (props) => {
          const {configurationId,id} = props ?? {};

          return  deleteCustomCodeFromConfiguration(configurationId,id,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type DeleteCustomCodeFromConfigurationMutationResult = NonNullable<Awaited<ReturnType<typeof deleteCustomCodeFromConfiguration>>>

    export type DeleteCustomCodeFromConfigurationMutationError = AxiosError<HTTPValidationError>
    export type DeleteCustomCodeFromConfigurationMutationVariables = {configurationId: string;id: string}

    /**
 * Delete a custom code from a configuration.
 *
 * Args:
 *     configuration_id (UUID): The ID of the configuration to modify.
 *     id (str): The ID of the custom code.
 *     user (dict[str, Any]): The logged-in user.
 *     db (AsyncDatabaseConnection): The database connection.
 *
 * Raises:
 *     HTTPException: 400 if id is not provided
 *     HTTPException: 404 if configuration can't be found
 *     HTTPException: 409 if configuration is not a draft and therefore not editable
 *     HTTPException: 500 if configuration can't be updated
 *
 * Returns:
 *     ConfigurationCustomCodeResponse: The updated configuration
 * @summary Delete Custom Code
 */
export const useDeleteCustomCodeFromConfiguration = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteCustomCodeFromConfiguration>>, TError,DeleteCustomCodeFromConfigurationMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteCustomCodeFromConfiguration>>,
        TError,
        DeleteCustomCodeFromConfigurationMutationVariables,
        TContext
      > => {
      return useMutation(getDeleteCustomCodeFromConfigurationMutationOptions(options), queryClient);
    }
    /**
 * Add a user-defined custom code to a configuration.
 *
 * Args:
 *     configuration_id (UUID): The ID of the configuration to update.
 *     body (AddCustomCodeInput): The custom code information provided by the user.
 *     user (dict[str, Any]): The logged-in user.
 *     db (AsyncDatabaseConnection): The database connection.
 *
 * Raises:
 *     HTTPException: 404 if configuration isn't found
 *     HTTPException: 409 if configuration is not a draft and therefore not editable
 *     HTTPException: 500 if custom code can't be added
 *
 * Returns:
 *     ConfigurationCustomCodeResponse: Updated configuration
 * @summary Add Custom Code
 */
export const addCustomCodeToConfiguration = (
    configurationId: string,
    addCustomCodeInput: AddCustomCodeInput, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<CustomCodeResponse>> => {


    return axios.default.post(
      `/api/v1/configurations/${configurationId}/custom-codes`,
      addCustomCodeInput,options
    );
  }

export const getAddCustomCodeToConfigurationUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/custom-codes`,
    baseURL: '',


  });
}




export const getAddCustomCodeToConfigurationMutationKey = () => ['addCustomCodeToConfiguration'] as const;

export const getAddCustomCodeToConfigurationMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof addCustomCodeToConfiguration>>, TError,AddCustomCodeToConfigurationMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof addCustomCodeToConfiguration>>, TError,AddCustomCodeToConfigurationMutationVariables, TContext> => {

const mutationKey = getAddCustomCodeToConfigurationMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof addCustomCodeToConfiguration>>, AddCustomCodeToConfigurationMutationVariables> = (props) => {
          const {configurationId,data} = props ?? {};

          return  addCustomCodeToConfiguration(configurationId,data,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AddCustomCodeToConfigurationMutationResult = NonNullable<Awaited<ReturnType<typeof addCustomCodeToConfiguration>>>
    export type AddCustomCodeToConfigurationMutationBody = AddCustomCodeInput
    export type AddCustomCodeToConfigurationMutationError = AxiosError<HTTPValidationError>
    export type AddCustomCodeToConfigurationMutationVariables = {configurationId: string;data: AddCustomCodeInput}

    /**
 * Add a user-defined custom code to a configuration.
 *
 * Args:
 *     configuration_id (UUID): The ID of the configuration to update.
 *     body (AddCustomCodeInput): The custom code information provided by the user.
 *     user (dict[str, Any]): The logged-in user.
 *     db (AsyncDatabaseConnection): The database connection.
 *
 * Raises:
 *     HTTPException: 404 if configuration isn't found
 *     HTTPException: 409 if configuration is not a draft and therefore not editable
 *     HTTPException: 500 if custom code can't be added
 *
 * Returns:
 *     ConfigurationCustomCodeResponse: Updated configuration
 * @summary Add Custom Code
 */
export const useAddCustomCodeToConfiguration = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof addCustomCodeToConfiguration>>, TError,AddCustomCodeToConfigurationMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof addCustomCodeToConfiguration>>,
        TError,
        AddCustomCodeToConfigurationMutationVariables,
        TContext
      > => {
      return useMutation(getAddCustomCodeToConfigurationMutationOptions(options), queryClient);
    }
    /**
 * Modify a configuration's custom code based on system_key/code pair.
 *
 * Args:
 *     configuration_id (UUID): The ID of the configuration to modify.
 *     body (UpdateCustomCodeInput): User-provided object containing custom code info.
 *     user (dict[str, Any]): The logged-in user.
 *     db (AsyncDatabaseConnection): The database connection.
 *     logger (Logger): The system logger.
 *
 * Raises:
 *     HTTPException: 409 if configuration is not a draft and therefore not editable
 *     HTTPException: 500 if the configuration can't be updated
 *
 * Returns:
 *     ConfigurationCustomCodeResponse: The updated configuration.
 * @summary Edit Custom Code
 */
export const editCustomCodeFromConfiguration = (
    configurationId: string,
    updateCustomCodeInput: UpdateCustomCodeInput, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<CustomCodeResponse>> => {


    return axios.default.put(
      `/api/v1/configurations/${configurationId}/custom-codes`,
      updateCustomCodeInput,options
    );
  }

export const getEditCustomCodeFromConfigurationUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/custom-codes`,
    baseURL: '',


  });
}




export const getEditCustomCodeFromConfigurationMutationKey = () => ['editCustomCodeFromConfiguration'] as const;

export const getEditCustomCodeFromConfigurationMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof editCustomCodeFromConfiguration>>, TError,EditCustomCodeFromConfigurationMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof editCustomCodeFromConfiguration>>, TError,EditCustomCodeFromConfigurationMutationVariables, TContext> => {

const mutationKey = getEditCustomCodeFromConfigurationMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof editCustomCodeFromConfiguration>>, EditCustomCodeFromConfigurationMutationVariables> = (props) => {
          const {configurationId,data} = props ?? {};

          return  editCustomCodeFromConfiguration(configurationId,data,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type EditCustomCodeFromConfigurationMutationResult = NonNullable<Awaited<ReturnType<typeof editCustomCodeFromConfiguration>>>
    export type EditCustomCodeFromConfigurationMutationBody = UpdateCustomCodeInput
    export type EditCustomCodeFromConfigurationMutationError = AxiosError<HTTPValidationError>
    export type EditCustomCodeFromConfigurationMutationVariables = {configurationId: string;data: UpdateCustomCodeInput}

    /**
 * Modify a configuration's custom code based on system_key/code pair.
 *
 * Args:
 *     configuration_id (UUID): The ID of the configuration to modify.
 *     body (UpdateCustomCodeInput): User-provided object containing custom code info.
 *     user (dict[str, Any]): The logged-in user.
 *     db (AsyncDatabaseConnection): The database connection.
 *     logger (Logger): The system logger.
 *
 * Raises:
 *     HTTPException: 409 if configuration is not a draft and therefore not editable
 *     HTTPException: 500 if the configuration can't be updated
 *
 * Returns:
 *     ConfigurationCustomCodeResponse: The updated configuration.
 * @summary Edit Custom Code
 */
export const useEditCustomCodeFromConfiguration = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof editCustomCodeFromConfiguration>>, TError,EditCustomCodeFromConfigurationMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof editCustomCodeFromConfiguration>>,
        TError,
        EditCustomCodeFromConfigurationMutationVariables,
        TContext
      > => {
      return useMutation(getEditCustomCodeFromConfigurationMutationOptions(options), queryClient);
    }
    /**
 * Accepts a CSV payload in JSON body.
 *
 * Expected CSV headers:
 *     code,code_system,display_name
 *
 * Returns:
 *     UploadCustomCodesResponse
 * @summary Upload Custom Codes Csv
 */
export const uploadCustomCodesCsv = (
    configurationId: string,
    uploadCustomCodesCsvInput: UploadCustomCodesCsvInput, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<UploadCustomCodesPreviewResponse>> => {


    return axios.default.post(
      `/api/v1/configurations/${configurationId}/custom-codes/upload`,
      uploadCustomCodesCsvInput,options
    );
  }

export const getUploadCustomCodesCsvUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/custom-codes/upload`,
    baseURL: '',


  });
}




export const getUploadCustomCodesCsvMutationKey = () => ['uploadCustomCodesCsv'] as const;

export const getUploadCustomCodesCsvMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof uploadCustomCodesCsv>>, TError,UploadCustomCodesCsvMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof uploadCustomCodesCsv>>, TError,UploadCustomCodesCsvMutationVariables, TContext> => {

const mutationKey = getUploadCustomCodesCsvMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof uploadCustomCodesCsv>>, UploadCustomCodesCsvMutationVariables> = (props) => {
          const {configurationId,data} = props ?? {};

          return  uploadCustomCodesCsv(configurationId,data,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type UploadCustomCodesCsvMutationResult = NonNullable<Awaited<ReturnType<typeof uploadCustomCodesCsv>>>
    export type UploadCustomCodesCsvMutationBody = UploadCustomCodesCsvInput
    export type UploadCustomCodesCsvMutationError = AxiosError<HTTPValidationError>
    export type UploadCustomCodesCsvMutationVariables = {configurationId: string;data: UploadCustomCodesCsvInput}

    /**
 * Accepts a CSV payload in JSON body.
 *
 * Expected CSV headers:
 *     code,code_system,display_name
 *
 * Returns:
 *     UploadCustomCodesResponse
 * @summary Upload Custom Codes Csv
 */
export const useUploadCustomCodesCsv = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof uploadCustomCodesCsv>>, TError,UploadCustomCodesCsvMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof uploadCustomCodesCsv>>,
        TError,
        UploadCustomCodesCsvMutationVariables,
        TContext
      > => {
      return useMutation(getUploadCustomCodesCsvMutationOptions(options), queryClient);
    }
    /**
 * Confirm and save custom codes from preview list.
 * @summary Confirm Upload Custom Codes Csv
 */
export const confirmUploadCustomCodesCsv = (
    configurationId: string,
    confirmUploadCustomCodesInput: ConfirmUploadCustomCodesInput, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<CustomCodeResponse[]>> => {


    return axios.default.post(
      `/api/v1/configurations/${configurationId}/custom-codes/confirm`,
      confirmUploadCustomCodesInput,options
    );
  }

export const getConfirmUploadCustomCodesCsvUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/custom-codes/confirm`,
    baseURL: '',


  });
}




export const getConfirmUploadCustomCodesCsvMutationKey = () => ['confirmUploadCustomCodesCsv'] as const;

export const getConfirmUploadCustomCodesCsvMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof confirmUploadCustomCodesCsv>>, TError,ConfirmUploadCustomCodesCsvMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof confirmUploadCustomCodesCsv>>, TError,ConfirmUploadCustomCodesCsvMutationVariables, TContext> => {

const mutationKey = getConfirmUploadCustomCodesCsvMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof confirmUploadCustomCodesCsv>>, ConfirmUploadCustomCodesCsvMutationVariables> = (props) => {
          const {configurationId,data} = props ?? {};

          return  confirmUploadCustomCodesCsv(configurationId,data,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ConfirmUploadCustomCodesCsvMutationResult = NonNullable<Awaited<ReturnType<typeof confirmUploadCustomCodesCsv>>>
    export type ConfirmUploadCustomCodesCsvMutationBody = ConfirmUploadCustomCodesInput
    export type ConfirmUploadCustomCodesCsvMutationError = AxiosError<HTTPValidationError>
    export type ConfirmUploadCustomCodesCsvMutationVariables = {configurationId: string;data: ConfirmUploadCustomCodesInput}

    /**
 * Confirm and save custom codes from preview list.
 * @summary Confirm Upload Custom Codes Csv
 */
export const useConfirmUploadCustomCodesCsv = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof confirmUploadCustomCodesCsv>>, TError,ConfirmUploadCustomCodesCsvMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof confirmUploadCustomCodesCsv>>,
        TError,
        ConfirmUploadCustomCodesCsvMutationVariables,
        TContext
      > => {
      return useMutation(getConfirmUploadCustomCodesCsvMutationOptions(options), queryClient);
    }
    /**
 * Deletes custom codes in bulk for a given configuration.
 *
 * Args:
 *     configuration_id (UUID): The ID of the configuration to modify.
 *     body (BulkDeleteCustomCodesInput): The input body containing IDs of the custom codes.
 *     user (DbUser): The logged-in user.
 *     db (AsyncDatabaseConnection): The database connection.
 *
 * Raises:
 *     HTTPException: 404 if configuration can't be found
 *     HTTPException: 409 if configuration is not a draft and therefore not editable
 *     HTTPException: 500 if configuration can't be updated
 *
 * Returns:
 *     ConfigurationCustomCodeResponse: The updated configuration
 * @summary Bulk Delete Custom Codes
 */
export const deleteCustomCodes = (
    configurationId: string,
    bulkDeleteCustomCodesInput: BulkDeleteCustomCodesInput, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<CustomCodeResponse[]>> => {


    return axios.default.post(
      `/api/v1/configurations/${configurationId}/custom-codes/bulk-delete`,
      bulkDeleteCustomCodesInput,options
    );
  }

export const getDeleteCustomCodesUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/custom-codes/bulk-delete`,
    baseURL: '',


  });
}




export const getDeleteCustomCodesMutationKey = () => ['deleteCustomCodes'] as const;

export const getDeleteCustomCodesMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteCustomCodes>>, TError,DeleteCustomCodesMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof deleteCustomCodes>>, TError,DeleteCustomCodesMutationVariables, TContext> => {

const mutationKey = getDeleteCustomCodesMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteCustomCodes>>, DeleteCustomCodesMutationVariables> = (props) => {
          const {configurationId,data} = props ?? {};

          return  deleteCustomCodes(configurationId,data,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type DeleteCustomCodesMutationResult = NonNullable<Awaited<ReturnType<typeof deleteCustomCodes>>>
    export type DeleteCustomCodesMutationBody = BulkDeleteCustomCodesInput
    export type DeleteCustomCodesMutationError = AxiosError<HTTPValidationError>
    export type DeleteCustomCodesMutationVariables = {configurationId: string;data: BulkDeleteCustomCodesInput}

    /**
 * Deletes custom codes in bulk for a given configuration.
 *
 * Args:
 *     configuration_id (UUID): The ID of the configuration to modify.
 *     body (BulkDeleteCustomCodesInput): The input body containing IDs of the custom codes.
 *     user (DbUser): The logged-in user.
 *     db (AsyncDatabaseConnection): The database connection.
 *
 * Raises:
 *     HTTPException: 404 if configuration can't be found
 *     HTTPException: 409 if configuration is not a draft and therefore not editable
 *     HTTPException: 500 if configuration can't be updated
 *
 * Returns:
 *     ConfigurationCustomCodeResponse: The updated configuration
 * @summary Bulk Delete Custom Codes
 */
export const useDeleteCustomCodes = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteCustomCodes>>, TError,DeleteCustomCodesMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteCustomCodes>>,
        TError,
        DeleteCustomCodesMutationVariables,
        TContext
      > => {
      return useMutation(getDeleteCustomCodesMutationOptions(options), queryClient);
    }
    /**
 * Determines whether a custom code update is valid or not.
 *
 * If the desired code is already associated with the configuration, then the update is
 * invalid.
 *
 * Args:
 *     configuration_id (UUID): The configuration ID
 *     body (ValidateCustomCodeInput): Body including the code to validate
 *     user (DbUser, optional): The logged in user
 *     db (AsyncDatabaseConnection, optional): The database connection
 *
 * Returns:
 *     bool: Returns True if the code has not been used, otherwise returns False
 * @summary Validate Custom Code
 */
export const validateCustomCodeFromConfiguration = (
    configurationId: string,
    validateCustomCodeInput: ValidateCustomCodeInput, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<ValidateCustomCodeResponse>> => {


    return axios.default.post(
      `/api/v1/configurations/${configurationId}/custom-codes/validate`,
      validateCustomCodeInput,options
    );
  }

export const getValidateCustomCodeFromConfigurationUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/custom-codes/validate`,
    baseURL: '',


  });
}




export const getValidateCustomCodeFromConfigurationMutationKey = () => ['validateCustomCodeFromConfiguration'] as const;

export const getValidateCustomCodeFromConfigurationMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof validateCustomCodeFromConfiguration>>, TError,ValidateCustomCodeFromConfigurationMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof validateCustomCodeFromConfiguration>>, TError,ValidateCustomCodeFromConfigurationMutationVariables, TContext> => {

const mutationKey = getValidateCustomCodeFromConfigurationMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof validateCustomCodeFromConfiguration>>, ValidateCustomCodeFromConfigurationMutationVariables> = (props) => {
          const {configurationId,data} = props ?? {};

          return  validateCustomCodeFromConfiguration(configurationId,data,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ValidateCustomCodeFromConfigurationMutationResult = NonNullable<Awaited<ReturnType<typeof validateCustomCodeFromConfiguration>>>
    export type ValidateCustomCodeFromConfigurationMutationBody = ValidateCustomCodeInput
    export type ValidateCustomCodeFromConfigurationMutationError = AxiosError<HTTPValidationError>
    export type ValidateCustomCodeFromConfigurationMutationVariables = {configurationId: string;data: ValidateCustomCodeInput}

    /**
 * Determines whether a custom code update is valid or not.
 *
 * If the desired code is already associated with the configuration, then the update is
 * invalid.
 *
 * Args:
 *     configuration_id (UUID): The configuration ID
 *     body (ValidateCustomCodeInput): Body including the code to validate
 *     user (DbUser, optional): The logged in user
 *     db (AsyncDatabaseConnection, optional): The database connection
 *
 * Returns:
 *     bool: Returns True if the code has not been used, otherwise returns False
 * @summary Validate Custom Code
 */
export const useValidateCustomCodeFromConfiguration = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof validateCustomCodeFromConfiguration>>, TError,ValidateCustomCodeFromConfigurationMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof validateCustomCodeFromConfiguration>>,
        TError,
        ValidateCustomCodeFromConfigurationMutationVariables,
        TContext
      > => {
      return useMutation(getValidateCustomCodeFromConfigurationMutationOptions(options), queryClient);
    }
    /**
 * Create a CSV export of a configuration and all associated codes.
 * @summary Get Configuration Export
 */
export const getConfigurationExport = (
    configurationId: string, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<void>> => {


    return axios.default.get(
      `/api/v1/configurations/${configurationId}/export`,options
    );
  }

export const getGetConfigurationExportUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/export`,
    baseURL: '',


  });
}




export const getGetConfigurationExportQueryKey = (configurationId: string,) => {
    const queryKey = [
    `/api/v1/configurations/${configurationId}/export`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getConfigurationExport>>, AxiosError<HTTPValidationError>>;
    }


export const getGetConfigurationExportQueryOptions = <TData = Awaited<ReturnType<typeof getConfigurationExport>>, TError = AxiosError<HTTPValidationError>>(configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfigurationExport>>, TError, TData>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetConfigurationExportQueryKey(configurationId);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getConfigurationExport>>> = ({ signal }) => getConfigurationExport(configurationId, { signal, ...axiosOptions });





   return  { queryKey, queryFn, enabled: configurationId !== null && configurationId !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getConfigurationExport>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfigurationExport>>, TError> }
}

export type GetConfigurationExportQueryResult = NonNullable<Awaited<ReturnType<typeof getConfigurationExport>>>
export type GetConfigurationExportQueryError = AxiosError<HTTPValidationError>


/**
 * Create a CSV export of a configuration and all associated codes.
 * @summary Get Configuration Export
 */
export function useGetConfigurationExport<TData = Awaited<ReturnType<typeof getConfigurationExport>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfigurationExport>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getConfigurationExport>>,
          TError,
          Awaited<ReturnType<typeof getConfigurationExport>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfigurationExport>>, TError> }
/**
 * Create a CSV export of a configuration and all associated codes.
 * @summary Get Configuration Export
 */
export function useGetConfigurationExport<TData = Awaited<ReturnType<typeof getConfigurationExport>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfigurationExport>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getConfigurationExport>>,
          TError,
          Awaited<ReturnType<typeof getConfigurationExport>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfigurationExport>>, TError> }
/**
 * Create a CSV export of a configuration and all associated codes.
 * @summary Get Configuration Export
 */
export function useGetConfigurationExport<TData = Awaited<ReturnType<typeof getConfigurationExport>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfigurationExport>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfigurationExport>>, TError> }
/**
 * Create a CSV export of a configuration and all associated codes.
 * @summary Get Configuration Export
 */
export function useGetConfigurationExport<TData = Awaited<ReturnType<typeof getConfigurationExport>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getConfigurationExport>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfigurationExport>>, TError> } {

  const queryOptions = getGetConfigurationExportQueryOptions(configurationId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getConfigurationExport>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






/**
 * Runs an inline test of a given configuration against an eICR/RR pair.
 *
 * This endpoint orchestrates the validation and refinement process by:
 * 1. Handling file input, either from a user upload or a default sample file.
 * 2. Calling the `inline_testing` service, which validates that the specified
 *    configuration's condition is reportable in the provided file.
 * 3. Handling the service response:
 *     - If validation fails, raises a 400 Bad Request with a specific error.
 *     - If successful, proceeds with the returned refined document.
 * 4. Packaging the original eICR, RR, and the single refined eICR into a
 *    new in-memory zip archive.
 * 5. Uploading the archive to S3 and generating a pre-signed download URL.
 * 6. Returning a `ConfigurationTestResponse` with the download URL and details
 *    of the successful refinement.
 *
 * Args:
 *     id: The ID of the configuration to test.
 *     uploaded_file: An optional user-provided zip file with an eICR and RR.
 *     create_output_zip: Dependency to create a zip archive in memory.
 *     upload_zip: Dependency to upload the archive to S3.
 *     user: The authenticated user making the request.
 *     db: The database connection.
 *     sample_zip_path: Path to the default sample zip file.
 *     logger: The application logger.
 *
 * Returns:
 *     A response object containing the original eICR, a URL to download the
 *     zipped results, and details about the refined condition.
 * @summary Run Configuration Test
 */
export const runInlineConfigurationTest = (
    bodyRunInlineConfigurationTest: BodyRunInlineConfigurationTest, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<ConfigurationTestResponse>> => {

    const formData = new FormData();
formData.append(`id`, bodyRunInlineConfigurationTest.id);
if(bodyRunInlineConfigurationTest.uploaded_file !== undefined && bodyRunInlineConfigurationTest.uploaded_file !== null) {
 formData.append(`uploaded_file`, bodyRunInlineConfigurationTest.uploaded_file);
 }

    return axios.default.post(
      `/api/v1/configurations/test`,
      formData,options
    );
  }

export const getRunInlineConfigurationTestUrl = () => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/test`,
    baseURL: '',


  });
}




export const getRunInlineConfigurationTestMutationKey = () => ['runInlineConfigurationTest'] as const;

export const getRunInlineConfigurationTestMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof runInlineConfigurationTest>>, TError,RunInlineConfigurationTestMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof runInlineConfigurationTest>>, TError,RunInlineConfigurationTestMutationVariables, TContext> => {

const mutationKey = getRunInlineConfigurationTestMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof runInlineConfigurationTest>>, RunInlineConfigurationTestMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  runInlineConfigurationTest(data,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type RunInlineConfigurationTestMutationResult = NonNullable<Awaited<ReturnType<typeof runInlineConfigurationTest>>>
    export type RunInlineConfigurationTestMutationBody = BodyRunInlineConfigurationTest
    export type RunInlineConfigurationTestMutationError = AxiosError<HTTPValidationError>
    export type RunInlineConfigurationTestMutationVariables = {data: BodyRunInlineConfigurationTest}

    /**
 * Runs an inline test of a given configuration against an eICR/RR pair.
 *
 * This endpoint orchestrates the validation and refinement process by:
 * 1. Handling file input, either from a user upload or a default sample file.
 * 2. Calling the `inline_testing` service, which validates that the specified
 *    configuration's condition is reportable in the provided file.
 * 3. Handling the service response:
 *     - If validation fails, raises a 400 Bad Request with a specific error.
 *     - If successful, proceeds with the returned refined document.
 * 4. Packaging the original eICR, RR, and the single refined eICR into a
 *    new in-memory zip archive.
 * 5. Uploading the archive to S3 and generating a pre-signed download URL.
 * 6. Returning a `ConfigurationTestResponse` with the download URL and details
 *    of the successful refinement.
 *
 * Args:
 *     id: The ID of the configuration to test.
 *     uploaded_file: An optional user-provided zip file with an eICR and RR.
 *     create_output_zip: Dependency to create a zip archive in memory.
 *     upload_zip: Dependency to upload the archive to S3.
 *     user: The authenticated user making the request.
 *     db: The database connection.
 *     sample_zip_path: Path to the default sample zip file.
 *     logger: The application logger.
 *
 * Returns:
 *     A response object containing the original eICR, a URL to download the
 *     zipped results, and details about the refined condition.
 * @summary Run Configuration Test
 */
export const useRunInlineConfigurationTest = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof runInlineConfigurationTest>>, TError,RunInlineConfigurationTestMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof runInlineConfigurationTest>>,
        TError,
        RunInlineConfigurationTestMutationVariables,
        TContext
      > => {
      return useMutation(getRunInlineConfigurationTestMutationOptions(options), queryClient);
    }
    /**
 * Create a new custom section for a given configuration ID.
 *
 * Args:
 *     configuration_id (UUID): The ID of the configuration
 *     section_input (CustomSectionInput): Desired properties of the section
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): The database connection
 * @summary Insert Custom Section
 */
export const addCustomSection = (
    configurationId: string,
    addSectionInput: AddSectionInput, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<string>> => {


    return axios.default.post(
      `/api/v1/configurations/${configurationId}/sections`,
      addSectionInput,{
    ...options,}
    );
  }

export const getAddCustomSectionUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/sections`,
    baseURL: '',


  });
}




export const getAddCustomSectionMutationKey = () => ['addCustomSection'] as const;

export const getAddCustomSectionMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof addCustomSection>>, TError,AddCustomSectionMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof addCustomSection>>, TError,AddCustomSectionMutationVariables, TContext> => {

const mutationKey = getAddCustomSectionMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof addCustomSection>>, AddCustomSectionMutationVariables> = (props) => {
          const {configurationId,data} = props ?? {};

          return  addCustomSection(configurationId,data,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AddCustomSectionMutationResult = NonNullable<Awaited<ReturnType<typeof addCustomSection>>>
    export type AddCustomSectionMutationBody = AddSectionInput
    export type AddCustomSectionMutationError = AxiosError<HTTPValidationError>
    export type AddCustomSectionMutationVariables = {configurationId: string;data: AddSectionInput}

    /**
 * Create a new custom section for a given configuration ID.
 *
 * Args:
 *     configuration_id (UUID): The ID of the configuration
 *     section_input (CustomSectionInput): Desired properties of the section
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): The database connection
 * @summary Insert Custom Section
 */
export const useAddCustomSection = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof addCustomSection>>, TError,AddCustomSectionMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof addCustomSection>>,
        TError,
        AddCustomSectionMutationVariables,
        TContext
      > => {
      return useMutation(getAddCustomSectionMutationOptions(options), queryClient);
    }
    /**
 * Delete a custom section.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration with custom section to delete
 *     section_input (DeleteCustomSectionInput): Custom section deletion input
 *     user (DbUser): The logged in user
 *     db (AsyncDatabaseConnection): The database connection
 *
 * Raises:
 *     HTTPException: 404 if configuration isn't found
 *     HTTPException: 409 if configuration isn't a draft
 *     HTTPException: 404 if custom section code to delete isn't found
 *
 * Returns:
 *     str: Deleted custom section code
 * @summary Delete Custom Section
 */
export const deleteCustomSection = (
    configurationId: string,
    deleteSectionInput: DeleteSectionInput, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<string>> => {


    return axios.default.delete(
      `/api/v1/configurations/${configurationId}/sections`,{data: deleteSectionInput,
    ...options,}
    );
  }

export const getDeleteCustomSectionUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/sections`,
    baseURL: '',


  });
}




export const getDeleteCustomSectionMutationKey = () => ['deleteCustomSection'] as const;

export const getDeleteCustomSectionMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteCustomSection>>, TError,DeleteCustomSectionMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof deleteCustomSection>>, TError,DeleteCustomSectionMutationVariables, TContext> => {

const mutationKey = getDeleteCustomSectionMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteCustomSection>>, DeleteCustomSectionMutationVariables> = (props) => {
          const {configurationId,data} = props ?? {};

          return  deleteCustomSection(configurationId,data,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type DeleteCustomSectionMutationResult = NonNullable<Awaited<ReturnType<typeof deleteCustomSection>>>
    export type DeleteCustomSectionMutationBody = DeleteSectionInput
    export type DeleteCustomSectionMutationError = AxiosError<HTTPValidationError>
    export type DeleteCustomSectionMutationVariables = {configurationId: string;data: DeleteSectionInput}

    /**
 * Delete a custom section.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration with custom section to delete
 *     section_input (DeleteCustomSectionInput): Custom section deletion input
 *     user (DbUser): The logged in user
 *     db (AsyncDatabaseConnection): The database connection
 *
 * Raises:
 *     HTTPException: 404 if configuration isn't found
 *     HTTPException: 409 if configuration isn't a draft
 *     HTTPException: 404 if custom section code to delete isn't found
 *
 * Returns:
 *     str: Deleted custom section code
 * @summary Delete Custom Section
 */
export const useDeleteCustomSection = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteCustomSection>>, TError,DeleteCustomSectionMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteCustomSection>>,
        TError,
        DeleteCustomSectionMutationVariables,
        TContext
      > => {
      return useMutation(getDeleteCustomSectionMutationOptions(options), queryClient);
    }
    /**
 * Update a section entry for a configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     section_input (SectionUpdateInput): Updated section info
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): Database connection
 *
 * Raises:
 *     HTTPException: 400 if the code is not valid, code is in use,
 *         name is in use, the section is system-skipped
 *         (`DisabledSection`) and therefore not configurable, the
 *         narrative/action combination is unsupported (e.g.
 *         narrative="reconstruct" or "keep_on_match" with
 *         action="retain"), narrative "reconstruct" targets a
 *         section without a registered reconstructor, or the
 *         section can carry a trigger code and was sent with
 *         include=False, or uncoded="keep" targets a section without
 *         entry match rules
 *     HTTPException: 404 if configuration isn't found
 *     HTTPException: 409 if configuration is not a draft and therefore not editable
 *     HTTPException: 500 if section processing can't be updated
 *
 * Returns:
 *     UpdateSectionProcessingResponse: The message to show the user
 * @summary Update Section
 */
export const updateSection = (
    configurationId: string,
    sectionUpdateInput: SectionUpdateInput, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<UpdateSectionProcessingResponse>> => {


    return axios.default.patch(
      `/api/v1/configurations/${configurationId}/sections`,
      sectionUpdateInput,options
    );
  }

export const getUpdateSectionUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/sections`,
    baseURL: '',


  });
}




export const getUpdateSectionMutationKey = () => ['updateSection'] as const;

export const getUpdateSectionMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateSection>>, TError,UpdateSectionMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof updateSection>>, TError,UpdateSectionMutationVariables, TContext> => {

const mutationKey = getUpdateSectionMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateSection>>, UpdateSectionMutationVariables> = (props) => {
          const {configurationId,data} = props ?? {};

          return  updateSection(configurationId,data,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type UpdateSectionMutationResult = NonNullable<Awaited<ReturnType<typeof updateSection>>>
    export type UpdateSectionMutationBody = SectionUpdateInput
    export type UpdateSectionMutationError = AxiosError<HTTPValidationError>
    export type UpdateSectionMutationVariables = {configurationId: string;data: SectionUpdateInput}

    /**
 * Update a section entry for a configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     section_input (SectionUpdateInput): Updated section info
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): Database connection
 *
 * Raises:
 *     HTTPException: 400 if the code is not valid, code is in use,
 *         name is in use, the section is system-skipped
 *         (`DisabledSection`) and therefore not configurable, the
 *         narrative/action combination is unsupported (e.g.
 *         narrative="reconstruct" or "keep_on_match" with
 *         action="retain"), narrative "reconstruct" targets a
 *         section without a registered reconstructor, or the
 *         section can carry a trigger code and was sent with
 *         include=False, or uncoded="keep" targets a section without
 *         entry match rules
 *     HTTPException: 404 if configuration isn't found
 *     HTTPException: 409 if configuration is not a draft and therefore not editable
 *     HTTPException: 500 if section processing can't be updated
 *
 * Returns:
 *     UpdateSectionProcessingResponse: The message to show the user
 * @summary Update Section
 */
export const useUpdateSection = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateSection>>, TError,UpdateSectionMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateSection>>,
        TError,
        UpdateSectionMutationVariables,
        TContext
      > => {
      return useMutation(getUpdateSectionMutationOptions(options), queryClient);
    }
    /**
 * Activate the specified configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     user (DbUser): The logged-in user
 *     logger (Logger): The standard logger
 *     db (AsyncDatabaseConnection): Database connection
 *
 * Raises:
 *     HTTPException: 400 if configuration can't be activated because of its current state
 *     HTTPException: 404 if configuration can't be found
 *     HTTPException: 500 if configuration can't be activated by the server
 *
 * Returns:
 *     ActivateConfigurationResponse: Metadata about the activated condition for confirmation
 * @summary Activate Configuration
 */
export const activateConfiguration = (
    configurationId: string, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<ConfigurationStatusUpdateResponse>> => {


    return axios.default.patch(
      `/api/v1/configurations/${configurationId}/activate`,
      undefined,options
    );
  }

export const getActivateConfigurationUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/activate`,
    baseURL: '',


  });
}




export const getActivateConfigurationMutationKey = () => ['activateConfiguration'] as const;

export const getActivateConfigurationMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof activateConfiguration>>, TError,ActivateConfigurationMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof activateConfiguration>>, TError,ActivateConfigurationMutationVariables, TContext> => {

const mutationKey = getActivateConfigurationMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof activateConfiguration>>, ActivateConfigurationMutationVariables> = (props) => {
          const {configurationId} = props ?? {};

          return  activateConfiguration(configurationId,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ActivateConfigurationMutationResult = NonNullable<Awaited<ReturnType<typeof activateConfiguration>>>

    export type ActivateConfigurationMutationError = AxiosError<HTTPValidationError>
    export type ActivateConfigurationMutationVariables = {configurationId: string}

    /**
 * Activate the specified configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     user (DbUser): The logged-in user
 *     logger (Logger): The standard logger
 *     db (AsyncDatabaseConnection): Database connection
 *
 * Raises:
 *     HTTPException: 400 if configuration can't be activated because of its current state
 *     HTTPException: 404 if configuration can't be found
 *     HTTPException: 500 if configuration can't be activated by the server
 *
 * Returns:
 *     ActivateConfigurationResponse: Metadata about the activated condition for confirmation
 * @summary Activate Configuration
 */
export const useActivateConfiguration = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof activateConfiguration>>, TError,ActivateConfigurationMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof activateConfiguration>>,
        TError,
        ActivateConfigurationMutationVariables,
        TContext
      > => {
      return useMutation(getActivateConfigurationMutationOptions(options), queryClient);
    }
    /**
 * Deactivate the specified configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     user (DbUser): The logged-in user
 *     logger (Logger): The standard application logger
 *     db (AsyncDatabaseConnection): Database connection
 *
 * Raises:
 *     HTTPException: 400 if configuration can't be deactivated because of its current state
 *     HTTPException: 404 if configuration can't be found
 *     HTTPException: 500 if configuration can't be deactivated by the server
 *
 * Returns:
 *     ConfigurationStatusUpdateResponse: Metadata about the activated condition for confirmation
 * @summary Deactivate Configuration
 */
export const deactivateConfiguration = (
    configurationId: string, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<ConfigurationStatusUpdateResponse>> => {


    return axios.default.patch(
      `/api/v1/configurations/${configurationId}/deactivate`,
      undefined,options
    );
  }

export const getDeactivateConfigurationUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/deactivate`,
    baseURL: '',


  });
}




export const getDeactivateConfigurationMutationKey = () => ['deactivateConfiguration'] as const;

export const getDeactivateConfigurationMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deactivateConfiguration>>, TError,DeactivateConfigurationMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof deactivateConfiguration>>, TError,DeactivateConfigurationMutationVariables, TContext> => {

const mutationKey = getDeactivateConfigurationMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deactivateConfiguration>>, DeactivateConfigurationMutationVariables> = (props) => {
          const {configurationId} = props ?? {};

          return  deactivateConfiguration(configurationId,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type DeactivateConfigurationMutationResult = NonNullable<Awaited<ReturnType<typeof deactivateConfiguration>>>

    export type DeactivateConfigurationMutationError = AxiosError<HTTPValidationError>
    export type DeactivateConfigurationMutationVariables = {configurationId: string}

    /**
 * Deactivate the specified configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     user (DbUser): The logged-in user
 *     logger (Logger): The standard application logger
 *     db (AsyncDatabaseConnection): Database connection
 *
 * Raises:
 *     HTTPException: 400 if configuration can't be deactivated because of its current state
 *     HTTPException: 404 if configuration can't be found
 *     HTTPException: 500 if configuration can't be deactivated by the server
 *
 * Returns:
 *     ConfigurationStatusUpdateResponse: Metadata about the activated condition for confirmation
 * @summary Deactivate Configuration
 */
export const useDeactivateConfiguration = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deactivateConfiguration>>, TError,DeactivateConfigurationMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deactivateConfiguration>>,
        TError,
        DeactivateConfigurationMutationVariables,
        TContext
      > => {
      return useMutation(getDeactivateConfigurationMutationOptions(options), queryClient);
    }
    /**
 * Acquire config lock for user.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to lock
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): Database connection
 *
 * Returns:
 *     Response: 204 No Content on success
 * @summary Acquire Configuration Lock
 */
export const acquireConfigurationLock = (
    configurationId: string, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<unknown>> => {


    return axios.default.post(
      `/api/v1/configurations/${configurationId}/acquire-lock`,
      undefined,options
    );
  }

export const getAcquireConfigurationLockUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/acquire-lock`,
    baseURL: '',


  });
}




export const getAcquireConfigurationLockMutationKey = () => ['acquireConfigurationLock'] as const;

export const getAcquireConfigurationLockMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof acquireConfigurationLock>>, TError,AcquireConfigurationLockMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof acquireConfigurationLock>>, TError,AcquireConfigurationLockMutationVariables, TContext> => {

const mutationKey = getAcquireConfigurationLockMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof acquireConfigurationLock>>, AcquireConfigurationLockMutationVariables> = (props) => {
          const {configurationId} = props ?? {};

          return  acquireConfigurationLock(configurationId,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AcquireConfigurationLockMutationResult = NonNullable<Awaited<ReturnType<typeof acquireConfigurationLock>>>

    export type AcquireConfigurationLockMutationError = AxiosError<HTTPValidationError>
    export type AcquireConfigurationLockMutationVariables = {configurationId: string}

    /**
 * Acquire config lock for user.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to lock
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): Database connection
 *
 * Returns:
 *     Response: 204 No Content on success
 * @summary Acquire Configuration Lock
 */
export const useAcquireConfigurationLock = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof acquireConfigurationLock>>, TError,AcquireConfigurationLockMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof acquireConfigurationLock>>,
        TError,
        AcquireConfigurationLockMutationVariables,
        TContext
      > => {
      return useMutation(getAcquireConfigurationLockMutationOptions(options), queryClient);
    }
    /**
 * Release config lock if held by user.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): Database connection
 * @summary Release Configuration Lock
 */
export const releaseConfigurationLock = (
    configurationId: string, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<unknown>> => {


    return axios.default.post(
      `/api/v1/configurations/${configurationId}/release-lock`,
      undefined,options
    );
  }

export const getReleaseConfigurationLockUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/release-lock`,
    baseURL: '',


  });
}




export const getReleaseConfigurationLockMutationKey = () => ['releaseConfigurationLock'] as const;

export const getReleaseConfigurationLockMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof releaseConfigurationLock>>, TError,ReleaseConfigurationLockMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof releaseConfigurationLock>>, TError,ReleaseConfigurationLockMutationVariables, TContext> => {

const mutationKey = getReleaseConfigurationLockMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof releaseConfigurationLock>>, ReleaseConfigurationLockMutationVariables> = (props) => {
          const {configurationId} = props ?? {};

          return  releaseConfigurationLock(configurationId,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ReleaseConfigurationLockMutationResult = NonNullable<Awaited<ReturnType<typeof releaseConfigurationLock>>>

    export type ReleaseConfigurationLockMutationError = AxiosError<HTTPValidationError>
    export type ReleaseConfigurationLockMutationVariables = {configurationId: string}

    /**
 * Release config lock if held by user.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): Database connection
 * @summary Release Configuration Lock
 */
export const useReleaseConfigurationLock = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof releaseConfigurationLock>>, TError,ReleaseConfigurationLockMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof releaseConfigurationLock>>,
        TError,
        ReleaseConfigurationLockMutationVariables,
        TContext
      > => {
      return useMutation(getReleaseConfigurationLockMutationOptions(options), queryClient);
    }
    /**
 * Sets selected codes to the specified `status` for the given configuration ID.
 *
 * If `update_beyond_rendered_set` is false, we update status for only the specified
 * `code_ids` within the rendered page.
 *
 * If `update_beyond_rendered_set` is true, we skip any codes within `code_ids_to_skip`
 * and update status for all other codes that don't get clipped away by the passed-in filters
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     update_beyond_rendered_set (bool): Whether the action should be only within the rendered codes or include all codes.
 *     code_ids (list[UUID]): List of code IDs to specifically action. Used in the "within cursor" flow.
 *     code_ids_to_skip (list[UUID]): List of code IDs to skip since they've been manually actioned by the user.
 *     filters (FilterInput): Filter input coming from the client to build the "complete" set of codes to bulk select
 *     status (Literal['included', 'excluded'): Set codes as 'included' or 'excluded'
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): Database connection
 *
 * Raises:
 *     HTTPException: 404 if configuration can't be found
 *
 * Returns:
 *     list[UUID]: Code IDs that had their status changed
 * @summary Set Codes Status
 */
export const setCodesStatus = (
    configurationId: string,
    bodySetCodesStatus: BodySetCodesStatus,
    params: SetCodesStatusParams, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<string[]>> => {


    return axios.default.post(
      `/api/v1/configurations/${configurationId}/set-status`,
      bodySetCodesStatus,{
    ...options,
        params: {...params, ...options?.params},}
    );
  }

export const getSetCodesStatusUrl = (configurationId: string,
    params: SetCodesStatusParams,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/set-status`,
    baseURL: '',
    params,

  });
}




export const getSetCodesStatusMutationKey = () => ['setCodesStatus'] as const;

export const getSetCodesStatusMutationOptions = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof setCodesStatus>>, TError,SetCodesStatusMutationVariables, TContext>, axios?: AxiosRequestConfig}
): UseMutationOptions<Awaited<ReturnType<typeof setCodesStatus>>, TError,SetCodesStatusMutationVariables, TContext> => {

const mutationKey = getSetCodesStatusMutationKey();
const {mutation: mutationOptions, axios: axiosOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, axios: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof setCodesStatus>>, SetCodesStatusMutationVariables> = (props) => {
          const {configurationId,data,params} = props ?? {};

          return  setCodesStatus(configurationId,data,params,axiosOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type SetCodesStatusMutationResult = NonNullable<Awaited<ReturnType<typeof setCodesStatus>>>
    export type SetCodesStatusMutationBody = BodySetCodesStatus
    export type SetCodesStatusMutationError = AxiosError<HTTPValidationError>
    export type SetCodesStatusMutationVariables = {configurationId: string;data: BodySetCodesStatus;params: SetCodesStatusParams}

    /**
 * Sets selected codes to the specified `status` for the given configuration ID.
 *
 * If `update_beyond_rendered_set` is false, we update status for only the specified
 * `code_ids` within the rendered page.
 *
 * If `update_beyond_rendered_set` is true, we skip any codes within `code_ids_to_skip`
 * and update status for all other codes that don't get clipped away by the passed-in filters
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     update_beyond_rendered_set (bool): Whether the action should be only within the rendered codes or include all codes.
 *     code_ids (list[UUID]): List of code IDs to specifically action. Used in the "within cursor" flow.
 *     code_ids_to_skip (list[UUID]): List of code IDs to skip since they've been manually actioned by the user.
 *     filters (FilterInput): Filter input coming from the client to build the "complete" set of codes to bulk select
 *     status (Literal['included', 'excluded'): Set codes as 'included' or 'excluded'
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): Database connection
 *
 * Raises:
 *     HTTPException: 404 if configuration can't be found
 *
 * Returns:
 *     list[UUID]: Code IDs that had their status changed
 * @summary Set Codes Status
 */
export const useSetCodesStatus = <TError = AxiosError<HTTPValidationError>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof setCodesStatus>>, TError,SetCodesStatusMutationVariables, TContext>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof setCodesStatus>>,
        TError,
        SetCodesStatusMutationVariables,
        TContext
      > => {
      return useMutation(getSetCodesStatusMutationOptions(options), queryClient);
    }
    /**
 * Fetches all codes associated with a configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     filters (FilterInput): Filter input coming from the client
 *     cursor (str | None): The cursor for the page to start from
 *     user (DbUser): The logged-in user
 *     logger (Logger): The standard logger
 *     db (AsyncDatabaseConnection): Database connection
 * @summary Get Codes
 */
export const getCodes = (
    configurationId: string,
    params?: GetCodesParams, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<CodesResponse>> => {


    return axios.default.get(
      `/api/v1/configurations/${configurationId}/codes`,{
    ...options,
        params: {...params, ...options?.params},}
    );
  }

export const getGetCodesUrl = (configurationId: string,
    params?: GetCodesParams,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/codes`,
    baseURL: '',
    params,

  });
}




export const getGetCodesInfiniteQueryKey = (configurationId: string,
    params?: GetCodesParams,) => {
    const queryKey = [
    'infinite', `/api/v1/configurations/${configurationId}/codes`, ...(params ? [params] : [])
    ] as const;
    return queryKey as DataTag<typeof queryKey, InfiniteData<Awaited<ReturnType<typeof getCodes>>, GetCodesParams['cursor']>, AxiosError<HTTPValidationError>>;
    }

export const getGetCodesQueryKey = (configurationId: string,
    params?: GetCodesParams,) => {
    const queryKey = [
    `/api/v1/configurations/${configurationId}/codes`, ...(params ? [params] : [])
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getCodes>>, AxiosError<HTTPValidationError>>;
    }


export const getGetCodesInfiniteQueryOptions = <TData = InfiniteData<Awaited<ReturnType<typeof getCodes>>, GetCodesParams['cursor']>, TError = AxiosError<HTTPValidationError>>(configurationId: string,
    params?: GetCodesParams, options?: { query?:Partial<UseInfiniteQueryOptions<Awaited<ReturnType<typeof getCodes>>, TError, TData, QueryKey, GetCodesParams['cursor']>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetCodesInfiniteQueryKey(configurationId,params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getCodes>>, QueryKey, GetCodesParams['cursor']> = ({ signal, pageParam }) => getCodes(configurationId,{...params, 'cursor': pageParam ?? params?.['cursor']}, { signal, ...axiosOptions });





   return  { queryKey, queryFn, enabled: configurationId !== null && configurationId !== undefined, ...queryOptions} as UseInfiniteQueryOptions<Awaited<ReturnType<typeof getCodes>>, TError, TData, QueryKey, GetCodesParams['cursor']> & { queryKey: DataTag<QueryKey, InfiniteData<Awaited<ReturnType<typeof getCodes>>, GetCodesParams['cursor']>, TError> }
}

export type GetCodesInfiniteQueryResult = NonNullable<Awaited<ReturnType<typeof getCodes>>>
export type GetCodesInfiniteQueryError = AxiosError<HTTPValidationError>


/**
 * Fetches all codes associated with a configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     filters (FilterInput): Filter input coming from the client
 *     cursor (str | None): The cursor for the page to start from
 *     user (DbUser): The logged-in user
 *     logger (Logger): The standard logger
 *     db (AsyncDatabaseConnection): Database connection
 * @summary Get Codes
 */
export function useGetCodesInfinite<TData = InfiniteData<Awaited<ReturnType<typeof getCodes>>, GetCodesParams['cursor']>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string,
    params: undefined |  GetCodesParams, options: { query:Partial<UseInfiniteQueryOptions<Awaited<ReturnType<typeof getCodes>>, TError, TData, QueryKey, GetCodesParams['cursor']>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getCodes>>,
          TError,
          Awaited<ReturnType<typeof getCodes>>, QueryKey
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseInfiniteQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, InfiniteData<Awaited<ReturnType<typeof getCodes>>, GetCodesParams['cursor']>, TError> }
/**
 * Fetches all codes associated with a configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     filters (FilterInput): Filter input coming from the client
 *     cursor (str | None): The cursor for the page to start from
 *     user (DbUser): The logged-in user
 *     logger (Logger): The standard logger
 *     db (AsyncDatabaseConnection): Database connection
 * @summary Get Codes
 */
export function useGetCodesInfinite<TData = InfiniteData<Awaited<ReturnType<typeof getCodes>>, GetCodesParams['cursor']>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string,
    params?: GetCodesParams, options?: { query?:Partial<UseInfiniteQueryOptions<Awaited<ReturnType<typeof getCodes>>, TError, TData, QueryKey, GetCodesParams['cursor']>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getCodes>>,
          TError,
          Awaited<ReturnType<typeof getCodes>>, QueryKey
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseInfiniteQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, InfiniteData<Awaited<ReturnType<typeof getCodes>>, GetCodesParams['cursor']>, TError> }
/**
 * Fetches all codes associated with a configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     filters (FilterInput): Filter input coming from the client
 *     cursor (str | None): The cursor for the page to start from
 *     user (DbUser): The logged-in user
 *     logger (Logger): The standard logger
 *     db (AsyncDatabaseConnection): Database connection
 * @summary Get Codes
 */
export function useGetCodesInfinite<TData = InfiniteData<Awaited<ReturnType<typeof getCodes>>, GetCodesParams['cursor']>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string,
    params?: GetCodesParams, options?: { query?:Partial<UseInfiniteQueryOptions<Awaited<ReturnType<typeof getCodes>>, TError, TData, QueryKey, GetCodesParams['cursor']>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseInfiniteQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, InfiniteData<Awaited<ReturnType<typeof getCodes>>, GetCodesParams['cursor']>, TError> }
/**
 * Fetches all codes associated with a configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     filters (FilterInput): Filter input coming from the client
 *     cursor (str | None): The cursor for the page to start from
 *     user (DbUser): The logged-in user
 *     logger (Logger): The standard logger
 *     db (AsyncDatabaseConnection): Database connection
 * @summary Get Codes
 */
export function useGetCodesInfinite<TData = InfiniteData<Awaited<ReturnType<typeof getCodes>>, GetCodesParams['cursor']>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string,
    params?: GetCodesParams, options?: { query?:Partial<UseInfiniteQueryOptions<Awaited<ReturnType<typeof getCodes>>, TError, TData, QueryKey, GetCodesParams['cursor']>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseInfiniteQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, InfiniteData<Awaited<ReturnType<typeof getCodes>>, GetCodesParams['cursor']>, TError> } {

  const queryOptions = getGetCodesInfiniteQueryOptions(configurationId,params,options)

  const query = useInfiniteQuery(queryOptions, queryClient) as  UseInfiniteQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, InfiniteData<Awaited<ReturnType<typeof getCodes>>, GetCodesParams['cursor']>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getGetCodesQueryOptions = <TData = Awaited<ReturnType<typeof getCodes>>, TError = AxiosError<HTTPValidationError>>(configurationId: string,
    params?: GetCodesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCodes>>, TError, TData>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetCodesQueryKey(configurationId,params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getCodes>>> = ({ signal }) => getCodes(configurationId,params, { signal, ...axiosOptions });





   return  { queryKey, queryFn, enabled: configurationId !== null && configurationId !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getCodes>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCodes>>, TError> }
}

export type GetCodesQueryResult = NonNullable<Awaited<ReturnType<typeof getCodes>>>
export type GetCodesQueryError = AxiosError<HTTPValidationError>


/**
 * Fetches all codes associated with a configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     filters (FilterInput): Filter input coming from the client
 *     cursor (str | None): The cursor for the page to start from
 *     user (DbUser): The logged-in user
 *     logger (Logger): The standard logger
 *     db (AsyncDatabaseConnection): Database connection
 * @summary Get Codes
 */
export function useGetCodes<TData = Awaited<ReturnType<typeof getCodes>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string,
    params: undefined |  GetCodesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCodes>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getCodes>>,
          TError,
          Awaited<ReturnType<typeof getCodes>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCodes>>, TError> }
/**
 * Fetches all codes associated with a configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     filters (FilterInput): Filter input coming from the client
 *     cursor (str | None): The cursor for the page to start from
 *     user (DbUser): The logged-in user
 *     logger (Logger): The standard logger
 *     db (AsyncDatabaseConnection): Database connection
 * @summary Get Codes
 */
export function useGetCodes<TData = Awaited<ReturnType<typeof getCodes>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string,
    params?: GetCodesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCodes>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getCodes>>,
          TError,
          Awaited<ReturnType<typeof getCodes>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCodes>>, TError> }
/**
 * Fetches all codes associated with a configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     filters (FilterInput): Filter input coming from the client
 *     cursor (str | None): The cursor for the page to start from
 *     user (DbUser): The logged-in user
 *     logger (Logger): The standard logger
 *     db (AsyncDatabaseConnection): Database connection
 * @summary Get Codes
 */
export function useGetCodes<TData = Awaited<ReturnType<typeof getCodes>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string,
    params?: GetCodesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCodes>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCodes>>, TError> }
/**
 * Fetches all codes associated with a configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     filters (FilterInput): Filter input coming from the client
 *     cursor (str | None): The cursor for the page to start from
 *     user (DbUser): The logged-in user
 *     logger (Logger): The standard logger
 *     db (AsyncDatabaseConnection): Database connection
 * @summary Get Codes
 */
export function useGetCodes<TData = Awaited<ReturnType<typeof getCodes>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string,
    params?: GetCodesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCodes>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCodes>>, TError> } {

  const queryOptions = getGetCodesQueryOptions(configurationId,params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCodes>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






/**
 * Fetch code count information for a configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): Database connection
 *
 * Raises:
 *     HTTPException: 404 if configuration can't be found
 *     HTTPException: 500 if code count metadata can't be fetched
 *
 * Returns:
 *     CodeCountsResponse: Object containing code count info
 * @summary Get Code Counts
 */
export const getCodeCounts = (
    configurationId: string, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<CodeCountsResponse>> => {


    return axios.default.get(
      `/api/v1/configurations/${configurationId}/code-counts`,options
    );
  }

export const getGetCodeCountsUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/code-counts`,
    baseURL: '',


  });
}




export const getGetCodeCountsQueryKey = (configurationId: string,) => {
    const queryKey = [
    `/api/v1/configurations/${configurationId}/code-counts`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getCodeCounts>>, AxiosError<HTTPValidationError>>;
    }


export const getGetCodeCountsQueryOptions = <TData = Awaited<ReturnType<typeof getCodeCounts>>, TError = AxiosError<HTTPValidationError>>(configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCodeCounts>>, TError, TData>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetCodeCountsQueryKey(configurationId);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getCodeCounts>>> = ({ signal }) => getCodeCounts(configurationId, { signal, ...axiosOptions });





   return  { queryKey, queryFn, enabled: configurationId !== null && configurationId !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getCodeCounts>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCodeCounts>>, TError> }
}

export type GetCodeCountsQueryResult = NonNullable<Awaited<ReturnType<typeof getCodeCounts>>>
export type GetCodeCountsQueryError = AxiosError<HTTPValidationError>


/**
 * Fetch code count information for a configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): Database connection
 *
 * Raises:
 *     HTTPException: 404 if configuration can't be found
 *     HTTPException: 500 if code count metadata can't be fetched
 *
 * Returns:
 *     CodeCountsResponse: Object containing code count info
 * @summary Get Code Counts
 */
export function useGetCodeCounts<TData = Awaited<ReturnType<typeof getCodeCounts>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCodeCounts>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getCodeCounts>>,
          TError,
          Awaited<ReturnType<typeof getCodeCounts>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCodeCounts>>, TError> }
/**
 * Fetch code count information for a configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): Database connection
 *
 * Raises:
 *     HTTPException: 404 if configuration can't be found
 *     HTTPException: 500 if code count metadata can't be fetched
 *
 * Returns:
 *     CodeCountsResponse: Object containing code count info
 * @summary Get Code Counts
 */
export function useGetCodeCounts<TData = Awaited<ReturnType<typeof getCodeCounts>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCodeCounts>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getCodeCounts>>,
          TError,
          Awaited<ReturnType<typeof getCodeCounts>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCodeCounts>>, TError> }
/**
 * Fetch code count information for a configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): Database connection
 *
 * Raises:
 *     HTTPException: 404 if configuration can't be found
 *     HTTPException: 500 if code count metadata can't be fetched
 *
 * Returns:
 *     CodeCountsResponse: Object containing code count info
 * @summary Get Code Counts
 */
export function useGetCodeCounts<TData = Awaited<ReturnType<typeof getCodeCounts>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCodeCounts>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCodeCounts>>, TError> }
/**
 * Fetch code count information for a configuration.
 *
 * Args:
 *     configuration_id (UUID): ID of the configuration to update
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): Database connection
 *
 * Raises:
 *     HTTPException: 404 if configuration can't be found
 *     HTTPException: 500 if code count metadata can't be fetched
 *
 * Returns:
 *     CodeCountsResponse: Object containing code count info
 * @summary Get Code Counts
 */
export function useGetCodeCounts<TData = Awaited<ReturnType<typeof getCodeCounts>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCodeCounts>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCodeCounts>>, TError> } {

  const queryOptions = getGetCodeCountsQueryOptions(configurationId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCodeCounts>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






/**
 * Fetches code filter information for the client to display.
 *
 * Args:
 *     configuration_id (UUID): The configuration ID
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): The database connection
 *
 * Raises:
 *     HTTPException: 404 if the configuration couldn't be found
 *
 * Returns:
 *     CodeFilterOptionsResponse: The code filters
 * @summary Get Code Filters
 */
export const getCodeFilters = (
    configurationId: string, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<CodeFilterOptionsResponse>> => {


    return axios.default.get(
      `/api/v1/configurations/${configurationId}/filters`,options
    );
  }

export const getGetCodeFiltersUrl = (configurationId: string,) => {

  return axios.default.create({
    baseURL: '',
    params: null,
  }).getUri({
    url: `/api/v1/configurations/${configurationId}/filters`,
    baseURL: '',


  });
}




export const getGetCodeFiltersQueryKey = (configurationId: string,) => {
    const queryKey = [
    `/api/v1/configurations/${configurationId}/filters`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof getCodeFilters>>, AxiosError<HTTPValidationError>>;
    }


export const getGetCodeFiltersQueryOptions = <TData = Awaited<ReturnType<typeof getCodeFilters>>, TError = AxiosError<HTTPValidationError>>(configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCodeFilters>>, TError, TData>>, axios?: AxiosRequestConfig}
) => {

const {query: queryOptions, axios: axiosOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetCodeFiltersQueryKey(configurationId);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getCodeFilters>>> = ({ signal }) => getCodeFilters(configurationId, { signal, ...axiosOptions });





   return  { queryKey, queryFn, enabled: configurationId !== null && configurationId !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getCodeFilters>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCodeFilters>>, TError> }
}

export type GetCodeFiltersQueryResult = NonNullable<Awaited<ReturnType<typeof getCodeFilters>>>
export type GetCodeFiltersQueryError = AxiosError<HTTPValidationError>


/**
 * Fetches code filter information for the client to display.
 *
 * Args:
 *     configuration_id (UUID): The configuration ID
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): The database connection
 *
 * Raises:
 *     HTTPException: 404 if the configuration couldn't be found
 *
 * Returns:
 *     CodeFilterOptionsResponse: The code filters
 * @summary Get Code Filters
 */
export function useGetCodeFilters<TData = Awaited<ReturnType<typeof getCodeFilters>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCodeFilters>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getCodeFilters>>,
          TError,
          Awaited<ReturnType<typeof getCodeFilters>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCodeFilters>>, TError> }
/**
 * Fetches code filter information for the client to display.
 *
 * Args:
 *     configuration_id (UUID): The configuration ID
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): The database connection
 *
 * Raises:
 *     HTTPException: 404 if the configuration couldn't be found
 *
 * Returns:
 *     CodeFilterOptionsResponse: The code filters
 * @summary Get Code Filters
 */
export function useGetCodeFilters<TData = Awaited<ReturnType<typeof getCodeFilters>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCodeFilters>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getCodeFilters>>,
          TError,
          Awaited<ReturnType<typeof getCodeFilters>>
        > , 'initialData'
      >, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCodeFilters>>, TError> }
/**
 * Fetches code filter information for the client to display.
 *
 * Args:
 *     configuration_id (UUID): The configuration ID
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): The database connection
 *
 * Raises:
 *     HTTPException: 404 if the configuration couldn't be found
 *
 * Returns:
 *     CodeFilterOptionsResponse: The code filters
 * @summary Get Code Filters
 */
export function useGetCodeFilters<TData = Awaited<ReturnType<typeof getCodeFilters>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCodeFilters>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCodeFilters>>, TError> }
/**
 * Fetches code filter information for the client to display.
 *
 * Args:
 *     configuration_id (UUID): The configuration ID
 *     user (DbUser): The logged-in user
 *     db (AsyncDatabaseConnection): The database connection
 *
 * Raises:
 *     HTTPException: 404 if the configuration couldn't be found
 *
 * Returns:
 *     CodeFilterOptionsResponse: The code filters
 * @summary Get Code Filters
 */
export function useGetCodeFilters<TData = Awaited<ReturnType<typeof getCodeFilters>>, TError = AxiosError<HTTPValidationError>>(
 configurationId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCodeFilters>>, TError, TData>>, axios?: AxiosRequestConfig}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCodeFilters>>, TError> } {

  const queryOptions = getGetCodeFiltersQueryOptions(configurationId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof getCodeFilters>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}
