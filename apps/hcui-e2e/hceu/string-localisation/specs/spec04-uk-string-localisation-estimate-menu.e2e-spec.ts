import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { SystemsPage } from '../../../src/libs/systems/pages/systems.page';
import { TakeoffPage } from "../../../src/libs/takeoff/pages/takeoff.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';
import { stringLocalisationData } from "../../../test-data/localisation/string-localisation-data";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";

describe('Verify UK string localisation in estimate menu ', () => {
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();
  const takeoffPage = new TakeoffPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const estimateName = generateUniqueName('UK string localisation estimate menu');

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickTakeoffLink();
    done();
  });

  it('Test01 Ensure UK string in menu bar', async () => {
    await takeoffPage.clickMenuButton();
    await expect(takeoffPage.getCloseoutDropdownLinkText()).toContain(stringLocalisationData.menu.closeout);
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 