/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { PlaywrightTestConfig } from '@playwright/test';
import { TestOptions } from './playwright.base';

const command = `nx run hangers:serve:${process.env.npm_lifecycle_script!.match('project=([A-Za-z]*)')!}`;
console.log('Running webServer command:', command);

const config: PlaywrightTestConfig<TestOptions> = {
  testDir: './src/integration',
  timeout: 30 * 9000,
  expect: {
    timeout: 5000,
  },
  use: {
    headless: true,
    baseURL: 'http://localhost:4200/',
    browserName: 'chromium',
    trace: 'off',
  },
  webServer: {
    command,
    port: 4200,
    timeout: 240 * 1000,
  },
  projects: [
    {
      name: 'local',
    },
    {
      name: 'dev',
    },
    {
      name: 'stg',
    },
    {
      name: 'production',
    },
  ],
};

export default config;