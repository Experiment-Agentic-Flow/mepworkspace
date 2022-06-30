/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '@playwright/test';
import { test } from '../../playwright.base';
import { AppPage } from '../support/app.po';

test.describe('System Manager advanced tests', () => {
  let pageObject: AppPage;
  let accessToken: string;
  
  const disabledButtonClass = 'ng-reflect-is-disabled';

  test.beforeAll(async ({ url, username, password }) => {
    pageObject = new AppPage(url, username, password);
    const requestResponse = await pageObject.getAccessToken();
    accessToken = requestResponse.accessToken;
  });

  test.beforeEach(async ({ page }) => {
    pageObject.page = page;
    const computedUrl = pageObject.computeUrl(accessToken);
    await page.goto(computedUrl);
    page.on('response', async (response) => {
      if (response.status() === 401) {
        await page.goto(computedUrl);
      }
    });
    await pageObject.selectAllColumns();
  });

  test('Test should check if after the selection of a system name the input area has the correct data ', async () => {
    const firstSystemNameText = await pageObject.getInnerText(0);
    const firstSystemCodeText = await pageObject.getInnerText(1);

    const selectedNameInput = await pageObject.getSystemNameInput();
    const selectedCodeInput = await pageObject.getSystemCodeInput();

    expect(firstSystemNameText).toBe(await selectedNameInput.inputValue());
    expect(firstSystemCodeText).toBe(await selectedCodeInput.inputValue());
  });

  test('Test should check if after the changing of the system name the buttons from input area are active', async () => {
    const selectedNameInput = await pageObject.getSystemNameInput();
    selectedNameInput.click();

    await selectedNameInput.fill('for Playwright');

    const saveButton = await pageObject.getSaveButtonInputArea();
    const cancelButton = await pageObject.getCancelButtonInputArea();

    await expect(saveButton).toHaveAttribute(disabledButtonClass, 'false');
    await expect(cancelButton).toHaveAttribute(disabledButtonClass, 'false');
  });

  test('Test should check if after the changing of the system name the  `Delete` button is disabled ', async () => {
    const selectedNameInput = await pageObject.getSystemNameInput();
    await selectedNameInput.click();

    await selectedNameInput.fill('for Playwright');

    const deleteButton = await pageObject.getDeleteButton();

    await expect(deleteButton).not.toBeEnabled();
  });

  test('Test should check if after adding a new element, it is put in alphabetical order ', async () => {
    const newButton = await pageObject.getNewButton();
    await newButton.click();

    const newNameInput = await pageObject.getSystemNameInput();
    await newNameInput.fill('Electrical B');

    await pageObject.pressKey('Tab');

    const newCodeInput = await pageObject.getSystemCodeInput();
    await newCodeInput.fill('45MD');

    const saveButton = await pageObject.getSaveButtonInputArea();
    await saveButton.click();

    const systemNameCodeList = await pageObject.getSystemNameAndCodeList();
    const isAlphabeticalOrder = await pageObject.isAlphabeticalOrder(systemNameCodeList);

    expect(isAlphabeticalOrder).toBe(true);
  });


  test('Test should check if the delete box is displayed and it is working', async () => {
    const numberOfChildrenBeforeDeleting = await pageObject.getNumberOfElementsSystemNameCodeList();
    const firstSystemNameInnerText = await pageObject.getInnerText(0);
    const deleteButton = await pageObject.getDeleteButton();

    await deleteButton.click();

    const messageBox = await pageObject.getMessageAreaBox();
    const deleteButtonFromBox = await pageObject.getConfirmationButtonMessageBox();
    const cancelButton = await pageObject.getCancelButtonMessageBox();

    expect(await messageBox.innerText()).toBe(`Are you sure you want to delete '${firstSystemNameInnerText}'?`);
    expect(await deleteButtonFromBox.innerText()).toBe('Delete');
    expect(await cancelButton.innerText()).toBe('Cancel');

    await deleteButtonFromBox.click();

    const numberOfChildrenAfterDeleting = await pageObject.getNumberOfElementsSystemNameCodeList();

    expect(numberOfChildrenBeforeDeleting).toBeGreaterThan(numberOfChildrenAfterDeleting);
  });

  test('Test should check if the cancel of adding a new element is working', async () => {
    const newButton = await pageObject.getNewButton();
    await newButton.click();

    const nameInput = await pageObject.getSystemNameInput();
    await nameInput.type('My System');

    const cancelButton = await pageObject.getCancelButtonInputArea();
    await cancelButton.click();

    const messageBox = await pageObject.getMessageAreaBox();
    const discardButtonFromBox = await pageObject.getConfirmationButtonMessageBox();
    const cancelButtonFromBox = await pageObject.getCancelButtonMessageBox();

    expect(await messageBox.innerText()).toBe('Are you sure you want to discard your changes?');
    expect(await discardButtonFromBox.innerText()).toBe('Discard');
    expect(await cancelButtonFromBox.innerText()).toBe('Cancel');

    await discardButtonFromBox.click();

    const codeInput = await pageObject.getSystemCodeInput();

    await expect(codeInput).toHaveAttribute(disabledButtonClass, 'true');
  });
});
