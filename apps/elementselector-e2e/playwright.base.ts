/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { test as base } from '@playwright/test';

export type TestOptions = {
  environment: string;
  url: string;
};

export const test = base.extend<TestOptions>({
  environment: ['', { option: true }],
  url: ['', { option: true }],
});
