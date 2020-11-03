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

  getSystemNameCode(selectedNumber: number) {
    return this.getSystemNameCodeList().get(selectedNumber);
  }

  getUserEditableProperty(selectedNumber: number, index: number) {
    return this.getSystemNameCode(selectedNumber)
      .all(by.className('item-property'))
      .get(index);
  }

  getCloseButton() {
    return element
      .all(by.className('app-buttons-area'))
      .all(by.className('btn'))
      .get(0);
  }

  getNewButton() {
    return this.getActionButtons().get(0);
  }

  getDeleteButton() {
    return this.getActionButtons().get(1);
  }

  getSaveButton() {
    return element(by.className('save-button')).element(by.className('btn btn-blue'));
  }

  getCancelButton() {
    return element(by.className('cancel-button')).element(by.className('btn btn-gray'));
  }

  getConfirmationButtonFromWarning() {
    return element(by.className('confirmation-button'));
  }

  getCancelButtonFromWarning() {
    return element(by.css('hcworkspace-button[label=Cancel]'));
  }

  getSystemNameInput() {
    return element(by.id('system-name-input'));
  }

  getSystemCodeInput() {
    return element(by.id('system-code-input'));
  }

  getListsPlaceholders() {
    return element.all(by.className('empty-list-placeholder'));
  }

  getSystemTypeListPlaceholder() {
    return element(by.className('system-type-list-area')).element(by.className('empty-list-placeholder'));
  }

  getSystemNameCodeListPlaceholder() {
    return element(by.className('system-name-code-list-area')).element(by.className('empty-list-placeholder'));
  }

  getSelectedSystemNameAndCode() {
    return element(by.className('system-name-code-list-area')).element(by.className('list-item selected preselected'));
  }
}
