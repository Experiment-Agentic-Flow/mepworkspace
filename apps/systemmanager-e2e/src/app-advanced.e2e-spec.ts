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
    await browserWaitHelper.verifyElementToBeClickable(selectFirstDiscipline);

    await selectFirstDiscipline.click();
    await browser.driver.sleep(defaultTime);

    const selectFirstSystemType = page.getSystemType(0);
    await browserWaitHelper.verifyElementToBeClickable(selectFirstSystemType);

    await selectFirstSystemType.click();
    await browser.driver.sleep(defaultTime);
  });

  describe('System Manager Add', async () => {
    beforeEach(async () => {
      const newButton = page.getNewButton();
      await browserWaitHelper.verifyElementToBeClickable(newButton);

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
      await browserWaitHelper.verifyElementToBeClickable(saveButton);

      await saveButton.click();
      await browser.driver.sleep(defaultTime);

      const lastSystemNameCode = page.getSystemNameCodeList().last();

      await browserWaitHelper.verifyElementTextPresence(lastSystemNameCode, newSystemNameTest);
      await browserWaitHelper.verifyElementTextPresence(lastSystemNameCode, newSystemCodeTest);
      await browserWaitHelper.verifyElementToBeDisabled(saveButton);
      await browserWaitHelper.verifyElementToBeClickable(page.getCancelButton());
      await browserWaitHelper.verifyElementToBeClickable(page.getNewButton());
      await browserWaitHelper.verifyElementToBeClickable(page.getDeleteButton());
    });

    it('Test discard adding a new system name and code', async () => {
      const cancelButton = page.getCancelButton();
      await browserWaitHelper.verifyElementToBeClickable(cancelButton);

      await cancelButton.click();
      await browser.driver.sleep(defaultTime);

      const discardButton = page.getDiscardButton();
      await browserWaitHelper.verifyElementToBeClickable(discardButton);

      await discardButton.click();
      await browser.driver.sleep(defaultTime);

      await browserWaitHelper.verifyElementToNotBePresent(page.getSaveButton());
      await browserWaitHelper.verifyElementToNotBePresent(cancelButton);
      await browserWaitHelper.verifyElementToBeDisabled(page.getSystemNameInput());
      await browserWaitHelper.verifyElementToBeDisabled(page.getSystemCodeInput());
      await browserWaitHelper.verifyElementToBeClickable(page.getNewButton());
      await browserWaitHelper.verifyElementToBeDisabled(page.getDeleteButton());
    });

    it('Test canceling the attempt to discard new system name and code', async () => {
      const cancelButton = page.getCancelButton();
      await browserWaitHelper.verifyElementToBeClickable(cancelButton);

      await cancelButton.click();
      await browser.driver.sleep(defaultTime);

      const cancelDiscardButton = page.getCancelButtonFromDiscard();
      await browserWaitHelper.verifyElementToBeClickable(cancelDiscardButton);

      await cancelDiscardButton.click();
      await browser.driver.sleep(defaultTime);

      await browserWaitHelper.verifyElementToBeClickable(page.getSaveButton());
      await browserWaitHelper.verifyElementToBeClickable(cancelButton);
      await browserWaitHelper.verifyElementToBeClickable(page.getNewButton());
      await browserWaitHelper.verifyElementToBeDisabled(page.getDeleteButton());
      expect(page.getSystemNameInput().getAttribute('value')).toEqual(newSystemNameTest);
      expect(page.getSystemCodeInput().getAttribute('value')).toEqual(newSystemCodeTest);
    });
  });
});
