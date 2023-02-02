/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import config from '../../playwright.config';
import { Locator, Page } from '@playwright/test';

export class AppPage {
  page: Page;
  readonly stringEmpty = '';
  pageObject: any;

  set setPage(page: Page) {
    this.page = page;
  }

  computeUrl(
    page?: string
  ):string {
    let url = page ? config.use.baseURL + page : config.use.baseURL;
  
    return url;
  }

  async navigateTo(url:string) {
    await this.page.goto(url);
    this.page.on('response', async (response) => {
      if (response.status() === 401) {
        await this.page.goto(url);
      }
    });
  }

  private async waitForLocator(className: string) {
    await this.page.waitForSelector(className);
    return this.page.locator(className);
  }
  
  async getCssProperty(locator: Locator, cssPropertyName: string) {
    const cssProperty = await locator.evaluate((el, cssPropertyName) => {
      return window.getComputedStyle(el).getPropertyValue(cssPropertyName);
    }, cssPropertyName);
    return cssProperty;
  }

  async getSelectText() {
    return await this.waitForLocator('.dx-item dx-buttongroup-item dx-item-content dx-buttongroup-item-content dx-buttongroup-first-item dx-shape-standard dx-button dx-button-normal dx-button-mode-outlined dx-widget dx-dropdownbutton-action dx-button-has-text dx-buttongroup-item-has-width .dx-button-text');
  }

  async getPresetPlaceholder() {
    return await this.waitForLocator('.dx-dropdowneditor-input-wrapper dx-selectbox-container .dx-placeholder dx-state-invisible .data-dx_placeholder');
  }

  async getHiddenValue() {
    return await this.waitForLocator('.dx-dropdowneditor-input-wrapper dx-selectbox-container .input .value');
  }

  async getSelectionLabel() {
    return await this.waitForLocator('.dx-field');
  }

  async getPresetPresent() {
    return await this.waitForLocator('.dx-dropdowneditor-input-wrapper dx-selectbox-container .dx-placeholder dx-state-invisible');
  }

  async getDiametersDistances() {
    return await this.waitForLocator('.label');
  }

  async getDiameter() {
    return await this.waitForLocator('.dx-col-1 .dx-datagrid-text-content dx-text-content-alignment-right dx-sort-indicator');
  }

  async getMaximalDistanceBetweenHangers() {
    return await this.waitForLocator('.dx-col-2 .dx-datagrid-text-content');
  }

  async getDistributeWithEqualDistances() {
    return await this.waitForLocator('.dx-checkbox-text');
  }

  async getDistributeWithEqualDistancesIcon() {
    return await this.waitForLocator('.dx-checkbox-icon');
  }

  async getDistributeWithEqualDistancesClickedON() {
    return await this.waitForLocator('.text dx-checkbox dx-checkbox-has-text dx-widget dx-datagrid-checkbox-size dx-state-focused dx-checkbox-checked dx-state-hover .input .value');
  }

  async getDistributeWithEqualDistancesClickedOFF() {
    return await this.waitForLocator('.text dx-checkbox dx-checkbox-has-text dx-widget dx-datagrid-checkbox-size dx-state-focused dx-state-hover .input .value');
  }

  async getDistributeWithEqualDistancesHoverON() {
    return await this.waitForLocator('.text dx-checkbox dx-checkbox-has-text dx-widget dx-datagrid-checkbox-size dx-state-hover .input .value');
  }

  async getDistributeWithEqualDistancesHoverOFF() {
    return await this.waitForLocator('.text dx-checkbox dx-checkbox-has-text dx-widget dx-datagrid-checkbox-size .input .value');
  }

  async getDistanceFromFitting() {
    return await this.waitForLocator('.textinput text test dx-field-label');
  }

  async getPlace() {
    return await this.waitForLocator('.container-selector-buttons .ok_button');
  }

  async getCancel() {
    return await this.waitForLocator('.container-selector-buttons .cancel_button');
  }

