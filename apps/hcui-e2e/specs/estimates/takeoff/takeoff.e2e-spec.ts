import { browser } from 'protractor/built';
import { Estimate } from '../../../common/data-setup/estimates/estimate';
import { ScreenshotHandler } from '../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { NewGraphicalTakeoffHelper } from '../../../common/helpers/estimates/takeoff/graphical-takeoff/new-graphical-takeoff.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as CoordinatesResources from '../../../common/resources/estimates/estimate-setup/drawings/coordinates.resources.json';
import * as DrawingsResources from '../../../common/resources/estimates/estimate-setup/drawings/drawings.resources.json';
import * as BranchWiringResources from '../../../common/resources/estimates/estimate-setup/systems/branch-wiring.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import { AuditTrailPage } from '../../../page-models/estimates/takeoff/audit-trail.page';

describe('Graphical Takeoff', () => {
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

  afterAll(async () => {
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Mechanical Graphical Takeoff', () => {
    it('should create length based graphical takeoff for 1/4 inch to 1 foot scale that has a count of 4', async () => {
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

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('1810173');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('PA 1810173 Plastic Box FB');
      expect(await _auditTrailPage.ReturnSizeText(2)).toBe('SizeAfter');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnLaborHrsText(5)).toBe('0.000');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('1');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.000');
    });
  });

  describe('Electrical Graphical Takeoff', () => {
    it('should create a count based electrical graphical takeoff for 1/8 inch to 1 foot scale that has a count of 4.0', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USElec);
      await _itemManagerHelper.Cleanup();

      await _newGraphicalTakeoffHelper.AddAnyNewGraphicalTakeoffWithSearch(
        _estimate,
        DrawingsResources.WCO,
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.SteelSquareBox,
        xArray,
        yArray,
        BranchWiringResources.TradeService,
        null
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _auditTrailPage.ReturnCatalogNumberText(0)).toBe('52171-1');
      expect(await _auditTrailPage.ReturnItemDescriptionText(0)).toBe('4" Square Box 1" KO');
      expect(await _auditTrailPage.ReturnSizeText(2)).toBe('2-1/8" D');
      expect(await _auditTrailPage.ReturnQuantityText(0)).toBe('4.00');
      expect(await _auditTrailPage.ReturnPriceText(0)).toBe('1,442.97');
      expect(await _auditTrailPage.ReturnDiscountMultiplierText(0)).toBe('1.000');
      expect(await _auditTrailPage.ReturnNetPriceText(0)).toBe('1,442.97');
      expect(await _auditTrailPage.ReturnLaborHrsText(5)).toBe('23.000');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('100');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('57.72');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('0.920');
    });

    it('should create a length based electrical graphical takeoff for 1/8 inch to 1 foot scale that has a length of 54.18', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USElec);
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
      expect(await _auditTrailPage.ReturnLaborHrsText(5)).toBe('15.800');
      expect(await _auditTrailPage.ReturnPriceLaborUnitText(0)).toBe('100');
      expect(await _auditTrailPage.ReturnTotalPriceText(0)).toBe('0.00');
      expect(await _auditTrailPage.ReturnTotalLaborHrsText(0)).toBe('8.560');
    });
  });
});
