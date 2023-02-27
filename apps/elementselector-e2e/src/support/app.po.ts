/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import config from '../../playwright.config';
import { Locator, Page } from '@playwright/test';

export class AppPage {
  readonly stringEmpty = '';
  readonly fittingId ="#fitting-select";
  readonly shapeId="#shape-select";
  readonly disciplineId="#discipline-select"
  readonly url: string;
  readonly username: string;
  readonly password: string;
  page: Page;
  fetch = require('node-fetch');

  constructor(url: string, username: string, password: string) {
    this.url = url;
    this.username = username;
    this.password = password;
  }

  set setPage(page: Page) {
    this.page = page;
  }

  computeUrl(
    accessToken: string,
    page?: string,
    openMode?: string,
    trimbleId?: string,
    editMode?: string,
    discipline?:string,
    shape?:string,
    batchChangeProperties?: any
  ) {
    let url = page ? config.use.baseURL + page : config.use.baseURL;
    url += '?';
    url += accessToken ? 'e2etoken=' + accessToken + '&' : this.stringEmpty;
    url += openMode ? 'openmode=' + openMode + '&' : this.stringEmpty;
    url += trimbleId ? 'e2etrimbleid=' + trimbleId + '&' : this.stringEmpty;
    url += editMode ? 'editmode=' + editMode + '&' : this.stringEmpty;   
    url += discipline ? 'discipline=' + discipline + '&' : this.stringEmpty;
    url += shape ? 'shape=' + shape + '&' : this.stringEmpty;
    for (const [key, value] of Object?.entries(batchChangeProperties ?? {})) {
      url += key + '=' + value + '&';
    }
    return url;
  }

  async navigateToUrl(url: string) {
    await this.page.goto(url);
    this.page.on('response', async (response) => {
      if (response.status() === 401) {
        await this.page.goto(url);
      }
    });
  }

  async close() {
    await this.page.close();
  }

