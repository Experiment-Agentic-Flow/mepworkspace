import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { SystemsPage } from '../../../src/libs/systems/pages/systems.page';
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';
import { stringLocalisationData } from "../../../test-data/localisation/string-localisation-data";

describe('Verify UK string localisation in systems screen', () => {
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();
  const estimateName = generateUniqueName('UK string localisation systems');

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await drawingsPage.clickSelectSystemButton();
    done();
  });

  it('Test01 Ensure UK string in select systems texts', async () => {
    expect(await systemsPage.getSelectSystemsText()).toContain(stringLocalisationData.systems.description);
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 