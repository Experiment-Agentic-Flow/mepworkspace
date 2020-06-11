import { browser } from 'protractor';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { CompanySettingsHelper } from '../../common/helpers/company-settings/company-settings.helper';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';
import { resetRegionSettings } from '../../src/libs/authenticate/utils/region-settings-helper.util';

describe('Visual Elements: Company Settings', () => {
  const _navigationHelper = new NavigationHelper();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.CompanySettings(browser.params.regionLogin.email, browser.params.regionLogin.password);
    } else {
      await resetRegionSettings(browser.params.regionLogin.customerName);
      await browser.sleep(10000);
      await _navigationHelper.DirectlyTo(PagesResources.Region);
    }
  });

  it('Modal window contains all visual elements', async () => {
    await new CompanySettingsHelper().ValidateCompanySettingsElements();
  });
});
