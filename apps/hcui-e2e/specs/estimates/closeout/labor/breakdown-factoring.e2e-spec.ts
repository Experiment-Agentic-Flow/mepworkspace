import { browser } from 'protractor';
import { Estimate } from '../../../../common/data-setup/estimates/estimate';
import { ScreenshotHandler } from '../../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../../common/helpers/common/navigation.helper';
import { BreakdownFactoringHelper } from '../../../../common/helpers/estimates/closeout/labor/breakdown-factoring.helper';
import { ItemManagerHelper } from '../../../../common/helpers/item-manager/item-manager.helper';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import * as DrawingBreakdownResources from '../../../../common/resources/estimates/closeout/labor/breakdown-factoring/drawing-breakdown/drawing-breakdown.resources.json';
import * as GlobalFactorResources from '../../../../common/resources/estimates/closeout/labor/breakdown-factoring/global-factor/global-factor.resources';
import * as LaborResources from '../../../../common/resources/estimates/closeout/labor/labor.resources';
import * as SystemsResources from '../../../../common/resources/estimates/estimate-setup/systems/systems.resources.json';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { BreakdownFactoringValidation } from '../../../../common/validation/estimates/closeout/breakdown-factoring.validation';
import { HeaderPage } from '../../../../page-models/common/header.page';
import { BreakdownFactoringPage } from '../../../../page-models/estimates/closeout/labor/breakdown-factoring.page';
import { LaborPage } from '../../../../page-models/estimates/closeout/labor/labor.page';

