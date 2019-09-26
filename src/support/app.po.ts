/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, element, protractor, by } from 'protractor';

export class AppPage {
  navigateTo() {
    return browser.get(browser.baseUrl) as Promise<any>;
  }

  // FILTERS
  getDisciplineFilter() {
    return element(by.id('disciplineClearButton'));
  }
  getFittingsFilter() {
    return element(by.id('fiitingClearButton'));
  }
  getItems() {
    return element.all(by.className('dx-list-item'));
  }
  getDropDownArrow() {
    return element.all(by.className('dx-dropdowneditor-icon'));
  }

  getClearButton() {
    return element.all(by.className('dx-clear-button-area'));
  }

  getInputFromDropdown() {
    return element(by.tagName('input'));
  }

  // TREE VIEW
  getTreeView() {
    return element(by.tagName('dx-tree-view'));
  }
  getTreeViewItem() {
    return element.all(by.className('dx-treeview-item'));
  }
  getTreeViewInputField() {
    return element.all(by.className('dx-list-search'));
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
    return element(by.tagName('app-ok-cancel-buttons'));
  }
  getPlaceButton() {
    return element(by.className('ok_button'));
  }
  getCancelButton() {
    return element(by.className('cancel_button'));
  }

  // LOADING SCREEN
  getLoadingScreen() {
    return element(by.className('show-loading-tree'));
  }

  // TOOLTIP
  getDiameterSign() {
    return element.all(by.id('diameterSign1'));
  }
  getTooltip() {
    return element.all(by.tagName('dx-tooltip'));
  }

  // ALERT
  getAllert() {
    return element(by.className('alert'));
  }

  getCloseAlertButton() {
    return element.all(by.tagName('button'));
  }

  // SELECTION FLOWS
  async tabEvent() {
    await browser
      .actions()
      .sendKeys(protractor.Key.TAB)
      .perform();
  }

  async selectCopperProductLine() {
    await this.getTreeViewItem()
      .get(0)
      .click();

    await this.getTreeViewItem()
      .get(1)
      .click();
  }

  async softSelectionFlow(dxListItem: string, wantedItem: number) {
    await this.getTreeViewItem()
      .get(0)
      .click();

    await this.getTreeViewItem()
      .get(1)
      .click();

    await this.getSelectablePropertiesById(0)
      .all(by.className(dxListItem))
      .get(wantedItem)
      .click();

    await this.getSelectablePropertiesById(1)
      .all(by.className(dxListItem))
      .get(wantedItem)
      .click();
  }

  async selectManufacturer(selectedNumer: number) {
    await this.getTreeViewItem()
      .get(selectedNumer)
      .click();
  }

  async selectItem(selectedNumber: number) {
    await this.getItems()
      .get(selectedNumber)
      .click();
  }

  async selectItemFromPropiesTableList(
    dxListItem: string,
    selectedNumber: number,
    wantedItem: number
  ) {
    await this.getSelectablePropertiesById(selectedNumber)
      .all(by.className(dxListItem))
      .get(wantedItem)
      .click();
  }
}
