import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CloseoutFinalPricingPage } from "../../../src/libs/closeout/pages/closeout-final-pricing.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';

describe('Verify UK currency in final pricing screen', () => {
  const estimateName = generateUniqueName('UK currency localisation final pricing');
  const closeoutPage = new CloseoutPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutFinalPricingPage = new CloseoutFinalPricingPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickCloseoutLink();
    await closeoutPage.clickFinalPricingTab();
    done();
  });

  it('Test 01 Ensure material sub total displayed in UK currency', async () => {
    expect(await closeoutFinalPricingPage.getMaterialSubTotal()).toContain('£0.00');
  });

  it('Test 02 Ensure labor sub total displayed in UK currency', async () => {
    expect(await closeoutFinalPricingPage.getLaborSubTotal()).toContain('£0.00');
  });

  it('Test 03 Ensure rental equipment sub total displayed in UK currency', async () => {
    expect(await closeoutFinalPricingPage.getRentalEquipmentSubTotal()).toContain('£0.00');
  });

  it('Test 04 Ensure general expenses sub total displayed in UK currency', async () => {
    expect(await closeoutFinalPricingPage.getGeneralExpensesSubTotal()).toContain('£0.00');
  });

  it('Test 05 Ensure sub contractors sub total displayed in UK currency', async () => {
    expect(await closeoutFinalPricingPage.getSubContractorsSubTotal()).toContain('£0.00');
  });

  it('Test 06 Ensure material total displayed in UK currency', async () => {
    expect(await closeoutFinalPricingPage.getMaterialTotal()).toContain('£0.00');
  });

  it('Test 07 Ensure labor total displayed in UK currency', async () => {
    expect(await closeoutFinalPricingPage.getLaborTotal()).toContain('£0.00');
  });

  it('Test 08 Ensure rental equipment total displayed in UK currency', async () => {
    expect(await closeoutFinalPricingPage.getRentalEquipmentTotal()).toContain('£0.00');
  });

  it('Test 09 Ensure general expenses total displayed in UK currency', async () => {
    expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toContain('£0.00');
  });

  it('Test 10 Ensure sub contractors total displayed in UK currency', async () => {
    expect(await closeoutFinalPricingPage.getSubContractorsTotal()).toContain('£0.00');
  });

  it('Test 11 Ensure priced items total cost displayed in UK currency', async () => {
    expect(await closeoutFinalPricingPage.getPriceditemsTotalCost()).toContain('£0.00');
  });

  it('Test 12 Ensure direct labor total cost displayed in UK currency', async () => {
    expect(await closeoutFinalPricingPage.getDirectLaborTotalCost()).toContain('£0.00');
  });

  it('Test 13 Ensure breakdown factoring total cost displayed in UK currency', async () => {
    expect(await closeoutFinalPricingPage.getBreakdownfactoringTotalCost()).toContain('£0.00');
  });

  it('Test 14 Ensure indirect labor total cost displayed in UK currency', async () => {
    expect(await closeoutFinalPricingPage.getIndirectLaborTotalCost()).toContain('£0.00');
  });

  it('Test 15 Ensure estimate total displayed in UK currency', async () => {
    expect(await closeoutFinalPricingPage.getEstimateTotal()).toContain('£0.00');
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 