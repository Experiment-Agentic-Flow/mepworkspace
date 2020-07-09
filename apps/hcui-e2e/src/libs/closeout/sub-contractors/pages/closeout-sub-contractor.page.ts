import { browser, by } from 'protractor/built';
import { browserWaitUntilVisibilityOf } from '../../../common/utils/browser-wait-helper.util';

export class CloseoutSubcontractorsPage {
  addSubcontractorGroupButton = browser.element(by.id('btnAddSubContractorGroup'));
  addQuoteButton = browser.element(by.id('btnAddSubContractor'));
  lumpSumTextBox = browser.element(by.id('lumpSum')).element(by.tagName('input'));
  useQuoteLink = browser.element(by.id('spanUseSubContractorQuote'));

  subTotal = browser.element(by.css('.subtotal-section'));
  totalCost = browser.element(by.css('.total-cost-subgroup'));
  projectTotal = browser.element.all(by.css('.total-value')).last();

  taxInputBox = browser.element(by.id('tax')).element(by.tagName('input'));
  overheadInputBox = browser.element(by.id('overhead')).element(by.tagName('input'));
  markupInputBox = browser.element(by.id('markup')).element(by.tagName('input'));

  async clickAddSubcontractorGroupButton() : Promise<void>{
    await this.addSubcontractorGroupButton.click();
    await browserWaitUntilVisibilityOf(this.addQuoteButton, 1000);
  }

  async clickAddQuoteButton(): Promise<void> {
    await this.addQuoteButton.click();
    await browserWaitUntilVisibilityOf(this.lumpSumTextBox, 1000);
  }

  async clickUseQuoteLink(): Promise<void>{
    await this.useQuoteLink.click();
    await browser.sleep(5000);
  }
  
  //get values functions
  async getLumpSum(): Promise<string> {
    return await this.lumpSumTextBox.getAttribute('value');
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