import { browser, by } from "protractor";
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from "../../common/utils/browser-wait-helper.util";
import { EnterMcaaTokenPopUpPage } from "./enter-MCAA-token-pop-up.page";

export class McaaAuthenticationFailPopUpPage {
  mcaaAuthenticationFailedPopUpTitle = browser.element(by.id('mcaaAuthenticationFailedTitle'));
  explanationText = browser.element(by.id('explanationText'));
  buttonContinueWithoutMcaa = browser.element(by.id('buttonContinueWithoutMcaa'));
  buttonTryAgain = browser.element(by.id('buttonTryAgain'));

  async clickTryAgainButton(): Promise<void> {
    const enterMcaaTokenPopUpPage = new EnterMcaaTokenPopUpPage();

    await this.buttonTryAgain.click();
    await browserWaitUntilVisibilityOf(enterMcaaTokenPopUpPage.enterMcaaPopUpTitle, 120000);
  }

  async clickContinueWithoutMcaaButton(): Promise<void> {
    await this.buttonContinueWithoutMcaa.click();
    await browserWaitUntilInvisibilityOf(this.mcaaAuthenticationFailedPopUpTitle, 120000);
  }

}