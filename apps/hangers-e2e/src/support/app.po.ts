/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, by, element } from 'protractor';

export class AppPage {
  readonly stringEmpty = '';

  navigateTo() {
    return browser.get(browser.baseUrl) as Promise<any>;
  }

  async getSelectText(): Promise<string> {
    return await element(by.className('dx-placeholder')).getAttribute('data-dx_placeholder');
  }

  getHiddenValue() {
    let input = element(by.className('dx-dropdowneditor-input-wrapper dx-selectbox-container'))
      .all(by.tagName('input'))
      .getAttribute('value');
    return input;
  }

  getSelectionLabel() {
    return element(by.className('selection-label'));
  }

  getSelectVisible() {
    return element(by.className('dx-placeholder'));
  }

  getSelectInvisible() {
    return element(by.className('dx-placeholder dx-state-invisible'));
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
    return element(
      by.className('ok_button dx-button dx-button-default dx-button-mode-contained dx-widget dx-button-has-text')
    ).element(by.className('dx-button-text'));
  }

  getCancel() {
    return element(
      by.className('cancel_button dx-button dx-button-default dx-button-mode-contained dx-widget dx-button-has-text')
    ).element(by.className('dx-button-text'));
  }

  getSelectDropDownIcon() {
    return element(by.className('dx-dropdowneditor-icon'));
  }

  getSelectDropDownMenu_notVisible() {
    return element(
      by.className(
        'dx-dropdowneditor-overlay dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-selectbox-popup dx-state-invisible'
      )
    );
  }

  getSelectDropDownMenu_Visible() {
    return element(by.className('dx-overlay-content dx-popup-normal dx-resizable'));
  }

  getSelectDropDownMenu_Invisible() {
    return element(by.className('dx-overlay-content dx-popup-normal dx-resizable dx-state-invisible'));
  }

  getSelectDropDownMenu_Options() {
    return element.all(by.className('dx-item dx-list-item'));
  }

  getSelectDropDownMenu_ItemSelected() {
    return element(
      by.className(
        'dx-dropdowneditor-overlay dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-selectbox-popup dx-state-invisible'
      )
    ).element(by.className('dx-item dx-list-item dx-list-item-selected'));
  }

  getSelectCheckBox() {
    return element(by.id('exampleCheck1'));
  }
}
