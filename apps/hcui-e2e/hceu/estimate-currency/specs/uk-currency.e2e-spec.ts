import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { TakeoffPage } from "../../../src/libs/takeoff/pages/takeoff.page";
import { TicksheetPage } from "../../../src/libs/ticksheet/pages/ticksheet.page";
import { SummaryPage } from "../../../src/libs/summary/pages/summary.page";
import { LabourPage } from "../../../src/libs/closeout/pages/closeout-labour.page";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CloseoutDirectLaborPage } from "../../../src/libs/closeout/pages/closeout-direct-labor.page";
import { CloseoutBreakdownFactoringPage } from "../../../src/libs/closeout/pages/closeout-breakdown-factoring.page";
import { CloseoutIndirectLaborPage } from "../../../src/libs/closeout/pages/closeout-indirect-labor.page";
import { CloseoutRentalEquipmentPage } from "../../../src/libs/closeout/pages/closeout-rental-equipment.page";
import { CloseoutGeneralExpensesPage } from "../../../src/libs/closeout/pages/closeout-general-expenses.page";
import { CloseoutSubcontractorsPage } from "../../../src/libs/closeout/pages/closeout-subcontractors.page";
import { CloseoutFinalPricingPage } from "../../../src/libs/closeout/pages/closeout-final-pricing.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';

