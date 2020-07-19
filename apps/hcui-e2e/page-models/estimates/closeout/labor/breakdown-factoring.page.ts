import { by, element, protractor } from 'protractor/built';
import { EventHandler } from '../../../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../../../common/helpers/common/browser-wait.helper';

export class BreakdownFactoringPage {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
    this.EventHandler = new EventHandler();
  }

  BrowserWaitHelper: BrowserWaitHelper;
  EventHandler: EventHandler;

  // Defining Breakdowns section
  AddABreakdownButton = element(by.id('btnAddBreakdown'));
  BreakdownDropdown = element(
    by.css('[class="dx-button-normal dx-button-mode-contained dx-widget dx-dropdowneditor-button"]')
  );

  // Global Factor section
  GlobalAdjHoursTextbox = element(by.css('[data-test-field="globalAdjHoursDisplay"]'));
  GlobalFactorTextbox = element(by.css('[data-test-field="globalFactor"]'));
  InitialHoursTextbox = element(by.css('[data-test-field="initialHours"]'));
  TotalGlobalHoursTextbox = element(by.css('[data-test-field="totalGlobalHours"]'));

  // System Breakdown section
  SystemAdjHoursTextbox = element
    .all(by.css('[class="dx-row dx-data-row dx-row-lines dx-column-lines"]'))
    .get(1)
    .element(by.css('[aria-colindex="4"]'));
  SystemFactorTextbox = element
    .all(by.css('[class="dx-row dx-data-row dx-row-lines dx-column-lines"]'))
    .get(1)
    .element(by.css('[aria-colindex="3"]'));
  SystemGlobalAdjHoursTextbox = element
    .all(by.css('[class="dx-row dx-data-row dx-row-lines dx-column-lines"]'))
    .get(1)
    .element(by.css('[aria-colindex="5"]'));
  SystemInitialHoursTextbox = element
    .all(by.css('[class="dx-row dx-data-row dx-row-lines dx-column-lines"]'))
    .get(1)
    .element(by.css('[aria-colindex="2"]'));
  SystemTextbox = element
    .all(by.css('[class="dx-row dx-data-row dx-row-lines dx-column-lines"]'))
    .get(1)
    .element(by.css('[aria-colindex="1"]'));
  TotalSystemHoursTextbox = element
    .all(by.css('[class="dx-row dx-data-row dx-row-lines dx-column-lines"]'))
    .get(1)
    .element(by.css('[aria-colindex="6"]'));

  public async ClickAddABreakdownButton() {
    await this.EventHandler.Click(this.AddABreakdownButton);
  }

  public async ReturnGlobalAdjHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.GlobalAdjHoursTextbox);
  }

  public async ReturnGlobalFactorTextboxValue() {
    return await this.EventHandler.GetElementText(this.GlobalFactorTextbox);
  }

  public async ReturnInitialHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.InitialHoursTextbox);
  }

  public async ReturnSystemAdjHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.SystemAdjHoursTextbox);
  }

  public async ReturnSystemFactorTextboxValue() {
    return await this.EventHandler.GetElementText(this.SystemFactorTextbox);
  }

  public async ReturnSystemGlobalAdjHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.SystemGlobalAdjHoursTextbox);
  }

  public async ReturnSystemInitialHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.SystemInitialHoursTextbox);
  }

  public async ReturnSystemTextboxValue() {
    return await this.EventHandler.GetElementText(this.SystemTextbox);
  }

  public async ReturnTotalGlobalHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.TotalGlobalHoursTextbox);
  }

  public async ReturnTotalSystemHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.TotalSystemHoursTextbox);
  }

  public async SelectSystemFromBreakdownDropdown() {
    await this.EventHandler.Click(this.BreakdownDropdown);
    await this.EventHandler.SendKeys(protractor.Key.ARROW_DOWN);
    await this.EventHandler.SendKeys(protractor.Key.TAB);
  }

  public async UpdateValueInGlobalFactorTextbox(value) {
    await this.EventHandler.Click(this.GlobalFactorTextbox);
    await this.EventHandler.SendKeys(value);
    await this.EventHandler.SendKeys(protractor.Key.TAB);
  }

  public async UpdateValueInSystemFactorTextbox(value) {
    await this.EventHandler.Click(this.SystemFactorTextbox);
    await this.EventHandler.SendKeys(value);
    await this.EventHandler.SendKeys(protractor.Key.TAB);
  }
} // end CloseoutBreakdownFactoringPage
