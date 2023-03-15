/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { PlaywrightTestConfig } from '@playwright/test';
import { TestOptions } from './playwright.base';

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
    command: 'npm start hangers',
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
      name: 'prod',
    },
  ],
};

export default config;