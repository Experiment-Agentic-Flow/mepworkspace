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

  computeUrl(page?: string): string {
    let url = page ? config.use.baseURL + page : config.use.baseURL;

    return url;
  }

  async navigateTo(url: string) {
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
    return await (await this.waitForLocator('.dx-button-text')).nth(0);
  }

  async getPresetPlaceholder() {
    const elements = await this.page.$$('.dx-placeholder');
    return await elements[0].getAttribute('data-dx_placeholder');
  }

  async getSelectDropDownMenu_Visible() {
    return await this.waitForLocator('.dx-popup-content.dx-dropdownbutton-content');
  }

  async getSelectDropDownMenu_Invisible() {
    return await this.page.locator(
      '.dx-overlay-content.dx-popup-normal.dx-resizable.dx-popup-flex-height.dx-state-invisible'
    );
  }

  async getHiddenValue() {
    return await this.page
      .locator('.dx-dropdowneditor-input-wrapper.dx-selectbox-container input[type=hidden]')
      .getAttribute('value');
  }

  async getSelectionLabel() {
    return await this.waitForLocator('.dx-field');
  }

  async getPresetPresent() {
    const placeholderLocator = this.page.locator(
      '.dx-dropdowneditor-input-wrapper.dx-selectbox-container .dx-texteditor-input-container .dx-placeholder'
    );
    const placeholderText = await placeholderLocator.getAttribute('data-dx_placeholder');

    return placeholderText;
  }

  async getDiametersDistances() {
    return await this.page.locator('label');
  }

  async getDiameter() {
    return await this.waitForLocator('.dx-sort-indicator');
  }

  async getMaximalDistanceBetweenHangers() {
    return await (await this.waitForLocator('.dx-datagrid-text-content')).nth(1);
  }

  async getDistributeWithEqualDistances() {
    return await this.waitForLocator('.dx-checkbox-text');
  }

  async getDistributeWithEqualDistancesIcon() {
    return await this.waitForLocator('.dx-checkbox-icon');
  }

  async getDistributeWithEqualDistancesClickedON() {
    const elements = await this.page.$$('.text input');
    return await elements[0].getAttribute('value');
  }

  async getDistributeWithEqualDistancesClickedOFF() {
    const element = await this.page.waitForSelector('.text');
    await element.click();
    await element.click();

    const elements = await this.page.$$('.text input');
    return await elements[0].getAttribute('value');
  }

  async getDistributeWithEqualDistancesHoverON() {
    const elements = await this.page.$$('.text input');
    return await elements[0].getAttribute('value');
  }

  async getDistributeWithEqualDistancesHoverOFF() {
    const elements = await this.page.$$('.text input');
    return await elements[0].getAttribute('value');
  }

  async getDistanceFromFitting() {
    return await this.waitForLocator('.textinput.text.test.dx-field-label');
  }

  async getPlace() {
    return await this.waitForLocator('.container-selector-buttons .ok_button');
  }

  async getCancel() {
    return await this.waitForLocator('.container-selector-buttons .cancel_button');
  }

  async getSelectDropDownIcon() {
    return await this.waitForLocator('.dx-icon.dx-icon-spindown');
  }

  async getPresetDropDownIcon() {
    return await this.waitForLocator('.dx-dropdowneditor-icon');
  }

  async getSelectDropDownMenu_notVisible() {
    return await this.waitForLocator(
      '.dx-dropdowneditor-overlay dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-selectbox-popup dx-state-invisible'
    );
  }

  async getSelectDropDownMenu_Options() {
    const elements = await this.page.$$('.dx-list-item');
    return elements;
  }

  async getSelectDropDownMenu_HoverOption() {
    return await this.waitForLocator('.dx-dropdownlist-popup-wrapper .dx-item.dx-list-item:not(.dx-state-hover)');
  }

  async getSelectDropDownMenu_ItemSelected() {
    return await this.waitForLocator(
      'dx-dropdowneditor-overlay dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-selectbox-popup dx-state-invisible .dx-item dx-list-item dx-list-item-selected'
    );
  }

  async getPresetDropDownMenu_notVisible() {
    return await this.waitForLocator(
      'dx-dropdowneditor-overlay dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-selectbox-popup dx-state-invisible'
    );
  }

  async getPresetDropDownMenu_Visible() {
    return await this.waitForLocator('.dx-dropdown');
  }

  async getPresetDropDownMenu_Invisible() {
    return await this.waitForLocator('.dx-overlay-content dx-popup-normal.dx-resizable.dx-state-invisible');
  }

  async getPresetDropDownMenu_Options() {
    const elements = await this.page.$$('.dx-list-item');
    return elements;
  }

  async getPresetDropDownMenu_HoverOption() {
    return await this.waitForLocator(
      '.dx-overlay-wrapper.dx-dropdowneditor-overlay.dx-popup-wrapper.dx-dropdownlist-popup-wrapper.dx-selectbox-popup-wrapper .dx-item.dx-list-item'
    );
  }

  async getPresetSelectedOptions() {
    const options = await this.page
      .locator('.dx-dropdowneditor-overlay')
      .locator('.dx-item.dx-list-item')
      .evaluateAll((elements) => {
        return elements
          .filter((element: any) => element.getAttribute('aria-selected') !== '') // remove empty strings
          .map((element: any) => element.getAttribute('aria-selected'));
      });
    return options;
  }

  async getPresetTableDiameterValues() {
    return await this.waitForLocator(
      '.dx-datagrid-rowsview.dx-datagrid-nowrap.dx-scrollable.dx-visibility-change-handler.dx-scrollable-both.dx-scrollable-simulated .dx-datagrid-table.dx-datagrid-table-fixed .header-text-diameter'
    );
  }

  async getPresetTableMaximalDistanceValues() {
    return await this.waitForLocator(
      '.dx-datagrid-rowsview.dx-datagrid-nowrap.dx-scrollable.dx-visibility-change-handler.dx-scrollable-both.dx-scrollable-simulated .dx-datagrid-table.dx-datagrid-table-fixed .header-text'
    );
  }

  async getPreset() {
    return await this.waitForLocator(
      'dx-datagrid-rowsview dx-datagrid-nowrap dx-scrollable dx-visibility-change-handler dx-scrollable-both dx-scrollable-simulated .dx-scrollable-scroll'
    );
  }

  async getPresetDropDownMenu_ItemSelected() {
    return await this.waitForLocator(
      'dx-dropdowneditor-overlay dx-overlay dx-popup dx-widget dx-visibility-change-handler dx-selectbox-popup dx-state-invisible .dx-item dx-list-item dx-list-item-selected'
    );
  }

  async getSelectCheckBox() {
    return await this.waitForLocator('#exampleCheck1');
  }

  async checkLocatorPresent() {
    return await this.page.waitForSelector(
      '.dx-datagrid-rowsview.dx-datagrid-nowrap.dx-scrollable.dx-visibility-change-handler.dx-scrollable-both.dx-scrollable-simulated',
      { state: 'visible' }
    );
  }
}
