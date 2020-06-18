import { browser } from 'protractor';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import { CompanySettingsPage } from '../../../page-models/company-settings/company-settings.page';
import { EstimatesPage } from '../../../page-models/estimates/estimates.page';
import { CompanySettings } from '../../data-setup/company-settings/company-settings';
import { StateHandler } from '../../handlers/state-handler';

export class CompanySettingsValidation {
  constructor() {
    this.CompanySettingsPage = new CompanySettingsPage();
  }

  CompanySettingsPage: CompanySettingsPage;

  public async CompanySettings(expectedCompanySettings: CompanySettings) {
    try {
      const stateHandler = new StateHandler();

      const regionInState = await stateHandler.GetCompanySettingsPropertyValue('region');
      // TODO: commented out pending future story in same sprint
      // const industryInState = await stateHandler.GetCompanySettingsPropertyValue('industry');

      expect(await new EstimatesPage().IsCreateYourFirstEstimateButtonDisplayed()).toBe(true);
      expect(regionInState).toEqual(expectedCompanySettings.CountryCode);
      // TODO: commented out pending future story in same sprint
      // expect(industryInState).toEqual(expectedCompanySettings.Industry);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  public async IsCompanySettingsRegionComplete() {
    try {
      expect(await this.CompanySettingsPage.GetTitleText()).toEqual(CompanySettingsResources.Title);
      expect(await this.CompanySettingsPage.GetRegionLabelText()).toEqual(CompanySettingsResources.RegionLabel);
      expect(await this.CompanySettingsPage.GetRegionSelectPlaceholderText()).toEqual(
        CompanySettingsResources.RegionDefault
      );
      expect(await this.CompanySettingsPage.GetRegionSelectOptionCAText()).toEqual(CompanySettingsResources.Canada);
      expect(await this.CompanySettingsPage.GetRegionSelectOptionCHText()).toEqual(
        CompanySettingsResources.Switzerland
      );
      expect(await this.CompanySettingsPage.GetRegionSelectOptionUKText()).toEqual(
        CompanySettingsResources.UnitedKingdom
      );
      expect(await this.CompanySettingsPage.GetRegionSelectOptionUSText()).toEqual(
        CompanySettingsResources.UnitedStates
      );
      expect(await this.CompanySettingsPage.GetContinueButtonText()).toEqual(CompanySettingsResources.Continue);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  public async IsCompanySettingsIndustryComplete() {
    try {
      expect(await this.CompanySettingsPage.GetIndustryLabelText()).toEqual(CompanySettingsResources.IndustryLabel);
      expect(await this.CompanySettingsPage.GetIndustrySelectPlaceholderText()).toEqual(
        CompanySettingsResources.IndustryDefault
      );
      expect(await this.CompanySettingsPage.GetIndustrySelectOptionElectricalText()).toEqual(
        CompanySettingsResources.Electrical
      );
      expect(await this.CompanySettingsPage.GetIndustrySelectOptionMechanicalText()).toEqual(
        CompanySettingsResources.Mechanical
      );
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }
}
