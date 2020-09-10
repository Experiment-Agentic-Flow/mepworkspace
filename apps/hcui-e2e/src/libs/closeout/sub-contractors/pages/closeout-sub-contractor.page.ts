import { browser, by, ElementFinder, protractor } from 'protractor/built';
import { browserWaitUntilVisibilityOf, browserWaitUntilExpression } from '../../../common/utils/browser-wait-helper.util';
import { CloseoutPage } from '../../pages/closeout.page';

const closeoutPage = new CloseoutPage();
export class CloseoutSubcontractorsPage {
  addSubcontractorGroupButton = browser.element(by.id('btnAddSubContractorGroup'));
  allSubContractorGroups = browser.element(by.id('main-content')).element(by.tagName('mep-subgrouplist')).element(by.tagName('dx-list')).all(by.css('div[class^="dx-item dx-list-item"]'));

  //sub-contractor group element finders 
  private getRequiredSubContractorGroup(groupNumber: number): ElementFinder {
    groupNumber = groupNumber - 1;
    return this.allSubContractorGroups.get(groupNumber);
  }

  private getSubContractorGroupEditButton(groupNumber: number): ElementFinder {
    return this.getRequiredSubContractorGroup(groupNumber).element(by.id('iconEditSubGroup'));
  }

  private getSubContractorGroupHeader(groupNumber: number): ElementFinder {
    groupNumber = groupNumber - 1;
    return browser.element(by.id('subContractor_' + groupNumber))
  }

  private getGroupEditNameInputBox(groupNumber: number): ElementFinder {
    return this.getSubContractorGroupHeader(groupNumber).element(by.tagName('input'));
  }

  private getGroupDeleteButton(groupNumber: number): ElementFinder {
    return this.getRequiredSubContractorGroup(groupNumber).element(by.css('[class="subgroup-delete"]')).element(by.css('[class="ticons ticons-trash_outline"]'));
  }

  private getAddQuoteButtonForTheGroup(groupNumber: number): ElementFinder {
    return this.getRequiredSubContractorGroup(groupNumber).element(by.id('btnAddSubContractor'));
  }

  private getRequiredSubContractorQuote(groupNumber: number, quoteNumber: number): ElementFinder {
    quoteNumber = quoteNumber - 1;
    return this.getRequiredSubContractorGroup(groupNumber).all(by.css('div[class$="subcontrator-card"]')).get(quoteNumber);
  }

  private getGroupSubTotalElement(groupNumber: number): ElementFinder {
    return this.getRequiredSubContractorGroup(groupNumber).element(by.css('.subtotal-section'));
  }

  private getGroupTotalCostElement(groupNumber: number): ElementFinder {
    return this.getRequiredSubContractorGroup(groupNumber).element(by.css('.total-cost-subgroup'));
  }

  private getGroupTaxInputBox(groupNumber: number): ElementFinder {
    return this.getRequiredSubContractorGroup(groupNumber).element(by.id('tax')).element(by.css('[class="dx-texteditor-input-container"]')).element(by.tagName('input'));
  }

  private getGroupOverheadInputBox(groupNumber: number): ElementFinder {
    return this.getRequiredSubContractorGroup(groupNumber).element(by.id('overhead')).element(by.css('[class="dx-texteditor-input-container"]')).element(by.tagName('input'));
  }

  private getGroupMarkupInputBox(groupNumber: number): ElementFinder {
    return this.getRequiredSubContractorGroup(groupNumber).element(by.id('markup')).element(by.css('[class="dx-texteditor-input-container"]')).element(by.tagName('input'));
  }

  //quote element finders
  private getQuoteLumpSumInputBox(groupNumber: number, quoteNumber: number): ElementFinder {
    return this.getRequiredSubContractorQuote(groupNumber, quoteNumber).element(by.id('lumpSum')).element(by.css('[class="dx-texteditor-input-container"]')).element(by.tagName('input'));
  }

  private getUseQuoteLink(groupNumber: number, quoteNumber: number): ElementFinder {
    return this.getRequiredSubContractorQuote(groupNumber, quoteNumber).element(by.id('spanUseSubContractorQuote'));
  }

  private getQuoteUsingTextHolder(groupNumber, quoteNumber): ElementFinder {
    return this.getRequiredSubContractorQuote(groupNumber, quoteNumber).element(by.css('span[class="current-using"]'));
  }

  private getQuoteEditButton(groupNumber: number, quoteNumber: number): ElementFinder {
    return this.getRequiredSubContractorQuote(groupNumber, quoteNumber).element(by.id('iconEditSubContractor'));
  }

