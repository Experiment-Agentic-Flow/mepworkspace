/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, by, element } from 'protractor';

export class AppPage {
  stringEmpty = '';
  fetch = require('node-fetch');

  navigateTo(accessToken: string, page?: string, productType?: string, trimbleId?: string) {
    let url = page ? browser.baseUrl + page : browser.baseUrl;
    url = url + '?';
    url += productType ? 'producttype=' + productType + '&' : this.stringEmpty;
    url += accessToken ? 'e2etoken=' + accessToken + '&' : this.stringEmpty;
    url += trimbleId ? 'e2etrimbleid=' + trimbleId : this.stringEmpty;

    return browser.get(url) as Promise<any>;
  }

  //NAVBAR
  getNavbarSelector() {
    return element(by.className('navbar-selector'));
  }

  getBreadCrumbActive() {
    return element(by.className('breadcrumb-active'));
  }

  // CONTAINERS
  getFiltersContainer() {
    return element(by.className('filters-container'));
  }

  getListContainer() {
    return element(by.className('list-container'));
  }

  getDetailsArea() {
    return element.all(by.className('details-area'));
  }

  getDetailsContainer() {
    return this.getDetailsArea().get(1).element(by.className('details-container'));
  }

  getGridContainer() {
    return element(by.id('gridContainer'));
  }

  //ALERT
  getErrorMessage() {
    return element(by.className('alert alert-dismissible error')).element(by.tagName('span'));
  }

  getErrorBorder() {
    return element(by.className('error')).getCssValue('border');
  }

  getAllert() {
    return element(by.className('alert'));
  }

  //FILTERS
  getCategoryFilter(selectedNumber: number) {
    return element.all(by.className('category-filter')).get(selectedNumber);
  }

  getCategory(selectedNumber: number) {
    return element.all(by.className('category-filter')).get(selectedNumber);
  }

  getItem(selectedNumber: number) {
    return element.all(by.className('category-child')).get(selectedNumber);
  }

  getChildrenCategory() {
    return element.all(by.className('category-child'));
  }

  getAllFilters() {
    return element.all(by.className('dx-texteditor-input-container'));
  }

  getSelectionButtons() {
    return element.all(by.className('selection-button'));
  }

  getSelectionButtonsById(id: number) {
    return element(by.id('selection-list ' + id));
  }

  getTexteditorInputs() {
    return element.all(by.className('dx-texteditor-input'));
  }

  //ELEMENTS FROM GRID
  getElementFromGridContainer() {
    return this.getGridContainer().all(by.className('dx-row'));
  }

  getElementFromListContainer() {
    return this.getListContainer().all(by.className('dx-row'));
  }

  getGroupedProperties() {
    return element.all(by.className('property-row-container'));
  }

  getSelectedItems() {
    return element.all(by.className('dx-list-item-selected'));
  }

  getSelectedProductRow() {
    return element.all(by.className('dx-row selected-item'));
  }

  //BUTTONS
  getOkButton() {
    return element(by.className('ok_button'));
  }

  getEditButtonText() {
    return element(by.className('dx-button-content')).element(by.tagName('span'));
  }

  getCancelButton() {
    return element(by.className('cancel_button'));
  }

  getResetFiltersButton() {
    return element(by.id('resetButton'));
  }

  //DROPDOWNS
  getDropDowns(index: number) {
    return element.all(by.className('dx-dropdowneditor')).get(index);
  }

  getElementFromDropDown(dropDownIndex: number, dropDownItemIndex: number) {
    return this.getDropDowns(dropDownIndex).all(by.className('dx-item-content')).get(dropDownItemIndex);
  }

  // SELECTION FLOWS
  async sendKeyEvent(key: string) {
    await browser.actions().sendKeys(key).perform();
  }

  async getAccessToken() {
    const jsonContent = {
      username: `${browser.params.credentials.username}`,
      password: `${browser.params.credentials.password}`,
    };

    const result = await this.fetch(`${browser.params.credentials.url}authentications/v3/Authentication/testing/`, {
      method: 'POST',
      body: JSON.stringify(jsonContent),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    return result.json();
  }
}
