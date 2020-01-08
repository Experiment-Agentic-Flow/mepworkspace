/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from './app.po';
import { browser, logging, element, by } from 'protractor';

describe('Node solver App', async () => {
  let page: AppPage;
  const sleepTime = 500;

  const backgroundColor = 'background-color';
  const clickColor = 'rgba(0, 95, 158, 1)'; // dark blue
  const hoverColor = 'rgba(0, 154, 217, 1)'; // light blue

  beforeAll(async () => {
    page = new AppPage();
    // await browser.driver
    //   .manage()
    //   .window()
    //   .maximize();
    await page.navigateTo();
    await browser.waitForAngular();
  });

  // beforeEach(async () => {
  //   //await browser.driver.sleep(sleepTime);
  // });

  it('Test 1 - should display Quick connector title', async () => {
    expect(await browser.driver.getTitle()).toEqual('Quick connector');
    // await browser.driver.sleep(sleepTime);
    // expect(await element(by.className('selected-label')).getText()).toEqual(
    //   'Available solutions (78)'
    // );
    // await browser.driver.sleep(sleepTime);
  });

  it('Test 1 - should display Quick connector title', async () => {
    expect(await browser.driver.getTitle()).toEqual('Quick connector');
    // await browser.driver.sleep(sleepTime);
    // expect(await element(by.className('selected-label')).getText()).toEqual(
    //   'Available solutions (78)'
    // );
    // await browser.driver.sleep(sleepTime);
  });

  it('Test 2 - should display Available solutions label', async () => {
    expect(await element(by.className('selected-label')).getText()).toEqual(
      'Selected solution'
    );
  });

  xit('Test 2 - should display Available solutions label', async () => {
    expect(await element(by.className('filter-label')).getText()).toContain(
      'Available solutions'
    );
  });

  it('Test 3 - should display Selected solution label', async () => {
    expect(await page.getSelectedSolutionLabel()).toEqual('Selected solution');
  });

  xit('Test 4 - should be light blue when mouse is over', async () => {
    const gridElement = page.getElementFromGridContainer().get(0);
    await browser.driver
      .actions()
      .mouseMove(gridElement)
      .perform();
    await browser.driver.sleep(sleepTime);
    expect(await gridElement.getCssValue(backgroundColor)).toBe(hoverColor);
  });

  // afterEach(async () => {
  //   // Assert that there are no errors emitted from the browser
  //   const logs = await browser
  //     .manage()
  //     .logs()
  //     .get(logging.Type.BROWSER);
  //   expect(logs).not.toContain(
  //     jasmine.objectContaining({
  //       level: logging.Level.SEVERE
  //     } as logging.Entry)
  //   );
  // });
});
