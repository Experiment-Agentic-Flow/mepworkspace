import { browser, by } from 'protractor';
import { browserWaitUntilUrlIs } from '../../libs/common/utils/browser-wait-helper.util';

export class TermsOfServicePage {
    acceptButton = browser.element(by.cssContainingText('button.btn.btn-primary','Accept'));
    termsOfServiceWindow = browser.element(by.className('dx-overlay-content dx-popup-normal dx-resizable'));
    
    async clickAcceptButton() {
      await browser.executeScript('window.scrollTo(0,1000000);');
      await this.acceptButton.click();
      await browserWaitUntilUrlIs(browser.baseUrl + '/estimates', 120000);
    }

    async isTermsOfServiceWindowDisplayed() {
      return await this.termsOfServiceWindow.isDisplayed().then(()=>{
        return true;
      },()=>{
        return false;
      })
    }
}