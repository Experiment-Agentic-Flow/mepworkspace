import { browser, by, element, $, $$, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../../common/utils/browserWaitHelper.util';



export class CloseoutGeneralExpensesPage {

  addOverheadButton = browser.element(by.id('btnAddGeneralExpense'));
  newAddOverheadDescription = browser.element(by.css('[aria-rowindex="1"]')).element(by.css('input[role="textbox"]'));
  deleteOverheadDescription = browser.element(by.css('[aria-rowindex="1"]')).element(by.css('.dx-template-wrapper .btn'));
  overheadsInitialCostFooterTitle = browser.element.all(by.css('.closeout-footer-title')).get(0);
  totalOverheadsCostFooterTitle = browser.element.all(by.css('.closeout-footer-title')).get(1);
  totalLabourHoursTitle = browser.element.all(by.css('.total-title')).get(0);
  estimateTotalTitle = browser.element.all(by.css('.total-title')).get(1);

  costHeader = browser.element(by.css('[data-test-header="cost"]'));
  subTotalHeader = browser.element(by.css('[data-test-header="initialTotal"]'));
  totalHeader = browser.element(by.css('[data-test-header="adjustedTotal"]'));
  equipmentInitialCost = browser.element.all(by.css('.closeout-footer-value')).first();
  totalEquipmentCost = browser.element.all(by.css('.closeout-footer-value')).last();
  projectTotal = browser.element.all(by.css('.total-value')).last();
  taxTitle = browser.element(by.css('[role="columnheader"][aria-label="Column Tax"]'));
  overheadTitle = browser.element(by.css('[role="columnheader"][aria-label="Column Overhead"]'));
  taxTextBoxes = browser.element.all(by.css('[data-test-field="tax"]'));
  overheadTextBoxes = browser.element.all(by.css('[data-test-field="overhead"]'));

  async clickAddOverheadButton(): Promise<void> {
    await this.addOverheadButton.click();
  }

  async getCostHeader(): Promise<string> {
    return await this.costHeader.getText();
  }

  async getSubTotalHeader(): Promise<string> {
    return await this.subTotalHeader.getText();
  }

  async getTotalHeader(): Promise<string> {
    return await this.totalHeader.getText();
  }

  async getEquipmentInitialCost(): Promise<string> {
    return await this.equipmentInitialCost.getText();
  }

  async getTotalEquipmentCost(): Promise<string> {
    return await this.totalEquipmentCost.getText();
  }

  async getProjectTotal(): Promise<string> {
    return await this.projectTotal.getText();
  }

  async getAddOverheadButtonText(): Promise<string> {
    return await this.addOverheadButton.getText();
  }

  async getNewAddOverheadDescription(): Promise<string> {
    return await this.newAddOverheadDescription.getAttribute('value');
  }

  async getDeleteOverheadDescription(): Promise<string> {
    return await this.deleteOverheadDescription.getAttribute('title');
  }

  async getOverheadsInitialCostFooterTitleText(): Promise<string> {
    return await this.overheadsInitialCostFooterTitle.getText();
  }

  async getTotalOverheadsCostFooterTitleText(): Promise<string> {
    return await this.totalOverheadsCostFooterTitle.getText();
  }

  async getTotalLabourHoursTitleText(): Promise<string> {
    return await this.totalLabourHoursTitle.getText();
  }

  async getEstimateTotalTitleText(): Promise<string> {
    return await this.estimateTotalTitle.getText();
  }

  async isTaxColumnTitleDisplayed(): Promise<boolean> {
    return this.taxTitle.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
  }

  async isOverheadColumnTitleDisplayed(): Promise<boolean> {
    return this.overheadTitle.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
  }

  async isTaxColumnTextboxesDisplayed(): Promise<number> {
    return this.taxTextBoxes.count().then((cnt) => {
        return cnt;
    });
  }

  async isOverheadColumnTextboxesDisplayed(): Promise<number> {
    return this.overheadTextBoxes.count().then((cnt) => {
        return cnt;
    });
  }

}; 