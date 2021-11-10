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
import * as GraphicalTakeoffResources from '../../../../common/resources/estimates/estimate-takeoff/graphical-takeoff.resources.json';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { AuditTrailPage } from '../../../../page-models/estimates/takeoff/audit-trail.page';

describe('New graphical takeoff for count based takeoff', () => {
  const _auditTrailPage = new AuditTrailPage();
  const _customerHelper = new CustomerHelper();
  const _estimate = new Estimate();
  const _itemManagerHelper = new ItemManagerHelper();
  const _newGraphicalTakeoffHelper = new NewGraphicalTakeoffHelper();
  const _navigationHelper = new NavigationHelper();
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

  describe('New graphical takeoff to draw count based items for United States companies', () => {
    it('should create new graphical takeoff to draw count based items for United States Mechanical copmany using commit button', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        'PA 1810173 Plastic Box FB',
        xArray,
        yArray,
        BranchWiringResources.TradeService,
        null
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnSourceText(0)).toBe('Trade Service');
      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('1810173');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('PA 1810173 Plastic Box FB');
      expect(await _auditTrailPage.ReturnSizeText(0)).toBe('SizeAfter');
      expect(await _auditTrailPage.ReturnWorkBreakdownText(0)).toBe('');
      expect(await _auditTrailPage.ReturnDrawingText(0)).toBe('WCO');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('0.000');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('1');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.000');
    });

    it('should create new graphical takeoff to draw count based items for United States Mechanical copmany using right click commit', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        'PA 1810173 Plastic Box FB',
        xArray,
        yArray,
        BranchWiringResources.TradeService,
        null,
        GraphicalTakeoffResources.isRightClickMenuCommitTrue
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnSourceText(0)).toBe('Trade Service');
      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('1810173');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('PA 1810173 Plastic Box FB');
      expect(await _auditTrailPage.ReturnSizeText(0)).toBe('SizeAfter');
      expect(await _auditTrailPage.ReturnWorkBreakdownText(0)).toBe('');
      expect(await _auditTrailPage.ReturnDrawingText(0)).toBe('WCO');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('0.000');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('1');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.000');
    });

    it('should create new graphical takeoff to draw count based items for United States Electrical copmany using commit button', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USElec);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.Part2IH7S21,
        xArray,
        yArray,
        BranchWiringResources.TradeService,
        null
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnSourceText(0)).toBe('Trade Service');
      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('2IH7S2-1');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(
        'Device Box 2-Gang 7-Hub 2@Top+2@Bottom+Back+2@Sides - Diecast Aluminum Gray'
      );
      expect(await _auditTrailPage.ReturnSizeText(0)).toBe('2" D x 1/2"');
      expect(await _auditTrailPage.ReturnWorkBreakdownText(0)).toBe('');
      expect(await _auditTrailPage.ReturnDrawingText(0)).toBe('WCO');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('3,039.20');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('3,039.20');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('60.000');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('100');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('121.57');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('2.400');
    });

    it('should create new graphical takeoff to draw count based items for United States Electrical copmany using right click commit', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USElec);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.Part2IH7S21,
        xArray,
        yArray,
        BranchWiringResources.TradeService,
        null,
        GraphicalTakeoffResources.isRightClickMenuCommitTrue
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnSourceText(0)).toBe('Trade Service');
      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('2IH7S2-1');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(
        'Device Box 2-Gang 7-Hub 2@Top+2@Bottom+Back+2@Sides - Diecast Aluminum Gray'
      );
      expect(await _auditTrailPage.ReturnSizeText(0)).toBe('2" D x 1/2"');
      expect(await _auditTrailPage.ReturnWorkBreakdownText(0)).toBe('');
      expect(await _auditTrailPage.ReturnDrawingText(0)).toBe('WCO');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('3,039.20');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('3,039.20');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('60.000');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('100');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('121.57');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('2.400');
    });
  });

  describe('New graphical takeoff to draw count based items for Canada companies', () => {
    it('should create new graphical takeoff to draw count based items for Canada Mechanical copmany using commit button', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAMech);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        'PA 1810173 Plastic Box FB',
        xArray,
        yArray,
        BranchWiringResources.TradeService,
        null
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnSourceText(0)).toBe('Trade Service');
      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('1810173');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('PA 1810173 Plastic Box FB');
      expect(await _auditTrailPage.ReturnSizeText(0)).toBe('SizeAfter');
      expect(await _auditTrailPage.ReturnWorkBreakdownText(0)).toBe('');
      expect(await _auditTrailPage.ReturnDrawingText(0)).toBe('WCO');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('0.000');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('1');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.000');
    });

    it('should create new graphical takeoff to draw count based items for Canada Mechanical copmany using right click commit', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAMech);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        'PA 1810173 Plastic Box FB',
        xArray,
        yArray,
        BranchWiringResources.TradeService,
        null,
        GraphicalTakeoffResources.isRightClickMenuCommitTrue
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnSourceText(0)).toBe('Trade Service');
      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('1810173');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('PA 1810173 Plastic Box FB');
      expect(await _auditTrailPage.ReturnSizeText(0)).toBe('SizeAfter');
      expect(await _auditTrailPage.ReturnWorkBreakdownText(0)).toBe('');
      expect(await _auditTrailPage.ReturnDrawingText(0)).toBe('WCO');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('0.000');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('1');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.000');
    });

    it('should create new graphical takeoff to draw count based items for Canada Electrical copmany using commit button', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAElec);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.Part2IH7S21,
        xArray,
        yArray,
        BranchWiringResources.TradeService,
        null
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnSourceText(0)).toBe('Trade Service');
      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('2IH7S2-1');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(
        'Device Box 2-Gang 7-Hub 2@Top+2@Bottom+Back+2@Sides - Diecast Aluminum Gray'
      );
      expect(await _auditTrailPage.ReturnSizeText(0)).toBe('2" D x 1/2"');
      expect(await _auditTrailPage.ReturnWorkBreakdownText(0)).toBe('');
      expect(await _auditTrailPage.ReturnDrawingText(0)).toBe('WCO');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('3,039.20');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('3,039.20');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('60.000');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('100');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('121.57');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('2.400');
    });

    it('should create new graphical takeoff to draw count based items for Canada Electrical copmany using right click commit', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAElec);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.Part2IH7S21,
        xArray,
        yArray,
        BranchWiringResources.TradeService,
        null,
        GraphicalTakeoffResources.isRightClickMenuCommitTrue
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnSourceText(0)).toBe('Trade Service');
      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('2IH7S2-1');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe(
        'Device Box 2-Gang 7-Hub 2@Top+2@Bottom+Back+2@Sides - Diecast Aluminum Gray'
      );
      expect(await _auditTrailPage.ReturnSizeText(0)).toBe('2" D x 1/2"');
      expect(await _auditTrailPage.ReturnWorkBreakdownText(0)).toBe('');
      expect(await _auditTrailPage.ReturnDrawingText(0)).toBe('WCO');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('3,039.20');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('3,039.20');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('60.000');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('100');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('121.57');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('2.400');
    });
  });

  describe('New graphical takeoff to draw count based items for United Kingdom companies', () => {
    it('should create new graphical takeoff to draw count based items for United Kingdom Mechanical company using commit button ', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKMech);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        GraphicalTakeoffResources.OneInTenScale,
        GraphicalTakeoffResources.UKCountBasedSearchItem,
        xArray,
        yArray,
        GraphicalTakeoffResources.Luckins,
        CompanySettingsResources.UKMech
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnSourceText(0)).toBe('Luckins');
      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('PB1010');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Polypipe PB1010 90Deg 10mm Elbow&Sleeve');
      expect(await _auditTrailPage.ReturnSizeText(0)).toBe('10mm');
      expect(await _auditTrailPage.ReturnWorkBreakdownText(0)).toBe('');
      expect(await _auditTrailPage.ReturnDrawingText(0)).toBe('WCO');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('6.23');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('6.23');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('0.170');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('1');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('24.92');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.680');
    });

    it('should create new graphical takeoff to draw count based items for United Kingdom Mechanical company using right click commit', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKMech);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        GraphicalTakeoffResources.OneInTenScale,
        GraphicalTakeoffResources.UKCountBasedSearchItem,
        xArray,
        yArray,
        GraphicalTakeoffResources.Luckins,
        CompanySettingsResources.UKMech,
        GraphicalTakeoffResources.isRightClickMenuCommitTrue
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnSourceText(0)).toBe('Luckins');
      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('PB1010');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Polypipe PB1010 90Deg 10mm Elbow&Sleeve');
      expect(await _auditTrailPage.ReturnSizeText(0)).toBe('10mm');
      expect(await _auditTrailPage.ReturnWorkBreakdownText(0)).toBe('');
      expect(await _auditTrailPage.ReturnDrawingText(0)).toBe('WCO');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('6.23');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('6.23');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('0.170');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('1');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('24.92');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.680');
    });

    it('should create new graphical takeoff to draw count based items for United Kingdom Electrical copmany using commit button', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKElec);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        GraphicalTakeoffResources.OneInTenScale,
        GraphicalTakeoffResources.UKCountBasedSearchItem,
        xArray,
        yArray,
        GraphicalTakeoffResources.Luckins,
        CompanySettingsResources.UKElec
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnSourceText(0)).toBe('Luckins');
      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('PB1010');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Polypipe PB1010 90Deg 10mm Elbow&Sleeve');
      expect(await _auditTrailPage.ReturnSizeText(0)).toBe('10mm');
      expect(await _auditTrailPage.ReturnWorkBreakdownText(0)).toBe('');
      expect(await _auditTrailPage.ReturnDrawingText(0)).toBe('WCO');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('6.23');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('6.23');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('0.170');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('1');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('24.92');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.680');
    });

    it('should create new graphical takeoff to draw count based items for United Kingdom Electrical copmany using right click commit', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKElec);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        GraphicalTakeoffResources.OneInTenScale,
        GraphicalTakeoffResources.UKCountBasedSearchItem,
        xArray,
        yArray,
        GraphicalTakeoffResources.Luckins,
        CompanySettingsResources.UKElec,
        GraphicalTakeoffResources.isRightClickMenuCommitTrue
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnSourceText(0)).toBe('Luckins');
      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('PB1010');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Polypipe PB1010 90Deg 10mm Elbow&Sleeve');
      expect(await _auditTrailPage.ReturnSizeText(0)).toBe('10mm');
      expect(await _auditTrailPage.ReturnWorkBreakdownText(0)).toBe('');
      expect(await _auditTrailPage.ReturnDrawingText(0)).toBe('WCO');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('6.23');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('6.23');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('0.170');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('1');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('24.92');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.680');
    });
  });

  describe('New graphical takeoff to draw count based items for Switzerland companies', () => {
    it('should create new graphical takeoff to draw count based items for Switzerland Mechanical company using commit button', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHMech);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        GraphicalTakeoffResources.OneInTenScale,
        GraphicalTakeoffResources.CHSearchItem,
        xArray,
        yArray,
        GraphicalTakeoffResources.IGH,
        CompanySettingsResources.CHMech
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnSourceText(0)).toBe('IGH');
      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('10138977');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Pfeifenkopfschlüssel mit Bohrung 9 mm');
      expect(await _auditTrailPage.ReturnWorkBreakdownText(0)).toBe('');
      expect(await _auditTrailPage.ReturnDrawingText(0)).toBe('WCO');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('8.10');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('8.10');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('0.000');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('1');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('32.40');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.000');
    });

    it('should create new graphical takeoff to draw count based items for Switzerland Mechanical company using right click commit', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHMech);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        GraphicalTakeoffResources.OneInTenScale,
        GraphicalTakeoffResources.CHSearchItem,
        xArray,
        yArray,
        GraphicalTakeoffResources.IGH,
        CompanySettingsResources.CHMech,
        GraphicalTakeoffResources.isRightClickMenuCommitTrue
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnSourceText(0)).toBe('IGH');
      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('10138977');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Pfeifenkopfschlüssel mit Bohrung 9 mm');
      expect(await _auditTrailPage.ReturnWorkBreakdownText(0)).toBe('');
      expect(await _auditTrailPage.ReturnDrawingText(0)).toBe('WCO');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('8.10');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('8.10');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('0.000');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('1');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('32.40');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.000');
    });

    it('should create new graphical takeoff to draw count based items for Switzerland Electrical copmany using commit button', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHElec);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        GraphicalTakeoffResources.OneInTenScale,
        GraphicalTakeoffResources.CHSearchItem,
        xArray,
        yArray,
        GraphicalTakeoffResources.IGH,
        CompanySettingsResources.CHElec
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnSourceText(0)).toBe('IGH');
      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('10138977');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Pfeifenkopfschlüssel mit Bohrung 9 mm');
      expect(await _auditTrailPage.ReturnWorkBreakdownText(0)).toBe('');
      expect(await _auditTrailPage.ReturnDrawingText(0)).toBe('WCO');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('8.10');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('8.10');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('0.000');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('1');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('32.40');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.000');
    });

    it('should create new graphical takeoff to draw count based items for Switzerland Electrical copmany using right click commit', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHElec);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        GraphicalTakeoffResources.OneInTenScale,
        GraphicalTakeoffResources.CHSearchItem,
        xArray,
        yArray,
        GraphicalTakeoffResources.IGH,
        CompanySettingsResources.CHElec,
        GraphicalTakeoffResources.isRightClickMenuCommitTrue
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnSourceText(0)).toBe('IGH');
      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('10138977');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Pfeifenkopfschlüssel mit Bohrung 9 mm');
      expect(await _auditTrailPage.ReturnWorkBreakdownText(0)).toBe('');
      expect(await _auditTrailPage.ReturnDrawingText(0)).toBe('WCO');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('8.10');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('8.10');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('0.000');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('1');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('32.40');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.000');
    });
  });
});
