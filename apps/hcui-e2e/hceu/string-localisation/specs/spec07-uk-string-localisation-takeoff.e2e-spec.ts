import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { TakeoffPage } from "../../../src/libs/takeoff/pages/takeoff.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';
import { stringLocalisationData } from "../../../test-data/localisation/string-localisation-data";

describe('Verify UK string localisation in takeoff screen', () => {
  const drawingsPage = new DrawingsPage();
  const takeoffPage = new TakeoffPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const estimateName = generateUniqueName('UK string localisation takeoff');
  const drawingName = 'E1.1 - Trimble WCO';

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await drawingsPage.uploadSingleFile(drawingName);
    await secondaryNavigationPage.clickTakeoffLink();
    done();
  });

  it('Test01 Ensure UK string in takeoff labour', async () => {
    expect(await takeoffPage.getTakeoffLabour()).toContain(stringLocalisationData.takeoff.takeoffLabor);
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 