import { browser, by, ElementFinder, protractor } from 'protractor/built';
import { browserWaitUntilVisibilityOf } from '../../../common/utils/browser-wait-helper.util';

export class CloseoutSubcontractorsPage {
  addSubcontractorGroupButton = browser.element(by.id('btnAddSubContractorGroup'));
  allSubContractorGroups = browser.element(by.id('main-content')).element(by.tagName('mep-subgrouplist')).element(by.tagName('dx-list')).all(by.css('div[class^="dx-item dx-list-item"]'));
  projectTotal = browser.element.all(by.css('.total-value')).last();

  //sub-contractor group element finders 
  private getRequiredSubContractorGroup(groupNumber: number): ElementFinder {
    groupNumber = groupNumber - 1;
    return this.allSubContractorGroups.get(groupNumber);
  }

  private getEditButtonOnSubContractorGroup(groupNumber: number): ElementFinder {
    return this.getRequiredSubContractorGroup(groupNumber).element(by.id('iconEditSubGroup'));
  }

  private getSubContractorGroupHeader(groupNumber: number): ElementFinder {
    groupNumber = groupNumber - 1;
    return browser.element(by.id('subContractor_' + groupNumber))
  }

  private getEditNameInputBoxForTheGroup(groupNumber: number): ElementFinder {
    return this.getSubContractorGroupHeader(groupNumber).element(by.tagName('input'));
  }

  private getDeleteButtonForTheGroup(groupNumber: number): ElementFinder {
    return this.getRequiredSubContractorGroup(groupNumber).element(by.css('[class="subgroup-delete"]')).element(by.css('[class="ticons ticons-trash_outline"]'));
  }

  private getAddQuoteButtonForTheGroup(groupNumber: number): ElementFinder {
    return this.getRequiredSubContractorGroup(groupNumber).element(by.id('btnAddSubContractor'));
  }

  private getRequiredSubContractorQuote(groupNumber: number, quoteNumber: number): ElementFinder {
    quoteNumber = quoteNumber - 1;
    return this.getRequiredSubContractorGroup(groupNumber).all(by.css('div[class$="subcontrator-card"]')).get(quoteNumber);
  }

  private getSubTotalElementForTheGroup(groupNumber: number): ElementFinder {
    return this.getRequiredSubContractorGroup(groupNumber).element(by.css('.subtotal-section'));
  }

  private getTotalCostElementForTheGroup(groupNumber: number): ElementFinder {
    return this.getRequiredSubContractorGroup(groupNumber).element(by.css('.total-cost-subgroup'));
  }

  private getTaxInputBoxForTheGroup(groupNumber: number): ElementFinder {
    return this.getRequiredSubContractorGroup(groupNumber).element(by.id('tax')).element(by.css('[class="dx-texteditor-input-container"]')).element(by.tagName('input'));
  }

  private getOverheadInputBoxForTheGroup(groupNumber: number): ElementFinder {
    return this.getRequiredSubContractorGroup(groupNumber).element(by.id('overhead')).element(by.css('[class="dx-texteditor-input-container"]')).element(by.tagName('input'));
  }

  private getMarkupInputBoxForTheGroup(groupNumber: number): ElementFinder {
    return this.getRequiredSubContractorGroup(groupNumber).element(by.id('markup')).element(by.css('[class="dx-texteditor-input-container"]')).element(by.tagName('input'));
  }

  //quote element finders
  private getLumpSumInputBoxForTheQuote(groupNumber: number, quoteNumber: number): ElementFinder {
    return this.getRequiredSubContractorQuote(groupNumber, quoteNumber).element(by.id('lumpSum')).element(by.css('[class="dx-texteditor-input-container"]')).element(by.tagName('input'));
  }

  private getUseQuoteLinkForTheQuote(groupNumber: number, quoteNumber: number): ElementFinder {
    return this.getRequiredSubContractorQuote(groupNumber, quoteNumber).element(by.id('spanUseSubContractorQuote'));
  }

  private getUsingTextHolderForTheQuote(groupNumber, quoteNumber): ElementFinder {
    return this.getRequiredSubContractorQuote(groupNumber, quoteNumber).element(by.css('span[class="current-using"]'));
  }

  private getEditButtonOnQuote(groupNumber: number, quoteNumber: number): ElementFinder {
    return this.getRequiredSubContractorQuote(groupNumber, quoteNumber).element(by.id('iconEditSubContractor'));
  }

  private getEditInputBoxOnQuote(groupNumber: number, quoteNumber: number): ElementFinder {
    return this.getRequiredSubContractorQuote(groupNumber, quoteNumber).element(by.css('[class="subcontractor-name"]')).element(by.tagName('input'));
  }

  private getDeleteButtonOnQuote(groupNumber: number, quoteNumber: number): ElementFinder {
    return this.getRequiredSubContractorQuote(groupNumber, quoteNumber).element(by.id('iconDeleteSubContractor'));
  }
  //sub-contractor group functions 
  async addSubContractorGroup(groupNumber: number): Promise<void> {
    await this.addSubcontractorGroupButton.click();
    await browserWaitUntilVisibilityOf(this.getAddQuoteButtonForTheGroup(groupNumber), 1000);
  }

  async addMultipleSubContractorGroups(noOfGroups: number, startingGroupNumber: number): Promise<void> {
    for (let groupNumber = 0; groupNumber <= noOfGroups - 1; groupNumber++) {
      await this.addSubContractorGroup(startingGroupNumber);
      startingGroupNumber++;
    }
  }

  async renameGroup(groupNumber: number, newName: string): Promise<void> {
    await this.getEditButtonOnSubContractorGroup(groupNumber).click();
    await this.getEditNameInputBoxForTheGroup(groupNumber).click();
    await this.getEditNameInputBoxForTheGroup(groupNumber).clear();
    await this.getEditNameInputBoxForTheGroup(groupNumber).sendKeys(newName + protractor.Key.ENTER);
  }

