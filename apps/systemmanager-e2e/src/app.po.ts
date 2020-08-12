/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, by, element } from 'protractor';

export class AppPage {
  navigateTo() {
    return browser.get(browser.baseUrl) as Promise<any>;
  }

  getDisciplineList() {
    return element(by.className('discipline-list-area')).all(by.className('list-item'));
  }

  getSystemTypeList() {
    return element(by.className('system-type-list-area')).all(by.className('list-item'));
  }

  getSystemNameCodeList() {
    return element(by.className('system-name-code-list-area')).all(by.className('list-item'));
  }

  getInputButtons() {
    return element.all(by.className('input-area')).all(by.className('btn'));
  }

  getActionButtons() {
    return element.all(by.className('action-buttons-area')).all(by.className('btn'));
  }

  getCloseButton() {
    return element
      .all(by.className('app-buttons-area'))
      .all(by.className('btn'))
      .get(0);
  }

  getUserDefineSystemPropertiesComponent() {
    return element(by.tagName('hcworkspace-user-defined-sys-props'));
  }

  getSingleOptionListComponent() {
    return element.all(by.tagName('hcworkspace-single-option-list'));
  }

  getButtons() {
    return element.all(by.tagName('hcworkspace-button'));
  }

  getDiscipline(selectedNumber: number) {
    return this.getDisciplineList().get(selectedNumber);
  }

  getSystemType(selectedNumber: number) {
    return this.getSystemTypeList().get(selectedNumber);
  }

  getSystemNameInput() {
    return element(by.id('system-name-input'));
  }

  getSystemCodeInput() {
    return element(by.id('system-code-input'));
  }

  getNewButton() {
    return this.getActionButtons().get(0);
  }

  getDeleteButton() {
    return this.getActionButtons().get(1);
  }
}
