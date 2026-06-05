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
 *   "CompanyName":     "ProjectOwner",
 *   "CredentialsKey":  "E2E:TestUserPassword",   ← Azure App Config key for password
 *   "Password":        "",                        ← resolved at runtime; empty in JSON
 *   "RegionIndustryId":"ProjectOwner",
 *   "UserAccountType": "automation",
 *   "UserName":        "E2E:TestUserUserName"     ← Azure App Config key for username
 *
 * When useAzureAppConfig=true:
 *   - UserName field holds the KEY in Azure App Config whose VALUE is the actual email.
 *     After resolution, userName holds the actual email.
 *   - CredentialsKey field holds the KEY in Azure App Config whose VALUE is the actual password.
 *     After resolution, password holds the actual password.
 */
export interface ILogin {
  /** Company / role identifier, e.g. "ProjectOwner" */
  companyName: string;
  /**
   * Azure App Config key for the password, e.g. "E2E:TestUserPassword".
   * Used during resolution; password field is populated from this key's value.
   */
  credentialsKey: string;
  /** Resolved at runtime — empty in JSON source when useAzureAppConfig=true */
  password: string;
  /** User role identifier used to look up a login, e.g. "ProjectOwner" */
  regionIndustryId: string;
  /** Account type, e.g. "automation" */
  userAccountType: string;
  /**
   * Before resolution: Azure App Config key for the username, e.g. "E2E:TestUserUserName".
   * After resolution: the actual email address.
   */
  userName: string;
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
   * Base URL for the Connect Projects API (e.g. "https://app.stage.connect.trimble.com").
   * Falls back to `baseUrl` when omitted.
   */
  projectsApiBaseUrl?: string;
  /**
   * Base URL for the platform services API (e.g. "https://dev-services.trimbleplatform.ninja").
   * Hosts /estimatedata, /estimatelineitem, /takeofforchestrators.
   */
  platformServicesApiBaseUrl?: string;
  /**
   * Base URL for the Trimble Connect Organisation API used for LayersTree provisioning
   * (e.g. "https://org-api.us-east-1.stage.connect.trimble.com").
   * Falls back to a US-East-1 stage default when omitted.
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
   * When true, credentials are resolved from Azure App Configuration
   * using the connection string set by the Merlin Configurator.
   */
  useAzureAppConfig?: boolean;
  /**
   * Optional override for the Azure App Config label.
   * Defaults to the environment JSON's own "Environment" field (e.g. "dev").
   */
  azureAppConfigEnvironment?: string;
  /**
   * Domain names the two-phase lookup should consult, e.g. ["EstimationConstruct"].
   */
  azureAppConfigDomains?: string[];
  /**
   * Namespaces to look up keys under, e.g. ["EstimationConstruct"].
   */
  azureAppConfigNamespaces?: string[];
}
