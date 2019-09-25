/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, element, by } from 'protractor';

export class AppPage {
  navigateTo() {
    return browser.get(browser.baseUrl) as Promise<any>;
  }

  getTabResetClick() {
    return element(by.className('filter-list'));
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

  // TREE VIEW
  getTreeView() {
    return element(by.tagName('dx-tree-view'));
  }
  getTreeViewItem() {
    return element.all(by.className('dx-treeview-item'));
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
}
