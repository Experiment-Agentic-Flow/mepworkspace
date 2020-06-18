import { browser } from 'protractor';
import { StateHandler } from '../../common/handlers/state-handler';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { CompanySettingsHelper } from '../../common/helpers/company-settings/company-settings.helper';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';

describe('Visual Elements: Company Settings', () => {
  const _companySettingsHelper = new CompanySettingsHelper();
  const _navigationHelper = new NavigationHelper();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.CompanySettings(browser.params.regionLogin.email, browser.params.regionLogin.password);
    } else {
      await new StateHandler().ResetRegionSettings(browser.params.regionLogin.customerName);
      await _navigationHelper.DirectlyTo(PagesResources.Region);
    }
  });

  it('Modal window contains all visual elements', async () => {
    await _companySettingsHelper.ValidateCompanySettingsElements();
  });
});
