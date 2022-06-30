/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '@playwright/test';
import { test } from '../../playwright.base';
import { AppPage } from '../support/app.po';

test.describe('System Manager basic tests', () => {
  let pageObject: AppPage;
  let accessToken: string;

  const localhost = 'http://localhost:4200/';
  const hoverColor = 'rgb(0, 154, 217)';
  const selectColor = 'rgb(0, 95, 158)';
  const unselectColor = 'rgba(0, 0, 0, 0)';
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
  });

  test('Test should check if the page is running', async ({ page }) => {
    expect(page.url()).toContain(localhost);
  });

  test('Test should check if when nothing is selected the system type area is disabled and it has a displayed text', async () => {
    const systemTypePlaceholder = await pageObject.getPlaceholderSystemTypeArea();
    const systemTypeArea = await pageObject.getSystemTypeArea();

    expect(await systemTypePlaceholder.innerText()).toBe('No discipline selected');
    await expect(systemTypeArea).toHaveClass(/disabled/);
  });

  test('Test should check if when nothing is selected the system name and code area is disabled and it has a displayed text', async () => {
    const systemNamePlaceholder = await pageObject.getPlaceholderSystemNameArea();
    const systemNameArea = await pageObject.getSystemNameCodeArea();

    expect(await systemNamePlaceholder.innerText()).toBe('No system type selected');
    await expect(systemNameArea).toHaveClass(/disabled/);
  });

  test('Test should check if when nothing is selected the input area is disabled', async () => {
    const isDisabledSystemNameInput = await pageObject.isDisabledSystemNameInput();
    const isDisabledSystemCodeInput = await pageObject.isDisabledSystemCodeInput();

    expect(isDisabledSystemNameInput).toBe(true);
    expect(isDisabledSystemCodeInput).toBe(true);
  });

  test('Test should check if all the buttons are visible on the page', async () => {
    await pageObject.selectDiscipline('Electrical');
    await pageObject.selectSystemType('Electrical Type');

    const closeButton = await pageObject.getCloseButton();
    const newButton = await pageObject.getNewButton();
    const deleteButton = await pageObject.getDeleteButton();

    expect(await closeButton.innerText()).toBe('Close');
    expect(await newButton.innerText()).toBe('New');
    expect(await deleteButton.innerText()).toBe('Delete');
  });

  test('Test should check if the discipline are visible on the page', async () => {
    const disciplineList = await pageObject.getDisciplineList();

    expect(await pageObject.getNumberOfElements(disciplineList)).toBeGreaterThan(0);
  });

  test('Test should check if the system type list has children', async () => {
    await pageObject.selectDiscipline('Electrical');

    const systemTypeList = await pageObject.getSystemTypeList();

    expect(await pageObject.getNumberOfElements(systemTypeList)).toBeGreaterThan(0);
  });

  test('Test should check if the system name and code list has children', async () => {
    await pageObject.selectDiscipline('Electrical');
    await pageObject.selectSystemType('Electrical Type');

    const systemNameAndCodeList = await pageObject.getSystemNameAndCodeList();

    expect(await pageObject.getNumberOfElements(systemNameAndCodeList)).toBeGreaterThan(0);
  });

  test('Test should check if the deselection works', async () => {
    const firstDiscipline = await pageObject.getItemFromDisciplineList(0);
    await firstDiscipline.click();
    const firstDisciplineBackground = await pageObject.getBackground(firstDiscipline);

    await firstDiscipline.click();
    await pageObject.moveMouse(25, 25);
    const firstDisciplineBackgroundUnselect = await pageObject.getBackground(firstDiscipline);

    expect(firstDisciplineBackground).toBe(selectColor);
    expect(firstDisciplineBackgroundUnselect).toBe(unselectColor);
  });

  test('Test should check if hovering over an entity makes the background blue ', async () => {
    const firstDiscipline = await pageObject.getItemFromDisciplineList(0);
    await firstDiscipline.hover();

    const firstDisciplinehoverColor = await pageObject.getBackground(firstDiscipline);

    expect(firstDisciplinehoverColor).toBe(hoverColor);
  });

  test('Test should check if after the selection of a system type the `New` button  is active', async () => {
    await pageObject.selectAllColumns();
    const newButton = await pageObject.getNewButton();

    await expect(newButton).toBeEnabled();
  });

  test('Test should check if after the selection of a system name the `Delete` button is active ', async () => {
    await pageObject.selectAllColumns();

    const deleteButton = await pageObject.getDeleteButton();

    await expect(deleteButton).toBeEnabled();
  });

  test('Test should check if after the selection of a system name the buttons from input area are disabled', async () => {
    await pageObject.selectAllColumns();

    const saveButton = await pageObject.getSaveButtonInputArea();
    const cancelButton = await pageObject.getCancelButtonInputArea();

    await expect(saveButton).toHaveAttribute(disabledButtonClass, 'true');
    await expect(cancelButton).toHaveAttribute(disabledButtonClass, 'true');
  });

  test('Test should check if after the selection of a system name the input area is active ', async () => {
    await pageObject.selectAllColumns();

    const isDisabledSystemNameInput = await pageObject.isDisabledSystemNameInput();
    const isDisabledSystemCodeInput = await pageObject.isDisabledSystemCodeInput();

    expect(isDisabledSystemNameInput).toBe(false);
    expect(isDisabledSystemCodeInput).toBe(false);
  });
});
