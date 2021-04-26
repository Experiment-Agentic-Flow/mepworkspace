import { browser } from 'protractor/built';
import { Estimate } from '../../../../common/data-setup/estimates/estimate';
import { ScreenshotHandler } from '../../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../../common/helpers/common/navigation.helper';
import { NewFullScreenTakeoffHelper } from '../../../../common/helpers/estimates/takeoff/full-screen-takeoff/new-full-screen-takeoff.helper';
import { ItemManagerHelper } from '../../../../common/helpers/item-manager/item-manager.helper';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import * as CustomItemListsResources from '../../../../common/resources/estimates/estimate-setup/item-lists/custom-item-lists.resources.json';
import * as BranchWiringResources from '../../../../common/resources/estimates/estimate-setup/systems/branch-wiring.resources.json';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../../page-models/common/header.page';
import { LaborPage } from '../../../../page-models/estimates/closeout/labor/labor.page';
import { AuditTrailPage } from '../../../../page-models/estimates/takeoff/audit-trail.page';

describe('Custom item in full screen takeoff', () => {
  const _auditTrailPage = new AuditTrailPage();
  const _customerHelper = new CustomerHelper();
  const _estimate = new Estimate();
  const _headerPage = new HeaderPage();
  const _itemManagerHelper = new ItemManagerHelper();
  const _navigationHelper = new NavigationHelper();
  const _newFullScreenTakeoffHelper = new NewFullScreenTakeoffHelper();
  const _screenshotHandler = new ScreenshotHandler();

  beforeAll(async () => {
    if (!(await _headerPage.IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
    }
  });

  afterEach(async () => {
    await _itemManagerHelper.Cleanup();
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Create custom item in full screen takeoff for United States companies', () => {
    it('should create custom item in full screen takeoff for US Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.FullScreenTakeoffWithCustomItems(
        CompanySettingsResources.UnitedStatesCompanyMechanical,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.USMF_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(
        CustomItemListsResources.USMF_TotalLaborCost
      );
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(
        CustomItemListsResources.USMF_TotalLaborHours
      );
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.USMF_ProjectTotal);
    });

    it('should create custom item in full screen takeoff for US Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.AddCustomItemInFolderAndCustomItemAtRoot(
        CompanySettingsResources.UnitedStatesCompanyElectrical
      );
      await new NavigationHelper().DirectlyTo(PagesResources.Estimates);

      await _newFullScreenTakeoffHelper.AddAnyNewFullScreenTakeoffWithSearch(
        _estimate,
        CustomItemListsResources.CustomItemDescription1,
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
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
    });
  });

  describe('Create custom item in full screen takeoff for Canada companies', () => {
    it('should create custom item in full screen takeoff for Canada Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyMechanical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.FullScreenTakeoffWithCustomItems(
        CompanySettingsResources.CanadaCompanyMechanical,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.CAMF_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(
        CustomItemListsResources.CAMF_TotalLaborCost
      );
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(
        CustomItemListsResources.CAMF_TotalLaborHours
      );
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.CAMF_ProjectTotal);
    });

    it('should create custom item in full screen takeoff for Canada Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.AddCustomItemInFolderAndCustomItemAtRoot(
        CompanySettingsResources.CanadaCompanyElectrical
      );
      await new NavigationHelper().DirectlyTo(PagesResources.Estimates);

      await _newFullScreenTakeoffHelper.AddAnyNewFullScreenTakeoffWithSearch(
        _estimate,
        CustomItemListsResources.CustomItemDescription1,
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
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
    });
  });

  describe('Create custom item in full screen takeoff for United Kingdom companies', () => {
    it('should create custom item in full screen takeoff for UK Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyMechanical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.AddCustomItemInFolderAndCustomItemAtRoot(
        CompanySettingsResources.UnitedKingdomCompanyMechanical
      );
      await new NavigationHelper().DirectlyTo(PagesResources.Estimates);
      await _newFullScreenTakeoffHelper.AddAnyNewFullScreenTakeoffWithSearch(
        _estimate,
        CustomItemListsResources.CustomItemDescription1,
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
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
    });

    it('should create custom item in full screen takeoff for UK Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.AddCustomItemInFolderAndCustomItemAtRoot(
        CompanySettingsResources.UnitedKingdomCompanyElectrical
      );
      await new NavigationHelper().DirectlyTo(PagesResources.Estimates);
      await _newFullScreenTakeoffHelper.AddAnyNewFullScreenTakeoffWithSearch(
        _estimate,
        CustomItemListsResources.CustomItemDescription1,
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
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
    });
  });

  describe('Create custom item in full screen takeoff for Switzerland companies', () => {
    it('should create custom item in full screen takeoff for Switzerland Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyMechanical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.AddCustomItemInFolderAndCustomItemAtRoot(
        CompanySettingsResources.SwitzerlandCompanyMechanical
      );
      await new NavigationHelper().DirectlyTo(PagesResources.Estimates);
      await _newFullScreenTakeoffHelper.AddAnyNewFullScreenTakeoffWithSearch(
        _estimate,
        CustomItemListsResources.CustomItemDescription1,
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
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
    });

    it('should create custom item in full screen takeoff for Switzerland Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.AddCustomItemInFolderAndCustomItemAtRoot(
        CompanySettingsResources.SwitzerlandCompanyElectrical
      );
      await new NavigationHelper().DirectlyTo(PagesResources.Estimates);
      await _newFullScreenTakeoffHelper.AddAnyNewFullScreenTakeoffWithSearch(
        _estimate,
        CustomItemListsResources.CustomItemDescription1,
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
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
    });
  });
});