  private getQuoteEditInputBox(groupNumber: number, quoteNumber: number): ElementFinder {
    return this.getRequiredSubContractorQuote(groupNumber, quoteNumber).element(by.css('[class="subcontractor-name"]')).element(by.tagName('input'));
  }

  private getQuoteDeleteButton(groupNumber: number, quoteNumber: number): ElementFinder {
    return this.getRequiredSubContractorQuote(groupNumber, quoteNumber).element(by.id('iconDeleteSubContractor'));
  }
  //sub-contractor group functions 
  async addSubContractorGroup(): Promise<void> {
    const noOfAllGroups = await this.allSubContractorGroups.count();
    await browser.executeScript("arguments[0].scrollIntoView()", this.addSubcontractorGroupButton);
    await this.addSubcontractorGroupButton.click();
    await browserWaitUntilExpression(async () => await this.allSubContractorGroups.count() === noOfAllGroups + 1);
  }

  async renameGroup(groupNumber: number, newName: string): Promise<void> {
    await browser.executeScript("arguments[0].scrollIntoView()", this.getSubContractorGroupEditButton(groupNumber));
    await this.getSubContractorGroupEditButton(groupNumber).click();
    await this.getGroupEditNameInputBox(groupNumber).click();
    await this.getGroupEditNameInputBox(groupNumber).clear();
    await this.getGroupEditNameInputBox(groupNumber).sendKeys(newName + protractor.Key.ENTER);
  }

  async addQuoteToTheGroup(groupNumber: number, quoteNumber: number): Promise<void> {
    await browser.executeScript("arguments[0].scrollIntoView()", this.getAddQuoteButtonForTheGroup(groupNumber));
    await this.getAddQuoteButtonForTheGroup(groupNumber).click();
    await browserWaitUntilVisibilityOf(this.getQuoteLumpSumInputBox(groupNumber, quoteNumber), 1000);
  }

  async deleteGroup(groupNumber: number): Promise<void> {
    await browser.executeScript("arguments[0].scrollIntoView()", this.getGroupDeleteButton(groupNumber));
    await this.getGroupDeleteButton(groupNumber).click();
  }

  async getGroupSubTotal(groupNumber: number): Promise<string> {
    await browser.executeScript("arguments[0].scrollIntoView()", this.getGroupSubTotalElement(groupNumber));
    return await this.getGroupSubTotalElement(groupNumber).getText();
  }

  async getGroupTotalCost(groupNumber: number): Promise<string> {
    await browser.executeScript("arguments[0].scrollIntoView()", this.getGroupTotalCostElement(groupNumber));
    return await this.getGroupTotalCostElement(groupNumber).getText();
  }

  async getEachGroupTotalCost(): Promise<string[]> {
    const totalCostForEachGroup: string[] = [];
    const noOfAllGroups = await this.allSubContractorGroups.count();
    for (let groupNumber = 1; groupNumber <= noOfAllGroups; groupNumber++) {
      const groupName = await this.getGroupTotalCost(groupNumber);
      totalCostForEachGroup.push(groupName.replace(/\n/, ' '));
    }
    return totalCostForEachGroup;
  }

  async getSubContractorGroupName(groupNumber: number): Promise<string> {
    await browser.executeScript("arguments[0].scrollIntoView()", this.getSubContractorGroupHeader(groupNumber));
    return this.getSubContractorGroupHeader(groupNumber).getText();
  }

  async getAllSubContractorGroupNames(): Promise<string[]> {
    const allSubContractorGroupNames: string[] = [];
    const noOfAllGroups = await this.allSubContractorGroups.count();
    for (let groupNumber = 1; groupNumber <= noOfAllGroups; groupNumber++) {
      const groupName = await this.getSubContractorGroupName(groupNumber);
      allSubContractorGroupNames.push(groupName);
    }
    return allSubContractorGroupNames;
  }

  //sub-contractor quote functions
  async clickUseQuoteLink(groupNumber: number, quoteNumber: number): Promise<void> {
    await browser.executeScript("arguments[0].scrollIntoView()", this.getUseQuoteLink(groupNumber, quoteNumber));
    await this.getUseQuoteLink(groupNumber, quoteNumber).click();
    await browserWaitUntilVisibilityOf(this.getQuoteUsingTextHolder(groupNumber, quoteNumber), 1000);
  }

