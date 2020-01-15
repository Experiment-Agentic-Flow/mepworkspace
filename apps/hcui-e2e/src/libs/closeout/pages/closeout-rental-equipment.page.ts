import { browser, by, element, $, $$, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../../common/utils/browserWaitHelper.util';



export class CloseoutRentalEquipmentPage {

  addPrelimsButton = browser.element(by.id('btnAddEquipment'));
  newAddPrelimsDescription = browser.element(by.css('[aria-rowindex="3"]')).element(by.css('input[role="textbox"]'));
  deletePrelimsDescription = browser.element(by.css('[aria-rowindex="3"]')).element(by.css('.dx-template-wrapper .btn'));
  prelimsInitialCostFooterTitle = browser.element.all(by.css('.closeout-footer-title')).get(0);
  totalPrelimsCostFooterTitle = browser.element.all(by.css('.closeout-footer-title')).get(1);
  totalLabourHoursTitle = browser.element.all(by.css('.total-title')).get(0);
  estimateTotalTitle = browser.element.all(by.css('.total-title')).get(1);
  subTotalHeader = browser.element(by.css('[data-test-header="initialTotal"]'));
  totalHeader = browser.element(by.css('[data-test-header="adjustedTotal"]'));
  equipmentInitialCost = browser.element.all(by.css('.closeout-footer-value')).first();
  totalEquipmentCost = browser.element.all(by.css('.closeout-footer-value')).last();
  projectTotal = browser.element.all(by.css('.total-value')).last();
  overheadsButton = element(by.id('btnNext'));

  async clickAddPrelimsButton(): Promise<void> {
    await this.addPrelimsButton.click();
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

  async getAddPrelimsButtonText(): Promise<string> {
    return await this.addPrelimsButton.getText();
  }

  async getNewAddPrelimsDescription(): Promise<string> {
    return await this.newAddPrelimsDescription.getAttribute('value');
  }

  async getDeletePrelimsDescription(): Promise<string> {
    return await this.deletePrelimsDescription.getAttribute('title');
  }

  async getPrelimsInitialCostFooterTitleText(): Promise<string> {
    return await this.prelimsInitialCostFooterTitle.getText();
  }

  async getTotalPrelimsCostFooterTitleText(): Promise<string> {
    return await this.totalPrelimsCostFooterTitle.getText();
  }

  async getTotalLabourHoursTitleText(): Promise<string> {
    return await this.totalLabourHoursTitle.getText();
  }

  async getEstimateTotalTitleText(): Promise<string> {
    return await this.estimateTotalTitle.getText();
  }

  async getOverheadsButtonText(): Promise<string> {
    return await this.overheadsButton.getText();
  }

}; 