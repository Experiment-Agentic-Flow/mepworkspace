import { by, element } from 'protractor/built';
import { EventHandler } from '../../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../../common/helpers/common/browser-wait.helper';

export class TakeoffListsPage {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
  }

  BrowserWaitHelper: BrowserWaitHelper;

  ActiveTakeoffList = element(by.css('[class="grid-item grid-item-card active"]'));
  SizeWarningTooltip = element(by.id('sizeWarningVisible'));

  public async GetActiveTakeoffListName() {
    return await new EventHandler().GetElementText(this.ActiveTakeoffList);
  }

  public async WaitForTooltipToBeVisible() {
    await this.BrowserWaitHelper.BrowserWaitUntilVisibilityOf(this.SizeWarningTooltip);
  }
}
