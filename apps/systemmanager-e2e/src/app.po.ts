/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, by, element } from 'protractor';

export class AppPage {
  navigateTo() {
    return browser.get(browser.baseUrl) as Promise<any>;
  }

  getDisciplineList() {
    return element(by.className('list1-area'));
  }

  getSystemTypeList() {
    return element(by.className('list2-area'));
  }

  getSystemNameCodeList() {
    return element(by.className('list3-area'));
  }

  getUserDefineSystemPropertiesComponent() {
    return element(by.tagName('hcworkspace-user-defined-sys-props'));
  }

  getInputButtons() {
    return element.all(by.className('input-area')).all(by.className('btn'));
  }

  getActionButtons() {
    return element.all(by.className('list3-action-buttons-area')).all(by.className('btn'));
  }

  getCancelButton() {
    return element(by.className('app-buttons-area'));
  }

  getSingleOptionListComponent() {
    return element.all(by.tagName('hcworkspace-single-option-list'));
  }

  getButtons() {
    return element.all(by.tagName('hcworkspace-button'));
  }
}
