import { browser } from 'protractor/built';
import { Estimate } from '../../../common/data-setup/estimates/estimate';
import { ScreenshotHandler } from '../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { DrawingsHelper } from '../../../common/helpers/estimates/estimate-setup/drawings.helper';
import { EstimatesHelper } from '../../../common/helpers/estimates/estimates.helper';
import { GraphicalTakeoffHelper } from '../../../common/helpers/estimates/takeoff/graphical-takeoff/graphical-takeoff.helper';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as DrawingsResources from '../../../common/resources/estimates/estimate-setup/drawings/drawings.resources.json';
import * as BranchWiringResources from '../../../common/resources/estimates/estimate-setup/systems/branch-wiring.resources.json';
import * as SearchTopaz from '../../../common/resources/estimates/takeoff/searchTopaz/search-topaz.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import { SystemsPage } from '../../../page-models/estimates/estimate-setup/systems/systems.page';
import { GraphicalTakeoffPage } from '../../../page-models/estimates/takeoff/graphical-takeoff.page';

describe('Search Topaz', () => {
  const _estimate = new Estimate();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await new NavigationHelper().LogonAndSetEulaCookie(
        browser.params.regionLogin.email,
        browser.params.regionLogin.password
      );
    }
    await new NavigationHelper().DirectlyTo(PagesResources.Customers);
    await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
  });

  afterEach(async () => {
    await new EstimatesHelper().DeleteEstimate(_estimate.EstimateName);
  });

  describe('Manufacturer Search for a parent and child with same name', () => {
    it('should search Topaz for ABB manufacturer and not find a parent and child with same name ABB - ABB', async () => {
      await new EstimatesHelper().CreateFirstEstimate(_estimate);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.WCO);
      await new SystemsPage().ClickNextBeginTakeoffButton();
      await browser.sleep(3000);
      await new GraphicalTakeoffHelper().SearchForManufacturers(
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.EmtConduitWSteelSetScrewFittings,
        SearchTopaz.ABB
      );
      await browser.takeScreenshot().then(png => {
        new ScreenshotHandler().writeScreenShot(png);
      });
      expect(await new GraphicalTakeoffPage().ReturnManufacturerReturnedValue()).not.toBe(SearchTopaz.ABB_ABB);
      expect(await new GraphicalTakeoffPage().ReturnManufacturerReturnedValue()).toBe(SearchTopaz.ABB_ABBRedDot);
    });

    it('should search Topaz for Hubbell Incorporated manufacturer and not find a parent and child with same name Hubbell Incorporated - Hubbell Incorporated', async () => {
      await new EstimatesHelper().CreateFirstEstimate(_estimate);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.WCO);
      await new SystemsPage().ClickNextBeginTakeoffButton();
      await browser.sleep(3000);
      await new GraphicalTakeoffHelper().SearchForManufacturers(
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.EmtConduitWSteelSetScrewFittings,
        SearchTopaz.HubbellIncorporated
      );
      await browser.takeScreenshot().then(png => {
        new ScreenshotHandler().writeScreenShot(png);
      });
      expect(await new GraphicalTakeoffPage().ReturnManufacturerReturnedValue()).not.toBe(
        SearchTopaz.HubbellIncorporated_HubbellIncorporated
      );
      expect(await new GraphicalTakeoffPage().ReturnManufacturerReturnedValue()).toBe(
        SearchTopaz.HubbellIncorporated_HubbellWiringDevicesKellems
      );
    });

    it('should search Topaz for Leviton manufacturer and not find a parent and child with same name Leviton - Leviton', async () => {
      await new EstimatesHelper().CreateFirstEstimate(_estimate);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.WCO);
      await new SystemsPage().ClickNextBeginTakeoffButton();
      await browser.sleep(3000);
      await new GraphicalTakeoffHelper().SearchForManufacturers(
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.EmtConduitWSteelSetScrewFittings,
        SearchTopaz.Leviton
      );
      await browser.takeScreenshot().then(png => {
        new ScreenshotHandler().writeScreenShot(png);
      });
      expect(await new GraphicalTakeoffPage().ReturnManufacturerReturnedValue()).not.toBe(SearchTopaz.Leviton_Leviton);
      expect(await new GraphicalTakeoffPage().ReturnManufacturerReturnedValue()).toBe(SearchTopaz.Leviton);
    });

    it('should search Topaz for Trimble Generic manufacturer and not find a parent and child with same name Trimble Generic - Trimble Generic', async () => {
      await new EstimatesHelper().CreateFirstEstimate(_estimate);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.WCO);
      await new SystemsPage().ClickNextBeginTakeoffButton();
      await browser.sleep(3000);
      await new GraphicalTakeoffHelper().SearchForManufacturers(
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.EmtConduitWSteelSetScrewFittings,
        SearchTopaz.TrimbleGeneric
      );
      await browser.takeScreenshot().then(png => {
        new ScreenshotHandler().writeScreenShot(png);
      });
      expect(await new GraphicalTakeoffPage().ReturnManufacturerReturnedValue()).not.toBe(
        SearchTopaz.TrimbleGeneric_TrimbleGeneric
      );
      expect(await new GraphicalTakeoffPage().ReturnManufacturerReturnedValue()).toBe(SearchTopaz.TrimbleGeneric);
    });
  });

  describe('Manufacturer Search and Filter', () => {
    it('should search Topaz for ABB manufacturer and not find name ABB - ABB in the filter list', async () => {
      await new EstimatesHelper().CreateFirstEstimate(_estimate);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.WCO);
      await new SystemsPage().ClickNextBeginTakeoffButton();
      await browser.sleep(3000);
      await new GraphicalTakeoffHelper().SearchForManufacturersAndFilter(
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.EmtConduitWSteelSetScrewFittings,
        SearchTopaz.ABB
      );
      await browser.takeScreenshot().then(png => {
        new ScreenshotHandler().writeScreenShot(png);
      });
      expect(await new GraphicalTakeoffPage().ReturnManufacturerFilteredNames()).not.toBe(SearchTopaz.ABB_ABB);
      expect(await new GraphicalTakeoffPage().ReturnManufacturerFilteredNames()).toBe(SearchTopaz.ABB);
    });

    it('should search Topaz for Hubbell Incorporated manufacturer and not find name Hubbell Incorporated - Hubbell Incorporated in the filter list', async () => {
      await new EstimatesHelper().CreateFirstEstimate(_estimate);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.WCO);
      await new SystemsPage().ClickNextBeginTakeoffButton();
      await browser.sleep(3000);
      await new GraphicalTakeoffHelper().SearchForManufacturersAndFilter(
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.EmtConduitWSteelSetScrewFittings,
        SearchTopaz.HubbellIncorporated
      );
      await browser.takeScreenshot().then(png => {
        new ScreenshotHandler().writeScreenShot(png);
      });
      expect(await new GraphicalTakeoffPage().ReturnManufacturerFilteredNames()).not.toBe(
        SearchTopaz.HubbellIncorporated_HubbellIncorporated
      );
      expect(await new GraphicalTakeoffPage().ReturnManufacturerFilteredNames()).toBe(
        SearchTopaz.HubbellIncorporated_Burndy
      );
    });

    it('should search Topaz for Leviton manufacturer and not find name Leviton - Leviton in the filter list', async () => {
      await new EstimatesHelper().CreateFirstEstimate(_estimate);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.WCO);
      await new SystemsPage().ClickNextBeginTakeoffButton();
      await browser.sleep(3000);
      await new GraphicalTakeoffHelper().SearchForManufacturersAndFilter(
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.EmtConduitWSteelSetScrewFittings,
        SearchTopaz.Leviton
      );
      await browser.takeScreenshot().then(png => {
        new ScreenshotHandler().writeScreenShot(png);
      });
      expect(await new GraphicalTakeoffPage().ReturnManufacturerFilteredNames()).not.toBe(SearchTopaz.Leviton_Leviton);
      expect(await new GraphicalTakeoffPage().ReturnManufacturerFilteredNames()).toBe(SearchTopaz.Leviton);
    });

    it('should search Topaz for Trimble Generic manufacturer and not find name Trimble Generic - Trimble Generic in the filter list', async () => {
      await new EstimatesHelper().CreateFirstEstimate(_estimate);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.WCO);
      await new SystemsPage().ClickNextBeginTakeoffButton();
      await browser.sleep(3000);
      await new GraphicalTakeoffHelper().SearchForManufacturersAndFilter(
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.EmtConduitWSteelSetScrewFittings,
        SearchTopaz.TrimbleGeneric
      );
      await browser.takeScreenshot().then(png => {
        new ScreenshotHandler().writeScreenShot(png);
      });
      expect(await new GraphicalTakeoffPage().ReturnManufacturerFilteredNames()).not.toBe(
        SearchTopaz.TrimbleGeneric_TrimbleGeneric
      );
      expect(await new GraphicalTakeoffPage().ReturnManufacturerFilteredNames()).toBe(SearchTopaz.TrimbleGeneric);
    });
  });
});
