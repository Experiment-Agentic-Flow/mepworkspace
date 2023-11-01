/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { test as base } from '@playwright/test';

export type TestOptions = {
  url: string;
  environment: string;
};

export const test = base.extend<TestOptions>({
  url: ['', { option: true }],
  environment: ['', { option: true }],
});
