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

  getBreadcrumbs() {
    return this.page.locator('.navigation-breadcrumbs .breadcrumb');
  }

  getGridSelectionButtons() {
    return this.page.locator('.grid-selection-container .selection-button');
  }

  getAllCategories() {
    return this.page.locator('.categories-area .category-filter');
  }

  getCategoryChildren() {
    return this.page.locator('.dx-scrollview-content .category-child');
  }

  getAllFilters() {
    return this.page.locator('.filters-container .dx-field');
  }

  getAllButtons() {
    return this.page.locator('.container-selector-buttons .dx-widget');
  }

  getPlaceButton() {
    return this.page.locator('.container-selector-buttons .ok_button');
  }

  getCloseButton() {
    return this.page.locator('.container-selector-buttons .cancel_button');
  }

  getEntityList() {
    return this.page.locator('.dx-datagrid-table .dx-template-wrapper');
  }

  getDetailsList() {
    return this.page.locator('.grouped-properties .property-row-container');
  }

  async navigateByButtonsText(buttonsTexts: string[]) {
    for (const buttonText of buttonsTexts) {
      await this.page.locator('button', { hasText: buttonText }).click();
    }

    await this.delay(4000);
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

  async getErrorMessage() {
    return this.page.locator('.alert-container .span-message');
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
