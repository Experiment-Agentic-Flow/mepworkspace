/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser } from 'protractor';
import { AppPage } from '../support/app.po';

describe('Product Selector', () => {
  let page: AppPage;
  const localhost = 'http://localhost:4200/';
  const sleepTime = 500;
  const dataPlaceholder = 'data-dx_placeholder';
  const ariaLabel = 'aria-label';

  beforeAll(() => {
    page = new AppPage();
  });

  beforeEach(async () => {
    await page.navigateTo();
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);
    await browser.get(browser.baseUrl);
  });

  it('Page is running', () => {
    expect(browser.baseUrl).toEqual(localhost);
  });

  it('5 labels appear for filter section', async () => {
    expect(await page.getFiltersLabel().count()).toBe(5);
  });

  it('All elements are displayed', async () => {
    const labelList = page.getFiltersLabel();
    for (let i = 0; i < (await labelList.count()); i++) {
      expect(await labelList.get(i).isDisplayed()).toBe(true);
    }

    const dropDowns = page.getDropDowns();
    for (let i = 0; i < (await dropDowns.count()); i++) {
      expect(await dropDowns.get(i).isDisplayed()).toBe(true);
    }
    expect(await page.getGridContainer().isDisplayed()).toBe(true);
    expect(await page.getNoSelectionContainer().isDisplayed()).toBe(true);
  });

  it('Correct translates', async () => {
    const labelList = page.getFiltersLabel();

    expect(await labelList.get(0).getText()).toBe('Search valves');
    expect(await labelList.get(1).getText()).toBe('Category');
    expect(await labelList.get(2).getText()).toBe('Manufacturers');
    expect(await labelList.get(3).getText()).toBe('Diameter');
    expect(await labelList.get(4).getText()).toBe('Available valves');

    const placeholderList = page.getPlaceholders();
    expect(await placeholderList.get(0).getAttribute(dataPlaceholder)).toEqual(
      'Search'
    );
    expect(await placeholderList.get(1).getAttribute(dataPlaceholder)).toEqual(
      'Search/select'
    );
    expect(await placeholderList.get(2).getAttribute(dataPlaceholder)).toEqual(
      'Search/select'
    );
    expect(await placeholderList.get(3).getAttribute(dataPlaceholder)).toEqual(
      'Search/select'
    );

    expect(await page.getSelectedLabel()).toEqual('Selected valve');
    expect(await page.getTabTitle()).toEqual('Image');

    expect(await page.getOkButton().getAttribute(ariaLabel)).toEqual('Place');
    expect(await page.getCancelButton().getAttribute(ariaLabel)).toEqual(
      'Cancel'
    );

    expect(await page.getNoSelectText()).toEqual('Select a valve to preview');
  });
});
