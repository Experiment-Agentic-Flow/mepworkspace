import * as fs from 'fs';
import * as path from 'path';
import { AppConfigurationClient, ConfigurationSetting } from '@azure/app-configuration';
import { SecretClient } from '@azure/keyvault-secrets';
import { DefaultAzureCredential, TokenCredential } from '@azure/identity';
import type { IAppExecutionEnv, IEnvironmentConfiguration, ILogin, IUrlQueryParam } from './types';

// ---------------------------------------------------------------------------
// Path resolution — uses process.cwd() (the Playwright project root).
// Override by setting PLAYWRIGHT_CONFIG_DIR env var if needed.
// ---------------------------------------------------------------------------
function configDir(): string {
  return process.env['PLAYWRIGHT_CONFIG_DIR'] ?? path.resolve(process.cwd(), 'config');
}

// Stricter email regex: requires <local>@<domain>.<tld> with no consecutive @.
// Used to distinguish a real email address from an Azure App Config key so we
// can skip the Azure lookup when the JSON already holds a resolved value.
// More robust than the previous `includes("@")` heuristic which could match
// malformed or namespaced keys that happen to contain "@".
const VALID_EMAIL_RE = /^[^@]+@[^@]+\.[^@]+$/;

const KEY_VAULT_REF_CONTENT_TYPE = 'application/vnd.microsoft.appconfig.keyvaultref+json';

let _environmentConfiguration: IEnvironmentConfiguration | null = null;
// Cached so readAppExecutionEnv() is only ever read from disk once per process.
let _appExecutionEnv: IAppExecutionEnv | null = null;

// Lazy AAD credential — only constructed if a Key Vault reference needs resolving
let _aadCredential: TokenCredential | null = null;
function aadCredential(): TokenCredential {
  if (!_aadCredential) _aadCredential = new DefaultAzureCredential();
  return _aadCredential;
}

// Cached Key Vault clients keyed by vault URL
const _kvClients = new Map<string, SecretClient>();
function kvClient(vaultUrl: string): SecretClient {
  let client = _kvClients.get(vaultUrl);
  if (!client) {
    client = new SecretClient(vaultUrl, aadCredential());
    _kvClients.set(vaultUrl, client);
  }
  return client;
}

// ---------------------------------------------------------------------------
// ConfigurationHelper
// Mirrors: ConfigurationHelper.cs — static class pattern
// ---------------------------------------------------------------------------
export class ConfigurationHelper {
  /** Lazy singleton accessor — loads the selected environment JSON on first call. */
  static get environmentConfiguration(): IEnvironmentConfiguration {
    if (!_environmentConfiguration) {
      ConfigurationHelper.setApplicationConfiguration();
    }
    return _environmentConfiguration!;
  }

  /** Resets all cached configuration. Useful for switching environments at runtime. */
  static reset(): void {
    _environmentConfiguration = null;
    _appExecutionEnv = null;
    _kvClients.clear();
    // Reset the AAD credential so the next KV resolution constructs a fresh
    // DefaultAzureCredential. Without this, a stale token from a previous
    // environment's service principal would be reused after reset().
    _aadCredential = null;
  }

  private static setApplicationConfiguration(): void {
    const appExec = ConfigurationHelper.readAppExecutionEnv();
    _environmentConfiguration = ConfigurationHelper.getEnvConfig(appExec);
  }

  private static getEnvConfig(appExec: IAppExecutionEnv): IEnvironmentConfiguration {
    const envFilePath = path.resolve(configDir(), 'environments', appExec.executionEnvironment);

    if (!fs.existsSync(envFilePath)) {
      throw new Error(
        `[ConfigurationHelper] Environment file not found: "${envFilePath}". ` +
          `Check "executionEnvironment" in app-execution-env.json.`
      );
    }

    const raw = JSON.parse(fs.readFileSync(envFilePath, 'utf-8'));
    return ConfigurationHelper.mapEnvironmentConfig(raw);
  }

