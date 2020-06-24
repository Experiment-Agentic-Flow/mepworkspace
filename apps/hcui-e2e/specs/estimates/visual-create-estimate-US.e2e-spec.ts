import { browser } from 'protractor/built';
import { CompanySettings } from '../../common/data-setup/company-settings/company-settings';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { CompanySettingsHelper } from '../../common/helpers/company-settings/company-settings.helper';
import * as CommonResources from '../../common/resources/common.resources.json';
import * as CompanySettingsResources from '../../common/resources/company-settings/company-settings.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';
import { CreateEstimatePage } from '../../page-models/estimates/create-estimate.page';
import { EstimatesPage } from '../../page-models/estimates/estimates.page';

describe('Default Value', () => {
  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await new NavigationHelper().EstimatesViaRegion(
        browser.params.regionLogin.email,
        browser.params.regionLogin.password,
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical
      );
    } else {
      await new CompanySettingsHelper().ResetAndSetCompanySettings(
        new CompanySettings(CompanySettingsResources.UnitedStates, CompanySettingsResources.Mechanical)
      );
    }
  });

  it('Create Estimate - Measurement Units (Region: United States)', async () => {
    await new EstimatesPage().ClickCreateYourFirstEstimateButton();
    expect(await new CreateEstimatePage().GetMeasurementUnitsValue()).toBe(CommonResources.USCustomaryUnits);
  });
});
