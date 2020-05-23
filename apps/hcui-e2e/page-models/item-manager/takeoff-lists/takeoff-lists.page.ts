import { by, element } from 'protractor/built';
import { EventHandler } from '../../../common/event-handler';
import { BrowserWaitHelper } from '../../../common/helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export const _timeout: number = 60000;

export class TakeoffListsPage {
  ActiveTakeoffList = element(by.css('[class="grid-item grid-item-card active"]'));

  public async GetActiveTakeoffListName() {
    return await new EventHandler().GetElementText(this.ActiveTakeoffList);
  }
}
