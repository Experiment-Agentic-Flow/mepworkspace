/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { PlaywrightTestConfig } from '@playwright/test';
import { TestOptions } from './playwright.base';

const config: PlaywrightTestConfig<TestOptions> = {
  testDir: './src/integration',
  timeout: 30 * 10000,
  expect: {
    timeout: 10 * 5000,
  },
  use: {
    headless: true,
    baseURL: 'http://localhost:4200/',
    browserName: 'chromium',
    trace: 'off',
  },
  webServer: {
    command: `nx run quickconnector:serve:${process.env.npm_lifecycle_script!.match('project=([A-Za-z]*)')![1]}`,
    port: 4200,
    timeout: 240 * 1000,
  },
  projects: [
    {
      name: 'local',
      use: {
        environment: 'local',
        url: 'https://dev-services.trimbleplatform.ninja/',
      },
    },
    {
      name: 'dev',
      use: {
        environment: 'dev',
        url: 'https://dev-services.trimbleplatform.ninja/',
      },
    },
    {
      name: 'stg',
      use: {
        environment: 'stg',
        url: 'https://dev-services.trimbleplatform.ninja/',
      },
    },
    {
      name: 'production',
      use: {
        environment: 'production',
        url: 'https://services.trimbleplatform.com/',
      },
    },
  ],
};

export default config;