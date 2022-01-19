import { CustomerHelper } from '../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../common/helpers/item-manager/item-manager.helper';
import * as CommonResources from '../../common/resources/common.resources.json';
import * as CompanySettingsResources from '../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { CreateEstimatePage } from '../../page-models/estimates/create-estimate.page';
import { EstimatesPage } from '../../page-models/estimates/estimates.page';
import { ProjectsHelper } from '../../common/helpers/estimates/projects.helper';
import { browser } from 'protractor/built';
import { ScreenshotHandler } from '../../common/handlers/screenshot-handler';

describe('Visual Create Estimate United States', () => {
  const _createEstimatePage = new CreateEstimatePage();
  const _customerHelper = new CustomerHelper();
  const _itemManagerHelper = new ItemManagerHelper();
  const _navigationHelper = new NavigationHelper();  

  beforeAll(async () => {
    if (!(await _customerHelper.AreYouOnTheCustomersPage())) {
      await _navigationHelper.Estimates();
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USMech);
    }
  });

  afterAll(async () => {
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  it('Create Estimate - Measurement Units (Region: United States)', async () => {
    await _itemManagerHelper.Cleanup();
    await new ProjectsHelper().CreateProject("Test Project");
    await browser.sleep(8000);
    await new EstimatesPage().ClickCreateEstimateButton();
    await browser.sleep(3000);    
    
    await browser.takeScreenshot().then((png) => {
      new ScreenshotHandler().writeScreenShot(png);
    });

    expect(await _createEstimatePage.GetMeasurementUnitsValue()).toBe(CommonResources.USCustomaryUnits);
    expect(await _createEstimatePage.IsImperialRadioButtonSelected()).toBe(true);
    expect(await _createEstimatePage.IsMetricRadioButtonSelected()).toBe(false);
  });
});
