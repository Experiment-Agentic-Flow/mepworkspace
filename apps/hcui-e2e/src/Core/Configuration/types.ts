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
  /** Resolved at runtime — empty in JSON source */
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
 * Request body sent to POST /tc/api/2.0/projects.
 */
export interface ICreateProjectRequest {
  id: string | null;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  licenseId: string;
}

/**
 * Fields surfaced in the Create / Edit Project modal in the UI.
 *
 * Distinct from `ICreateProjectRequest` because:
 *   - Dates are stored as the literal "MM/DD/YYYY" string the date picker
 *     displays, not as the ISO timestamp the API returns.
 *   - `licenseId` is set by the backend (derived from the authenticated user)
 *     and is never editable in the form.
 *   - The form has an optional "Invite Others" field; the current automation
 *     leaves it empty by design (inviting requires a real user) so it is not
 *     part of the round-trip assertion shape.
 */
export interface IProjectFormFields {
  readonly name: string;
  readonly description: string;
  /** Format the date picker renders: "MM/DD/YYYY" (e.g. "05/11/2026"). */
  readonly startDate: string;
  /** Format the date picker renders: "MM/DD/YYYY". */
  readonly endDate: string;
}

/**
 * Shape of a Project resource returned by the Projects API (GET response).
 * Note: the API normalises dates to midnight UTC and nests license details.
 */
export interface IProject {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly license?: {
    readonly id: string;
    readonly [key: string]: unknown;
  };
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
   * is provisioned. The correct value is set per environment in the respective
   * JSON file (DevEnv.json, StgEnv.json, LocalEnv.json).
   */
  automationLogin?: boolean;
  /**
   * Base URL for the Connect Projects API (e.g. "https://app.stage.connect.trimble.com").
   * Falls back to `baseUrl` when omitted.
   *
   * Dev and local environments share the staging Connect API because no
   * separate dev/local endpoint exists.
   *
   * ⚠ Do NOT set this to a production hostname. The `projectsApi` fixture
   * rejects any URL whose hostname contains "prod" to prevent accidental
   * data mutation against production.
   */
  projectsApiBaseUrl?: string;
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
   * Domain names the Estimating-style two-phase lookup should consult, e.g. ["Estimating"].
   * Each domain's connection string is read from the platform App Config under
   * "Domains:<domain>:AppConfigSettings:ConnectionString", then used to connect to
   * the domain-specific App Config store where credentials actually live.
   */
  azureAppConfigDomains?: string[];
  /**
   * Namespaces to look up keys under. Used as the prefix of credential keys, e.g.
   * "EstimationMEP" + "E2E:TestUserUserName" → key "EstimationMEP:E2E:TestUserUserName".
   * Mirrors the C# UsePlatformAzureAppConfiguration AddNamespaces() option.
   */
  azureAppConfigNamespaces?: string[];
}
