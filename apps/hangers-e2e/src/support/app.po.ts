/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, by, element } from 'protractor';

export class AppPage {

  readonly stringEmpty = '';

  navigateTo() {
    return browser.get(browser.baseUrl) as Promise<any>;
  }

  getSelectSystems(i: number) {
    return element.all(by.className('btn')).get(i);
  }

  getRandomPreset1(i: number) {
    return element.all(by.className('preset form-control col-2')).get(i);
  }

  getDefaultPreset() {
    return element(by.css("_ngcontent-lnv-c12 for='exampleFormControlSelect1']"));
  }

  getTableLabels(i: number) {
    return element.all(by.className('thead-light')).get(i);
  }

  getDistributeWithEqualDistances() {
    return element(by.className('form-check-label'));
  }

  getDistanceFromFitting() {
    return element(by.css("_ngcontent-lnv-c13 for='id1']"));
  }

  getPlace() {
    return element(by.className('button place'));
  }

  getCancel() {
    return element(by.className('button cancel'));
  }

  getSelectSystemsDropDownIcon() {
    return element(by.className('btn dropdown-toggle dropdown-toggle-split'));
  }

  getSelectSystemsDropDownMenu_notVisible() {
    return element(by.className('dropdown-menu'));
  }

  getSelectSystemsDropDownMenu_Visible() {
    return element(by.className('dropdown-menu show'));
  }

  getSelectSystemsDropDownMenu_Options() {
    return element.all(by.className('dropdown-item'));
  }

  getSelectCheckBox() {
    return element(by.id('exampleCheck1'));
  }

}
