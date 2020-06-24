/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, element, by } from 'protractor';

export class AppPage {
  stringEmpty = '';
  request = require('superagent');

  navigateTo(accessToken: string, category?: string, trimbleId?: string) {
    let url = browser.baseUrl + '?';
    url += accessToken ? 'e2etoken=' + accessToken + '&' : this.stringEmpty;
    url += category ? 'category=' + category + '&' : this.stringEmpty;
    url += trimbleId ? 'e2etrimbleid=' + trimbleId : this.stringEmpty;
    return browser.get(url) as Promise<any>;
  }

  getTabResetClick() {
    return element(by.className('filter-list'));
  }

  getResetButtonFittingFilter() {
    return this.getFittingsFilter().element(by.className('dx-icon-clear'));
  }

  // LABELS
  getDisciplineLabel() {
    return element(by.className('dx-field-label text-disabled'));
  }

  getFittingsLabel() {
    return element.all(by.className('dx-field-label')).get(1);
  }

  getProductLineLabel() {
    return element(by.id('productLineLabel'));
  }

  getTypeLabel() {
    return element(by.id('property0'));
  }

  getIncomingLabel() {
    return element(by.id('property1'));
  }
  getOutgoingLabel() {
    return element(by.id('property2'));
  }

  getPlaceholders() {
    return element.all(by.className('dx-placeholder'));
  }

  getEmptyMessages() {
    return element.all(by.className('dx-empty-message'));
  }

  getErrorMessage() {
    return element(by.className('alert alert-dismissible warning')).element(by.tagName('span'));
  }

  getInputs() {
    return element.all(by.className('dx-texteditor-input'));
  }

  // FILTERS
  getDisciplineFilter() {
    return element(by.id('discipline'));
  }
  getFittingsFilter() {
    return element(by.id('fiiting'));
  }
  getItems() {
    return element.all(by.className('dx-list-item'));
  }
  getDropDownArrow() {
    return element.all(by.className('dx-dropdowneditor-icon'));
  }

  async getSelectedFittingValue(): Promise<string> {
    return this.getFittingsFilter()
      .element(by.className('dx-dropdowneditor-input-wrapper dx-selectbox-container'))
      .all(by.tagName('input'))
      .first()
      .getAttribute('value');
  }

  getDropDown() {
    return element.all(by.className('dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable')).first();
  }

  getDropDownContent() {
    return this.getDropDown().element(by.className('dx-popup-content'));
  }

  getInputFromDropdown() {
    return element(by.tagName('input'));
  }

  // TREE VIEW
  getTreeView() {
    return element(by.tagName('dx-tree-view'));
  }
  getTreeViewItem() {
    return element.all(by.className('dx-item dx-treeview-item'));
  }
  getSearchBox() {
    return element.all(by.className('dx-list-search'));
  }
  getTreeViewLeafs() {
    return element.all(by.className('dx-treeview-node-is-leaf'));
  }

  async getProductLineSearchValue(): Promise<string> {
    return this.getSearchBox()
      .get(0)
      .element(by.className('dx-texteditor-input-container'))
      .all(by.tagName('input'))
      .first()
      .getAttribute('value');
  }

  // SELECTABLE PROPERTIES
  getSelectableProperties() {
    return element.all(by.tagName('dx-list'));
  }
  getSelectablePropertiesById(id: number) {
    return element(by.id('property-list' + id));
  }

  getSearchSelectBox() {
    return element.all(by.tagName('dx-text-box'));
  }

  getSearchSelectBoxByID(index: number) {
    return element(by.id('text-box' + index));
  }

  // OK CANCEL BUTTONS
  getOkCancelButtons() {
    return element(by.tagName('hcworkspace-app-ok-cancel-buttons'));
  }
  getOkButton() {
    return element(by.className('ok_button'));
  }
  getCancelButton() {
    return element(by.className('cancel_button'));
  }

  // LOADING SCREEN
  getLoadingScreenOnTreeView() {
    return element(by.className('show-loading-tree'));
  }
  getLoadingScreenOnSelectableProperties() {
    return element(by.className('loading-selectable-properties'));
  }

  // TOOLTIP
  getDiameterSign() {
    return element.all(by.id('diameterSign1'));
  }
  getTooltip() {
    return element.all(by.className('tooltip-style'));
  }

  // ALERT
  getAllert() {
    return element(by.className('alert'));
  }

  getCloseAlertButton() {
    return element.all(by.tagName('button'));
  }

  getErrorBorder() {
    return element(by.className('error')).getCssValue('border');
  }

  // SELECTION FLOWS
  async sendKeyEvent(key: string) {
    await browser
      .actions()
      .sendKeys(key)
      .perform();
  }

  getGenericProductLine() {
    return this.getTreeViewItem().get(0);
  }

  getCopperProductLine() {
    return this.getTreeViewItem().get(1);
  }

  async softSelectionFlow(dxListItem: string, wantedItem: number) {
    await this.getGenericProductLine().click();

    await this.getCopperProductLine().click();

    await this.getSelectablePropertiesById(0)
      .all(by.className(dxListItem))
      .get(wantedItem)
      .click();

    await this.getSelectablePropertiesById(1)
      .all(by.className(dxListItem))
      .get(wantedItem)
      .click();
  }

  getManufacturer(selectedNumer: number) {
    return this.getTreeViewItem().get(selectedNumer);
  }

  getItem(selectedNumber: number) {
    return this.getItems().get(selectedNumber);
  }

  getItemFromPropertiesTableList(dxListItem: string, selectedNumber: number, wantedItem: number) {
    return this.getSelectablePropertiesById(selectedNumber)
      .all(by.className(dxListItem))
      .get(wantedItem);
  }

  async selectFirstItemOfEveryPickbox() {
    let index = 0;
    const dxListItem = 'dx-list-item';
    const numberOfSelectableProperties = await this.getSelectableProperties().count();
    await this.getTreeViewItem()
      .get(0)
      .click();
    await this.getTreeViewItem()
      .get(1)
      .click();

    for (index = 0; index < numberOfSelectableProperties; index++) {
      await this.getSelectablePropertiesById(index)
        .all(by.className(dxListItem))
        .first()
        .click();
    }
  }
  async selectSearchBox(index) {
    const classAttribute = 'class';
    return this.getSearchBox()
      .get(index)
      .getAttribute(classAttribute);
  }

  async getAccessToken() {
    return await this.request
      .post(
        `${browser.params.credentials.url}token?grant_type=password&username=${browser.params.credentials.username}&password=${browser.params.credentials.password}&scope=openid`
      )
      .send('')
      .set('Authorization', browser.params.credentials.authorizationToken)
      .set('Content-Type', 'application/x-www-form-urlencoded');
  }
}
