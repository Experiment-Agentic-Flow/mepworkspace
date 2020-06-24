import { browser, protractor } from 'protractor/built';
import * as ErrorsResources from '../../../common/resources/errors/errors.resources.json';

export class BrowserWaitHelper {
  constructor() {
    this.Timeout = 10000;
  }

  Timeout: number;

  public async BrowserWaitForElementToBeClickable(element: any, timeout: number = this.Timeout) {
    await browser.wait(
      protractor.ExpectedConditions.elementToBeClickable(element),
      timeout,
      ErrorsResources.BrowserWait.replace('{param1}', 'elementToBeClickable') + element.locator().toString()
    );
  }

  public async BrowserWaitUntilPresenceOf(element: any, timeout: number = this.Timeout) {
    await browser.wait(
      protractor.ExpectedConditions.presenceOf(element),
      timeout,
      ErrorsResources.BrowserWait.replace('{param1}', 'presenceOf') + element.locator().toString()
    );
  }

  public async BrowserWaitUntilInvisibilityOf(element: any, timeout: number = this.Timeout) {
    await browser.wait(
      protractor.ExpectedConditions.invisibilityOf(element),
      timeout,
      ErrorsResources.BrowserWait.replace('{param1}', 'invisibilityOf') + element.locator().toString()
    );
  }

  public async BrowserWaitUntilVisibilityOf(element: any, timeout: number = this.Timeout) {
    await browser.wait(
      protractor.ExpectedConditions.visibilityOf(element),
      timeout,
      ErrorsResources.BrowserWait.replace('{param1}', 'visibilityOf') + element.locator().toString()
    );
  }
} // end BrowserWaitHelper
