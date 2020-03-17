/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { browser, by, protractor, element } from 'protractor';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';

const sleepTime = 500;
const numberOfRepeats = 5;
const noContentDropdownSize = 36;
const unknown = 'Unknown';
const wrongSearchValue = 'qwetrdfgre123';
const type = 'Type';
const manufacturer = 'Manufacturer';
const specification = 'Specification';
const articleNumber = 'Article number';
const backgroundColor = 'background-color';
const color = 'color';
const classAttribute = 'class';
const redMarginsClass = 'red-margins';
const clickColor = 'rgba(0, 95, 158, 1)'; // dark blue
const hoverColor = 'rgba(0, 154, 217, 1)'; // light blue
const unknownLabelColor = 'rgba(191, 191, 198, 1)'; // gray
const whiteColor = 'rgba(0, 0, 0, 0)';
const labelText = 'label-text';
const browserWaitHelper = new BrowserWaitHelper();

describe('Product Selector Advanced - valve category', async () => {
  let page: AppPage;

  const noSelectTextForValve = 'Select a valve to preview';
  const ariaChecked = 'aria-checked';
  const valveProperties = [
    'Category',
    'Manufacturer',
    'Specification',
    'Type',
    'Diameter',
    'Port-to-port length',
    'Connection type',
    'Control type',
    'Article number',
    'GTIN',
    'ETIM',
    'Pressure stage',
    'Temperature range',
    'Maximum differential pressure at 20°C'
  ];

  beforeAll(async () => {
    page = new AppPage();
    await browser.driver
      .manage()
      .window()
      .maximize();
  });

  beforeEach(async () => {
    await page.navigateTo();
    await browser.waitForAngular();
  });

  // FILTERS
  it('Test should check if Categories switch is working', async () => {
    await page.clickInput(1);
    await browser.driver.sleep(sleepTime);
    await page.clickListItem(0);
    const firstItemText = await page.getSelectBoxSelectedValueCategories();
    await browser.driver.sleep(sleepTime);
    await page.clickInput(1);
    await browser.driver.sleep(sleepTime);
    await page.clickListItem(1);
    const secondItemText = await page.getSelectBoxSelectedValueCategories();
    expect(firstItemText).not.toEqual(secondItemText);
  });

  it('Test should check if Categories contains empty items', async () => {
    const textEditorInputSecond = await page.getTexteditorInputs().get(1);
    await browserWaitHelper.waitForElementToBeClickable(textEditorInputSecond);

    await textEditorInputSecond.click();
    await browser.driver.sleep(sleepTime);
    const index = await page.getItems().count();
    for (let i = 0; i < index; i++) {
      expect(
        await page
          .getItems()
          .get(i)
          .getText()
      ).not.toEqual(page.stringEmpty);
    }
  });

  it('Test should check if Manufacturers checkbox has aria checked after click on it', async () => {
    const selectedSecondBox = await page.getSelectBoxes().get(1);
    await browserWaitHelper.waitForElementToBeClickable(selectedSecondBox);

    await selectedSecondBox.click();
    await browser.driver.sleep(sleepTime);

    const firstItem = await page.getItems().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstItem);

    await firstItem.click();
    await browser.driver.sleep(sleepTime);
    expect(
      await page
        .getManufacturersCheckboxes()
        .get(0)
        .getAttribute(ariaChecked)
    ).toEqual('true');
  });

  it('Test should check if Manufacturers checkbox has not aria checked after click on it', async () => {
    const selectedSecondBox = await page.getSelectBoxes().get(1);
    await browserWaitHelper.waitForElementToBeClickable(selectedSecondBox);

    await selectedSecondBox.click();
    await browser.driver.sleep(sleepTime);

    const firstItem = await page.getItems().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstItem);

    await firstItem.click();
    await browser.driver.sleep(sleepTime);
    await browserWaitHelper.waitForElementToBeClickable(firstItem);

    await firstItem.click();
    await browser.driver.sleep(sleepTime);
    expect(
      await page
        .getManufacturersCheckboxes()
        .get(0)
        .getAttribute(ariaChecked)
    ).toEqual('false');
  });

  it('Test should check that manufacturer is added in the input', async () => {
    const selectedSecondBox = await page.getSelectBoxes().get(1);
    await browserWaitHelper.waitForElementToBeClickable(selectedSecondBox);

    await selectedSecondBox.click();
    await browser.driver.sleep(sleepTime);
    await page.clickListItem(0);
    await browser.driver.sleep(sleepTime);
    expect(await page.getManufacturersSelectBoxOptions().count()).toEqual(1);
  });

  it('Test should check that manufacturer is removed from the input', async () => {
    const selectedSecondBox = await page.getSelectBoxes().get(1);
    await browserWaitHelper.waitForElementToBeClickable(selectedSecondBox);

    await selectedSecondBox.click();
    await browser.driver.sleep(sleepTime);
    await page.clickListItem(0);
    await browser.driver.sleep(sleepTime);
    await page.clickListItem(0);
    await browser.driver.sleep(sleepTime);
    expect(await page.getManufacturersSelectBoxOptions().count()).toEqual(0);
  });

  it('Test should check Manufacturers remove button per item appears', async () => {
    const selectedSecondBox = await page.getSelectBoxes().get(1);
    await browserWaitHelper.waitForElementToBeClickable(selectedSecondBox);

    await selectedSecondBox.click();
    await browser.driver.sleep(sleepTime);

    const dxTagRemoveButoon = await page.getDxTagRemoveButoon().get(0);
    await browserWaitHelper.verifyElementVisibility(dxTagRemoveButoon);
  });

  it('Test should check Manufacturers remove button for item works', async () => {
    const selectedSecondBox = await page.getSelectBoxes().get(1);
    await browserWaitHelper.waitForElementToBeClickable(selectedSecondBox);

    await selectedSecondBox.click();
    await browser.driver.sleep(sleepTime);
    await page.clickListItem(0);
    await browser.driver.sleep(sleepTime);
    
    const dxTagRemoveButoon = await page.getDxTagRemoveButoon().get(0);
    await browserWaitHelper.waitForElementToBeClickable(dxTagRemoveButoon);

    await dxTagRemoveButoon.click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getManufacturersSelectBoxOptions().count()).toEqual(0);

    // await page
    //   .getSelectBoxes()
    //   .get(1)
    //   .click();
    // await browser.driver.sleep(sleepTime);
    // await page.clickListItem(0);
    // await browser.driver.sleep(sleepTime);
    // page
    //   .getDxTagRemoveButoon()
    //   .get(0)
    //   .click();
    // await browser.driver.sleep(sleepTime);
    // expect(await page.getManufacturersSelectBoxOptions().count()).toEqual(0);
  });

  it('Test should check Manufacturers multiple selection', async () => {
    const selectedSecondBox = await page.getSelectBoxes().get(1);
    await browserWaitHelper.waitForElementToBeClickable(selectedSecondBox);

    await selectedSecondBox.click();
    await browser.driver.sleep(sleepTime);
    await page.clickListItem(0);
    await page.clickListItem(1);
    await browser.driver.sleep(sleepTime);
    expect(await page.getSelectedItems().count()).toEqual(2);
  });

  it('Test should check Manufacturer focus on item', async () => {
    const selectedSecondBox = await page.getSelectBoxes().get(1);
    await browserWaitHelper.waitForElementToBeClickable(selectedSecondBox);

    await selectedSecondBox.click();
    await browser.driver.sleep(sleepTime);
    await page.clickListItem(0);
    await page.clickListItem(1);
    await browser.driver.sleep(sleepTime);

    expect(
      await page
        .getItems()
        .get(0)
        .getAttribute('class')
    ).not.toContain('dx-state-focused');
    await browser.driver.sleep(sleepTime);
    expect(
      await page
        .getItems()
        .get(1)
        .getAttribute('class')
    ).toContain('dx-state-focused');
  });

  it('Test should check if Diameters filter has 3 headers', async () => {
    const selectedThirdBox = await page.getSelectBoxes().get(2);
    await browserWaitHelper.waitForElementToBeClickable(selectedThirdBox);

    await selectedThirdBox.click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getDiameterHeaders().count()).toBe(3);
  });

  it('Test should check if Diameters filter first header is Milimeter', async () => {
    const selectedThirdBox = await page.getSelectBoxes().get(2);
    await browserWaitHelper.waitForElementToBeClickable(selectedThirdBox);

    await selectedThirdBox.click();
    await browser.driver.sleep(sleepTime);

    const diameterHeaders = await page.getDiameterHeaders().get(0);
    await browserWaitHelper.verifyElementTextPresence(diameterHeaders, 'Milimeter');
  });

  it('Test should check if Diameters filter second header is Inch', async () => {
    const selectedThirdBox = await page.getSelectBoxes().get(2);
    await browserWaitHelper.waitForElementToBeClickable(selectedThirdBox);

    await selectedThirdBox.click();
    await browser.driver.sleep(sleepTime);
    
    const diameterHeaders = await page.getDiameterHeaders().get(1);
    await browserWaitHelper.verifyElementTextPresence(diameterHeaders, 'Inch');

    // await page
    //   .getSelectBoxes()
    //   .get(2)
    //   .click();
    // await browser.driver.sleep(sleepTime);
    // expect(
    //   await page
    //     .getDiameterHeaders()
    //     .get(1)
    //     .getText()
    // ).toEqual('Inch');
  });

  it('Test should check if Diameters filter third header is DN', async () => {
    const selectedSecondBox = await page.getSelectBoxes().get(1);
    await browserWaitHelper.waitForElementToBeClickable(selectedSecondBox);

    await selectedSecondBox.click();
    await browser.driver.sleep(sleepTime);
    await page.clickListItem(2);
    await browserWaitHelper.waitForElementToBeClickable(selectedSecondBox);

    await selectedSecondBox.click();
    await browser.driver.sleep(sleepTime);

    const selectedThirdBox = await page.getSelectBoxes().get(2);
    await browserWaitHelper.waitForElementToBeClickable(selectedThirdBox);

    await selectedThirdBox.click();
    await browser.driver.sleep(sleepTime);
    // scroll to DN
    await browser
      .actions()
      .mouseMove(page.getDiameterHeaders().get(2))
      .perform();
    const diameterHeaders = await page.getDiameterHeaders().get(2);
    await browserWaitHelper.verifyElementTextPresence(diameterHeaders, 'DN');
  });

  it('Test should check Diameters switch', async () => {
    await page.clickInput(3);
    await browser.driver.sleep(sleepTime);
    await page.clickListItem(0);
    const firstItemText = await page.getSelectBoxSelectedValueDiameters();
    await page.clickInput(3);
    await browser.driver.sleep(sleepTime);
    await page.clickListItem(1);
    const secondItemText = await page.getSelectBoxSelectedValueDiameters();
    expect(firstItemText).not.toEqual(secondItemText);
  });

  it('Test should check Category dropdown with no content resets when closed', async () => {
    for (let i = 0; i < numberOfRepeats; ++i) {
      await page.clickInput(1);
      await browser.driver.sleep(sleepTime);
      await page.sendKeyEvent(wrongSearchValue);

      expect(
        await page.getCurrentDropdown().getAttribute(classAttribute)
      ).toContain(redMarginsClass);
      expect((await page.getCurrentDropdownContent().getSize()).height).toEqual(
        noContentDropdownSize
      );

      // close
      await page.clickInput(1);
      await browser.driver.sleep(sleepTime);

      // open
      await page.clickInput(1);
      await browser.driver.sleep(sleepTime);

      expect(
        await page.getCurrentDropdown().getAttribute(classAttribute)
      ).not.toContain(redMarginsClass);
    }
  });

  it('Test should check Category dropdown closes on repeated clicks', async () => {
    for (let i = 0; i < numberOfRepeats; ++i) {
      await page.clickInput(1);
      await browser.driver.sleep(sleepTime);
      await page.clickListItem(0);
      await browser.driver.sleep(sleepTime);

      expect(await page.getCurrentDropdown().isDisplayed()).toEqual(false);

      await page.clickInput(1);
      await browser.driver.sleep(sleepTime);
      await page.clickListItem(1);
      await browser.driver.sleep(sleepTime);

      expect(await page.getCurrentDropdown().isDisplayed()).toEqual(false);
    }
  });

  it('Test should check Manufacturers dropdown with no content resets when closed', async () => {
    for (let i = 0; i < numberOfRepeats; ++i) {
      const textEditorInputThird = await page.getTexteditorInputs().get(2);
      await browserWaitHelper.waitForElementToBeClickable(textEditorInputThird);

      await textEditorInputThird.click();
      await browser.driver.sleep(sleepTime);
      await page.sendKeyEvent(wrongSearchValue);

      expect(
        await page.getCurrentDropdown().getAttribute(classAttribute)
      ).toContain(redMarginsClass);
      expect((await page.getCurrentDropdownContent().getSize()).height).toEqual(
        noContentDropdownSize
      );

      // close
      await browserWaitHelper.waitForElementToBeClickable(textEditorInputThird);

      await textEditorInputThird.click();
      await browser.driver.sleep(sleepTime);

      // open and check
      await browserWaitHelper.waitForElementToBeClickable(textEditorInputThird);

      await textEditorInputThird.click();
      await browser.driver.sleep(sleepTime);

      expect(
        await page.getCurrentDropdown().getAttribute(classAttribute)
      ).not.toContain(redMarginsClass);
    }
  });

  it('Test should check Diameters dropdown with no content resets when closed', async () => {
    for (let i = 0; i < numberOfRepeats; ++i) {
      await page.clickInput(3);
      await browser.driver.sleep(sleepTime);
      await page.sendKeyEvent(wrongSearchValue);

      expect(
        await page.getCurrentDropdown().getAttribute(classAttribute)
      ).toContain(redMarginsClass);
      expect((await page.getCurrentDropdownContent().getSize()).height).toEqual(
        noContentDropdownSize
      );

      await page.clickInput(3);
      await browser.driver.sleep(sleepTime);
      await page.clickInput(3);
      await browser.driver.sleep(sleepTime);

      expect(
        await page.getCurrentDropdown().getAttribute(classAttribute)
      ).not.toContain(redMarginsClass);
    }
  });

  it('Test should check Diameters dropdown closes on repeated clicks', async () => {
    for (let i = 0; i < numberOfRepeats; ++i) {
      await page.clickInput(3);
      await browser.driver.sleep(sleepTime);
      await page.clickListItem(0);
      await browser.driver.sleep(sleepTime);

      expect(await page.getCurrentDropdown().isDisplayed()).toEqual(false);

      await page.clickInput(3);
      await browser.driver.sleep(sleepTime);
      await page.clickListItem(1);
      await browser.driver.sleep(sleepTime);
      expect(await page.getCurrentDropdown().isDisplayed()).toEqual(false);
    }
  });

  it('Test if red border does not appear if you search part of an existing category', async () => {
    const categoryFilter = page.getCategoryFilter();
    await browserWaitHelper.verifyElementPresence(categoryFilter);
    await page.sendKeyEvent('a');
    expect(
      await page.getCategoryFilter().getAttribute(classAttribute)
    ).not.toContain(redMarginsClass);
  });

  it('Test if red border does not appear if you search part of an existing manufacturer', async () => {
    const manufacturerFilter = page.getManufacturersFilter();
    await browserWaitHelper.verifyElementPresence(manufacturerFilter);
    await page.sendKeyEvent('a');
    expect(
      await page.getManufacturersFilter().getAttribute(classAttribute)
    ).not.toContain(redMarginsClass);
  });

  it('Test if red border does not appear if you search part of an existing diameter', async () => {
    const diameterFilter = page.getDiametersFilter();
    await browserWaitHelper.verifyElementPresence(diameterFilter);
    await page.sendKeyEvent('mm');
    expect(
      await page.getDiametersFilter().getAttribute(classAttribute)
    ).not.toContain(redMarginsClass);
  });

  // AVAILABLE AREA

  it('Test if Type label appears in the available area', async () => {
    const secondPropertieFromGridContainer = await page.getPropertiesFromGridContainer().get(1);
    await browserWaitHelper.verifyElementTextPresence(secondPropertieFromGridContainer, type);
  });

  it('Test if Manufacturer label appears in the available area', async () => {
    const fourthPropertieFromGridContainer = await page.getPropertiesFromGridContainer().get(3);
    await browserWaitHelper.verifyElementTextPresence(fourthPropertieFromGridContainer, manufacturer);
  });

  it('Test if Specification label appears in the available area', async () => {
    const sixthPropertieFromGridContainer = await page.getPropertiesFromGridContainer().get(5);
    await browserWaitHelper.verifyElementTextPresence(sixthPropertieFromGridContainer, specification);
  });

  it('Test if Article number label appears in the available area', async () => {
    const eighthPropertieFromGridContainer = await page.getPropertiesFromGridContainer().get(7);
    await browserWaitHelper.verifyElementTextPresence(eighthPropertieFromGridContainer, articleNumber);
  });

  it('Test if it turns light blue when mouse is over', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browser
      .actions()
      .mouseMove(firstGridElement)
      .perform();
    await browser.driver.sleep(sleepTime);
    expect(await firstGridElement.getCssValue(backgroundColor)).toBe(hoverColor);
  });

  it('Test if it turns dark blue after we click on the element', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    expect(await firstGridElement.getCssValue(backgroundColor)).toEqual(clickColor);
  });

  it('Test if it turns light blue when deselect an element', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);

    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);
    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    expect(await firstGridElement.getCssValue(backgroundColor)).toEqual(hoverColor);
  });

  it('Test if background color turns back to white after clicking on another element', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    const secondGridElement = await page.getElementFromGridContainer().get(1);
    await browserWaitHelper.waitForElementToBeClickable(secondGridElement);

    await secondGridElement.click();
    await browser.driver.sleep(sleepTime);
    expect(await firstGridElement.getCssValue(backgroundColor)).toEqual(whiteColor);
  });

  // DETAILS AREA

  it('Test if nothing shows in detail part when no valve is selected', async () => {
    const noSelectedText = page.getNoSelectText();
    await browserWaitHelper.verifyElementTextPresence(noSelectedText, noSelectTextForValve);
  });

  it('Test if deselect an element Select valve to preview message will apper in detail area', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);
    
    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getNoSelectionText()).toBe(noSelectTextForValve);
  });

  it('Test if the correct properties show on the detail part after clicking on a valve', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    const index = await page.getLabelsFromDetailArea().count();
    for (let i = 0; i < index; i++) {
      const labelsFromDetailArea = await page.getLabelsFromDetailArea().get(i);
      await browserWaitHelper.verifyElementTextPresence(labelsFromDetailArea, valveProperties[i]);
    }
  });

  it('Test if Type from available area matches the one from the detail area', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    // Type
    expect(
      await page
        .getPropertiesFromGridContainer()
        .get(2)
        .getText()
    ).toEqual(
      await page
        .getPropertyValuesFromDetailArea()
        .get(3)
        .getText()
    );
  });

  it('Test if Manufacturer from available area matches the one from the detail area', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    // Manufacturer
    expect(
      await page
        .getPropertiesFromGridContainer()
        .get(4)
        .getText()
    ).toEqual(
      await page
        .getPropertyValuesFromDetailArea()
        .get(1)
        .getText()
    );
  });

  it('Test if Specification from available area matches the one from the detail area', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    // Specification
    expect(
      await page
        .getPropertiesFromGridContainer()
        .get(6)
        .getText()
    ).toEqual(
      await page
        .getPropertyValuesFromDetailArea()
        .get(2)
        .getText()
    );
  });

  it('Test if Article number from available area matches the one from the detail area', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    // Article number
    expect(
      await page
        .getPropertiesFromGridContainer()
        .get(8)
        .getText()
    ).toEqual(
      await page
        .getPropertyValuesFromDetailArea()
        .get(8)
        .getText()
    );
  });

  it('Test of image shows up in the valve detail area', async () => {
    const thridGridElement = await page.getElementFromGridContainer().get(2);
    await browserWaitHelper.waitForElementToBeClickable(thridGridElement);

    await thridGridElement.click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getImageFromDetailArea()).toBeTruthy();
  });

  it('Test if Unknown from valve detail area is light gray', async () => {
    const secondGridElement = await page.getElementFromGridContainer().get(1);
    await browserWaitHelper.waitForElementToBeClickable(secondGridElement);

    await secondGridElement.click();
    await browser.driver.sleep(sleepTime);
    const index = await page.getPropertyValuesFromDetailArea().count();
    const valueArray = await page.getPropertyValuesFromDetailArea();
    for (let i = 0; i < index; i++) {
      if ((await valueArray[i].getText()) === unknown) {
        expect(await valueArray[i].getCssValue(color)).toBe(unknownLabelColor);
      }
    }
  });

  it('Test the number of groups in the detail area', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getLabelGroupsFromDetailArea().count()).toBe(4);
  });

  it('Test if properties from first group in the detail area are correct', async () => {
    const beginIndex = 0;
    const endIndex = 4;
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    const properties = await page
      .getLabelGroupsFromDetailArea()
      .get(0)
      .all(by.className('label-text'))
      .getText();
    const expectedProperties = valveProperties.slice(beginIndex, endIndex);
    for (let i = 0; i < expectedProperties.length; i++) {
      expect(properties[i]).toBe(expectedProperties[i]);
    }
  });

  it('Test if properties from second group in the detail area are correct', async () => {
    const beginIndex = 4;
    const endIndex = 8;
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    const properties = await page
      .getLabelGroupsFromDetailArea()
      .get(1)
      .all(by.className(labelText))
      .getText();
    const expectedProperties = valveProperties.slice(beginIndex, endIndex);
    for (let i = 0; i < expectedProperties.length; i++) {
      expect(properties[i]).toBe(expectedProperties[i]);
    }
  });

  it('Test if properties from third group in the detail area are correct', async () => {
    const beginIndex = 8;
    const endIndex = 11;
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    const properties = await page
      .getLabelGroupsFromDetailArea()
      .get(2)
      .all(by.className(labelText))
      .getText();
    const expectedProperties = valveProperties.slice(beginIndex, endIndex);
    for (let i = 0; i < expectedProperties.length; i++) {
      expect(properties[i]).toBe(expectedProperties[i]);
    }
  });

  it('Test if properties from fourth group in the detail area are correct', async () => {
    const beginIndex = 11;
    const endIndex = 14;
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    const properties = await page
      .getLabelGroupsFromDetailArea()
      .get(3)
      .all(by.className(labelText))
      .getText();
    const expectedProperties = valveProperties.slice(beginIndex, endIndex);
    for (let i = 0; i < expectedProperties.length; i++) {
      expect(properties[i]).toBe(expectedProperties[i]);
    }
  });

  it('Test if scroll displays in the detail area when window is resized', async () => {
    const width = 1087;
    const height = 636;
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    await browser.driver
      .manage()
      .window()
      .setSize(width, height);
    await browser.driver.sleep(sleepTime);

    const scrollFromDetailArea = page.getScrollFromDetailArea();
    await browserWaitHelper.verifyElementVisibility(scrollFromDetailArea);

    // const width = 1087;
    // const height = 636;
    // await page
    //   .getElementFromGridContainer()
    //   .get(0)
    //   .click();
    // await browser.driver
    //   .manage()
    //   .window()
    //   .setSize(width, height);
    // await browser.driver.sleep(sleepTime);
    // expect(await page.getScrollFromDetailArea().isDisplayed()).toBe(true);
  });

  // RESET
  // it is only tested for valve category; for pumps it would be the same tests
  it('Test if reset filters button is displayed', async () => {
    await browser.driver.sleep(sleepTime);
   const resetFiltersButton = page.getResetFiltersButton();
   await browserWaitHelper.verifyElementVisibility(resetFiltersButton);
  });

  it('Test if reset filters button is disabled on first page load', async () => {
    await browser.driver.sleep(sleepTime);
    expect(await page.getResetFiltersButton().isEnabled()).toBe(false);
  });

  it('Test if reset filters button is enabled when we select something from filters', async () => {
    const selectedThirdBox = await page.getSelectBoxes().get(2);
    await browserWaitHelper.waitForElementToBeClickable(selectedThirdBox);

    await selectedThirdBox.click();
    await browser.driver.sleep(sleepTime);
    await page.clickListItem(0);
    await browser.driver.sleep(sleepTime);
    expect(await page.getResetFiltersButton().isEnabled()).toBe(true);
  });

  it('Test if filters reset after clicking in reset filters button', async () => {
    await page.clickInput(1);
    await browser.driver.sleep(sleepTime);
    await page.clickListItem(0);
    await browser.driver.sleep(sleepTime);
    await page.clickInput(3);
    await browser.driver.sleep(sleepTime);

    // the index for clickListItem doesn't start from 0 because a list of items are randered
    // from previous dropdown
    await page.clickListItem(8);

    const index = await page.getTexteditorInputs().count();
    for (let i = 0; i < index; i++) {
      const textEditorInputs = await page.getTexteditorInputs().get(i);
      await browserWaitHelper.verifyElementTextPresence(textEditorInputs, page.stringEmpty);
    }

    // await page.clickInput(1);
    // await browser.driver.sleep(sleepTime);
    // await page.clickListItem(0);
    // await browser.driver.sleep(sleepTime);
    // await page.clickInput(3);
    // await browser.driver.sleep(sleepTime);

    // // the index for clickListItem doesn't start from 0 because a list of items are randered
    // // from previous dropdown
    // await page.clickListItem(8);

    // const index = await page.getTexteditorInputs().count();
    // for (let i = 0; i < index; i++) {
    //   expect(
    //     await page
    //       .getTexteditorInputs()
    //       .get(i)
    //       .getText()
    //   ).toEqual(page.stringEmpty);
    // }
  });

  // 3D TAB
  it('Test if we see the 3D container when we select an element', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    expect(
      await page.getImage3DViewerContainer().getAttribute(classAttribute)
    ).not.toContain('hide-selection-container');
  });

  it('Test if we do not see the 3D container when we reset the selection', async () => {
    expect(
      await page.getImage3DViewerContainer().getAttribute(classAttribute)
    ).toContain('hide-selection-container');
  });

  it('Test if we do not see the 3D container when we have not selected an elemen', async () => {
    const selectedThirdBox = await page.getSelectBoxes().get(2);
    await browserWaitHelper.waitForElementToBeClickable(selectedThirdBox);

    await selectedThirdBox.click();
    await browser.driver.sleep(sleepTime);
    await page.clickListItem(0);
    await browser.driver.sleep(sleepTime);
    expect(
      await page.getImage3DViewerContainer().getAttribute(classAttribute)
    ).toContain('hide-selection-container');
  });

  it('Test if we see the 3D container when we switch from 3d tab to image tab', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);

    const imageTab = page.getImageTab();
    await browserWaitHelper.waitForElementToBeClickable(imageTab);

    await imageTab.click();
    await browser.driver.sleep(sleepTime);

    const tableRow3D = page.get3DTableRow();
    await browserWaitHelper.verifyElementTextPresence(tableRow3D, 'tr');

    const tableCell3D = page.get3DTableCell();
    await browserWaitHelper.verifyElementTextPresence(tableCell3D, 'td');
    expect(await page.get3DTableRow().getAttribute(classAttribute)).toContain(
      'hide3d'
    );
    expect(await page.get3DTableCell().getAttribute(classAttribute)).toContain(
      'hide3d'
    );
    expect(await page.get3DDiv().getAttribute(classAttribute)).toContain(
      'hide3d'
    );

    // await page
    //   .getElementFromGridContainer()
    //   .get(0)
    //   .click();
    // await browser.driver.sleep(sleepTime);
    // await page.getImageTab().click();
    // expect(await page.get3DTableRow().getTagName()).toBe('tr');
    // expect(await page.get3DTableCell().getTagName()).toBe('td');
    // expect(await page.get3DTableRow().getAttribute(classAttribute)).toContain(
    //   'hide3d'
    // );
    // expect(await page.get3DTableCell().getAttribute(classAttribute)).toContain(
    //   'hide3d'
    // );
    // expect(await page.get3DDiv().getAttribute(classAttribute)).toContain(
    //   'hide3d'
    // );
  });

  it('Test if we see the 3D container when we switch from 3d tab to image tab and back to 3D', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);

    const imageTab = page.getImageTab();
    await browserWaitHelper.waitForElementToBeClickable(imageTab);

    await imageTab.click();
    await browser.driver.sleep(sleepTime);

    const tab3D = page.get3DTab();
    await browserWaitHelper.waitForElementToBeClickable(tab3D);

    await tab3D.click();
    await browser.driver.sleep(sleepTime);
    const tableRow3D = page.get3DTableRow();
    await browserWaitHelper.verifyElementTextPresence(tableRow3D, 'tr');

    const tableCell3D = page.get3DTableCell();
    await browserWaitHelper.verifyElementTextPresence(tableCell3D, 'td');
    expect(
      await page.get3DTableRow().getAttribute(classAttribute)
    ).not.toContain('hide3d');
    expect(
      await page.get3DTableCell().getAttribute(classAttribute)
    ).not.toContain('hide3d');
    expect(await page.get3DDiv().getAttribute(classAttribute)).not.toContain(
      'hide3d'
    );

    // await page
    //   .getElementFromGridContainer()
    //   .get(0)
    //   .click();
    // await browser.driver.sleep(sleepTime);
    // await page.getImageTab().click();
    // await page.get3DTab().click();
    // expect(await page.get3DTableRow().getTagName()).toBe('tr');
    // expect(await page.get3DTableCell().getTagName()).toBe('td');
    // expect(
    //   await page.get3DTableRow().getAttribute(classAttribute)
    // ).not.toContain('hide3d');
    // expect(
    //   await page.get3DTableCell().getAttribute(classAttribute)
    // ).not.toContain('hide3d');
    // expect(await page.get3DDiv().getAttribute(classAttribute)).not.toContain(
    //   'hide3d'
    // );
  });

  it('Test if on startup 3D tab is selected', async () => {
    expect(await page.get3DTab().getAttribute(classAttribute)).toContain(
      'dx-tab-selected'
    );
  });
});

