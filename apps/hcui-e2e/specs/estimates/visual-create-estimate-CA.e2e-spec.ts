import { browser } from 'protractor/built';
import { CustomerHelper } from '../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../common/helpers/item-manager/item-manager.helper';
import * as CompanySettingsResources from '../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { CreateEstimatePage } from '../../page-models/estimates/create-estimate.page';
import { EstimatesPage } from '../../page-models/estimates/estimates.page';
import { ProjectsHelper } from '../../common/helpers/estimates/projects.helper';
import { ScreenshotHandler } from '../../common/handlers/screenshot-handler';

describe('Visual Create Estimate Canada', () => {
  const _createEstimatePage = new CreateEstimatePage();
  const _customerHelper = new CustomerHelper();
  const _itemManagerHelper = new ItemManagerHelper();
  const _navigationHelper = new NavigationHelper();

  beforeAll(async () => {
    if (!(await _customerHelper.AreYouOnTheCustomersPage())) {
      await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAMech);
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAMech);
    }
  });

  afterAll(async () => {
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  it('Create Estimate - Measurement Units (Region: Canada)', async () => {
    await _itemManagerHelper.Cleanup();
    await new ProjectsHelper().CreateProject("Test Project");
    await browser.sleep(8000);
    await new EstimatesPage().ClickCreateEstimateButton();
    await browser.sleep(3000);

    await browser.takeScreenshot().then((png) => {
      new ScreenshotHandler().writeScreenShot(png);
    });
    
    expect(await _createEstimatePage.IsImperialRadioButtonSelected()).toBe(false);
    expect(await _createEstimatePage.IsMetricRadioButtonSelected()).toBe(false);
  });
});
