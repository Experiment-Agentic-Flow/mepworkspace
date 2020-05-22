import { browser, by, element } from 'protractor/built';
import { BrowserWaitHelper } from '../../../common/helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export const _timeout: number = 60000;

export class TakeoffListsPage {
  ActiveTakeoffList = element(by.css('[class="grid-item grid-item-card active"]'));

  public async GetActiveTakeoffListName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ActiveTakeoffList);
    await browser.sleep(100);
    return await this.ActiveTakeoffList.getText();
  }
}
