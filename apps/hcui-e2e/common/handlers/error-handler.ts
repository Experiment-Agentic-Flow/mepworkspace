import { BrowserWaitHelper } from '../helpers/common/browser-wait.helper';

export class ErrorHandler {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
  }

  BrowserWaitHelper: BrowserWaitHelper;

  public async IsErrorMessagePresent(error: string, element: any) {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element);
    let value = null;
    const count = await element.count();
    for (let i = 0; i < count; i++) {
      value = await element.get(i).getText();
      if (value === error) {
        return value;
      }
    }
    return 'Error not found';
  }
}
