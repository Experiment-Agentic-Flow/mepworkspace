import { by, element } from 'protractor/built';
import { EventHandler } from "../../hcui-e2e/common/handlers/event-handler";
import { BrowserWaitHelper } from '../../hcui-e2e/common/helpers/common/browser-wait.helper';

export class ToastMessagePage {
  constructor() {
    this.EventHandler = new EventHandler();
    this.BrowserWaitHelper = new BrowserWaitHelper();
  }

  EventHandler: EventHandler;
  BrowserWaitHelper: BrowserWaitHelper;

  //element locators
  greenToastMessage = element.all(by.className('dx-toast-message'));

  public async greenToasterVerified(): Promise <any> {
    await this.EventHandler.GetElementText(this.greenToastMessage,0)
  };

}; // end ToastMessagePage