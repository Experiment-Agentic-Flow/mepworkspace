/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, protractor } from 'protractor';

export class BrowserWaitHelper {
  readonly timeout = 5000;
  readonly EC = protractor.ExpectedConditions;

  async waitForElement(ele) {
    await browser.wait(
      this.EC.visibilityOf(ele),
      this.timeout,
      'Element taking too long to appear.'
    );
  }

  async waitForButton(ele) {
    await browser.wait(
      this.EC.presenceOf(ele),
      this.timeout,
      `${ele.getText()} button is not present.`
    );
  }

  async waitForElementToBeClickable(ele) {
    await browser.wait(
      this.EC.elementToBeClickable(ele),
      this.timeout,
      'Element is not clickable.'
    );
  }

  async waitForTextToBePresentInElement(ele, txt) {
    await browser.wait(
      this.EC.textToBePresentInElement(ele, txt),
      this.timeout,
      `${ele.getText()} is not equal with ${txt}`
    );
  }
}
