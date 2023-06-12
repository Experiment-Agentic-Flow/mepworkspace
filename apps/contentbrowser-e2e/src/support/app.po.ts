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

  computeUrl(
    accessToken: string,
    page?: string,
    productType?: string,
    trimbleId?: string,
    editMode?: string,
    componentGroup?: string
  ) {
    let url = page ? config.use.baseURL + page : config.use.baseURL;
    url += '?';
    url += accessToken ? 'e2etoken=' + accessToken + '&' : this.stringEmpty;
    url += productType ? 'producttype=' + productType + '&' : this.stringEmpty;
    url += componentGroup ? 'componentgroup=' + componentGroup + '&' : this.stringEmpty;
    url += trimbleId ? 'e2etrimbleid=' + trimbleId + '&' : this.stringEmpty;
    url += editMode ? 'editmode=' + editMode : this.stringEmpty;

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

  // getters
  async getBreadcrumbs() {
    return await this.waitForLocator('#selector-breadcrumb .breadcrumb');
  }

   // getters
   async getListLabel() {
    return await this.waitForLocator('#entity-filter-label');
  }


  async getNavbar() {
    return await this.waitForLocator('mep-navbar-selector');
  }

  async getGridSelectionButtons() {
    return await this.waitForLocator('#app-grid-selection .selection-button');
  }

  async getAllCategories() {
    return await this.waitForLocator('.categories-area .category-filter');
  }

  async getAllButtons() {
    return await this.waitForLocator('#container-selector-buttons .dx-widget');
  }
  async getFilterButton() {
    return await this.waitForLocator('#details-filters-button');
  }

  async getPlaceButton() {
    return await this.waitForLocator('#container-selector-buttons #primary-button');
  }

  async getCloseButton() {
    return await this.waitForLocator('#container-selector-buttons #secondary-button');
  }

  async getDetailsList() {
    // we use class for getting all
    return await this.waitForLocator('.grouped-properties .property-row-container');
  }

  async getErrorMessage() {
    return await this.waitForLocator('.alert-container .span-message');
  }

  async getCategoryChildren() {
    return await this.waitForLocator('.dx-scrollview-content .category-child');
  }

  async getEntityList() {
    return await this.waitForLocator('.dx-datagrid-table .dx-row.dx-data-row.dx-row-lines.dx-column-lines');
  }

  async getEntityListEntry(index: number) {
    return (await this.waitForLocator('.dx-datagrid-content tbody.dx-row.dx-data-row.dx-row-lines.dx-column-lines')).nth(index);
  }

  async getEntityListEntries() {
    return await this.waitForLocator('.dx-datagrid-content tbody.dx-row.dx-data-row.dx-row-lines.dx-column-lines');
  }

  async getImageButton() {
    return (await this.waitForLocator('.dx-tabpanel-tabs .dx-item.dx-tab')).nth(0);
  }

  async get3DButton() {
    return (await this.waitForLocator('.dx-tabpanel-tabs .dx-item.dx-tab')).nth(1);
  }

  async getResetButton() {
    return await this.waitForLocator('#resetButton');
  }

  async getFilterClearButton() {
    return await this.waitForLocator('#searchDropDown:not(.dx-texteditor-empty) .dx-clear-button-area');
  }

  async getError() {
    return await this.waitForLocator('.error');
  }

  async getEntityListPropertyByName(entityListEntry: Locator, name: string) {
    return entityListEntry
      .locator('.dx-row .productListDetail', {
        has: this.page.locator(`text= ${name} `),
      })
      .locator('tr')
      .nth(1)
      .textContent();
  }

  async getCssProperty(locator: Locator, cssPropertyName: string) {
    const cssProperty = await locator.evaluate((el, cssPropertyName) => {
      return window.getComputedStyle(el).getPropertyValue(cssPropertyName);
    }, cssPropertyName);
    return cssProperty;
  }

  async getWeb3DViewer() {
    return await this.waitForLocator('#web3d-viewer');
  }

  async getImage() {
    return (await this.waitForLocator('#component-image img')).nth(0);
  }

  //actions
  async navigateByButtonsText(buttonsTexts: string[]) {
    for (const buttonText of buttonsTexts) {
      await this.page.locator('button', { hasText: buttonText }).click();
    }
  }

  async clickEntityListEntry(index: number) {
    const entityListEntry = await this.getEntityListEntry(index);
    await entityListEntry.click();
  }

  async pressKey(key: string) {
    await this.page.keyboard.press(key);
  }

  async moveMouseAway() {
    await (await this.getListLabel()).last().click();
  }

  async selectAndDeselectItem(item: Locator) {
    await item.click();
    await item.click();
    await this.moveMouseAway();
  }

  // filters
  async getAllFilters() {
    return await this.waitForLocator('#filters-container-area mep-dropdown');
  }

  async getFilterByName(filterName: string) {
    const dropDown = this.page.locator('#filters-container-area mep-dropdown', {
      has: this.page.locator('.filter-label', { hasText: filterName }),
    });

    await dropDown.isVisible();

    return dropDown.locator('.dx-selectbox.dx-textbox');
  }

  async getFilterByIndex(filterNumber: number) {
    return (await this.waitForLocator('mep-dropdown .dx-selectbox.dx-textbox')).nth(filterNumber);
  }

  async getFilterActiveElements() {
    return await this.waitForLocator('.dx-dropdownlist-popup-wrapper .dx-item.dx-list-item:not(.dx-state-disabled)');
  }

  async getFilterActiveElement(elementIndex: number) {
    const filterActiveElements = await this.getFilterActiveElements();
    return filterActiveElements.nth(elementIndex);
  }

  async waitForFiltersInputToLoad() {
    await this.page.waitForSelector('//input[@aria-activedescendant]');
  }

  async waitForFilterInputError() {
    await this.page.waitForSelector('//input[@aria-label]');
  }

  async selectFilterElement(index: number) {
    const filterElement = await this.getFilterActiveElement(index);
    await filterElement.click();
  }

  async makeFilterSelection(name: string, noOfElementsToBeSelected: number) {
    const filter = await this.getFilterByName(name);
    await filter.click();

    for (let i = 0; i < noOfElementsToBeSelected; i++) {
      await this.selectFilterElement(i);
    }

    await this.moveMouseAway();
    await filter.locator('.dx-selectbox-popup.dx-state-invisible').innerHTML();

    return filter;
  }

  async getFilterActiveElementValue(filterActiveElement: Locator) {
    return await filterActiveElement.locator('.dx-item-content').textContent();
  }

  //single selection filters
  getSelectionFilterInput(selectionFilter: Locator) {
    return selectionFilter.locator('input.dx-texteditor-input');
  }

  async getSelectionFilterInputValue(selectionFilter: Locator) {
    return await selectionFilter.locator('input.dx-texteditor-input').inputValue();
  }

  //multiple selection filters
  getAllSelectedFiltersElements(multipleSelectionFilter: Locator) {
    return multipleSelectionFilter.locator('.dx-texteditor-input-container .dx-tag span');
  }
}
