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
import { AppConfigurationClient } from "@azure/app-configuration";

const BASE_KEY = "E2E:TestUserUserName";

const KEY_PATTERNS = [
  BASE_KEY,
  `EstimationMEP:${BASE_KEY}`,
  `MepAuthentication:${BASE_KEY}`,
  `MepAuthorization:${BASE_KEY}`,
  `Estimating:EstimationMEP:${BASE_KEY}`,
];

const LABELS_TO_TRY: Array<string | undefined> = ["dev", "localhost", undefined];

async function main(): Promise<void> {
  const connStr =
    process.env["AppConfigConnStr"] ?? process.env["DEV_AppConfigConnStr"];

  if (!connStr) {
    console.error("No connection string found. Set AppConfigConnStr or DEV_AppConfigConnStr.");
    process.exit(1);
  }

  console.log("Endpoint: " + connStr.split(";")[0]);
  const client = new AppConfigurationClient(connStr);

  console.log("\n=== Exact key lookups (patterns × labels) ===\n");

  for (const key of KEY_PATTERNS) {
    for (const label of LABELS_TO_TRY) {
      try {
        const setting = await client.getConfigurationSetting({ key, label });
        const val = (setting.value ?? "").substring(0, 25);
        console.log(`  FOUND  key=${JSON.stringify(key)}  label=${JSON.stringify(label)}  value=${JSON.stringify(val)}...`);
      } catch (err: unknown) {
        const e = err as { statusCode?: number };
        if (e.statusCode !== 404) {
          console.log(`  ERROR  key=${JSON.stringify(key)}  label=${JSON.stringify(label)} → status=${e.statusCode}`);
        }
      }
    }
  }

  console.log("\n=== Prefix search: EstimationMEP* (label=dev) ===\n");
  try {
    let count = 0;
    for await (const s of client.listConfigurationSettings({ keyFilter: "EstimationMEP*", labelFilter: "dev" })) {
      console.log(`  ${JSON.stringify(s.key)} = ${JSON.stringify((s.value ?? "").substring(0, 25))}...`);
      count++;
    }
    if (count === 0) console.log("  (none)");
  } catch (err: unknown) {
    console.log(`  Error: ${(err as Error).message}`);
  }

  console.log("\n=== Prefix search: E2E* (all labels, looking for TestUser) ===\n");
  try {
    let count = 0;
    for await (const s of client.listConfigurationSettings({ keyFilter: "E2E*" })) {
      if (s.key?.includes("TestUser")) {
        console.log(`  ${JSON.stringify(s.key)} [${s.label ?? "no-label"}] = ${JSON.stringify((s.value ?? "").substring(0, 25))}...`);
        count++;
      }
    }
    if (count === 0) console.log("  (none found in E2E* prefix)");
  } catch (err: unknown) {
    console.log(`  Error: ${(err as Error).message}`);
  }

  console.log("\nDone.");
}

main().catch(console.error);
