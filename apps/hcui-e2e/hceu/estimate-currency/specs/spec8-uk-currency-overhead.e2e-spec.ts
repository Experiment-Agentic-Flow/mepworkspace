import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CloseoutGeneralExpensesPage } from "../../../src/libs/closeout/pages/closeout-general-expenses.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';

describe('Verify UK currency in overhead screen', () => {
  const estimateName = generateUniqueName('UK currency localisation overhead');
  const closeoutPage = new CloseoutPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutGeneralExpensesPage = new CloseoutGeneralExpensesPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickCloseoutLink();
    await closeoutPage.clickGeneralExpensesTab();
    done();
  });

  it('Test 01 Ensure cost header displayed with UK currency symbol', async () => {
    expect(await closeoutGeneralExpensesPage.getCostHeader()).toContain('Cost (£)');
  });

  it('Test 02 Ensure sub total header displayed with UK currency symbol', async () => {
    expect(await closeoutGeneralExpensesPage.getSubTotalHeader()).toContain('Sub-Total (£)');
  });

  it('Test 03 Ensure total header displayed with UK currency symbol', async () => {
    expect(await closeoutGeneralExpensesPage.getTotalHeader()).toContain('Total (£)');
  });

  it('Test 04 Ensure general expenses initial cost displayed in UK currency', async () => {
    expect(await closeoutGeneralExpensesPage.getEquipmentInitialCost()).toContain('£0.00');
  });

  it('Test 05 Ensure total general expenses cost displayed in UK currency', async () => {
    expect(await closeoutGeneralExpensesPage.getTotalEquipmentCost()).toContain('£0.00');
  });

  it('Test 06 Ensure estimate total displayed in UK currency', async () => {
    expect(await closeoutGeneralExpensesPage.getProjectTotal()).toContain('£0.00');
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 