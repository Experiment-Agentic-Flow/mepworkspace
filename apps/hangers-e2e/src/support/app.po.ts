/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, by, element } from 'protractor';

export class AppPage {
  readonly stringEmpty = '';

  navigateTo() {
    return browser.get(browser.baseUrl) as Promise<any>;
  }

  getSelectText() {
    return element(by.className('dx-item dx-buttongroup-item dx-item-content dx-buttongroup-item-content dx-buttongroup-first-item dx-shape-standard dx-button dx-button-normal dx-button-mode-outlined dx-widget dx-dropdownbutton-action dx-button-has-text dx-buttongroup-item-has-width')).element(by.className('dx-button-text'));
  }

  async getPleaseSelectPlaceholder(): Promise<string> {
    return await element(by.className('dx-dropdowneditor-input-wrapper dx-selectbox-container')).element(by.className('dx-placeholder')).getAttribute('data-dx_placeholder');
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

  getPleaseSelectVisible() {
    return element(by.className('dx-dropdowneditor-input-wrapper dx-selectbox-container')).element(by.className('dx-placeholder'));
  }

  getPleaseSelectInvisible() {
    return element(by.className('dx-dropdowneditor-input-wrapper dx-selectbox-container')).element(by.className('dx-placeholder dx-state-invisible'));
  }

  getDiametersDistances() {
    let input = element(by.tagName('label'));
    return input;
  }

  getDiameter() {
    return element(by.id('dx-col-1')).element(by.className('dx-datagrid-text-content dx-text-content-alignment-right dx-sort-indicator'));
  }

  getMaximalDistanceBetweenHangers() {
    return element(by.id('dx-col-2')).element(by.className('dx-datagrid-text-content'));
  }

  getDistributeWithEqualDistances() {
    return element(by.className('dx-checkbox-text'));
  }

  getDistanceFromFitting() {
    return element(by.className('textinput text test dx-field-label'));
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
    return element(by.className('dx-icon dx-icon-spindown'));
  }

  getPleaseSelectDropDownIcon() {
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
    return element(by.className('dx-overlay-wrapper dx-popup-wrapper dx-dropdownbutton-popup-wrapper'));
  }

  getSelectDropDownMenu_Invisible() {
    return element(by.className('dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-state-invisible'));
  }

  getSelectDropDownMenu_Options() {
    return element(by.className('dx-overlay-wrapper dx-popup-wrapper dx-dropdownbutton-popup-wrapper')).all(by.className('dx-item dx-list-item'));
  }

  getSelectDropDownMenu_ItemSelected() {
    return element(
      by.className(
        'dx-dropdowneditor-overlay dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-selectbox-popup dx-state-invisible'
      )
    ).element(by.className('dx-item dx-list-item dx-list-item-selected'));
  }

  getPleaseSelectDropDownMenu_notVisible() {
    return element(
      by.className(
        'dx-dropdowneditor-overlay dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-selectbox-popup dx-state-invisible'
      )
    );
  }

  getPleaseSelectDropDownMenu_Visible() {
    return element(by.className('dx-overlay-content dx-popup-normal dx-resizable'));
  }

  getPleaseSelectDropDownMenu_Invisible() {
    return element(by.className('dx-overlay-content dx-popup-normal dx-resizable dx-state-invisible'));
  }

  getPleaseSelectDropDownMenu_Options() {
    return element(by.className('dx-overlay-wrapper dx-dropdowneditor-overlay dx-popup-wrapper dx-dropdownlist-popup-wrapper dx-selectbox-popup-wrapper')).all(by.className('dx-item dx-list-item'));
  }

  getPleaseSelectDropDownMenu_ItemSelected() {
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