describe('Breakdown Factoring', () => {
  const _breakdownFactoringHelper = new BreakdownFactoringHelper();
  const _breakdownFactoringPage = new BreakdownFactoringPage();
  const _breakdownFactoringValidation = new BreakdownFactoringValidation();
  const _customerHelper = new CustomerHelper();
  const _estimate = new Estimate();
  const _itemManagerHelper = new ItemManagerHelper();
  const _laborPage = new LaborPage();
  const _navigationHelper = new NavigationHelper();
  const _screenshotHandler = new ScreenshotHandler();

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

  afterAll(async () => {
    await _itemManagerHelper.Cleanup();
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Drawing Breakdown', () => {
    it('Initial Values', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _itemManagerHelper.Cleanup();
      await _breakdownFactoringHelper.InitialDrawingBreakdown(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemTextboxValue()).toBe(DrawingBreakdownResources.Drawing);
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemInitialHoursTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingInitialHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemFactorTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingFactor
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingAdjHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemGlobalAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingGlobalAdjHours
      );
      expect(await _breakdownFactoringPage.ReturnTotalDrawingOrSystemHoursTextboxValue()).toBe(
        DrawingBreakdownResources.TotalDrawingHours
      );
      expect(
        await _breakdownFactoringPage.ReturnDrawingOrSystemBreakdownTextValue(
          DrawingBreakdownResources.DrawingBreakdownText
        )
      ).toBe(DrawingBreakdownResources.DrawingBreakdownText);
    });

    it('Switch Drawing to System', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _itemManagerHelper.Cleanup();
      await _breakdownFactoringHelper.SwitchDrawingToWBS(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemTextboxValue()).toBe(' ');
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemInitialHoursTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingInitialHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemFactorTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingFactor
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingAdjHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemGlobalAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingGlobalAdjHours
      );
      expect(await _breakdownFactoringPage.ReturnTotalDrawingOrSystemHoursTextboxValue()).toBe(
        DrawingBreakdownResources.TotalDrawingHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemBreakdownTextValue('WBS')).toBe('Work Breakdown');
    });

    it('Updated Drawing Values', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _itemManagerHelper.Cleanup();
      await _breakdownFactoringHelper.UpdateDrawingBreakdown(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemTextboxValue()).toBe(DrawingBreakdownResources.Drawing);
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemInitialHoursTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingInitialHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemFactorTextboxValue()).toBe(
        DrawingBreakdownResources.UpdatedDrawingFactor
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.UpdatedDrawingAdjHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemGlobalAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingGlobalAdjHours
      );
      expect(await _breakdownFactoringPage.ReturnTotalDrawingOrSystemHoursTextboxValue()).toBe(
        DrawingBreakdownResources.UpdatedTotalDrawingHours
      );
      expect(
        await _breakdownFactoringPage.ReturnDrawingOrSystemBreakdownTextValue(
          DrawingBreakdownResources.DrawingBreakdownText
        )
      ).toBe(DrawingBreakdownResources.DrawingBreakdownText);
    });

    it('Updated Drawing and Global Values', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _itemManagerHelper.Cleanup();
      await _breakdownFactoringHelper.UpdateDrawingAndGlobalBreakdown(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );

      await _breakdownFactoringValidation.UpdatedDrawingAndGlobalBreakdownValues();

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemTextboxValue()).toBe(DrawingBreakdownResources.Drawing);
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemInitialHoursTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingInitialHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemFactorTextboxValue()).toBe(
        DrawingBreakdownResources.UpdatedDrawingFactor
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.UpdatedDrawingAdjHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemGlobalAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.UpdatedDrawingGlobalAdjHours
      );
      expect(await _breakdownFactoringPage.ReturnTotalDrawingOrSystemHoursTextboxValue()).toBe(
        DrawingBreakdownResources.UpdatedTotalDrawingHoursWithGlobal
      );
      expect(
        await _breakdownFactoringPage.ReturnDrawingOrSystemBreakdownTextValue(
          DrawingBreakdownResources.DrawingBreakdownText
        )
      ).toBe(DrawingBreakdownResources.DrawingBreakdownText);
    });
  });

  describe('Global Factor', () => {
    it('Initial Values', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _itemManagerHelper.Cleanup();
      await _breakdownFactoringHelper.InitialGlobalFactor(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _breakdownFactoringPage.ReturnGlobalInitialHoursTextboxValue()).toBe(
        GlobalFactorResources.GlobalInitialHours
      );
      expect(await _breakdownFactoringPage.ReturnGlobalFactorTextboxValue()).toBe(GlobalFactorResources.GlobalFactor);
      expect(await _breakdownFactoringPage.ReturnGlobalAdjHoursTextboxValue()).toBe(
        GlobalFactorResources.GlobalAdjHours
      );
      expect(await _breakdownFactoringPage.ReturnTotalGlobalHoursTextboxValue()).toBe(
        GlobalFactorResources.TotalGlobalHours
      );
    });

    it('Updated Values', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _itemManagerHelper.Cleanup();
      await _breakdownFactoringHelper.UpdateGlobalFactor(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _breakdownFactoringPage.ReturnGlobalInitialHoursTextboxValue()).toBe(
        GlobalFactorResources.GlobalInitialHours
      );
      expect(await _breakdownFactoringPage.ReturnGlobalFactorTextboxValue()).toBe(
        GlobalFactorResources.UpdatedGlobalFactor
      );
      expect(await _breakdownFactoringPage.ReturnGlobalAdjHoursTextboxValue()).toBe(
        GlobalFactorResources.UpdatedGlobalAdjHours
      );
      expect(await _breakdownFactoringPage.ReturnTotalGlobalHoursTextboxValue()).toBe(
        GlobalFactorResources.UpdatedTotalGlobalHours
      );
    });
  });

  describe('Main Breakdown Factoring section on Labor page', () => {
    it('Should display Factored hours and Total Cost', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _itemManagerHelper.Cleanup();
      await _breakdownFactoringHelper.MainBreakdownFactoring(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _laborPage.ReturnBreakdownFactoringFactoredHoursValue()).toBe(
        LaborResources.BreakdownFactoringFactoredHours
      );
      expect(await _laborPage.ReturnBreakdownFactoringTotalCostValue()).toBe(
        LaborResources.BreakdownFactoringTotalCost
      );
    });
  });

  describe('WBS Breakdown', () => {
    it('Initial Values', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _itemManagerHelper.Cleanup();
      await _breakdownFactoringHelper.InitialWBSBreakdown(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemTextboxValue()).toBe(' ');
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemInitialHoursTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingInitialHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemFactorTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingFactor
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingAdjHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemGlobalAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingGlobalAdjHours
      );
      expect(await _breakdownFactoringPage.ReturnTotalDrawingOrSystemHoursTextboxValue()).toBe(
        DrawingBreakdownResources.TotalDrawingHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemBreakdownTextValue('WBS')).toBe('Work Breakdown');
    });

    it('Switch WBS to Drawing', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _itemManagerHelper.Cleanup();
      await _breakdownFactoringHelper.SwitchWBSToDrawing(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemTextboxValue()).toBe(DrawingBreakdownResources.Drawing);
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemInitialHoursTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingInitialHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemFactorTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingFactor
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingAdjHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemGlobalAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingGlobalAdjHours
      );
      expect(await _breakdownFactoringPage.ReturnTotalDrawingOrSystemHoursTextboxValue()).toBe(
        DrawingBreakdownResources.TotalDrawingHours
      );
      expect(
        await _breakdownFactoringPage.ReturnDrawingOrSystemBreakdownTextValue(
          DrawingBreakdownResources.DrawingBreakdownText
        )
      ).toBe(DrawingBreakdownResources.DrawingBreakdownText);
    });

    it('Updated WBS Values', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _itemManagerHelper.Cleanup();
      await _breakdownFactoringHelper.UpdateWBSBreakdown(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemTextboxValue()).toBe(' ');
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemInitialHoursTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingInitialHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemFactorTextboxValue()).toBe(
        DrawingBreakdownResources.UpdatedDrawingFactor
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.UpdatedDrawingAdjHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemGlobalAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingGlobalAdjHours
      );
      expect(await _breakdownFactoringPage.ReturnTotalDrawingOrSystemHoursTextboxValue()).toBe(
        DrawingBreakdownResources.UpdatedTotalDrawingHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemBreakdownTextValue('WBS')).toBe('Work Breakdown');
    });

    it('Updated WBS and Global Values', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _itemManagerHelper.Cleanup();
      await _breakdownFactoringHelper.UpdateWBSAndGlobalBreakdown(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemTextboxValue()).toBe(' ');
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemInitialHoursTextboxValue()).toBe(
        DrawingBreakdownResources.DrawingInitialHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemFactorTextboxValue()).toBe(
        DrawingBreakdownResources.UpdatedDrawingFactor
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.UpdatedDrawingAdjHours
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemGlobalAdjHoursTextboxValue()).toBe(
        DrawingBreakdownResources.UpdatedDrawingGlobalAdjHours
      );
      expect(await _breakdownFactoringPage.ReturnTotalDrawingOrSystemHoursTextboxValue()).toBe(
        DrawingBreakdownResources.UpdatedTotalDrawingHoursWithGlobal
      );
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemBreakdownTextValue('WBS')).toBe('Work Breakdown');
    });
  });

  describe('Drawing Breakdown for US Electrical using Topaz', () => {
    it('should calculate correct values for US Electrical Drawing Breakdown for a Topaz item', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USElec);
      await _itemManagerHelper.Cleanup();
      await _breakdownFactoringHelper.DrawingBreakdownForTopaz(_estimate, true);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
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
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemTextboxValue()).toBe(DrawingBreakdownResources.Drawing);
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
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USElec);
      await _itemManagerHelper.Cleanup();
      await _breakdownFactoringHelper.DrawingBreakdownForTopaz(_estimate, true);
      await _breakdownFactoringHelper.UpdateGlobalFactorValue(DrawingBreakdownResources.TenPointZeroZeroZero);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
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
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemTextboxValue()).toBe(DrawingBreakdownResources.Drawing);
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
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USElec);
      await _itemManagerHelper.Cleanup();
      await _breakdownFactoringHelper.DrawingBreakdownForTopaz(_estimate, true);
      await _breakdownFactoringHelper.UpdateDrawingOrSystemFactorValue(DrawingBreakdownResources.TenPointZeroZeroZero);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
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
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemTextboxValue()).toBe(DrawingBreakdownResources.Drawing);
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
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USElec);
      await _itemManagerHelper.Cleanup();
      await _breakdownFactoringHelper.DrawingBreakdownForTopaz(_estimate, true);
      await _breakdownFactoringHelper.UpdateGlobalFactorValue(DrawingBreakdownResources.TenPointZeroZeroZero);
      await _breakdownFactoringHelper.UpdateDrawingOrSystemFactorValue(DrawingBreakdownResources.TenPointZeroZeroZero);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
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
      expect(await _breakdownFactoringPage.ReturnDrawingOrSystemTextboxValue()).toBe(DrawingBreakdownResources.Drawing);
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
