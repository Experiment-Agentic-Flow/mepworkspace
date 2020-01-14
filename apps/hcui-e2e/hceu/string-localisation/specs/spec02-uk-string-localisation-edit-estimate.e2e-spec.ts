import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
import { createNewEstimate,deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { EstimateMeasurementUnits, EstimateLaborUnits,CreateEstimatePopUpPage } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { DrawingsPage } from "../../../src/libs/drawings/pages/drawings.page";
import { stringLocalisationData } from "../../../test-data/localisation/string-localisation-data";

describe('Verify UK string localisation - edit estimate screen', () => {
  const estimatesPage = new EstimatesPage();
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();
  const estimateName = generateUniqueName('UK string localisation edit estimate');
  const drawingsPage = new DrawingsPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    done();
  });

  it('Test01 Ensure UK string in date and time field', async () => {
    await drawingsPage.clickBackToEstimatesLink(estimateName);
    await estimatesPage.clickEstimateMenuLink(estimateName);
    await estimatesPage.clickEditEstimate(estimateName);
    await expect(createEstimatePopUpPage.getSubmitByDateAndTime()).toContain(stringLocalisationData.estimates.dateAndTime);
    await createEstimatePopUpPage.saveEstimateAfterEdit(estimateName);
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 