/**
 * Diagnostic utility: probes multiple key patterns to find where test
 * credentials live in Azure App Configuration.
 *
 * The UsePlatformAzureAppConfiguration extension uses domains/namespaces
 * as key prefixes. Run this script to determine which combination resolves
 * for the target environment before configuring app-execution-env.json.
 *
 * Usage:
 *   npx ts-node scripts/list-app-config-keys.ts
 *
 * Prerequisites:
 *   Set AppConfigConnStr (or DEV_AppConfigConnStr) in the environment.
 */
import { AppConfigurationClient } from '@azure/app-configuration';

const BASE_KEY = 'SupplyChain:UserAccounts:AutomationTestUserInternal:Username';

const KEY_PATTERNS = [
  BASE_KEY,
  `SupplyChain:${BASE_KEY}`,
  `MepAuthentication:${BASE_KEY}`,
  `MepAuthorization:${BASE_KEY}`,
];

const LABELS_TO_TRY: Array<string | undefined> = ['dev', 'localhost', undefined];

/** Patterns whose values must never be printed, even partially. */
const SENSITIVE_KEY_PATTERNS = ['password', 'secret', 'key', 'token', 'credential'];

function isSensitiveKey(key: string): boolean {
  const lower = key.toLowerCase();
  return SENSITIVE_KEY_PATTERNS.some((p) => lower.includes(p));
}

/** Returns a safe display string for a setting value. */
function safeValue(key: string, value: string | undefined): string {
  if (!value) return '(empty)';
  return isSensitiveKey(key) ? '***REDACTED***' : `${value.substring(0, 25)}...`;
}

async function main(): Promise<void> {
  const connStr = process.env['AppConfigConnStr'] ?? process.env['DEV_AppConfigConnStr'];

  if (!connStr) {
    console.error('No connection string found. Set AppConfigConnStr or DEV_AppConfigConnStr.');
    process.exit(1);
  }

  // Log only the hostname — never log connection string fragments (they contain key IDs).
  const endpoint = connStr.split(';')[0].replace(/^Endpoint=/, '');
  const hostname = (() => {
    try {
      return new URL(endpoint).hostname;
    } catch {
      return endpoint;
    }
  })();
  console.log(`\n⚠️  DIAGNOSTIC OUTPUT — do NOT store in CI logs or share externally.\n`);
  console.log(`App Config endpoint: ${hostname}`);
  const client = new AppConfigurationClient(connStr);

  console.log('\n=== Exact key lookups (patterns × labels) ===\n');

  for (const key of KEY_PATTERNS) {
    for (const label of LABELS_TO_TRY) {
      try {
        const setting = await client.getConfigurationSetting({ key, label });
        console.log(
          `  FOUND  key=${JSON.stringify(key)}  label=${JSON.stringify(label)}  value=${safeValue(key, setting.value)}`
        );
      } catch (err: unknown) {
        const e = err as { statusCode?: number };
        if (e.statusCode !== 404) {
          console.log(`  ERROR  key=${JSON.stringify(key)}  label=${JSON.stringify(label)} → status=${e.statusCode}`);
        }
      }
    }
  }

  console.log('\n=== Prefix search: SupplyChain* (label=dev) ===\n');
  try {
    let count = 0;
    for await (const s of client.listConfigurationSettings({ keyFilter: 'SupplyChain*', labelFilter: 'dev' })) {
      console.log(`  ${JSON.stringify(s.key)} = ${safeValue(s.key ?? '', s.value)}`);
      count++;
    }
    if (count === 0) console.log('  (none)');
  } catch (err: unknown) {
    console.log(`  Error: ${(err as Error).message}`);
  }

  console.log('\n=== Prefix search: SupplyChain:UserAccounts* (all labels, looking for TestUser) ===\n');
  try {
    let count = 0;
    for await (const s of client.listConfigurationSettings({ keyFilter: 'SupplyChain:UserAccounts*' })) {
      if (s.key?.includes('TestUser') || s.key?.includes('Automation')) {
        console.log(`  ${JSON.stringify(s.key)} [${s.label ?? 'no-label'}] = ${safeValue(s.key, s.value)}`);
        count++;
      }
    }
    if (count === 0) console.log('  (none found in SupplyChain:UserAccounts* prefix)');
  } catch (err: unknown) {
    console.log(`  Error: ${(err as Error).message}`);
  }

  console.log('\nDone.');
}

main().catch(console.error);
