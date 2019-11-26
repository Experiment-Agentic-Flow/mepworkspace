/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser, protractor } from 'protractor';
import { async } from 'q';

describe('Product Selector Advanced', async () => {
  let page: AppPage;
  let index = 0;
  const defaultTime = 1000;
  const ariaExpanded = 'aria-expanded';
  const noValvesFound = 'No valves found';
  const noResults = 'No results';
  const wrongString = 'testTestTest';
  const value = 'value';
  const borderRedClass = 'red-margins';
  const classAttribute = 'class';

  beforeAll(async () => {
    page = new AppPage();
  });

  beforeEach(async () => {
    await page.navigateTo();
    await browser.waitForAngular();
    await browser.driver.sleep(defaultTime);
  });

  // GENERAL
  it('Test if tab working', async () => {
    index = await page.getTexteditorInputs().count();
    await browser.driver.sleep(defaultTime);
    await page.getTexteditorInputs().get(0).click();
    await browser.driver.sleep(defaultTime);
    for (let i = 1; i < index; i++) {
      await page.sendKeyEvent(protractor.Key.TAB);
      await browser.driver.sleep(defaultTime);
      expect(await page.getTexteditorInputs().get(i).getAttribute(ariaExpanded)).toEqual('true');
    }
  });

  it('Test if search display No result if try to search non-existent item', async () => {
    index = await page.getTexteditorInputs().count();
    await browser.driver.sleep(defaultTime);
    await page.getTexteditorInputs().get(0).sendKeys(wrongString);
    await browser.driver.sleep(defaultTime);
    expect(await page.getTexteditorInputs().get(0).getAttribute(value)).toEqual(wrongString);
    expect(await page.getDatagridNodata().getText()).toEqual(noValvesFound);
    for (let i = 1; i < index; i++) {
      await page.getTexteditorInputs().get(i).click();
      await browser.driver.sleep(defaultTime);
      await page.getTexteditorInputs().get(i).sendKeys(wrongString);
      await browser.driver.sleep(defaultTime);
      expect(await page.getTexteditorInputs().get(i).getAttribute(value)).toEqual(wrongString);
      await browser.driver.sleep(defaultTime);
    }
  });

  it('Test if select box has red border if we type wrong string', async () => {
    index = await page.getSelectBoxs().count();
    for (let i = 0; i < index; i++) {
      await page.getSelectBoxInput(i).click();
      await page.getSelectBoxInput(i).sendKeys(wrongString);
      await browser.driver.sleep(defaultTime);
      expect(await page.getSelectBoxs().get(i).getAttribute(classAttribute)).toContain(borderRedClass);
      await browser.driver.sleep(defaultTime);
    }
  });

  it("Should check if Search filter is working", async () => {
    await page.getTexteditorInputs().get(0).click();
    await page.getTexteditorInputs().get(0).sendKeys('Butterfly valve');
    await browser.driver.sleep(defaultTime);

    expect(await page.getResetButtons().get(0).isDisplayed()).toBe(true);

    await page.getResetButtons().get(0).click();
    await browser.driver.sleep(defaultTime);
    expect(await page.getResetButtons().get(0).isDisplayed()).toBe(false);

    expect(await page.getTexteditorInputs().get(0).isDisplayed()).toEqual(true);
    expect(await page.getSearchIcons().get(0).isDisplayed()).toBe(true);
  });

  it('Dropdowneditor icon appears', async () => {
    index = await page.getDropdowneditorIcons().count();
    for (let i = 0; i < index; i++) {
      expect(await page.getDropdowneditorIcons().get(i).isDisplayed()).toEqual(true);
    }
  });

  // CATEGORIES FILTER
  it('Test Categories switch', async () => {
    await page.getTexteditorInputs().get(1).click();
    await browser.driver.sleep(defaultTime);
    await page.getItems().get(0).click();
    const firstItemText = page.getItems().get(0).getText();
    await page.getTexteditorInputs().get(1).click();
    await browser.driver.sleep(defaultTime);
    await page.getItems().get(1).click();
    const secondItemText = page.getItems().get(1).getText();
    expect(firstItemText).not.toEqual(secondItemText);
  });

  it('Test Categories for empty items', async () => {
    await page.getTexteditorInputs().get(1).click();
    await browser.driver.sleep(defaultTime);
    index = await page.getItems().count();
    for (let i = 0; i < index; i++) {
      expect(await page.getItems().get(i).getText()).not.toEqual("");
    }
  });

  it("Should check if Categories filter is working when we select from list", async () => {
    expect(await page.getTexteditorInputs().get(1).isDisplayed()).toEqual(true);

    await page.getTexteditorInputs().get(1).click();
    await browser.driver.sleep(defaultTime);
    await page.getItems().get(0).click();
    expect(await page.getResetButtons().get(1).isDisplayed()).toBe(true);

    await page.getResetButtons().get(1).click();
    await browser.driver.sleep(defaultTime);
    expect(await page.getResetButtons().get(1).isDisplayed()).toBe(false);
  });

  it("Should check if Categories filter is working when we type", async () => {
    expect(await page.getTexteditorInputs().get(1).isDisplayed()).toEqual(true);

    await page.getTexteditorInputs().get(1).click();
    await page.getTexteditorInputs().get(1).sendKeys('Butterfly valve');
    await browser.driver.sleep(defaultTime);

    expect(await page.getResetButtons().get(1).isDisplayed()).toBe(true);

    await page.getResetButtons().get(1).click();
    await browser.driver.sleep(defaultTime);
    expect(await page.getResetButtons().get(1).isDisplayed()).toBe(false);

    expect(await page.getTexteditorInputs().get(1).getText()).toBe("");
  });

  // // MANUFACTURERS FILTER
  it('Test Manufacturers select and deselect checkbox', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(defaultTime);

    await page.getItems().get(0).click();
    await browser.driver.sleep(defaultTime);
    expect(await page.getManufacturersCheckboxs().get(0).getAttribute('aria-checked')).toEqual("true");

    await page.getItems().get(0).click();
    await browser.driver.sleep(defaultTime);
    expect(await page.getManufacturersCheckboxs().get(0).getAttribute('aria-checked')).toEqual("false");
  });

  it('Test that manufacturer is added in the input/removed from the input', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(defaultTime);

    await page.getItems().get(0).click();
    await browser.driver.sleep(defaultTime);
    //expect(await page.getDxTag().count()).toEqual(1);
    expect(await page.getManufacturersSelectBoxOptions().count()).toEqual(1);

    await page.getItems().get(0).click();
    await browser.driver.sleep(defaultTime);
    //expect(await page.getDxTag().count()).toEqual(0);
    expect(await page.getManufacturersSelectBoxOptions().count()).toEqual(0);
  });

  it('Test Manufacturers remove button per item', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(defaultTime);

    await page.getItems().get(0).click();
    await browser.driver.sleep(defaultTime);

    expect(await page.getDxTagRemoveButoon().count()).toEqual(1);
    expect(await page.getDxTagRemoveButoon().get(0).isDisplayed()).toBe(true);

    page.getDxTagRemoveButoon().get(0).click();
    await browser.driver.sleep(defaultTime);
    expect(await page.getDxTag().count()).toEqual(0);
    expect(await page.getManufacturersSelectBoxOptions().count()).toEqual(0);
    expect(await page.getManufacturersCheckboxs().get(0).getAttribute('aria-checked')).toEqual("false");
  });

  it('Test Manufacturers deselect all selected items', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(defaultTime);
    await page.getItems().get(0).click();
    await page.getItems().get(1).click();
    await browser.driver.sleep(defaultTime);
    expect(await page.getResetButtons().get(2).isDisplayed()).toBe(true);
    expect(await page.getDxTag().count()).toEqual(2);
    expect(await page.getManufacturersSelectBoxOptions().count()).toEqual(2);
    expect(await page.getManufacturersCheckboxs().get(0).getAttribute('aria-checked')).toEqual("true");
    expect(await page.getManufacturersCheckboxs().get(1).getAttribute('aria-checked')).toEqual("true");

    await browser.driver.sleep(defaultTime);
    await page.getResetButtons().get(2).click();
    await browser.driver.sleep(defaultTime);
    expect(await page.getResetButtons().get(2).isDisplayed()).toBe(false);
    expect(await page.getDxTag().count()).toEqual(0);
    expect(await page.getManufacturersSelectBoxOptions().count()).toEqual(0);
    expect(await page.getManufacturersCheckboxs().get(0).getAttribute('aria-checked')).toEqual("false");
    expect(await page.getManufacturersCheckboxs().get(1).getAttribute('aria-checked')).toEqual("false");
  });

  it('Test Manufacturer focus on item', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(defaultTime);
    await page.getItems().get(0).click();
    await page.getItems().get(1).click();
    await browser.driver.sleep(defaultTime);

    expect(await page.getItems().get(0).getAttribute('class')).toContain('dx-list-item-selected');
    await browser.driver.sleep(defaultTime);
    expect(await page.getItems().get(0).getAttribute('class')).not.toContain('dx-state-focused');
    await browser.driver.sleep(defaultTime);
    expect(await page.getItems().get(1).getAttribute('class')).toContain('dx-list-item-selected');
    await browser.driver.sleep(defaultTime);
    expect(await page.getItems().get(1).getAttribute('class')).toContain('dx-state-focused');
  });

  // // DIAMETERS FILTER 
  it('Test Diameters filter has 3 headers', async () => {
    await page.getSelectBoxs().get(2).click();
    await browser.driver.sleep(defaultTime);
    expect(await page.getDiameterHeaders().count()).toBe(3);
  });

  it('Test Diameters filter headers order', async () => {
    await page.getSelectBoxs().get(2).click();
    await browser.driver.sleep(defaultTime);
    expect(await page.getDiameterHeaders().get(0).getText()).toEqual('Milimeters');
    expect(await page.getDiameterHeaders().get(1).getText()).toEqual('Inches');
    browser.executeScript('window.scrollTo(0,0);').then(async function () {
      await browser.driver.sleep(defaultTime);
      expect(await page.getDiameterHeaders().get(2).getText()).toEqual('DN');
    })
  });

  it('Test Diameters switch', async () => {
    await page.getTexteditorInputs().get(3).click();
    await browser.driver.sleep(defaultTime);
    await page.getItems().get(0).click();
    const firstItemText = page.getItems().get(0).getText();
    await page.getTexteditorInputs().get(3).click();
    await browser.driver.sleep(defaultTime);
    await page.getItems().get(1).click();
    const secondItemText = page.getItems().get(1).getText();
    expect(firstItemText).not.toEqual(secondItemText);
  });

  // fit('Test Diameters for empty items', async () => {
  //   await page.getTexteditorInputs().get(3).click();
  //   await browser.driver.sleep(defaultTime);
  //   index = await page.getItems().count();
  //   await browser.driver.sleep(defaultTime);
  //   console.log(index);
  //   for (let i = 0; i < index; i++) {
  //     expect(await page.getItems().get(i).getText()).not.toEqual("");
  //     await browser.driver.sleep(defaultTime);
  //   }
  // });

  // // it("Should check if Diameters filter is working when we select from list", async () => {
  // //   expect(await page.getTexteditorInputs().get(3).isDisplayed()).toEqual(true);

  // //   await page.getTexteditorInputs().get(3).click();
  // //   await browser.driver.sleep(defaultTime);
  // //   await page.getItems().get(0).click();
  // //   expect(await page.getResetButtons().get(3).isDisplayed()).toBe(true);

  // //   await page.getResetButtons().get(3).click();
  // //   await browser.driver.sleep(defaultTime);
  // //   expect(await page.getResetButtons().get(3).isDisplayed()).toBe(false);
  // // });

  // // it("Should check if Diameters filter is working when we type", async () => {
  // //   expect(await page.getTexteditorInputs().get(3).isDisplayed()).toEqual(true);

  // //   await page.getTexteditorInputs().get(3).click();
  // //   await page.getTexteditorInputs().get(3).sendKeys('15 mm');
  // //   await browser.driver.sleep(defaultTime);

  // //   expect(await page.getResetButtons().get(3).isDisplayed()).toBe(true);

  // //   await page.getResetButtons().get(3).click();
  // //   await browser.driver.sleep(defaultTime);
  // //   expect(await page.getResetButtons().get(3).isDisplayed()).toBe(false);

  // //   expect(await page.getTexteditorInputs().get(3).getText()).toBe("");
  // // });



});
