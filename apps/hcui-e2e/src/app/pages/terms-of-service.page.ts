import { browser, by } from 'protractor';

export class TermsOfServicePage {
  static pageUrl = browser.baseUrl + '/eula';
  acceptButton = browser.element(by.id('acceptBtn'));
  termsOfServiceWindow = browser.element(by.className('dx-overlay-content dx-popup-normal dx-resizable'));

  async clickAcceptButton(): Promise<void> {
    const isWaitForAngularEnabled = await browser.waitForAngularEnabled();
    await browser.waitForAngularEnabled(false);
    await this.acceptButton.click();
    await browser.waitForAngularEnabled(isWaitForAngularEnabled);
  }

  async isTermsOfServiceWindowDisplayed() {
    return await this.termsOfServiceWindow.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }
}
