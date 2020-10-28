import { by, element, ElementFinder } from 'protractor/built';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';

export class CompanysettingsPage {
  industrySelectInputBox = element(by.id('industry-select-input'));
  allIndustryOptions = this.industrySelectInputBox.element(by.tagName('ng-dropdown-panel')).all(by.css('div[class^="ng-option"]'));
  saveButton = element(by.id('company-settings-save'));
  cancelButton = element(by.id('company-settings-cancel'));

  getIndustryOption(industry: string): ElementFinder {
    return this.allIndustryOptions.filter(async (industryOption) => {
      const industryOptionText = await industryOption.getText();
      return industryOptionText === industry;
    }).first();
  }

  public async getSelectedIndustry(): Promise<string> {
    return await this.industrySelectInputBox.element(by.css('div[class="ng-value"]')).getText();
  }

  public async clickIndustrySelectInputBox(): Promise<void> {
    await this.industrySelectInputBox.click();
  }

  public async clickSaveButton(): Promise<void> {
    const estimatesPage = new EstimatesPage(); 
    
    await this.saveButton.click();
    await browserWaitUntilElementIsClickable(estimatesPage.createEstimateButton, 10000)
  }

  public async clickCancelButton(): Promise<void> {
    const estimatesPage = new EstimatesPage(); 
    
    await this.cancelButton.click();
    await browserWaitUntilElementIsClickable(estimatesPage.createEstimateButton, 10000)
  }

  public async selectIndusrty(industry: string): Promise<void> {
    const selectedIndustry = await this.getSelectedIndustry();

    if(selectedIndustry !== industry){
      await this.industrySelectInputBox.click();
      await this.getIndustryOption(industry).click();
      await this.clickSaveButton();
    }else{
      await this.clickCancelButton();
    }
  }
}
