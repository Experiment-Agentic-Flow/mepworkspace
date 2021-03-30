import { browser } from 'protractor/built';
import { Estimate } from '../../../../common/data-setup/estimates/estimate';
import { ScreenshotHandler } from '../../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../../common/helpers/common/navigation.helper';
import { NewGraphicalTakeoffHelper } from '../../../../common/helpers/estimates/takeoff/graphical-takeoff/new-graphical-takeoff.helper';
import { ItemManagerHelper } from '../../../../common/helpers/item-manager/item-manager.helper';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import * as CoordinatesResources from '../../../../common/resources/estimates/estimate-setup/drawings/coordinates.resources.json';
import * as DrawingsResources from '../../../../common/resources/estimates/estimate-setup/drawings/drawings.resources.json';
import * as CustomItemListsResources from '../../../../common/resources/estimates/estimate-setup/item-lists/custom-item-lists.resources.json';
import * as BranchWiringResources from '../../../../common/resources/estimates/estimate-setup/systems/branch-wiring.resources.json';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../../page-models/common/header.page';
import { LaborPage } from '../../../../page-models/estimates/closeout/labor/labor.page';
import { AuditTrailPage } from '../../../../page-models/estimates/takeoff/audit-trail.page';

describe('Custom item in graphical takeoff', () => {
  const _auditTrailPage = new AuditTrailPage();
  const _customerHelper = new CustomerHelper();
  const _estimate = new Estimate();
  const _itemManagerHelper = new ItemManagerHelper();
  const _navigationHelper = new NavigationHelper();
  const _newGraphicalTakeoffHelper = new NewGraphicalTakeoffHelper();
  const _screenshotHandler = new ScreenshotHandler();

  const xArray = [
    CoordinatesResources.XCoord687,
    CoordinatesResources.XCoord687,
    CoordinatesResources.XCoord721,
    CoordinatesResources.XCoord721,
  ];
  const yArray = [
    CoordinatesResources.YCoord85,
    CoordinatesResources.YCoord139,
    CoordinatesResources.YCoord85,
    CoordinatesResources.YCoord139,
  ];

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

  describe('Create custom item in graphical takeoff for United States companies', () => {
    it('should create custom item in graphical takeoff for US Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.GraphicalTakeoffWithCustomItems(
        CompanySettingsResources.UnitedStatesCompanyMechanical,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.USMG_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(
        CustomItemListsResources.USMG_TotalLaborCost
      );
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(
        CustomItemListsResources.USMG_TotalLaborHours
      );
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.USMG_ProjectTotal);
    });

    it('should create custom item in graphical takeoff for US Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.AddCustomItemInFolderAndCustomItemAtRoot(
        CompanySettingsResources.UnitedStatesCompanyElectrical
      );
      await new NavigationHelper().DirectlyTo(PagesResources.Estimates);
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        CustomItemListsResources.CustomItemDescription1,
        xArray,
        yArray,
        BranchWiringResources.ItemLibrary,
        CompanySettingsResources.UnitedStatesCompanyElectrical
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnSizeText(2)).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('54.18');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(4)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('30.07');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('45.145');
    });
  });

  describe('Create custom item in graphical takeoff for Canada companies', () => {
    it('should create custom item in graphical takeoff for Canada Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyMechanical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.GraphicalTakeoffWithCustomItems(
        CompanySettingsResources.CanadaCompanyMechanical,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.CAMG_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(
        CustomItemListsResources.CAMG_TotalLaborCost
      );
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(
        CustomItemListsResources.CAMG_TotalLaborHours
      );
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.CAMG_ProjectTotal);
    });

    it('should create custom item in graphical takeoff for Canada Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.AddCustomItemInFolderAndCustomItemAtRoot(
        CompanySettingsResources.CanadaCompanyElectrical
      );
      await new NavigationHelper().DirectlyTo(PagesResources.Estimates);
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        CustomItemListsResources.CustomItemDescription1,
        xArray,
        yArray,
        BranchWiringResources.ItemLibrary,
        CompanySettingsResources.CanadaCompanyElectrical
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnSizeText(2)).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('54.18');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(4)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('30.07');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('45.145');
    });
  });

  describe('Create custom item in graphical takeoff for United Kingdom companies', () => {
    it('should create custom item in graphical takeoff for UK Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyMechanical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.AddCustomItemInFolderAndCustomItemAtRoot(
        CompanySettingsResources.UnitedKingdomCompanyMechanical
      );
      await new NavigationHelper().DirectlyTo(PagesResources.Estimates);
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.MetricScale,
        CustomItemListsResources.CustomItemDescription1,
        xArray,
        yArray,
        BranchWiringResources.ItemLibrary,
        CompanySettingsResources.UnitedKingdomCompanyMechanical
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnSizeText(2)).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('1.72');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(4)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('0.95');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('1.433');
    });

    it('should create custom item in graphical takeoff for UK Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.AddCustomItemInFolderAndCustomItemAtRoot(
        CompanySettingsResources.UnitedKingdomCompanyElectrical
      );
      await new NavigationHelper().DirectlyTo(PagesResources.Estimates);
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.MetricScale,
        CustomItemListsResources.CustomItemDescription1,
        xArray,
        yArray,
        BranchWiringResources.ItemLibrary,
        CompanySettingsResources.UnitedKingdomCompanyElectrical
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnSizeText(2)).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('1.72');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(4)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('0.95');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('1.433');
    });
  });

  describe('Create custom item in graphical takeoff for Switzerland companies', () => {
    it('should create custom item in graphical takeoff for Switzerland Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyMechanical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.AddCustomItemInFolderAndCustomItemAtRoot(
        CompanySettingsResources.SwitzerlandCompanyMechanical
      );
      await new NavigationHelper().DirectlyTo(PagesResources.Estimates);
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.MetricScale,
        CustomItemListsResources.CustomItemDescription1,
        xArray,
        yArray,
        BranchWiringResources.ItemLibrary,
        CompanySettingsResources.SwitzerlandCompanyMechanical
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('1.72');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(4)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('0.95');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('1.433');
    });

    it('should create custom item in graphical takeoff for Switzerland Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.AddCustomItemInFolderAndCustomItemAtRoot(
        CompanySettingsResources.SwitzerlandCompanyElectrical
      );
      await new NavigationHelper().DirectlyTo(PagesResources.Estimates);
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.MetricScale,
        CustomItemListsResources.CustomItemDescription1,
        xArray,
        yArray,
        BranchWiringResources.ItemLibrary,
        CompanySettingsResources.SwitzerlandCompanyElectrical
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('1.72');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(4)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('0.95');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('1.433');
    });
  });
});
