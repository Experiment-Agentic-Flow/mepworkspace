import { browser } from 'protractor';
import { CompanySettings } from '../../common/data-setup/company-settings/company-settings';
import { StateHandler } from '../../common/handlers/state-handler';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { CompanySettingsHelper } from '../../common/helpers/company-settings/company-settings.helper';
import * as CompanySettingsResources from '../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';

xdescribe('Visual Elements: Company Settings', () => {
  const _companySettingsHelper = new CompanySettingsHelper();
  const _navigationHelper = new NavigationHelper();

  const ResetRegion = async function () {
    await new StateHandler().ResetRegionSettings(browser.params.regionLogin.customerName);
    await _navigationHelper.DirectlyTo(PagesResources.Region);
  };

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.CompanySettings(browser.params.regionLogin.email, browser.params.regionLogin.password);
    } else {
      await ResetRegion();
    }
  });

  afterAll(async () => {
    await ResetRegion();
    await _companySettingsHelper.SetCompanySettings(
      new CompanySettings(CompanySettingsResources.UnitedStates, CompanySettingsResources.Mechanical)
    );
  });

  it('Modal window contains all visual elements', async () => {
    await _companySettingsHelper.ValidateCompanySettingsElements();
  });
});
