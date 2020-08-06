import { browser } from 'protractor';
import { Estimate } from '../../../../common/data-setup/estimates/estimate';
import { AllElectricalItemLists } from '../../../../common/data-setup/estimates/estimate-setup/item-lists/all-electrical-item-lists';
import { AllMechanicalItemLists } from '../../../../common/data-setup/estimates/estimate-setup/item-lists/all-mechanical-item-lists';
import { ElectricalItemLists } from '../../../../common/data-setup/estimates/estimate-setup/item-lists/electrical-item-lists';
import { MechanicalItemLists } from '../../../../common/data-setup/estimates/estimate-setup/item-lists/mechanical-item-lists';
import { ElectricalSystems } from '../../../../common/data-setup/estimates/estimate-setup/systems/electrical-systems';
import { MechanicalSystems } from '../../../../common/data-setup/estimates/estimate-setup/systems/mechanical-systems';
import { NavigationHelper } from '../../../../common/helpers/common/navigation.helper';
import { SystemsHelper } from '../../../../common/helpers/estimates/estimate-setup/systems/systems.helper';
import { EstimatesHelper } from '../../../../common/helpers/estimates/estimates.helper';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import * as SystemsResources from '../../../../common/resources/estimates/estimate-setup/systems/systems.resources.json';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { SystemsValidation } from '../../../../common/validation/estimates/estimate-setup/systems/systems.validation';
import { HeaderPage } from '../../../../page-models/common/header.page';

describe('Systems', () => {
  const _allElectricalItemLists = new AllElectricalItemLists();
  const _allMechanicalItemLists = new AllMechanicalItemLists();
  const _estimate = new Estimate();
  const _electricalItemLists = new ElectricalItemLists();
  const _mechanicalItemLists = new MechanicalItemLists();
  const _navigationHelper = new NavigationHelper();
  const _systemsHelper = new SystemsHelper();
  const _systemsValidation = new SystemsValidation();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.CompanySettings(browser.params.regionLogin.email, browser.params.regionLogin.password);
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
    }
  });

  afterEach(async () => {
    await new EstimatesHelper().DeleteEstimate(_estimate.EstimateName);
  });

  xdescribe('Canada', () => {
    it('Electrical System', async () => {
      await _systemsHelper.EstimateSetupForNewSystem(
        CompanySettingsResources.Canada,
        CompanySettingsResources.Electrical,
        _estimate
      );
      await _systemsValidation.System(
        CompanySettingsResources.Electrical,
        new ElectricalSystems().Systems,
        new MechanicalSystems().Systems
      );
    });

    it('Mechanical System', async () => {
      await _systemsHelper.EstimateSetupForNewSystem(
        CompanySettingsResources.Canada,
        CompanySettingsResources.Mechanical,
        _estimate
      );
      await _systemsValidation.System(
        CompanySettingsResources.Mechanical,
        new MechanicalSystems().Systems,
        new ElectricalSystems().Systems
      );
    });

    it('Electrical Item List', async () => {
      await _systemsHelper.AddNewSystem(
        CompanySettingsResources.Canada,
        CompanySettingsResources.Electrical,
        _estimate,
        SystemsResources.BranchWiring
      );
      await _systemsValidation.ItemList(
        CompanySettingsResources.Electrical,
        _electricalItemLists.ItemLists,
        _allMechanicalItemLists.ItemLists
      );
    });

    it('Mechanical Item List', async () => {
      await _systemsHelper.AddNewSystem(
        CompanySettingsResources.Canada,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await _systemsValidation.ItemList(
        CompanySettingsResources.Mechanical,
        _mechanicalItemLists.ItemLists,
        _allElectricalItemLists.ItemLists
      );
    });
  });

  describe('United States', () => {
    xit('Electrical System', async () => {
      await _systemsHelper.EstimateSetupForNewSystem(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Electrical,
        _estimate
      );
      await _systemsValidation.System(
        CompanySettingsResources.Electrical,
        new ElectricalSystems().Systems,
        new MechanicalSystems().Systems
      );
    });

    it('Mechanical System', async () => {
      await _systemsHelper.EstimateSetupForNewSystem(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate
      );
      await _systemsValidation.System(
        CompanySettingsResources.Mechanical,
        new MechanicalSystems().Systems,
        new ElectricalSystems().Systems
      );
    });

    xit('Electrical Item List', async () => {
      await _systemsHelper.AddNewSystem(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Electrical,
        _estimate,
        SystemsResources.BranchWiring
      );
      await _systemsValidation.ItemList(
        CompanySettingsResources.Electrical,
        _electricalItemLists.ItemLists,
        _allMechanicalItemLists.ItemLists
      );
    });

    it('Mechanical Item List', async () => {
      await _systemsHelper.AddNewSystem(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await _systemsValidation.ItemList(
        CompanySettingsResources.Mechanical,
        _mechanicalItemLists.ItemLists,
        _allElectricalItemLists.ItemLists
      );
    });
  });
});
