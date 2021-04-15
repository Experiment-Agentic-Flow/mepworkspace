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

  async getPresetPlaceholder(): Promise<string> {
    return await element(by.className('dx-dropdowneditor-input-wrapper dx-selectbox-container')).element(by.className('dx-placeholder dx-state-invisible')).getAttribute('data-dx_placeholder');
  }

  async getHiddenValue(): Promise<string> {
    let input = element(by.className('dx-dropdowneditor-input-wrapper dx-selectbox-container'))
      .all(by.tagName('input'))
      .getAttribute('value');
    return input;
  }

  getSelectionLabel() {
    return element(by.className('selection-label'));
  }

  getPresetPresent() {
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

  getDistributeWithEqualDistancesIcon() {
    return element(by.className('dx-checkbox-icon'));
  }

  async getDistributeWithEqualDistancesClickedON(): Promise<string> {
    return await element(by.className('text dx-show-invalid-badge dx-checkbox dx-checkbox-has-text dx-widget dx-datagrid-checkbox-size dx-state-focused dx-checkbox-checked dx-state-hover')).element(by.tagName('input')).getAttribute('value');
  }

  async getDistributeWithEqualDistancesClickedOFF(): Promise<string> {
    return await element(by.className('text dx-show-invalid-badge dx-checkbox dx-checkbox-has-text dx-widget dx-datagrid-checkbox-size dx-state-focused dx-state-hover')).element(by.tagName('input')).getAttribute('value');
  }

  async getDistributeWithEqualDistancesHoverON(): Promise<string> {
    return await element(by.className('text dx-show-invalid-badge dx-checkbox dx-checkbox-has-text dx-widget dx-datagrid-checkbox-size dx-state-hover')).element(by.tagName('input')).getAttribute('value');
  }

  async getDistributeWithEqualDistancesHoverOFF(): Promise<string> {
    return await element(by.className('text dx-show-invalid-badge dx-checkbox dx-checkbox-has-text dx-widget dx-datagrid-checkbox-size')).element(by.tagName('input')).getAttribute('value');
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

  getPresetDropDownIcon() {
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

  getSelectDropDownMenu_HoverOption() {
    return element(by.className('dx-overlay-wrapper dx-popup-wrapper dx-dropdownbutton-popup-wrapper')).element(by.className('dx-item dx-list-item dx-state-hover'));
  }

  getSelectDropDownMenu_ItemSelected() {
    return element(
      by.className(
        'dx-dropdowneditor-overlay dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-selectbox-popup dx-state-invisible'
      )
    ).element(by.className('dx-item dx-list-item dx-list-item-selected'));
  }

  getPresetDropDownMenu_notVisible() {
    return element(
      by.className(
        'dx-dropdowneditor-overlay dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-selectbox-popup dx-state-invisible'
      )
    );
  }

  getPresetDropDownMenu_Visible() {
    return element(by.className('dx-overlay-content dx-popup-normal dx-resizable'));
  }

  getPresetDropDownMenu_Invisible() {
    return element(by.className('dx-overlay-content dx-popup-normal dx-resizable dx-state-invisible'));
  }

  getPresetDropDownMenu_Options() {
    return element(by.className('dx-overlay-wrapper dx-dropdowneditor-overlay dx-popup-wrapper dx-dropdownlist-popup-wrapper dx-selectbox-popup-wrapper')).all(by.className('dx-item dx-list-item'));
  }

  getPresetDropDownMenu_HoverOption() {
    return element(by.className('dx-overlay-wrapper dx-dropdowneditor-overlay dx-popup-wrapper dx-dropdownlist-popup-wrapper dx-selectbox-popup-wrapper')).element(by.className('dx-item dx-list-item dx-state-hover'));
  }

  async getPresetSelectedOptions(): Promise<string> {
    return element(by.className('dx-dropdowneditor-overlay dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-selectbox-popup dx-state-invisible')).all(by.className('dx-item dx-list-item')).getAttribute('aria-selected');
  }

  getPresetTableDiameterValues(){
    return element(by.className('dx-datagrid-rowsview dx-datagrid-nowrap dx-scrollable dx-visibility-change-handler dx-scrollable-both dx-scrollable-simulated')).element(by.className('dx-datagrid-table dx-datagrid-table-fixed')).all(by.className('header-text-diameter'));
  }

  getPresetTableMaximalDistanceValues(){
    return element(by.className('dx-datagrid-rowsview dx-datagrid-nowrap dx-scrollable dx-visibility-change-handler dx-scrollable-both dx-scrollable-simulated')).element(by.className('dx-datagrid-table dx-datagrid-table-fixed')).all(by.className('header-text'));
  }

  getPreset(){
    return element(by.className('dx-datagrid-rowsview dx-datagrid-nowrap dx-scrollable dx-visibility-change-handler dx-scrollable-both dx-scrollable-simulated')).element(by.className('dx-scrollable-scroll'));
  }


  getPresetDropDownMenu_ItemSelected() {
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
