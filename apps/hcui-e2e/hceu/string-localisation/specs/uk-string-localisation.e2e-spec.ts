import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { clickCreateEstimateOrCreateFirstEstimateButton, createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateMeasurementUnits, EstimateLaborUnits,CreateEstimatePopUpPage } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { stringLocalisationData } from "../../../test-data/localisation/string-localisation-data";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { DrawingsPage } from "../../../src/libs/drawings/pages/drawings.page";
import { SystemsPage } from '../../../src/libs/systems/pages/systems.page';
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
import { TakeoffPage } from "../../../src/libs/takeoff/pages/takeoff.page";
import { TicksheetPage } from "../../../src/libs/ticksheet/pages/ticksheet.page";
import { SummaryPage } from "../../../src/libs/summary/pages/summary.page";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { CloseoutDirectLaborPage } from "../../../src/libs/closeout/pages/closeout-direct-labor.page";
import { CloseoutBreakdownFactoringPage } from "../../../src/libs/closeout/pages/closeout-breakdown-factoring.page";
import { CloseoutIndirectLaborPage } from "../../../src/libs/closeout/pages/closeout-indirect-labor.page";
import { CloseoutRentalEquipmentPage } from "../../../src/libs/closeout/pages/closeout-rental-equipment.page";
import { CloseoutGeneralExpensesPage } from "../../../src/libs/closeout/pages/closeout-general-expenses.page";
import { CloseoutFinalPricingPage } from "../../../src/libs/closeout/pages/closeout-final-pricing.page";
import { generateUniqueName } from '../../../src/libs/common/utils/name-helper.util';