describe('Product Selector Advanced - pump category', async () => {
  let page: AppPage;
  const pumpUrl = 'http://localhost:4200/?category=pump';
  const numberOfPumpLabels = 17;
  const noSelectTextForPump = 'Select a pump to preview';
  const detailAreaBorderCss = '1px solid rgb(226, 226, 231)';

  const pumpProperties = [
    'Category',
    'Manufacturer',
    'Specification',
    'Type',
    'Incoming diameter',
    'Outgoing diameter',
    'Port-to-port length',
    'Connection type',
    'Article number',
    'GTIN',
    'ETIM',
    'Pressure stage',
    'Nominal volume flow rate',
    'Discharge head at nominal flow rate',
    'Temperature range',
    'Maximum differential pressure at 20°C',
    'Motor power'
  ];

  beforeAll(async () => {
    page = new AppPage();
    await browser.driver
      .manage()
      .window()
      .maximize();
  });

  beforeEach(async () => {
    await page.navigateTo('pump');
    await browser.waitForAngular();
  });

  it('Test if pump page is running', async () => {
    expect(await browser.getCurrentUrl()).toBe(pumpUrl);
  });

  it('Test the number of labels in the detail area for pumps', async () => {
    const fifthGridElement = await page.getElementFromGridContainer().get(4);
    await browserWaitHelper.waitForElementToBeClickable(fifthGridElement);

    await fifthGridElement.click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getLabelsFromDetailArea().count()).toBe(
      numberOfPumpLabels
    );
  });

  it('Test if it turns light blue when mouse is over', async () => {
    const fisrtGridElement = await page.getElementFromGridContainer().get(0);
    await browser
      .actions()
      .mouseMove(fisrtGridElement)
      .perform();
    await browser.driver.sleep(sleepTime);
    expect(await fisrtGridElement.getCssValue(backgroundColor)).toBe(hoverColor);
  });

  it('Test if it turns dark blue after we click on the element', async () => {
    const fisrtGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(fisrtGridElement);

    await fisrtGridElement.click();
    await browser.driver.sleep(sleepTime);
    expect(await fisrtGridElement.getCssValue(backgroundColor)).toEqual(clickColor);
  });

  it('Test if it turns light blue when deselect an element', async () => {
    const fisrtGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(fisrtGridElement);

    await fisrtGridElement.click();
    await browser.driver.sleep(sleepTime);
    await fisrtGridElement.click();
    await browser.driver.sleep(sleepTime);
    expect(await fisrtGridElement.getCssValue(backgroundColor)).toEqual(hoverColor);
  });

  it('Test if background color turns back to white after clicking on another element', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);

    const secondGridElement = await page.getElementFromGridContainer().get(1);
    await browserWaitHelper.waitForElementToBeClickable(secondGridElement);

    await secondGridElement.click();
    await browser.driver.sleep(sleepTime);
    expect(await firstGridElement.getCssValue(backgroundColor)).toEqual(whiteColor);
  });

  it('Test if Type label appears in the available area', async () => {
    const secondPropertieFromGridContainer = await page.getPropertiesFromGridContainer().get(1);
    await browserWaitHelper.verifyElementTextPresence(secondPropertieFromGridContainer, type);
  });

  it('Test if Manufacturer label appears in the available area', async () => {
    const fourthPropertieFromGridContainer = await page.getPropertiesFromGridContainer().get(3);
    await browserWaitHelper.verifyElementTextPresence(fourthPropertieFromGridContainer, manufacturer);
  });

  it('Test if Specification label appears in the available area', async () => {
    const sixthPropertieFromGridContainer = await page.getPropertiesFromGridContainer().get(5);
    await browserWaitHelper.verifyElementTextPresence(sixthPropertieFromGridContainer, specification);
  });

  it('Test if Article number appears in the available area', async () => {
    const eighthPropertieFromGridContainer = await page.getPropertiesFromGridContainer().get(7);
    await browserWaitHelper.verifyElementTextPresence(eighthPropertieFromGridContainer, articleNumber);
  });

  it('Test if Select a pump to preview text and the border shows up in detail part when no pump is selected', async () => {
    const noSelectedText = page.getNoSelectText();
    await browserWaitHelper.verifyElementTextPresence(noSelectedText, noSelectTextForPump);
    expect(
      await page.getBorderFromDetailArea().getCssValue('border-bottom')
    ).toBe(detailAreaBorderCss);
  });

  it('Test if Type from available area matches the one from the detail area - pumps', async () => {
    const fisrtGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(fisrtGridElement);

    await fisrtGridElement.click();
    await browser.driver.sleep(sleepTime);
    // Type
    expect(
      await page
        .getPropertiesFromGridContainer()
        .get(2)
        .getText()
    ).toEqual(
      await page
        .getPropertyValuesFromDetailArea()
        .get(3)
        .getText()
    );
  });

  it('Test if Manufacturer from available area matches the one from the detail area - pumps', async () => {
    const fisrtGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(fisrtGridElement);

    await fisrtGridElement.click();
    await browser.driver.sleep(sleepTime);
    // Manufacturer
    expect(
      await page
        .getPropertiesFromGridContainer()
        .get(4)
        .getText()
    ).toEqual(
      await page
        .getPropertyValuesFromDetailArea()
        .get(1)
        .getText()
    );
  });

  it('Test if Specification from available area matches the one from the detail area - pumps', async () => {
    const fisrtGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(fisrtGridElement);

    await fisrtGridElement.click();
    await browser.driver.sleep(sleepTime);
    // Specification
    expect(
      await page
        .getPropertiesFromGridContainer()
        .get(6)
        .getText()
    ).toEqual(
      await page
        .getPropertyValuesFromDetailArea()
        .get(2)
        .getText()
    );
  });

  it('Test if Article number from available area matches the one from the detail area - pumps', async () => {
    const fisrtGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(fisrtGridElement);

    await fisrtGridElement.click();
    await browser.driver.sleep(sleepTime);
    // Article number
    expect(
      await page
        .getPropertiesFromGridContainer()
        .get(8)
        .getText()
    ).toEqual(
      await page
        .getPropertyValuesFromDetailArea()
        .get(8)
        .getText()
    );
  });

  it('Test if correct properties show on detail part after clicking on a pump', async () => {
    const fisrtGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(fisrtGridElement);

    await fisrtGridElement.click();
    await browser.driver.sleep(sleepTime);
    const index = await page.getLabelsFromDetailArea().count();
    for (let i = 0; i < index; i++) {
      const labelsFromDetailArea = await page.getLabelsFromDetailArea().get(i);
      await browserWaitHelper.verifyElementTextPresence(labelsFromDetailArea, pumpProperties[i]);
    }
  });

  it('Test if Unknown from pump detail area is light gray', async () => {
    const fourthGridElement = await page.getElementFromGridContainer().get(3);
    await browserWaitHelper.waitForElementToBeClickable(fourthGridElement);

    await fourthGridElement.click();
    await browser.driver.sleep(sleepTime);
    const index = await page.getPropertyValuesFromDetailArea().count();
    const valueArray = await page.getPropertyValuesFromDetailArea();
    for (let i = 0; i < index; i++) {
      if ((await valueArray[i].getText()) === unknown) {
        expect(await valueArray[i].getCssValue(color)).toBe(unknownLabelColor);
      }
    }
  });

  it('Test if the image appears in the detail area for pumps', async () => {
    const thridGridElement = await page.getElementFromGridContainer().get(2);
    await browserWaitHelper.waitForElementToBeClickable(thridGridElement);

    await thridGridElement.click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getImageFromDetailArea()).toBeTruthy();
  });

  it('Test the number of labels in the detail area for pumps', async () => {
    const fifthGridElement = await page.getElementFromGridContainer().get(4);
    await browserWaitHelper.waitForElementToBeClickable(fifthGridElement);

    await fifthGridElement.click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getLabelsFromDetailArea().count()).toBe(
      numberOfPumpLabels
    );
  });

  it('Test the number of groups in the detail area', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    expect(await page.getLabelGroupsFromDetailArea().count()).toBe(4);
  });

  it('Test if properties from first group in the detail area are correct', async () => {
    const beginIndex = 0;
    const endIndex = 4;
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    const properties = await page
      .getLabelGroupsFromDetailArea()
      .get(0)
      .all(by.className(labelText))
      .getText();
    const expectedProperties = pumpProperties.slice(beginIndex, endIndex);
    for (let i = 0; i < expectedProperties.length; i++) {
      expect(properties[i]).toBe(expectedProperties[i]);
    }
  });

  it('Test if properties from second group in the detail area are correct', async () => {
    const beginIndex = 4;
    const endIndex = 8;
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    const properties = await page
      .getLabelGroupsFromDetailArea()
      .get(1)
      .all(by.className(labelText))
      .getText();
    const expectedProperties = pumpProperties.slice(beginIndex, endIndex);
    for (let i = 0; i < expectedProperties.length; i++) {
      expect(properties[i]).toBe(expectedProperties[i]);
    }
  });

  it('Test if properties from third group in the detail area are correct', async () => {
    const beginIndex = 8;
    const endIndex = 11;
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    const properties = await page
      .getLabelGroupsFromDetailArea()
      .get(2)
      .all(by.className(labelText))
      .getText();
    const expectedProperties = pumpProperties.slice(beginIndex, endIndex);
    for (let i = 0; i < expectedProperties.length; i++) {
      expect(properties[i]).toBe(expectedProperties[i]);
    }
  });

  it('Test if properties from fourth group in the detail area are correct', async () => {
    const beginIndex = 11;
    const endIndex = 17;
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    const properties = await page
      .getLabelGroupsFromDetailArea()
      .get(3)
      .all(by.className(labelText))
      .getText();
    const expectedProperties = pumpProperties.slice(beginIndex, endIndex);
    for (let i = 0; i < expectedProperties.length; i++) {
      expect(properties[i]).toBe(expectedProperties[i]);
    }
  });

  it('Test if we see the 3D container when we select an element', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);
    expect(
      await page.getImage3DViewerContainer().getAttribute(classAttribute)
    ).not.toContain('hide-selection-container');
  });

  it('Test if we do not see the 3D container when we reset the selection', async () => {
    expect(
      await page.getImage3DViewerContainer().getAttribute(classAttribute)
    ).toContain('hide-selection-container');
  });

  it('Test if we do not see the 3D container when we have not selected an elemen', async () => {
    const selectedThirdBox = await page.getSelectBoxes().get(2);
    await browserWaitHelper.waitForElementToBeClickable(selectedThirdBox);

    await selectedThirdBox.click();
    await browser.driver.sleep(sleepTime);
    await page.clickListItem(0);
    await browser.driver.sleep(sleepTime);
    expect(
      await page.getImage3DViewerContainer().getAttribute(classAttribute)
    ).toContain('hide-selection-container');
  });

  it('Test if we see the 3D container when we switch from 3d tab to image tab', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);

    const imageTab = page.getImageTab();
    await browserWaitHelper.waitForElementToBeClickable(imageTab);

    await imageTab.click();
    await browser.driver.sleep(sleepTime);
    expect(await page.get3DTableRow().getAttribute(classAttribute)).toContain(
      'hide3d'
    );
    expect(await page.get3DTableCell().getAttribute(classAttribute)).toContain(
      'hide3d'
    );
    expect(await page.get3DDiv().getAttribute(classAttribute)).toContain(
      'hide3d'
    );
  });

  it('Test if we see the 3D container when we switch from 3d tab to image tab and back to 3D', async () => {
    const firstGridElement = await page.getElementFromGridContainer().get(0);
    await browserWaitHelper.waitForElementToBeClickable(firstGridElement);

    await firstGridElement.click();
    await browser.driver.sleep(sleepTime);

    const imageTab = page.getImageTab();
    await browserWaitHelper.waitForElementToBeClickable(imageTab);

    await imageTab.click();
    await browser.driver.sleep(sleepTime);

    const tab3D = page.get3DTab();
    await browserWaitHelper.waitForElementToBeClickable(tab3D);

    await tab3D.click();
    await browser.driver.sleep(sleepTime);
    expect(
      await page.get3DTableRow().getAttribute(classAttribute)
    ).not.toContain('hide3d');
    expect(
      await page.get3DTableCell().getAttribute(classAttribute)
    ).not.toContain('hide3d');
    expect(await page.get3DDiv().getAttribute(classAttribute)).not.toContain(
      'hide3d'
    );
  });

  it('Test if on startup 3D tab is selected', async () => {
    expect(await page.get3DTab().getAttribute(classAttribute)).toContain(
      'dx-tab-selected'
    );
  });
});
