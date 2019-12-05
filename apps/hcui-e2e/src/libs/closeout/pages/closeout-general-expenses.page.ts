import { browser, by, element, $, $$, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../../common/utils/browserWaitHelper.util';



export class CloseoutGeneralExpensesPage {

  costHeader = browser.element(by.css('[data-test-header="cost"]'));
  subTotalHeader = browser.element(by.css('[data-test-header="initialTotal"]'));
  totalHeader = browser.element(by.css('[data-test-header="adjustedTotal"]'));
  equipmentInitialCost = browser.element.all(by.css('.closeout-footer-value')).first();
  totalEquipmentCost = browser.element.all(by.css('.closeout-footer-value')).last();
  projectTotal = browser.element.all(by.css('.total-value')).last();

  async getCostHeader(): Promise<string> {
    return await this.subTotalHeader.getText();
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

}; 