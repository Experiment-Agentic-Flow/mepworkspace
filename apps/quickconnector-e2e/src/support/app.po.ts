/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import config from '../../playwright.config';
import { Locator, Page } from '@playwright/test';

export class AppPage {
    
  readonly stringEmpty = '';
  readonly environment: string;
  readonly url: string;
  page: Page;
  fetch = require('node-fetch');
    pageObject: any;

  constructor(url: string, environment: string) {
    this.url = url;
    this.environment = environment;
  }

  set setPage(page: Page) {
    this.page = page;
  }

  computeUrl(
    accessToken: string,
    page?: string
  ) {
    if(config.use == undefined){
      return;
    }

    let url = page ? config.use.baseURL + page : config.use.baseURL;
    url += '?';
    url += 'environment=e2e-testing'
    url += accessToken ? '&e2etoken=' + accessToken  : this.stringEmpty;
  
    return url;
  }

  computeUrlForUndefinedEnvironment(
    accessToken: string,
    page?: string
  ) {
    if(config.use == undefined){
      return;
    }

    let url = page ? config.use.baseURL + page : config.use.baseURL;
    url += '?';
    url += 'environment='
    url += accessToken ? '&e2etoken=' + accessToken  : this.stringEmpty;
  
    return url;
  }

  computeUrlNoSolutions(
    accessToken: string,
    page?: string
  ) {
    if(config.use == undefined){
      return;
    }

    let url = page ? config.use.baseURL + page : config.use.baseURL;
    url += '?';
    url += 'environment=e2e-testing-no-solutions'
    url += accessToken ? '&e2etoken=' + accessToken  : this.stringEmpty;
  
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

  async waitTimeout(time: number){
    await this.page.waitForTimeout(time);
  }

  async pressKey(key: string) {
    await this.page.keyboard.press(key);
  }

  async getAccessToken() {
    const jsonContent = {
      username: `${process.env.PlaywrightUsername}`,
      password: `${process.env.PlaywrightPassword}`,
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

  async getElementCountForSelected(){
    return await this.waitForLocator(".properties-div .text-overflow .element-count");
  }

  async getElementDescriptionForSelected(){
    return await this.waitForLocator(".properties-div .text-overflow .element-description");
  }

  async getElementCountFromGrid(index: any){
    const element = await this.getEntityListEntry(index)
    return  element.locator(".element-count").nth(index);
  }

  async getElementDescriptionFromGrid(index: any){
    const element = await this.getEntityListEntry(index)
    return element.locator(".element-description").nth(index);
  }

  async getWeb3dPanel() {
    return await this.waitForLocator('.web3d-div');
  }

  async getAvailableConnectionsLabel() {
    return await this.waitForLocator('.filter-label');
  }
  
  async getSelectedConnectionLabel() {
    return await this.waitForLocator('.selected-label');
  }
  async getEntityListEntry(index: number) {
    return (await this.waitForLocator('#gridContainer .dx-row')).nth(index);
  }

  async getElementsFromGridContainer(){
    return (await this.waitForLocator('#gridContainer .dx-row'));
  }
  
  async getGridContainer() {
    return await this.waitForLocator('#gridContainer');
  }
  
  async getScrollableContainer() {
    return await this.waitForLocator('.dx-scrollable-scroll-content');
  }

  async getPropertiesFromGridContainer(index: any) {
    const gridContainer = await this.getEntityListEntry(index);
    return gridContainer.nth(index).locator('.desc-container');
  }

  async getNoSelectTextSpan() {
    return await this.waitForLocator('.no-select-text');
  }

  async getTextFromNoSelectTextSpan() {
    return (await this.getNoSelectTextSpan()).textContent();
  }

  async getConnectButton() {
    return await this.waitForLocator('#primary-button');
  }

  async getCancelButton() {
    return await this.waitForLocator('#secondary-button');
  }

  async getConnectButtonText() {
    return (await this.getConnectButton()).textContent();
  }

  async getCancelButtonText() {
    return (await this.getCancelButton()).textContent();
  }

  async getConnectionDetailContainer() {
    return await this.waitForLocator('.qc-solution-details .solution-container');
  }

  async getPropertyValuesFromDetailArea(index: any) {
    return (await this.getConnectionDetailContainer())
      .locator('.flex-row')
      .nth(index)
      .locator('.prop-description');
  }

  async getErrorMessage() {
    return await this.waitForLocator('.text-message .span-message');
  }

  async getNoDataToDisplayLabel() {
    return await this.waitForLocator('.dx-datagrid-nodata');
  }

  async getImageFromDetailArea() {
    return await this.waitForLocator('.qc-solution-details img');
  }

  async getLoadingPanelHidden(){
    await this.page.waitForSelector('.dx-loadpanel-wrapper', {state: 'hidden'});
  }
}