  // -------------------------------------------------------------------------
  // Public async entry point — call from global-setup.ts
  //
  // Mirrors the C# UsePlatformAzureAppConfiguration chain:
  //
  //   1. Connect to platform App Config via AppConfigConnStr env var.
  //   2. For each configured domain, read
  //        "Domains:<domain>:AppConfigSettings:ConnectionString"
  //      → if value is a Key Vault reference, resolve via AAD.
  //      → result is the domain-specific App Config connection string.
  //   3. Connect to the domain App Config store and look up each credential key
  //      with label = environment, prepending each configured namespace until
  //      a match is found (mirrors C# SelectNamespaces + TrimKeyPrefix).
  //      → if the value is itself a Key Vault reference, resolve it.
  //
  // Keys in env JSON are short names (e.g. "E2E:TestUserUserName"). The helper
  // tries each `azureAppConfigNamespaces` prefix (last-listed first, mirroring
  // C# "last wins") until a setting resolves. Full keys (e.g.
  // "EstimationMEP:E2E:TestUserUserName") are also accepted and used as-is.
  //
  // After resolution, login.userName holds the actual email and login.password
  // holds the actual password.
  // -------------------------------------------------------------------------
  static async resolveCredentials(): Promise<void> {
    if (!_environmentConfiguration) {
      ConfigurationHelper.setApplicationConfiguration();
    }
    // readAppExecutionEnv() returns the in-memory cache (_appExecutionEnv) set by
    // setApplicationConfiguration() above — no second disk read occurs.
    const appExec = ConfigurationHelper.readAppExecutionEnv();

    if (!appExec.useAzureAppConfig) return;

    const config = _environmentConfiguration!;
    const label = appExec.azureAppConfigEnvironment ?? config.environment;
    const namespaces = appExec.azureAppConfigNamespaces ?? [];

    const platformConnStr = ConfigurationHelper.getPlatformConnectionString();
    if (!platformConnStr) {
      console.warn(
        `[ConfigurationHelper] No platform App Config connection string found ` +
          `(set AppConfigConnStr or ${label.toUpperCase()}_AppConfigConnStr). Falling back to process.env.`
      );
      ConfigurationHelper.resolveFromProcessEnv(config);
      return;
    }

    const clients: AppConfigurationClient[] = [];
    const domains = appExec.azureAppConfigDomains ?? [];
    const platform = new AppConfigurationClient(platformConnStr);

    for (const domain of domains) {
      try {
        const domainConnStr = await ConfigurationHelper.resolveDomainConnectionString(platform, domain);
        if (domainConnStr) {
          clients.push(new AppConfigurationClient(domainConnStr));
          // Log only the domain name — never log connection string fragments,
          // even partial ones, because they may contain key IDs visible to log aggregators.
          const endpoint = domainConnStr.split(';')[0].replace(/^Endpoint=/, '');
          const domain_host = (() => {
            try {
              return new URL(endpoint).hostname;
            } catch {
              return '<unknown>';
            }
          })();
          console.log(`[ConfigurationHelper] Resolved domain "${domain}" → App Config connected (${domain_host}).`);
        }
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : String(e);
        console.warn(`[ConfigurationHelper] Failed to resolve domain "${domain}": ${msg}. Skipping.`);
      }
    }
    clients.push(platform);

    await ConfigurationHelper.resolveFromAzureAppConfig(config, clients, label, namespaces);
  }

  private static getPlatformConnectionString(): string | undefined {
    if (process.env['AppConfigConnStr']) return process.env['AppConfigConnStr'];

    const env = (_environmentConfiguration?.environment ?? 'dev').toUpperCase();
    return process.env[`${env}_AppConfigConnStr`];
  }

  private static async resolveDomainConnectionString(
    platform: AppConfigurationClient,
    domain: string
  ): Promise<string | undefined> {
    const key = `Domains:${domain}:AppConfigSettings:ConnectionString`;
    let setting: ConfigurationSetting;
    try {
      setting = await platform.getConfigurationSetting({ key });
    } catch (e: unknown) {
      const err = e as { statusCode?: number; message?: string };
      if (err.statusCode === 404) {
        console.warn(`[ConfigurationHelper] Domain key "${key}" not found in platform App Config.`);
        return undefined;
      }
      throw e;
    }
    return ConfigurationHelper.resolveValue(setting);
  }

  private static async resolveFromAzureAppConfig(
    envConfig: IEnvironmentConfiguration,
    clients: AppConfigurationClient[],
    label: string,
    namespaces: string[]
  ): Promise<void> {
    // Resolve all users in parallel — each user's lookups are independent.
    await Promise.all(
      envConfig.users.userList.map((login) =>
        ConfigurationHelper.resolveLoginCredentials(login, clients, label, namespaces)
      )
    );
  }

