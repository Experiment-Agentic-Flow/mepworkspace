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
import * as BranchWiringResources from '../../../../common/resources/estimates/estimate-setup/systems/branch-wiring.resources.json';
import * as ItemManagerResources from '../../../../common/resources/item-manager/item-manager.resources.json';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../../page-models/common/header.page';
import { AuditTrailPage } from '../../../../page-models/estimates/takeoff/audit-trail.page';
import { CustomItemPage } from '../../../../page-models/item-manager/item-library/custom-item.page';
import * as CustomItemListsResources from '../../../../common/resources/estimates/estimate-setup/item-lists/custom-item-lists.resources.json';

describe('Create custom item in full screen takeoff', () => {
  const _auditTrailPage = new AuditTrailPage();
  const _customItemPage = new CustomItemPage();
  const _customerHelper = new CustomerHelper();
  const _estimate = new Estimate();
  const _headerPage = new HeaderPage();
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

  const customItemsArray = [
    CustomItemListsResources.CustomItemDescription1,
    CustomItemListsResources.CustomItemCatalogNumberInitial,    
    CustomItemListsResources.SizeOne,
    CustomItemListsResources.SizeTwo,
    CustomItemListsResources.SizeThree,
    CustomItemListsResources.CustomItemMItemTypeInitial,
    CustomItemListsResources.CustomItemManufacturerInitial,
    CustomItemListsResources.Price,
    CustomItemListsResources.PriceLaborUnit,
    CustomItemListsResources.Labor
  ]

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
    // This is intentionally excluded so I have a placeholder for when NA Mechanical is in the new graphical space
    xit('should create custom item in full screen takeoff for US Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await _itemManagerHelper.CreateDuplicateFolder(ItemManagerResources.Folder);
      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetDuplicateFolderText()).toBe(ItemManagerResources.DuplicateFolderError);
    });

    it('should create custom item in full screen takeoff for US Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.CreateCustomItemInTakeoff(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        xArray,
        yArray,
        CompanySettingsResources.UnitedStatesCompanyElectrical,
        customItemsArray
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(CustomItemListsResources.CustomItemCatalogNumberInitial);
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnSizeText(2)).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe(CustomItemListsResources.ReturnedQuantity);
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe(CustomItemListsResources.ReturnedTotalPrice);
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe(CustomItemListsResources.ReturnedTotalLaborHrs);
    });
  });

  describe('Create custom item in full screen takeoff for Canada companies', () => {
    // This is intentionally excluded so I have a placeholder for when NA Mechanical is in the new graphical space
    xit('should create custom item in full screen takeoff for Canada Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyMechanical);
      await _itemManagerHelper.CreateDuplicateFolder(ItemManagerResources.Folder);
      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetDuplicateFolderText()).toBe(ItemManagerResources.DuplicateFolderError);
    });

    it('should create custom item in full screen takeoff for Canada Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.CreateCustomItemInTakeoff(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        xArray,
        yArray,
        CompanySettingsResources.UnitedStatesCompanyElectrical,
        customItemsArray
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });
      
      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(CustomItemListsResources.CustomItemCatalogNumberInitial);
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnSizeText(2)).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe(CustomItemListsResources.ReturnedQuantity);
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe(CustomItemListsResources.ReturnedTotalPrice);
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe(CustomItemListsResources.ReturnedTotalLaborHrs);
    });
  });

  describe('Create custom item in full screen takeoff for United Kingdom companies', () => {
    it('should create custom item in full screen takeoff for UK Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyMechanical);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.CreateCustomItemInTakeoff(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        xArray,
        yArray,
        CompanySettingsResources.UnitedKingdomCompanyMechanical,
        customItemsArray
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });      
      
      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(CustomItemListsResources.CustomItemCatalogNumberInitial);
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnSizeText(2)).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe(CustomItemListsResources.ReturnedQuantityMetric);
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe(CustomItemListsResources.ReturnedTotalPriceMetric);
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe(CustomItemListsResources.ReturnedTotalLaborHrsMetric);
    });

    it('should create custom item in full screen takeoff for UK Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.CreateCustomItemInTakeoff(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        xArray,
        yArray,
        CompanySettingsResources.UnitedKingdomCompanyElectrical,
        customItemsArray
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(CustomItemListsResources.CustomItemCatalogNumberInitial);
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnSizeText(2)).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe(CustomItemListsResources.ReturnedQuantityMetric);
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe(CustomItemListsResources.ReturnedTotalPriceMetric);
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe(CustomItemListsResources.ReturnedTotalLaborHrsMetric);
    });
  });

  describe('Create custom item in full screen takeoff for Switzerland companies', () => {
    it('should create custom item in full screen takeoff for Switzerland Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyMechanical);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.CreateCustomItemInTakeoff(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        xArray,
        yArray,
        CompanySettingsResources.SwitzerlandCompanyMechanical,
        customItemsArray
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(CustomItemListsResources.CustomItemCatalogNumberInitial);
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe(CustomItemListsResources.ReturnedQuantityMetric);
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe(CustomItemListsResources.ReturnedTotalPriceMetric);
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe(CustomItemListsResources.ReturnedTotalLaborHrsMetric);
    });

    it('should create custom item in full screen takeoff for Switzerland Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.CreateCustomItemInTakeoff(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        xArray,
        yArray,
        CompanySettingsResources.SwitzerlandCompanyElectrical,
        customItemsArray
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(CustomItemListsResources.CustomItemCatalogNumberInitial);
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe(CustomItemListsResources.ReturnedQuantityMetric);
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe(CustomItemListsResources.ReturnedTotalPriceMetric);
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe(CustomItemListsResources.ReturnedTotalLaborHrsMetric);
    });
  });
});
