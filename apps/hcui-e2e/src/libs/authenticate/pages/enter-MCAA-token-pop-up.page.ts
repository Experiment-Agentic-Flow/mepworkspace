import { browser, by, ExpectedConditions } from 'protractor';
import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { McaaAuthenticationPassPopUpPage } from './mcaa-authentication-pass-pop-up.page';
import { protractor } from 'protractor/built/ptor';
import { McaaAuthenticationFailPopUpPage } from './mcaa-authentication-fail-pop-up.page';

export class EnterMcaaTokenPopUpPage {
  enterMcaaPopUpTitle = browser.element(by.id('mcaaAuthenticationTitle'));
  mcaaAuthenticationCodeTextBox = browser.element(by.id('authenticationCodeTextBox')).element(by.tagName('input'));
  buttonCancelMcaaAuthentication = browser.element(by.id('buttonCancelMcaaAuthentication'));
  buttonSaveMcaaAuthentication = browser.element(by.id('buttonSaveMcaaAuthentication'));

  async clearMcaaTokenTextBox(): Promise<void> {
    const existingText = await this.mcaaAuthenticationCodeTextBox.getAttribute('value');
    for (let textLength = 0; textLength < existingText.length; textLength++) {
      await this.mcaaAuthenticationCodeTextBox.sendKeys(protractor.Key.BACK_SPACE);
    }
  }

  async enterMcaaToken(token: string): Promise<void> {
    await this.enterMcaaPopUpTitle.click();
    await this.clearMcaaTokenTextBox();
    await this.mcaaAuthenticationCodeTextBox.sendKeys(token);
  }

  async cancelMcaaAuthentication(): Promise<void> {
    await this.buttonCancelMcaaAuthentication.click();
    await browserWaitUntilInvisibilityOf(this.enterMcaaPopUpTitle, 120000);
  }

  async saveMcaaAuthentication(): Promise<void> {
    const mcaaAuthenticationPassPopUpPage = new McaaAuthenticationPassPopUpPage();
    const mcaaAuthenticationFailPopUpPage = new McaaAuthenticationFailPopUpPage();

    await this.buttonSaveMcaaAuthentication.click();
    await browser.wait(ExpectedConditions.or(
      ExpectedConditions.visibilityOf(mcaaAuthenticationPassPopUpPage.mcaaAuthenticatedTitle),
      ExpectedConditions.visibilityOf(mcaaAuthenticationFailPopUpPage.mcaaAuthenticationFailedPopUpTitle)), 12000);
  }

  async isSaveMcaaAuthenticationButtonClickable(): Promise<boolean> {
    return await this.buttonSaveMcaaAuthentication.click().then(() => {
      return true;
    }, () => {
      return false;
    })
  }
}