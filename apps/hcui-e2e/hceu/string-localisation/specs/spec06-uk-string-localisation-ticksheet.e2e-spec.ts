import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { TicksheetPage } from "../../../src/libs/ticksheet/pages/ticksheet.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';
import { stringLocalisationData } from "../../../test-data/localisation/string-localisation-data";

describe('Verify UK string localisation in ticksheet screen', () => {
  const tickSheetPage = new TicksheetPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const estimateName = generateUniqueName('UK string localisation ticksheet');

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickTakeoffLink();
    done();
  });

  it('Test01 Ensure UK string in drawings title', async () => {
    expect(await tickSheetPage.getDrawingsTitle()).toContain(stringLocalisationData.ticksheet.title.projectDrawings);
  });

  it('Test02 Ensure UK string in unit labour header', async () => {
    expect(await tickSheetPage.getLabourHeader()).toContain(stringLocalisationData.ticksheet.grid.labor);
  });

  it('Test03 Ensure UK string in total labour header', async () => {
    expect(await tickSheetPage.getTotalLabour()).toContain(stringLocalisationData.ticksheet.grid.totalLabor);
  });

  it('Test04 Ensure UK string in takeoff labour', async () => {
    expect(await tickSheetPage.getTakeoffLabour()).toContain(stringLocalisationData.ticksheet.footer.takeoffLabor);
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 