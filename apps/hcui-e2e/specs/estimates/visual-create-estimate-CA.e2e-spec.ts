import { browser } from 'protractor/built';
import { CustomerHelper } from '../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import * as CompanySettingsResources from '../../common/resources/company-settings/company-settings.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';
import { CreateEstimatePage } from '../../page-models/estimates/create-estimate.page';
import { EstimatesPage } from '../../page-models/estimates/estimates.page';

describe('Default Value', () => {
  const _customerHelper = new CustomerHelper();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await new NavigationHelper().LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
      await browser.sleep(3000);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyMechanical);
      await browser.sleep(3000);
    } else {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyMechanical);
      await browser.sleep(3000);
    }
  });

  it('Create Estimate - Measurement Units (Region: Canada)', async () => {
    await new EstimatesPage().ClickCreateYourFirstEstimateButton();
    await browser.sleep(3000);
    expect(await new CreateEstimatePage().GetMeasurementUnitsValue()).toBe(null);
  });
});
