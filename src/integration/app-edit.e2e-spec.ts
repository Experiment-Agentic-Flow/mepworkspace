/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, protractor } from 'protractor';
import { AppPage } from '../support/app.po';

describe('Element Selector Edit - pipe category', () => {
  let page: AppPage;
  const index = 0;
  const e2eIdParam = '?e2eId=67cf5854-fbb8-408d-9409-9f7ed9f4a917'; // TODO: change it for elementselector
  const sleepTime = 500;

  beforeAll(async () => {
    page = new AppPage();
    await browser.driver
      .manage()
      .window()
      .maximize();
  });

  beforeEach(async () => {
    await page.navigateToEditMode(e2eIdParam);
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);
  });
});
