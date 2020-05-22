import { browser, protractor } from 'protractor/built';

export var _until = protractor.ExpectedConditions;
export var _timeout = 10000;

export class BrowserWaitHelper {
  public async BrowserWaitForElementToBeClickable(elementName, timeout = _timeout): Promise<any> {
    await browser.wait(
      protractor.ExpectedConditions.elementToBeClickable(elementName),
      timeout,
      'Element taking too long to appear in the DOM - elementToBeClickable for element:' +
        elementName.locator().toString() +
        '!!!'
    );
  }

  public async BrowserWaitUntilPresenceOf(elementName, timeout = _timeout): Promise<any> {
    await browser.wait(
      _until.presenceOf(elementName),
      timeout,
      'Element taking too long to appear in the DOM - presenceOf for element:' +
        elementName.locator().toString() +
        '!!!'
    );
  }

  public async BrowserWaitUntilInvisibilityOf(elementName, timeout = _timeout): Promise<any> {
    await browser.wait(
      _until.invisibilityOf(elementName),
      timeout,
      'Element taking too long to appear in the DOM - invisibilityOf for element:' +
        elementName.locator().toString() +
        '!!!'
    );
  }

  public async BrowserWaitUntilVisibilityOf(elementName, timeout = _timeout): Promise<any> {
    await browser.wait(
      _until.visibilityOf(elementName),
      timeout,
      'Element taking too long to appear in the DOM - visibilityOf for element:' +
        elementName.locator().toString() +
        '!!!'
    );
  }
} // end BrowserWaitHelper
