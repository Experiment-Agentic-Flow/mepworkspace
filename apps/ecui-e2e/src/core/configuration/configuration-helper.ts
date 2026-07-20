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
const VALID_EMAIL_RE = /^[^@]+@[^@]+\.[^@]+$/;

const KEY_VAULT_REF_CONTENT_TYPE = 'application/vnd.microsoft.appconfig.keyvaultref+json';

let _environmentConfiguration: IEnvironmentConfiguration | null = null;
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
// ConfigurationHelper — static class pattern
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
  // -------------------------------------------------------------------------
  static async resolveCredentials(): Promise<void> {
    if (!_environmentConfiguration) {
      ConfigurationHelper.setApplicationConfiguration();
    }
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
          const endpoint = domainConnStr.split(';')[0].replace(/^Endpoint=/, '');
          const domainHost = (() => {
            try {
              return new URL(endpoint).hostname;
            } catch {
              return '<unknown>';
            }
          })();
          console.log(`[ConfigurationHelper] Resolved domain "${domain}" → App Config connected (${domainHost}).`);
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
    await Promise.all(
      envConfig.users.userList.map((login) =>
        ConfigurationHelper.resolveLoginCredentials(login, clients, label, namespaces)
      )
    );
  }

  private static async resolveLoginCredentials(
    login: ILogin,
    clients: AppConfigurationClient[],
    label: string,
    namespaces: string[]
  ): Promise<void> {
    if (login.userName && !VALID_EMAIL_RE.test(login.userName)) {
      const resolved = await ConfigurationHelper.lookupAcrossClients(clients, login.userName, label, namespaces);
      if (resolved) {
        login.userName = resolved;
      } else {
        console.warn(
          `[ConfigurationHelper] Key "${login.userName}" not found in any App Config store (label: "${label}"). ` +
            `userName remains unresolved.`
        );
      }
    }

    if (login.credentialsKey && !login.password) {
      const resolved = await ConfigurationHelper.lookupAcrossClients(clients, login.credentialsKey, label, namespaces);
      if (resolved) {
        login.password = resolved;
      } else {
        console.warn(
          `[ConfigurationHelper] Key "${login.credentialsKey}" not found in any App Config store (label: "${label}"). ` +
            `password remains unresolved.`
        );
      }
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
            if (err.statusCode === 404) continue;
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

  private static resolveFromProcessEnv(envConfig: IEnvironmentConfiguration): void {
    const sanitise = (key: string): string => key.replace(/:/g, '_');
    for (const login of envConfig.users.userList) {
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
      mepAuthorizationSettings:
        (raw['MepAuthorizationSettings'] ?? raw['EcuiAuthorizationSettings'])
          ? {
              transformClaims:
                ((raw['MepAuthorizationSettings'] ?? raw['EcuiAuthorizationSettings']) as Record<string, boolean>)[
                  'TransformClaims'
                ] ?? false,
            }
          : undefined,
      automationLogin: (raw['AutomationLogin'] as boolean | undefined) ?? undefined,
      projectsApiBaseUrl: (raw['ProjectsApiBaseUrl'] as string | undefined) ?? undefined,
      platformServicesApiBaseUrl: (raw['PlatformServicesApiBaseUrl'] as string | undefined) ?? undefined,
      layersApiBaseUrl: (raw['LayersApiBaseUrl'] as string | undefined) ?? undefined,
      users: {
        userList: ((users['UserList'] ?? []) as Record<string, unknown>[]).map(
          (u): ILogin => ({
            companyName: (u['CompanyName'] as string) ?? '',
            credentialsKey: (u['CredentialsKey'] as string) ?? '',
            password: (u['Password'] as string) ?? '',
            regionIndustryId: (u['RegionIndustryId'] as string) ?? '',
            userAccountType: (u['UserAccountType'] as string) ?? '',
            userName: (u['UserName'] as string) ?? '',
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

    // CI/CD override: TARGET_URL lets the pipeline point tests at a specific deployment.
    const targetUrl = process.env['TARGET_URL'];
    if (targetUrl) {
      console.log(
        `[ConfigurationHelper] TARGET_URL override: baseUrl set to "${targetUrl}" ` + `(was "${config.baseUrl}").`
      );
      config.baseUrl = targetUrl;
    }

    return config;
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

    // CI/CD override: TARGET_ENV selects the environment JSON without mutating app-execution-env.json.
    const targetEnv = process.env['TARGET_ENV'];
    if (targetEnv) {
      const FILE_MAP: Record<string, string> = {
        dev: 'DevEnv.json',
        stg: 'StgEnv.json',
        local: 'LocalEnv.json',
      };
      const resolved = FILE_MAP[targetEnv.toLowerCase()] ?? (targetEnv.endsWith('.json') ? targetEnv : undefined);
      if (!resolved) {
        throw new Error(
          `[ConfigurationHelper] TARGET_ENV="${targetEnv}" is not a recognised environment. ` +
            `Use one of: dev, stg, local (or a full filename like DevEnv.json).`
        );
      }
      _appExecutionEnv.executionEnvironment = resolved;
      _appExecutionEnv.azureAppConfigEnvironment = undefined;
    }

    return _appExecutionEnv;
  }
}
