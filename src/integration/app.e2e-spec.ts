/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser } from 'protractor';

describe('Element Selector', () => {
  beforeAll(() => {});

  beforeEach(async () => {
    await browser.get(browser.baseUrl);
  });

  it('Page is running', () => {
    expect(browser.baseUrl).toEqual('http://localhost:4200/');
  });
});
