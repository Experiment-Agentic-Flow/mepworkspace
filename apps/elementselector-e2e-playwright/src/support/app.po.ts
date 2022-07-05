/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import config from '../../playwright.config';
import { Locator, Page } from '@playwright/test';

export class AppPage {
  readonly stringEmpty = '';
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

  computeUrl(accessToken: string, page?: string, productType?: string, trimbleId?: string) {
    let url = page ? config.use.baseURL + page : config.use.baseURL;
    url += '?';
    url += accessToken ? 'e2etoken=' + accessToken + '&' : this.stringEmpty;
    url += productType ? 'openmode=' + productType + '&' : this.stringEmpty;
    url += trimbleId ? 'e2etrimbleid=' + trimbleId : this.stringEmpty;

    return url;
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

  // getters
  async getDisciplineFilterInput() {
    return await this.waitForLocator('#discipline .dx-texteditor-container input');
  }

  async getFilters() {
    await this.getProductLineList();
    return await this.waitForLocator('.filter-list .dx-field');
  }


  async getFittingFilterInput() {
    return await this.waitForLocator('#fiiting .dx-texteditor-container input');
  }

  async getShapeFilter() {
    return await this.waitForLocator('#shape');
  }

  async getFittingFilter() {
    return await this.waitForLocator('#fiiting ');
  }

  async getTooltipMessageBox() {
    return await this.waitForLocator('.tooltip-style');
  }

  async getDiameterSign() {
    return await this.waitForLocator('#diameterSign1');
  }

  async getPlaceButton() {
    return (await this.waitForLocator('.container-selector-buttons dx-button')).first();
  }

  async getCloseButton() {
    return (await this.waitForLocator('.container-selector-buttons dx-button')).nth(1);
  }

  async getProductLineList() {
    return await this.waitForLocator('.dx-treeview-node');
  }

  async getProductLineListSubcategories() {
    return await this.waitForLocator('.dx-treeview-node-container .dx-treeview-node-container-opened');
  }

  async getTreeView() {
    return await this.waitForLocator('dx-tree-view');
  }

  async getPropertyListElements(index: number) {
    return await this.waitForLocator('#property-list' + index + ' .dx-item:not(.dx-state-disabled)');
  }

  async getPropertyList(index: number) {
    return await this.waitForLocator('#property-list' + index);
  }

  async getSearchBox(index: number) {
    return (await this.waitForLocator('.dx-list-search')).nth(index);
  }

  async clickAway() {
    return (await this.waitForLocator('.filter-list')).click();
  }

  async wait() {
    return (await this.waitForLocator('.filter-lisst')).click();
  }

  async pressKey(key: string) {
    this.page.keyboard.press(key);
  }

  async selectFirstElementFromEveryPickbox() {
    const firstProductLine = (await this.getProductLineList()).first();
    await firstProductLine.click();

    const firstProductLineSubcategory = (await this.getProductLineListSubcategories()).first();
    await firstProductLineSubcategory.click();

    const firstType = (await this.getPropertyListElements(0)).first();
    await firstType.click();

    const firstEnabledIncomingProperty = (await this.getPropertyListElements(1)).first();
    await firstEnabledIncomingProperty.click();

    const firstEnabledOutgoingProperty = (await this.getPropertyListElements(2)).first();
    await firstEnabledOutgoingProperty.click();
  }
}
