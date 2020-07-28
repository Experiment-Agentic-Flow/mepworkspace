import { browser, by, element, protractor } from 'protractor/built';
import { EventHandler } from '../../../../common/handlers/event-handler';
import * as ItemsResources from '../../../../common/resources/estimates/estimate-setup/items/item-lists.resources.json';

export class BreakdownFactoringPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  // Defining Breakdowns section
  AddABreakdownButton = element(by.id('btnAddBreakdown'));
  BreakdownDropdown = element(
    by.css('[class="dx-button-normal dx-button-mode-contained dx-widget dx-dropdowneditor-button"]')
  );

  // Drawing or System Breakdown section
  DrawingBreakdownText = element(by.css('[class="drawing-breakdown"]')).element(by.tagName('h4'));
  DrawingOrSystemAdjHoursTextbox = element
    .all(by.css('[class="dx-row dx-data-row dx-row-lines dx-column-lines"]'))
    .get(1)
    .element(by.css('[aria-colindex="4"]'));
  DrawingOrSystemFactorTextbox = element
    .all(by.css('[class="dx-row dx-data-row dx-row-lines dx-column-lines"]'))
    .get(1)
    .element(by.css('[aria-colindex="3"]'));
  DrawingOrSystemGlobalAdjHoursTextbox = element
    .all(by.css('[class="dx-row dx-data-row dx-row-lines dx-column-lines"]'))
    .get(1)
    .element(by.css('[aria-colindex="5"]'));
  DrawingOrSystemInitialHoursTextbox = element
    .all(by.css('[class="dx-row dx-data-row dx-row-lines dx-column-lines"]'))
    .get(1)
    .element(by.css('[aria-colindex="2"]'));
  DrawingOrSystemTextbox = element
    .all(by.css('[class="dx-row dx-data-row dx-row-lines dx-column-lines"]'))
    .get(1)
    .element(by.css('[aria-colindex="1"]'));
  SystemBreakdownText = element(by.css('[class="system-breakdown"]')).element(by.tagName('h4'));
  TotalDrawingOrSystemHoursTextbox = element
    .all(by.css('[class="dx-row dx-data-row dx-row-lines dx-column-lines"]'))
    .get(1)
    .element(by.css('[aria-colindex="6"]'));

  // Global Factor section
  GlobalAdjHoursTextbox = element(by.css('[data-test-field="globalAdjHoursDisplay"]'));
  GlobalFactorTextbox = element(by.css('[data-test-field="globalFactor"]'));
  GlobalInitialHoursTextbox = element(by.css('[data-test-field="initialHours"]'));
  TotalGlobalHoursTextbox = element(by.css('[data-test-field="totalGlobalHours"]'));

  public async ClickAddABreakdownButton() {
    await this.EventHandler.Click(this.AddABreakdownButton);
  }

  public async ReturnDrawingOrSystemAdjHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.DrawingOrSystemAdjHoursTextbox);
  }

  public async ReturnDrawingOrSystemFactorTextboxValue() {
    return await this.EventHandler.GetElementText(this.DrawingOrSystemFactorTextbox);
  }

  public async ReturnDrawingOrSystemGlobalAdjHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.DrawingOrSystemGlobalAdjHoursTextbox);
  }

  public async ReturnDrawingOrSystemInitialHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.DrawingOrSystemInitialHoursTextbox);
  }

  public async ReturnDrawingOrSystemTextboxValue() {
    return await this.EventHandler.GetElementText(this.DrawingOrSystemTextbox);
  }

  public async ReturnGlobalAdjHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.GlobalAdjHoursTextbox);
  }

  public async ReturnGlobalFactorTextboxValue() {
    return await this.EventHandler.GetElementText(this.GlobalFactorTextbox);
  }

  public async ReturnGlobalInitialHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.GlobalInitialHoursTextbox);
  }

  public async ReturnDrawingOrSystemBreakdownTextValue(drawingOrSystemBreakdownText) {
    if (drawingOrSystemBreakdownText === ItemsResources.DrawingBreakdownText) {
      return await this.EventHandler.GetElementText(this.DrawingBreakdownText);
    } else if (drawingOrSystemBreakdownText === ItemsResources.SystemBreakdownText) {
      return await this.EventHandler.GetElementText(this.SystemBreakdownText);
    }
  }

  public async ReturnTotalDrawingOrSystemHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.TotalDrawingOrSystemHoursTextbox);
  }

  public async ReturnTotalGlobalHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.TotalGlobalHoursTextbox);
  }

  public async SelectDrawingFromBreakdownDropdown() {
    await this.EventHandler.Click(this.BreakdownDropdown);
    await browser.sleep(1000);
    await this.EventHandler.SendKeys(protractor.Key.ARROW_DOWN);
    await this.EventHandler.SendKeys(protractor.Key.ARROW_DOWN);
    await this.EventHandler.SendKeys(protractor.Key.TAB);
  }

  public async SelectSystemFromBreakdownDropdown() {
    await this.EventHandler.Click(this.BreakdownDropdown);
    await browser.sleep(1000);
    await this.EventHandler.SendKeys(protractor.Key.ARROW_DOWN);
    await this.EventHandler.SendKeys(protractor.Key.TAB);
  }

  public async UpdateValueInDrawingOrSystemFactorTextbox(value) {
    await this.EventHandler.Click(this.DrawingOrSystemFactorTextbox);
    await this.EventHandler.SendKeys(value);
    await this.EventHandler.SendKeys(protractor.Key.TAB);
  }

  public async UpdateValueInGlobalFactorTextbox(value) {
    await this.EventHandler.Click(this.GlobalFactorTextbox);
    await this.EventHandler.SendKeys(value);
    await this.EventHandler.SendKeys(protractor.Key.TAB);
  }
} // end CloseoutBreakdownFactoringPage
