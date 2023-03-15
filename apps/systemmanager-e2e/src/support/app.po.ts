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

  computeUrl(accessToken: string, page?: string) {
    let url = page ? config.use.baseURL + page : config.use.baseURL;
    url += '?';
    url += accessToken ? 'e2etoken=' + accessToken + '&' : this.stringEmpty;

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

  delay(time: number) {
    return new Promise(function (resolve) {
      setTimeout(resolve, time);
    });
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

  //navigate
  private async selectItem(className: string, classNameItem: string, text: string) {
    await this.page
      .locator(className, {
        has: this.page.locator(classNameItem, { has: this.page.locator('span', { hasText: text }) }),
      })
      .first()
      .click();
  }

  public async selectDiscipline(text: string) {
    return await this.selectItem('.discipline-list-area .selectable-list .list-item', '.item-property', text);
  }

  public async selectSystemType(text: string) {
    await this.selectItem('.system-type-list-area .selectable-list .list-item', '.item-property', text);
  }

  public async selectSystemName(text: string) {
    await this.selectItem('.system-name-code-list-area .selectable-list .list-item', '.item-property', text);
  }

  public async selectAllColumns() {
    await this.selectDiscipline('Electrical');
    await this.selectSystemType('Electrical Type');
    await this.selectSystemName('Electrical Awesome system');
  }

  //general
  async pressKey(key: string) {
    await this.page.keyboard.press(key);
  }

  async moveMouse(x: number, y: number) {
    await this.page.mouse.move(x, y);
  }

  async getNumberOfElements(element: Locator) {
    return await element.count();
  }

  async getCssProperty(locator: Locator, cssPropertyName: string) {
    const cssProperty = await locator.evaluate((el, cssPropertyName) => {
      return window.getComputedStyle(el).getPropertyValue(cssPropertyName);
    }, cssPropertyName);
    return cssProperty;
  }

  async getInnerText(index: number) {
    return await (await this.getItemFromSystemNameCodeList(index)).innerText();
  }

  async isAlphabeticalOrder(listOfElements: Locator) {
    const numberOfElements = await listOfElements.count();
    const stringsList: string[] = [];
    for (let i = 0; i < numberOfElements; i++) {
      let element = await listOfElements.nth(i).innerText();
      stringsList.push(element);
    }
    return this.isListSorted(stringsList);
  }

  isListSorted(list: string[]) {
    for (let i = 0; i < list.length - 1; i++) {
      if (list[i].localeCompare(list[i + 1]) > 0) {
        return false;
      }
    }
    return true;
  }

  //getters
  async getDisciplineList() {
    return await this.waitForLocator('.discipline-list-area .selectable-list .list-item');
  }

  async getItemFromDisciplineList(index: number) {
    return (await this.waitForLocator('.discipline-list-area .selectable-list .list-item')).nth(index);
  }

  async getSystemTypeArea() {
    return await this.waitForLocator('.system-type-list-area .selectable-list');
  }

  async getSystemTypeList() {
    return await this.waitForLocator('.system-type-list-area .selectable-list .list-item');
  }

  async getItemFromSystemTypeList(index: number) {
    return (await this.waitForLocator('.system-type-list-area .selectable-list .list-item')).nth(index);
  }

  async getPlaceholderSystemTypeArea() {
    return await this.waitForLocator('.system-type-list-area .single-option-list .empty-list-placeholder');
  }

  async getSystemNameCodeArea() {
    return await this.waitForLocator('.system-name-code-list-area .selectable-list');
  }

  async getSystemNameAndCodeList() {
    return await this.waitForLocator('.system-name-code-list-area .selectable-list .list-item');
  }

  async getItemFromSystemNameCodeList(index: number) {
    return (await this.waitForLocator('.system-name-code-list-area .selectable-list .list-item .item-property')).nth(
      index
    );
  }

  async getNumberOfElementsSystemNameCodeList() {
    return (await this.getSystemNameAndCodeList()).count();
  }

  async getSystemNameInput() {
    return await this.waitForLocator('#system-name-input');
  }

  async getSystemCodeInput() {
    return await this.waitForLocator('#system-code-input');
  }

  async isDisabledSystemNameInput() {
    return (await this.page.$('#system-name-input[disabled]')) !== null;
  }

  async isDisabledSystemCodeInput() {
    return (await this.page.$('#system-code-input[disabled]')) !== null;
  }

  async getPlaceholderSystemNameArea() {
    return await this.waitForLocator('.system-name-code-list-area .single-option-list .empty-list-placeholder');
  }

  async getBackground(element: Locator) {
    return await this.getCssProperty(element, 'background-color');
  }

  //buttons
  async getCloseButton() {
    return (await this.waitForLocator('#buttons-area .btn.btn-gray')).nth(0);
  }

  async getNewButton() {
    return (await this.waitForLocator('#action-buttons-area .btn.btn-gray')).nth(0);
  }

  async getDeleteButton() {
    return (await this.waitForLocator('#action-buttons-area .btn.btn-gray')).nth(1);
  }

  async getSaveButtonInputArea() {
    return await this.waitForLocator('#buttons-bar #save-button .btn');
  }

  async getCancelButtonInputArea() {
    return await this.waitForLocator('#buttons-bar #cancel-button .btn');
  }

  //message box
  async getMessageAreaBox() {
    return await this.waitForLocator('.message-box-inner-area .message-area');
  }

  async getConfirmationButtonMessageBox() {
    return await this.waitForLocator('.message-box-inner-area .buttons-area .confirmation-button');
  }

  async getCancelButtonMessageBox() {
    return await this.waitForLocator('.message-box-inner-area .buttons-area .btn.btn-gray');
  }
}
