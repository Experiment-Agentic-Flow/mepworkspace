/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, protractor } from 'protractor';
import { AppPage } from '../support/app.po';

describe('Product Selector', () => {
  let page: AppPage;
  let index = 0;
  const noValvesFound = 'No valves found';
  const localhost = 'http://localhost:4200/';
  const sleepTime = 500;
  const dataPlaceholder = 'data-dx_placeholder';
  const ariaLabel = 'aria-label';
  const wrongString = 'testTestTest';
  const borderRedClass = 'red-margins';
  const classAttribute = 'class';
  const ariaExpanded = 'aria-expanded';

  beforeAll(() => {
    page = new AppPage();
  });

  beforeEach(async () => {
    await page.navigateTo();
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);
    await browser.get(browser.baseUrl);
  });

  it('Test01 should check if page is running', () => {
    expect(browser.baseUrl).toEqual(localhost);
  });

  it('Test02 should check if image container is displayed', async () => {
    expect(await page.getNoSelectionContainer().isDisplayed()).toBe(true);
  });

  it('Test03 should check if search icon is displayed for "Search valves"', async () => {
    expect(await page.getSearchIcons().get(0).isDisplayed()).toBe(true);
  });

  it('Test04 should check if "Search valves" label is displayed', async () => {
    expect(await page.getFiltersLabel(0).isDisplayed()).toBe(true);
  });

  it('Test05 should check if "Categories" label is displayed', async () => {
    expect(await page.getFiltersLabel(1).isDisplayed()).toBe(true);
  });

  it('Test06 should check if "Manufacturers" label is displayed', async () => {
    expect(await page.getFiltersLabel(2).isDisplayed()).toBe(true);
  });

  it('Test07 should check if "Diameters" label is displayed', async () => {
    expect(await page.getFiltersLabel(3).isDisplayed()).toBe(true);
  });

  it('Test08 should check if "Available valves" label is displayed', async () => {
    expect(await page.getFiltersLabel(4).isDisplayed()).toBe(true);
  });

  it('Test09 should check if "Selected valve" label is displayed', async () => {
    expect(await page.getSelectedLabel().isDisplayed()).toBe(true);
  });

  it('Test10 should check if "Search valves" input is displayed', async () => {
    expect(await page.getTexteditorInputs().get(0).isDisplayed()).toBe(true);
  });

  it('Test11 should check if "Categories" dropdown is displayed', async () => {
    expect(await page.getDropDowns().get(0).isDisplayed()).toBe(true);
  });

  it('Test12 should check if "Manufacturers" dropdown is displayed', async () => {
    expect(await page.getDropDowns().get(1).isDisplayed()).toBe(true);
  });

  it('Test13 should check if "Diameters" dropdown is displayed', async () => {
    expect(await page.getDropDowns().get(2).isDisplayed()).toBe(true);
  });

  it('Test14 should check if "Available valves" grid is displayed', async () => {
    expect(await page.getGridContainer().isDisplayed()).toBe(true);
  });

  it('Test15 should check if translate for "Search valves" label is correct', async () => {
    expect(await page.getFiltersLabel(0).getText()).toBe('Search valves');
  });

  it('Test16 should check if translate for "Categories" label is correct', async () => {
    expect(await page.getFiltersLabel(1).getText()).toBe('Categories');
  });

  it('Test17 should check if translate for "Manufacturers" label is correct', async () => {
    expect(await page.getFiltersLabel(2).getText()).toBe('Manufacturers');
  });

  it('Test18 should check if translate for "Diameters" label is correct', async () => {
    expect(await page.getFiltersLabel(3).getText()).toBe('Diameters');
  });

  it('Test19 should check if translate for "Available valves" label is correct', async () => {
    expect(await page.getFiltersLabel(4).getText()).toBe('Available valves');
  });

  it('Test20 should check if translate for "Selected valve" label is correct', async () => {
    expect(await page.getSelectedLabelText()).toEqual('Selected valve');
  });

  it('Test21 should check if translate for "Search valves" placeholder is correct', async () => {
    expect(await page.getPlaceholderText(0)).toEqual('Search');
  });

  it('Test22 should check if translate for "Categories" placeholder is correct', async () => {
    expect(await page.getPlaceholderText(1)).toEqual('Search/select');
  });

  it('Test23 should check if translate for "Manufacturers" placeholder is correct', async () => {
    expect(await page.getPlaceholderText(2)).toEqual('Search/select');
  });

  it('Test24 should check if translate for "Diameters" placeholder is correct', async () => {
    expect(await page.getPlaceholderText(3)).toEqual('Search/select');
  });

  it('Test25 should check if OkButton is displayed', async () => {
    expect(await page.getOkButton().isDisplayed()).toBe(true);
  });

  it('Test26 should check if translate for OkButton is correct', async () => {
    expect(await page.getOkButton().getAttribute(ariaLabel)).toEqual('Place');
  });

  it('Test27 should check if Cancel is displayed', async () => {
    expect(await page.getCancelButton().isDisplayed()).toBe(true);
  });

  it('Test28 should check if translate for Cancel is correct', async () => {
    expect(await page.getCancelButton().getAttribute(ariaLabel)).toEqual('Cancel');
  });

  it('Test29 should check if tab title is displayed', async () => {
    expect(await page.getTabTitle().isDisplayed()).toBe(true);
  });

  it('Test30 should check if translate for tab title is correct', async () => {
    expect(await page.getTabTitleText()).toEqual('Image');
  });

  it('Test31 should check if detail container is displayed', async () => {
    expect(await page.getNoSelectionContainer().isDisplayed()).toBe(true);
  });

  it('Test32 should check if translate for detail container is correct', async () => {
    expect(await page.getNoSelectText()).toEqual('Select a valve to preview');
  });


  it('Test33 should check if dropdowneditor icon appears', async () => {
    index = await page.getDropdowneditorIcons().count();
    for (let i = 0; i < index; i++) {
      expect(await page.getDropdowneditorIcons().get(i).isDisplayed()).toEqual(true);
    }
  });

  it('Test34 should check if reset icon appears when type', async () => {
    index = await page.getResetButtons().count();
    for (let i = 0; i < index; i++) {
      await page.getTexteditorInputs().get(i).sendKeys(wrongString);
      expect(await page.getResetButtons().get(i).isDisplayed()).toBe(true);
    }
  });

  it('Test35 should check if reset button works', async () => {
    index = await page.getResetButtons().count();
    for (let i = 0; i < index; i++) {
      await page.getTexteditorInputs().get(i).sendKeys(wrongString);
      await browser.driver.sleep(sleepTime);
      await page.getResetButtons().get(i).click();
      await browser.driver.sleep(sleepTime);
      expect(await page.getTexteditorInputs().get(i).getText()).toEqual("");
      await page.getTexteditorInputs().get(i).click();
    }
  });

  it('Test36 should check if reset icon disappears after click on it', async () => {
    index = await page.getResetButtons().count();
    for (let i = 0; i < index; i++) {
      await page.getTexteditorInputs().get(i).sendKeys(wrongString);
      await browser.driver.sleep(sleepTime);
      await page.getResetButtons().get(i).click();
      await browser.driver.sleep(sleepTime);
      expect(await page.getResetButtons().get(i).isDisplayed()).toBe(false);
      await page.getTexteditorInputs().get(i).click();
    }
  });

  it('Test37 should check if placeholder is "No valves found" if try to search non-existent item', async () => {
    index = await page.getTexteditorInputs().count();
    await browser.driver.sleep(sleepTime);
    await page.getTexteditorInputs().get(0).sendKeys(wrongString);
    await browser.driver.sleep(sleepTime);
    expect(await page.getDatagridNodata().getText()).toEqual(noValvesFound);
  });

  it('Test38 should check if dropdowns placeholder is No result if try to search non-existent item', async () => {
    index = await page.getSelectBoxs().count();
    for (let i = 0; i < index; i++) {
      await page.getSelectBoxInput(i).click();
      await page.getSelectBoxInput(i).sendKeys(wrongString);
      await browser.driver.sleep(sleepTime);
      expect(await page.getEmptyMessages().get(i).isDisplayed()).toBe(true);
    }
  });

  it('Test39 should check if select box has red border if try to search non-existent item', async () => {
    index = await page.getSelectBoxs().count();
    for (let i = 0; i < index; i++) {
      await page.getSelectBoxInput(i).click();
      await page.getSelectBoxInput(i).sendKeys(wrongString);
      await browser.driver.sleep(sleepTime);
      expect(await page.getSelectBoxs().get(i).getAttribute(classAttribute)).toContain(borderRedClass);
    }
  });

  it('Test40 should check if tab working', async () => {
    index = await page.getTexteditorInputs().count();
    await browser.driver.sleep(sleepTime);
    await page.getTexteditorInputs().get(0).click();
    await browser.driver.sleep(sleepTime);
    for (let i = 1; i < index; i++) {
      await page.sendKeyEvent(protractor.Key.TAB);
      await browser.driver.sleep(sleepTime);
      expect(await page.getTexteditorInputs().get(i).getAttribute(ariaExpanded)).toEqual('true');
    }
  });
});