  async getQuoteLumpSum(groupNumber: number, quoteNumber: number): Promise<string> {
    await browser.executeScript("arguments[0].scrollIntoView()", this.getQuoteLumpSumInputBox(groupNumber, quoteNumber));
    return await this.getQuoteLumpSumInputBox(groupNumber, quoteNumber).getAttribute('value');
  }

  async renameQuote(groupNumber: number, quoteNumber: number, newName: string): Promise<void> {
    await browser.executeScript("arguments[0].scrollIntoView()", this.getRequiredSubContractorQuote(groupNumber, quoteNumber));
    await browser.actions().mouseMove(this.getRequiredSubContractorQuote(groupNumber, quoteNumber)).perform();
    await this.getQuoteEditButton(groupNumber, quoteNumber).click();
    await this.getQuoteEditInputBox(groupNumber, quoteNumber).click();
    await this.getQuoteEditInputBox(groupNumber, quoteNumber).clear();
    await this.getQuoteEditInputBox(groupNumber, quoteNumber).sendKeys(newName + protractor.Key.ENTER);
  }

  async deleteQuote(groupNumber: number, quoteNumber: number): Promise<void> {
    await browser.executeScript("arguments[0].scrollIntoView()", this.getRequiredSubContractorQuote(groupNumber, quoteNumber));
    await browser.actions().mouseMove(this.getRequiredSubContractorQuote(groupNumber, quoteNumber)).perform();
    await this.getQuoteDeleteButton(groupNumber, quoteNumber).click();
  }

  async getQuoteName(groupNumber: number, quoteNumber: number): Promise<string> {
    await browser.executeScript("arguments[0].scrollIntoView()", this.getRequiredSubContractorQuote(groupNumber, quoteNumber));
    return this.getRequiredSubContractorQuote(groupNumber, quoteNumber).element(by.css('[class="subcontractor-name"]')).getText();
  }

  async getGroupFirstQuoteName(): Promise<string[]> {
    const quoteNames: string[] = [];
    const noOfAllGroups = await this.allSubContractorGroups.count();
    for (let groupNumber = 1; groupNumber <= noOfAllGroups; groupNumber++) {
      const groupName = await this.getQuoteName(groupNumber, 1);
      quoteNames.push(groupName);
    }
    return quoteNames;
  }

  //project total
  async getTotalLaborHours(): Promise<string> {
    const totalLaborHours = await closeoutPage.getTotalLaborHours();
    return totalLaborHours;
  }

  async getProjectTotal(): Promise<string> {
    const projectTotal = await closeoutPage.getProjectTotal();
    return projectTotal;
  }

  //enter values functions
  async enterNewLumpSum(groupNumber: number, quoteNumber: number, value: string): Promise<void> {
    await browser.executeScript("arguments[0].scrollIntoView()", this.getQuoteLumpSumInputBox(groupNumber, quoteNumber));
    await this.getQuoteLumpSumInputBox(groupNumber, quoteNumber).click();
    await this.getQuoteLumpSumInputBox(groupNumber, quoteNumber).sendKeys(value + protractor.Key.ENTER);
  }

  async enterNewTax(groupNumber: number, value: string): Promise<void> {
    await browser.executeScript("arguments[0].scrollIntoView()", this.getGroupTaxInputBox(groupNumber));
    await this.getGroupTaxInputBox(groupNumber).click();
    await this.getGroupTaxInputBox(groupNumber).sendKeys(value + protractor.Key.ENTER);
  }

  async enterNewOverhead(groupNumber: number, value: string): Promise<void> {
    await browser.executeScript("arguments[0].scrollIntoView()", this.getGroupOverheadInputBox(groupNumber));
    await this.getGroupOverheadInputBox(groupNumber).click();
    await this.getGroupOverheadInputBox(groupNumber).sendKeys(value + protractor.Key.ENTER);
  }

  async enterNewMarkup(groupNumber: number, value: string): Promise<void> {
    await browser.executeScript("arguments[0].scrollIntoView()", this.getGroupMarkupInputBox(groupNumber));
    await this.getGroupMarkupInputBox(groupNumber).click();
    await this.getGroupMarkupInputBox(groupNumber).sendKeys(value + protractor.Key.ENTER);
  }

  async enterNewGroupName(groupNumber: number, newName: string): Promise<void> {
    await browser.executeScript("arguments[0].scrollIntoView()", this.getSubContractorGroupEditButton(groupNumber));
    await this.getSubContractorGroupEditButton(groupNumber).click();
    await this.getGroupEditNameInputBox(groupNumber).sendKeys(newName + protractor.Key.ENTER);
  }
}; 