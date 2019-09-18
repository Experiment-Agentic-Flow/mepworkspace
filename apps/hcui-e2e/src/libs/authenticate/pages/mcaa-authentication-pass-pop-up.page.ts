import { browser, by } from "protractor";
import { browserWaitUntilInvisibilityOf } from "../../common/utils/browser-wait-helper.util";

export class McaaAuthenticationPassPopUpPage {
  backToEstimateButton = browser.element(by.id('backToEstimatingButton'));
  mcaaAuthenticatedTitle = browser.element(by.id('mcaaAuthenticatedTitle'));

  async clickBackToEstimating(): Promise<void> {
    await this.backToEstimateButton.click();
    await browserWaitUntilInvisibilityOf(this.mcaaAuthenticatedTitle, 120000);
  }

}