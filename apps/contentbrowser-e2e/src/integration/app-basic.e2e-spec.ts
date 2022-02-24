/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser, protractor, by } from 'protractor';
import { BrowserWaitHelper } from '../utils/broswerWaitHelper.utils';

describe('Content Browser Basic - selector page', async () => {
  let page: AppPage;
  let index = 0;
  const localhost = 'http://localhost:4200/';
  const sleepTime = 6000;
  const browserWaitHelper = new BrowserWaitHelper();
  let accessToken: string;

  beforeAll(async () => {
    page = new AppPage();
    const requestResponse = await page.getAccessToken();
    accessToken = requestResponse.body.accessToken;
  });

  beforeEach(async () => {
    await page.navigateTo(accessToken);
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);
  });

  it('Test should check if the page is running', () => {
    expect(browser.baseUrl).toEqual(localhost);
  });

  it('Test should check if the components are on the selector page', async () => {
    const firstCategory = page.getCategoryFilter(0);
    await browserWaitHelper.verifyElementVisibility(firstCategory);

    const secondCategory = page.getCategoryFilter(1);
    await browserWaitHelper.verifyElementVisibility(secondCategory);

    const numberOfSelectionButtons = await page.getSelectionButtons().count();
    for (index = 0; index < numberOfSelectionButtons; index++) {
      const selectableButtons = page.getSelectionButtonsById(index);
      await browserWaitHelper.verifyElementVisibility(selectableButtons);
    }

    const cancelButton = page.getCancelButton();
    await browserWaitHelper.verifyElementVisibility(cancelButton);

    const okButton = page.getOkButton();
    await browserWaitHelper.verifyElementVisibility(okButton);
  });

  it('Test should check if the navbar selector message is displayed correctly', async () => {
    const navbarTextDisplayed = page.getNavbarSelector();
    await browserWaitHelper.verifyElementTextPresence(navbarTextDisplayed, 'Choose a category or manufacturer to start');
  });

  it('Test should check if it is added to the breadcrumb when navigate', async () => {
    const selectFirstCategory = page.getCategory(0);
    await browserWaitHelper.waitForElementToBeClickable(selectFirstCategory);

    await selectFirstCategory.click();
    await browser.driver.sleep(sleepTime);

    const selectFirstItem = page.getItem(0);
    await browserWaitHelper.waitForElementToBeClickable(selectFirstItem);

    await selectFirstItem.click();
    await browser.driver.sleep(sleepTime);

    const selectSecondItem = page.getItem(1);
    await browserWaitHelper.waitForElementToBeClickable(selectSecondItem);

    await selectSecondItem.click();
    await browser.driver.sleep(sleepTime);

    const breadcrumbLastItemSelected = page.getBreadCrumbActive();
    await browserWaitHelper.verifyElementVisibility(breadcrumbLastItemSelected);
  });

  it('Test should check if for a category selected there are children for it', async () => {
    const selectFirstCategory = page.getCategory(0);
    await browserWaitHelper.waitForElementToBeClickable(selectFirstCategory);

    await selectFirstCategory.click();
    await browser.driver.sleep(sleepTime);

    const selectFirstItem = page.getItem(0);
    await browserWaitHelper.waitForElementToBeClickable(selectFirstItem);

    await selectFirstItem.click();
    await browser.driver.sleep(sleepTime);

    const numberOfChildren = page.getChildrenCategory().count();
    expect(numberOfChildren).toBeGreaterThan(0);
  });

  it('Test should check if navigate directly into details page it is given an error', async () => {
    await page.navigateTo(accessToken, 'details');
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);

    expect(page.getErrorBorder()).toEqual('1 px solid #d52a33');
    expect(page.getErrorMessage().getText()).toEqual('An unknown error has occurred.Try again.');
  });
});

