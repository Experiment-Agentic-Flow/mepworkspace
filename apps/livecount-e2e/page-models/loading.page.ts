import { by, browser, element } from 'protractor/built';
import { BrowserWaitHelper } from '../../hcui-e2e/common/helpers/common/browser-wait.helper';

export class LoadingPage {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
  }

  BrowserWaitHelper: BrowserWaitHelper;

  //element locators
  BusyBackground = element(by.css('[class="mep-spinner-background"]'));

  public async WaitForInvisibleBusyBackground() {
    await this.BrowserWaitHelper.BrowserWaitUntilInvisibilityOf(this.BusyBackground, 10000);
  }
} // end LoadingPage
