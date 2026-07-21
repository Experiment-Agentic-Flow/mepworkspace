/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { test as base } from '@playwright/test';

export type TestOptions = {
  url: string;
};

export const test = base.extend<TestOptions>({
  url: ['', { option: true }],
});
