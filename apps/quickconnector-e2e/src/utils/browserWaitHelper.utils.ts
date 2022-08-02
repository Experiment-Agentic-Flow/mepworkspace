/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, protractor } from 'protractor';

export class BrowserWaitHelper {
  readonly timeout = 5000;
  readonly EC = protractor.ExpectedConditions;

  async waitForElementToBeVisible(ele, txt) {
    await browser.wait(this.EC.visibilityOf(ele), this.timeout, txt);
  }

  async waitForElementToBeInvisible(ele, txt) {
    await browser.wait(this.EC.invisibilityOf(ele), this.timeout, txt);
  }

  async waitForElementToBePresent(ele, txt) {
    await browser.wait(this.EC.presenceOf(ele), this.timeout, txt);
  }

  async waitForElementToBeClickable(ele, txt) {
    await browser.wait(this.EC.elementToBeClickable(ele), this.timeout, txt);
  }

  async waitForTextToBePresentInElement(ele, txt) {
    await browser.wait(
      this.EC.textToBePresentInElement(ele, txt),
      this.timeout,
      `${ele.getText()} is not equal with ${txt}`
    );
  }
}
