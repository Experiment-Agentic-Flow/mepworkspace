import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CloseoutDirectLaborPage } from "../../../src/libs/closeout/pages/closeout-direct-labor.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';

describe('Verify UK currency in direct labour screen', () => {
  const estimateName = generateUniqueName('UK currency localisation direct labour');
  const closeoutPage = new CloseoutPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutDirectLabourPage = new CloseoutDirectLaborPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickCloseoutLink();
    await closeoutPage.clickDirectLaborStartButton();
    done();
  });

  it('Test 01 Ensure average crew rate cost header displayed with UK currency symbol', async()=>{
    expect(await closeoutDirectLabourPage.getAverageOrCalculatedCrewRateCostHeader()).toContain('Cost (£)');
  });

  it('Test 02 Ensure calculated crew rate cost header displayed with UK currency symbol', async()=>{
    await closeoutDirectLabourPage.clickRateTableDropdown();
    await closeoutDirectLabourPage.clickCalculatedCrewRateDropdown();
    expect(await closeoutDirectLabourPage.getAverageOrCalculatedCrewRateCostHeader()).toContain('Cost (£)');
  });

  it('Test 03 Ensure calculated crew rate total header displayed with UK currency symbol', async()=>{
    expect(await closeoutDirectLabourPage.getCalculatedCrewRateTotalHeader()).toContain('Total (£)');
  });

  it('Test 04 Ensure total labour cost displayed in UK currency', async()=>{
    expect(await closeoutDirectLabourPage.returnTotalLaborCost()).toContain('£0.00');
  });

  it('Test 05 Ensure estimate total displayed in UK currency', async()=>{
    expect(await closeoutDirectLabourPage.getProjectTotal()).toContain('£0.00');
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 