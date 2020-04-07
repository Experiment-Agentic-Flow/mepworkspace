import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { SystemsPage } from '../../../src/libs/systems/pages/systems.page';
import { EstimateMeasurementUnits, EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
import { ukSystemsData } from "../../../test-data/systems/uk-systems-data";

describe('Verify UK systems in systems screen', () => {
  const estimateName = generateUniqueName('UK systems list');
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();
  const estimatesPage = new EstimatesPage();

  beforeAll(async (done) => {
    await login();
    await estimatesPage.navigate();
    await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await drawingsPage.clickSelectSystemButton();
    done();
  });

  it('Test001 Ensure UK systems are populated in drop down', async () => {
    await systemsPage.clickAddSystemButton();
    await systemsPage.clickSelectSystemDropdown();
    expect(await systemsPage.getAllSystems()).toEqual(ukSystemsData.systems);
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 
