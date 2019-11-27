/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { browser, element, by } from 'protractor';

export class AppPage {

  readonly stringEmpty = '';
  navigateTo() {
    return browser.get(browser.baseUrl) as Promise<any>;
  }

  async sendKeyEvent(key: string) {
    await browser
      .actions()
      .sendKeys(key)
      .perform();
  }

  getFiltersLabel(i: number) {
    return element.all(by.className('filter-label')).get(i);
  }

  getPlaceholders() {
    return element.all(by.className('dx-placeholder'));
  }

  getDropDowns() {
    return element.all(by.className('dx-dropdowneditor'));
  }

  getSelectedLabelText() {
    return element(by.className('selected-label')).element(by.tagName('label')).getText();
  }

  getSelectedLabel() {
    return element(by.className('selected-label'));
  }

  getTabTitle() {
    return element(by.id('tab-title'));
  }

  getTabTitleText() {
    return element(by.id('tab-title')).element(by.tagName('span')).getText();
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
    return element.all(by.css('[src="assets/search-icon.svg"]'));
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

  getSelectedItems() {
    return element.all(by.className('dx-list-item-selected'));
  }

  getFocusedItems() {
    return element.all(by.className('dx-state-focused'));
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

  getSelectBoxSelectedValueCategories() {
    return this.getSelectBoxs().getAttribute('ng-reflect-value');
  }

  getSelectBoxSelectedValueDiameters() {
    return this.getSelectBoxs().get(2).element(by.tagName('input')).getAttribute('value');
  }

  getPlaceholderText(i: number) {
    const placeholderList = this.getPlaceholders();
    return placeholderList.get(i).getAttribute('data-dx_placeholder');
  }
}
