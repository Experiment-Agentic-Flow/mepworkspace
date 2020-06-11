import { browser } from 'protractor';
import { CompanySettings } from '../../common/data-setup/company-settings/company-settings';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { CompanySettingsHelper } from '../../common/helpers/company-settings/company-settings.helper';
import * as CompanySettingsResources from '../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';
import { resetRegionSettings } from '../../src/libs/authenticate/utils/region-settings-helper.util';

describe('Set Company Settings', () => {
  const _companySettingsHelper = new CompanySettingsHelper();
  const _navigationHelper = new NavigationHelper();

  const ResetRegion = async function() {
    await resetRegionSettings(browser.params.regionLogin.customerName);
    await browser.sleep(10000);
    await _navigationHelper.DirectlyTo(PagesResources.Region);
  };

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.CompanySettings(browser.params.regionLogin.email, browser.params.regionLogin.password);
    } else {
      ResetRegion();
    }
  });

  afterEach(async () => {
    ResetRegion();
  });

  describe('Canada', () => {
    it('Electrical', async () => {
      const companySettings = new CompanySettings(CompanySettingsResources.Canada, CompanySettingsResources.Electrical);
      await _companySettingsHelper.SetCompanySettingsTest(companySettings);
    });

    it('Mechanical', async () => {
      const companySettings = new CompanySettings(CompanySettingsResources.Canada, CompanySettingsResources.Mechanical);
      await _companySettingsHelper.SetCompanySettingsTest(companySettings);
    });
  });

  describe('Switzerland', () => {
    it('Electrical', async () => {
      const companySettings = new CompanySettings(
        CompanySettingsResources.Switzerland,
        CompanySettingsResources.Electrical
      );
      await _companySettingsHelper.SetCompanySettingsTest(companySettings);
    });

    it('Mechanical', async () => {
      const companySettings = new CompanySettings(
        CompanySettingsResources.Switzerland,
        CompanySettingsResources.Mechanical
      );
      await _companySettingsHelper.SetCompanySettingsTest(companySettings);
    });
  });

  describe('United Kingdom', () => {
    it('Electrical', async () => {
      const companySettings = new CompanySettings(
        CompanySettingsResources.UnitedKingdom,
        CompanySettingsResources.Electrical
      );
      await _companySettingsHelper.SetCompanySettingsTest(companySettings);
    });

    it('Mechanical', async () => {
      const companySettings = new CompanySettings(
        CompanySettingsResources.UnitedKingdom,
        CompanySettingsResources.Mechanical
      );
      await _companySettingsHelper.SetCompanySettingsTest(companySettings);
    });
  });

  describe('United States', () => {
    it('Electrical', async () => {
      const companySettings = new CompanySettings(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Electrical
      );
      await _companySettingsHelper.SetCompanySettingsTest(companySettings);
    });

    it('Mechanical', async () => {
      const companySettings = new CompanySettings(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical
      );
      await _companySettingsHelper.SetCompanySettingsTest(companySettings);
    });
  });
});
