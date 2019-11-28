/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser, protractor } from 'protractor';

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


  beforeAll(async () => {
    page = new AppPage();
  });

  beforeEach(async () => {
    await page.navigateTo();
    await browser.waitForAngular();
    await browser.driver.sleep(defaultTime);
  });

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
    await page.getTexteditorInputs().get(0).sendKeys(noResultStr);
    expect(await page.getTexteditorInputs().get(0).getAttribute(value)).toEqual(noResultStr);
    expect(await page.getDatagridNodata().getText()).toEqual(noValvesFound);
    for (let i = 1; i < index; i++) {
      await page.getTexteditorInputs().get(i).sendKeys(noResultStr);
      expect(await page.getTexteditorInputs().get(i).getAttribute(value)).toEqual(noResultStr);
      expect(await page.getEmptyMessages().get(i - 1).getText()).toEqual(noResults);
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

});
