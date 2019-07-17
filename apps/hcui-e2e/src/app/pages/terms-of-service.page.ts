import { browser, by } from 'protractor';

export class TermsOfServicePage {
    acceptButton = browser.element(by.cssContainingText('button.btn.btn-default','Accept'));
    termsOfServiceWindow = browser.element(by.className('dx-overlay-content dx-popup-normal dx-resizable'));
    
    async clickAcceptButton() {
      await browser.executeScript('arguments[0].scrollIntoView()',this.acceptButton);
      await this.acceptButton.click();
    }

    async isTermsOfServiceWindowDisplayed() {
      return await this.termsOfServiceWindow.isDisplayed().then(()=>{
        return true;
      },()=>{
        return false;
      })
    }
}