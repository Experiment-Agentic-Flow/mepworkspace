/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from './app.po';
import { browser } from 'protractor';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';

describe('System Manager Advanced', async () => {
  let page: AppPage;
  const defaultTime = 1000;
  const browserWaitHelper = new BrowserWaitHelper();
  const newSystemNameTest = 'TestSystemName';
  const newSystemCodeTest = 'TestSystemCode';

  beforeAll(() => {
    page = new AppPage();
  });

  beforeEach(async () => {
    await page.navigateTo();
    await browser.waitForAngular();
    await browser.driver.sleep(defaultTime);

    const selectFirstDiscipline = page.getDiscipline(0);
    await browserWaitHelper.waitForElementToBeClickable(selectFirstDiscipline);

    await selectFirstDiscipline.click();
    await browser.driver.sleep(defaultTime);

    const selectFirstSystemType = page.getSystemType(0);
    await browserWaitHelper.waitForElementToBeClickable(selectFirstSystemType);

    await selectFirstSystemType.click();
    await browser.driver.sleep(defaultTime);
  });

  describe('System Manager Add', async () => {
    beforeEach(async () => {
      const newButton = page.getNewButton();
      await browserWaitHelper.waitForElementToBeClickable(newButton);

      await newButton.click();
      await browser.driver.sleep(defaultTime);

      const systemNameInput = page.getSystemNameInput();
      systemNameInput.sendKeys(newSystemNameTest);
      await browser.driver.sleep(defaultTime);

      const systemCodeInput = page.getSystemCodeInput();
      systemCodeInput.sendKeys(newSystemCodeTest);
      await browser.driver.sleep(defaultTime);
    });

    it('Test adding a new system name and code', async () => {
      const saveButton = page.getSaveButton();
      await browserWaitHelper.waitForElementToBeClickable(saveButton);

      await saveButton.click();
      await browser.driver.sleep(defaultTime);

      const lastSystemNameCode = page.getSystemNameCodeList().last();

      expect(lastSystemNameCode.getText()).toContain(newSystemNameTest);
      expect(lastSystemNameCode.getText()).toContain(newSystemCodeTest);
      expect(saveButton.isEnabled()).toBe(false);
      expect(page.getCancelButton().isEnabled()).toBe(true);
      expect(page.getNewButton().isEnabled()).toBe(true);
      expect(page.getDeleteButton().isEnabled()).toBe(true);
    });

    it('Test discard adding a new system name and code', async () => {
      const cancelButton = page.getCancelButton();
      await browserWaitHelper.waitForElementToBeClickable(cancelButton);

      await cancelButton.click();
      await browser.driver.sleep(defaultTime);

      const discardButton = page.getDiscardButton();
      await browserWaitHelper.waitForElementToBeClickable(discardButton);

      await discardButton.click();
      await browser.driver.sleep(defaultTime);

      expect(page.getSaveButton().isPresent()).toBe(false);
      expect(cancelButton.isPresent()).toBe(false);
      expect(page.getSystemNameInput().isEnabled()).toBe(false);
      expect(page.getSystemCodeInput().isEnabled()).toBe(false);
      expect(page.getNewButton().isEnabled()).toBe(true);
      expect(page.getDeleteButton().isEnabled()).toBe(false);
    });

    it('Test canceling the attempt to discard new system name and code', async () => {
      const cancelButton = page.getCancelButton();
      await browserWaitHelper.waitForElementToBeClickable(cancelButton);

      await cancelButton.click();
      await browser.driver.sleep(defaultTime);

      const cancelDiscardButton = page.getCancelButtonFromDiscard();
      await browserWaitHelper.waitForElementToBeClickable(cancelDiscardButton);

      await cancelDiscardButton.click();
      await browser.driver.sleep(defaultTime);

      expect(page.getSaveButton().isEnabled()).toBe(true);
      expect(cancelButton.isEnabled()).toBe(true);
      expect(page.getNewButton().isEnabled()).toBe(true);
      expect(page.getDeleteButton().isEnabled()).toBe(false);
      expect(page.getSystemNameInput().getAttribute('value')).toEqual(newSystemNameTest);
      expect(page.getSystemCodeInput().getAttribute('value')).toEqual(newSystemCodeTest);
    });
  });
});