describe('Verify UK string localisation across Trimble Metrics application', () => {
  const estimateName = generateUniqueName('UK string localisation');
  const estimatesPage = new EstimatesPage();
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();
  const takeoffPage = new TakeoffPage();
  const tickSheetPage = new TicksheetPage();
  const summaryPage = new SummaryPage();
  const closeoutPage = new CloseoutPage();
  const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
  const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
  const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
  const closeoutGeneralExpensesPage = new CloseoutGeneralExpensesPage();
  const closeoutFinalPricingPage = new CloseoutFinalPricingPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    done();
  });

  it('Test01 Ensure UK string in Create Estimate & Estimate Setup', async () => {
    await clickCreateEstimateOrCreateFirstEstimateButton();
    await expect(createEstimatePopUpPage.getSubmitByDateAndTime()).toContain(stringLocalisationData.estimates.dateAndTime);
    await createEstimatePopUpPage.cancelEstimate();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await expect(secondaryNavigationPage.getNavigationLinkTexts()).toContain(stringLocalisationData.menu.closeout);
    await drawingsPage.clickSelectSystemButton();
    expect(await systemsPage.getSelectSystemsText()).toContain(stringLocalisationData.systems.description);
  });

  it('Test02 Ensure UK string in Take-Off', async () => {
    await secondaryNavigationPage.clickTakeoffLink();
    await takeoffPage.clickMenuButton();
    await expect(takeoffPage.getCloseoutDropdownLinkText()).toContain(stringLocalisationData.menu.closeout);
    expect(await takeoffPage.getTakeoffLabour()).toContain(stringLocalisationData.takeoff.takeoffLabor);
    expect(await tickSheetPage.getDrawingsTitle()).toContain(stringLocalisationData.ticksheet.title.projectDrawings);
    expect(await tickSheetPage.getLabourHeader()).toContain(stringLocalisationData.ticksheet.grid.labor);
    expect(await tickSheetPage.getTotalLabour()).toContain(stringLocalisationData.ticksheet.grid.totalLabor);
    expect(await tickSheetPage.getTakeoffLabour()).toContain(stringLocalisationData.ticksheet.footer.takeoffLabor);
  });

  it('Test03 Ensure UK string in Summary', async () => {
    await tickSheetPage.clickNextSummaryButton();
    expect(await summaryPage.getLabourHeader()).toContain(stringLocalisationData.summary.grid.labour);
    expect(await summaryPage.getTotalLabourHeader()).toContain(stringLocalisationData.summary.grid.totalLabor);
    expect(await summaryPage.getSummaryLabour()).toContain(stringLocalisationData.summary.footer.summaryLabor);
    expect(await summaryPage.getNextCloseOutButtonText()).toContain(stringLocalisationData.summary.footer.nextCloseoutButton);
  });

  it('Test04 Ensure UK string in Tender', async () => {
    await summaryPage.clickNextCloseoutButton();
    expect(await closeoutPage.returnLaborTabName()).toContain(stringLocalisationData.closeout.header.laborTab);
    expect(await closeoutPage.returnRentalEquipmentTabName()).toContain(stringLocalisationData.closeout.header.rentalEquipment);
    expect(await closeoutPage.returnGeneralExpensesTabName()).toContain(stringLocalisationData.closeout.header.generalExpenses);
    expect(await closeoutPage.getDirectLabourTitle()).toContain(stringLocalisationData.closeout.laborTab.directLabor);
    expect(await closeoutPage.getIndirectLabourTitle()).toContain(stringLocalisationData.closeout.laborTab.indirectLabor);
    expect(await closeoutPage.getTotalLabourCostTitle()).toContain(stringLocalisationData.closeout.laborTab.totalLaborCost);
    expect(await closeoutPage.getTotalLabourHoursTitle()).toContain(stringLocalisationData.closeout.footer.totalLaborHours);
    expect(await closeoutPage.getEstimateTotalTitle()).toContain(stringLocalisationData.closeout.footer.projectTotal);
  });

  it('Test05 Ensure UK string in Tender - Direct Labour', async () => {
    await closeoutPage.clickDirectLaborStartButton();
    expect(await closeoutDirectLaborPage.getDirectLabourTitle()).toContain(stringLocalisationData.directLabor.directLaborTitle);
    expect(await closeoutDirectLaborPage.getDirectLabourText()).toContain(stringLocalisationData.directLabor.averageCrewRateText);
    expect(await closeoutDirectLaborPage.getTotalLabourCostTitle()).toContain(stringLocalisationData.directLabor.totalLaborCost);
    expect(await closeoutDirectLaborPage.getTotalLabourHoursTitle()).toContain(stringLocalisationData.closeout.footer.totalLaborHours);
    expect(await closeoutDirectLaborPage.getEstimateTotalTitle()).toContain(stringLocalisationData.closeout.footer.projectTotal);
    expect(await closeoutDirectLaborPage.getLabourButtonText()).toContain(stringLocalisationData.directLabor.laborButton);
    await closeoutDirectLaborPage.clickRateTableDropdown();
    await closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();
    expect(await closeoutDirectLaborPage.getDirectLabourText()).toContain(stringLocalisationData.directLabor.calculatedCrewRateText);
  });

  it('Test06 Ensure UK string in Tender - Breakdown Factoring', async () => {
    await closeoutDirectLaborPage.clickLaborButton();
    await closeoutPage.clickBreakdownFactoringStartButton();
    expect(await closeoutBreakdownFactoringPage.getAddBreakdownText()).toContain(stringLocalisationData.breakDownFactoring.addBreakdownDescription);
    expect(await closeoutBreakdownFactoringPage.getUnfactoredLabourHoursFooterTitle()).toContain(stringLocalisationData.breakDownFactoring.unfactoredLaborHours);
    expect(await closeoutBreakdownFactoringPage.getTotalLabourFactorFooterTitle()).toContain(stringLocalisationData.breakDownFactoring.totalLaborFactor);
    expect(await closeoutBreakdownFactoringPage.getTotalLabourHoursFooterTitle()).toContain(stringLocalisationData.closeout.footer.totalLaborHours);
    expect(await closeoutBreakdownFactoringPage.getTotalLabourHoursTitle()).toContain(stringLocalisationData.closeout.footer.totalLaborHours);
    expect(await closeoutBreakdownFactoringPage.getEstimateTotalTitle()).toContain(stringLocalisationData.closeout.footer.projectTotal);
    expect(await closeoutBreakdownFactoringPage.getLabourButtonText()).toContain(stringLocalisationData.breakDownFactoring.laborButton);
  });

  it('Test07 Ensure UK string in Tender - Indirect Labour', async () => {
    await closeoutBreakdownFactoringPage.clickLaborButton();
    await closeoutPage.clickIndirectLaborStartButton();
    expect(await closeoutIndirectLaborPage.getAddIndirectLabourButtonText()).toContain(stringLocalisationData.inDirectLabor.addIndirectLaborButtonText);
    expect(await closeoutIndirectLaborPage.getTotalIndirectLabourHoursFooterTitle()).toContain(stringLocalisationData.inDirectLabor.totalIndirectLaborHours);
    expect(await closeoutIndirectLaborPage.getTotalIndirectLabourCostFooterTitle()).toContain(stringLocalisationData.inDirectLabor.totalIndirectLaborCost);
    expect(await closeoutIndirectLaborPage.getTotalLabourHoursTitle()).toContain(stringLocalisationData.closeout.footer.totalLaborHours);
    expect(await closeoutIndirectLaborPage.getEstimateTotalTitle()).toContain(stringLocalisationData.closeout.footer.projectTotal);
    expect(await closeoutIndirectLaborPage.getLabourButtonText()).toContain(stringLocalisationData.inDirectLabor.laborButton);
  });

  it('Test08 Ensure UK string in Tender - Prelims', async () => {
    await closeoutPage.clickRentalEquipmentTab();
    expect(await closeoutRentalEquipmentPage.getAddPrelimsButtonText()).toContain(stringLocalisationData.rentalEquipments.addRentalEquipmentButtonText);
    expect(await closeoutRentalEquipmentPage.getDeletePrelimsDescription()).toContain(stringLocalisationData.rentalEquipments.deleteRentalEquipmentText);
    expect(await closeoutRentalEquipmentPage.getPrelimsInitialCostFooterTitleText()).toContain(stringLocalisationData.rentalEquipments.rentalEquipmentInitialCost);
    expect(await closeoutRentalEquipmentPage.getTotalPrelimsCostFooterTitleText()).toContain(stringLocalisationData.rentalEquipments.totalRentalEquipmentCost);
    expect(await closeoutRentalEquipmentPage.getTotalLabourHoursTitleText()).toContain(stringLocalisationData.closeout.footer.totalLaborHours);
    expect(await closeoutRentalEquipmentPage.getEstimateTotalTitleText()).toContain(stringLocalisationData.closeout.footer.projectTotal);
    expect(await closeoutRentalEquipmentPage.getOverheadsButtonText()).toContain(stringLocalisationData.rentalEquipments.overheadButton);
  });

  it('Test09 Ensure UK string in Tender - Overheads', async () => {
    await closeoutPage.clickGeneralExpensesTab();
    expect(await closeoutGeneralExpensesPage.getAddOverheadButtonText()).toContain(stringLocalisationData.generalExpenses.addGeneralExpenseButtonText);
    expect(await closeoutGeneralExpensesPage.getDeleteOverheadDescription()).toContain(stringLocalisationData.generalExpenses.deleteGeneralExpenseText);
    expect(await closeoutGeneralExpensesPage.getOverheadsInitialCostFooterTitleText()).toContain(stringLocalisationData.generalExpenses.generalExpenseInitialCost);
    expect(await closeoutGeneralExpensesPage.getTotalOverheadsCostFooterTitleText()).toContain(stringLocalisationData.generalExpenses.totalGeneralExpenseCost);
    expect(await closeoutGeneralExpensesPage.getTotalLabourHoursTitleText()).toContain(stringLocalisationData.closeout.footer.totalLaborHours);
    expect(await closeoutGeneralExpensesPage.getEstimateTotalTitleText()).toContain(stringLocalisationData.closeout.footer.projectTotal);
  });

  it('Test010 Ensure UK string in Tender - Final Pricing', async () => {
    await closeoutPage.clickFinalPricingTab();
    expect(await closeoutFinalPricingPage.getLaborTitleText()).toContain(stringLocalisationData.finalPricing.laborText);
    expect(await closeoutFinalPricingPage.getDirectLaborTitleText()).toContain(stringLocalisationData.finalPricing.directLaborText);
    expect(await closeoutFinalPricingPage.getIndirectLaborTitleText()).toContain(stringLocalisationData.finalPricing.indirectLaborText);
    expect(await closeoutFinalPricingPage.getPrelimsTitleText()).toContain(stringLocalisationData.finalPricing.rentalEquipmentText);
    expect(await closeoutFinalPricingPage.getOverheadsTitleText()).toContain(stringLocalisationData.finalPricing.generalExpensesText);
    expect(await closeoutFinalPricingPage.getTotalLaborHoursTitleText()).toContain(stringLocalisationData.closeout.footer.totalLaborHours);
    expect(await closeoutFinalPricingPage.getEstimateTotalTitleText()).toContain(stringLocalisationData.closeout.footer.projectTotal);
  });

  it('Test011 Ensure UK string in Edit Estimate', async () => {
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
