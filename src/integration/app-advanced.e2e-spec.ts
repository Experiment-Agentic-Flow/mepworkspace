/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser } from 'protractor';

describe('Product Selector Advanced', async () => {
  let page: AppPage;
  let index = 0;
  const defaultTime = 1000;
  const ariaExpanded = 'aria-expanded';
  const noValvesFound = 'No valves found';
  const noResults = 'No results';
  const noResultStr = 'test';
  const value = 'value';
  const color = 'color';
  const unknown = 'Unknown';
  const type = 'Type';
  const manufacturer = 'Manufacturer';
  const specification = 'Specification';
  const articleNumber = 'Article number';
  const clickColor = 'rgba(0, 95, 158, 1)'; // dark blue
  const hoverColor = 'rgba(0, 154, 217, 1)'; // light blue
  const unknownLabelColor = 'rgba(191, 191, 198, 1)'; // gray
  const whiteColor = 'rgba(0, 0, 0, 0)';
  const backgroundColor = 'background-color';
  const noSelectText = 'Select a valve to preview';
  const valveProperties = [
    'Category', 'Manufacturer', 'Specification', 'Type', 'Diameter', 'Port-to-port length', 'Connection type', 'Control type', 'Article number',
    'GTIN', 'ETIM', 'Pressure stage', 'Temperature range', 'Maximum differential pressure at 20℃'
  ];
  const pumpProperties = [
    'Category', 'Manufacturer', 'Specification', 'Type', 'Incoming diameter', 'Outgoing diameter', 'Port-to-port length', 'Connection type',
    'Article number', 'GTIN', 'ETIM', 'Pressure stage', 'Nominal volume flow rate', 'Discharge head at nominal flow rate', 'Temperature range',
    'Maximum differential pressure at 20℃', 'Motor power'
  ];
  const pumpUrl = 'http://localhost:4200/?category=pump';

  const sleepTime = 500;
  const ariaChecked = 'aria-checked';

  beforeAll(async () => {
    page = new AppPage();
  });

  beforeEach(async () => {
    await page.navigateTo();
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);
  });

  // FILTERS
  it('Test01 should check if Categories switch is working', async () => {
    await page.getTexteditorInputs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    const firstItemText = await page.getSelectBoxSelectedValueCategories();
    await browser.driver.sleep(sleepTime);
    await page.getTexteditorInputs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(1).click();
    const secondItemText = await page.getSelectBoxSelectedValueCategories();
    expect(firstItemText).not.toEqual(secondItemText);
  });

  it('Test02 should check if Categories contains empty items', async () => {
    await page.getTexteditorInputs().get(1).click();
    await browser.driver.sleep(sleepTime);
    index = await page.getItems().count();
    for (let i = 0; i < index; i++) {
      expect(await page.getItems().get(i).getText()).not.toEqual(page.stringEmpty);
    }
  });

  // AVAILABLE AREA

  it('Test if Type label appears in the available area', async () => {
    expect(await page.getPropertiesFromTheFirstElement().get(1).getText()).toBe(type);
  });

  it('Test if Manufacturer label appears in the available area', async () => {
    expect(await page.getPropertiesFromTheFirstElement().get(3).getText()).toBe(manufacturer);
  });

  it('Test if Specification label appears in the available area', async () => {
    expect(await page.getPropertiesFromTheFirstElement().get(5).getText()).toBe(specification);
  });

  it('Test if Article number label appears in the available area', async () => {
    expect(await page.getPropertiesFromTheFirstElement().get(7).getText()).toBe(articleNumber);
  });

  it('Test if it turns light blue when mouse is over', async () => {
    const gridElement = page.getElementFromGridContainer().get(0);
    await browser.driver.sleep(defaultTime);
    browser.actions().mouseMove(gridElement).perform();
    await browser.driver.sleep(defaultTime);
    expect(await gridElement.getCssValue(backgroundColor)).toBe(hoverColor);
  });

  it('Test if it turns dark blue after we click on the element', async () => {
    const gridElement = page.getElementFromGridContainer().get(0);
    await browser.driver.sleep(defaultTime);
    await gridElement.click();
    await browser.driver.sleep(defaultTime);
    expect(await gridElement.getCssValue(backgroundColor)).toEqual(clickColor);
  });

  it('Test if it turns light blue when double clicked', async () => {
    const gridElement = page.getElementFromGridContainer().get(0);
    await browser.driver.sleep(defaultTime);
    await gridElement.click();
    await browser.driver.sleep(defaultTime);
    await gridElement.click();
    expect(await gridElement.getCssValue(backgroundColor)).toEqual(hoverColor);
  });

  it('Test if background color turns back to white after clicking on another element', async () => {
    const firstElement = page.getElementFromGridContainer().get(0);
    const secondElement = page.getElementFromGridContainer().get(1);
    await firstElement.click();
    await secondElement.click();
    expect(await firstElement.getCssValue(backgroundColor)).toEqual(whiteColor);
  });

  // DETAILS AREA

  it('Test if nothing shows in detail part when no valve is selected', async () => {
    await browser.driver.sleep(defaultTime);
    expect(await page.getNoSelectText()).toBe(noSelectText);
  });

  it('Test if deselect an element Select valve to preview message will apper in detail area', async () => {
    const gridElement = page.getElementFromGridContainer().get(0);
    await gridElement.click();
    await browser.driver.sleep(defaultTime);
    await gridElement.click();
    expect(await page.getNoSelectionText()).toBe(noSelectText);
  });

  it('Test if the correct properties show on the detail part after clicking on a valve', async () => {
    const gridElement = page.getElementFromGridContainer().get(0);
    gridElement.click();
    index = await page.getLabelsFromDetailArea().count();
    for (let i = 0; i < index; i++) {
      expect(await page.getLabelsFromDetailArea().get(i).getText()).toBe(valveProperties[i]);
    }
  });

  it('Test if correct properties show on detail part after clicking on a pump', async () => {
    await browser.driver.sleep(defaultTime);
    await browser.get(pumpUrl);
    await page.getElementFromGridContainer().get(0).click();
    index = await page.getLabelsFromDetailArea().count();
    for (let i = 0; i < index; i++) {
      expect(await page.getLabelsFromDetailArea().get(i).getText()).toBe(pumpProperties[i]);
    }
  });

  it('Test if image tab shows up in the detail area', async () => {
    expect(await page.getImageTab()).toBe('Image');
  });


  it('Test if Type from available area matches the one from the detail area', async () => {
    await page.getElementFromGridContainer().get(0).click();
    expect(await page.getPropertiesFromTheFirstElement().get(2).getText()). // Type
    toEqual(await page.getPropertyValuesFromDetailArea().get(3).getText());
  });

  it('Test if Manufacturer from available area matches the one from the detail area', async () => {
    await page.getElementFromGridContainer().get(0).click();
    expect(await page.getPropertiesFromTheFirstElement().get(4).getText()) // Manufacturer
    .toEqual(await page.getPropertyValuesFromDetailArea().get(1).getText());
  });

  it('Test if Specification from available area matches the one from the detail area', async () => {
    await page.getElementFromGridContainer().get(0).click();
    expect(await page.getPropertiesFromTheFirstElement().get(6).getText()) // Specification
    .toEqual(await page.getPropertyValuesFromDetailArea().get(2).getText());
  });

  it('Test if Article number from available area matches the one from the detail area', async () => {
    await page.getElementFromGridContainer().get(0).click();
    expect(await page.getPropertiesFromTheFirstElement().get(8).getText()) // Article number
    .toEqual(await page.getPropertyValuesFromDetailArea().get(8).getText());
  });

  it('Test of image shows up in the detail area', async () => {
    await page.getElementFromGridContainer().get(2).click();
    expect(await page.getImageFromDetailArea()).toBeTruthy();
  });

  it('Test if Unknown from detail area is light gray', async () => {
    await page.getElementFromGridContainer().get(1).click();
    index = await page.getPropertyValuesFromDetailArea().count();
    const valueArray = await page.getPropertyValuesFromDetailArea();
    for (let i = 0; i < index; i++) {
      if (await valueArray[i].getText() === unknown) {
        expect(await valueArray[i].getCssValue(color)).toBe(unknownLabelColor);
      }
    }
  });

  it('Test03 should check if Manufacturers checkbox has aria checked after click on it', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getManufacturersCheckboxs().get(0).getAttribute(ariaChecked)).toEqual('true');
  });

  it('Test04 should check if Manufacturers checkbox has not aria checked after click on it', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getManufacturersCheckboxs().get(0).getAttribute(ariaChecked)).toEqual('false');
  });

  it('Test05 should check that manufacturer is added in the input', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getManufacturersSelectBoxOptions().count()).toEqual(1);
  });

  it('Test06 should check that manufacturer is removed from the input', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getManufacturersSelectBoxOptions().count()).toEqual(0);
  });

  it('Test07 should check Manufacturers remove button per item appears', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getDxTagRemoveButoon().get(0).isDisplayed()).toBe(true);
  });

  it('Test08 should check Manufacturers remove button for item works', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await browser.driver.sleep(sleepTime);
    page.getDxTagRemoveButoon().get(0).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getManufacturersSelectBoxOptions().count()).toEqual(0);
  });

  it('Test09 should check Manufacturers multiple selection', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await page.getItems().get(1).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getSelectedItems().count()).toEqual(2);
  });

  it('Test10 should check Manufacturer focus on item', async () => {
    await page.getSelectBoxs().get(1).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    await page.getItems().get(1).click();
    await browser.driver.sleep(sleepTime);

    expect(await page.getItems().get(0).getAttribute('class')).not.toContain('dx-state-focused');
    await browser.driver.sleep(sleepTime);
    expect(await page.getItems().get(1).getAttribute('class')).toContain('dx-state-focused');

  });

  it('Test11 should check if Diameters filter has 3 headers', async () => {
    await page.getSelectBoxs().get(2).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getDiameterHeaders().count()).toBe(3);
  });

  it('Test12 should check if Diameters filter first header is Milimeter', async () => {
    await page.getSelectBoxs().get(2).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getDiameterHeaders().get(0).getText()).toEqual('Milimeter');
  });

  it('Test13 should check if Diameters filter second header is Inch', async () => {
    await page.getSelectBoxs().get(2).click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getDiameterHeaders().get(1).getText()).toEqual('Inch');
  });

  it('Test14 should check if Diameters filter third header is DN', async () => {
    await page.getSelectBoxs().get(1).click();
    await page.getItems().get(2).click();
    await page.getSelectBoxs().get(1).click();
    await page.getSelectBoxs().get(2).click();

    expect(await page.getDiameterHeaders().get(2).getText()).toEqual('DN');
  });

  it('Test15 should check Diameters switch', async () => {
    await page.getTexteditorInputs().get(3).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(0).click();
    const firstItemText = await page.getSelectBoxSelectedValueDiameters();
    await page.getTexteditorInputs().get(3).click();
    await browser.driver.sleep(sleepTime);
    await page.getItems().get(1).click();
    const secondItemText = await page.getSelectBoxSelectedValueDiameters();
    expect(firstItemText).not.toEqual(secondItemText);
  });
});
