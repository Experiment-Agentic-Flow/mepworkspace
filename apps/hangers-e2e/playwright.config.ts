/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { PlaywrightTestConfig } from '@playwright/test';
import { TestOptions } from './playwright.base';

const oldCommand = `nx run hangers:serve:${process.env.npm_lifecycle_script!.match('project=([A-Za-z]*)')!}`;
console.log('Running webServer command:', oldCommand);
console.log('Process:', process);
console.log('Process environment:', process.env);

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
    command: 'nx run hangers:serve',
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
