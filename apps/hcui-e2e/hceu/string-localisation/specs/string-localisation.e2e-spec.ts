import { browser } from 'protractor'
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
const browserLocale = browser.params.login.browserLocale;
const locale = stringLocalisationData[browserLocale];

describe('Verify string localisation across application for '+browserLocale+' browser language', () => {
  const estimateName = generateUniqueName('string localisation');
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

  it('Test01 Ensure '+browserLocale+ ' string in Create Estimate & Estimate Setup', async () => {
    await clickCreateEstimateOrCreateFirstEstimateButton();
    await expect(createEstimatePopUpPage.getSubmitByDateAndTime()).toContain(locale.estimates.dateAndTime);
    await createEstimatePopUpPage.cancelEstimate();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await expect(secondaryNavigationPage.getNavigationLinkTexts()).toContain(locale.menu.closeout);
    await drawingsPage.clickSelectSystemButton();
    expect(await systemsPage.getSelectSystemsText()).toContain(locale.systems.description);
  });

  it('Test02 Ensure '+browserLocale+ ' string in Take-Off', async () => {
    await secondaryNavigationPage.clickTakeoffLink();
    await takeoffPage.clickMenuButton();
    await expect(takeoffPage.getCloseoutDropdownLinkText()).toContain(locale.menu.closeout);
    expect(await takeoffPage.getTakeoffLabour()).toContain(locale.takeoff.takeoffLabor);
    expect(await tickSheetPage.getDrawingsTitle()).toContain(locale.ticksheet.title.projectDrawings);
    expect(await tickSheetPage.getLabourHeader()).toContain(locale.ticksheet.grid.labor);
    expect(await tickSheetPage.getTotalLabour()).toContain(locale.ticksheet.grid.totalLabor);
    expect(await tickSheetPage.getTakeoffLabour()).toContain(locale.ticksheet.footer.takeoffLabor);
  });

  it('Test03 Ensure '+browserLocale+ ' string in Summary', async () => {
    await tickSheetPage.clickNextSummaryButton();
    expect(await summaryPage.getLabourHeader()).toContain(locale.summary.grid.labour);
    expect(await summaryPage.getTotalLabourHeader()).toContain(locale.summary.grid.totalLabor);
    expect(await summaryPage.getSummaryLabour()).toContain(locale.summary.footer.summaryLabor);
    expect(await summaryPage.getNextCloseOutButtonText()).toContain(locale.summary.footer.nextCloseoutButton);
  });

  it('Test04 Ensure '+browserLocale+ ' string in Tender', async () => {
    await summaryPage.clickNextCloseoutButton();
    expect(await closeoutPage.returnLaborTabName()).toContain(locale.closeout.header.laborTab);
    expect(await closeoutPage.returnRentalEquipmentTabName()).toContain(locale.closeout.header.rentalEquipment);
    expect(await closeoutPage.returnGeneralExpensesTabName()).toContain(locale.closeout.header.generalExpenses);
    expect(await closeoutPage.getDirectLabourTitle()).toContain(locale.closeout.laborTab.directLabor);
    expect(await closeoutPage.getIndirectLabourTitle()).toContain(locale.closeout.laborTab.indirectLabor);
    expect(await closeoutPage.getTotalLabourCostTitle()).toContain(locale.closeout.laborTab.totalLaborCost);
    expect(await closeoutPage.getTotalLabourHoursTitle()).toContain(locale.closeout.footer.totalLaborHours);
    expect(await closeoutPage.getEstimateTotalTitle()).toContain(locale.closeout.footer.projectTotal);
  });

  it('Test05 Ensure '+browserLocale+ ' string in Tender - Direct Labour', async () => {
    await closeoutPage.clickDirectLaborStartButton();
    expect(await closeoutDirectLaborPage.getDirectLabourTitle()).toContain(locale.directLabor.directLaborTitle);
    expect(await closeoutDirectLaborPage.getDirectLabourText()).toContain(locale.directLabor.averageCrewRateText);
    expect(await closeoutDirectLaborPage.getTotalLabourCostTitle()).toContain(locale.directLabor.totalLaborCost);
    expect(await closeoutDirectLaborPage.getTotalLabourHoursTitle()).toContain(locale.closeout.footer.totalLaborHours);
    expect(await closeoutDirectLaborPage.getEstimateTotalTitle()).toContain(locale.closeout.footer.projectTotal);
    expect(await closeoutDirectLaborPage.getLabourButtonText()).toContain(locale.directLabor.laborButton);
    await closeoutDirectLaborPage.clickRateTableDropdown();
    await closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();
    expect(await closeoutDirectLaborPage.getDirectLabourText()).toContain(locale.directLabor.calculatedCrewRateText);
  });

  it('Test06 Ensure '+browserLocale+ ' string in Tender - Breakdown Factoring', async () => {
    await closeoutDirectLaborPage.clickLaborButton();
    await closeoutPage.clickBreakdownFactoringStartButton();
    expect(await closeoutBreakdownFactoringPage.getAddBreakdownText()).toContain(locale.breakDownFactoring.addBreakdownDescription);
    expect(await closeoutBreakdownFactoringPage.getUnfactoredLabourHoursFooterTitle()).toContain(locale.breakDownFactoring.unfactoredLaborHours);
    expect(await closeoutBreakdownFactoringPage.getTotalLabourFactorFooterTitle()).toContain(locale.breakDownFactoring.totalLaborFactor);
    expect(await closeoutBreakdownFactoringPage.getTotalLabourHoursFooterTitle()).toContain(locale.breakDownFactoring.totalLaborHours);
    expect(await closeoutBreakdownFactoringPage.getTotalLabourHoursTitle()).toContain(locale.closeout.footer.totalLaborHours);
    expect(await closeoutBreakdownFactoringPage.getEstimateTotalTitle()).toContain(locale.closeout.footer.projectTotal);
    expect(await closeoutBreakdownFactoringPage.getLabourButtonText()).toContain(locale.breakDownFactoring.laborButton);
  });

  it('Test07 Ensure '+browserLocale+ ' string in Tender - Indirect Labour', async () => {
    await closeoutBreakdownFactoringPage.clickLaborButton();
    await closeoutPage.clickIndirectLaborStartButton();
    expect(await closeoutIndirectLaborPage.getAddIndirectLabourButtonText()).toContain(locale.inDirectLabor.addIndirectLaborButtonText);
    expect(await closeoutIndirectLaborPage.getTotalIndirectLabourHoursFooterTitle()).toContain(locale.inDirectLabor.totalIndirectLaborHours);
    expect(await closeoutIndirectLaborPage.getTotalIndirectLabourCostFooterTitle()).toContain(locale.inDirectLabor.totalIndirectLaborCost);
    expect(await closeoutIndirectLaborPage.getTotalLabourHoursTitle()).toContain(locale.closeout.footer.totalLaborHours);
    expect(await closeoutIndirectLaborPage.getEstimateTotalTitle()).toContain(locale.closeout.footer.projectTotal);
    expect(await closeoutIndirectLaborPage.getLabourButtonText()).toContain(locale.inDirectLabor.laborButton);
  });

  it('Test08 Ensure '+browserLocale+ ' string in Tender - Prelims', async () => {
    await closeoutPage.clickRentalEquipmentTab();
    expect(await closeoutRentalEquipmentPage.getAddPrelimsButtonText()).toContain(locale.rentalEquipments.addRentalEquipmentButtonText);
    expect(await closeoutRentalEquipmentPage.getDeletePrelimsDescription()).toContain(locale.rentalEquipments.deleteRentalEquipmentText);
    expect(await closeoutRentalEquipmentPage.getPrelimsInitialCostFooterTitleText()).toContain(locale.rentalEquipments.rentalEquipmentInitialCost);
    expect(await closeoutRentalEquipmentPage.getTotalPrelimsCostFooterTitleText()).toContain(locale.rentalEquipments.totalRentalEquipmentCost);
    expect(await closeoutRentalEquipmentPage.getTotalLabourHoursTitleText()).toContain(locale.closeout.footer.totalLaborHours);
    expect(await closeoutRentalEquipmentPage.getEstimateTotalTitleText()).toContain(locale.closeout.footer.projectTotal);
    expect(await closeoutRentalEquipmentPage.getOverheadsButtonText()).toContain(locale.rentalEquipments.overheadButton);
  });

  it('Test09 Ensure '+browserLocale+ ' string in Tender - Overheads', async () => {
    await closeoutPage.clickGeneralExpensesTab();
    expect(await closeoutGeneralExpensesPage.getAddOverheadButtonText()).toContain(locale.generalExpenses.addGeneralExpenseButtonText);
    expect(await closeoutGeneralExpensesPage.getDeleteOverheadDescription()).toContain(locale.generalExpenses.deleteGeneralExpenseText);
    expect(await closeoutGeneralExpensesPage.getOverheadsInitialCostFooterTitleText()).toContain(locale.generalExpenses.generalExpenseInitialCost);
    expect(await closeoutGeneralExpensesPage.getTotalOverheadsCostFooterTitleText()).toContain(locale.generalExpenses.totalGeneralExpenseCost);
    expect(await closeoutGeneralExpensesPage.getTotalLabourHoursTitleText()).toContain(locale.closeout.footer.totalLaborHours);
    expect(await closeoutGeneralExpensesPage.getEstimateTotalTitleText()).toContain(locale.closeout.footer.projectTotal);
  });

  it('Test010 Ensure '+browserLocale+ ' string in Tender - Final Pricing', async () => {
    await closeoutPage.clickFinalPricingTab();
    expect(await closeoutFinalPricingPage.getLaborTitleText()).toContain(locale.finalPricing.laborText);
    expect(await closeoutFinalPricingPage.getDirectLaborTitleText()).toContain(locale.finalPricing.directLaborText);
    expect(await closeoutFinalPricingPage.getIndirectLaborTitleText()).toContain(locale.finalPricing.indirectLaborText);
    expect(await closeoutFinalPricingPage.getPrelimsTitleText()).toContain(locale.finalPricing.rentalEquipmentText);
    expect(await closeoutFinalPricingPage.getOverheadsTitleText()).toContain(locale.finalPricing.generalExpensesText);
    expect(await closeoutFinalPricingPage.getTotalLaborHoursTitleText()).toContain(locale.closeout.footer.totalLaborHours);
    expect(await closeoutFinalPricingPage.getEstimateTotalTitleText()).toContain(locale.closeout.footer.projectTotal);
  });

  it('Test011 Ensure '+browserLocale+ ' string in Edit Estimate', async () => {
    await drawingsPage.clickBackToEstimatesLink(estimateName);
    await estimatesPage.clickEstimateMenuLink(estimateName);
    await estimatesPage.clickEditEstimate(estimateName);
    await expect(createEstimatePopUpPage.getSubmitByDateAndTime()).toContain(locale.estimates.dateAndTime);
    await createEstimatePopUpPage.saveEstimateAfterEdit(estimateName);
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 
