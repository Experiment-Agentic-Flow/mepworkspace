import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { clickCreateEstimateOrCreateFirstEstimateButton } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { CreateEstimatePopUpPage } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { stringLocalisationData } from "../../../test-data/localisation/string-localisation-data";

describe('Verify UK string localisation - create estimate screen', () => {
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    done();
  });

  it('Test01 Ensure UK string in date and time field', async () => {
    await clickCreateEstimateOrCreateFirstEstimateButton();
    await expect(createEstimatePopUpPage.getSubmitByDateAndTime()).toContain(stringLocalisationData.estimates.dateAndTime);
    await createEstimatePopUpPage.cancelEstimate();
  });

}); 
