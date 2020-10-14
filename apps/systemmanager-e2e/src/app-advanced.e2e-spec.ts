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
  const whiteSpacesValue = '   ';
  const value = 'value';

  beforeAll(() => {
    page = new AppPage();
  });

  beforeEach(async () => {
    await page.navigateTo();
    await browser.waitForAngular();
    await browser.driver.sleep(defaultTime);

    const selectFirstSystemType = page.getSystemType(0);
    await browserWaitHelper.verifyElementClickability(selectFirstSystemType);
    await selectFirstSystemType.click();
    await browser.driver.sleep(defaultTime);
  });

  describe('System Manager Add', async () => {
    beforeEach(async () => {
      const newButton = page.getNewButton();
      await browserWaitHelper.verifyElementClickability(newButton);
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
      await browserWaitHelper.verifyElementClickability(saveButton);
      await saveButton.click();
      await browser.driver.sleep(defaultTime);

      const lastSystemNameCode = page.getSystemNameCodeList().last();

      await browserWaitHelper.verifyElementTextPresence(lastSystemNameCode, newSystemNameTest);
      await browserWaitHelper.verifyElementTextPresence(lastSystemNameCode, newSystemCodeTest);
      await browserWaitHelper.verifyElementToBeDisabled(saveButton);
      await browserWaitHelper.verifyElementClickability(page.getCancelButton());
      await browserWaitHelper.verifyElementClickability(page.getNewButton());
      await browserWaitHelper.verifyElementClickability(page.getDeleteButton());
    });

    it('Test discard adding a new system name and code', async () => {
      const cancelButton = page.getCancelButton();
      await browserWaitHelper.verifyElementClickability(cancelButton);
      await cancelButton.click();
      await browser.driver.sleep(defaultTime);

      const discardButton = page.getConfirmationButtonFromWarning();
      await browserWaitHelper.verifyElementClickability(discardButton);
      await discardButton.click();
      await browser.driver.sleep(defaultTime);

      await browserWaitHelper.verifyElementToNotBePresent(page.getSaveButton());
      await browserWaitHelper.verifyElementToNotBePresent(cancelButton);
      await browserWaitHelper.verifyElementToBeDisabled(page.getSystemNameInput());
      await browserWaitHelper.verifyElementToBeDisabled(page.getSystemCodeInput());
      await browserWaitHelper.verifyElementClickability(page.getNewButton());
      await browserWaitHelper.verifyElementToBeDisabled(page.getDeleteButton());
    });

    it('Test canceling the attempt to discard new system name and code', async () => {
      const cancelButton = page.getCancelButton();
      await browserWaitHelper.verifyElementClickability(cancelButton);
      await cancelButton.click();
      await browser.driver.sleep(defaultTime);

      const cancelDiscardButton = page.getCancelButtonFromWarning();
      await browserWaitHelper.verifyElementClickability(cancelDiscardButton);
      await cancelDiscardButton.click();
      await browser.driver.sleep(defaultTime);

      await browserWaitHelper.verifyElementClickability(page.getSaveButton());
      await browserWaitHelper.verifyElementClickability(cancelButton);
      await browserWaitHelper.verifyElementToBeDisabled(page.getNewButton());
      await browserWaitHelper.verifyElementToBeDisabled(page.getDeleteButton());
      expect(page.getSystemNameInput().getAttribute(value)).toEqual(newSystemNameTest);
      expect(page.getSystemCodeInput().getAttribute(value)).toEqual(newSystemCodeTest);
    });
  });

  fdescribe('System Manager Edit (with changes)', async () => {
    beforeEach(async () => {
      const selectFirstSystemNameCode = page.getSystemNameCode(0);
      await browserWaitHelper.verifyElementClickability(selectFirstSystemNameCode);
      await selectFirstSystemNameCode.click();
      await browser.driver.sleep(defaultTime);

      const systemNameInput = page.getSystemNameInput();
      await browserWaitHelper.verifyElementClickability(systemNameInput);
      await systemNameInput.click();
      await systemNameInput.clear();
      await systemNameInput.sendKeys(newSystemNameTest);
      await browser.driver.sleep(defaultTime);

      const systemCodeInput = page.getSystemCodeInput();
      await browserWaitHelper.verifyElementClickability(systemCodeInput);
      await systemCodeInput.click();
      await systemCodeInput.clear();
      await systemCodeInput.sendKeys(newSystemCodeTest);
      await browser.driver.sleep(defaultTime);
    });

    fit('Test if the user can edit then save system name & code', async () => {
      const saveButton = page.getSaveButton();
      await browserWaitHelper.verifyElementClickability(saveButton);
      await saveButton.click();
      await browser.driver.sleep(defaultTime);

      //TODO: Verify instead that the element is present in the list (not necessary on the same position, because of sorting)
      // await browserWaitHelper.verifyElementTextPresence(page.getSystemNameCode(0), newSystemNameTest);
      // await browserWaitHelper.verifyElementTextPresence(page.getSystemNameCode(0), newSystemCodeTest);
      let verifyNewSystemNameAndCodePresence = false;
      page.getSystemNameCodeList().each(function(element, index) {
        element.getText().then(function(text) {
          if (text.includes(newSystemNameTest) && text.includes(newSystemCodeTest)) {
            verifyNewSystemNameAndCodePresence = true;
          }
        });
      });

      await browserWaitHelper.verifyElementToBeDisabled(saveButton);
      await browserWaitHelper.verifyElementClickability(page.getCancelButton());
      await browserWaitHelper.verifyElementClickability(page.getNewButton());
      await browserWaitHelper.verifyElementClickability(page.getDeleteButton());

      expect(verifyNewSystemNameAndCodePresence).toBe(true);
      expect(page.getSystemNameInput().getAttribute(value)).toEqual(newSystemNameTest);
      expect(page.getSystemCodeInput().getAttribute(value)).toEqual(newSystemCodeTest);
    });

    it('Test if the user can edit then cancel + discard system name & code', async () => {
      const cancelButton = page.getCancelButton();
      await browserWaitHelper.verifyElementClickability(cancelButton);
      await cancelButton.click();
      await browser.driver.sleep(defaultTime);

      const dialogDiscardButton = page.getConfirmationButtonFromWarning();
      await browserWaitHelper.verifyElementClickability(dialogDiscardButton);
      await dialogDiscardButton.click();
      await browser.driver.sleep(defaultTime);

      await browserWaitHelper.verifyElementToNotBePresent(page.getSaveButton());
      await browserWaitHelper.verifyElementToNotBePresent(cancelButton);
      await browserWaitHelper.verifyElementClickability(page.getNewButton());
      await browserWaitHelper.verifyElementToBeDisabled(page.getDeleteButton());
      await browserWaitHelper.verifyElementToBeDisabled(page.getSystemNameInput());
      await browserWaitHelper.verifyElementToBeDisabled(page.getSystemCodeInput());

      expect(page.getSystemNameInput().getAttribute(value)).toEqual('');
      expect(page.getSystemCodeInput().getAttribute(value)).toEqual('');
    });

    it('Test if the user can edit then cancel + cancel system name & code', async () => {
      const cancelButton = page.getCancelButton();
      await browserWaitHelper.verifyElementClickability(cancelButton);
      await cancelButton.click();
      await browser.driver.sleep(defaultTime);

      const dialogCancelButton = page.getCancelButtonFromWarning();
      await browserWaitHelper.verifyElementClickability(dialogCancelButton);
      await dialogCancelButton.click();
      await browser.driver.sleep(defaultTime);

      await browserWaitHelper.verifyElementClickability(page.getSaveButton());
      await browserWaitHelper.verifyElementClickability(cancelButton);
      await browserWaitHelper.verifyElementClickability(page.getNewButton());
      await browserWaitHelper.verifyElementToBeDisabled(page.getDeleteButton());

      expect(page.getSystemNameInput().getAttribute(value)).toEqual(newSystemNameTest);
      expect(page.getSystemCodeInput().getAttribute(value)).toEqual(newSystemCodeTest);
    });

    it('Test if the user can edit then save system name & code (white spaces only)', async () => {
      const systemNameInput = page.getSystemNameInput();
      const systemCodeInput = page.getSystemCodeInput();
      await systemNameInput.clear();
      await systemCodeInput.clear();
      await systemNameInput.sendKeys(whiteSpacesValue);
      await systemCodeInput.sendKeys(whiteSpacesValue);
      const saveButton = page.getSaveButton();
      await browserWaitHelper.verifyElementToBeDisabled(saveButton);

      await systemNameInput.sendKeys(newSystemNameTest);
      await browserWaitHelper.verifyElementToBeDisabled(saveButton);

      await systemCodeInput.sendKeys(newSystemCodeTest);
      await browserWaitHelper.verifyElementClickability(page.getCancelButton());
      await browserWaitHelper.verifyElementClickability(page.getNewButton());
      await browserWaitHelper.verifyElementToBeDisabled(page.getDeleteButton());
      await browserWaitHelper.verifyElementClickability(saveButton);
    });
  });

  describe('System Manager Edit (without changes)', async () => {
    beforeEach(async () => {
      const selectFirstSystemNameCode = page.getSystemNameCode(0);
      await browserWaitHelper.verifyElementClickability(selectFirstSystemNameCode);
      await selectFirstSystemNameCode.click();
      await browser.driver.sleep(defaultTime);
    });

    it('Test if the user can cancel system name & code', async () => {
      const cancelButton = page.getCancelButton();
      await browserWaitHelper.verifyElementClickability(cancelButton);
      await cancelButton.click();
      await browser.driver.sleep(defaultTime);

      await browserWaitHelper.verifyElementToNotBePresent(page.getSaveButton());
      await browserWaitHelper.verifyElementToNotBePresent(cancelButton);
      await browserWaitHelper.verifyElementClickability(page.getNewButton());
      await browserWaitHelper.verifyElementToBeDisabled(page.getDeleteButton());
      await browserWaitHelper.verifyElementToBeDisabled(page.getSystemNameInput());
      await browserWaitHelper.verifyElementToBeDisabled(page.getSystemCodeInput());

      expect(page.getSystemNameInput().getAttribute(value)).toEqual('');
      expect(page.getSystemCodeInput().getAttribute(value)).toEqual('');
    });
  });

  describe('System Manager Delete', async () => {
    beforeEach(async () => {
      const selectFirstSystemNameCode = page.getSystemNameCode(0);
      await browserWaitHelper.verifyElementClickability(selectFirstSystemNameCode);
      await selectFirstSystemNameCode.click();
      await browser.driver.sleep(defaultTime);

      const deleteButton = page.getDeleteButton();
      await browserWaitHelper.verifyElementClickability(deleteButton);
      await deleteButton.click();
      await browser.driver.sleep(defaultTime);
    });

    it('Test delete a system name and code', async () => {
      const firstSystemName = await page.getUserEditableProperty(0, 0).getText();
      const firstSystemCode = await page.getUserEditableProperty(0, 1).getText();

      const deleteWarnigButton = page.getConfirmationButtonFromWarning();
      await browserWaitHelper.verifyElementClickability(deleteWarnigButton);
      await deleteWarnigButton.click();
      await browser.driver.sleep(defaultTime);

      const firstSystemNameCodeAfterDelete = page.getSystemNameCode(0);

      await browserWaitHelper.verifyElementTextToNotBePresent(firstSystemNameCodeAfterDelete, firstSystemName);
      await browserWaitHelper.verifyElementTextToNotBePresent(firstSystemNameCodeAfterDelete, firstSystemCode);
      await browserWaitHelper.verifyElementToNotBePresent(page.getSaveButton());
      await browserWaitHelper.verifyElementToNotBePresent(page.getCancelButton());
      expect(await page.getSystemNameInput().getAttribute(value)).toEqual('');
      expect(await page.getSystemCodeInput().getAttribute(value)).toEqual('');
    });

    it('Test canceling the attempt to delete a system name and code', async () => {
      const firstSystemName = await page.getUserEditableProperty(0, 0).getText();
      const firstSystemCode = await page.getUserEditableProperty(0, 1).getText();

      const cancelWarnigButton = page.getCancelButtonFromWarning();
      await browserWaitHelper.verifyElementClickability(cancelWarnigButton);
      await cancelWarnigButton.click();
      await browser.driver.sleep(defaultTime);

      await browserWaitHelper.verifyElementToBeDisabled(page.getSaveButton());
      await browserWaitHelper.verifyElementClickability(page.getCancelButton());
      await browserWaitHelper.verifyElementClickability(page.getNewButton());
      await browserWaitHelper.verifyElementClickability(page.getDeleteButton());
      expect(await page.getSystemNameInput().getAttribute(value)).toEqual(firstSystemName);
      expect(await page.getSystemCodeInput().getAttribute(value)).toEqual(firstSystemCode);
    });
  });

  //This test should be checked when data are not longer hard-coded
  it('Test delete when is just one system name and code', async () => {
    const selectSecondSystemType = page.getSystemType(1);
    await browserWaitHelper.verifyElementClickability(selectSecondSystemType);
    await selectSecondSystemType.click();
    await browser.driver.sleep(defaultTime);

    const selectFirstSystemNameCode = page.getSystemNameCode(0);
    await browserWaitHelper.verifyElementClickability(selectFirstSystemNameCode);
    await selectFirstSystemNameCode.click();
    await browser.driver.sleep(defaultTime);

    const firstSystemName = await page.getUserEditableProperty(0, 0).getText();
    const firstSystemCode = await page.getUserEditableProperty(0, 1).getText();

    await browserWaitHelper.verifyElementToBeDisabled(page.getSaveButton());
    await browserWaitHelper.verifyElementClickability(page.getCancelButton());
    await browserWaitHelper.verifyElementClickability(page.getNewButton());
    await browserWaitHelper.verifyElementToBeDisabled(page.getDeleteButton());
    expect(await page.getSystemNameInput().getAttribute(value)).toEqual(firstSystemName);
    expect(await page.getSystemCodeInput().getAttribute(value)).toEqual(firstSystemCode);
  });
});
