import { browser } from 'protractor/built';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import { CompanySettingsPage } from '../../../page-models/company-settings/company-settings.page';
import { CompanySettings } from '../../data-setup/company-settings/company-settings';
import { StateHandler } from '../../handlers/state-handler';
import { NavigationHelper } from '../../helpers/common/navigation.helper';
import { CompanySettingsValidation } from '../../validation/company-settings/company-settings.validation';
import { BrowserWaitHelper } from '../common/browser-wait.helper';
import { CustomerHelper } from '../common/customer.helper';

export class CompanySettingsHelper {
  constructor() {
    this.CompanySettingsPage = new CompanySettingsPage();
    this.CompanySettingsValidation = new CompanySettingsValidation();
    this.NavigationHelper = new NavigationHelper();
  }

  CompanySettingsPage: CompanySettingsPage;
  CompanySettingsValidation: CompanySettingsValidation;
  NavigationHelper: NavigationHelper;

  public async ChangeIndustry(company, industry) {
    await new CustomerHelper().ChooseYourCompany(company);
    await browser.sleep(3000);
    await this.NavigationHelper.DirectlyTo(PagesResources.CompanySettings);
    await browser.sleep(3000);
    await this.CompanySettingsPage.ClickIndustrySelectInput();
    await browser.sleep(3000);
    await this.CompanySettingsPage.SelectValueFromIndustrySelectInput(industry);
    await browser.sleep(3000);
  }

  public async selectIndustry(industry: string): Promise<void> {
    //await new HeaderPage().clickCompanySettingsMenu();
    await this.NavigationHelper.DirectlyTo(PagesResources.CompanySettings);
    const selectedIndustry = await this.CompanySettingsPage.getSelectedIndustry();
    if (selectedIndustry !== industry) {
      await this.CompanySettingsPage.ClickIndustrySelectInput();
      await this.CompanySettingsPage.SelectValueFromIndustrySelectInput(industry);
      await this.CompanySettingsPage.ClickSaveButton();
    }
    else{
      await this.NavigationHelper.DirectlyTo(PagesResources.Estimates);
    }
  }

  public async ResetAndSetCompanySettings(companySettings: CompanySettings) {
    await new StateHandler().ResetRegionSettings(browser.params.regionLogin.customerName);
    await this.NavigationHelper.DirectlyTo(PagesResources.Region);
    await this.SetCompanySettings(companySettings);
  }

  public async SetCompanySettingsTest(companySettings: CompanySettings) {
    await this.SetCompanySettings(companySettings);
    await browser.sleep(5000);
    await this.CompanySettingsValidation.CompanySettings(companySettings);
  }

  public async SetCompanySettings(companySettings: CompanySettings) {
    await this.CompanySettingsPage.ClickRegionSelectInput();
    await this.CompanySettingsPage.SelectValueFromRegionSelectInput(companySettings.Region);
    await this.CompanySettingsPage.ClickIndustrySelectInput();
    await this.CompanySettingsPage.SelectValueFromIndustrySelectInput(companySettings.Industry);
    await this.CompanySettingsPage.ClickContinueButton();
  }

  public async ValidateCompanySettingsElements() {
    await this.CompanySettingsPage.ClickRegionSelectInput();
    await this.CompanySettingsValidation.IsCompanySettingsRegionComplete();
    await this.CompanySettingsPage.ClickRegionSelectInput();
    await this.CompanySettingsPage.SelectValueFromRegionSelectInput(CompanySettingsResources.UnitedStates);
    await this.CompanySettingsPage.ClickIndustrySelectInput();
    await this.CompanySettingsValidation.IsCompanySettingsIndustryComplete();
  }
} // end CompanySettingsHelper
