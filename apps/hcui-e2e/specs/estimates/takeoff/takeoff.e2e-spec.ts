import { browser } from 'protractor/built';
import { Estimate } from '../../../common/data-setup/estimates/estimate';
import { ScreenshotHandler } from '../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { DrawingsHelper } from '../../../common/helpers/estimates/estimate-setup/drawings.helper';
import { SystemsHelper } from '../../../common/helpers/estimates/estimate-setup/systems/systems.helper';
import { EstimatesHelper } from '../../../common/helpers/estimates/estimates.helper';
import { GraphicalTakeoffHelper } from '../../../common/helpers/estimates/takeoff/graphical-takeoff/graphical-takeoff.helper';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as CoordinatesResources from '../../../common/resources/estimates/estimate-setup/drawings/coordinates.resources.json';
import * as DrawingsResources from '../../../common/resources/estimates/estimate-setup/drawings/drawings.resources.json';
import * as BranchWiringResources from '../../../common/resources/estimates/estimate-setup/systems/branch-wiring.resources.json';
import * as PotableWaterColdResources from '../../../common/resources/estimates/estimate-setup/systems/potable-water-cold.resources.json';
import * as SystemsResources from '../../../common/resources/estimates/estimate-setup/systems/systems.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import { SystemsPage } from '../../../page-models/estimates/estimate-setup/systems/systems.page';
import { GraphicalTakeoffPage } from '../../../page-models/estimates/takeoff/graphical-takeoff.page';

describe('Graphical Takeoff', () => {
  const _estimate = new Estimate();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await new NavigationHelper().LogonAndSetEulaCookie(
        browser.params.regionLogin.email,
        browser.params.regionLogin.password
      );
    }
  });

  beforeEach(async () => {
    await new NavigationHelper().DirectlyTo(PagesResources.Customers);
  });

  afterEach(async () => {
    await new EstimatesHelper().DeleteEstimate(_estimate.EstimateName);
  });

  describe('Mechanical Graphical Takeoff', () => {
    it('should create length based graphical takeoff for 1/4 inch to 1 foot scale that has a length of 48.66', async () => {
      await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await new EstimatesHelper().CreateFirstEstimate(_estimate);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.NYPL);
      await new SystemsHelper().AddAnySystem(SystemsResources.PotableWaterCold);
      const xArray = [CoordinatesResources.XCoord925, CoordinatesResources.XCoord925];
      const yArray = [CoordinatesResources.YCoord164, CoordinatesResources.YCoord570];
      await new GraphicalTakeoffHelper().AddAnyGraphicalTakeoff(
        PotableWaterColdResources.Scale,
        PotableWaterColdResources.CopperTypeL955Solder,
        PotableWaterColdResources.TypeLHardCopperTubePe,
        PotableWaterColdResources.OneHalf,
        xArray,
        yArray
      );
      await browser.takeScreenshot().then(png => {
        new ScreenshotHandler().writeScreenShot(png);
      });
      expect(await new GraphicalTakeoffPage().GetQuantityField()).toBe('48.66');
    });
  });

  describe('Electrical Graphical Takeoff', () => {
    it('should create a count based electrical graphical takeoff for 1/8 inch to 1 foot scale that has a count of 4', async () => {
      await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await new EstimatesHelper().CreateFirstEstimate(_estimate);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.WCO);
      await new SystemsPage().ClickNextBeginTakeoffButton();
      await browser.sleep(3000);
      const xArray = [
        CoordinatesResources.XCoord687,
        CoordinatesResources.XCoord687,
        CoordinatesResources.XCoord721,
        CoordinatesResources.XCoord721
      ];
      const yArray = [
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord139,
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord139
      ];
      await new GraphicalTakeoffHelper().AddAnyGraphicalTakeoffWithSearch(
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.EmtConduitWSteelSetScrewFittings,
        BranchWiringResources.SteelSquareBox,
        BranchWiringResources.NoPage,
        BranchWiringResources.FourInchSquareBoxThreeFourthsKo,
        xArray,
        yArray
      );
      await browser.takeScreenshot().then(png => {
        new ScreenshotHandler().writeScreenShot(png);
      });
      expect(await new GraphicalTakeoffPage().GetQuantityField()).toBe('4.00');
    });

    it('should create a length based electrical graphical takeoff for 1/8 inch to 1 foot scale that has a length of 57.53', async () => {
      await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await new EstimatesHelper().CreateFirstEstimate(_estimate);
      await new DrawingsHelper().UploadAnyDrawingFile(DrawingsResources.WCO);
      await new SystemsPage().ClickNextBeginTakeoffButton();
      await browser.sleep(3000);
      const xArray = [
        CoordinatesResources.XCoord687,
        CoordinatesResources.XCoord687,
        CoordinatesResources.XCoord721,
        CoordinatesResources.XCoord721,
        CoordinatesResources.XCoord721,
        CoordinatesResources.XCoord739
      ];
      const yArray = [
        CoordinatesResources.YCoord139,
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord139,
        CoordinatesResources.YCoord171,
        CoordinatesResources.YCoord171
      ];
      await new GraphicalTakeoffHelper().AddAnyGraphicalTakeoffWithSearch(
        BranchWiringResources.OneEighthScale,
        BranchWiringResources.EmtConduitWSteelSetScrewFittings,
        BranchWiringResources.TrimbleGenericConduit,
        BranchWiringResources.PageTwo,
        BranchWiringResources.ConduitRMCAluminum10FootLengths,
        xArray,
        yArray
      );
      await browser.takeScreenshot().then(png => {
        new ScreenshotHandler().writeScreenShot(png);
      });
      expect(await new GraphicalTakeoffPage().GetQuantityField()).toBe('57.53');
    });
  });
});
