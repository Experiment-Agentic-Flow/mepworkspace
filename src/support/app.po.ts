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
    return element(by.className('tab-title dx-template-wrapper dx-item-content dx-tab-content')).element(by.tagName('span')).getText();
  }

  getPlaceButton() {
    return element(by.className('ok_button'));
  }
  getCancelButton() {
    return element(by.className('cancel_button'));
  }

  getNoSelectText() {
    return element(by.className('no-select-text')).getText();
  }

}
