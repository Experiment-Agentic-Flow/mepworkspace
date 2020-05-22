import { browser, protractor } from 'protractor/built';
import * as CommonResources from '../common/resources/common.resources.json';
import { BrowserWaitHelper } from './helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();

export class EventHandler {
  public async Click(element, index?) {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(element);
    index == null ? await element.click() : await element.get(index).click();
  }

  public async ClearAndClick(element, index?) {
    await element.clear();
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(element);
    index == null ? await element.click() : await element.get(index).click();
  }

  public async IsElementEnabled(element) {
    return await element.isEnabled();
  }

  public async GetElementMaxLength(element) {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(element);
    return await element.getAttribute(CommonResources.MaxLength);
  }

  public async GetElementPlaceholder(element) {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(element);
    return await element.getAttribute(CommonResources.Placeholder);
  }

  public async GetElementText(element) {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(element);
    await browser.sleep(100);
    return await element.getText();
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

  public async GetDateTomorrow() {
    var date = new Date();
    date.setDate(date.getDate() + 1);
    return date.toLocaleDateString('en', { month: '2-digit', day: '2-digit', year: 'numeric' });
  }
}
