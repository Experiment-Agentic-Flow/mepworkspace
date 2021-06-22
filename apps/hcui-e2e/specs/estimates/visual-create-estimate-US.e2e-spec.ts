import { browser } from 'protractor/built';
import { CustomerHelper } from '../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import * as CommonResources from '../../common/resources/common.resources.json';
import * as CompanySettingsResources from '../../common/resources/company-settings/company-settings.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';
import { CreateEstimatePage } from '../../page-models/estimates/create-estimate.page';
import { EstimatesPage } from '../../page-models/estimates/estimates.page';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';

describe('Default Value', () => {
  const _navigationHelper = new NavigationHelper();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.Estimates();
      await browser.sleep(3000);
    } else {
      await browser.sleep(3000);
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await browser.sleep(3000);
      await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USMech);
      await browser.sleep(3000);
    }
  });

  afterAll(async () => {
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await browser.sleep(3000);
  });

  it('Create Estimate - Measurement Units (Region: United States)', async () => {
    await new EstimatesPage().ClickCreateYourFirstEstimateButton();
    await browser.sleep(3000);
    expect(await new CreateEstimatePage().GetMeasurementUnitsValue()).toBe(CommonResources.USCustomaryUnits);
  });
});
