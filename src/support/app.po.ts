/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { browser, element, by } from 'protractor';

export class AppPage {
  navigateTo() {
    return browser.get(browser.baseUrl) as Promise<any>;
  }

  async sendKeyEvent(key: string) {
    await browser
      .actions()
      .sendKeys(key)
      .perform();
  }

  getFiltersLabel() {
    return element.all(by.className('filter-label'));
  }

  getPlaceholders() {
    return element.all(by.className('dx-placeholder'));
  }

  getDropDowns() {
    return element.all(by.className('dx-dropdowneditor'));
  }

  getSelectedLabel() {
    return element(by.className('selected-label'))
      .element(by.tagName('label'))
      .getText();
  }

  getTabTitle() {
    return element(by.id('tab-title'))
      .element(by.tagName('span'))
      .getText();
  }

  getOkButton() {
    return element(by.className('ok_button'));
  }
  getCancelButton() {
    return element(by.className('cancel_button'));
  }

  getNoSelectText() {
    return element(by.className('no-select-text')).getText();
  }

  getTexteditorInputs() {
    return element.all(by.className('dx-texteditor-input'));
  }

  getEmptyMessages() {
    return element.all(by.className('dx-empty-message'));
  }

  getGridContainer() {
    return element(by.id('gridContainer'));
  }

  getNoSelectionContainer() {
    return element(by.className('no-selection-container'));
  }

  getDatagridNodata() {
    return element(by.className('dx-datagrid-nodata'));
  }

  getPropertiesFromTheFirstElement() {
    return element(by.id('gridContainer')).all(by.className('dx-row')).all(by.tagName('td'));
  }

  getElementFromGridContainer() {
    return element(by.id('gridContainer')).all(by.className('dx-row'));
  }

  getNoSelectionText() {
    return element(by.className('no-selection-container')).element(by.className('no-select-text')).getText();
  }

  getLabelsFromDetailArea() {
    return element(by.className('product-details')).element(by.className('row prod-container')).
    all(by.className('label-text')); // label-text is a specific class for property labels
  }

  getImageTab() {
    return element(by.className('product-details')).element(by.className('dx-tabpanel-tabs')).getText();
  }

  getPropertyValuesFromDetailArea() {
    return element(by.className('product-details')).element(by.className('row prod-container')).
    all(by.className('align-to-bottom')); // align-to-bottom is specific for the label values from detail area
  }

  getImageFromDetailArea() {
    return element(by.className('product-details')).element(by.className('row border-b-1 no-margin')).element(by.tagName('img'));
  }
}
