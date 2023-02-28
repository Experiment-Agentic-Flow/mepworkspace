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
        username: 'taftester2+MEP2@trimbleautomation.com',
        password: 'XKrmTRK9yx3Q2jYvRfqyUXU74B5srQTh',
        url: 'https://dev-services.trimbleplatform.ninja/',
      },
    },
    {
      name: 'dev',
      use: {
        username: 'taftester2+MEP2@trimbleautomation.com',
        password: 'XKrmTRK9yx3Q2jYvRfqyUXU74B5srQTh',
        url: 'https://dev-services.trimbleplatform.ninja/',
      },
    },
    {
      name: 'stg',
      use: {
        username: 'taftester2+MEP2@trimbleautomation.com',
        password: 'XKrmTRK9yx3Q2jYvRfqyUXU74B5srQTh',
        url: 'https://dev-services.trimbleplatform.ninja/',
      },
    },
    {
      name: 'production',
      use: {
        username: 'taftester2+MEP2@trimbleautomation.com',
        password: '1gx6XBKD1j4AMXIce9r7ULaEqNaDyIP0',
        url: 'https://services.trimbleplatform.com/',
      },
    },
  ],
};

export default config;