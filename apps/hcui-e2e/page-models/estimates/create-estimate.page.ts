import { browser, by, element } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';
import { StateHandler } from '../../common/handlers/state-handler';
import { BrowserWaitHelper } from '../../common/helpers/common/browser-wait.helper';

export class CreateEstimatePage {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
    this.EventHandler = new EventHandler();
  }

  BrowserWaitHelper: BrowserWaitHelper;
  EventHandler: EventHandler;

  ErrorMessages = element.all(by.css('.dx-validationsummary-item-content'));

  BidDateCombobox = element(by.css('.dx-datebox'))
    .element(by.css('.dx-texteditor-input-container'))
    .element(by.tagName('input'));
  CancelButton = element(by.id('btnCancelNewEstimate')).element(by.css('.dx-button-text'));
  ContentLanguageDropdown = element.all(by.css('[class="dx-dropdowneditor-icon"]')).get(0);
  CreateEstimateButton = element(by.id('btnCreateNewEstimate'));
  CreateEstimatePopup = element(by.id('popupCreateEstimate'));
  EstimateIdTextbox = element(by.css('[name="estimateid"]'));
  EstimateNameTextbox = element(by.css('[name="name"]'));
  GermanContentLanguage = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(1);
  Labels = element.all(by.css('dx-field-item-label-text'));
  LaborUnitsCombobox = element.all(by.css('[name="laborUnits"]'));
  MeasurementUnitsRadioButtons = element.all(by.css('.dx-radiobutton'));
  Title = element(by.css('.dx-popup-title'));

  public async ClickCancelButton() {
    // need to set focus on window before click Cancel
    await this.EventHandler.Click(this.Title);
    await this.EventHandler.Click(this.CancelButton);
  }

  public async ClickContentLanguageDropdown() {
    await this.EventHandler.Click(this.ContentLanguageDropdown);
  }

  public async ClickCreateEstimateButton() {
    await this.EventHandler.Click(this.CreateEstimateButton);
    await browser.sleep(1000);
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
    return await this.EventHandler.GetValueFromRadioButton(this.MeasurementUnitsRadioButtons);
  }

  public async GetTitleText() {
    return await this.EventHandler.GetElementText(this.Title);
  }

  public async SelectMeasurementUnitsRadioButton(measurementUnits: string) {
    await this.EventHandler.SelectValueFromElement(this.MeasurementUnitsRadioButtons, measurementUnits);
  }

  public async SelectValueFromLaborUnitsCombobox(laborUnits: string) {
    await this.EventHandler.SelectValueFromElement(this.LaborUnitsCombobox, laborUnits);
  }
} // end CreateEstimatePage