  async getSelectDropDownIcon() {
    return await this.waitForLocator('.dx-icon dx-icon-spindown');
  }

  async getPresetDropDownIcon() {
    return await this.waitForLocator('.dx-dropdowneditor-icon');
  }

  async getSelectDropDownMenu_notVisible() {
    return await this.waitForLocator('.dx-dropdowneditor-overlay dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-selectbox-popup dx-state-invisible');
  }

  async getSelectDropDownMenu_Visible() {
    return await this.waitForLocator('dx-overlay-wrapper dx-popup-wrapper dx-dropdownbutton-popup-wrapper');
  }

  async getSelectDropDownMenu_Invisible() {
    return await this.waitForLocator('dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-state-invisible');
  }

  async getSelectDropDownMenu_Options() {
    return await this.waitForLocator('dx-overlay-wrapper dx-popup-wrapper dx-dropdownbutton-popup-wrapper .dx-item dx-list-item');
  }

  async getSelectDropDownMenu_HoverOption() {
    return await this.waitForLocator('dx-overlay-wrapper dx-popup-wrapper dx-dropdownbutton-popup-wrapper .dx-item dx-list-item dx-state-hover');
  }

  async getSelectDropDownMenu_ItemSelected() {
    return await this.waitForLocator('dx-dropdowneditor-overlay dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-selectbox-popup dx-state-invisible .dx-item dx-list-item dx-list-item-selected');
  }

  async getPresetDropDownMenu_notVisible() {
    return await this.waitForLocator('dx-dropdowneditor-overlay dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-selectbox-popup dx-state-invisible');
  }

  async getPresetDropDownMenu_Visible() {
    return await this.waitForLocator('dx-overlay-content dx-popup-normal dx-resizable');
  }

  async getPresetDropDownMenu_Invisible() {
    return await this.waitForLocator('dx-overlay-content dx-popup-normal dx-resizable dx-state-invisible');
  }

  async getPresetDropDownMenu_Options() {
    return await this.waitForLocator('dx-overlay-wrapper dx-dropdowneditor-overlay dx-popup-wrapper dx-dropdownlist-popup-wrapper dx-selectbox-popup-wrapper .dx-item dx-list-item');
  }

  async getPresetDropDownMenu_HoverOption() {
    return await this.waitForLocator('dx-overlay-wrapper dx-dropdowneditor-overlay dx-popup-wrapper dx-dropdownlist-popup-wrapper dx-selectbox-popup-wrapper .dx-item dx-list-item dx-state-hover');
  }

  async getPresetSelectedOptions() {
    return await this.waitForLocator('dx-dropdowneditor-overlay dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-selectbox-popup dx-state-invisible .dx-item dx-list-item .aria-selected');
  }

  async getPresetTableDiameterValues(){
    return await this.waitForLocator('dx-datagrid-rowsview dx-datagrid-nowrap dx-scrollable dx-visibility-change-handler dx-scrollable-both dx-scrollable-simulated .dx-datagrid-table dx-datagrid-table-fixed .header-text-diameter');
  }

  async getPresetTableMaximalDistanceValues(){
    return await this.waitForLocator('dx-datagrid-rowsview dx-datagrid-nowrap dx-scrollable dx-visibility-change-handler dx-scrollable-both dx-scrollable-simulated .dx-datagrid-table dx-datagrid-table-fixed .header-text');
  }

  async getPreset(){
    return await this.waitForLocator('dx-datagrid-rowsview dx-datagrid-nowrap dx-scrollable dx-visibility-change-handler dx-scrollable-both dx-scrollable-simulated .dx-scrollable-scroll');
  }


  async getPresetDropDownMenu_ItemSelected() {
    return await this.waitForLocator('dx-dropdowneditor-overlay dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-selectbox-popup dx-state-invisible .dx-item dx-list-item dx-list-item-selected');
  }

  async getSelectCheckBox() {
    return await this.waitForLocator('#exampleCheck1');
  }
}
