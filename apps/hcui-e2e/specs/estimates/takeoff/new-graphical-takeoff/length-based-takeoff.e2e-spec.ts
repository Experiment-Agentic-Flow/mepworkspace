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
import { HeaderPage } from '../../../../page-models/common/header.page';
import { AuditTrailPage } from '../../../../page-models/estimates/takeoff/audit-trail.page';

describe('New graphical takeoff length based takeoff', () => {
  const _auditTrailPage = new AuditTrailPage();
  const _customerHelper = new CustomerHelper();
  const _estimate = new Estimate();
  const _headerPage = new HeaderPage();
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

  describe('New graphical takeoff to draw length based items for United States companies', () => {
    // NA Mechanical will still use the old takeoff page
    // xit('should create new graphical takeoff to draw length based items for United States Mechanical company', async () => {
    // });

    it('should create new graphical takeoff to draw length based items for United States Electrical copmany using commit button', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.LTA20050,
        xArray,
        yArray,
        BranchWiringResources.TradeService,
        null
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('LTA200-50');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Conduit - LFMC Aluminum Gray');
      expect(await _auditTrailPage.ReturnSizeText(2)).toBe('2"');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('54.18');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('15.800');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('100');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('8.560');
    });

    it('should create new graphical takeoff to draw length based items for United States Electrical copmany using right click commit', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.LTA20050,
        xArray,
        yArray,
        BranchWiringResources.TradeService,
        null,
        GraphicalTakeoffResources.isRightClickMenuCommitTrue
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('LTA200-50');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Conduit - LFMC Aluminum Gray');
      expect(await _auditTrailPage.ReturnSizeText(2)).toBe('2"');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('54.18');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('15.800');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('100');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('8.560');
    });
  });

  describe('New graphical takeoff to draw length based items for Canada companies', () => {
    // NA Mechanical will still use the old takeoff page
    // xit('should create new graphical takeoff to draw length based items for Canada Mechanical company', async () => {
    // });

    it('should create new graphical takeoff to draw length based items for Canada Electrical copmany using commit button', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.LTA20050,
        xArray,
        yArray,
        BranchWiringResources.TradeService,
        null
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('LTA200-50');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Conduit - LFMC Aluminum Gray');
      expect(await _auditTrailPage.ReturnSizeText(2)).toBe('2"');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('54.18');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('15.800');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('100');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('8.560');
    });

    it('should create new graphical takeoff to draw length based items for Canada Electrical copmany using right click commit', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.LTA20050,
        xArray,
        yArray,
        BranchWiringResources.TradeService,
        null,
        GraphicalTakeoffResources.isRightClickMenuCommitTrue
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('LTA200-50');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Conduit - LFMC Aluminum Gray');
      expect(await _auditTrailPage.ReturnSizeText(2)).toBe('2"');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('54.18');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('15.800');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('100');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('8.560');
    });
  });

  describe('New graphical takeoff to draw length based items for United Kingdom companies', () => {
    it('should create new graphical takeoff to draw length based items for United Kingdom Mechanical company using commit button', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyMechanical);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        GraphicalTakeoffResources.OneInTenScale,
        GraphicalTakeoffResources.UKLengthBasedSearchItem,
        xArray,
        yArray,
        GraphicalTakeoffResources.Luckins,
        CompanySettingsResources.UnitedKingdomCompanyMechanical
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('EPB2615');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Marley EPB2615 15mmx6m Pipe Barrier');
      expect(await _auditTrailPage.ReturnSizeText(2)).toBe('15mmx6m');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('1.72');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('18.09');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('18.09');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('1.260');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('6');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('5.19');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.361');
    });

    it('should create new graphical takeoff to draw length based items for United Kingdom Mechanical company using right click commit', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyMechanical);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        GraphicalTakeoffResources.OneInTenScale,
        GraphicalTakeoffResources.UKLengthBasedSearchItem,
        xArray,
        yArray,
        GraphicalTakeoffResources.Luckins,
        CompanySettingsResources.UnitedKingdomCompanyMechanical,
        GraphicalTakeoffResources.isRightClickMenuCommitTrue
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('EPB2615');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Marley EPB2615 15mmx6m Pipe Barrier');
      expect(await _auditTrailPage.ReturnSizeText(2)).toBe('15mmx6m');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('1.72');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('18.09');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('18.09');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('1.260');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('6');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('5.19');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.361');
    });

    it('should create new graphical takeoff to draw length based items for United Kingdom Electrical copmany using commit button', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        GraphicalTakeoffResources.OneInTenScale,
        GraphicalTakeoffResources.UKLengthBasedSearchItem,
        xArray,
        yArray,
        GraphicalTakeoffResources.Luckins,
        CompanySettingsResources.UnitedKingdomCompanyElectrical
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('EPB2615');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Marley EPB2615 15mmx6m Pipe Barrier');
      expect(await _auditTrailPage.ReturnSizeText(2)).toBe('15mmx6m');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('1.72');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('18.09');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('18.09');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('1.260');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('6');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('5.19');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.361');
    });

    it('should create new graphical takeoff to draw length based items for United Kingdom Electrical copmany using right click commit', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        GraphicalTakeoffResources.OneInTenScale,
        GraphicalTakeoffResources.UKLengthBasedSearchItem,
        xArray,
        yArray,
        GraphicalTakeoffResources.Luckins,
        CompanySettingsResources.UnitedKingdomCompanyElectrical,
        GraphicalTakeoffResources.isRightClickMenuCommitTrue
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('EPB2615');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Marley EPB2615 15mmx6m Pipe Barrier');
      expect(await _auditTrailPage.ReturnSizeText(2)).toBe('15mmx6m');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('1.72');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('18.09');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('18.09');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('1.260');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('6');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('5.19');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.361');
    });
  });

  fdescribe('New graphical takeoff to draw length based items for Switzerland companies', () => {
    it('should create new graphical takeoff to draw length based items for Switzerland Mechanical company using commit button', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyMechanical);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        GraphicalTakeoffResources.OneInTenScale, 
        GraphicalTakeoffResources.CHSearchItem, 
        xArray,
        yArray,
        GraphicalTakeoffResources.IGH, 
        CompanySettingsResources.SwitzerlandCompanyMechanical,
        GraphicalTakeoffResources.isRightClickMenuCommitFalse,
        GraphicalTakeoffResources.MeasureTypeLengthBased 
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('10138977');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Pfeifenkopfschlüssel mit Bohrung 9 mm');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('1.72');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('8.10');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('8.10');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('0.000');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('1');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('13.93');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.000');
    });

    it('should create new graphical takeoff to draw length based items for Switzerland Mechanical company using right click commit', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyMechanical);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        GraphicalTakeoffResources.OneInTenScale,
        GraphicalTakeoffResources.CHSearchItem,
        xArray,
        yArray,
        GraphicalTakeoffResources.IGH,
        CompanySettingsResources.SwitzerlandCompanyMechanical,
        GraphicalTakeoffResources.isRightClickMenuCommitTrue,
        GraphicalTakeoffResources.MeasureTypeLengthBased
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('10138977');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Pfeifenkopfschlüssel mit Bohrung 9 mm');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('1.72');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('8.10');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('8.10');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('0.000');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('1');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('13.93');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.000');
    });

    it('should create new graphical takeoff to draw length based items for Switzerland Electrical copmany using commit button', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        GraphicalTakeoffResources.OneInTenScale,
        GraphicalTakeoffResources.CHSearchItem,
        xArray,
        yArray,
        GraphicalTakeoffResources.IGH,
        CompanySettingsResources.SwitzerlandCompanyMechanical,
        GraphicalTakeoffResources.isRightClickMenuCommitFalse,
        GraphicalTakeoffResources.MeasureTypeLengthBased
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('10138977');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Pfeifenkopfschlüssel mit Bohrung 9 mm');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('1.72');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('8.10');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('8.10');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('0.000');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('1');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('13.93');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.000');
    });

    it('should create new graphical takeoff to draw length based items for Switzerland Electrical copmany using right click commit', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        GraphicalTakeoffResources.OneInTenScale,
        GraphicalTakeoffResources.CHSearchItem,
        xArray,
        yArray,
        GraphicalTakeoffResources.IGH,
        CompanySettingsResources.SwitzerlandCompanyMechanical,
        GraphicalTakeoffResources.isRightClickMenuCommitTrue,
        GraphicalTakeoffResources.MeasureTypeLengthBased
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('10138977');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('Pfeifenkopfschlüssel mit Bohrung 9 mm');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('1.72');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('8.10');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('8.10');
      expect(await _auditTrailPage.ReturnLaborHrsText(0)).toBe('0.000');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('1');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('13.93');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.000');
    });
  });
});
