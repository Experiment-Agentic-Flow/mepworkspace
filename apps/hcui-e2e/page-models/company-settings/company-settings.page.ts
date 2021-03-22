import { browser, by, element } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../common/helpers/common/browser-wait.helper';
import * as CommonResources from '../../common/resources/common.resources.json';
import * as CompanySettingsResources from '../../common/resources/company-settings/company-settings.resources.json';
import { BrowserWait } from '../../common/resources/errors/errors.resources.json';
import { HoneycombIndexPage } from '../../src/app/pages/honeycomb-index.page';

export class CompanySettingsPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  ContinueButton = element(by.id('region-submit'));
  IndustryLabel = element(by.id('industry-select-label'));
  IndustrySelectInput = element(by.id('industry-select-input'));
  IndustrySelectOptionElectrical = element(by.id('electrical'));
  IndustrySelectOptionMechanical = element(by.id('mechanical'));
  RegionLabel = element(by.id('region-select-label'));
  RegionSelectInput = element(by.id('region-select-input'));
  RegionSelectOptionCA = element(by.id('ca'));
  RegionSelectOptionCH = element(by.id('ch'));
  RegionSelectOptionUK = element(by.id('uk'));
  RegionSelectOptionUS = element(by.id('us'));
  SaveButton = element(by.id('company-settings-save'));
  Title = element(by.id('region-title'));
  industryContainer = browser.element(by.id('industry-container'));
  selectedIndustry = browser.element(by.id('industry-select-input')).element(by.css('span[class="ng-value-label"]'));

  public async ClickContinueButton() {
    await this.EventHandler.Click(this.ContinueButton);
    await browser.sleep(1000);
  }

  public async ClickSaveButton() {
    await this.EventHandler.Click(this.SaveButton);
    await browser.sleep(1000);
  }
  public async ClickIndustrySelectInput() {
    await this.EventHandler.Click(this.IndustrySelectInput);
  }

  public async ClickRegionSelectInput() {
    await this.EventHandler.Click(this.RegionSelectInput);
  }

  public async GetContinueButtonText() {
    return await this.EventHandler.GetElementText(this.ContinueButton);
  }

  public async GetIndustryLabelText() {
    return await this.EventHandler.GetElementText(this.IndustryLabel);
  }

  public async GetIndustrySelectPlaceholderText() {
    return await this.EventHandler.GetElementAttribute(this.IndustrySelectInput, CommonResources.NgReflectPlaceholder);
  }

  public async GetIndustrySelectOptionElectricalText() {
    return await this.EventHandler.GetElementText(this.IndustrySelectOptionElectrical);
  }

  public async GetIndustrySelectOptionMechanicalText() {
    return await this.EventHandler.GetElementText(this.IndustrySelectOptionMechanical);
  }

  public async GetRegionLabelText() {
    return await this.EventHandler.GetElementText(this.RegionLabel);
  }

  public async GetRegionSelectOptionCAText() {
    return await this.EventHandler.GetElementText(this.RegionSelectOptionCA);
  }

  public async GetRegionSelectOptionCHText() {
    return await this.EventHandler.GetElementText(this.RegionSelectOptionCH);
  }

  public async GetRegionSelectPlaceholderText() {
    return await this.EventHandler.GetElementAttribute(this.RegionSelectInput, CommonResources.NgReflectPlaceholder);
  }

  public async GetRegionSelectOptionUKText() {
    return await this.EventHandler.GetElementText(this.RegionSelectOptionUK);
  }

  public async GetRegionSelectOptionUSText() {
    return await this.EventHandler.GetElementText(this.RegionSelectOptionUS);
  }

  public async GetTitleText() {
    return await this.EventHandler.GetElementText(this.Title);
  }

  public async IsSaveButtonEnabled() {
    return await this.EventHandler.IsElementEnabled(this.SaveButton);
  }

  public async SelectValueFromIndustrySelectInput(industry: string) {
    switch (industry) {
      case CompanySettingsResources.Electrical:
        await this.EventHandler.Click(this.IndustrySelectOptionElectrical);
        break;
      case CompanySettingsResources.Mechanical:
        await this.EventHandler.Click(this.IndustrySelectOptionMechanical);
        break;
    }
  }

  public async SelectValueFromRegionSelectInput(region: string) {
    switch (region) {
      case CompanySettingsResources.Canada:
        await this.EventHandler.Click(this.RegionSelectOptionCA);
        break;
      case CompanySettingsResources.Switzerland:
        await this.EventHandler.Click(this.RegionSelectOptionCH);
        break;
      case CompanySettingsResources.UnitedKingdom:
        await this.EventHandler.Click(this.RegionSelectOptionUK);
        break;
      case CompanySettingsResources.UnitedStates:
        await this.EventHandler.Click(this.RegionSelectOptionUS);
        break;
    }
  }

  async getSelectedIndustry(): Promise<string> {
    await new EventHandler().Click(this.industryContainer);
    return await this.selectedIndustry.getText();
  }
} // end CompanySettingsPage
