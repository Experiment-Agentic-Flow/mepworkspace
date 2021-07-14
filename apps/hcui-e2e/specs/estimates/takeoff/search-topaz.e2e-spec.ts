import { browser } from 'protractor/built';
import { Estimate } from '../../../common/data-setup/estimates/estimate';
import { ScreenshotHandler } from '../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { DrawingsHelper } from '../../../common/helpers/estimates/estimate-setup/drawings.helper';
import { EstimatesHelper } from '../../../common/helpers/estimates/estimates.helper';
import { NewGraphicalTakeoffHelper } from '../../../common/helpers/estimates/takeoff/graphical-takeoff/new-graphical-takeoff.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as DrawingsResources from '../../../common/resources/estimates/estimate-setup/drawings/drawings.resources.json';
import * as BranchWiringResources from '../../../common/resources/estimates/estimate-setup/systems/branch-wiring.resources.json';
import * as SearchTopaz from '../../../common/resources/estimates/takeoff/searchTopaz/search-topaz.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import { SystemsPage } from '../../../page-models/estimates/estimate-setup/systems/systems.page';
import { NewGraphicalTakeoffPage } from '../../../page-models/estimates/takeoff/new-graphical-takeoff.page';

describe('Search Topaz', () => {
  const _drawingsHelper = new DrawingsHelper();
  const _estimate = new Estimate();
  const _estimatesHelper = new EstimatesHelper();
  const _itemManagerHelper = new ItemManagerHelper();
  const _newGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
  const _navigationHelper = new NavigationHelper();
  const _newGraphicalTakeoffHelper = new NewGraphicalTakeoffHelper();
  const _screenshotHandler = new ScreenshotHandler();
  const _systemsPage = new SystemsPage();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    }
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USElec);
    await browser.sleep(3000);
  });

  afterEach(async () => {
    await _itemManagerHelper.Cleanup();
  });

  afterAll(async () => {    
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await browser.sleep(3000);
  });

  describe('Manufacturer Search for a parent and child with same name', () => {
    it('should search Topaz for ABB manufacturer and not find a parent and child with same name ABB - ABB', async () => {
      await _itemManagerHelper.Cleanup();
      await _estimatesHelper.CreateFirstEstimate(_estimate);
      await _drawingsHelper.UploadAnyDrawingFile(DrawingsResources.WCO);
      await _navigationHelper.DirectlyTo(PagesResources.NewGraphicalTakeoff);
      await _newGraphicalTakeoffHelper.SearchForManufacturers(
        BranchWiringResources.OneEighthScale,
        SearchTopaz.ABB,
        BranchWiringResources.TradeService
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _newGraphicalTakeoffPage.ReturnManufacturerReturnedValue()).not.toBe(SearchTopaz.ABB_ABB);
      expect(await _newGraphicalTakeoffPage.ReturnManufacturerReturnedValue()).toBe(SearchTopaz.ABB);
    });

    it('should search Topaz for Hubbell Incorporated manufacturer and not find a parent and child with same name Hubbell Incorporated - Hubbell Incorporated', async () => {
      await _itemManagerHelper.Cleanup();
      await _estimatesHelper.CreateFirstEstimate(_estimate);
      await _drawingsHelper.UploadAnyDrawingFile(DrawingsResources.WCO);
      await _navigationHelper.DirectlyTo(PagesResources.NewGraphicalTakeoff);
      await _newGraphicalTakeoffHelper.SearchForManufacturers(
        BranchWiringResources.OneEighthScale,
        SearchTopaz.HubbellIncorporated,
        BranchWiringResources.TradeService
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _newGraphicalTakeoffPage.ReturnManufacturerReturnedValue()).not.toBe(
        SearchTopaz.HubbellIncorporated_HubbellIncorporated
      );
      expect(await _newGraphicalTakeoffPage.ReturnManufacturerReturnedValue()).toBe(
        'Hubbell Premise Wiring'
      );
    });

    it('should search Topaz for Leviton manufacturer and not find a parent and child with same name Leviton - Leviton', async () => {
      await _itemManagerHelper.Cleanup();
      await _estimatesHelper.CreateFirstEstimate(_estimate);
      await _drawingsHelper.UploadAnyDrawingFile(DrawingsResources.WCO);
      await _navigationHelper.DirectlyTo(PagesResources.NewGraphicalTakeoff);
      await _newGraphicalTakeoffHelper.SearchForManufacturers(
        BranchWiringResources.OneEighthScale,
        SearchTopaz.Leviton,
        BranchWiringResources.TradeService
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _newGraphicalTakeoffPage.ReturnManufacturerReturnedValue()).not.toBe(SearchTopaz.Leviton_Leviton);
      expect(await _newGraphicalTakeoffPage.ReturnManufacturerReturnedValue()).toBe(SearchTopaz.Leviton);
    });

    it('should search Topaz for Trimble Generic manufacturer and not find a parent and child with same name Trimble Generic - Trimble Generic', async () => {
      await _itemManagerHelper.Cleanup();
      await _estimatesHelper.CreateFirstEstimate(_estimate);
      await _drawingsHelper.UploadAnyDrawingFile(DrawingsResources.WCO);
      await _navigationHelper.DirectlyTo(PagesResources.NewGraphicalTakeoff);
      await _newGraphicalTakeoffHelper.SearchForManufacturers(
        BranchWiringResources.OneEighthScale,
        SearchTopaz.TrimbleGeneric,
        BranchWiringResources.TradeService
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _newGraphicalTakeoffPage.ReturnManufacturerReturnedValue()).not.toBe(
        SearchTopaz.TrimbleGeneric_TrimbleGeneric
      );
      expect(await _newGraphicalTakeoffPage.ReturnManufacturerReturnedValue()).toBe(SearchTopaz.TrimbleGeneric);
    });
  });

  describe('Manufacturer Search and Filter', () => {
    it('should search Topaz for ABB manufacturer and not find name ABB - ABB in the filter list', async () => {
      await _itemManagerHelper.Cleanup();
      await _estimatesHelper.CreateFirstEstimate(_estimate);
      await _drawingsHelper.UploadAnyDrawingFile(DrawingsResources.WCO);
      await _navigationHelper.DirectlyTo(PagesResources.NewGraphicalTakeoff);
      await _newGraphicalTakeoffHelper.SearchForManufacturersAndFilter(
        BranchWiringResources.OneEighthScale,
        SearchTopaz.ABB,
        BranchWiringResources.TradeService
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _newGraphicalTakeoffPage.ReturnManufacturerFilteredNames()).not.toBe(SearchTopaz.ABB_ABB);
      expect(await _newGraphicalTakeoffPage.ReturnManufacturerFilteredNames()).toBe(SearchTopaz.ABB);
    });

    it('should search Topaz for Hubbell Incorporated manufacturer and not find name Hubbell Incorporated - Hubbell Incorporated in the filter list', async () => {
      await _itemManagerHelper.Cleanup();
      await _estimatesHelper.CreateFirstEstimate(_estimate);
      await _drawingsHelper.UploadAnyDrawingFile(DrawingsResources.WCO);
      await _navigationHelper.DirectlyTo(PagesResources.NewGraphicalTakeoff);
      await _newGraphicalTakeoffHelper.SearchForManufacturersAndFilter(
        BranchWiringResources.OneEighthScale,
        SearchTopaz.HubbellIncorporated,
        BranchWiringResources.TradeService
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _newGraphicalTakeoffPage.ReturnManufacturerFilteredNames()).not.toBe(
        SearchTopaz.HubbellIncorporated_HubbellIncorporated
      );
      expect(await _newGraphicalTakeoffPage.ReturnManufacturerFilteredNames()).toBe(
        'Hubbell Premise Wiring'
      );
    });

    it('should search Topaz for Leviton manufacturer and not find name Leviton - Leviton in the filter list', async () => {
      await _itemManagerHelper.Cleanup();
      await _estimatesHelper.CreateFirstEstimate(_estimate);
      await _drawingsHelper.UploadAnyDrawingFile(DrawingsResources.WCO);
      await _navigationHelper.DirectlyTo(PagesResources.NewGraphicalTakeoff);
      await _newGraphicalTakeoffHelper.SearchForManufacturersAndFilter(
        BranchWiringResources.OneEighthScale,
        SearchTopaz.Leviton,
        BranchWiringResources.TradeService
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _newGraphicalTakeoffPage.ReturnManufacturerFilteredNames()).not.toBe(SearchTopaz.Leviton_Leviton);
      expect(await _newGraphicalTakeoffPage.ReturnManufacturerFilteredNames()).toBe(SearchTopaz.Leviton);
    });

    it('should search Topaz for Trimble Generic manufacturer and not find name Trimble Generic - Trimble Generic in the filter list', async () => {
      await _itemManagerHelper.Cleanup();
      await _estimatesHelper.CreateFirstEstimate(_estimate);
      await _drawingsHelper.UploadAnyDrawingFile(DrawingsResources.WCO);
      await _navigationHelper.DirectlyTo(PagesResources.NewGraphicalTakeoff);
      await _newGraphicalTakeoffHelper.SearchForManufacturersAndFilter(
        BranchWiringResources.OneEighthScale,
        SearchTopaz.TrimbleGeneric,
        BranchWiringResources.TradeService
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _newGraphicalTakeoffPage.ReturnManufacturerFilteredNames()).not.toBe(
        SearchTopaz.TrimbleGeneric_TrimbleGeneric
      );
      expect(await _newGraphicalTakeoffPage.ReturnManufacturerFilteredNames()).toBe(SearchTopaz.ThreeM);
    });
  });
});
