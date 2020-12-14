/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, by, element } from 'protractor';

export class AppPage {

  readonly stringEmpty = '';

  navigateTo() {
    return browser.get(browser.baseUrl) as Promise<any>;
  }

  getSelectSystemsText() {
    return  element(by.className('dx-placeholder')).getAttribute('data-dx_placeholder');
  }

  getSelectSystemsVisible() {
    return  element(by.className('dx-placeholder'));
  }

  getSelectSystemsInvisible(){
    return  element(by.className('dx-placeholder dx-state-invisible'));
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
    return (element(by.className('ok_button dx-button dx-button-default dx-button-mode-contained dx-widget dx-button-has-text')).element(by.className('dx-button-text')));
  }

  getCancel() {
    return (element(by.className('cancel_button dx-button dx-button-default dx-button-mode-contained dx-widget dx-button-has-text')).element(by.className('dx-button-text')));
  }

  getSelectSystemsDropDownIcon() {
    return element(by.className('dx-dropdowneditor-icon'));
  }

  getSelectSystemsDropDownMenu_notVisible() {
    return element(by.className('dx-dropdowneditor-overlay dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-selectbox-popup dx-state-invisible'));
  }

  getSelectSystemsDropDownMenu_Visible() {
    return element(by.className('dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable'));
  }

  getSelectSystemsDropDownMenu_Invisible() {
    return element(by.className('dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable dx-state-invisible'));
  }

  getSelectSystemsDropDownMenu_Options() {
    return element.all(by.className('dx-item dx-list-item'));
  }

  getSelectCheckBox() {
    return element(by.id('exampleCheck1'));
  }

}
