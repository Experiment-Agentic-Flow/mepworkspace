import { browser, by, element, $, $$, protractor } from 'protractor/built';
import { browserWaitUntilUrlIs, browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf, browserWaitUntilElementIsClickable } from '../../../../src/libs/common/utils/browser-wait-helper.util';


export class CloseoutSubcontractorsPage {

  addSubcontractorGroupButton = browser.element(by.id('btnAddSubContractorGroup'));
  addQuoteButton = browser.element(by.id('btnAddSubContractor'));
  lumpSumTextBox = browser.element(by.css('#lumpSum .dx-texteditor-input'));
  useQuote = browser.element(by.id('spanUseSubContractorQuote'));

  subTotal = browser.element(by.css('.subtotal-section'));
  totalCost = browser.element(by.css('.total-cost-subgroup'));
  projectTotal = browser.element.all(by.css('.total-value')).last();
  taxTextBox = browser.element(by.id('tax'));
  overheadTextBox = browser.element(by.id('overhead'));
  markupTextBox = browser.element(by.id('markup'));
  taxTitle = browser.element.all(by.css('.footer-percentage .overhead-label')).get(2);
  overheadTitle = browser.element.all(by.css('.footer-percentage .overhead-label')).get(1);
  markupTitle = browser.element.all(by.css('.footer-percentage .overhead-label')).get(0)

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

  async isTaxTitleDisplayed(): Promise<boolean> {
    return this.taxTitle.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
  }

  async isOverheadTitleDisplayed(): Promise<boolean> {
    return this.overheadTitle.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
  }

  async isMarkupTitleDisplayed(): Promise<boolean> {
    return this.markupTitle.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
  }

  async isTaxTextboxDisplayed(): Promise<boolean> {
    return this.taxTextBox.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
  }

  async isOverheadTextboxDisplayed(): Promise<boolean> {
    return this.overheadTextBox.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
  }

  async isMarkupTextboxDisplayed(): Promise<boolean> {
    return this.markupTextBox.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
  }

}; 