  /**
   * Resolves userName and password for a single login entry.
   *
   * Override rules (both fields respect JSON-level overrides):
   * - userName: skipped if the JSON value already contains "@" (i.e. it's a real
   *   email, not an Azure App Config key). This lets dev-env.json overrides take
   *   precedence without requiring useAzureAppConfig=false.
   * - password: skipped if the JSON value is already non-empty (explicit override).
   */
  private static async resolveLoginCredentials(
    login: ILogin,
    clients: AppConfigurationClient[],
    label: string,
    namespaces: string[]
  ): Promise<void> {
    // --- userName ---
    if (login.userName && !VALID_EMAIL_RE.test(login.userName)) {
      const resolved = await ConfigurationHelper.lookupAcrossClients(clients, login.userName, label, namespaces);
      if (resolved) {
        console.log(`[ConfigurationHelper] Resolved userName from "${login.userName}" (label: "${label}").`);
        login.userName = resolved;
      } else {
        console.warn(
          `[ConfigurationHelper] Key "${login.userName}" not found in any App Config store (label: "${label}"). ` +
            `userName remains unresolved.`
        );
      }
    } else if (login.userName && VALID_EMAIL_RE.test(login.userName)) {
      console.log(
        `[ConfigurationHelper] userName for "${login.regionIndustryId}" is already a resolved email — skipping Azure lookup.`
      );
    }

    // --- password ---
    if (login.credentialsKey && !login.password) {
      const resolved = await ConfigurationHelper.lookupAcrossClients(clients, login.credentialsKey, label, namespaces);
      if (resolved) {
        console.log(`[ConfigurationHelper] Resolved password from "${login.credentialsKey}" (label: "${label}").`);
        login.password = resolved;
      } else {
        console.warn(
          `[ConfigurationHelper] Key "${login.credentialsKey}" not found in any App Config store (label: "${label}"). ` +
            `password remains unresolved.`
        );
      }
    } else if (login.password) {
      console.log(
        `[ConfigurationHelper] password for "${login.regionIndustryId}" is already set in env JSON — skipping Azure lookup.`
      );
    }
  }

  private static buildKeyCandidates(key: string, namespaces: string[]): string[] {
    if (namespaces.length === 0) return [key];

    const firstSegment = key.includes(':') ? key.split(':', 1)[0] : '';
    const isAlreadyNamespaced = namespaces.includes(firstSegment);
    if (isAlreadyNamespaced) return [key];

    const candidates: string[] = [];
    for (let i = namespaces.length - 1; i >= 0; i--) {
      candidates.push(`${namespaces[i]}:${key}`);
    }
    return candidates;
  }

  private static async lookupAcrossClients(
    clients: AppConfigurationClient[],
    key: string,
    label: string,
    namespaces: string[]
  ): Promise<string | undefined> {
    const candidates = ConfigurationHelper.buildKeyCandidates(key, namespaces);
    // Only try the exact label and the unlabelled fallback (no label).
    // label.toUpperCase() was removed: it is unlikely to be a valid App Config
    // label and generates spurious 404 traffic (up to 3× extra HTTP calls per key).
    const labelVariants: Array<string | undefined> = [label, undefined];
    for (const client of clients) {
      for (const candidate of candidates) {
        for (const lbl of labelVariants) {
          try {
            const setting = await client.getConfigurationSetting({ key: candidate, label: lbl });
            const resolved = await ConfigurationHelper.resolveValue(setting);
            if (resolved) return resolved;
          } catch (e: unknown) {
            const err = e as { statusCode?: number; message?: string };
            if (err.statusCode === 404) {
              // Key not found for this candidate/label combination — expected, continue.
              continue;
            }
            // Non-404 errors (401 Unauthorized, 403 Forbidden, 429 Too Many Requests, etc.)
            // indicate a real infrastructure problem. Rethrowing immediately surfaces the
            // root cause instead of letting it scroll off CI logs as a silent warning.
            throw new Error(
              `[ConfigurationHelper] Azure App Config request failed for key "${candidate}" ` +
                `(label: ${JSON.stringify(lbl)}, status: ${err.statusCode ?? 'unknown'}): ${err.message ?? String(e)}`
            );
          }
        }
      }
    }
    return undefined;
  }

