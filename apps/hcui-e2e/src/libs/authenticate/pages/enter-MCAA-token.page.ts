import { browser, by, ExpectedConditions } from 'protractor';
import { browserWaitUntilInvisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { McaaAuthenticationPassPage } from './mcaa-authentication-pass.page';
import { protractor } from 'protractor/built/ptor';
import { McaaAuthenticationFailPage } from './mcaa-authentication-fail.page';

export class EnterMcaaTokenPopUpPage {
  enterMcaaPageTitle = browser.element(by.id('mcaaAuthenticationTitle'));
  mcaaAuthenticationCodeTextBox = browser.element(by.id('authenticationCodeTextBox')).element(by.tagName('input'));
  buttonCancelMcaaAuthentication = browser.element(by.id('buttonCancelMcaaAuthentication'));
  buttonSaveMcaaAuthentication = browser.element(by.id('buttonSaveMcaaAuthentication'));

  async isEnterMcaaPageTitleDisplayed(): Promise<boolean> {
    return await this.enterMcaaPageTitle.isDisplayed().then(()=>{
      return true;
    },()=>{
      return false;
    })
  }

  async clearMcaaTokenTextBox(): Promise<void> {
    const existingText = await this.mcaaAuthenticationCodeTextBox.getAttribute('value');
    for (let textLength = 0; textLength < existingText.length; textLength++) {
      await this.mcaaAuthenticationCodeTextBox.sendKeys(protractor.Key.BACK_SPACE);
    }
  }

  async enterMcaaToken(token: string): Promise<void> {
    await this.enterMcaaPageTitle.click();
    await this.clearMcaaTokenTextBox();
    await this.mcaaAuthenticationCodeTextBox.sendKeys(token);
  }

  async cancelMcaaAuthentication(): Promise<void> {
    await this.buttonCancelMcaaAuthentication.click();
    await browserWaitUntilInvisibilityOf(this.enterMcaaPageTitle, 120000);
  }

  async saveMcaaAuthentication(): Promise<void> {
    const mcaaAuthenticationPassPage = new McaaAuthenticationPassPage();
    const mcaaAuthenticationFailPage = new McaaAuthenticationFailPage();

    await this.buttonSaveMcaaAuthentication.click();
    await browser.wait(ExpectedConditions.or(
      ExpectedConditions.visibilityOf(mcaaAuthenticationPassPage.mcaaAuthenticatedTitle),
      ExpectedConditions.visibilityOf(mcaaAuthenticationFailPage.mcaaAuthenticationFailedPageTitle)), 120000);
  }

  async isSaveMcaaAuthenticationButtonClickable(): Promise<boolean> {
    return await this.buttonSaveMcaaAuthentication.click().then(() => {
      return true;
    }, () => {
      return false;
    })
  }
}