import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CloseoutBreakdownFactoringPage } from "../../../src/libs/closeout/pages/closeout-breakdown-factoring.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';

describe('Verify UK currency in breakdown refactoring screen', () => {
  const estimateName = generateUniqueName('UK currency localisation breakdown factoring');
  const closeoutPage = new CloseoutPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickCloseoutLink();
    await closeoutPage.clickBreakdownFactoringStartButton();
    done();
  });

  it('Test 01 Ensure estimate total displayed in UK currency', async()=>{
    expect(await closeoutBreakdownFactoringPage.getProjectTotal()).toContain('£0.00');
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 