import { browser } from 'protractor';
import { CompanySettings } from '../../../../common/data-setup/company-settings/company-settings';
import { Estimate } from '../../../../common/data-setup/estimates/estimate';
import { ElectricalSystems } from '../../../../common/data-setup/estimates/estimate-setup/systems/electrical-systems';
import { MechanicalSystems } from '../../../../common/data-setup/estimates/estimate-setup/systems/mechanical-systems';
import { StateHandler } from '../../../../common/handlers/state-handler';
import { NavigationHelper } from '../../../../common/helpers/common/navigation.helper';
import { CompanySettingsHelper } from '../../../../common/helpers/company-settings/company-settings.helper';
import { SystemsHelper } from '../../../../common/helpers/estimates/estimate-setup/systems/systems.helper';
import { EstimatesHelper } from '../../../../common/helpers/estimates/estimates.helper';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import * as SystemsResources from '../../../../common/resources/estimates/estimate-setup/systems/systems.resources.json';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { SystemsValidation } from '../../../../common/validation/estimates/estimate-setup/systems/systems.validation';
import { HeaderPage } from '../../../../page-models/common/header.page';
import * as ItemListsResources from '../../../../common/resources/estimates/estimate-setup/item-lists/item-lists.resources.json';
import { ElectricalItemLists } from '../../../../common/data-setup/estimates/estimate-setup/item-lists/electrical-item-lists';
import { MechanicalItemLists } from '../../../../common/data-setup/estimates/estimate-setup/item-lists/mechanical-item-lists';

describe('Systems', () => {
  const _estimate = new Estimate();
  const _navigationHelper = new NavigationHelper();
  const _systemsHelper = new SystemsHelper();
  const _systemsValidation = new SystemsValidation();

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
    await new EstimatesHelper().DeleteEstimate(_estimate.EstimateName);
    await ResetRegion();
  });

  afterAll(async () => {
    await ResetRegion();
    await new CompanySettingsHelper().SetCompanySettings(
      new CompanySettings(CompanySettingsResources.UnitedStates, CompanySettingsResources.Mechanical)
    );
  });

  describe('United States', () => {
    it('Electrical System', async () => {
      await _systemsHelper.EstimateSetupForNewSystem(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Electrical,
        _estimate
      );
      await _systemsValidation.System(CompanySettingsResources.Electrical, new ElectricalSystems().Systems);
    });

    it('Mechanical System', async () => {
      await _systemsHelper.EstimateSetupForNewSystem(
        CompanySettingsResources.Canada,
        CompanySettingsResources.Mechanical,
        _estimate
      );
      await _systemsValidation.System(CompanySettingsResources.Mechanical, new MechanicalSystems().Systems);
    });
  });

  describe('United States', () => {
    it('Electrical Item List', async () => {
      await _systemsHelper.AddNewSystem(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Electrical,
        _estimate,
        SystemsResources.BranchWiring
      );
      await _systemsValidation.ItemList(CompanySettingsResources.Electrical, new ElectricalItemLists().ItemLists);
    });

    fit('Mechanical Item List', async () => {
      await _systemsHelper.AddNewSystem(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await _systemsValidation.ItemList(CompanySettingsResources.Mechanical, new MechanicalItemLists().ItemLists);
    });
  });
});
