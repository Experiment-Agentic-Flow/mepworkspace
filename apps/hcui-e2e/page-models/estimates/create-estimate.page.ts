import { by, element, browser } from 'protractor/built';
import { EventHandler } from '../../common/event-handler';
import { BrowserWaitHelper } from '../../common/helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export var _eventHandler: EventHandler = new EventHandler();
export var _timeout = 60000;

export class CreateEstimatePage {
  BidDateCombobox = element(by.css('.dx-datebox'))
    .element(by.css('.dx-texteditor-input-container'))
    .element(by.tagName('input'));
  BidDateTimeCalendarIcon = element(by.css('[class="dx-dropdowneditor-icon"]'));
  CreateEstimateButton = element(by.id('btnCreateNewEstimate'));
  EstimateIdTextbox = element(by.css('[name="estimateid"]'));
  EstimateNameTextbox = element(by.css('[name="name"]'));
  EstimatorNameTextbox = element(by.css('[name="estimatorName"]'));
  Labels = element.all(by.css('dx-field-item-label-text'));
  LaborUnitsCombobox = element.all(by.css('[name="laborUnits"]'));
  MeasurementUnitsRadioButtons = element.all(by.css('[class="dx-item-content"]'));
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
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.BidDateTimeCalendarIcon);
    await this.BidDateTimeCalendarIcon.click();
  }

  public async ClickTodayButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.TodayButton);
    await this.TodayButton.click();
  }

  public async ClickDoneButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.DoneButton);
    await this.DoneButton.click();
  }

  public async ClickUsCustomaryUnitsRadioButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.UsCustomaryUnitsRadioButton);
    await this.UsCustomaryUnitsRadioButton.click();
  }

  public async ClickMetricUnitsRadioButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.MetricUnitsRadioButton);
    await this.MetricUnitsRadioButton.click();
  }

  public async ClickCreateEstimateButtonOnPopup(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.CreateEstimateButtonOnPopup);
    await this.CreateEstimateButtonOnPopup.click();
  }

  public async ReturnDateTimeValue(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.DateTimeValue);
    return await this.DateTimeValue.getText();
  }

  public async ClickCreateEstimateButton(): Promise<any> {
    await _eventHandler.Click(this.CreateEstimateButton);
    await browser.sleep(1000);
  }
  public async EnterValueInBidDateCombobox(bidDate): Promise<any> {
    await _eventHandler.Click(this.BidDateCombobox);
    await _eventHandler.SendKeys(bidDate);
    await browser.sleep(500);
  }

  public async EnterValueInEstimateIdTextbox(estimateId): Promise<any> {
    await _eventHandler.Click(this.EstimateIdTextbox);
    await _eventHandler.SendKeys(estimateId);
    await browser.sleep(500);
  }

  public async EnterValueInEstimateNameTextbox(estimateName): Promise<any> {
    await browser.sleep(1000);
    await _eventHandler.Click(this.EstimateNameTextbox);
    await _eventHandler.SendKeys(estimateName);
    await browser.sleep(500);
  }

  public async GetBidDateAndTimeLabel() {
    return _eventHandler.GetElementText(this.Labels.get(2));
  }

  public async GetEstimateIdLabel() {
    return _eventHandler.GetElementText(this.Labels.get(1));
  }

  public async GetEstimateNameLabel() {
    return _eventHandler.GetElementText(this.Labels.get(0));
  }

  public async GetLaborUnitsLabel() {
    return _eventHandler.GetElementText(this.Labels.get(3));
  }

  public async GetMeasurementUnitsLabel() {
    return _eventHandler.GetElementText(this.Labels.get(4));
  }

  public async GetTitleText() {
    return _eventHandler.GetElementText(this.Title);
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
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.MeasurementUnitsRadioButtons);

    let index = 0;
    let count = await this.MeasurementUnitsRadioButtons.count();
    for (let i = 0; i < count; i++) {
      index = await this.MeasurementUnitsRadioButtons.get(i)
        .getText()
        .then(function(test) {
          if (test == measurementUnits) {
            index = i;
          }
          return index;
        });
    }
    this.MeasurementUnitsRadioButtons.get(index).click();
    await browser.sleep(500);
  }

  public async SelectValueFromLaborUnitsCombobox(laborUnits): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.LaborUnitsCombobox);

    let index = 0;
    let count = await this.LaborUnitsCombobox.count();
    for (let i = 0; i < count; i++) {
      index = await this.LaborUnitsCombobox.get(i)
        .getText()
        .then(function(test) {
          if (test == laborUnits) {
            index = i;
          }
          return index;
        });
    }
    this.LaborUnitsCombobox.get(index).click();
    await browser.sleep(500);
  }
} // end CreateEstimatePage
