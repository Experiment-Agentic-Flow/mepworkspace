#!/usr/bin/env node

/*
 * Runs the local shared-estimate navigation guard as an ESLint flat-config
 * override so it works on ESLint v9 (where --rulesdir is not available).
 */

const { ESLint } = require("eslint");
const tsParser = require("@typescript-eslint/parser");

async function main() {
  const rule = require("./eslint-rules/require-shared-estimate-navigation.js");

  const eslint = new ESLint({
    cwd: process.cwd(),
    overrideConfigFile: true,
    overrideConfig: [
      {
        files: ["src/tests/**/*.spec.ts"],
        languageOptions: {
          parser: tsParser,
          parserOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
          },
        },
        plugins: {
          "hcui-guard": {
            rules: {
              "require-shared-estimate-navigation": rule,
            },
          },
        },
        rules: {
          "hcui-guard/require-shared-estimate-navigation": "error",
        },
      },
    ],
  });

  const results = await eslint.lintFiles(["src/tests/**/*.spec.ts"]);
  const formatter = await eslint.loadFormatter("stylish");
  const output = formatter.format(results);
  if (output) {
    process.stdout.write(output + "\n");
  }

  const errorCount = results.reduce((sum, r) => sum + r.errorCount, 0);
  process.exit(errorCount > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("[run-shared-fixture-guard] Failed:", err && err.stack ? err.stack : err);
  process.exit(2);
});
