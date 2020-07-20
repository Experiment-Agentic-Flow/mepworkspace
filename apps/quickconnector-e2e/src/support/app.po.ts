/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, by, element } from 'protractor';

export class AppPage {
  //---------------Delete this after QC libs move---------------
  navigateTo() {
    return browser.get(browser.baseUrl) as Promise<any>;
  }

  getTitleText() {
    return element(by.css('hcworkspace-root h1')).getText() as Promise<string>;
  }
  //-------------------------------------------------------------

  //----------------Uncomment this after QC move-----------------
  // navigateTo() {
  //   return browser.driver.get(
  //     `${browser.baseUrl}?environment=e2e-testing`
  //   ) as Promise<any>;
  // }

  // getTitleText() {
  //   return browser.getTitle();
  // }
  //-------------------------------------------------------------

  navigateToWrongUrl() {
    return browser.driver.get(`${browser.baseUrl}?wrongURL`) as Promise<any>;
  }

  navigateToNoSolutionsUrl() {
    return browser.driver.get(`${browser.baseUrl}?environment=e2e-testing-no-solutions`) as Promise<any>;
  }

  getAvailableConnectionsLabel() {
    return element(by.className('filter-label'));
  }

  getSelectedConnectionLabel() {
    return element(by.className('selected-label'));
  }

  getGridContainer() {
    return element(by.id('gridContainer'));
  }

  getScrollableContainer() {
    return element(by.className('dx-scrollable-scroll-content'));
  }

  getElementFromGridContainer() {
    return this.getGridContainer().all(by.className('dx-row'));
  }

  getPropertiesFromGridContainer(index: any) {
    return this.getElementFromGridContainer()
      .get(index)
      .element(by.className('desc-container'));
  }

  getNoSelectTextSpan() {
    return element(by.className('no-select-text'));
  }

  getTextFromNoSelectTextSpan() {
    return this.getNoSelectTextSpan().getText();
  }

  getConnectButton() {
    return element(by.className('ok_button'));
  }

  getCancelButton() {
    return element(by.className('cancel_button'));
  }

  getConnectButtonText() {
    return this.getConnectButton().getText();
  }

  getCancelButtonText() {
    return this.getCancelButton().getText();
  }

  getConnectButtonEnabledProperty() {
    return this.getConnectButton().isEnabled();
  }

  getCancelButtonEnabledProperty() {
    return this.getCancelButton().isEnabled();
  }

  getConnectionDetailContainer() {
    return element(by.className('solution-details')).element(by.className('solution-container'));
  }

  getPropertyValuesFromDetailArea(index: any) {
    return this.getConnectionDetailContainer()
      .all(by.className('flex-row'))
      .get(index)
      .all(by.className('prop-description'));
  }

  getErrorMessage() {
    return element(by.className('text-message'));
  }

  getNoDataToDisplayLabel() {
    return element(by.className('dx-datagrid-nodata'));
  }

  getImageFromDetailArea() {
    return element(by.className('solution-details')).element(by.tagName('img'));
  }
}
