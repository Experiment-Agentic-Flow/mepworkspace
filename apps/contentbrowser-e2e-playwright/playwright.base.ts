/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { test as base } from '@playwright/test';

export type TestOptions = {
  username: string;
  password: string;
  url: string;
};

export const test = base.extend<TestOptions>({
  username: ['', { option: true }],
  password: ['', { option: true }],
  url: ['', { option: true }],
});
