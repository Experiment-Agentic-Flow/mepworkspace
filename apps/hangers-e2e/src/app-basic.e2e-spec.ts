/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from './pageObjects/app.po';
import { browser, logging } from 'protractor';

describe('Basic Hanger test: ', async () => {
  const page= new AppPage();
  const sleepTime = 1000;
  const localhost = 'https://dev-hangers-distribution.trimbleplatform.ninja/';
  //const localhost = 'http://localhost:4200/';


  // beforeAll(async () => {
  //  page = new AppPage();

  // });

  beforeEach(async () => {
    await page.navigateTo();
    browser.manage().window().maximize();
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);
  });


  it('Test if the page is running', () => {
    expect(browser.baseUrl).toEqual(localhost);
    browser.sleep(3000);
  });


  afterEach(async () => {
    // Assert that there are no errors emitted from the browser
    const logs = await browser
      .manage()
      .logs()
      .get(logging.Type.BROWSER);
    expect(logs).not.toContain(
      jasmine.objectContaining({
        level: logging.Level.SEVERE
      } as logging.Entry)
    );
  });
});

