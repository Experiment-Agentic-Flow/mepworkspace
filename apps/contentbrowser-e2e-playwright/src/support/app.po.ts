/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import config from '../../playwright.config';
import { Page } from '@playwright/test';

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

  delay(time: number) {
    return new Promise(function (resolve) {
      setTimeout(resolve, time);
    });
  }

  computeUrl(accessToken: string, page?: string, productType?: string, trimbleId?: string) {
    let url = page ? config.use.baseURL + page : config.use.baseURL;
    url += '?';
    url += accessToken ? 'e2etoken=' + accessToken + '&' : this.stringEmpty;
    url += productType ? 'producttype=' + productType + '&' : this.stringEmpty;
    url += trimbleId ? 'e2etrimbleid=' + trimbleId : this.stringEmpty;

    return url;
  }

  private async waitForLocator(className: string) {
    await this.page.waitForSelector(className);
    return this.page.locator(className);
  }

  async getBreadcrumbs() {
    return await this.waitForLocator('.navigation-breadcrumbs .breadcrumb');
  }

  async getGridSelectionButtons() {
    return await this.waitForLocator('.grid-selection-container .selection-button');
  }

  async getAllCategories() {
    return await this.waitForLocator('.categories-area .category-filter');
  }

  async getAllButtons() {
    return await this.waitForLocator('.container-selector-buttons .dx-widget');
  }

  async getPlaceButton() {
    return await this.waitForLocator('.container-selector-buttons .ok_button');
  }

  async getCloseButton() {
    return await this.waitForLocator('.container-selector-buttons .cancel_button');
  }

  async getDetailsList() {
    return await this.waitForLocator('.grouped-properties .property-row-container');
  }

  async getErrorMessage() {
    return await this.waitForLocator('.alert-container .span-message');
  }

  async getCategoryChildren() {
    return await this.waitForLocator('.dx-scrollview-content .category-child');
  }

  async getAllFilters() {
    return await this.waitForLocator('.filters-container .dx-field');
  }

  async getEntityList() {
    return await this.waitForLocator('.dx-datagrid-table .dx-template-wrapper');
  }

  async navigateByButtonsText(buttonsTexts: string[]) {
    for (const buttonText of buttonsTexts) {
      await this.page.locator('button', { hasText: buttonText }).click();
    }
  }

  async clickEnityListEntry(index: number) {
    await this.page.locator('.dx-datagrid-content tbody').nth(index).click();
  }

  async getErrorBorder() {
    const element = this.page.locator('.error');
    const borderStyle = await element.evaluate((el) => {
      return window.getComputedStyle(el).getPropertyValue('border');
    });
    return borderStyle;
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
}
