import { browser } from 'protractor';
import { CompanySettings } from '../../common/data-setup/company-settings/company-settings';
import { StateHandler } from '../../common/handlers/state-handler';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { CompanySettingsHelper } from '../../common/helpers/company-settings/company-settings.helper';
import * as CompanySettingsResources from '../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';

xdescribe('Set Company Settings', () => {
  const _companySettingsHelper = new CompanySettingsHelper();
  const _navigationHelper = new NavigationHelper();

  const ResetRegion = async function() {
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

  afterEach(async () => {
    await ResetRegion();
  });

  afterAll(async () => {
    await ResetRegion();
    await _companySettingsHelper.SetCompanySettings(
      new CompanySettings(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical
      )
    );
  });

  describe('Canada', () => {
    it('Electrical', async () => {
      const companySettings = new CompanySettings(
        CompanySettingsResources.Canada,
        CompanySettingsResources.Electrical,
        CompanySettingsResources.CC_CA
      );
      await _companySettingsHelper.SetCompanySettingsTest(companySettings);
    });

    it('Mechanical', async () => {
      const companySettings = new CompanySettings(
        CompanySettingsResources.Canada,
        CompanySettingsResources.Mechanical,
        CompanySettingsResources.CC_CA
      );
      await _companySettingsHelper.SetCompanySettingsTest(companySettings);
    });
  });

  describe('Switzerland', () => {
    it('Electrical', async () => {
      const companySettings = new CompanySettings(
        CompanySettingsResources.Switzerland,
        CompanySettingsResources.Electrical,
        CompanySettingsResources.CC_CH
      );
      await _companySettingsHelper.SetCompanySettingsTest(companySettings);
    });

    it('Mechanical', async () => {
      const companySettings = new CompanySettings(
        CompanySettingsResources.Switzerland,
        CompanySettingsResources.Mechanical,
        CompanySettingsResources.CC_CH
      );
      await _companySettingsHelper.SetCompanySettingsTest(companySettings);
    });
  });

  describe('United Kingdom', () => {
    xit('Electrical', async () => {
      const companySettings = new CompanySettings(
        CompanySettingsResources.UnitedKingdom,
        CompanySettingsResources.Electrical,
        CompanySettingsResources.CC_UK
      );
      await _companySettingsHelper.SetCompanySettingsTest(companySettings);
    });

    xit('Mechanical', async () => {
      const companySettings = new CompanySettings(
        CompanySettingsResources.UnitedKingdom,
        CompanySettingsResources.Mechanical,
        CompanySettingsResources.CC_UK
      );
      await _companySettingsHelper.SetCompanySettingsTest(companySettings);
    });
  });

  describe('United States', () => {
    it('Electrical', async () => {
      const companySettings = new CompanySettings(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Electrical,
        CompanySettingsResources.CC_US
      );
      await _companySettingsHelper.SetCompanySettingsTest(companySettings);
    });

    it('Mechanical', async () => {
      const companySettings = new CompanySettings(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        CompanySettingsResources.CC_US
      );
      await _companySettingsHelper.SetCompanySettingsTest(companySettings);
    });
  });
});
