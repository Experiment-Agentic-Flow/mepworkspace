import { browser, by, element } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';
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
  BidDateTimeCalendarIcon = element(by.css('[class="dx-dropdowneditor-icon"]'));
  CancelButton = element(by.id('btnCancelNewEstimate')).element(by.css('.dx-button-text'));
  CreateEstimateButton = element(by.id('btnCreateNewEstimate'));
  InvisibleElement = element(by.id('popupCreateEstimate')).element(by.css('.dx-state-invisible'));
  EstimateIdTextbox = element(by.css('[name="estimateid"]'));
  EstimateNameTextbox = element(by.css('[name="name"]'));
  EstimatorNameTextbox = element(by.css('[name="estimatorName"]'));
  Labels = element.all(by.css('dx-field-item-label-text'));
  LaborUnitsCombobox = element.all(by.css('[name="laborUnits"]'));
  MeasurementUnitsRadioButtons = element.all(by.css('.dx-radiobutton'));
  TodayButton = element(by.css('[aria-label="Today"]'));
  DoneButton = element(by.css('[aria-label="Done"]'));
  UsCustomaryUnitsRadioButton = element(
    by.cssContainingText('[class="dx-item-content"]', 'US customary units (feet, inches)')
  );
  MetricUnitsRadioButton = element(by.cssContainingText('[class="dx-item-content"]', 'Metric (centimeters, meters)'));
  CreateEstimateButtonOnPopup = element(by.id('btnCreateNewEstimate'));
  DateTimeValue = element(by.css('[class="dx-texteditor-container"]'));
  Title = element(by.css('.dx-popup-title'));

  public async ClickBidDateTimeCalendarIcon(): Promise<any> {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(this.BidDateTimeCalendarIcon);
    await this.BidDateTimeCalendarIcon.click();
  }

  public async ClickCancelButton() {
    // need to set focus on window before click Cancel
    await this.EventHandler.Click(this.Title);
    await this.EventHandler.Click(this.CancelButton);
  }

  public async ClickTodayButton(): Promise<any> {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(this.TodayButton);
    await this.TodayButton.click();
  }

  public async ClickDoneButton(): Promise<any> {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(this.DoneButton);
    await this.DoneButton.click();
  }

  public async ClickUsCustomaryUnitsRadioButton(): Promise<any> {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(this.UsCustomaryUnitsRadioButton);
    await this.UsCustomaryUnitsRadioButton.click();
  }

  public async ClickMetricUnitsRadioButton(): Promise<any> {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(this.MetricUnitsRadioButton);
    await this.MetricUnitsRadioButton.click();
  }

  public async ClickCreateEstimateButtonOnPopup(): Promise<any> {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(this.CreateEstimateButtonOnPopup);
    await this.CreateEstimateButtonOnPopup.click();
  }

  public async ReturnDateTimeValue(): Promise<any> {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(this.DateTimeValue);
    return await this.DateTimeValue.getText();
  }

  public async ClickCreateEstimateButton(): Promise<any> {
    await this.EventHandler.Click(this.CreateEstimateButton);
    await browser.sleep(1000);
  }
  public async EnterValueInBidDateCombobox(bidDate, isClear?): Promise<any> {
    await this.EventHandler.Click(this.BidDateCombobox);
    if (isClear) {
      await this.EventHandler.ClearAndClick(this.BidDateCombobox);
    }
    await this.EventHandler.SendKeys(bidDate);
    await browser.sleep(500);
  }

  public async EnterValueInEstimateIdTextbox(estimateId, isClear?): Promise<any> {
    await this.EventHandler.Click(this.EstimateIdTextbox);
    if (isClear) {
      await this.EventHandler.ClearAndClick(this.EstimateIdTextbox);
    }
    await this.EventHandler.SendKeys(estimateId);
    await browser.sleep(500);
  }

  public async EnterValueInEstimateNameTextbox(estimateName, isClear?) {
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
    return await browser.executeScript(
      "return JSON.parse(window.localStorage.getItem('estimates')).estimateList[0].name;"
    );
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

  public async IsCreateEstimateTitleDisplayed() {
    return await this.Title.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async SelectMeasurementUnitsRadioButton(measurementUnits): Promise<any> {
    await this.EventHandler.SelectValueFromElement(this.MeasurementUnitsRadioButtons, measurementUnits);
  }

  public async SelectValueFromLaborUnitsCombobox(laborUnits): Promise<any> {
    await this.EventHandler.SelectValueFromElement(this.LaborUnitsCombobox, laborUnits);
  }
} // end CreateEstimatePage
