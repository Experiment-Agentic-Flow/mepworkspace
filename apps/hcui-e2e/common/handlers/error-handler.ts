import { BrowserWaitHelper } from '../helpers/common/browser-wait.helper';

export class ErrorHandler {
  BrowserWaitHelper: BrowserWaitHelper;

  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
  }

  public async IsErrorMessagePresent(error, element) {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element);
    let value = null;
    let count = await element.count();
    for (let i = 0; i < count; i++) {
      value = await element.get(i).getText();
      if (value == error) {
        return value;
      }
    }
    return 'Error not found';
  }
}
