import { browser, by, element, ElementArrayFinder } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';
import { StateHandler } from '../../common/handlers/state-handler';
import { BrowserWaitHelper } from '../../common/helpers/common/browser-wait.helper';

export enum EstimateLaborUnits {
  TrimbleLabor = "Trimble Labor",
  MCAALabor = "MCAA Labor",
};

export enum EstimateMeasurementUnits {
  ImperialUnit = "Imperial (feet, inches)",
  MetricUnit = "Metric (centimeters, meters)",
};

export enum EstimateContentLanguage {
  French = "French (Switzerland)",
  German = "German (Switzerland)"
};

export interface CreateEstimateDataModel {
  estimateName?: string;
  estimateId?: string;
  bidDateTime?: string;
  contentLanguage?: EstimateContentLanguage;      //Swiss Only
  laborUnits?: EstimateLaborUnits;                //US Only  
  measurementUnits?: EstimateMeasurementUnits;    //US Only
}
export class CreateEstimatePage {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
    this.EventHandler = new EventHandler();
  }

  BrowserWaitHelper: BrowserWaitHelper;
  EventHandler: EventHandler;

  ErrorMessages = element.all(by.css('.theme-input-error-message'));
  BidDateCombobox = element(by.id('submitDate'));
  CancelButton = element(by.id('btnCancelNewEstimate'));
  ContentLanguageDropdown = element(by.id('estimateContentLanguage'));
  CreateButton = element(by.id('btnCreateNewEstimate'));
  CreateEstimatePopup = element(by.id('popupCreateEstimate'));
  DropDownArrowForLaborUnits = element(by.id('laborUnits'));
  EstimateIdTextbox = element(by.css('[name="estimateId"]'));
  EstimateNameTextbox = element(by.css('[name="estimateName"]'));
  GermanContentLanguage = element.all(by.css("div[class^='ng-option']")).get(0);
  ImperialRadioButton = element(by.id('UsScale'));
  FrenchContentLanguage = element.all(by.css("div[class^='ng-option']")).get(1);
  Labels = element.all(by.css('dx-field-item-label-text'));
  LaborUnitsCombobox = element.all(by.css("div[class^='ng-option']"));
  MeasurementUnitsRadioButtons = element.all(by.css('.theme-radio-label'));
  MetricRadioButton = element(by.id('MetricScale'));
  
  Title = element(by.css('.dx-popup-title'));
  laborUnitsComboBox = browser.element(by.css("div[class^='dx-show-invalid-badge dx-selectbox dx-textbox dx-texteditor']"));
  getAllLaborUnitsOptions(): ElementArrayFinder { return browser.element.all(by.css("div[class^='ng-option']")) };

  public async ClickCancelButton() {
    // need to set focus on window before click Cancel
    await this.EventHandler.Click(this.Title);
    await this.EventHandler.Click(this.CancelButton);
  }

  public async ClickContentLanguageDropdown() {
    await this.EventHandler.Click(this.ContentLanguageDropdown);
  }

  public async ClickCreateButton() {
    // need to set focus on window before click Save and/or Create
    await this.EventHandler.Click(this.Title);
    await this.EventHandler.Click(this.CreateButton);
    await browser.sleep(5000);
  }

  public async ClickDropDownArrowForLaborUnits() {
    await this.EventHandler.Click(this.DropDownArrowForLaborUnits);
  }

  public async ClickFrenchContentLanguage() {
    await this.EventHandler.Click(this.FrenchContentLanguage);
  }

  public async ClickGermanContentLanguage() {
    await this.EventHandler.Click(this.GermanContentLanguage);
  }

  public async EnterValueInBidDateCombobox(bidDate: any, isClear?: boolean) {
    await this.EventHandler.Click(this.BidDateCombobox);
    if (isClear) {
      await this.EventHandler.ClearAndClick(this.BidDateCombobox);
    }
    await this.EventHandler.SendKeys(bidDate);
    await browser.sleep(500);
  }

  async enterBidDate(bidDate: string): Promise<void> {
    await this.EventHandler.sendKeys(bidDate, this.BidDateCombobox);
  }

  public async EnterValueInEstimateIdTextbox(estimateId: string, isClear?: boolean) {
    await this.EventHandler.Click(this.EstimateIdTextbox);
    if (isClear) {
      await this.EventHandler.ClearAndClick(this.EstimateIdTextbox);
    }
    await this.EventHandler.SendKeys(estimateId);
    await browser.sleep(500);
  }

  public async EnterValueInEstimateNameTextbox(estimateName: string, isClear?: boolean) {
    await browser.sleep(1000);
    await this.EventHandler.Click(this.EstimateNameTextbox);
    if (isClear) {
      await this.EventHandler.ClearAndClick(this.EstimateNameTextbox);
    }
    await this.EventHandler.SendKeys(estimateName);
    await browser.sleep(500);
  }

  public async GetBidDateAndTimeLabel() {
    return await this.EventHandler.GetElementText(this.Labels.get(2));
  }

  public async GetEstimateIdLabel() {
    return await this.EventHandler.GetElementText(this.Labels.get(1));
  }

  public async GetEstimateNameLabel() {
    return await this.EventHandler.GetElementText(this.Labels.get(0));
  }

  public async GetEstimateNameText() {
    // getText() does not work because the text is never in the DOM - have to get it from local storage
    // assumes that there is only 1 estimate
    return await new StateHandler().GetEstimatePropertyValue('name');
  }

  public async GetLaborUnitsLabel() {
    return await this.EventHandler.GetElementText(this.Labels.get(3));
  }

  public async GetMeasurementUnitsLabel() {
    return await this.EventHandler.GetElementText(this.Labels.get(4));
  }  

  public async GetMeasurementUnitsValue() {
    const checkedRadioText = await browser.executeScript('return document.querySelector("input[type=radio]:checked").nextSibling.textContent');    
    return checkedRadioText;
  }  

  public async GetTitleText() {
    return await this.EventHandler.GetElementText(this.Title);
  }

  public async IsImperialRadioButtonSelected() {    
    return this.ImperialRadioButton.isSelected();
  }

  public async IsMetricRadioButtonSelected() {    
    return this.MetricRadioButton.isSelected();
  }

  public async SelectMeasurementUnitsRadioButton(measurementUnits: string) {
    await this.EventHandler.SelectValueFromElement(this.MeasurementUnitsRadioButtons, measurementUnits);
  }

  public async SelectValueFromLaborUnitsCombobox(laborUnits: string) {
    await this.EventHandler.SelectValueFromElement(this.LaborUnitsCombobox, laborUnits);
  }

  async selectContentLanguage(contentLanguage: EstimateContentLanguage): Promise<void> {
    await this.ClickContentLanguageDropdown();
    contentLanguage === EstimateContentLanguage.French ? await this.EventHandler.Click(this.FrenchContentLanguage) : await this.EventHandler.Click(this.GermanContentLanguage);
  }

  async selectLaborUnit(laborUnit: EstimateLaborUnits): Promise<void> {
    await this.getAllLaborUnitsOptions().filter(async (laborUnitOptions) => {
      const laborUnitOption = await laborUnitOptions.getText();
      return laborUnitOption === laborUnit;
    }).first().click();
  }
} // end CreateEstimatePage


