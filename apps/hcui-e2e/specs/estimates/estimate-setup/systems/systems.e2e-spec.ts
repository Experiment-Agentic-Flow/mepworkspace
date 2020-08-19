import { browser } from 'protractor';
import { Estimate } from '../../../../common/data-setup/estimates/estimate';
import { AllElectricalItemLists } from '../../../../common/data-setup/estimates/estimate-setup/item-lists/all-electrical-item-lists';
import { AllMechanicalItemLists } from '../../../../common/data-setup/estimates/estimate-setup/item-lists/all-mechanical-item-lists';
import { ElectricalItemLists } from '../../../../common/data-setup/estimates/estimate-setup/item-lists/electrical-item-lists';
import { MechanicalItemLists } from '../../../../common/data-setup/estimates/estimate-setup/item-lists/mechanical-item-lists';
import { ElectricalSystems } from '../../../../common/data-setup/estimates/estimate-setup/systems/electrical-systems';
import { MechanicalSystems } from '../../../../common/data-setup/estimates/estimate-setup/systems/mechanical-systems';
import { CustomerHelper } from '../../../../common/helpers/common/customer.helper';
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
  const _customerHelper = new CustomerHelper();
  const _electricalSystems = new ElectricalSystems();
  const _estimate = new Estimate();
  const _electricalItemLists = new ElectricalItemLists();
  const _mechanicalItemLists = new MechanicalItemLists();
  const _mechanicalSystems = new MechanicalSystems();
  const _navigationHelper = new NavigationHelper();
  const _systemsHelper = new SystemsHelper();
  const _systemsValidation = new SystemsValidation();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonAndSetEulaCookie(
        browser.params.regionLogin.email,
        browser.params.regionLogin.password
      );
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
    }
  });

  afterEach(async () => {
    await new EstimatesHelper().DeleteEstimate(_estimate.EstimateName);
  });

  describe('Canada', () => {
    it('Electrical System', async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyElectrical);
      await _systemsHelper.EstimateSetupForNewSystem(
        CompanySettingsResources.Canada,
        CompanySettingsResources.Electrical,
        _estimate
      );
      await _systemsValidation.System(
        CompanySettingsResources.Electrical,
        _electricalSystems.Systems,
        _mechanicalSystems.Systems
      );
    });

    it('Mechanical System', async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyMechanical);
      await _systemsHelper.EstimateSetupForNewSystem(
        CompanySettingsResources.Canada,
        CompanySettingsResources.Mechanical,
        _estimate
      );
      await _systemsValidation.System(
        CompanySettingsResources.Mechanical,
        _mechanicalSystems.Systems,
        _electricalSystems.Systems
      );
    });

    it('Electrical Item List', async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyElectrical);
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
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyMechanical);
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
    it('Electrical System', async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await _systemsHelper.EstimateSetupForNewSystem(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Electrical,
        _estimate
      );
      await _systemsValidation.System(
        CompanySettingsResources.Electrical,
        _electricalSystems.Systems,
        _mechanicalSystems.Systems
      );
    });

    it('Mechanical System', async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await _systemsHelper.EstimateSetupForNewSystem(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate
      );
      await _systemsValidation.System(
        CompanySettingsResources.Mechanical,
        _mechanicalSystems.Systems,
        _electricalSystems.Systems
      );
    });

    it('Electrical Item List', async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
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
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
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
