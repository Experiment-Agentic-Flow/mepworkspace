import { browser } from 'protractor/built';
import { BrowserWaitHelper } from './helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();

export class EventHandler {
  public async Click(element, index?) {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(element);
    index == null ? await element.click() : await element.get(index).click();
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

  public async GetDateTomorrow() {
    var date = new Date();
    date.setDate(date.getDate() + 1);
    return date.toLocaleDateString('en', { month: '2-digit', day: '2-digit', year: 'numeric' });
  }
}
