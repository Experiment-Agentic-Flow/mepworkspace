import { browser, by, element, $, $$, protractor } from 'protractor/built';
import { browserWaitUntilUrlIs, browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf, browserWaitUntilElementIsClickable } from '../../../../src/libs/common/utils/browser-wait-helper.util';


export class CloseoutSubcontractorsPage {

  addSubcontractorGroupButton = browser.element(by.id('btnAddSubContractorGroup'));
  addQuoteButton = browser.element(by.id('btnAddSubContractor'));
  lumpSumTextBox = browser.element(by.id('lumpSum'));
  useQuote = browser.element(by.id('spanUseSubContractorQuote'));

  subTotal = browser.element(by.css('.subtotal-section'));
  totalCost = browser.element(by.css('.total-cost-subgroup'));
  projectTotal = browser.element.all(by.css('.total-value')).last();


  async clickAddSubcontractorGroupButton() : Promise<void>{
    await this.addSubcontractorGroupButton.click();
    await browserWaitUntilVisibilityOf(this.addQuoteButton, 1000);
  }

  async clickAddQuoteButton(): Promise<void> {
    await this.addQuoteButton.click();
    await browserWaitUntilVisibilityOf(this.lumpSumTextBox, 1000);
  }

  async clickUseQuote(): Promise<void>{
    await this.useQuote.click();
    await browser.sleep(5000);
  }

  async getLumpSum(): Promise<string> {
    return await this.lumpSumTextBox.getAttribute('ng-reflect-format');
  }

  async getSubTotal(): Promise<string> {
    return await this.subTotal.getText();
  }

  async getTotalCost(): Promise<string> {
    return await this.totalCost.getText();
  }

  async getProjectTotal(): Promise<string> {
    return await this.projectTotal.getText();
  }

}; 