import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { EstimateMeasurementUnits,EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { CloseoutDirectLaborPage } from "../../../src/libs/closeout/pages/closeout-direct-labor.page";
import { CloseoutIndirectLaborPage } from "../../../src/libs/closeout/pages/closeout-indirect-labor.page";
import { CloseoutRentalEquipmentPage } from "../../../src/libs/closeout/pages/closeout-rental-equipment.page";
import { CloseoutGeneralExpensesPage } from "../../../src/libs/closeout/pages/closeout-general-expenses.page";
import { CloseoutSubcontractorsPage } from "../../../src/libs/closeout/pages/closeout-subcontractors.page";
import { CloseoutFinalPricingPage } from "../../../src/libs/closeout/pages/closeout-final-pricing.page";

describe('Verify Swiss Login in Tender', () => {
  const estimateName = generateUniqueName('Swiss login e2e');
  const closeoutPage = new CloseoutPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutDirectLabourPage = new CloseoutDirectLaborPage();
  const closeoutIndirectLabourPage = new CloseoutIndirectLaborPage();
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
  const closeoutGeneralExpensesPage = new CloseoutGeneralExpensesPage();
  const closeoutSubcontractorsPage = new CloseoutSubcontractorsPage();
  const closeoutFinalPricingPage = new CloseoutFinalPricingPage();
  
  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    done();
  });

  it('Test001 Ensure cost, burden, total columns are displayed and fringe is not displayed in Direct Labour screen - Average Crew Rate', async () => {
    await secondaryNavigationPage.clickCloseoutLink();
    await closeoutPage.clickDirectLaborStartButton();
    expect(await closeoutDirectLabourPage.isCostColumnTitleDisplayed()).toBe(true);
    expect(await closeoutDirectLabourPage.isBurdenColumnTitleDisplayed()).toBe(true);
    expect(await closeoutDirectLabourPage.isFringeColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isTotalColumnTitleDisplayed()).toBe(true);
    expect(await closeoutDirectLabourPage.isCostColumnTextboxesDisplayed()).toBe(1);
    expect(await closeoutDirectLabourPage.isBurdenColumnTextboxesDisplayed()).toBe(1);
    expect(await closeoutDirectLabourPage.isFringeColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutDirectLabourPage.isTotalColumnTextboxesDisplayed()).toBe(1);
  }); 

  it('Test002 Ensure description, quantity, cost, burden, total columns are displayed and fringe is not displayed in Direct Labour screen -  Calculated Crew Rate', async () => {
    await closeoutDirectLabourPage.clickRateTableDropdown();
    await closeoutDirectLabourPage.clickCalculatedCrewRateDropdown();
    expect(await closeoutDirectLabourPage.isDescriptionColumnTitleDisplayed()).toBe(true);
    expect(await closeoutDirectLabourPage.isQuantityColumnTitleDisplayed()).toBe(true);
    expect(await closeoutDirectLabourPage.isCostColumnTitleDisplayed()).toBe(true);
    expect(await closeoutDirectLabourPage.isBurdenColumnTitleDisplayed()).toBe(true);
    expect(await closeoutDirectLabourPage.isFringeColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isTotalColumnTitleDisplayed()).toBe(true);
    expect(await closeoutDirectLabourPage.isDescriptionColumnTextboxesDisplayed()).toBe(3);
    expect(await closeoutDirectLabourPage.isQuantityColumnTextboxesDisplayed()).toBe(3);
    expect(await closeoutDirectLabourPage.isCostColumnTextboxesDisplayed()).toBe(3);
    expect(await closeoutDirectLabourPage.isBurdenColumnTextboxesDisplayed()).toBe(3);
    expect(await closeoutDirectLabourPage.isFringeColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutDirectLabourPage.isTotalColumnTextboxesDisplayed()).toBe(3);
  }); 

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  }); 

}); 
