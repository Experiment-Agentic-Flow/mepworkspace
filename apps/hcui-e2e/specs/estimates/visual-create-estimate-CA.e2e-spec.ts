import { browser } from 'protractor/built';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import * as CompanySettingsResources from '../../common/resources/company-settings/company-settings.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';
import { CreateEstimatePage } from '../../page-models/estimates/create-estimate.page';

describe('Default Value', () => {
  const _createEstimatePage = new CreateEstimatePage();
  const _navigationHelper = new NavigationHelper();

  beforeAll(async () => {
    if (await new HeaderPage().IsUserSettingsDisplayed()) {
      await _navigationHelper.Logout();
    }
  });

  it('Create Estimate - Measurement Units (Region: Canada)', async () => {
    await _navigationHelper.CreateEstimate(
      browser.params.regionLogin.email,
      browser.params.regionLogin.password,
      CompanySettingsResources.Canada
    );
    expect(await _createEstimatePage.GetMeasurementUnitsValue()).toBe(null);
  });
});
