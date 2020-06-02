import { browser, protractor } from 'protractor/built';
import * as CommonResources from '../common/resources/common.resources.json';
import { BrowserWaitHelper } from './helpers/common/browser-wait.helper';

export class EventHandler {
  BrowserWaitHelper: BrowserWaitHelper;

  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
  }

  public async Click(element, index?, timeout?) {
    timeout == null
      ? await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element)
      : await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element, timeout);
    index == null ? await element.click() : await element.get(index).click();
  }

  public async ClearAndClick(element, index?, timeout?) {
    await element.clear();
    await this.Click(element, index, timeout);
  }

  public async IsElementEnabled(element) {
    return await element.isEnabled();
  }

  public async GetElementMaxLength(element) {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element);
    return await element.getAttribute(CommonResources.MaxLength);
  }

  public async GetElementPlaceholder(element) {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element);
    return await element.getAttribute(CommonResources.Placeholder);
  }

  public async GetElementText(element) {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element);
    await browser.sleep(100);
    await this.Click(element);
    return await element.getText();
  }

  public async GetValueFromRadioButton(element) {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element);
    let value = null;
    let count = await element.count();
    for (let i = 0; i < count; i++) {
      value = await element.get(i).getAttribute('aria-checked');
      if (value == 'true') {
        return await element.get(i).getText();
      }
    }
    return null;
  }

  public async MouseDown(element) {
    await browser
      .actions()
      .mouseDown(element)
      .perform();
  }

  public async MouseMove(element) {
    await browser
      .actions()
      .mouseMove(element)
      .perform();
  }

  public async MouseUp(element) {
    await browser
      .actions()
      .mouseMove(element)
      .perform();
  }

  public async SelectValueFromElement(element, value, timeout?) {
    timeout == null
      ? await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element)
      : await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element, timeout);
    let index = 0;
    let count = await element.count();
    for (let i = 0; i < count; i++) {
      index = await element
        .get(i)
        .getText()
        .then(function(test) {
          if (test == value) {
            index = i;
          }
          return index;
        });
    }
    this.Click(element, index);
    await browser.sleep(500);
  }

  public async SendKeys(value: string) {
    await browser
      .actions()
      .sendKeys(value)
      .perform();
  }

  public async SendKeysPrepend(value: string) {
    // Set the cursor to the beginning of the existing text and add value
    await browser
      .actions()
      .sendKeys(protractor.Key.HOME)
      .sendKeys(value)
      .perform();
  }

  public async GetDate(days?) {
    let date = new Date();
    days == null ? date.setDate(date.getDate()) : date.setDate(date.getDate() + days);
    return date.toLocaleDateString('en', { month: '2-digit', day: '2-digit', year: 'numeric' });
  }
}
