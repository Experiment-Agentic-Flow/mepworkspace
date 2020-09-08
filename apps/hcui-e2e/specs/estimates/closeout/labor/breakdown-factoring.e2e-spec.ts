import { browser } from 'protractor';
import { Estimate } from '../../../../common/data-setup/estimates/estimate';
import { NavigationHelper } from '../../../../common/helpers/common/navigation.helper';
import { BreakdownFactoringHelper } from '../../../../common/helpers/estimates/closeout/labor/breakdown-factoring.helper';
import { EstimatesHelper } from '../../../../common/helpers/estimates/estimates.helper';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import * as SystemsResources from '../../../../common/resources/estimates/estimate-setup/systems/systems.resources.json';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { BreakdownFactoringValidation } from '../../../../common/validation/estimates/closeout/breakdown-factoring.validation';
import { HeaderPage } from '../../../../page-models/common/header.page';
import { CustomerHelper } from '../../../../common/helpers/common/customer.helper';

describe('Breakdown Factoring', () => {
  const _breakdownFactoringHelper = new BreakdownFactoringHelper();
  const _breakdownFactoringValidation = new BreakdownFactoringValidation();
  const _customerHelper = new CustomerHelper();
  const _estimate = new Estimate();
  const _navigationHelper = new NavigationHelper();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonAndSetEulaCookie(browser.params.regionLogin.email, browser.params.regionLogin.password);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
    }
  });

  afterEach(async () => {
    await new EstimatesHelper().DeleteEstimate(_estimate.EstimateName);
  });

  describe('Drawing Breakdown', () => {
    it('Initial Values', async () => {
      await _breakdownFactoringHelper.InitialDrawingBreakdown(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await _breakdownFactoringValidation.InitialDrawingBreakdownValues();
    });

    it('Switch Drawing to System', async () => {
      await _breakdownFactoringHelper.SwitchDrawingToSystem(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await _breakdownFactoringValidation.InitialSystemBreakdownValues();
    });

    it('Updated Drawing Values', async () => {
      await _breakdownFactoringHelper.UpdateDrawingBreakdown(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await _breakdownFactoringValidation.UpdatedDrawingBreakdownValues();
    });

    it('Updated Drawing and Global Values', async () => {
      await _breakdownFactoringHelper.UpdateDrawingAndGlobalBreakdown(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await _breakdownFactoringValidation.UpdatedDrawingAndGlobalBreakdownValues();
    });
  });

  describe('Global Factor', () => {
    it('Initial Values', async () => {
      await _breakdownFactoringHelper.InitialGlobalFactor(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      // HON-4691 [Breakdown Factoring] Initial Total Global Hours displays 0.000
      // HON-4693 [Breakdown Factoring] Initial Adjusted Hours (Global, System, Drawing) cell is blank
      await _breakdownFactoringValidation.InitialGlobalFactorValues();
    });

    it('Updated Values', async () => {
      await _breakdownFactoringHelper.UpdateGlobalFactor(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      // HON-4692 [Breakdown Factoring] Plus symbol no longer displays to indicate hours added
      await _breakdownFactoringValidation.UpdatedGlobalFactorValues();
    });
  });

  describe('Main Breakdown Factoring section on Labor page', () => {
    it('Should display Factored hours and Total Cost', async () => {
      await _breakdownFactoringHelper.MainBreakdownFactoring(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await _breakdownFactoringValidation.MainBreakdownFactoringValues();
    });
  });

  describe('System Breakdown', () => {
    it('Initial Values', async () => {
      await _breakdownFactoringHelper.InitialSystemBreakdown(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await _breakdownFactoringValidation.InitialSystemBreakdownValues();
    });

    it('Switch System to Drawing', async () => {
      await _breakdownFactoringHelper.SwitchSystemToDrawing(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await _breakdownFactoringValidation.InitialDrawingBreakdownValues();
    });

    it('Updated System Values', async () => {
      await _breakdownFactoringHelper.UpdateSystemBreakdown(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await _breakdownFactoringValidation.UpdatedSystemBreakdownValues();
    });
    it('Updated System and Global Values', async () => {
      await _breakdownFactoringHelper.UpdateSystemAndGlobalBreakdown(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await _breakdownFactoringValidation.UpdatedSystemAndGlobalBreakdownValues();
    });
  });
});
