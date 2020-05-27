import { browser, by, element } from 'protractor/built';
import { BrowserWaitHelper } from '../../../common/helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export const _timeout: number = 60000;

export class ItemLibraryPage {
  ActiveFolder = element(by.css('[class="folder list-item activeElement"]'));
  ActiveItemList = element(by.css('[class="list list-item activeElement"]'));

  public async GetActiveFolderName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ActiveFolder);
    await browser.sleep(100);
    return await this.ActiveFolder.getText();
  }

  public async GetActiveItemListName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ActiveItemList);
    await browser.sleep(100);
    return await this.ActiveItemList.getText();
  }
}
