import { browser, by, element, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../specHelperFiles/browserWait.helper';
import { EventHandler } from '../handlers/event-handler';

export enum EstimateLaborUnits {
    TrimbleLabor = "Trimble Labor",
    MCAALabor = "MCAA Labor",
  };
  
  export enum EstimateMeasurementUnits {
    USCustomaryUnit = "US customary units (feet, inches)",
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
        this.BrowserWaitHelper = new BrowserWaitHelper()
        this.EventHandler = new EventHandler();
      };

    BrowserWaitHelper: BrowserWaitHelper
    EventHandler: EventHandler

    //element locators
    estimateNameTextbox = element(by.css('[name="name"]'));
    estimateIdTextbox = element(by.css('[name="estimateid"]'));
    bidDateCombobox = element(by.css('.dx-datebox'))
    .element(by.css('.dx-texteditor-input-container'))
    .element(by.tagName('input'));
    dropDownArrowForLaborUnits = element.all(by.css('[aria-label="Select"]')).get(1);
    laborUnitsCombobox = element.all(by.css('[class="dx-item-content dx-list-item-content"]'));
    germanContentLanguage = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(1);
    frenchContentLanguage = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(0);
    measurementUnitsRadioButtons = element.all(by.css('.dx-radiobutton'));
    createEstimateButton = element(by.id('btnCreateNewEstimate'));
    contentLanguageDropdown = element.all(by.css('[class="dx-dropdowneditor-icon"]')).get(0);

    public async enterValueInEstimateNameTextbox(estimateName: string, isClear?: boolean) {
        await browser.sleep(1000);
        await this.EventHandler.Click(this.estimateNameTextbox);
        if (isClear) {
          await this.EventHandler.ClearAndClick(this.estimateNameTextbox);
        }
        await this.EventHandler.SendKeys(estimateName);
        await browser.sleep(500);
      };

      public async enterValueInEstimateIdTextbox(estimateId: string, isClear?: boolean) {
        await this.EventHandler.Click(this.estimateIdTextbox);
        if (isClear) {
          await this.EventHandler.ClearAndClick(this.estimateIdTextbox);
        }
        await this.EventHandler.SendKeys(estimateId);
        await browser.sleep(500);
      };

      public async enterValueInBidDateCombobox(bidDate: any, isClear?: boolean) {
        await this.EventHandler.Click(this.bidDateCombobox);
        if (isClear) {
          await this.EventHandler.ClearAndClick(this.bidDateCombobox);
        }
        await this.EventHandler.SendKeys(bidDate);
        await browser.sleep(500);
      };

      public async clickDropDownArrowForLaborUnits() {
        await this.EventHandler.Click(this.dropDownArrowForLaborUnits);
      }

      public async selectValueFromLaborUnitsCombobox(laborUnits: string) {
        await this.EventHandler.SelectValueFromElement(this.laborUnitsCombobox, laborUnits);
      };

      public async clickContentLanguageDropdown() {
        await this.EventHandler.Click(this.contentLanguageDropdown);
      }

      public async clickGermanContentLanguage() {
        await this.EventHandler.Click(this.germanContentLanguage);
      };

      public async selectMeasurementUnitsRadioButton(measurementUnits: string) {
        await this.EventHandler.SelectValueFromElement(this.measurementUnitsRadioButtons, measurementUnits);
      };

      public async clickCreateEstimateButton() {
        await this.EventHandler.Click(this.createEstimateButton);
        await browser.sleep(1000);
      };
      
}; // end CreateEstimatePage