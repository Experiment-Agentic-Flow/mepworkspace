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
}
