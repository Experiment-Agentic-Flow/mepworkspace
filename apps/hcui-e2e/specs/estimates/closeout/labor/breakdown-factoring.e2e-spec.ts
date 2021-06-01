import { browser } from 'protractor';
import { Estimate } from '../../../../common/data-setup/estimates/estimate';
import { ScreenshotHandler } from '../../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../../common/helpers/common/navigation.helper';
import { BreakdownFactoringHelper } from '../../../../common/helpers/estimates/closeout/labor/breakdown-factoring.helper';
import { ItemManagerHelper } from '../../../../common/helpers/item-manager/item-manager.helper';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import * as DrawingBreakdownResources from '../../../../common/resources/estimates/closeout/labor/breakdown-factoring/drawing-breakdown/drawing-breakdown.resources.json';
import * as SystemsResources from '../../../../common/resources/estimates/estimate-setup/systems/systems.resources.json';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { BreakdownFactoringValidation } from '../../../../common/validation/estimates/closeout/breakdown-factoring.validation';
import { HeaderPage } from '../../../../page-models/common/header.page';
import { BreakdownFactoringPage } from '../../../../page-models/estimates/closeout/labor/breakdown-factoring.page';

describe('Breakdown Factoring', () => {
  const _breakdownFactoringHelper = new BreakdownFactoringHelper();
  const _breakdownFactoringValidation = new BreakdownFactoringValidation();
  const _customerHelper = new CustomerHelper();
  const _estimate = new Estimate();
  const _itemManagerHelper = new ItemManagerHelper();
  const _navigationHelper = new NavigationHelper();
  const _breakdownFactoringPage = new BreakdownFactoringPage();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
    }
  });

  afterEach(async () => {
    await _itemManagerHelper.Cleanup();
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Drawing Breakdown', () => {
    it('Initial Values', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _breakdownFactoringHelper.InitialDrawingBreakdown(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await browser.sleep(3000);
      await _breakdownFactoringValidation.InitialDrawingBreakdownValues();
    });

    it('Switch Drawing to System', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _breakdownFactoringHelper.SwitchDrawingToSystem(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await browser.sleep(3000);
      await _breakdownFactoringValidation.InitialSystemBreakdownValues();
    });

    it('Updated Drawing Values', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _breakdownFactoringHelper.UpdateDrawingBreakdown(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await browser.sleep(3000);
      await _breakdownFactoringValidation.UpdatedDrawingBreakdownValues();
    });

    it('Updated Drawing and Global Values', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _breakdownFactoringHelper.UpdateDrawingAndGlobalBreakdown(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await browser.sleep(3000);
      await _breakdownFactoringValidation.UpdatedDrawingAndGlobalBreakdownValues();
    });
  });

  describe('Global Factor', () => {
    it('Initial Values', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _breakdownFactoringHelper.InitialGlobalFactor(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await browser.sleep(3000);
      await _breakdownFactoringValidation.InitialGlobalFactorValues();
    });

    it('Updated Values', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _breakdownFactoringHelper.UpdateGlobalFactor(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await browser.sleep(3000);
      await _breakdownFactoringValidation.UpdatedGlobalFactorValues();
    });
  });

  describe('Main Breakdown Factoring section on Labor page', () => {
    it('Should display Factored hours and Total Cost', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _breakdownFactoringHelper.MainBreakdownFactoring(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await browser.sleep(3000);
      await _breakdownFactoringValidation.MainBreakdownFactoringValues();
    });
  });

  describe('System Breakdown', () => {
    it('Initial Values', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _breakdownFactoringHelper.InitialSystemBreakdown(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await browser.sleep(3000);
      await _breakdownFactoringValidation.InitialSystemBreakdownValues();
    });

    it('Switch System to Drawing', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _breakdownFactoringHelper.SwitchSystemToDrawing(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await browser.sleep(3000);
      await _breakdownFactoringValidation.InitialDrawingBreakdownValues();
    });

    it('Updated System Values', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _breakdownFactoringHelper.UpdateSystemBreakdown(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await browser.sleep(3000);
      await _breakdownFactoringValidation.UpdatedSystemBreakdownValues();
    });

    it('Updated System and Global Values', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _breakdownFactoringHelper.UpdateSystemAndGlobalBreakdown(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await browser.sleep(3000);
      await _breakdownFactoringValidation.UpdatedSystemAndGlobalBreakdownValues();
    });
  });

  describe('Drawing Breakdown for US Electrical using Topaz', () => {
    it('should calculate correct values for US Electrical Drawing Breakdown for a Topaz item', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _breakdownFactoringHelper.DrawingBreakdownForTopaz(_estimate, true);
      await browser.sleep(3000);

      await browser.takeScreenshot().then((png) => {
        new ScreenshotHandler().writeScreenShot(png);
      });

      // Global Factor section
      expect(await _breakdownFactoringPage.ReturnGlobalInitialHoursTextboxValue()).toBe(
        DrawingBreakdownResources.SixPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnGlobalFactorTextboxValue()).toBe(
        DrawingBreakdownResources.OnePointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnGlobalAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.ZeroPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnTotalGlobalHoursTextboxValue()).toBe(
        DrawingBreakdownResources.SixPointZeroZeroZero
      );

      // Drawing Breakdown section
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemTextboxValue()).toBe(DrawingBreakdownResources.Blank);      
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemInitialHoursTextboxValue()).toBe(
        DrawingBreakdownResources.SixPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemFactorTextboxValue()).toBe(
        DrawingBreakdownResources.OnePointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.ZeroPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemGlobalAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.ZeroPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnTotalDrawingOrSystemHoursTextboxValue()).toBe(
        DrawingBreakdownResources.SixPointZeroZeroZero
      );

      // Closeout footer section
      expect(await _breakdownFactoringPage.ReturnUnfactoredLaborHoursInCloseoutFooterValue()).toBe(
        DrawingBreakdownResources.SixPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnTotalLaborFactorInCloseoutFooterValue()).toBe(
        DrawingBreakdownResources.OnePointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnTotalLaborHoursInCloseoutFooterValue()).toBe(
        DrawingBreakdownResources.SixPointZeroZeroZero
      );

      // Page footer section
      expect(await _breakdownFactoringPage.ReturnTotalLaborHoursInFooterValue()).toBe(
        DrawingBreakdownResources.SixPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnProjectTotalInFooterValue()).toBe(
        DrawingBreakdownResources.ProjectTotalInFooter
      );
    });

    it('should calculate correct values for updated Global Factor for US Electrical Drawing Breakdown for a Topaz item', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _breakdownFactoringHelper.DrawingBreakdownForTopaz(_estimate, true);
      await browser.sleep(5000);
      await _breakdownFactoringHelper.UpdateGlobalFactorValue(DrawingBreakdownResources.TenPointZeroZeroZero);
      await browser.sleep(5000);

      await browser.takeScreenshot().then((png) => {
        new ScreenshotHandler().writeScreenShot(png);
      });

      // Global Factor section
      expect(await _breakdownFactoringPage.ReturnGlobalInitialHoursTextboxValue()).toBe(
        DrawingBreakdownResources.SixPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnGlobalFactorTextboxValue()).toBe(
        DrawingBreakdownResources.TenPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnGlobalAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.PlusFiveFourPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnTotalGlobalHoursTextboxValue()).toBe(
        DrawingBreakdownResources.SixtyPointZeroZeroZero
      );

      // Drawing Breakdown section
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemTextboxValue()).toBe(DrawingBreakdownResources.Blank);
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemInitialHoursTextboxValue()).toBe(
        DrawingBreakdownResources.SixPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemFactorTextboxValue()).toBe(
        DrawingBreakdownResources.OnePointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.ZeroPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemGlobalAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.PlusFiveFourPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnTotalDrawingOrSystemHoursTextboxValue()).toBe(
        DrawingBreakdownResources.SixtyPointZeroZeroZero
      );

      // Closeout footer section
      expect(await _breakdownFactoringPage.ReturnUnfactoredLaborHoursInCloseoutFooterValue()).toBe(
        DrawingBreakdownResources.SixPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnTotalLaborFactorInCloseoutFooterValue()).toBe(
        DrawingBreakdownResources.TenPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnTotalLaborHoursInCloseoutFooterValue()).toBe(
        DrawingBreakdownResources.SixtyPointZeroZeroZero
      );

      // Page footer section
      expect(await _breakdownFactoringPage.ReturnTotalLaborHoursInFooterValue()).toBe(
        DrawingBreakdownResources.SixtyPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnProjectTotalInFooterValue()).toBe(
        DrawingBreakdownResources.ProjectTotalInFooter
      );
    });

    it('should calculate correct values for updated Drawing Factor for US Electrical Drawing Breakdown for a Topaz item', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _breakdownFactoringHelper.DrawingBreakdownForTopaz(_estimate, true);
      await browser.sleep(5000);
      await _breakdownFactoringHelper.UpdateDrawingOrSystemFactorValue(DrawingBreakdownResources.TenPointZeroZeroZero);
      await browser.sleep(5000);

      await browser.takeScreenshot().then((png) => {
        new ScreenshotHandler().writeScreenShot(png);
      });

      // Global Factor section
      expect(await _breakdownFactoringPage.ReturnGlobalInitialHoursTextboxValue()).toBe(
        DrawingBreakdownResources.SixPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnGlobalFactorTextboxValue()).toBe(
        DrawingBreakdownResources.OnePointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnGlobalAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.ZeroPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnTotalGlobalHoursTextboxValue()).toBe(
        DrawingBreakdownResources.SixPointZeroZeroZero
      );

      // Drawing Breakdown section
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemTextboxValue()).toBe(DrawingBreakdownResources.Blank);
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemInitialHoursTextboxValue()).toBe(
        DrawingBreakdownResources.SixPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemFactorTextboxValue()).toBe(
        DrawingBreakdownResources.TenPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.PlusFiveFourPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemGlobalAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.ZeroPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnTotalDrawingOrSystemHoursTextboxValue()).toBe(
        DrawingBreakdownResources.SixtyPointZeroZeroZero
      );

      // Closeout footer section
      expect(await _breakdownFactoringPage.ReturnUnfactoredLaborHoursInCloseoutFooterValue()).toBe(
        DrawingBreakdownResources.SixPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnTotalLaborFactorInCloseoutFooterValue()).toBe(
        DrawingBreakdownResources.TenPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnTotalLaborHoursInCloseoutFooterValue()).toBe(
        DrawingBreakdownResources.SixtyPointZeroZeroZero
      );

      // Page footer section
      expect(await _breakdownFactoringPage.ReturnTotalLaborHoursInFooterValue()).toBe(
        DrawingBreakdownResources.SixtyPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnProjectTotalInFooterValue()).toBe(
        DrawingBreakdownResources.ProjectTotalInFooter
      );
    });

    it('should calculate correct values for updated Global and Drawing Factor for US Electrical Drawing Breakdown for a Topaz item', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _breakdownFactoringHelper.DrawingBreakdownForTopaz(_estimate, true);
      await browser.sleep(5000);
      await _breakdownFactoringHelper.UpdateGlobalFactorValue(DrawingBreakdownResources.TenPointZeroZeroZero);
      await browser.sleep(5000);
      await _breakdownFactoringHelper.UpdateDrawingOrSystemFactorValue(DrawingBreakdownResources.TenPointZeroZeroZero);
      await browser.sleep(5000);

      await browser.takeScreenshot().then((png) => {
        new ScreenshotHandler().writeScreenShot(png);
      });

      // Global Factor section
      expect(await _breakdownFactoringPage.ReturnGlobalInitialHoursTextboxValue()).toBe(
        DrawingBreakdownResources.SixPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnGlobalFactorTextboxValue()).toBe(
        DrawingBreakdownResources.TenPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnGlobalAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.PlusFiveFourPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnTotalGlobalHoursTextboxValue()).toBe(
        DrawingBreakdownResources.SixtyPointZeroZeroZero
      );

      // Drawing Breakdown section
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemTextboxValue()).toBe(DrawingBreakdownResources.Blank);
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemInitialHoursTextboxValue()).toBe(
        DrawingBreakdownResources.SixPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemFactorTextboxValue()).toBe(
        DrawingBreakdownResources.TenPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.PlusFiveFourPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemGlobalAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.PlusFiveFourPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnTotalDrawingOrSystemHoursTextboxValue()).toBe(
        DrawingBreakdownResources.OneHundredFourteenPointZeroZeroZero
      );

      // Closeout footer section
      expect(await _breakdownFactoringPage.ReturnUnfactoredLaborHoursInCloseoutFooterValue()).toBe(
        DrawingBreakdownResources.SixPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnTotalLaborFactorInCloseoutFooterValue()).toBe(
        DrawingBreakdownResources.NineteenPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnTotalLaborHoursInCloseoutFooterValue()).toBe(
        DrawingBreakdownResources.OneHundredFourteenPointZeroZeroZero
      );

      // Page footer section
      expect(await _breakdownFactoringPage.ReturnTotalLaborHoursInFooterValue()).toBe(
        DrawingBreakdownResources.OneHundredFourteenPointZeroZeroZero
      );
      expect(await _breakdownFactoringPage.ReturnProjectTotalInFooterValue()).toBe(
        DrawingBreakdownResources.ProjectTotalInFooter
      );
    });
  });
});
