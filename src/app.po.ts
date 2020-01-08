/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, by, element } from 'protractor';

export class AppPage {
  navigateTo() {
    return browser.driver.get(browser.baseUrl) as Promise<any>;
  }

  getTitleText() {
    return browser.getTitle();
  }

  getAvailableSolutionsLabel() {
    return element(by.className('filter-label')).getText();
  }

  getSelectedSolutionLabel() {
    return element(by.className('selected-label')).getText();
  }

  getGridContainer() {
    return element(by.id('gridContainer'));
  }

  getElementFromGridContainer() {
    return this.getGridContainer().all(by.className('dx-row'));
  }
}