  async getAccessToken() {
    const jsonContent = {
      username: `${this.username}`,
      password: `${this.password}`,
    };

    const result = await this.fetch(`${this.url}authentications/v3/Authentication/testing/`, {
      method: 'POST',
      body: JSON.stringify(jsonContent),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    return result.json();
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

  async selectAndDeselect(locator: Locator) {
    await locator.click();
    await locator.click();
  }

  async clickAway() {
    return (await this.waitForLocator('.filter-list')).click();
  }

  async pressKey(key: string) {
    this.page.keyboard.press(key);
  }

  createExactMatch(name: string) {
    return new RegExp(`^${name}$`);
  }

  // discipline, shape, fittings filters

  async getFilters() {
    await this.getProductLines();
    return await this.waitForLocator('.filter-list .dx-field');
  }

  async getFilter(id:string) {
    return await this.waitForLocator(id);
  }

  async getFilterInput(id:string) {
    return await this.waitForLocator(`${id} .dx-texteditor-container input`);
  }

  async getAllFilterItems() {
    return await this.waitForLocator('.dx-popup-wrapper .dx-item.dx-list-item');
  }

  async getFittingsSelectBox() {
    return await this.waitForLocator('dx-select-box#fitting-select');
  }

  async clickFittingsClearButton() {
    const clearButton = await this.waitForLocator('#fitting-select .dx-clear-button-area');
    await clearButton.click();
  }

  async selectFilterItemByName(name: any) {
    await this.page
      .locator('.dx-popup-wrapper .dx-item.dx-list-item', {
        has: this.page.locator('.dx-item-content', { hasText: name }),
      })
      .click();
  }

  // buttons

  async getTooltip() {
    return (await this.waitForLocator('.tooltip-style')).first();
  }

  async getDiameterSign() {
    return await this.waitForLocator('#diameterSign1');
  }

  async getPlaceButton() {
    return (await this.waitForLocator('#container-selector-buttons #primary-button'));
  }

  async getCloseButton() {
    return (await this.waitForLocator('#container-selector-buttons #second-button'));
  }

  // product lines and properties

  async getAllSelectedProperties() {
    return await this.waitForLocator('.dx-list-item-selected');
  }

  async getSelectedProperty(index: number) {
    const properties = await this.getPropertiesList(index);
    return properties.locator('.dx-list-item-selected');
  }

  async getProductLines() {
    return await this.waitForLocator('li.dx-treeview-node:not(.dx-treeview-node-is-leaf)');
  }

  async getProductLine(index: number) {
    return (await this.getProductLines()).nth(index).locator('.dx-item').first();
  }

  async getProductLineByName(name: any) {
  return  (await this.getProductLines())
      .locator('.dx-item', {
        has: this.page.locator('.dx-item-content').locator('span', {hasText:name}),
      });
  }

  async getSelectedProductLine() {
    return await this.waitForLocator('.selected-tree-item');
  }

  async getProductLineSubcategories() {
    return await this.waitForLocator('.dx-treeview-node-container .dx-treeview-node-container-opened');
  }

  async getProductLineSubcategory(index: number) {
    return (await this.getProductLineSubcategories()).nth(index);
  }

  getProductLineInput() {
    return this.page
      .locator('#tree-view-form', { has: this.page.locator('label', { hasText: 'Product line' }) })
      .locator('input');
  }

  async getProductLineInputValue() {
    const input = this.getProductLineInput();
    return await input.inputValue();
  }

  async getProductLineItems() {
    return await this.waitForLocator('#tree-view-list .dx-treeview-node-is-leaf span');
  }

  async getNoOfProperties() {
    const properties = await this.waitForLocator('#property-content');
    return await properties.count();
  }

  async getPropertiesList(index: number) {
    return await this.waitForLocator('#property-list' + index);
  }

  async getAllPropertiesListElements(index: number) {
    return await this.waitForLocator('#property-list' + index + ' .dx-item');
  }

  async getEnabledPropertiesListElements(index: number) {
    return await this.waitForLocator('#property-list' + index + ' .dx-item:not(.dx-state-disabled) .dx-item-content');
  }

  async getDisabledPropertiesListElements(index: number) {
    return await this.waitForLocator('#property-list' + index + ' .dx-item.dx-state-disabled');
  }

  async getFirstEnabledPropertyOfColumn(index: number) {
    return (await this.getEnabledPropertiesListElements(index)).first();
  }

  async getProductLinesLoadingScreen() {
    return await this.waitForLocator('#tree-view-loadingscreen');
  }

  async getSelectablePropsLoadingScreen(index: number) {
    return await this.waitForLocator('#loadingscreen-selectableProps' + index);
  }

  async selectFirstPropertyOfColumn(index: number) {
    const firstProperty = await this.getFirstEnabledPropertyOfColumn(index);
    await firstProperty.click();
  }

  async selectFirstProductLineFromManufacturer(nameOfManufacturer: string) {
    const firstProductLine = await this.getProductLineByName(this.createExactMatch(nameOfManufacturer));
      await firstProductLine.click();

      const firstProductLineSubcategory = await this.getProductLineSubcategory(0);
      await firstProductLineSubcategory.click();
  }

  async selectFirstElementDimensionProperties(noOfProperties: number) {
    for (let i = 0; i < noOfProperties; i++) {
      await this.selectFirstPropertyOfColumn(i);
    }
  }

  async selectProperties(noOfProperties: number) {
    const firstProductLine = await this.getProductLine(0);
    await firstProductLine.click();

    const firstProductLineSubcategory = await this.getProductLineSubcategory(0);
    await firstProductLineSubcategory.click();

    await this.selectFirstElementDimensionProperties(noOfProperties);
  }

  async getPropertyTextbox(index: number) {
    return (await this.waitForLocator('hcworkspace-properties-table dx-text-box')).nth(index);
  }

  async getPropertyTextboxInput(index: number) {
    const textbox = await this.getPropertyTextbox(index);
    return textbox.locator('input');
  }

  async getSearchBox(index: number) {
    return (await this.waitForLocator('.dx-list-search')).nth(index);
  }

  // warning and error

  async getWarning() {
    return await this.waitForLocator('.alert-dismissible.warning');
  }

  async getError() {
    return await this.waitForLocator('.alert-dismissible.error');
  }

  // placeholder text
  async getPlaceholderText(index:number) {
    return (await this.waitForLocator('#shell-properties-table .dx-empty-message')).nth(index);
  }
}
