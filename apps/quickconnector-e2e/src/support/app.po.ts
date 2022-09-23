/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, by, element } from 'protractor';

export class AppPage {
  readonly stringEmpty = '';
  fetch = require('node-fetch');

  navigateTo(token: string, environment: string) {
    let url = browser.baseUrl + '?';
    url += environment ? `environment=${environment}&` : this.stringEmpty;
    url += token ? `e2etoken=${token}&`: this.stringEmpty;

    return browser.driver.get(url) as Promise<any>;
  }

  navigateToWrongUrl() {
    return browser.driver.get(`${browser.baseUrl}?wrongURL`) as Promise<any>;
  }

  getTitleText() {
    return browser.getTitle();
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
    return this.getElementFromGridContainer().get(index).element(by.className('desc-container'));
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

  getConnectionDetailContainer() {
    return element(by.className('qc-solution-details')).element(by.className('solution-container'));
  }

  getPropertyValuesFromDetailArea(index: any) {
    return this.getConnectionDetailContainer()
      .all(by.className('no-margin properties-div'))
      .get(index)
      .all(by.className('element-description'));
  }

  getErrorMessage() {
    return element(by.className('text-message')).element(by.className('span-message'));
  }

  getNoDataToDisplayLabel() {
    return element(by.className('dx-datagrid-nodata'));
  }

  getImageFromDetailArea() {
    return element(by.className('qc-solution-details')).element(by.tagName('img'));
  }

  getLoadingPanel(){
    return element(by.className('dx-loadpanel-wrapper'));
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
