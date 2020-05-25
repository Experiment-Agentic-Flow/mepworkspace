import { browser, by, element, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../../../../common/helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export var _timeout = 60000;

export class DirectLaborPage {
  // titles
  DescriptionTitle = element(by.css('[aria-label="Column Description"]'));
  JourneymanTitle = element.all(by.css('[data-test-field="description"]')).get(1);
  ApprenticeTitle = element.all(by.css('[data-test-field="description"]')).get(2);
  CenterGrid = element(by.css('[class="direct-labor-header"]'));

  // links
  RateTableDropdown = element(by.id('rateTypeSelect')).element(by.css('[class="ng-arrow-wrapper"]'));
  BlendedRateLink = element(by.css('[class="col-3 rate-section-title"]'));

  // buttons
  UseBlendedRateOnPopupButton = element.all(by.id('btnSwitch')).get(0);
  UseLineItemCrewRateOnPopupButton = element.all(by.id('btnSwitch')).get(1);
  UseLineItemCrewRateCancelOnPopupButton = element.all(by.id('btnCancel')).get(1);
  LaborButton = element(by.id('btnNext'));

  // Direct Labor Blended Rate text boxes - blended rate is now Average crew rate as of 10/7/2019
  BlendedRateCostTextBox = element.all(by.css('[class="dx-texteditor-input"]')).get(0);
  AverageCrewRateCostTextBox = element(by.css('[aria-rowindex="1"]')).element(by.css('[data-test-field="cost"]'));
  AverageCrewRateCostTextBox2 = element(by.css('[aria-rowindex="1"]')).element(by.css('[class="dx-texteditor-input"]'));

  // Rate table dropdown fields
  AverageCrewRateDropdown = element(by.css('[ng-reflect-ng-item-label="Average crew rate"]'));
  CalculatedCrewRateDropdown = element(by.css('[ng-reflect-ng-item-label="Calculated crew rate"]'));

  // Direct Labor Foreman text boxes
  ForemanTitleTextBox = element(by.css('[aria-rowindex="1"]'))
    .element(by.css('[aria-colindex="1"]'))
    .element(by.css('[data-test-field="description"]'));
  EditForemanTitleTextBox = element(by.css('[aria-rowindex="1"]'))
    .element(by.css('[aria-colindex="1"]'))
    .element(by.css('[class="dx-texteditor-input"]'));
  ForemanQuantityTextBox = element(by.css('[aria-rowindex="1"]'))
    .element(by.css('[aria-colindex="2"]'))
    .element(by.css('[data-test-field="quantity"]'));
  ForemanQuantityTextBox2 = element(by.css('[aria-rowindex="1"]'))
    .element(by.css('[aria-colindex="2"]'))
    .element(by.css('[class="dx-texteditor-input"]'));
  ForemanCostTextBox = element(by.css('[aria-rowindex="1"]'))
    .element(by.css('[aria-colindex="3"]'))
    .element(by.css('[data-test-field="cost"]'));
  ForemanCostTextBox2 = element(by.css('[aria-rowindex="1"]'))
    .element(by.css('[aria-colindex="3"]'))
    .element(by.css('[class="dx-texteditor-input"]'));
  ForemanBurdenTextBox = element(by.css('[aria-rowindex="1"]'))
    .element(by.css('[aria-colindex="4"]'))
    .element(by.css('[data-test-field="burden"]'));
  ForemanBurdenTextBox2 = element(by.css('[aria-rowindex="1"]'))
    .element(by.css('[aria-colindex="4"]'))
    .element(by.css('[class="dx-texteditor-input"]'));
  ForemanFringeTextBox = element(by.css('[aria-rowindex="1"]'))
    .element(by.css('[aria-colindex="5"]'))
    .element(by.css('[data-test-field="fringe"]'));
  ForemanFringeTextBox2 = element(by.css('[aria-rowindex="1"]'))
    .element(by.css('[aria-colindex="5"]'))
    .element(by.css('[class="dx-texteditor-input"]'));
  ForemanTotal = element(by.css('[aria-rowindex="1"]')).element(by.css('[data-test-field="total"]'));

  // used to click outside of the grid so the cells are no longer in edit mode
  OutsideGrid = element(by.css('[class="col py-2"]'));

  // Direct Labor Journeyman text boxes
  JourneymanQuantityTextBox = element(by.css('[aria-rowindex="2"]'))
    .element(by.css('[aria-colindex="2"]'))
    .element(by.css('[data-test-field="quantity"]'));
  JourneymanQuantityTextBox2 = element(by.css('[aria-rowindex="2"]'))
    .element(by.css('[aria-colindex="2"]'))
    .element(by.css('[class="dx-texteditor-input"]'));
  JourneymanCostTextBox = element(by.css('[aria-rowindex="2"]'))
    .element(by.css('[aria-colindex="3"]'))
    .element(by.css('[data-test-field="cost"]'));
  JourneymanCostTextBox2 = element(by.css('[aria-rowindex="2"]'))
    .element(by.css('[aria-colindex="3"]'))
    .element(by.css('[class="dx-texteditor-input"]'));
  JourneymanBurdenTextBox = element(by.css('[aria-rowindex="2"]'))
    .element(by.css('[aria-colindex="4"]'))
    .element(by.css('[data-test-field="burden"]'));
  JourneymanBurdenTextBox2 = element(by.css('[aria-rowindex="2"]'))
    .element(by.css('[aria-colindex="4"]'))
    .element(by.css('[class="dx-texteditor-input"]'));
  JourneymanFringeTextBox = element(by.css('[aria-rowindex="2"]'))
    .element(by.css('[aria-colindex="5"]'))
    .element(by.css('[data-test-field="fringe"]'));
  JourneymanFringeTextBox2 = element(by.css('[aria-rowindex="2"]'))
    .element(by.css('[aria-colindex="5"]'))
    .element(by.css('[class="dx-texteditor-input"]'));

  // Totals at bottom of page
  AverageRatePerManHour = element(by.css('[class="closeout-footer-hours"]')).element(
    by.css('[class="closeout-footer-value"]')
  );
  TotalHours = element
    .all(by.css('[class="closeout-footer-labor"]'))
    .get(0)
    .element(by.css('[class="closeout-footer-value"]'));
  TotalLaborCost = element
    .all(by.css('[class="closeout-footer-labor"]'))
    .get(1)
    .element(by.css('[class="closeout-footer-value"]'));

  public async ReturnDescriptionTitleName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.DescriptionTitle);
    return await this.DescriptionTitle.getText();
  }

  public async ReturnForemanTitleTextBoxName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ForemanTitleTextBox);
    return await this.ForemanTitleTextBox.getText();
  }

  public async ReturnJourneymanTitleName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.JourneymanTitle);
    return await this.JourneymanTitle.getText();
  }

  public async ReturnApprenticeTitleName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ApprenticeTitle);
    return await this.ApprenticeTitle.getText();
  }

  public async ClickBlendedRateLink(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.BlendedRateLink);
    await this.BlendedRateLink.click();
  }

  public async ClickUseBlendedRateOnPopupButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.UseBlendedRateOnPopupButton);
    await this.UseBlendedRateOnPopupButton.click();
  }

  public async EnterValueInBlendedRateCostTextBox(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.BlendedRateCostTextBox);
    await this.BlendedRateCostTextBox.click();
    await this.BlendedRateCostTextBox.sendKeys(value);
    await this.BlendedRateCostTextBox.sendKeys(protractor.Key.TAB);
  }

  public async ReturnValueInBlendedRateCostTextBox(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.BlendedRateCostTextBox);
    return await this.BlendedRateCostTextBox.getAttribute('value');
  }

  public async EnterValueInForemanQuantityTextBox(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ForemanQuantityTextBox);
    await this.ForemanQuantityTextBox.click();
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ForemanQuantityTextBox2);
    await this.ForemanQuantityTextBox2.clear();
    await this.ForemanQuantityTextBox2.sendKeys(value);
    await this.ClickOutsideGrid();
  }

  public async ClickForemanCostTextBox(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ForemanCostTextBox);
    await this.ForemanCostTextBox.click();
  }

  public async ReturnValueInForemanQuantityTextBox(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ForemanQuantityTextBox);
    return await this.ForemanQuantityTextBox.getText();
  }

  public async ClickCenterGrid(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.CenterGrid);
    await this.CenterGrid.click();
  }

  public async ClickUseLineItemCrewRateOnPopupButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.UseLineItemCrewRateOnPopupButton);
    await this.UseLineItemCrewRateOnPopupButton.click();
  }

  public async ClickUseLineItemCrewRateCancelOnPopupButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.UseLineItemCrewRateCancelOnPopupButton);
    await this.UseLineItemCrewRateCancelOnPopupButton.click();
  }

  public async EnterValueInEditForemanTitleTextBox(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ForemanTitleTextBox);
    await this.ForemanTitleTextBox.click();
    await this.ClickOutsideGrid();
    await this.ForemanTitleTextBox.click();
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.EditForemanTitleTextBox);
    await this.EditForemanTitleTextBox.sendKeys(value);
    // Use the tab to exit the cell
    await this.EditForemanTitleTextBox.sendKeys(protractor.Key.TAB);
  }

  public async EnterValueInForemanCostTextBox(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ForemanCostTextBox);
    await this.ForemanCostTextBox.click();
    await this.ClickOutsideGrid();
    await browser.sleep(1000);
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ForemanCostTextBox);
    await this.ForemanCostTextBox.click();
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ForemanCostTextBox2);
    await this.ForemanCostTextBox2.sendKeys(value);
    await this.ClickOutsideGrid();
  }

  public async EnterValueInForemanBurdenTextBox(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ForemanBurdenTextBox);
    await this.ForemanBurdenTextBox.click();
    await this.ClickOutsideGrid();
    await browser.sleep(1000);
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ForemanBurdenTextBox);
    await this.ForemanBurdenTextBox.click();
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ForemanBurdenTextBox2);
    await this.ForemanBurdenTextBox2.sendKeys(value);
    await this.ClickOutsideGrid();
  }

  public async EnterValueInForemanFringeTextBox(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ForemanFringeTextBox);
    await this.ForemanFringeTextBox.click();
    await this.ClickOutsideGrid();
    await browser.sleep(1000);
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ForemanFringeTextBox);
    await this.ForemanFringeTextBox.click();
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ForemanFringeTextBox2);
    await this.ForemanFringeTextBox2.sendKeys(value);
    await this.ClickOutsideGrid();
  }

  public async ClickOutsideGrid(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.OutsideGrid);
    await this.OutsideGrid.click();
  }

  public async ReturnForemanTotal(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ForemanTotal);
    return await this.ForemanTotal.getText();
  }

  public async EnterValueInJourneymanQuantityTextBox(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.JourneymanQuantityTextBox);
    await this.JourneymanQuantityTextBox.click();
    await this.ClickOutsideGrid();
    await browser.sleep(1000);
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.JourneymanQuantityTextBox);
    await this.JourneymanQuantityTextBox.click();
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.JourneymanQuantityTextBox2);
    await this.JourneymanQuantityTextBox2.sendKeys(value);
    await this.ClickOutsideGrid();
  }

  public async EnterValueInJourneymanCostTextBox(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.JourneymanCostTextBox);
    await this.JourneymanCostTextBox.click();
    await this.ClickOutsideGrid();
    await browser.sleep(1000);
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.JourneymanCostTextBox);
    await this.JourneymanCostTextBox.click();
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.JourneymanCostTextBox2);
    await this.JourneymanCostTextBox2.sendKeys(value);
    await this.ClickOutsideGrid();
  }

  public async EnterValueInJourneymanBurdenTextBox(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.JourneymanBurdenTextBox);
    await this.JourneymanBurdenTextBox.click();
    await this.ClickOutsideGrid();
    await browser.sleep(1000);
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.JourneymanBurdenTextBox);
    await this.JourneymanBurdenTextBox.click();
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.JourneymanBurdenTextBox2);
    await this.JourneymanBurdenTextBox2.sendKeys(value);
    await this.ClickOutsideGrid();
  }

  public async EnterValueInJourneymanFringeTextBox(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.JourneymanFringeTextBox);
    await this.JourneymanFringeTextBox.click();
    await this.ClickOutsideGrid();
    await browser.sleep(1000);
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.JourneymanFringeTextBox);
    await this.JourneymanFringeTextBox.click();
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.JourneymanFringeTextBox2);
    await this.JourneymanFringeTextBox2.sendKeys(value);
    await this.ClickOutsideGrid();
  }

  public async ReturnAverageRatePerManHour(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.AverageRatePerManHour);
    return await this.AverageRatePerManHour.getText();
  }

  public async ReturnTotalHours(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.TotalHours);
    return await this.TotalHours.getText();
  }

  public async ReturnTotalLaborCost(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.TotalLaborCost);
    return await this.TotalLaborCost.getText();
  }

  public async ClickLaborButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.LaborButton);
    await this.LaborButton.click();
  }

  public async ClickRateTableDropdown(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.RateTableDropdown);
    await this.RateTableDropdown.click();
  }

  public async ClickAverageCrewRateDropdown(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.AverageCrewRateDropdown);
    await this.AverageCrewRateDropdown.click();
  }

  public async ClickCalculatedCrewRateDropdown(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.CalculatedCrewRateDropdown);
    await this.CalculatedCrewRateDropdown.click();
  }

  public async EnterValueInAverageCrewRateCostTextBox(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.AverageCrewRateCostTextBox);
    await this.AverageCrewRateCostTextBox.click();
    await this.ClickOutsideGrid();
    await this.AverageCrewRateCostTextBox.click();
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.AverageCrewRateCostTextBox2);
    await this.AverageCrewRateCostTextBox2.sendKeys(value);
  }

  public async ReturnValueInAverageCrewRateCostTextBox(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.AverageCrewRateCostTextBox);
    return await this.AverageCrewRateCostTextBox.getText();
  }
} // end CloseoutDirectLaborPage
