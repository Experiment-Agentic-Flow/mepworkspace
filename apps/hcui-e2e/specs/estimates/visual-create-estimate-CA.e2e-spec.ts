import { browser } from 'protractor/built';
import { CustomerHelper } from '../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import * as CompanySettingsResources from '../../common/resources/company-settings/company-settings.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';
import { CreateEstimatePage } from '../../page-models/estimates/create-estimate.page';
import { EstimatesPage } from '../../page-models/estimates/estimates.page';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';

describe('Default Value', () => {
  const _customerHelper = new CustomerHelper();
  const _navigationHelper = new NavigationHelper();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
      await browser.sleep(3000);
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await browser.sleep(3000);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAMech);
      await browser.sleep(3000);
    } else {
      await browser.sleep(3000);
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await browser.sleep(3000);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAMech);
      await browser.sleep(3000);
    }
  });

  afterAll(async () => {    
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await browser.sleep(3000);
  });

  it('Create Estimate - Measurement Units (Region: Canada)', async () => {
    await new EstimatesPage().ClickCreateYourFirstEstimateButton();
    await browser.sleep(3000);
    expect(await new CreateEstimatePage().GetMeasurementUnitsValue()).toBe(null);
  });
});