  private static async resolveValue(setting: ConfigurationSetting): Promise<string | undefined> {
    if (!setting.value) return undefined;

    const isKeyVaultRef = setting.contentType?.startsWith(KEY_VAULT_REF_CONTENT_TYPE) ?? false;
    if (!isKeyVaultRef) return setting.value;

    let ref: { uri?: string };
    try {
      ref = JSON.parse(setting.value) as { uri?: string };
    } catch {
      throw new Error(`Invalid Key Vault reference value for key "${setting.key}": ${setting.value}`);
    }
    if (!ref.uri) {
      throw new Error(`Key Vault reference missing 'uri' for key "${setting.key}".`);
    }

    const url = new URL(ref.uri);
    const vaultUrl = url.origin;
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts[0] !== 'secrets' || !parts[1]) {
      throw new Error(`Unexpected Key Vault URI shape: ${ref.uri}`);
    }
    const secretName = parts[1];
    const secretVersion = parts[2];

    const secret = await kvClient(vaultUrl).getSecret(
      secretName,
      secretVersion ? { version: secretVersion } : undefined
    );
    return secret.value;
  }

  /**
   * Fallback credential resolution from environment variables.
   *
   * Triggered when `useAzureAppConfig: true` but no App Config connection string is found.
   * Uses sanitised env var names (colons → underscores) because colons are invalid in env
   * var names on Linux/macOS. The env var name is derived from the Azure App Config key,
   * e.g. "E2E:TestUserUserName" → "E2E_TestUserUserName".
   *
   * For local runs without Azure access, set:
   *   E2E_TestUserUserName=<email>
   *   E2E_TestUserPassword=<password>
   */
  private static resolveFromProcessEnv(envConfig: IEnvironmentConfiguration): void {
    const sanitise = (key: string): string => key.replace(/:/g, '_');
    for (const login of envConfig.users.userList) {
      // Skip userName lookup if the value is already a fully-resolved email address.
      if (login.userName && !VALID_EMAIL_RE.test(login.userName)) {
        const envKey = sanitise(login.userName);
        const resolved = process.env[envKey];
        if (resolved) {
          login.userName = resolved;
        } else {
          console.warn(`[ConfigurationHelper] Env var "${envKey}" not found (derived from key "${login.userName}").`);
        }
      }
      if (login.credentialsKey && !login.password) {
        const envKey = sanitise(login.credentialsKey);
        const resolved = process.env[envKey];
        if (resolved) {
          login.password = resolved;
        } else {
          console.warn(
            `[ConfigurationHelper] Env var "${envKey}" not found (derived from key "${login.credentialsKey}").`
          );
        }
      }
    }
  }

  /**
   * Returns the login entry matching the given regionIndustryId.
   * @example
   * const login = ConfigurationHelper.getLogin("ProjectOwner");
   */
  static getLogin(regionIndustryId: string): ILogin {
    const login = ConfigurationHelper.environmentConfiguration.users.userList.find(
      (l) => l.regionIndustryId === regionIndustryId
    );
    if (!login) {
      throw new Error(
        `[ConfigurationHelper] No login found for regionIndustryId: "${regionIndustryId}". ` +
          `Check the active environment file under config/environments/.`
      );
    }
    return login;
  }

  private static mapEnvironmentConfig(raw: Record<string, unknown>): IEnvironmentConfiguration {
    const users = (raw['Users'] ?? {}) as Record<string, unknown>;
    const config: IEnvironmentConfiguration = {
      environment: (raw['Environment'] as string) ?? '',
      baseUrl: (raw['BaseUrl'] as string) ?? '',
      region: (raw['Region'] as string | null) ?? null,
      productName: (raw['ProductName'] as string) ?? '',
      componentName: (raw['ComponentName'] as string) ?? '',
      linuxLogFolder: (raw['LinuxLogFolder'] as string | null) ?? null,
      mongoDbSettings: raw['MongoDbSettings']
        ? { databaseName: (raw['MongoDbSettings'] as Record<string, string>)['DatabaseName'] ?? '' }
        : undefined,
      mepAuthorizationSettings: raw['MepAuthorizationSettings']
        ? { transformClaims: (raw['MepAuthorizationSettings'] as Record<string, boolean>)['TransformClaims'] ?? false }
        : undefined,
      automationLogin: (raw['AutomationLogin'] as boolean | undefined) ?? undefined,
      projectsApiBaseUrl: (raw['ProjectsApiBaseUrl'] as string | undefined) ?? undefined,
      estimatesApiBaseUrl: (raw['EstimatesApiBaseUrl'] as string | undefined) ?? undefined,
      layersApiBaseUrl: (raw['LayersApiBaseUrl'] as string | undefined) ?? undefined,
      // HON-38503 graphical takeoff foundation: the per-env IDs of the
      // single, persistent shared estimate that all graphical takeoff
      // tests reuse (mirroring how `sharedTakeoffEstimate` is reused
      // across non-graphical takeoff tests). Populated by running
      // `drawing-seed.spec.ts` once per environment and pasting the
      // logged ids into the env JSON. The `sharedDrawingTakeoffEstimate`
      // fixture throws with a remediation pointer if these are missing.
      sharedDrawingTakeoffEstimateId: (raw['SharedDrawingTakeoffEstimateId'] as string | undefined) ?? undefined,
      sharedDrawingTakeoffProjectId: (raw['SharedDrawingTakeoffProjectId'] as string | undefined) ?? undefined,
      topazComponentDiscoveryBaseUrl: (raw['TopazComponentDiscoveryBaseUrl'] as string | undefined) ?? undefined,
      testData: ConfigurationHelper.mapTestData((raw['testData'] ?? {}) as Record<string, unknown>),
      users: {
        userList: ((users['UserList'] ?? []) as Record<string, unknown>[]).map(
          (u): ILogin => ({
            companyName: (u['CompanyName'] as string) ?? '',
            credentialsKey: (u['CredentialsKey'] as string) ?? '',
            password: (u['Password'] as string) ?? '',
            regionIndustryId: (u['RegionIndustryId'] as string) ?? '',
            userAccountType: (u['UserAccountType'] as string) ?? '',
            userName: (u['UserName'] as string) ?? '',
            displayName: (u['DisplayName'] as string | undefined) ?? undefined,
            additionalUrlQueryParams: ((u['AdditionalUrlQueryParams'] ?? []) as Record<string, string>[]).map(
              (p): IUrlQueryParam => ({
                name: p['Name'],
                value: p['Value'],
              })
            ),
          })
        ),
      },
    };

    // CI/CD override: TARGET_URL lets the pipeline point tests at a specific
    // deployment (e.g. a PR preview URL) without a new environment JSON file.
    const targetUrl = process.env['TARGET_URL'];
    if (targetUrl) {
      console.log(
        `[ConfigurationHelper] TARGET_URL override: baseUrl set to "${targetUrl}" ` + `(was "${config.baseUrl}").`
      );
      config.baseUrl = targetUrl;
    }

    return config;
  }

  /**
   * Maps the environment JSON's `testData` block (shared search strings /
   * catalog identifiers consumed by multiple specs) to
   * {@link IEnvironmentConfiguration.testData}.
   *
   * Fails fast (throws at config-load time, i.e. on the very first
   * `ConfigurationHelper.environmentConfiguration` access) if a key is
   * missing, blank, or not a string — e.g. a typo'd key name in the JSON,
   * or a value accidentally left as a number/boolean. This surfaces a
   * clear, actionable error immediately instead of silently defaulting to
   * `""` and letting the failure appear later as a confusing "element not
   * found" assertion deep inside an unrelated spec.
   */
  private static mapTestData(raw: Record<string, unknown>): IEnvironmentConfiguration['testData'] {
    return {
      tradeServiceCountCatalogNumber: ConfigurationHelper.requireTestDataString(raw, 'tradeServiceCountCatalogNumber'),
      tradeServiceReplaceCatalogNumber: ConfigurationHelper.requireTestDataString(
        raw,
        'tradeServiceReplaceCatalogNumber'
      ),
      tradeServiceLengthCatalogNumber: ConfigurationHelper.requireTestDataString(
        raw,
        'tradeServiceLengthCatalogNumber'
      ),
      tradeServiceTopazContinentCode: ConfigurationHelper.requireTestDataString(raw, 'tradeServiceTopazContinentCode'),
      tradeServiceTopazTradeDiscipline: ConfigurationHelper.requireTestDataString(
        raw,
        'tradeServiceTopazTradeDiscipline'
      ),
      tradeServiceTakeoffCalls: ConfigurationHelper.requireTestDataPositiveInteger(raw, 'tradeServiceTakeoffCalls'),
      trimbleAssemblyNameCount: ConfigurationHelper.requireTestDataString(raw, 'trimbleAssemblyNameCount'),
      trimbleAssemblyNameLengthAndCount: ConfigurationHelper.requireTestDataString(
        raw,
        'trimbleAssemblyNameLengthAndCount'
      ),
      trimbleAssemblyNameDuct: ConfigurationHelper.requireTestDataString(raw, 'trimbleAssemblyNameDuct'),
      trimbleAssemblyNameCanvas: ConfigurationHelper.requireTestDataString(raw, 'trimbleAssemblyNameCanvas'),
      customLibrarySizeString: ConfigurationHelper.requireTestDataString(raw, 'customLibrarySizeString'),
      trimbleRecommendationsRootName: ConfigurationHelper.requireTestDataString(raw, 'trimbleRecommendationsRootName'),
    };
  }

  /**
   * Reads a required `testData.<key>` value and validates it's a non-blank
   * string, throwing a clear, actionable error otherwise. Used by
   * {@link mapTestData} so a typo'd key name or a wrong-typed JSON value
   * (e.g. a bare number instead of a quoted string) fails immediately at
   * config-load time rather than masking the problem behind an `""`
   * default that only surfaces once a spec's UI search comes up empty.
   */
  private static requireTestDataString(
    raw: Record<string, unknown>,
    key: Exclude<keyof IEnvironmentConfiguration['testData'], 'tradeServiceTakeoffCalls'>
  ): string {
    const value = raw[key];
    if (value === undefined) {
      throw new Error(
        `[ConfigurationHelper] Missing required "testData.${key}" in the environment JSON. ` +
          `Check for a typo in the key name, or add the missing entry.`
      );
    }
    if (typeof value !== 'string' || value.trim() === '') {
      throw new Error(
        `[ConfigurationHelper] "testData.${key}" must be a non-empty string, ` +
          `got ${typeof value} (${JSON.stringify(value)}).`
      );
    }
    return value;
  }

  /**
   * Reads a required positive integer from `testData.<key>`.
   */
  private static requireTestDataPositiveInteger(raw: Record<string, unknown>, key: 'tradeServiceTakeoffCalls'): number {
    const value = raw[key];
    if (value === undefined) {
      throw new Error(
        `[ConfigurationHelper] Missing required "testData.${key}" in the environment JSON. ` +
          `Check for a typo in the key name, or add the missing entry.`
      );
    }
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
      throw new Error(
        `[ConfigurationHelper] "testData.${key}" must be a positive integer, ` +
          `got ${typeof value} (${JSON.stringify(value)}).`
      );
    }
    return value;
  }

  private static readAppExecutionEnv(): IAppExecutionEnv {
    if (_appExecutionEnv) return _appExecutionEnv;
    const appExecPath = path.resolve(configDir(), 'app-execution-env.json');
    if (!fs.existsSync(appExecPath)) {
      throw new Error(
        `[ConfigurationHelper] app-execution-env.json not found at "${appExecPath}". ` +
          `Ensure the file exists in the config/ directory or set PLAYWRIGHT_CONFIG_DIR.`
      );
    }
    _appExecutionEnv = JSON.parse(fs.readFileSync(appExecPath, 'utf-8')) as IAppExecutionEnv;

    // CI/CD override: TARGET_ENV maps a short name or full filename to the
    // environment JSON to use. This lets the pipeline select the target
    // environment without mutating app-execution-env.json.
    //
    // Accepted values (case-insensitive short names or full filenames):
    //   dev / dev-env.json
    //   stg / stg-env.json
    //   local / local-env.json
    const targetEnv = process.env['TARGET_ENV'];
    if (targetEnv) {
      const FILE_MAP: Record<string, string> = {
        dev: 'dev-env.json',
        stg: 'stg-env.json',
        local: 'local-env.json',
      };
      const resolved = FILE_MAP[targetEnv.toLowerCase()] ?? (targetEnv.endsWith('.json') ? targetEnv : undefined);
      if (!resolved) {
        throw new Error(
          `[ConfigurationHelper] TARGET_ENV="${targetEnv}" is not a recognised environment. ` +
            `Use one of: dev, stg, local (or a full filename like dev-env.json).`
        );
      }
      console.log(
        `[ConfigurationHelper] TARGET_ENV override: using "${resolved}" ` +
          `(was "${_appExecutionEnv.executionEnvironment}").`
      );
      _appExecutionEnv.executionEnvironment = resolved;
      // Clear the explicit azureAppConfigEnvironment so the label falls back to
      // the selected environment JSON's own "Environment" field (e.g. "stg"),
      // rather than the committed "dev" value from app-execution-env.json.
      _appExecutionEnv.azureAppConfigEnvironment = undefined;
    }

    return _appExecutionEnv;
  }
}
