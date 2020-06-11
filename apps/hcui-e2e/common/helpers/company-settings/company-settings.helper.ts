import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import { CompanySettingsPage } from '../../../page-models/company-settings/company-settings.page';
import { CompanySettings } from '../../data-setup/company-settings/company-settings';
import { NavigationHelper } from '../../helpers/common/navigation.helper';
import { CompanySettingsValidation } from '../../validation/company-settings/company-settings.validation';

export class CompanySettingsHelper {
  constructor() {
    this.CompanySettingsValidation = new CompanySettingsValidation();
    this.NavigationHelper = new NavigationHelper();
  }

  CompanySettingsPage: CompanySettingsPage;
  CompanySettingsValidation: CompanySettingsValidation;
  NavigationHelper: NavigationHelper;

  public async SetCompanySettingsTest(companySettings: CompanySettings) {
    await this.SetCompanySettings(companySettings);
    await this.CompanySettingsValidation.CompanySettings(companySettings);
  }

  public async SetCompanySettings(companySettings: CompanySettings) {
    await this.CompanySettingsPage.SelectValueFromRegionSelectInput(companySettings.Region);
    await this.CompanySettingsPage.SelectValueFromIndustrySelectInput(companySettings.Industry);
    await this.CompanySettingsPage.ClickContinueButton();
  }

  public async ValidateCompanySettingsElements() {
    await this.CompanySettingsValidation.IsCompanySettingsRegionComplete();
    await this.CompanySettingsPage.SelectValueFromRegionSelectInput(CompanySettingsResources.UnitedStates);
    await this.CompanySettingsValidation.IsCompanySettingsIndustryComplete();
  }
} // end CompanySettingsHelper
