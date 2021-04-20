/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, protractor, ElementFinder } from 'protractor';

export class BrowserWaitHelper {
  readonly timeout = 5000;
  readonly EC = protractor.ExpectedConditions;

  async selectTableOptions(selectSelect: any, sleepTime_500ms: number, countSelectDropDownMenu_Options: any, optionSelected: number) {
    await selectSelect.click();
    await browser.driver.sleep(sleepTime_500ms);
    await countSelectDropDownMenu_Options.get(optionSelected).click();
    await browser.driver.sleep(sleepTime_500ms);
  }

  async verifyElementPresence(element: ElementFinder) {
    const id = await element.getId();
    const tagName = await element.getTagName();
    await browser.wait(this.EC.presenceOf(element), this.timeout, `${tagName} with id:${id} is not present`);
  }

  async verifyElementVisibility(element: ElementFinder) {
    const id = await element.getId();
    const tagName = await element.getTagName();
    await browser.wait(this.EC.visibilityOf(element), this.timeout, `${tagName} with id:${id} is not visible`);
  }

  async verifyElementInvisibility(element: ElementFinder) {
    const id = await element.getId();
    const tagName = await element.getTagName();
    await browser.wait(this.EC.invisibilityOf(element), this.timeout, `${tagName} with id:${id} is not visible`);
  }

  async waitForElementToBeClickable(element: ElementFinder) {
    const id = await element.getId();
    const tagName = await element.getTagName();
    await browser.wait(
      this.EC.elementToBeClickable(element),
      this.timeout,
      `${tagName} with id:${id}  is not clickable`
    );
  }

  async verifyElementToBeDisabled(element: ElementFinder) {
    const id = await element.getId();
    const tagName = await element.getTagName();
    await browser.wait(
      this.EC.not(this.EC.elementToBeClickable(element)),
      this.timeout,
      `${tagName} with id:${id}  is not disabled`
    );
  }

  async verifyElementTextPresence(element: ElementFinder, text: string) {
    const id = await element.getId();
    const tagName = await element.getTagName();
    await browser.wait(
      this.EC.textToBePresentInElement(element, text),
      this.timeout,
      `${tagName} with id:${id} does not contain ${text}`
    );
  }

  async verifyElementToNotBePresent(element: ElementFinder) {
    await browser.wait(this.EC.stalenessOf(element), this.timeout, `Element is present`);
  }
}
