import { by, element } from 'protractor/built';
import { EventHandler } from '../../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../../common/helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export var _timeout = 60000;

export class CloseoutPage {
  // tabs
  LaborTab = element(by.id('btnShowLaborPanel'));
  RentalEquipmentTab = element(by.id('btnShowEquipmentPanel'));
  GeneralExpensesTab = element(by.id('btnShowGEPanel'));
  SubContractorsTab = element(by.id('btnShowSubContractPanel'));
  FinalPricingTab = element(by.id('btnShowFinalPanel'));
  totalLaborHours = element.all(by.css('.total-value')).first();
  estimateTotal = element.all(by.css('.total-value')).last();
  
  async clickFinalPricingTab(): Promise<void> {
    await new EventHandler().Click(this.FinalPricingTab);
  }

  async getTotalLaborHours(): Promise<string> {
    return await this.totalLaborHours.getText();
  }

  async getEstimateTotal(): Promise<string> {
    return await this.estimateTotal.getText();
  }

  async clickLaborTab(): Promise<void> {
    await new EventHandler().Click(this.LaborTab);
  }

  public async ReturnLaborTabName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.LaborTab);
    return await this.LaborTab.getText();
  }

  public async ReturnRentalEquipmentTabName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.RentalEquipmentTab);
    return await this.RentalEquipmentTab.getText();
  }

  public async ReturnGeneralExpensesTabName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.GeneralExpensesTab);
    return await this.GeneralExpensesTab.getText();
  }

  public async ReturnSubContractorsTabName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.SubContractorsTab);
    return await this.SubContractorsTab.getText();
  }

  public async ReturnFinalPricingTabName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.FinalPricingTab);
    return await this.FinalPricingTab.getText();
  }
} // end CloseoutPage
