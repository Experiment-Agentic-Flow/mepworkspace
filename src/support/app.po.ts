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
    return element(by.className('selected-label')).element(by.tagName('label')).getText();
  }

  getTabTitle() {
    return element(by.className('tab-title')).element(by.tagName('span')).getText();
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

  getSelectBoxs() {
    return element.all(by.className('dx-selectbox'));
  }

  getSelectBoxInput(i: number) {
    return this.getSelectBoxs().get(i).element(by.className('dx-texteditor-input'));
  }

  getResetButtons() {
    return element.all(by.className('dx-icon-clear'));
  }

  getSearchIcons() {
    return element.all(by.className('dx-icon-search'));
  }

  getDropdowneditorIcons() {
    return element.all(by.className('dx-dropdowneditor-icon'));
  }

  getItems() {
    return element.all(by.className('dx-list-item'));
  }
  getManufacturersCheckboxs() {
    return element.all(by.className('dx-list-select-checkbox'));
  }

  getManufacturersSelectBoxOptions() {
    return element.all(by.tagName('option'));
  }

  getDxTagRemoveButoon() {
    return element.all(by.className('dx-tag-remove-button'));
  }
  getDxTag() {
    return element.all(by.className('dx-tag'));
  }

  getDiameterHeaders() {
    return element.all(by.className('dx-list-group-header'));
  }
}
