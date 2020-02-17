/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, protractor } from 'protractor';
import { AppPage } from '../support/app.po';

describe('Element Selector Edit - pipe category', () => {
  let page: AppPage;
  const pipeTrimbleId = '67cf5854-fbb8-408d-9409-9f7ed9f4a917';
  const sleepTime = 500;

  beforeAll(async () => {
    page = new AppPage();
    await browser.driver
      .manage()
      .window()
      .maximize();
  });

  beforeEach(async () => {
    await page.navigateTo(undefined, pipeTrimbleId);
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);
  });
});
