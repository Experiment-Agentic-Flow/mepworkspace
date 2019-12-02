import { browser, by } from "protractor";
import { browserWaitUntilUrlIs } from "../../common/utils/browser-wait-helper.util";

export class McaaAuthenticationPassPage {
  backToEstimateButton = browser.element(by.id('backToEstimatingButton'));
  mcaaAuthenticatedTitle = browser.element(by.id('mcaaAuthenticatedTitle'));

  async clickBackToEstimating(): Promise<void> {
    await this.backToEstimateButton.click();
    await browserWaitUntilUrlIs(browser.baseUrl + '/estimates', 120000);
  }

  async isMcaaAuthenticatedTitleDisplayed(): Promise<boolean> {
    return await this.mcaaAuthenticatedTitle.isDisplayed().then(()=>{
      return true;
    },()=>{
      return false;
    })
  }
}