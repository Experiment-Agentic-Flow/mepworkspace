/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, element, by } from 'protractor';

export class AppPage {
  stringEmpty = '';

  navigateTo(category?: string, trimbleId?: string) {
    let url = browser.baseUrl + '?';
    url += category ? 'category=' + category + '&' : this.stringEmpty;
    url += trimbleId ? 'e2eTrimbleID=' + trimbleId : this.stringEmpty;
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
    return element(by.className('dx-field-label text-disabled')).getText();
  }

  getFittingsLabel() {
    return element
      .all(by.className('dx-field-label'))
      .get(1)
      .getText();
  }

  getProductLineLabel() {
    return element(by.id('productLineLabel')).getText();
  }

  getTypeLabel() {
    return element(by.id('property0')).getText();
  }

  getIncomingLabel() {
    return element(by.id('property1')).getText();
  }
  getOutgoingLabel() {
    return element(by.id('property2')).getText();
  }

  getPlaceholders() {
    return element.all(by.className('dx-placeholder'));
  }

  getEmptyMessages() {
    return element.all(by.className('dx-empty-message'));
  }

  getErrorMessage() {
    return element(by.className('alert alert-dismissible warning')).element(
      by.tagName('span')
    );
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

  getDropDown() {
    return element
      .all(
        by.className(
          'dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable'
        )
      )
      .first();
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
  async sendKeyEvent(key: string) {
    await browser
      .actions()
      .sendKeys(key)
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
}
