import { browser } from 'protractor';
import { CompanySettings } from '../../../../common/data-setup/company-settings/company-settings';
import { Estimate } from '../../../../common/data-setup/estimates/estimate';
import { StateHandler } from '../../../../common/handlers/state-handler';
import { NavigationHelper } from '../../../../common/helpers/common/navigation.helper';
import { CompanySettingsHelper } from '../../../../common/helpers/company-settings/company-settings.helper';
import { SystemsHelper } from '../../../../common/helpers/estimates/estimate-setup/systems/systems.helper';
import { EstimatesHelper } from '../../../../common/helpers/estimates/estimates.helper';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../../page-models/common/header.page';
import { SystemsValidation } from '../../../../common/validation/estimates/estimate-setup/systems/systems.validation';
import { MechanicalSystems } from '../../../../common/data-setup/estimates/estimate-setup/systems/mechanical-systems';
import { ElectricalSystems } from '../../../../common/data-setup/estimates/estimate-setup/systems/electrical-systems';

describe('Systems', () => {
  const _companySettingsHelper = new CompanySettingsHelper();
  const _estimate = new Estimate();
  const _estimatesHelper = new EstimatesHelper();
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
    await _estimatesHelper.DeleteEstimate(_estimate.EstimateName);
    await ResetRegion();
  });

  afterAll(async () => {
    await ResetRegion();
    await _companySettingsHelper.SetCompanySettings(
      new CompanySettings(CompanySettingsResources.UnitedStates, CompanySettingsResources.Mechanical)
    );
  });

  describe('Canada', () => {
    fit('Electrical', async () => {
      await new SystemsHelper().EstimateSetupForNewSystem(
        CompanySettingsResources.Canada,
        CompanySettingsResources.Electrical,
        _estimate
      );
      await new SystemsValidation().System(CompanySettingsResources.Electrical, new ElectricalSystems().Systems);
    });

    fit('Mechanical', async () => {
      await new SystemsHelper().EstimateSetupForNewSystem(
        CompanySettingsResources.Canada,
        CompanySettingsResources.Mechanical,
        _estimate
      );
      await new SystemsValidation().System(CompanySettingsResources.Mechanical, new MechanicalSystems().Systems);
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
