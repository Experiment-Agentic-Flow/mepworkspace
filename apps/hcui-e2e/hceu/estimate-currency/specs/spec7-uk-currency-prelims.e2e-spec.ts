import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CloseoutRentalEquipmentPage } from "../../../src/libs/closeout/pages/closeout-rental-equipment.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';

describe('Verify UK currency in prelims screen', () => {
  const estimateName = generateUniqueName('UK currency localisation prelims');
  const closeoutPage = new CloseoutPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickCloseoutLink();
    await closeoutPage.clickRentalEquipmentTab();
    done();
  });

  it('Test 01 Ensure sub total header displayed with UK currency symbol', async()=>{
    expect(await closeoutRentalEquipmentPage.getSubTotalHeader()).toContain('Sub-Total (£)');
  });

  it('Test 02 Ensure total header displayed with UK currency symbol', async()=>{
    expect(await closeoutRentalEquipmentPage.getTotalHeader()).toContain('Total (£)');
  });

  it('Test 03 Ensure equipment initial cost displayed in UK currency', async()=>{
    expect(await closeoutRentalEquipmentPage.getEquipmentInitialCost()).toContain('£0.00');
  });

  it('Test 04 Ensure total equipment cost displayed in UK currency', async()=>{
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toContain('£0.00');
  });

  it('Test 05 Ensure estimate total displayed in UK currency', async()=>{
    expect(await closeoutRentalEquipmentPage.getProjectTotal()).toContain('£0.00');
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 