import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CloseoutIndirectLaborPage } from "../../../src/libs/closeout/pages/closeout-indirect-labor.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';

describe('Verify UK currency in indirect labour screen', () => {
  const estimateName = generateUniqueName('UK currency localisation indirect labor');
  const closeoutPage = new CloseoutPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickCloseoutLink();
    await closeoutPage.clickIndirectLaborStartButton();
    done();
  });

  it('Test 01 Ensure cost header displayed with UK currency symbol', async()=>{
    expect(await closeoutIndirectLaborPage.getCostHeader()).toContain('Cost (£)');
  });

  it('Test 02 Ensure total header displayed with UK currency symbol', async()=>{
    expect(await closeoutIndirectLaborPage.getTotalHeader()).toContain('Total (£)');
  });

  it('Test 03 Ensure total indirect labour cost displayed in UK currency', async()=>{
    expect(await closeoutIndirectLaborPage.getTotalIndirectLaborCost()).toContain('£0.00');
  });

  it('Test 04 Ensure estimate total displayed in UK currency', async()=>{
    expect(await closeoutIndirectLaborPage.getProjectTotal()).toContain('£0.00');
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 