/**
 * Core configuration type definitions for admin-assist-portal-e2e.
 */

/**
 * Mirrors: UrlQueryParam.cs
 */
export interface IUrlQueryParam {
  name: string;
  value: string;
}

/**
 * Mirrors the Users.UserList entry from environment JSON.
 *
 * JSON schema:
 *   "CompanyName":     "AdminUser",
 *   "CredentialsKey":  "E2E:TestUserPassword",   ← Azure App Config key for password
 *   "Password":        "",                        ← resolved at runtime; empty in JSON
 *   "RegionIndustryId":"AdminUser",
 *   "UserAccountType": "automation",
 *   "UserName":        "E2E:TestUserUserName"     ← Azure App Config key for username
 */
export interface ILogin {
  /** Company / role identifier, e.g. "AdminUser" */
  companyName: string;
  /**
   * Azure App Config key for the password, e.g. "E2E:TestUserPassword".
   */
  credentialsKey: string;
  /** Resolved at runtime — empty in JSON source */
  password: string;
  /** User role identifier used to look up a login, e.g. "AdminUser" */
  regionIndustryId: string;
  /** Account type, e.g. "automation" */
  userAccountType: string;
  /**
   * Before resolution: Azure App Config key for the username, e.g. "E2E:TestUserUserName".
   * After resolution: the actual email address.
   */
  userName: string;
  /** Optional display name as shown by the application. */
  displayName?: string;
  additionalUrlQueryParams?: IUrlQueryParam[];
}

export interface IMongoDbSettings {
  databaseName: string;
}

export interface IMepAuthorizationSettings {
  transformClaims: boolean;
}

/**
 * Mirrors the environment JSON (DevEnv.json, StgEnv.json, etc.)
 */
export interface IEnvironmentConfiguration {
  /**
   * Environment label — used as the Azure App Config label filter.
   * Values: "local" | "dev" | "stg" | "prod"
   */
  environment: string;
  baseUrl: string;
  region?: string | null;
  productName?: string;
  componentName?: string;
  linuxLogFolder?: string | null;
  mongoDbSettings?: IMongoDbSettings;
  mepAuthorizationSettings?: IMepAuthorizationSettings;
  /**
   * When true, the login URL is suffixed with `?automation=true` to bypass the
   * interactive SSO redirect. Enable on any environment where the bypass endpoint
   * is provisioned.
   */
  automationLogin?: boolean;
  /**
   * Optional base URL for the Connect Projects API.
   * Falls back to `baseUrl` when omitted.
   */
  projectsApiBaseUrl?: string;
  /**
   * Optional base URL for backend API services.
   * Falls back to `projectsApiBaseUrl` then `baseUrl` when omitted.
   */
  estimatesApiBaseUrl?: string;
  /**
   * Optional base URL for the Trimble Connect Organisation API.
   */
  layersApiBaseUrl?: string;
  users: {
    userList: ILogin[];
  };
}

/**
 * Mirrors: app-execution-env.json
 */
export interface IAppExecutionEnv {
  /** File name of the target environment JSON, e.g. "DevEnv.json" */
  executionEnvironment: string;
  /**
   * When true, credentials are resolved from Azure App Configuration.
   */
  useAzureAppConfig?: boolean;
  /**
   * Optional override for the Azure App Config label.
   * Defaults to the environment JSON's own "Environment" field.
   */
  azureAppConfigEnvironment?: string;
  /**
   * Domain names for the two-phase lookup, e.g. ["AdminAssistPortal"].
   */
  azureAppConfigDomains?: string[];
  /**
   * Namespaces to look up keys under. Used as key prefixes.
   */
  azureAppConfigNamespaces?: string[];
}