describe('Verify UK currency across Trimble Metrics application', () => {
  const estimateName = generateUniqueName('UK currency');
  const takeoffPage = new TakeoffPage();
  const tickSheetPage = new TicksheetPage();
  const summaryPage = new SummaryPage();
  const labourPage = new LabourPage();
  const closeoutPage = new CloseoutPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
  const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
  const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
  const closeoutGeneralExpensesPage = new CloseoutGeneralExpensesPage();
  const closeoutSubContractorsPage = new CloseoutSubcontractorsPage();
  const closeoutFinalPricingPage = new CloseoutFinalPricingPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickTakeoffLink();
    done();
  });

  it('Test 01 Ensure UK currency in Take-off', async () => {
    expect(await takeoffPage.getTakeoffMaterial()).toContain('£0.00');
  });

  it('Test 02 Ensure UK currency in Summary', async () => {
    await tickSheetPage.clickNextSummaryButton();
    expect(await summaryPage.getSummaryMaterial()).toContain('£0.00');
    expect(await summaryPage.getPriceHeader()).toContain('Price (£)');
    expect(await summaryPage.getNetPriceHeader()).toContain('Net\nPrice (£)');
    expect(await summaryPage.getTotalPriceHeader()).toContain('Total\nPrice (£)');
  });

  it('Test 03 Ensure UK currency in Tender - Labour', async()=>{
    await secondaryNavigationPage.clickCloseoutLink();
    expect(await labourPage.getTotalLabourCost()).toContain('£0.00');
    expect(await labourPage.getProjectTotal()).toContain('£0.00');
    expect(await labourPage.getDirectLabourTotalCost()).toContain('£0.00');
    expect(await labourPage.getBreakdownFactoringTotalCost()).toContain('£0.00');
    expect(await labourPage.getIndirectLabourTotalCost()).toContain('£0.00');
  });

  it('Test 04 Ensure UK currency in Tender - Direct Labour', async()=>{
    await closeoutPage.clickDirectLaborStartButton();
    expect(await closeoutDirectLaborPage.getAverageOrCalculatedCrewRateCostHeader()).toContain('Cost (£)');
    expect(await closeoutDirectLaborPage.returnTotalLaborCost()).toContain('£0.00');
    expect(await closeoutDirectLaborPage.getProjectTotal()).toContain('£0.00');
    await closeoutDirectLaborPage.clickRateTableDropdown();
    await closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();
    expect(await closeoutDirectLaborPage.getAverageOrCalculatedCrewRateCostHeader()).toContain('Cost (£)');
  });

  it('Test 05 Ensure UK currency in Tender - Breakdown Factoring', async()=>{
    await closeoutDirectLaborPage.clickLaborButton();
    await closeoutPage.clickBreakdownFactoringStartButton();
    expect(await closeoutBreakdownFactoringPage.getProjectTotal()).toContain('£0.00');
  });

  it('Test 06 Ensure UK currency in Tender - Indirect Labour', async()=>{
    await closeoutBreakdownFactoringPage.clickLaborButton();
    await closeoutPage.clickIndirectLaborStartButton();
    expect(await closeoutIndirectLaborPage.getCostHeader()).toContain('Cost (£)');
    expect(await closeoutIndirectLaborPage.getTotalHeader()).toContain('Total (£)');
    expect(await closeoutIndirectLaborPage.getTotalIndirectLaborCost()).toContain('£0.00');
    expect(await closeoutIndirectLaborPage.getProjectTotal()).toContain('£0.00');
  });

  it('Test 07 Ensure UK currency in Tender - Prelims', async()=>{
    await closeoutPage.clickRentalEquipmentTab();
    expect(await closeoutRentalEquipmentPage.getSubTotalHeader()).toContain('Sub-Total (£)');
    expect(await closeoutRentalEquipmentPage.getTotalHeader()).toContain('Total (£)');
    expect(await closeoutRentalEquipmentPage.getEquipmentInitialCost()).toContain('£0.00');
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toContain('£0.00');
    expect(await closeoutRentalEquipmentPage.getProjectTotal()).toContain('£0.00');
  });

  it('Test 08 Ensure UK currency in Tender - Overheads', async () => {
    await closeoutPage.clickGeneralExpensesTab();
    expect(await closeoutGeneralExpensesPage.getCostHeader()).toContain('Cost (£)');
    expect(await closeoutGeneralExpensesPage.getSubTotalHeader()).toContain('Sub-Total (£)');
    expect(await closeoutGeneralExpensesPage.getTotalHeader()).toContain('Total (£)');
    expect(await closeoutGeneralExpensesPage.getEquipmentInitialCost()).toContain('£0.00');
    expect(await closeoutGeneralExpensesPage.getTotalEquipmentCost()).toContain('£0.00');
    expect(await closeoutGeneralExpensesPage.getProjectTotal()).toContain('£0.00');
  });

  it('Test 09 Ensure UK currency in Tender - SubContractors', async()=>{
    await closeoutPage.clickSubContractorsTab();
    await closeoutSubContractorsPage.clickAddSubcontractorGroupButton();
    await closeoutSubContractorsPage.clickAddQuoteButton();
    await closeoutSubContractorsPage.clickUseQuote();
    expect(await closeoutSubContractorsPage.getLumpSum()).toContain('£');
    expect(await closeoutSubContractorsPage.getSubTotal()).toContain('£0.00');
    expect(await closeoutSubContractorsPage.getTotalCost()).toContain('£0.00');
    expect(await closeoutSubContractorsPage.getProjectTotal()).toContain('£0.00');
  });

  it('Test 010 Ensure UK currency in Tender - Final Pricing', async () => {
    await closeoutPage.clickFinalPricingTab();
    expect(await closeoutFinalPricingPage.getMaterialSubTotal()).toContain('£0.00');
    expect(await closeoutFinalPricingPage.getLaborSubTotal()).toContain('£0.00');
    expect(await closeoutFinalPricingPage.getRentalEquipmentSubTotal()).toContain('£0.00');
    expect(await closeoutFinalPricingPage.getGeneralExpensesSubTotal()).toContain('£0.00');
    expect(await closeoutFinalPricingPage.getSubContractorsSubTotal()).toContain('£0.00');
    expect(await closeoutFinalPricingPage.getMaterialTotal()).toContain('£0.00');
    expect(await closeoutFinalPricingPage.getLaborTotal()).toContain('£0.00');
    expect(await closeoutFinalPricingPage.getRentalEquipmentTotal()).toContain('£0.00');
    expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toContain('£0.00');
    expect(await closeoutFinalPricingPage.getSubContractorsTotal()).toContain('£0.00');
    expect(await closeoutFinalPricingPage.getPriceditemsTotalCost()).toContain('£0.00');
    expect(await closeoutFinalPricingPage.getDirectLaborTotalCost()).toContain('£0.00');
    expect(await closeoutFinalPricingPage.getBreakdownfactoringTotalCost()).toContain('£0.00');
    expect(await closeoutFinalPricingPage.getIndirectLaborTotalCost()).toContain('£0.00');
    expect(await closeoutFinalPricingPage.getEstimateTotal()).toContain('£0.00');
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 