  async addQuoteToTheGroup(groupNumber: number, quoteNumber: number): Promise<void> {
    await this.getAddQuoteButtonForTheGroup(groupNumber).click();
    await browserWaitUntilVisibilityOf(this.getLumpSumInputBoxForTheQuote(groupNumber, quoteNumber), 1000);
  }

  async deleteGroup(groupNumber: number): Promise<void> {
    await this.getDeleteButtonForTheGroup(groupNumber).click();
  }

  async getSubTotalForTheGroup(groupNumber: number): Promise<string> {
    return await this.getSubTotalElementForTheGroup(groupNumber).getText();
  }

  async getTotalCostForTheGroup(groupNumber: number): Promise<string> {
    return await this.getTotalCostElementForTheGroup(groupNumber).getText();
  }

  async getTotalCostForEachGroup(): Promise<string[]> {
    const totalCostForEachGroup: string[] = [];
    const noOfAllGroups = await this.allSubContractorGroups.count();
    for (let groupNumber = 1; groupNumber <= noOfAllGroups; groupNumber++) {
      const groupName = await this.getTotalCostElementForTheGroup(groupNumber).getText();
      totalCostForEachGroup.push(groupName.replace(/\n/, ' '));
    }
    return totalCostForEachGroup;
  }

  async getSubContractorGroupName(groupNumber: number): Promise<string> {
    return this.getSubContractorGroupHeader(groupNumber).getText();
  }

  async getAllSubContractorGroupNames(): Promise<string[]> {
    const allSubContractorGroupNames: string[] = [];
    const noOfAllGroups = await this.allSubContractorGroups.count();
    for (let groupNumber = 1; groupNumber <= noOfAllGroups; groupNumber++) {
      const groupName = await this.getSubContractorGroupHeader(groupNumber).getText();
      allSubContractorGroupNames.push(groupName);
    }
    return allSubContractorGroupNames;
  }

  //sub-contractor quote functions
  async clickUseQuoteLink(groupNumber: number, quoteNumber: number): Promise<void> {
    await this.getUseQuoteLinkForTheQuote(groupNumber, quoteNumber).click();
    await browserWaitUntilVisibilityOf(this.getUsingTextHolderForTheQuote(groupNumber, quoteNumber), 1000);
  }

  async getLumpSumForTheQuote(groupNumber: number, quoteNumber: number): Promise<string> {
    return await this.getLumpSumInputBoxForTheQuote(groupNumber, quoteNumber).getAttribute('value');
  }

  async renameQuote(groupNumber: number, quoteNumber: number, newName: string): Promise<void> {
    await browser.actions().mouseMove(this.getRequiredSubContractorQuote(groupNumber, quoteNumber)).perform();
    await this.getEditButtonOnQuote(groupNumber, quoteNumber).click();
    await this.getEditInputBoxOnQuote(groupNumber, quoteNumber).click();
    await this.getEditInputBoxOnQuote(groupNumber, quoteNumber).clear();
    await this.getEditInputBoxOnQuote(groupNumber, quoteNumber).sendKeys(newName + protractor.Key.ENTER);
  }

  async deleteQuote(groupNumber: number, quoteNumber: number): Promise<void> {
    await browser.actions().mouseMove(this.getRequiredSubContractorQuote(groupNumber, quoteNumber)).perform();
    await this.getDeleteButtonOnQuote(groupNumber, quoteNumber).click();
  }

  async getQuoteName(groupNumber: number, quoteNumber: number): Promise<string> {
    return this.getRequiredSubContractorQuote(groupNumber, quoteNumber).element(by.css('[class="subcontractor-name"]')).getText();
  }

  async getFirstQuoteNameForEachGroup(): Promise<string[]> {
    const quoteNames: string[] = [];
    const noOfAllGroups = await this.allSubContractorGroups.count();
    for (let groupNumber = 1; groupNumber <= noOfAllGroups; groupNumber++) {
      const groupName = await this.getQuoteName(groupNumber,1);
      quoteNames.push(groupName);
    }
    return quoteNames;
  }

  //project total
  async getProjectTotal(): Promise<string> {
    return await this.projectTotal.getText();
  }

  //enter values functions
  async enterNewLumpSum(groupNumber: number, quoteNumber: number, value: string): Promise<void> {
    await this.getLumpSumInputBoxForTheQuote(groupNumber, quoteNumber).click();
    await this.getLumpSumInputBoxForTheQuote(groupNumber, quoteNumber).sendKeys(value + protractor.Key.ENTER);
  }

  async enterNewTax(groupNumber: number, value: string): Promise<void> {
    await this.getTaxInputBoxForTheGroup(groupNumber).click();
    await this.getTaxInputBoxForTheGroup(groupNumber).sendKeys(value + protractor.Key.ENTER);
  }

  async enterNewOverhead(groupNumber: number, value: string): Promise<void> {
    await this.getOverheadInputBoxForTheGroup(groupNumber).click();
    await this.getOverheadInputBoxForTheGroup(groupNumber).sendKeys(value + protractor.Key.ENTER);
  }

  async enterNewMarkup(groupNumber: number, value: string): Promise<void> {
    await this.getMarkupInputBoxForTheGroup(groupNumber).click();
    await this.getMarkupInputBoxForTheGroup(groupNumber).sendKeys(value + protractor.Key.ENTER);
  }

  async enterNewGroupName(groupNumber: number, newName: string): Promise<void> {
    await this.getEditButtonOnSubContractorGroup(groupNumber).click();
    await this.getEditNameInputBoxForTheGroup(groupNumber).sendKeys(newName + protractor.Key.ENTER);
  }
}; 