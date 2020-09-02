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
import * as PotableWaterColdResources from '../../../common/resources/estimates/estimate-setup/systems/potable-water-cold.resources.json';
import * as SystemsResources from '../../../common/resources/estimates/estimate-setup/systems/systems.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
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
    await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteEstimate(_estimate.EstimateName);
  });

  it('should create graphical takeoff for 1/4 inch to 1 foot that is 48.66 feet in length', async () => {
    await new EstimatesHelper().CreateFirstEstimate(_estimate);
    await new DrawingsHelper().uploadAnyDrawingFile(
      'NYPL 2020-05-13_Addendum #1 Plumbing Drawings_476 5th Ave_SASB-3.pdf'
    );
    await new SystemsHelper().AddAnySystem(SystemsResources.PotableWaterCold);
    const xArray = [925, 925];
    const yArray = [164, 570];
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
