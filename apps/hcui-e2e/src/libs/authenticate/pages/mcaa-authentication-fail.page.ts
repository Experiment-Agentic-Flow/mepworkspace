import { browser, by } from "protractor";
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from "../../common/utils/browser-wait-helper.util";
import { EnterMcaaTokenPopUpPage } from "./enter-MCAA-token.page";

export class McaaAuthenticationFailPage {
  mcaaAuthenticationFailedPageTitle = browser.element(by.id('mcaaAuthenticationFailedTitle'));
  explanationText = browser.element(by.id('explanationText'));
  buttonContinueWithoutMcaa = browser.element(by.id('buttonContinueWithoutMcaa'));
  buttonTryAgain = browser.element(by.id('buttonTryAgain'));
  keyExpiredErrorMessage = browser.element(by.id('mcaaLinkDate'));

  async clickTryAgainButton(): Promise<void> {
    const enterMcaaTokenPopUpPage = new EnterMcaaTokenPopUpPage();

    await this.buttonTryAgain.click();
    await browserWaitUntilVisibilityOf(enterMcaaTokenPopUpPage.enterMcaaPageTitle, 120000);
  }

  async clickContinueWithoutMcaaButton(): Promise<void> {
    await this.buttonContinueWithoutMcaa.click();
    await browserWaitUntilInvisibilityOf(this.mcaaAuthenticationFailedPageTitle, 120000);
  }

  async isMcaaAuthenticationFailedPageTitleDisplayed(): Promise<boolean> {
    return await this.mcaaAuthenticationFailedPageTitle.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async userSettingsMcaaErrorMessage(): Promise<string> {
    return await this.keyExpiredErrorMessage.getText();
  }

}