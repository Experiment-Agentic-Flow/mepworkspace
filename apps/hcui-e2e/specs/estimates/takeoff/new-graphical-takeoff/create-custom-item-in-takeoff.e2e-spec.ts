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
import { AuditTrailPage } from '../../../../page-models/estimates/takeoff/audit-trail.page';

describe('Create custom item in graphical screen takeoff', () => {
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
    CustomItemListsResources.Labor,
  ];

  beforeAll(async () => {
    if (!(await _customerHelper.AreYouOnTheCustomersPage())) {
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
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Create custom item in graphical screen takeoff for United States companies', () => {
    it('should create custom item in graphical screen takeoff for US Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.CreateCustomItemInTakeoff(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        xArray,
        yArray,
        CompanySettingsResources.USMech,
        customItemsArray
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnSizeText(0)).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe(CustomItemListsResources.ReturnedQuantity);
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe(CustomItemListsResources.ReturnedTotalPrice);
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe(CustomItemListsResources.ReturnedTotalLaborHrs);
    });

    it('should create custom item in graphical screen takeoff for US Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USElec);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.CreateCustomItemInTakeoff(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        xArray,
        yArray,
        CompanySettingsResources.USElec,
        customItemsArray
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnSizeText(0)).toBe(CustomItemListsResources.SizeDisplayed);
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

  describe('Create custom item in graphical screen takeoff for Canada companies', () => {
    it('should create custom item in graphical screen takeoff for Canada Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAMech);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.CreateCustomItemInTakeoff(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        xArray,
        yArray,
        CompanySettingsResources.CAMech,
        customItemsArray
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnSizeText(0)).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe(CustomItemListsResources.ReturnedQuantity);
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe(CustomItemListsResources.ReturnedTotalPrice);
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe(CustomItemListsResources.ReturnedTotalLaborHrs);
    });

    it('should create custom item in graphical screen takeoff for Canada Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAElec);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.CreateCustomItemInTakeoff(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        xArray,
        yArray,
        CompanySettingsResources.CAElec,
        customItemsArray
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnSizeText(0)).toBe(CustomItemListsResources.SizeDisplayed);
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

  describe('Create custom item in graphical screen takeoff for United Kingdom companies', () => {
    it('should create custom item in graphical screen takeoff for UK Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKMech);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.CreateCustomItemInTakeoff(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.MetricScale,
        xArray,
        yArray,
        CompanySettingsResources.UKMech,
        customItemsArray
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnSizeText(0)).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe(CustomItemListsResources.ReturnedQuantityMetric);
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe(CustomItemListsResources.ReturnedTotalPriceMetric);
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe(
        CustomItemListsResources.ReturnedTotalLaborHrsMetric
      );
    });

    it('should create custom item in graphical screen takeoff for UK Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKElec);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.CreateCustomItemInTakeoff(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.MetricScale,
        xArray,
        yArray,
        CompanySettingsResources.UKElec,
        customItemsArray
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnSizeText(0)).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe(CustomItemListsResources.ReturnedQuantityMetric);
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe(CustomItemListsResources.ReturnedTotalPriceMetric);
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe(
        CustomItemListsResources.ReturnedTotalLaborHrsMetric
      );
    });
  });

  describe('Create custom item in graphical screen takeoff for Switzerland companies', () => {
    it('should create custom item in graphical screen takeoff for Switzerland Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHMech);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.CreateCustomItemInTakeoff(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.MetricScale,
        xArray,
        yArray,
        CompanySettingsResources.CHMech,
        customItemsArray
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe(CustomItemListsResources.ReturnedQuantityMetric);
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe(CustomItemListsResources.ReturnedTotalPriceMetric);
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe(
        CustomItemListsResources.ReturnedTotalLaborHrsMetric
      );
    });

    it('should create custom item in graphical screen takeoff for Switzerland Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHElec);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.CreateCustomItemInTakeoff(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.MetricScale,
        xArray,
        yArray,
        CompanySettingsResources.CHElec,
        customItemsArray
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe(
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(CustomItemListsResources.CustomItemDescription1);
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe(CustomItemListsResources.ReturnedQuantityMetric);
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe(CustomItemListsResources.DiscountMultiplier);
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe(CustomItemListsResources.Price);
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe(CustomItemListsResources.Labor);
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe(CustomItemListsResources.ReturnedTotalPriceMetric);
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe(
        CustomItemListsResources.ReturnedTotalLaborHrsMetric
      );
    });
  });
});
