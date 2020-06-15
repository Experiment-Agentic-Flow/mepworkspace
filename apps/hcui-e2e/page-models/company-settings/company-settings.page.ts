import { browser, by, element } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';

export class CompanySettingsPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  ContinueButton = element(by.id('region-submit'));
  IndustryLabel = element(by.id('industry-select-label'));
  IndustrySelectInput = element(by.id('industry-select-input'));
  IndustrySelectOptionDefault = element(by.id('industry-select-input-default'));
  IndustrySelectOptionElectrical = element(by.id('electrical'));
  IndustrySelectOptionMechanical = element(by.id('mechanical'));
  RegionLabel = element(by.id('region-select-label'));
  RegionSelectInput = element(by.id('region-select-input'));
  RegionSelectOptionDefault = element(by.id('region-select-input-default'));
  RegionSelectOptionCA = element(by.id('ca'));
  RegionSelectOptionCH = element(by.id('ch'));
  RegionSelectOptionUK = element(by.id('uk'));
  RegionSelectOptionUS = element(by.id('us'));
  Title = element(by.id('region-title'));

  public async ClickContinueButton() {
    await this.EventHandler.Click(this.ContinueButton);
    await browser.sleep(1000);
  }

  public async GetContinueButtonText() {
    await this.EventHandler.GetElementText(this.ContinueButton);
  }

  public async GetIndustryLabelText() {
    await this.EventHandler.GetElementText(this.IndustryLabel);
  }

  public async GetIndustrySelectOptionDefaultText() {
    await this.EventHandler.GetElementText(this.IndustrySelectOptionDefault);
  }

  public async GetIndustrySelectOptionElectricalText() {
    await this.EventHandler.GetElementText(this.IndustrySelectOptionElectrical);
  }

  public async GetIndustrySelectOptionMechanicalText() {
    await this.EventHandler.GetElementText(this.IndustrySelectOptionMechanical);
  }

  public async GetRegionLabelText() {
    await this.EventHandler.GetElementText(this.RegionLabel);
  }

  public async GetRegionSelectOptionCAText() {
    await this.EventHandler.GetElementText(this.RegionSelectOptionCA);
  }

  public async GetRegionSelectOptionCHText() {
    await this.EventHandler.GetElementText(this.RegionSelectOptionCH);
  }

  public async GetRegionSelectOptionDefaultText() {
    await this.EventHandler.GetElementText(this.RegionSelectOptionDefault);
  }

  public async GetRegionSelectOptionUKText() {
    await this.EventHandler.GetElementText(this.RegionSelectOptionUK);
  }

  public async GetRegionSelectOptionUSText() {
    await this.EventHandler.GetElementText(this.RegionSelectOptionUS);
  }

  public async GetTitleText() {
    await this.EventHandler.GetElementText(this.Title);
  }

  public async SelectValueFromIndustrySelectInput(industry: string) {
    await this.EventHandler.SelectValueFromElement(this.IndustrySelectInput, industry);
  }

  public async SelectValueFromRegionSelectInput(region: string) {
    await this.EventHandler.SelectValueFromElement(this.RegionSelectInput, region);
  }
} // end CompanySettingsPage