fdescribe('Content Browser Basic - details page', async () => {
  let page: AppPage;
  let index = 0;
  const productTypePump = 'Centrifugal pump';
  const sleepTime = 3000;
  const ariaExpanded = 'aria-expanded';
  const browserWaitHelper = new BrowserWaitHelper();
  let accessToken: string;

  beforeAll(async () => {
    page = new AppPage();
    const requestResponse = await page.getAccessToken();
    accessToken = requestResponse.body.accessToken;
  });

  beforeEach(async () => {
    await page.navigateTo(accessToken, '', productTypePump);
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);
  });

  it('Test should check if the components are on the details page', async () => {
    const numberOfFilters = await page.getAllFilters().count();

    for (index = 0; index < numberOfFilters; index++) {
      const selectedFilter = page.getAllFilters().get(index);
      await browserWaitHelper.verifyElementVisibility(selectedFilter);
    }
    const listContainer = await page.getListContainer();
    await browserWaitHelper.verifyElementVisibility(listContainer);

    const detailsContainer = await page.getDetailsContainer();
    await browserWaitHelper.verifyElementVisibility(detailsContainer);

    const cancelButton = await page.getCancelButton();
    await browserWaitHelper.verifyElementVisibility(cancelButton);

    const okButton = await page.getOkButton();
    await browserWaitHelper.verifyElementVisibility(okButton);
  });

  it('Test should check if the list container contains elements', async () => {
    const numberOfListItems = page.getElementFromGridContainer().count();
    expect(numberOfListItems).toBeGreaterThan(0);
  });

  it('Test should check if it is added to the breadcrumb when navigate', async () => {
    const breadcrumbLastItemSelected = page.getBreadCrumbActive();
    await browserWaitHelper.verifyElementVisibility(breadcrumbLastItemSelected);
  });

  it('Test should check if tab working', async () => {
    index = await page.getTexteditorInputs().count();
    await browser.driver.sleep(sleepTime);
    const textEditorInputs = page.getTexteditorInputs().get(0);
    await browserWaitHelper.waitForElementToBeClickable(textEditorInputs);

    await textEditorInputs.click();
    await browser.driver.sleep(sleepTime);

    for (let i = 1; i < index; i++) {
      await page.sendKeyEvent(protractor.Key.TAB);
      await browser.driver.sleep(sleepTime);
      expect(await page.getTexteditorInputs().get(i).getAttribute(ariaExpanded)).toEqual('true');
    }
  });

 it('Test should check if reset button is disabled when nothing is selected', async () => {
 
    const resetFiltersButton = page.getResetFiltersButton();

    await browserWaitHelper.verifyElementVisibility(resetFiltersButton);

    expect(resetFiltersButton).toBeDefined();
    expect(resetFiltersButton.isEnabled()).toBe(false);
  });

  // fit('Test should check if reset filters is present', async () => {
 
  //   const resetFiltersButton = page.getResetFiltersButton();
  //   await browserWaitHelper.verifyElementVisibility(resetFiltersButton);
    
  // });

  it('Test should check if filters and dropdown for each of it are displayed', async () => {
   await page.getAllFilters().then( async (filters) => {

      for(index = 0; index < filters.length; index++) {
        const selectedFilter = page.getAllFilters().get(index);        
        await browserWaitHelper.waitForElementToBeClickable(selectedFilter);
  
        const filterDropdown = page.getDropDowns().get(index);
        await browserWaitHelper.verifyElementVisibility(filterDropdown);
  
        selectedFilter.click();
        await browser.driver.sleep(sleepTime);
  
        await browser
          .actions()
          .mouseMove(await page.getAllFilters().get(index), { x: -500, y: 500 })
          .click()
          .perform();
      }
    });
   
  });

  it('Test should check if an item from the list has grouped properties', async () => {
    const selectFirstItem = page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(selectFirstItem);

    await selectFirstItem.click();
    await browser.driver.sleep(sleepTime);

    const numberofGroupedProperties = page.getGroupedProperties().count();

    expect(numberofGroupedProperties).toBeGreaterThan(0);
  });

});
